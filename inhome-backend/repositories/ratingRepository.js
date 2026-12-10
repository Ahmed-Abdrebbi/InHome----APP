const db = require('../config/db');

async function createWithStatsUpdate({ id, bookingId, raterId, providerId, rating, comment }) {
  return db.withTransaction(async (tx) => {
    const insertRes = await tx.query(
      `INSERT INTO ratings (id, booking_id, rater_id, provider_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, bookingId, raterId, providerId, rating, comment]
    );

    const statsRes = await tx.query(
      `SELECT
         ROUND(AVG(rating)::numeric, 2) AS avg_rating,
         COUNT(*)::int AS total_reviews
       FROM ratings
       WHERE provider_id = $1`,
      [providerId]
    );

    const { avg_rating: avgRating, total_reviews: totalReviews } = statsRes.rows[0];
    await tx.query(
      `UPDATE users
       SET rating = $2, total_reviews = $3, updated_at = NOW()
       WHERE id = $1`,
      [providerId, avgRating || 5.0, totalReviews]
    );

    return insertRes.rows[0];
  });
}

module.exports = {
  createWithStatsUpdate,
};
