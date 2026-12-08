const crypto = require('crypto');
const AuditLog = require('../models/AuditLog');

const logAudit = async ({
  clinicId = null,
  userId = null,
  userRole = 'anonymous',
  action,
  resourceType,
  resourceId = '',
  details = {},
  before = null,
  after = null,
  req = null,
}) => {
  try {
    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || '127.0.0.1';
    const userAgent = req?.headers?.['user-agent'] || 'unknown';

    // Link to latest hash in clinic chain for tamper-evident auditability
    const lastEntry = await AuditLog.findOne(clinicId ? { clinicId } : {})
      .sort({ createdAt: -1 })
      .select('entryHash');

    const previousHash = lastEntry?.entryHash || 'GENESIS';
    const payload = JSON.stringify({
      previousHash,
      clinicId: clinicId ? String(clinicId) : null,
      userId: userId ? String(userId) : null,
      action,
      resourceType,
      resourceId,
      before,
      after,
      details,
    });
    const entryHash = crypto.createHash('sha256').update(payload).digest('hex');

    await AuditLog.create({
      clinicId,
      userId,
      userRole,
      action,
      resourceType,
      resourceId,
      details,
      before,
      after,
      previousHash,
      entryHash,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    console.error('[Audit Log Error] Failed to write audit entry:', error.message);
  }
};

module.exports = {
  logAudit,
};
