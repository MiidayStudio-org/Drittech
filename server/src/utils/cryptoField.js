const crypto = require('crypto');
const env = require('../config/env');

const getKey = () => {
  const secret = process.env.FIELD_ENCRYPTION_KEY || env.JWT_ACCESS_SECRET || 'drittech_default_field_key';
  return crypto.createHash('sha256').update(secret).digest(); // 32 bytes for AES-256
};

const PREFIX = 'enc:v1:';

const isEncrypted = (value) => typeof value === 'string' && value.startsWith(PREFIX);

const encryptField = (plaintext) => {
  if (plaintext === null || plaintext === undefined || plaintext === '') return plaintext;
  const str = String(plaintext);
  if (isEncrypted(str)) return str;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(str, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
};

const decryptField = (ciphertext) => {
  if (!isEncrypted(ciphertext)) return ciphertext;
  try {
    const payload = ciphertext.slice(PREFIX.length);
    const [ivHex, tagHex, dataHex] = payload.split(':');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch (err) {
    return '[Encrypted]';
  }
};

module.exports = {
  encryptField,
  decryptField,
  isEncrypted,
};
