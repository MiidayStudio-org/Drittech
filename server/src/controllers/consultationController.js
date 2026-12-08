const Consultation = require('../models/Consultation');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const {
  getOrCreateConsultation,
  saveConsultationDraft,
  completeConsultation,
  routeToLabAndHold,
} = require('../services/consultationService');

const getConsultations = async (req, res, next) => {
  try {
    const clinicId = req.user.role === 'super_admin' ? (req.query.clinicId || req.user.clinicId) : req.user.clinicId;
    const { patientId, doctorId, status, page = 1, limit = 20 } = req.query;

    const query = clinicId ? { clinicId } : {};
    if (patientId) query.patientId = patientId;
    if (doctorId) query.doctorId = doctorId;
    if (status) query.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [consultations, total] = await Promise.all([
      Consultation.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10))
        .populate('patientId', 'fullName patientIdentifier phone gender age bloodGroup allergies chronicConditions')
        .populate({
          path: 'doctorId',
          populate: { path: 'userId', select: 'name' },
        }),
      Consultation.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: consultations,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (error) {
    next(error);
  }
};

const startConsultation = async (req, res, next) => {
  try {
    const clinicId = req.user.clinicId || req.body.clinicId;
    const { patientId, queueEntryId, appointmentId } = req.body;

    let doctorId = req.body.doctorId;
    if (!doctorId && req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ userId: req.user.id });
      if (doc) doctorId = doc._id;
    }

    if (!doctorId) {
      return res.status(400).json({ success: false, message: 'Attending doctor is required' });
    }

    const consultation = await getOrCreateConsultation({
      clinicId,
      doctorId,
      patientId,
      queueEntryId,
      appointmentId,
      req,
    });

    const populated = await Consultation.findById(consultation._id)
      .populate('patientId', 'fullName patientIdentifier phone gender age bloodGroup allergies chronicConditions')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
      .populate('queueEntryId');

    res.status(201).json({
      success: true,
      message: 'Consultation session active',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

const getConsultationById = async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('patientId')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
      .populate('queueEntryId');

    if (!consultation) {
      return res.status(404).json({ success: false, message: 'Consultation not found' });
    }

    // Clinic boundary check
    if (req.user.role !== 'super_admin' && req.user.clinicId && consultation.clinicId.toString() !== req.user.clinicId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Fetch previous consultation history for this patient
    const previousConsultations = await Consultation.find({
      patientId: consultation.patientId._id,
      _id: { $ne: consultation._id },
      status: 'completed',
    })
      .sort({ completedAt: -1 })
      .limit(5)
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });

    res.json({
      success: true,
      data: {
        consultation,
        previousConsultations,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateDraft = async (req, res, next) => {
  try {
    const updated = await saveConsultationDraft(req.params.id, req.body, req);
    res.json({
      success: true,
      message: 'Draft saved successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const complete = async (req, res, next) => {
  try {
    const completed = await completeConsultation(req.params.id, req.body, req);
    res.json({
      success: true,
      message: 'Consultation completed successfully',
      data: completed,
    });
  } catch (error) {
    next(error);
  }
};

const routeToLab = async (req, res, next) => {
  try {
    const result = await routeToLabAndHold(req.params.id, {
      targetDepartmentId: req.body.targetDepartmentId,
      tests: req.body.tests || [],
      req,
    });
    res.json({
      success: true,
      message: 'Patient routed to Lab sub-queue and consultation spot held in Pending Lab Review',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const downloadRxPdf = async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('patientId', 'fullName patientIdentifier age gender phone')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
      .populate('clinicId', 'name address phone');

    if (!consultation) {
      return res.status(404).json({ success: false, message: 'Consultation not found' });
    }

    const esc = (s) =>
      String(s || '')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/[^\x20-\x7E]/g, ' ');

    const lines = [
      `${consultation.clinicId?.name || 'Drittech Health Clinic'}`,
      `CLINICAL PRESCRIPTION (Rx)   |   Date: ${new Date(consultation.createdAt).toISOString().split('T')[0]}`,
      `--------------------------------------------------------------------------`,
      `Patient: ${consultation.patientId?.fullName || 'Patient'} (${consultation.patientId?.patientIdentifier || 'N/A'})`,
      `Age/Gender: ${consultation.patientId?.age || '-'} / ${consultation.patientId?.gender || '-'}`,
      `Physician: Dr. ${consultation.doctorId?.userId?.name || 'Attending Physician'}`,
      `Diagnosis: ${consultation.diagnosis || consultation.chiefComplaint || 'Clinical Assessment'}`,
      `--------------------------------------------------------------------------`,
      `PRESCRIBED MEDICATIONS:`,
    ];

    (consultation.prescriptions || []).forEach((rx, idx) => {
      if (rx.medicationName) {
        lines.push(`${idx + 1}. ${rx.medicationName} - ${rx.dosage || ''} | ${rx.frequency || ''} | ${rx.duration || ''}`);
      }
    });

    if (consultation.treatmentPlan) {
      lines.push(`--------------------------------------------------------------------------`);
      lines.push(`Instructions: ${consultation.treatmentPlan}`);
    }
    lines.push(`--------------------------------------------------------------------------`);
    lines.push(`Digitally signed via Drittech Clinical Workspace.`);

    let stream = 'BT\n/F1 10 Tf\n48 760 Td\n14 TL\n';
    lines.forEach((line, idx) => {
      stream += idx === 0 ? `(${esc(line)}) Tj\n` : `T* (${esc(line)}) Tj\n`;
    });
    stream += 'ET';

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
      `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj\n`,
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(Buffer.byteLength(pdf, 'utf8'));
      pdf += obj;
    }
    const xrefOffset = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Rx-${consultation._id}.pdf"`);
    res.send(Buffer.from(pdf, 'utf8'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConsultations,
  startConsultation,
  getConsultationById,
  updateDraft,
  complete,
  routeToLab,
  downloadRxPdf,
};
