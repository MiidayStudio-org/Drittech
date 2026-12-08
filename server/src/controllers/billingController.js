const crypto = require('crypto');
const Invoice = require('../models/Invoice');
const Patient = require('../models/Patient');
const Clinic = require('../models/Clinic');
const { logAudit } = require('../services/auditService');
const { getIO } = require('../config/socket');

/**
 * Minimal pure-Node PDF 1.4 generator for GST-compliant invoices (zero external binary deps)
 */
const buildGstInvoicePdfBuffer = ({ invoice, clinicName, patientName, patientIdStr }) => {
  const escapePdfText = (str) =>
    String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/[^\x20-\x7E]/g, ' ');

  const lines = [
    `${clinicName || 'Drittech Health Polyclinic & Diagnostic Center'}`,
    `TAX INVOICE (GST COMPLIANT)   |   GSTIN: ${invoice.gstin || '27AABCD1234E1Z5'}`,
    `--------------------------------------------------------------------------`,
    `Invoice No: ${invoice.invoiceNumber}   Date: ${new Date(invoice.createdAt).toISOString().split('T')[0]}`,
    `Patient: ${patientName || 'Patient'} (${patientIdStr || 'N/A'})`,
    `Status: ${invoice.status.toUpperCase()}   Method: ${(invoice.paymentMethod || 'none').toUpperCase()}`,
    `--------------------------------------------------------------------------`,
    `ITEM DESCRIPTION                           QTY    RATE     GST     TOTAL`,
    `--------------------------------------------------------------------------`,
  ];

  (invoice.items || []).forEach((item) => {
    const desc = String(item.description || 'Service').slice(0, 38).padEnd(40, ' ');
    const qty = String(item.quantity || 1).padStart(3, ' ');
    const rate = Number(item.unitPrice || 0).toFixed(2).padStart(8, ' ');
    const gst = Number(item.gstAmount || 0).toFixed(2).padStart(7, ' ');
    const tot = Number(item.total || 0).toFixed(2).padStart(9, ' ');
    lines.push(`${desc} ${qty} ${rate} ${gst} ${tot}`);
  });

  lines.push(`--------------------------------------------------------------------------`);
  lines.push(`Subtotal:                                                  INR ${Number(invoice.subtotal || 0).toFixed(2)}`);
  lines.push(`CGST (50% of GST):                                         INR ${Number(invoice.cgst || 0).toFixed(2)}`);
  lines.push(`SGST (50% of GST):                                         INR ${Number(invoice.sgst || 0).toFixed(2)}`);
  lines.push(`GRAND TOTAL:                                               INR ${Number(invoice.totalAmount || 0).toFixed(2)}`);
  if (invoice.transactionId) {
    lines.push(`Transaction Ref: ${invoice.transactionId}`);
  }
  lines.push(`--------------------------------------------------------------------------`);
  lines.push(`Computer-generated GST invoice. Valid for clinical & reimbursement records.`);

  let stream = 'BT\n/F1 10 Tf\n48 760 Td\n14 TL\n';
  lines.forEach((line, idx) => {
    if (idx === 0) {
      stream += `(${escapePdfText(line)}) Tj\n`;
    } else {
      stream += `T* (${escapePdfText(line)}) Tj\n`;
    }
  });
  stream += 'ET';

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n'
  );
  objects.push(`4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj\n`);
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n');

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

  return Buffer.from(pdf, 'utf8');
};

/**
 * GET /api/v1/billing/invoices
 */
