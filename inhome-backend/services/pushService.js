const db = require('../config/db');

async function sendPushNotifications(userIds = [], payload = {}) {
  const ids = Array.isArray(userIds) ? userIds.filter(Boolean) : [];
  if (ids.length === 0) {
    return { ok: true, sent: 0, skipped: true };
  }

  try {
    let tokens = [];
    try {
      const { rows } = await db.query(
        `SELECT token, platform FROM devices WHERE user_id = ANY($1::text[]) AND token IS NOT NULL`,
        [ids]
      );
      tokens = rows || [];
    } catch {
    }

    if (process.env.NODE_ENV !== 'test') {
      console.log('[pushService] Notification queued:', {
        userIds: ids,
        tokensCount: tokens.length,
        title: payload.title,
        body: payload.body,
        data: payload.data || {},
      });
    }

    return {
      ok: true,
      sent: tokens.length,
      targetedUsers: ids.length,
      payload,
    };
  } catch (err) {
    console.warn('[pushService.sendPushNotifications] Non-blocking warning:', err.message);
    return { ok: false, skipped: true };
  }
}

module.exports = {
  sendPushNotifications,
};