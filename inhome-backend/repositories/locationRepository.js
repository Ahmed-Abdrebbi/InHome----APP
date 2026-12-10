const db = require('../config/db');

async function upsert({ bookingId, workerId, latitude, longitude }) {
  const { rows } = await db.query(
    `INSERT INTO booking_locations (booking_id, worker_id, latitude, longitude, updated_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (booking_id)
     DO UPDATE SET
       worker_id = EXCLUDED.worker_id,
       latitude = EXCLUDED.latitude,
       longitude = EXCLUDED.longitude,
       updated_at = NOW()
     RETURNING *`,
    [bookingId, workerId, latitude, longitude]
  );
  return rows[0];
}

async function findByBookingId(bookingId) {
  const { rows } = await db.query(
    'SELECT * FROM booking_locations WHERE booking_id = $1',
    [bookingId]
  );
  return rows[0] || null;
}

module.exports = {
  upsert,
  findByBookingId,
};
