const db = require('../config/db');

const OFFER_SELECT = `
  SELECT
    o.*,
    u.full_name AS provider_name,
    u.avatar AS provider_avatar,
    u.rating AS provider_rating,
    u.total_reviews AS provider_reviews_count
  FROM offers o
  JOIN users u ON u.id = o.provider_id
`;

async function findByBookingId(bookingId, providerId = null) {
  if (providerId) {
    const { rows } = await db.query(
      `${OFFER_SELECT}
       WHERE o.booking_id = $1 AND o.provider_id = $2
       ORDER BY o.created_at ASC`,
      [bookingId, providerId]
    );
    return rows;
  }

  const { rows } = await db.query(
    `${OFFER_SELECT}
     WHERE o.booking_id = $1
     ORDER BY o.created_at ASC`,
    [bookingId]
  );
  return rows;
}

async function findById(id, client = db) {
  const { rows } = await client.query(`${OFFER_SELECT} WHERE o.id = $1`, [id]);
  return rows[0] || null;
}

async function findByBookingAndProvider(bookingId, providerId) {
  const { rows } = await db.query(
    `${OFFER_SELECT} WHERE o.booking_id = $1 AND o.provider_id = $2`,
    [bookingId, providerId]
  );
  return rows[0] || null;
}

async function upsertOffer({
  id,
  bookingId,
  providerId,
  price,
  etaMinutes,
  message = '',
  providerDistanceKm = 1.5,
}) {
  const { rows } = await db.query(
    `INSERT INTO offers (id, booking_id, provider_id, price, eta_minutes, message, provider_distance_km)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (booking_id, provider_id)
     DO UPDATE SET
       price = EXCLUDED.price,
       eta_minutes = EXCLUDED.eta_minutes,
       message = EXCLUDED.message,
       provider_distance_km = EXCLUDED.provider_distance_km,
       updated_at = NOW()
     RETURNING id`,
    [id, bookingId, providerId, price, etaMinutes, message, providerDistanceKm]
  );

  return findById(rows[0].id);
}

module.exports = {
  findByBookingId,
  findById,
  findByBookingAndProvider,
  upsertOffer,
};
