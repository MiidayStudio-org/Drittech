const Doctor = require('../models/Doctor');
const Consultation = require('../models/Consultation');
const Clinic = require('../models/Clinic');
const QueueEntry = require('../models/QueueEntry');

const APPOINTMENT_TYPE_MULTIPLIERS = {
  new_consult: 1.15,
  consultation: 1.0,
  follow_up: 0.75,
  lab_review: 0.65,
};

/**
 * Calculates dynamic estimated wait time for a patient in queue,
 * enriched with online doctor consultation velocity, pending lab-return backlog, and visit type.
 */
const estimateWaitTime = async ({
  clinicId,
  departmentId,
  doctorId,
  patientsAhead = 0,
  priority = 'normal',
  appointmentType = 'consultation',
}) => {
  let avgDuration = 15; // default fallback minutes
  let pendingLabBacklog = 0;

  try {
    // 1. Historical + Online Consultation Velocity (last 5 consults today)
    if (doctorId) {
      const doctor = await Doctor.findById(doctorId);
      if (doctor && doctor.avgConsultationMinutes) {
        avgDuration = doctor.avgConsultationMinutes;
      }

      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const recentToday = await Consultation.find({
        doctorId,
        status: 'completed',
        completedAt: { $gte: startOfToday },
        durationMinutes: { $gt: 2, $lt: 90 },
      })
        .sort({ completedAt: -1 })
        .limit(5)
        .select('durationMinutes');

      if (recentToday.length >= 2) {
        const liveAvg = recentToday.reduce((acc, c) => acc + (c.durationMinutes || 15), 0) / recentToday.length;
        avgDuration = Math.round(0.65 * liveAvg + 0.35 * avgDuration);
      } else {
        const recentHistorical = await Consultation.find({
          doctorId,
          status: 'completed',
          durationMinutes: { $gt: 2, $lt: 90 },
        })
          .sort({ completedAt: -1 })
          .limit(10)
          .select('durationMinutes');

        if (recentHistorical.length >= 3) {
          const total = recentHistorical.reduce((acc, c) => acc + (c.durationMinutes || 15), 0);
          avgDuration = Math.round(total / recentHistorical.length);
        }
      }
    } else {
      const clinic = await Clinic.findById(clinicId);
      if (clinic?.settings?.averageConsultationTimeMinutes) {
        avgDuration = clinic.settings.averageConsultationTimeMinutes;
      }
    }

    // 2. Pending lab-return backlog in department
    if (clinicId && departmentId) {
      pendingLabBacklog = await QueueEntry.countDocuments({
        clinicId,
        departmentId,
        status: 'pending_lab_review',
      });
    }

    // 3. Apply priority and appointment-type modifiers
    let priorityFactor = 1.0;
    if (priority === 'urgent' || priority === 'emergency' || priority === 'priority_review') {
      priorityFactor = 0.5;
    } else if (priority === 'senior_child') {
      priorityFactor = 0.85;
    }

    const typeMultiplier = APPOINTMENT_TYPE_MULTIPLIERS[String(appointmentType || 'consultation').toLowerCase()] || 1.0;
    const backlogMinutes = priority === 'priority_review' ? 0 : pendingLabBacklog * 5;

    const rawEstimatedMinutes = Math.max(
      0,
      Math.round(patientsAhead * avgDuration * typeMultiplier * priorityFactor + backlogMinutes)
    );

    return {
      estimatedMinutes: rawEstimatedMinutes,
      avgConsultationDuration: avgDuration,
      pendingLabBacklog,
      confidence: patientsAhead > 5 ? 'medium' : 'high',
      formula: `${patientsAhead} ahead × ~${avgDuration}m (${appointmentType}) + ${backlogMinutes}m lab backlog`,
    };
  } catch (error) {
    console.error('[Wait Estimator Error]', error.message);
    return {
      estimatedMinutes: Math.max(0, patientsAhead * 15),
      avgConsultationDuration: 15,
      pendingLabBacklog: 0,
      confidence: 'fallback',
      formula: 'Baseline fallback: 15 min per patient',
    };
  }
};

module.exports = {
  estimateWaitTime,
};
