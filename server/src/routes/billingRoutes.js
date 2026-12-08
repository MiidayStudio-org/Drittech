const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

// Public UPI / Payment Gateway Webhook
router.post('/webhook/payment', billingController.handlePaymentWebhook);

// Authenticated Billing Routes
router.use(authenticate);

router.get(
  '/invoices',
  authorize(['super_admin', 'clinic_admin', 'receptionist', 'doctor', 'lab_technician', 'patient']),
  billingController.getInvoices
);
router.post(
  '/invoices',
  authorize(['super_admin', 'clinic_admin', 'receptionist', 'doctor', 'lab_technician']),
  billingController.createInvoice
);
router.post(
  '/invoices/:id/pay',
  authorize(['super_admin', 'clinic_admin', 'receptionist', 'patient']),
  billingController.payInvoice
);
router.post(
  '/invoices/:id/waive',
  authorize(['super_admin', 'clinic_admin', 'receptionist']),
  billingController.waiveInvoice
);
router.get(
  '/invoices/:id/pdf',
  authorize(['super_admin', 'clinic_admin', 'receptionist', 'doctor', 'lab_technician', 'patient']),
  billingController.downloadInvoicePdf
);

module.exports = router;
