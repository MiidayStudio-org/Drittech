import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { describe, it, beforeAll, expect } from 'vitest';

describe('Clinical Workflow, Triage, Kiosk & GST Billing Tests', () => {
  let Clinic;
  let Department;
  let Doctor;
  let Patient;
  let Appointment;
  let QueueEntry;
  let Consultation;
  let LabOrder;
  let LabReport;
  let Invoice;

  let clinic;
  let deptGeneral;
  let doctor;
  let patient;
  let doctorCookie;
  let receptionCookie;
  let labCookie;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(env.MONGODB_URI);
    }

    Clinic = mongoose.model('Clinic');
    Department = mongoose.model('Department');
    Doctor = mongoose.model('Doctor');
    Patient = mongoose.model('Patient');
    Appointment = mongoose.model('Appointment');
    QueueEntry = mongoose.model('QueueEntry');
    Consultation = mongoose.model('Consultation');
    LabOrder = mongoose.model('LabOrder');
    LabReport = mongoose.model('LabReport');
    Invoice = mongoose.model('Invoice');

    const [docRes, recRes, labRes] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: 'doctor.sarah@drittech.com', password: 'doctor123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'reception@drittech.com', password: 'reception123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'lab@drittech.com', password: 'lab123' }),
    ]);

    doctorCookie = docRes.headers['set-cookie'];
    receptionCookie = recRes.headers['set-cookie'];
    labCookie = labRes.headers['set-cookie'];

    clinic = await Clinic.findOne();
    deptGeneral = await Department.findOne({ clinicId: clinic._id, code: 'GEN' });
    doctor = await Doctor.findOne({ clinicId: clinic._id });
    patient = await Patient.findOne({ clinicId: clinic._id, email: 'patient@drittech.com' });
  });

  it('supports emergency triage priority override so emergency jumps ahead of normal & urgent', async () => {
    const q1 = await request(app)
      .post('/api/v1/queue')
      .set('Cookie', receptionCookie)
      .send({
        departmentId: deptGeneral._id.toString(),
        doctorId: doctor._id.toString(),
        patientId: patient._id.toString(),
        priority: 'normal',
        notes: 'Routine check',
      });

    expect(q1.statusCode).toBe(201);
    const entryId = q1.body.data._id;

    const overrideRes = await request(app)
      .patch(`/api/v1/queue/${entryId}/priority`)
      .set('Cookie', receptionCookie)
      .send({ priority: 'emergency' });

    expect(overrideRes.statusCode).toBe(200);
    expect(overrideRes.body.data.priority).toBe('emergency');
    expect(overrideRes.body.data.priorityWeight).toBe(5);

    await QueueEntry.findByIdAndDelete(entryId);
  });

  it('supports QR Kiosk self-check-in with QR JSON payload', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 18);
    const dateStr = futureDate.toISOString().split('T')[0];

    await Appointment.deleteMany({ patientId: patient._id, slotTime: '16:15' });

    const aptRes = await request(app)
      .post('/api/v1/appointments')
      .set('Cookie', receptionCookie)
      .send({
        patientId: patient._id.toString(),
        doctorId: doctor._id.toString(),
        appointmentDate: dateStr,
        slotTime: '16:15',
        reasonForVisit: 'Kiosk check-in test',
      });

    expect(aptRes.statusCode).toBe(201);
    const aptId = aptRes.body.data._id;

    const qrPayload = JSON.stringify({
      appointmentId: aptId,
      patientIdentifier: patient.patientIdentifier,
    });

    const kioskRes = await request(app)
      .post('/api/v1/public/kiosk/check-in')
      .send({ qrPayload, latitude: 40.7128, longitude: -74.006 });

    expect(kioskRes.statusCode).toBe(200);
    expect(kioskRes.body.success).toBe(true);
    expect(kioskRes.body.data.tokenNumber).toBeDefined();
    expect(kioskRes.body.data.geofenceVerified).toBe(true);

    const updatedApt = await Appointment.findById(aptId);
    if (updatedApt?.queueEntryId) {
      await QueueEntry.findByIdAndDelete(updatedApt.queueEntryId);
    }
    await Appointment.findByIdAndDelete(aptId);
  });

  it('routes consultation to Lab holding spot in pending_lab_review and bumps back on report upload', async () => {
    // 1. Add patient to doctor queue
    const qRes = await request(app)
      .post('/api/v1/queue')
      .set('Cookie', receptionCookie)
      .send({
        departmentId: deptGeneral._id.toString(),
        doctorId: doctor._id.toString(),
        patientId: patient._id.toString(),
        priority: 'normal',
      });
    const docQueueId = qRes.body.data._id;

    // 2. Start consultation
    const consultRes = await request(app)
      .post('/api/v1/consultations')
      .set('Cookie', doctorCookie)
      .send({
        patientId: patient._id.toString(),
        queueEntryId: docQueueId,
      });
    expect(consultRes.statusCode).toBe(201);
    const consultationId = consultRes.body.data._id;

    // 3. Route to Lab & Hold Spot
    const routeRes = await request(app)
      .post(`/api/v1/consultations/${consultationId}/route-lab`)
      .set('Cookie', doctorCookie)
      .send({
        tests: [{ testType: 'Complete Blood Count (CBC)', category: 'Hematology', urgency: 'urgent' }],
      });

    expect(routeRes.statusCode).toBe(200);
    expect(routeRes.body.data.heldQueueEntry.status).toBe('pending_lab_review');
    expect(routeRes.body.data.labQueueEntry).toBeDefined();
    const labOrderId = routeRes.body.data.labOrders[0]._id;
    const labQueueId = routeRes.body.data.labQueueEntry._id;

    // 4. Lab uploads report -> automatically bumps doctor queue spot to priority_review
    const reportRes = await request(app)
      .post('/api/v1/lab/reports')
      .set('Cookie', labCookie)
      .send({
        labOrderId,
        results: JSON.stringify([{ parameter: 'WBC', value: '6.5', unit: 'K/uL', referenceRange: '4.5-11.0', flag: 'NORMAL' }]),
        technicianNotes: 'Normal CBC',
      });

    expect(reportRes.statusCode).toBe(201);

    const bumpedEntry = await QueueEntry.findById(docQueueId);
    expect(bumpedEntry.status).toBe('waiting');
    expect(bumpedEntry.priority).toBe('priority_review');
    expect(bumpedEntry.priorityWeight).toBe(4);

    // Cleanup
    await LabReport.findByIdAndDelete(reportRes.body.data._id);
    await LabOrder.findByIdAndDelete(labOrderId);
    await Consultation.findByIdAndDelete(consultationId);
    await QueueEntry.findByIdAndDelete(docQueueId);
    await QueueEntry.findByIdAndDelete(labQueueId);
  });

  it('locks lab specimen collection until GST invoice is paid via UPI webhook and generates valid PDF', async () => {
    const order = await LabOrder.create({
      clinicId: clinic._id,
      patientId: patient._id,
      doctorId: doctor._id,
      orderNumber: `ORD-TEST-${Date.now()}`,
      testType: 'Lipid Profile Panel',
      category: 'Biochemistry',
      status: 'ordered',
    });

    // 1. Create pending GST invoice linked to labOrderId
    const invRes = await request(app)
      .post('/api/v1/billing/invoices')
      .set('Cookie', receptionCookie)
      .send({
        patientId: patient._id.toString(),
        labOrderIds: [order._id.toString()],
        items: [{ description: 'Lipid Profile Panel', category: 'lab', quantity: 1, unitPrice: 1000, gstRate: 18 }],
      });

    expect(invRes.statusCode).toBe(201);
    expect(invRes.body.data.totalAmount).toBe(1180);
    expect(invRes.body.data.cgst).toBe(90);
    expect(invRes.body.data.sgst).toBe(90);
    const invoiceId = invRes.body.data._id;

    // 2. Attempt sample_collected while invoice is pending -> locked with 402
    const lockedRes = await request(app)
      .patch(`/api/v1/lab/orders/${order._id}/status`)
      .set('Cookie', labCookie)
      .send({ status: 'sample_collected' });

    expect(lockedRes.statusCode).toBe(402);

    // 3. Pay via UPI Webhook
    const webhookRes = await request(app)
      .post('/api/v1/billing/webhook/payment')
      .send({ invoiceId, paymentMethod: 'upi', transactionId: 'UPI-REF-998877', status: 'captured' });

    expect(webhookRes.statusCode).toBe(200);
    expect(webhookRes.body.data.status).toBe('paid');

    // 4. Retry sample_collected -> succeeds
    const unlockedRes = await request(app)
      .patch(`/api/v1/lab/orders/${order._id}/status`)
      .set('Cookie', labCookie)
      .send({ status: 'sample_collected' });

    expect(unlockedRes.statusCode).toBe(200);
    expect(unlockedRes.body.data.status).toBe('sample_collected');

    // 5. Download GST PDF
    const pdfRes = await request(app)
      .get(`/api/v1/billing/invoices/${invoiceId}/pdf`)
      .set('Cookie', receptionCookie);

    expect(pdfRes.statusCode).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');

    // Cleanup
    await Invoice.findByIdAndDelete(invoiceId);
    await LabOrder.findByIdAndDelete(order._id);
  });
});
