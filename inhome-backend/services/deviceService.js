// v1 stub: push token registration
const crypto = require('crypto');
const deviceRepository = require('../repositories/deviceRepository');

async function registerDevice(userId, { token, platform = 'unknown' }) {
  const row = await deviceRepository.upsert({
    id: `dev_${crypto.randomUUID()}`,
    userId,
    token: token.trim(),
    platform: String(platform || 'unknown'),
  });

  return {
    id: row.id,
    token: row.token,
    platform: row.platform,
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

module.exports = {
  registerDevice,
};
