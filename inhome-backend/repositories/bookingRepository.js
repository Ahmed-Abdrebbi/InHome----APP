const db = require('../config/db');

const BOOKING_SELECT = `
  SELECT
    b.*,
    c.full_name AS client_name,
    c.phone AS client_phone,
    w.full_name AS worker_full_name,
    w.avatar AS worker_avatar,
    w.rating AS worker_rating,
    w.phone AS worker_phone,
    o_acc.eta_minutes AS worker_eta_minutes
  FROM bookings b
  JOIN users c ON c.id = b.client_id
  LEFT JOIN users w ON w.id = b.assigned_worker_id
  LEFT JOIN offers o_acc
    ON o_acc.booking_id = b.id
   AND o_acc.provider_id = b.assigned_worker_id
   AND o_acc.status = 'ACCEPTED'
`;

async function expireOverduePending(client = db) {
  await client.query(
    `UPDATE bookings
     SET status = 'EXPIRED', updated_at = NOW()
     WHERE status = 'PENDING' AND expires_at < NOW()`
  );
}

async function create({
  id,
  clientId,
  categoryId,
  address,
  latitude,
  longitude,
  proposedPrice,
  description = '',
  tier = 'STANDARD',
  serviceTypes = [],
  materialIncluded = false,
  photoUrls = [],
}) {
  await db.query(
    `INSERT INTO bookings (
       id, client_id, category_id, address, latitude, longitude,
       proposed_price, description, tier, service_types, material_included, photo_urls
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12::jsonb)`,
    [
      id,
      clientId,
      categoryId,
      address,
      latitude,
      longitude,
      proposedPrice,
      description,
      tier,
      JSON.stringify(serviceTypes),
      materialIncluded,
      JSON.stringify(photoUrls),
    ]
  );

  return findById(id);
}

async function findById(id, client = db) {
  const { rows } = await client.query(`${BOOKING_SELECT} WHERE b.id = $1`, [id]);
  return rows[0] || null;
}

async function findMine(userId) {
  const { rows } = await db.query(
    `${BOOKING_SELECT}
     WHERE b.client_id = $1 OR b.assigned_worker_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return rows;
}

async function findNearbyFeed({ workerId, category = null, latitude = null, longitude = null, radiusKm = 25 }) {
  const params = [workerId];
  let categoryClause = '';

  if (category && category !== 'tous' && category !== 'All') {
    params.push(category);
    categoryClause = `AND b.category_id = $${params.length}`;
  }

  let distanceSelect = '0 AS distance_km';
  let distanceWhere = '';

  if (latitude != null && longitude != null) {
    params.push(latitude, longitude, radiusKm);
    const latIdx = params.length - 2;
    const lngIdx = params.length - 1;
    const radIdx = params.length;
    distanceSelect = `
      (
        6371 * acos(
          LEAST(1.0, GREATEST(-1.0,
            cos(radians($${latIdx})) * cos(radians(b.latitude)) *
            cos(radians(b.longitude) - radians($${lngIdx})) +
            sin(radians($${latIdx})) * sin(radians(b.latitude))
          ))
        )
      ) AS distance_km
    `;
    distanceWhere = `
      AND (
        b.assigned_worker_id = $1 OR (
          6371 * acos(
            LEAST(1.0, GREATEST(-1.0,
              cos(radians($${latIdx})) * cos(radians(b.latitude)) *
              cos(radians(b.longitude) - radians($${lngIdx})) +
              sin(radians($${latIdx})) * sin(radians(b.latitude))
            ))
          )
        ) <= $${radIdx}
      )
    `;
  }

  const sql = `
    SELECT
      b.*,
      c.full_name AS client_name,
      c.phone AS client_phone,
      w.full_name AS worker_full_name,
      w.avatar AS worker_avatar,
      w.rating AS worker_rating,
      w.phone AS worker_phone,
      o_acc.eta_minutes AS worker_eta_minutes,
      ${distanceSelect}
    FROM bookings b
    JOIN users c ON c.id = b.client_id
    LEFT JOIN users w ON w.id = b.assigned_worker_id
    LEFT JOIN offers o_acc
      ON o_acc.booking_id = b.id
     AND o_acc.provider_id = b.assigned_worker_id
     AND o_acc.status = 'ACCEPTED'
    WHERE (
      (b.status = 'PENDING' AND b.client_id <> $1)
      OR (b.assigned_worker_id = $1 AND b.status IN ('MATCHED', 'EN_ROUTE', 'ARRIVED', 'IN_PROGRESS'))
    )
    ${categoryClause}
    ${distanceWhere}
    ORDER BY b.created_at DESC
  `;

  const { rows } = await db.query(sql, params);
  return rows;
}

async function updatePrice(id, newPrice) {
  await db.query(
    `UPDATE bookings
     SET proposed_price = $2,
         expires_at = NOW() + INTERVAL '15 minutes',
         updated_at = NOW()
     WHERE id = $1`,
    [id, newPrice]
  );
  return findById(id);
}

async function cancel(id, reason) {
  await db.query(
    `UPDATE bookings
     SET status = 'CANCELLED',
         cancel_reason = $2,
         updated_at = NOW()
     WHERE id = $1`,
    [id, reason]
  );
  return findById(id);
}

async function updateStatus(id, nextStatus) {
  await db.query(
    `UPDATE bookings
     SET status = $2::text,
         completed_at = CASE WHEN $2::text = 'COMPLETED' THEN NOW() ELSE completed_at END,
         updated_at = NOW()
     WHERE id = $1`,
    [id, nextStatus]
  );
  return findById(id);
}

module.exports = {
  expireOverduePending,
  create,
  findById,
  findMine,
  findNearbyFeed,
  updatePrice,
  cancel,
  updateStatus,
};
