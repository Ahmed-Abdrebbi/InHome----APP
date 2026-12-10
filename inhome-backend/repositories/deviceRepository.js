const db = require('../config/db');

async function upsert({ id, userId, token, platform = 'unknown' }) {
  const { rows } = await db.query(
    `INSERT INTO devices (id, user_id, token, platform)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (token)
     DO UPDATE SET
       user_id = EXCLUDED.user_id,
       platform = EXCLUDED.platform,
       updated_at = NOW()
     RETURNING *`,
    [id, userId, token, platform]
  );
  return rows[0];
}

module.exports = {
  upsert,
};
