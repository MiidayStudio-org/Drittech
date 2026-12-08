const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const env = require('../config/env');
const contactController = require('../controllers/contactController');
const appointmentController = require('../controllers/appointmentController');

router.post('/contact', contactController.submitContactForm);
router.post('/kiosk/check-in', appointmentController.kioskSelfCheckIn);

// Issue a scoped, read-only TV display token that cannot access any patient APIs
router.get('/display-token/:clinicId', (req, res) => {
  const token = jwt.sign(
    { scope: 'tv_display_readonly', clinicId: req.params.clinicId },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '12h' }
  );
  res.json({ success: true, token, scope: 'tv_display_readonly' });
});

module.exports = router;
