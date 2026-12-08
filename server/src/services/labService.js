const LabOrder = require('../models/LabOrder');
const LabReport = require('../models/LabReport');
const Patient = require('../models/Patient');
const QueueEntry = require('../models/QueueEntry');
const Consultation = require('../models/Consultation');
const Invoice = require('../models/Invoice');
const { generateReportSummary } = require('./reportSummarizer');
const { sendNotification } = require('./notificationService');
const { logAudit } = require('./auditService');
const { generateSignedDownloadToken } = require('../config/storage');
const { recalculateQueue, getPriorityWeight } = require('./queueService');
const { getIO } = require('../config/socket');

/**
 * Update Lab Order Status
 */
const updateOrderStatus = async ({ orderId, status, technicianId = null, req = null }) => {
  const order = await LabOrder.findById(orderId);
  if (!order) {
    throw new Error('Lab Order not found');
  }

  // Enforce pre-payment billing lock before specimen collection / processing
  if (['sample_collected', 'processing'].includes(status)) {
    const unpaidInvoice = await Invoice.findOne({
      clinicId: order.clinicId,
      labOrderIds: order._id,
      status: 'pending',
    });
    if (unpaidInvoice) {
      const err = new Error(
        `Specimen collection locked: Invoice ${unpaidInvoice.invoiceNumber} must be paid or waived before sample collection.`
      );
      err.statusCode = 402;
      throw err;
    }
  }

  order.status = status;
  if (status === 'sample_collected' && !order.sampleCollectedAt) {
    order.sampleCollectedAt = new Date();
  }
  if (technicianId) {
    order.assignedTechnicianId = technicianId;
  }

  await order.save();

  logAudit({
    clinicId: order.clinicId,
    userId: req?.user?.id,
    userRole: req?.user?.role || 'lab_technician',
    action: `LAB_ORDER_STATUS_${status.toUpperCase()}`,
    resourceType: 'LabOrder',
    resourceId: order._id.toString(),
    details: { status, orderNumber: order.orderNumber },
    req,
  });

  return order;
};

/**
 * Upload and create Diagnostic Report
 */
const createLabReport = async ({
  clinicId,
  labOrderId,
  file,
  results = [],
  technicianNotes = '',
  req = null,
}) => {
  const order = await LabOrder.findById(labOrderId).populate('patientId');
  if (!order) {
    throw new Error('Lab order not found for this report');
  }

  const reportCount = await LabReport.countDocuments({ clinicId });
  const reportNumber = `REP-${new Date().getFullYear()}-${String(reportCount + 1).padStart(4, '0')}`;

  // Generate plain-language AI patient summary
  const parsedResults = typeof results === 'string' ? JSON.parse(results) : results;
  const aiSummary = await generateReportSummary({
    testTitle: order.testType,
    results: parsedResults,
    patientName: order.patientId?.fullName,
  });

  const report = await LabReport.create({
    clinicId,
    patientId: order.patientId._id,
    doctorId: order.doctorId,
    labOrderId: order._id,
    reportNumber,
    title: `${order.testType} Report`,
    filePath: file ? file.path : 'uploads/sample_report.pdf',
    originalFileName: file ? file.originalname : 'report.pdf',
    mimeType: file ? file.mimetype : 'application/pdf',
    fileSizeBytes: file ? file.size : 1024,
    results: parsedResults,
    technicianNotes,
    reviewedBy: req?.user?.id,
    aiSummary,
    status: 'draft',
  });

  // Link report to order
  order.labReportId = report._id;
  order.status = 'awaiting_review';
  await order.save();

  // Auto-bump held consultation back to doctor's priority review queue
  await bumpParentConsultationQueueOnReportReady(order, req);

  logAudit({
    clinicId,
    userId: req?.user?.id,
    userRole: 'lab_technician',
    action: 'LAB_REPORT_CREATED',
    resourceType: 'LabReport',
    resourceId: report._id.toString(),
    details: { reportNumber, orderNumber: order.orderNumber },
    req,
  });

  return report;
};

/**
 * Publish Lab Report and notify patient
 */
