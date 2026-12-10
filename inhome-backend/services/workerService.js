const db = require('../config/db');
const userRepository = require('../repositories/userRepository');
const { mapUser } = require('../utils/mappers');
const AppError = require('../utils/AppError');

function getProfile(user) {
  return mapUser(user, { includeWorkerFields: true });
}

async function updateProfile(user, updates = {}) {
  const allowed = {};
  const fields = ['fullName', 'category', 'bio', 'address', 'latitude', 'longitude', 'avatar'];

  for (const key of fields) {
    if (updates[key] !== undefined) {
      allowed[key] = updates[key];
    }
  }

  if (user.role === 'CLIENT') {
    allowed.role = 'BOTH';
    if (allowed.isOnline === undefined) {
      allowed.isOnline = true;
    }
  }

  const updated = await userRepository.updateProfile(user.id, allowed);
  return mapUser(updated, { includeWorkerFields: true });
}

async function updateAvailability(user, isOnline) {
  if (typeof isOnline !== 'boolean') {
    throw new AppError('isOnline doit être un booléen.', 400, {
      isOnline: 'Valeur booléenne requise',
    });
  }

  const updated = await userRepository.updateWorkerAvailability(user.id, isOnline);
  return { isOnline: Boolean(updated.is_online) };
}

async function getEarnings(workerId) {
  const summaryRes = await db.query(
    `SELECT
       COALESCE(SUM(
         CASE WHEN (COALESCE(completed_at, updated_at) AT TIME ZONE 'Africa/Casablanca')::date
                   = (NOW() AT TIME ZONE 'Africa/Casablanca')::date
              THEN COALESCE(final_price, proposed_price) ELSE 0 END
       ), 0)::int AS today_mad,
       COALESCE(SUM(
         CASE WHEN date_trunc('week', COALESCE(completed_at, updated_at) AT TIME ZONE 'Africa/Casablanca')
                   = date_trunc('week', NOW() AT TIME ZONE 'Africa/Casablanca')
              THEN COALESCE(final_price, proposed_price) ELSE 0 END
       ), 0)::int AS week_mad,
       COALESCE(SUM(
         CASE WHEN date_trunc('month', COALESCE(completed_at, updated_at) AT TIME ZONE 'Africa/Casablanca')
                   = date_trunc('month', NOW() AT TIME ZONE 'Africa/Casablanca')
              THEN COALESCE(final_price, proposed_price) ELSE 0 END
       ), 0)::int AS month_mad,
       COUNT(*)::int AS completed_jobs_count
     FROM bookings
     WHERE assigned_worker_id = $1 AND status = 'COMPLETED'`,
    [workerId]
  );

  const historyRes = await db.query(
    `SELECT
       id,
       category_id,
       description,
       COALESCE(final_price, proposed_price)::int AS amount_mad,
       COALESCE(completed_at, updated_at) AS completed_at
     FROM bookings
     WHERE assigned_worker_id = $1 AND status = 'COMPLETED'
     ORDER BY COALESCE(completed_at, updated_at) DESC
     LIMIT 20`,
    [workerId]
  );

  const summary = summaryRes.rows[0];

  return {
    todayMAD: Number(summary.today_mad),
    weekMAD: Number(summary.week_mad),
    monthMAD: Number(summary.month_mad),
    completedJobsCount: Number(summary.completed_jobs_count),
    history: historyRes.rows.map((row) => ({
      id: row.id,
      title:
        row.description && row.description.trim()
          ? row.description.trim()
          : `Intervention ${row.category_id}`,
      date: new Date(row.completed_at).toISOString(),
      amountMAD: Number(row.amount_mad),
    })),
  };
}

module.exports = {
  getProfile,
  updateProfile,
  updateAvailability,
  getEarnings,
};
