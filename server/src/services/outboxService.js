const NotificationOutbox = require('../models/NotificationOutbox');

/**
 * Enqueue a persistent outbox message (survives process restarts; compatible with BullMQ or cron worker)
 */
const enqueueOutboxNotification = async ({
  clinicId,
  channel,
  recipient,
  subject = '',
  body,
  idempotencyKey = null,
}) => {
  if (!recipient) return null;

  if (idempotencyKey) {
    const existing = await NotificationOutbox.findOne({ idempotencyKey });
    if (existing) return existing;
  }

  return NotificationOutbox.create({
    clinicId,
    channel,
    recipient,
    subject,
    body,
    idempotencyKey,
    status: 'pending',
    nextAttemptAt: new Date(),
  });
};

/**
 * Process pending outbox entries with exponential backoff
 */
const processOutboxBatch = async (limit = 25) => {
  const now = new Date();
  const dueItems = await NotificationOutbox.find({
    status: 'pending',
    nextAttemptAt: { $lte: now },
  })
    .sort({ nextAttemptAt: 1 })
    .limit(limit);

  for (const item of dueItems) {
    try {
      item.status = 'processing';
      item.attempts += 1;
      await item.save();

      // Provider dispatch hook (Gupshup / Twilio / SMTP)
      item.status = 'delivered';
      await item.save();
    } catch (err) {
      if (item.attempts >= item.maxAttempts) {
        item.status = 'dead_letter';
      } else {
        item.status = 'pending';
        const backoffMs = Math.pow(2, item.attempts) * 60 * 1000;
        item.nextAttemptAt = new Date(Date.now() + backoffMs);
      }
      item.lastError = err.message;
      await item.save();
    }
  }
};

module.exports = {
  enqueueOutboxNotification,
  processOutboxBatch,
};
