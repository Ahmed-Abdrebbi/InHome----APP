const db = require('../config/db');
const userRepository = require('../repositories/userRepository');
const { mapUser } = require('../utils/mappers');
const AppError = require('../utils/AppError');

function getProfile(user) {
  return mapUser(user, { includeWorkerFields: true });
}

async function updateProfile(user, updates = {}) {
  const allowed = {};
  const fields = [
    'fullName',
    'category',
    'categories',
    'serviceRadiusKm',
    'experienceRange',
    'city',
    'bio',
    'address',
    'latitude',
    'longitude',
    'avatar',
  ];

  for (const key of fields) {
    if (updates[key] !== undefined) {
      allowed[key] = updates[key];
    }
  }

  if (Array.isArray(allowed.categories) && allowed.categories.length > 0 && !allowed.category) {
    allowed.category = allowed.categories[0];
  }
  if (allowed.category && !allowed.categories) {
    allowed.categories = [allowed.category];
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

function getVerificationStatus(user) {
  return {
    verificationStatus: user.verification_status || 'NOT_SUBMITTED',
    verificationNote: user.verification_note || null,
    verificationSubmittedAt: user.verification_submitted_at
      ? new Date(user.verification_submitted_at).toISOString()
      : null,
    hasCinFront: Boolean(user.cin_front_path),
    hasCinBack: Boolean(user.cin_back_path),
    hasAvatar: Boolean(user.verification_avatar_path),
  };
}

async function submitVerification(user, files = {}) {
  const cinFrontPath = files.cinFront?.[0]?.path || null;
  const cinBackPath = files.cinBack?.[0]?.path || null;
  const avatarPath = files.avatar?.[0]?.path || null;

  if (!cinFrontPath && !cinBackPath && !avatarPath) {
    throw new AppError('Veuillez fournir au moins la photo CIN recto/verso.', 400, {
      cinFront: 'Documents requis',
    });
  }

  const updated = await userRepository.submitVerification(user.id, {
    cinFrontPath,
    cinBackPath,
    avatarPath,
  });

  return getVerificationStatus(updated);
}

async function adminUpdateVerification(workerId, { status, note = null }) {
  const normalized = String(status || '').toUpperCase();
  if (!['APPROVED', 'REJECTED'].includes(normalized)) {
    throw new AppError('Statut invalide (APPROVED ou REJECTED).', 400);
  }

  const updated = await userRepository.updateVerificationStatus(workerId, {
    status: normalized,
    note,
  });
  if (!updated) {
    throw new AppError('Prestataire introuvable.', 404);
  }

  return getVerificationStatus(updated);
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

async function getCommissions(workerId) {
  const totalsRes = await db.query(
    `SELECT
       COALESCE(SUM(CASE WHEN status = 'DUE' THEN amount ELSE 0 END), 0)::int AS total_due_mad,
       COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END), 0)::int AS total_paid_mad
     FROM commissions
     WHERE worker_id = $1`,
    [workerId]
  );

  const itemsRes = await db.query(
    `SELECT id, booking_id, final_price, rate, amount, status, created_at
     FROM commissions
     WHERE worker_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [workerId]
  );

  const totals = totalsRes.rows[0];
  return {
    totalDueMAD: Number(totals.total_due_mad),
    totalPaidMAD: Number(totals.total_paid_mad),
    items: itemsRes.rows.map((r) => ({
      id: r.id,
      bookingId: r.booking_id,
      finalPrice: Number(r.final_price),
      rate: Number(r.rate),
      amount: Number(r.amount),
      status: r.status,
      createdAt: new Date(r.created_at).toISOString(),
    })),
  };
}

module.exports = {
  getProfile,
  updateProfile,
  updateAvailability,
  getEarnings,
  getCommissions,
  getVerificationStatus,
  submitVerification,
  adminUpdateVerification,
};
