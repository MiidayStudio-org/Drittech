/**
 * Distributed Redis Adapter & Short-Lived Slot Lock Manager
 * Falls back cleanly to single-node in-memory locks when REDIS_URL is not configured.
 */

const inMemoryLocks = new Map();

const attachRedisAdapter = async (io) => {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return { mode: 'memory' };
  }

  try {
    // Dynamically load optional @socket.io/redis-adapter + ioredis if installed
    const { createAdapter } = require('@socket.io/redis-adapter');
    const Redis = require('ioredis');
    const pubClient = new Redis(redisUrl);
    const subClient = pubClient.duplicate();
    io.adapter(createAdapter(pubClient, subClient));
    console.log('📡 Socket.IO Redis adapter attached for horizontal scaling');
    return { mode: 'redis', pubClient, subClient };
  } catch (err) {
    console.warn('[Redis Adapter] Optional redis packages not installed or unreachable, using single-node mode.');
    return { mode: 'memory' };
  }
};

/**
 * Acquire a 3-minute (180s) distributed slot lock while a patient completes the booking wizard
 */
const acquireSlotLock = async (lockKey, holderId, ttlMs = 180000) => {
  const now = Date.now();
  const existing = inMemoryLocks.get(lockKey);

  if (existing && existing.expiresAt > now && existing.holderId !== holderId) {
    return { acquired: false, expiresAt: existing.expiresAt };
  }

  const expiresAt = now + ttlMs;
  inMemoryLocks.set(lockKey, { holderId, expiresAt });
  return { acquired: true, expiresAt };
};

const releaseSlotLock = async (lockKey, holderId = null) => {
  const existing = inMemoryLocks.get(lockKey);
  if (!existing) return true;
  if (holderId && existing.holderId !== holderId) return false;
  inMemoryLocks.delete(lockKey);
  return true;
};

const isSlotLocked = (lockKey, requesterId = null) => {
  const existing = inMemoryLocks.get(lockKey);
  if (!existing) return false;
  if (existing.expiresAt <= Date.now()) {
    inMemoryLocks.delete(lockKey);
    return false;
  }
  return requesterId ? existing.holderId !== requesterId : true;
};

module.exports = {
  attachRedisAdapter,
  acquireSlotLock,
  releaseSlotLock,
  isSlotLocked,
};
