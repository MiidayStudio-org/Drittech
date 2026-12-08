const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['consultation', 'lab', 'radiology', 'procedure', 'deposit'],
      default: 'lab',
    },
    quantity: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, default: 18 }, // percentage e.g. 0, 5, 12, 18
    gstAmount: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true,
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null,
    },
    consultationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultation',
      default: null,
    },
    labOrderIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LabOrder',
      },
    ],
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    gstin: {
      type: String,
      default: '27AABCD1234E1Z5',
    },
    items: {
      type: [invoiceItemSchema],
      default: [],
    },
    subtotal: { type: Number, required: true, default: 0 },
    cgst: { type: Number, default: 0 },
    sgst: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'paid', 'waived', 'refunded'],
      default: 'pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'cash', 'waived', 'gateway', 'none'],
      default: 'none',
    },
    transactionId: {
      type: String,
      default: '',
      index: true,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    waivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    waiveReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

invoiceSchema.index({ clinicId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