const publishLabReport = async (reportId, req = null) => {
  const report = await LabReport.findById(reportId).populate('patientId').populate('labOrderId');
  if (!report) {
    throw new Error('Lab report not found');
  }

  report.status = 'published';
  report.publishedAt = new Date();
  await report.save();

  if (report.labOrderId) {
    await LabOrder.findByIdAndUpdate(report.labOrderId._id, { status: 'published' });
  }

  // Notify Patient
  const patient = report.patientId;
  if (patient) {
    sendNotification({
      clinicId: report.clinicId,
      patientId: patient._id,
      userId: patient.userId,
      type: 'report_published',
      title: 'Diagnostic Report Ready',
      message: `Your test report "${report.title}" (Ref: ${report.reportNumber}) has been verified and is ready for download in your patient portal.`,
      metadata: {
        labReportId: report._id,
        reportNumber: report.reportNumber,
      },
      idempotencyKey: `report_pub_${report._id}`,
      recipientEmail: patient.email,
      recipientPhone: patient.phone,
    }).catch((e) => console.error('[Report Notification Error]', e.message));
  }

  logAudit({
    clinicId: report.clinicId,
    userId: req?.user?.id,
    userRole: req?.user?.role || 'lab_technician',
    action: 'LAB_REPORT_PUBLISHED',
    resourceType: 'LabReport',
    resourceId: report._id.toString(),
    details: { reportNumber: report.reportNumber },
    req,
  });

  return report;
};

/**
 * Automatically bump a held consultation ("pending_lab_review") back into the doctor's priority review queue
 */
const bumpParentConsultationQueueOnReportReady = async (order, req = null) => {
  try {
    if (!order || !order.consultationId) return null;

    // Check if any sibling orders for this consultation are still pending
    const pendingSiblingCount = await LabOrder.countDocuments({
      consultationId: order.consultationId,
      status: { $in: ['ordered', 'sample_collected', 'processing'] },
    });

    if (pendingSiblingCount > 0) {
      return null;
    }

    // Complete any Lab sub-queue entry for this consultation
    const labTransferEntries = await QueueEntry.find({
      consultationId: order.consultationId,
      entryType: 'lab_transfer',
      status: { $in: ['waiting', 'called', 'in_consultation'] },
    });
    for (const subEntry of labTransferEntries) {
      subEntry.status = 'completed';
      subEntry.completedTime = new Date();
      await subEntry.save();
    }

    // Find held doctor queue entry
    const consultation = await Consultation.findById(order.consultationId).select('queueEntryId');
    const heldQuery = {
      status: 'pending_lab_review',
      $or: [{ consultationId: order.consultationId }],
    };
    if (consultation?.queueEntryId) {
      heldQuery.$or.push({ _id: consultation.queueEntryId });
    }
    const heldEntry = await QueueEntry.findOne(heldQuery);

    if (!heldEntry) return null;

    heldEntry.status = 'waiting';
    heldEntry.priority = 'priority_review';
    heldEntry.priorityWeight = getPriorityWeight('priority_review');
    heldEntry.notes = `${heldEntry.notes ? `${heldEntry.notes} | ` : ''}Lab Report Ready - Priority Review`;
    await heldEntry.save();

    await recalculateQueue(heldEntry.clinicId, heldEntry.departmentId, heldEntry.queueDate);

    try {
      const io = getIO();
      io.to(`clinic:${heldEntry.clinicId}`).emit('queue:priority-review', {
        queueEntryId: heldEntry._id,
        tokenNumber: heldEntry.tokenNumber,
        consultationId: order.consultationId,
      });
    } catch (e) {}

    logAudit({
      clinicId: heldEntry.clinicId,
      userId: req?.user?.id,
      userRole: req?.user?.role || 'lab_technician',
      action: 'QUEUE_PRIORITY_REVIEW_RETURN',
      resourceType: 'QueueEntry',
      resourceId: heldEntry._id.toString(),
      details: { tokenNumber: heldEntry.tokenNumber, consultationId: order.consultationId },
      req,
    });

    return heldEntry;
  } catch (err) {
    console.error('[Lab Routing Bump Error]', err.message);
    return null;
  }
};

/**
 * Lab Technician 1-click sign-off for AI plain-language summary
 */
const signOffReportSummary = async (reportId, req = null) => {
  const report = await LabReport.findById(reportId);
  if (!report) {
    throw new Error('Lab report not found');
  }

  report.aiSummary.status = 'available';
  report.aiSummary.signedOffBy = req?.user?.id || null;
  report.aiSummary.signedOffAt = new Date();
  await report.save();

  logAudit({
    clinicId: report.clinicId,
    userId: req?.user?.id,
    userRole: req?.user?.role || 'lab_technician',
    action: 'LAB_AI_SUMMARY_SIGNED_OFF',
    resourceType: 'LabReport',
    resourceId: report._id.toString(),
    details: { reportNumber: report.reportNumber },
    req,
  });

  return report;
};

/**
 * Generate secure signed download link for patient or doctor
 */
const getSecureDownloadUrl = (report, user) => {
  const token = generateSignedDownloadToken(report._id.toString(), user.id, 900); // 15 mins
  return `/api/v1/patient/reports/download/${token}`;
};

module.exports = {
  updateOrderStatus,
  createLabReport,
  publishLabReport,
  signOffReportSummary,
  getSecureDownloadUrl,
  bumpParentConsultationQueueOnReportReady,
};
