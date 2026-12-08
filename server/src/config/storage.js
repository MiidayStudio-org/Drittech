const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const env = require('./env');

const uploadsDir = path.resolve(env.LOCAL_STORAGE_DIR);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Generate a signed token for secure, expiring download authorization
const generateSignedDownloadToken = (reportId, userId, expiresInSeconds = 900) => {
  const expiresAt = Date.now() + expiresInSeconds * 1000;
  const payload = `${reportId}:${userId}:${expiresAt}`;
  const signature = crypto
    .createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(payload)
    .digest('hex');
  return Buffer.from(JSON.stringify({ reportId, userId, expiresAt, signature })).toString('base64url');
};

const verifySignedDownloadToken = (token) => {
  try {
    const raw = Buffer.from(token, 'base64url').toString('utf-8');
    const data = JSON.parse(raw);
    if (!data.reportId || !data.userId || !data.expiresAt || !data.signature) {
      return { valid: false, error: 'Malformed token' };
    }
    if (Date.now() > data.expiresAt) {
      return { valid: false, error: 'Download link has expired' };
    }
    const payload = `${data.reportId}:${data.userId}:${data.expiresAt}`;
    const expectedSignature = crypto
      .createHmac('sha256', env.JWT_ACCESS_SECRET)
      .update(payload)
      .digest('hex');
    if (crypto.timingSafeEqual(Buffer.from(data.signature), Buffer.from(expectedSignature))) {
      return { valid: true, data };
    }
    return { valid: false, error: 'Invalid signature' };
  } catch (err) {
    return { valid: false, error: 'Token verification failed' };
  }
};

/**
 * Generate an AWS S3 / Cloudflare R2 SigV4 pre-signed GET URL when STORAGE_PROVIDER is 's3' or 'r2'
 */
const generateS3PresignedUrl = (objectKey, expiresInSeconds = 900) => {
  if (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
    return null;
  }

  const endpoint = env.S3_ENDPOINT || `https://${env.S3_BUCKET}.s3.${env.S3_REGION}.amazonaws.com`;
  const host = new URL(endpoint).host;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${env.S3_REGION}/s3/aws4_request`;
  const encodedKey = encodeURIComponent(objectKey).replace(/%2F/g, '/');

  const queryParams = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${env.S3_ACCESS_KEY_ID}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresInSeconds),
    'X-Amz-SignedHeaders': 'host',
  }).toString();

  const canonicalRequest = `GET\n/${encodedKey}\n${queryParams}\nhost:${host}\n\nhost\nUNSIGNED-PAYLOAD`;
  const hashCanonical = crypto.createHash('sha256').update(canonicalRequest).digest('hex');
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${hashCanonical}`;

  const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
  const kDate = hmac(`AWS4${env.S3_SECRET_ACCESS_KEY}`, dateStamp);
  const kRegion = hmac(kDate, env.S3_REGION);
  const kService = hmac(kRegion, 's3');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  return `${endpoint}/${encodedKey}?${queryParams}&X-Amz-Signature=${signature}`;
};

module.exports = {
  uploadsDir,
  generateSignedDownloadToken,
  verifySignedDownloadToken,
  generateS3PresignedUrl,
};
