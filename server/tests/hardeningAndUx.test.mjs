import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { encryptField, decryptField } from '../src/utils/cryptoField.js';
import { generateReportSummary } from '../src/services/reportSummarizer.js';
import { describe, it, beforeAll, expect } from 'vitest';

describe('Security Hardening, ML Guardrails, HL7 Parser, Rx PDF & Slot Locks', () => {
  let Clinic;
  let Doctor;
  let Patient;
  let LabOrder;
  let LabReport;
  let Consultation;

  let clinic;
  let doctor;
  let patient;
  let doctorCookie;
  let labCookie;
  let patientCookie;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(env.MONGODB_URI);
    }

    Clinic = mongoose.model('Clinic');
    Doctor = mongoose.model('Doctor');
    Patient = mongoose.model('Patient');
    LabOrder = mongoose.model('LabOrder');
    LabReport = mongoose.model('LabReport');
    Consultation = mongoose.model('Consultation');

    const [docRes, labRes, patRes] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: 'doctor.sarah@drittech.com', password: 'doctor123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'lab@drittech.com', password: 'lab123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'patient@drittech.com', password: 'patient123' }),
    ]);

    doctorCookie = docRes.headers['set-cookie'];
    labCookie = labRes.headers['set-cookie'];
    patientCookie = patRes.headers['set-cookie'];

    clinic = await Clinic.findOne();
    doctor = await Doctor.findOne({ clinicId: clinic._id });
    patient = await Patient.findOne({ clinicId: clinic._id, email: 'patient@drittech.com' });
  });

  it('encrypts and decrypts sensitive fields via AES-256-GCM', () => {
    const raw = '+1 (555) 987-6543';
    const encrypted = encryptField(raw);
    expect(encrypted).toContain('enc:v1:');
    expect(encrypted).not.toBe(raw);
    expect(decryptField(encrypted)).toBe(raw);
  });

  it('issues scoped read-only TV display tokens that are rejected on patient/clinical APIs', async () => {
    const tokRes = await request(app).get(`/api/v1/public/display-token/${clinic._id}`);
    expect(tokRes.statusCode).toBe(200);
    expect(tokRes.body.scope).toBe('tv_display_readonly');

    const blockedRes = await request(app)
      .get('/api/v1/patients')
      .set('Authorization', `Bearer ${tokRes.body.token}`);

    expect(blockedRes.statusCode).toBe(403);
  });

  it('parses HL7 OBX and CSV analyzer payloads deterministically', async () => {
    const hl7 = 'MSH|^~\\&|ANALYZER|LAB\nOBX|1|NM|4548-4^Hemoglobin A1c||7.4|%|4.0 - 5.6|H';
    const res = await request(app)
      .post('/api/v1/lab/reports/parse')
      .set('Cookie', labCookie)
      .send({ rawContent: hl7 });

    expect(res.statusCode).toBe(200);
    expect(res.body.format).toBe('hl7');
    expect(res.body.data[0].parameter).toBe('Hemoglobin A1c');
    expect(res.body.data[0].flag).toBe('HIGH');
  });

  it('holds AI report summary in awaiting_signoff until lab technician 1-click sign-off', async () => {
    const summary = await generateReportSummary({
      testTitle: 'HbA1c',
      results: [{ parameter: 'HbA1c', value: '7.4', unit: '%', referenceRange: '4.0 - 5.6', flag: 'NORMAL' }],
    });
    expect(summary.status).toBe('awaiting_signoff');
    expect(summary.structuredFindings[0].deterministicFlag).toBe('HIGH');

    const order = await LabOrder.create({
      clinicId: clinic._id,
      patientId: patient._id,
      doctorId: doctor._id,
      orderNumber: `ORD-SIGNOFF-${Date.now()}`,
      testType: 'Hemoglobin A1c (HbA1c)',
      status: 'processing',
    });

    const uploadRes = await request(app)
      .post('/api/v1/lab/reports')
      .set('Cookie', labCookie)
      .send({
        labOrderId: order._id.toString(),
        results: JSON.stringify([{ parameter: 'HbA1c', value: '7.4', unit: '%', referenceRange: '4.0 - 5.6', flag: 'NORMAL' }]),
      });

    const reportId = uploadRes.body.data._id;
    await request(app).post(`/api/v1/lab/reports/${reportId}/publish`).set('Cookie', labCookie);

    // Patient should NOT see AI bullets before sign-off
    const patBefore = await request(app).get('/api/v1/patient/reports').set('Cookie', patientCookie);
    const targetBefore = patBefore.body.data.find((r) => r._id === reportId);
    expect(targetBefore.aiSummary.status).toBe('awaiting_signoff');
    expect(targetBefore.aiSummary.bullets.length).toBe(0);

    // Tech 1-click sign-off
    const signRes = await request(app).post(`/api/v1/lab/reports/${reportId}/sign-off`).set('Cookie', labCookie);
    expect(signRes.statusCode).toBe(200);
    expect(signRes.body.data.aiSummary.status).toBe('available');

    // Patient now sees AI bullets
    const patAfter = await request(app).get('/api/v1/patient/reports').set('Cookie', patientCookie);
    const targetAfter = patAfter.body.data.find((r) => r._id === reportId);
    expect(targetAfter.aiSummary.status).toBe('available');
    expect(targetAfter.aiSummary.bullets.length).toBeGreaterThan(0);

    await LabReport.findByIdAndDelete(reportId);
    await LabOrder.findByIdAndDelete(order._id);
  });

  it('acquires and releases a 3-minute distributed slot lock', async () => {
    const lock1 = await request(app)
      .post('/api/v1/scheduling/slot-lock')
      .set('Cookie', patientCookie)
      .send({ doctorId: doctor._id.toString(), date: '2026-12-20', slotTime: '09:30' });
    expect(lock1.statusCode).toBe(200);

    // Different user blocked while held
    const lock2 = await request(app)
      .post('/api/v1/scheduling/slot-lock')
      .set('Cookie', doctorCookie)
      .send({ doctorId: doctor._id.toString(), date: '2026-12-20', slotTime: '09:30' });
    expect(lock2.statusCode).toBe(409);

    // Holder releases
    const rel = await request(app)
      .delete('/api/v1/scheduling/slot-lock')
      .set('Cookie', patientCookie)
      .send({ doctorId: doctor._id.toString(), date: '2026-12-20', slotTime: '09:30' });
    expect(rel.statusCode).toBe(200);
  });

  it('generates a valid Rx PDF from a consultation', async () => {
    const consult = await Consultation.create({
      clinicId: clinic._id,
      doctorId: doctor._id,
      patientId: patient._id,
      diagnosis: 'Essential Hypertension',
      prescriptions: [{ medicationName: 'Amlodipine 5mg', dosage: '1 tab', frequency: 'Once daily', duration: '30 days' }],
    });

    const pdfRes = await request(app)
      .get(`/api/v1/consultations/${consult._id}/rx-pdf`)
      .set('Cookie', doctorCookie);

    expect(pdfRes.statusCode).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');

    await Consultation.findByIdAndDelete(consult._id);
  });
});
