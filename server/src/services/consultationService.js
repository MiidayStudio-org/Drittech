const Consultation = require('../models/Consultation');
const QueueEntry = require('../models/QueueEntry');
const LabOrder = require('../models/LabOrder');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const { updateQueueStatus, addToQueue } = require('./queueService');
const { logAudit } = require('./auditService');

/**
 * Start or retrieve active consultation for patient / queue entry
 */
const getOrCreateConsultation = async ({
  clinicId,
  doctorId,
  patientId,
  queueEntryId = null,
  appointmentId = null,
  req = null,
}) => {
  // Check if draft already exists
  let consultation = null;
  if (queueEntryId) {
    consultation = await Consultation.findOne({
      clinicId,
      queueEntryId,
      status: 'draft',
    });
  }

  if (!consultation) {
    consultation = await Consultation.create({
      clinicId,
      doctorId,
      patientId,
      queueEntryId,
      appointmentId,
      startedAt: new Date(),
      status: 'draft',
    });

    // Update queue entry status to in_consultation
    if (queueEntryId) {
      await updateQueueStatus({
        entryId: queueEntryId,
        status: 'in_consultation',
        doctorId,
        req,
      });
    }

    logAudit({
      clinicId,
      userId: req?.user?.id,
      userRole: 'doctor',
      action: 'CONSULTATION_STARTED',
      resourceType: 'Consultation',
      resourceId: consultation._id.toString(),
      details: { patientId, doctorId },
      req,
    });
  }

  return consultation;
};

/**
 * Save draft notes with autosave support
 */
const saveConsultationDraft = async (consultationId, data, req = null) => {
  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new Error('Consultation not found');
  }

  if (consultation.status === 'completed') {
    throw new Error('Cannot edit a completed consultation');
  }

  const allowedFields = [
    'chiefComplaint',
    'symptoms',
    'vitals',
    'clinicalExamination',
    'assessment',
    'diagnosis',
    'icd10Codes',
    'treatmentPlan',
    'prescriptions',
    'recommendedLabTests',
    'followUpDate',
    'followUpNotes',
  ];

  const prevPrescriptions = JSON.stringify(consultation.prescriptions || []);
  const beforeSnapshot = { prescriptions: consultation.prescriptions };

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      consultation[field] = data[field];
    }
  });

  await consultation.save();

  if (data.prescriptions !== undefined && JSON.stringify(consultation.prescriptions || []) !== prevPrescriptions) {
    logAudit({
      clinicId: consultation.clinicId,
      userId: req?.user?.id,
      userRole: req?.user?.role || 'doctor',
      action: 'PRESCRIPTION_UPDATED',
      resourceType: 'Consultation',
      resourceId: consultation._id.toString(),
      before: beforeSnapshot,
      after: { prescriptions: consultation.prescriptions },
      req,
    });
  }

  return consultation;
};

/**
 * Finalize and complete consultation
 */
const completeConsultation = async (consultationId, data, req = null) => {
  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new Error('Consultation not found');
  }

  // Update fields
  if (data) {
    await saveConsultationDraft(consultationId, data, req);
  }

  const completedAt = new Date();
  const durationMs = completedAt - new Date(consultation.startedAt);
  const durationMinutes = Math.max(1, Math.round(durationMs / 60000));

  consultation.status = 'completed';
  consultation.completedAt = completedAt;
  consultation.durationMinutes = durationMinutes;
  await consultation.save();

  // If there are recommended lab tests, automatically create Lab Orders
  if (consultation.recommendedLabTests && consultation.recommendedLabTests.length > 0) {
    for (const test of consultation.recommendedLabTests) {
      const count = await LabOrder.countDocuments({ clinicId: consultation.clinicId });
      const orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

      await LabOrder.create({
        clinicId: consultation.clinicId,
        patientId: consultation.patientId,
        doctorId: consultation.doctorId,
        consultationId: consultation._id,
        orderNumber,
        testType: test.testName || 'Other Diagnostic Test',
        urgency: test.urgency || 'routine',
        clinicalNotes: test.instructions || 'Ordered from consultation',
        status: 'ordered',
      });
    }
  }

  // Complete Queue Entry
  if (consultation.queueEntryId) {
    await updateQueueStatus({
      entryId: consultation.queueEntryId,
      status: 'completed',
      doctorId: consultation.doctorId,
      req,
    });
  }

  // Update Doctor average consultation duration
  const doctor = await Doctor.findById(consultation.doctorId);
  if (doctor) {
    doctor.currentPatientId = null;
    doctor.currentQueueEntryId = null;
    await doctor.save();
  }

  logAudit({
    clinicId: consultation.clinicId,
    userId: req?.user?.id,
    userRole: 'doctor',
    action: 'CONSULTATION_COMPLETED',
    resourceType: 'Consultation',
    resourceId: consultation._id.toString(),
    details: { durationMinutes, patientId: consultation.patientId },
    req,
  });

  return consultation;
};

