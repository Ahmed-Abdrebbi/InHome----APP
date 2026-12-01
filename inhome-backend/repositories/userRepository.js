const db = require('../config/db');

async function findById(id) {
  const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

async function findByPhone(phone) {
  const { rows } = await db.query('SELECT * FROM users WHERE phone = $1', [phone]);
  return rows[0] || null;
}

async function create({
  id,
  fullName,
  phone,
  email = null,
  passwordHash,
  role = 'CLIENT',
  avatar = null,
  category = null,
  isOnline = false,
  rating = 5.0,
  totalReviews = 0,
  latitude = null,
  longitude = null,
  address = null,
  bio = null,
}) {
  const { rows } = await db.query(
    `INSERT INTO users (
       id, full_name, phone, email, password_hash, role, avatar,
       category, is_online, rating, total_reviews, latitude, longitude, address, bio
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
     RETURNING *`,
    [
      id,
      fullName,
      phone,
      email,
      passwordHash,
      role,
      avatar,
      category,
      isOnline,
      rating,
      totalReviews,
      latitude,
      longitude,
      address,
      bio,
    ]
  );
  return rows[0];
}

async function findNearbyWorkers({ latitude, longitude, category = null, radiusKm = 15 }) {
  const params = [latitude, longitude, radiusKm];
  let categoryClause = '';
  if (category && category !== 'tous' && category !== 'All') {
    params.push(category);
    categoryClause = `AND u.category = $${params.length}`;
  }

  const sql = `
    SELECT * FROM (
      SELECT
        u.*,
        (
          6371 * acos(
            LEAST(1.0, GREATEST(-1.0,
              cos(radians($1)) * cos(radians(u.latitude)) *
              cos(radians(u.longitude) - radians($2)) +
              sin(radians($1)) * sin(radians(u.latitude))
            ))
          )
        ) AS distance_km
      FROM users u
      WHERE u.role IN ('WORKER', 'BOTH')
        AND u.is_online = TRUE
        AND u.latitude IS NOT NULL
        AND u.longitude IS NOT NULL
        ${categoryClause}
    ) sub
    WHERE sub.distance_km <= $3
    ORDER BY sub.distance_km ASC, sub.rating DESC
  `;

  const { rows } = await db.query(sql, params);
  return rows;
}

async function updateWorkerAvailability(userId, isOnline) {
  const { rows } = await db.query(
    `UPDATE users
     SET is_online = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [userId, isOnline]
  );
  return rows[0] || null;
}

async function updateProfile(userId, updates) {
  const allowedMap = {
    fullName: 'full_name',
    avatar: 'avatar',
    category: 'category',
    bio: 'bio',
    address: 'address',
    latitude: 'latitude',
    longitude: 'longitude',
    isOnline: 'is_online',
    role: 'role',
  };

  const sets = [];
  const values = [];

  for (const [key, col] of Object.entries(allowedMap)) {
    if (updates[key] !== undefined) {
      values.push(updates[key]);
      sets.push(`${col} = $${values.length}`);
    }
  }

  if (sets.length === 0) {
    return findById(userId);
  }

  values.push(userId);
  const { rows } = await db.query(
    `UPDATE users
     SET ${sets.join(', ')}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );
  return rows[0] || null;
}

module.exports = {
  findById,
  findByPhone,
  create,
  findNearbyWorkers,
  updateWorkerAvailability,
  updateProfile,
};