const getInvoices = async (req, res, next) => {
  try {
    const clinicId = req.user.role === 'super_admin' ? (req.query.clinicId || req.user.clinicId) : req.user.clinicId;
    const { status, patientId, page = 1, limit = 30 } = req.query;

    const query = clinicId ? { clinicId } : {};

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({
        $or: [{ userId: req.user.id }, { email: req.user.email }],
      });
      if (!patient) {
        return res.json({ success: true, data: [] });
      }
      query.patientId = patient._id;
    } else if (patientId) {
      query.patientId = patientId;
    }

    if (status) query.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const invoices = await Invoice.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('patientId', 'fullName patientIdentifier phone email')
      .populate('labOrderIds', 'orderNumber testType status');

    res.json({ success: true, data: invoices });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/billing/invoices
 */
const createInvoice = async (req, res, next) => {
  try {
    const clinicId = req.user.clinicId || req.body.clinicId;
    const { patientId, appointmentId = null, consultationId = null, labOrderIds = [], items = [], gstin } = req.body;

    if (!patientId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'patientId and at least one billing item are required' });
    }

    let subtotal = 0;
    let totalGst = 0;

    const computedItems = items.map((item) => {
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.unitPrice || 0);
      const gstRate = item.gstRate !== undefined ? Number(item.gstRate) : 18;
      const lineSub = qty * unitPrice;
      const gstAmount = Number(((lineSub * gstRate) / 100).toFixed(2));
      const total = Number((lineSub + gstAmount).toFixed(2));

      subtotal += lineSub;
      totalGst += gstAmount;

      return {
        description: item.description,
        category: item.category || 'lab',
        quantity: qty,
        unitPrice,
        gstRate,
        gstAmount,
        total,
      };
    });

    const cgst = Number((totalGst / 2).toFixed(2));
    const sgst = Number((totalGst / 2).toFixed(2));
    const totalAmount = Number((subtotal + totalGst).toFixed(2));

    const count = await Invoice.countDocuments({ clinicId });
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}-${Date.now().toString().slice(-3)}`;

    const invoice = await Invoice.create({
      clinicId,
      patientId,
      appointmentId,
      consultationId,
      labOrderIds,
      invoiceNumber,
      gstin: gstin || '27AABCD1234E1Z5',
      items: computedItems,
      subtotal: Number(subtotal.toFixed(2)),
      cgst,
      sgst,
      totalAmount,
      status: 'pending',
    });

    const populated = await Invoice.findById(invoice._id)
      .populate('patientId', 'fullName patientIdentifier phone email')
      .populate('labOrderIds', 'orderNumber testType status');

    logAudit({
      clinicId,
      userId: req.user.id,
      userRole: req.user.role,
      action: 'INVOICE_CREATED',
      resourceType: 'Invoice',
      resourceId: invoice._id.toString(),
      details: { invoiceNumber, totalAmount, labOrderIds },
      req,
    });

    try {
      const io = getIO();
      io.to(`clinic:${clinicId}`).emit('invoice:created', populated);
    } catch (e) {}

    res.status(201).json({ success: true, message: 'GST Invoice generated', data: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/billing/invoices/:id/pay
 */
const payInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (invoice.status === 'paid') {
      return res.json({ success: true, message: 'Invoice is already paid', data: invoice });
    }

    invoice.status = 'paid';
    invoice.paymentMethod = req.body.paymentMethod || 'upi';
    invoice.transactionId = req.body.transactionId || `TXN-${Date.now()}`;
    invoice.paidAt = new Date();
    await invoice.save();

    logAudit({
      clinicId: invoice.clinicId,
      userId: req.user.id,
      userRole: req.user.role,
      action: 'INVOICE_PAID',
      resourceType: 'Invoice',
      resourceId: invoice._id.toString(),
      details: { invoiceNumber: invoice.invoiceNumber, paymentMethod: invoice.paymentMethod, transactionId: invoice.transactionId },
      req,
    });

    try {
      const io = getIO();
      io.to(`clinic:${invoice.clinicId}`).emit('invoice:paid', invoice);
    } catch (e) {}

    res.json({ success: true, message: 'Payment recorded. Lab specimen collection unlocked.', data: invoice });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/billing/invoices/:id/waive
 */
const waiveInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    const beforeState = { status: invoice.status, paymentMethod: invoice.paymentMethod };
    invoice.status = 'waived';
    invoice.paymentMethod = 'waived';
    invoice.waivedBy = req.user.id;
    invoice.waiveReason = req.body.reason || 'Waived by clinic administrator';
    invoice.paidAt = new Date();
    await invoice.save();

    logAudit({
      clinicId: invoice.clinicId,
      userId: req.user.id,
      userRole: req.user.role,
      action: 'INVOICE_WAIVED',
      resourceType: 'Invoice',
      resourceId: invoice._id.toString(),
      before: beforeState,
      after: { status: invoice.status, paymentMethod: invoice.paymentMethod, waiveReason: invoice.waiveReason },
      details: { invoiceNumber: invoice.invoiceNumber, reason: invoice.waiveReason },
      req,
    });

    try {
      const io = getIO();
      io.to(`clinic:${invoice.clinicId}`).emit('invoice:paid', invoice);
    } catch (e) {}

    res.json({ success: true, message: 'Invoice waived. Lab specimen collection unlocked.', data: invoice });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/billing/invoices/:id/pdf
 */
const downloadInvoicePdf = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('patientId', 'fullName patientIdentifier')
      .populate('clinicId', 'name');

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    const pdfBuffer = buildGstInvoicePdfBuffer({
      invoice,
      clinicName: invoice.clinicId?.name,
      patientName: invoice.patientId?.fullName,
      patientIdStr: invoice.patientId?.patientIdentifier,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/billing/webhook/payment
 * UPI / Payment Gateway Webhook Handler
 */
const handlePaymentWebhook = async (req, res, next) => {
  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    const sig = req.headers['x-webhook-signature'];

    if (secret && sig) {
      const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');
      if (sig !== expected) {
        return res.status(401).json({ success: false, message: 'Invalid payment webhook signature' });
      }
    }

    const { invoiceId, invoiceNumber, transactionId, paymentMethod = 'upi', status = 'captured' } = req.body;
    if (status !== 'captured' && status !== 'paid' && status !== 'success') {
      return res.json({ success: true, ignored: true, message: 'Non-capture webhook ignored' });
    }

    const invoice = invoiceId
      ? await Invoice.findById(invoiceId)
      : await Invoice.findOne({ invoiceNumber });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found for webhook' });
    }

    if (invoice.status === 'paid') {
      return res.json({ success: true, idempotent: true, data: invoice });
    }

    invoice.status = 'paid';
    invoice.paymentMethod = paymentMethod;
    invoice.transactionId = transactionId || `UPI-${Date.now()}`;
    invoice.paidAt = new Date();
    await invoice.save();

    logAudit({
      clinicId: invoice.clinicId,
      userId: null,
      userRole: 'webhook',
      action: 'INVOICE_WEBHOOK_PAID',
      resourceType: 'Invoice',
      resourceId: invoice._id.toString(),
      details: { invoiceNumber: invoice.invoiceNumber, transactionId: invoice.transactionId, paymentMethod },
      req,
    });

    try {
      const io = getIO();
      io.to(`clinic:${invoice.clinicId}`).emit('invoice:paid', invoice);
    } catch (e) {}

    res.json({ success: true, message: 'Webhook processed and invoice marked paid', data: invoice });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInvoices,
  createInvoice,
  payInvoice,
  waiveInvoice,
  downloadInvoicePdf,
  handlePaymentWebhook,
};