/**
 * Route an active consultation to Lab/Radiology sub-queue while holding the doctor queue spot in pending_lab_review
 */
const routeToLabAndHold = async (consultationId, { targetDepartmentId = null, tests = [], req = null }) => {
  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    throw new Error('Consultation not found');
  }

  const effectiveTests = tests.length > 0 ? tests : consultation.recommendedLabTests || [];
  if (effectiveTests.length === 0) {
    throw new Error('Please specify at least one diagnostic test to route to Lab/Radiology');
  }

  consultation.recommendedLabTests = effectiveTests;
  await consultation.save();

  const createdOrders = [];
  const baseCount = await LabOrder.countDocuments({ clinicId: consultation.clinicId });

  for (let i = 0; i < effectiveTests.length; i++) {
    const test = effectiveTests[i];
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(baseCount + i + 1).padStart(4, '0')}-${Date.now().toString().slice(-3)}`;
    const order = await LabOrder.create({
      clinicId: consultation.clinicId,
      patientId: consultation.patientId,
      doctorId: consultation.doctorId,
      consultationId: consultation._id,
      orderNumber,
      testType: test.testType || 'Other Diagnostic Test',
      category: test.category || 'General',
      urgency: test.urgency || 'routine',
      clinicalNotes: test.instructions || 'Routed from active consultation',
      status: 'ordered',
    });
    createdOrders.push(order);
  }

  // Hold the patient's spot in the doctor's queue in pending_lab_review
  let heldQueueEntry = null;
  if (consultation.queueEntryId) {
    await QueueEntry.findByIdAndUpdate(consultation.queueEntryId, {
      consultationId: consultation._id,
    });
    heldQueueEntry = await updateQueueStatus({
      entryId: consultation.queueEntryId,
      status: 'pending_lab_review',
      doctorId: consultation.doctorId,
      req,
    });
  }

  // Resolve target Lab/Radiology department
  let labDept = null;
  if (targetDepartmentId) {
    labDept = await Department.findById(targetDepartmentId);
  }
  if (!labDept) {
    labDept = await Department.findOne({
      clinicId: consultation.clinicId,
      $or: [{ code: 'LAB' }, { name: { $regex: /lab|diagnostic|radiology/i } }],
    });
  }

  let labQueueEntry = null;
  if (labDept) {
    labQueueEntry = await addToQueue({
      clinicId: consultation.clinicId,
      departmentId: labDept._id,
      doctorId: null,
      patientId: consultation.patientId,
      appointmentId: consultation.appointmentId,
      priority: 'normal',
      entryType: 'lab_transfer',
      parentQueueEntryId: consultation.queueEntryId,
      consultationId: consultation._id,
      notes: `Lab Routing (${createdOrders.map((o) => o.testType).join(', ')})`,
      req,
    });
  }

  logAudit({
    clinicId: consultation.clinicId,
    userId: req?.user?.id,
    userRole: 'doctor',
    action: 'CONSULTATION_ROUTED_TO_LAB',
    resourceType: 'Consultation',
    resourceId: consultation._id.toString(),
    details: {
      orderCount: createdOrders.length,
      labQueueToken: labQueueEntry?.tokenNumber || null,
    },
    req,
  });

  return {
    consultation,
    labOrders: createdOrders,
    heldQueueEntry,
    labQueueEntry,
  };
};

module.exports = {
  getOrCreateConsultation,
  saveConsultationDraft,
  completeConsultation,
  routeToLabAndHold,
};
