const db = require('../config/db');

async function findByBookingId(bookingId, sinceIso = null) {
  if (sinceIso) {
    const { rows } = await db.query(
      `SELECT * FROM messages
       WHERE booking_id = $1 AND created_at > $2::timestamptz
       ORDER BY created_at ASC`,
      [bookingId, sinceIso]
    );
    return rows;
  }

  const { rows } = await db.query(
    `SELECT * FROM messages
     WHERE booking_id = $1
     ORDER BY created_at ASC`,
    [bookingId]
  );
  return rows;
}

async function create({ id, bookingId, senderId, senderName, text, isSystem = false }) {
  const { rows } = await db.query(
    `INSERT INTO messages (id, booking_id, sender_id, sender_name, text, is_system)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, bookingId, senderId, senderName, text, isSystem]
  );
  return rows[0];
}

module.exports = {
  findByBookingId,
  create,
};
