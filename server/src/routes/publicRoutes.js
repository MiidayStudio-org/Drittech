const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const appointmentController = require('../controllers/appointmentController');

router.post('/contact', contactController.submitContactForm);
router.post('/kiosk/check-in', appointmentController.kioskSelfCheckIn);

module.exports = router;
