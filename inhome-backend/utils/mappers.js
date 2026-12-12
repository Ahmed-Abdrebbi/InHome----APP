const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';

function mapUser(row, { includeWorkerFields = false } = {}) {
  if (!row) return null;

  const user = {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    role: row.role,
    avatar: row.avatar || DEFAULT_AVATAR,
  };

  if (row.email) {
    user.email = row.email;
  }

  if (includeWorkerFields || row.role === 'WORKER' || row.role === 'BOTH') {
    user.category = row.category || 'plomberie';
    user.categories = Array.isArray(row.categories) && row.categories.length > 0
      ? row.categories
      : [user.category];
    user.serviceRadiusKm = row.service_radius_km != null ? Number(row.service_radius_km) : 15;
    user.experienceRange = row.experience_range || null;
    user.city = row.city || null;
    user.verificationStatus = row.verification_status || 'NOT_SUBMITTED';
    user.verificationNote = row.verification_note || null;
    user.verificationSubmittedAt = row.verification_submitted_at
      ? new Date(row.verification_submitted_at).toISOString()
      : null;
    user.isOnline = Boolean(row.is_online);
    user.rating = row.rating != null ? Number(row.rating) : 5.0;
    user.totalReviews = row.total_reviews != null ? Number(row.total_reviews) : 0;
    user.latitude = row.latitude != null ? Number(row.latitude) : null;
    user.longitude = row.longitude != null ? Number(row.longitude) : null;
    user.address = row.address || null;
    user.bio = row.bio || null;
  }

  return user;
}

function mapProvider(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    avatar: row.avatar || DEFAULT_AVATAR,
    category: row.category || 'plomberie',
    rating: row.rating != null ? Number(row.rating) : 5.0,
    totalReviews: row.total_reviews != null ? Number(row.total_reviews) : 0,
    isOnline: Boolean(row.is_online),
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
    address: row.address || null,
    bio: row.bio || null,
    distanceKm:
      row.distance_km != null ? Math.round(Number(row.distance_km) * 100) / 100 : null,
  };
}

function mapBooking(row, { redactSensitive = false } = {}) {
  if (!row) return null;

  const assignedWorker = row.assigned_worker_id
    ? {
        id: row.assigned_worker_id,
        fullName: row.worker_full_name || 'Artisan InHome',
        avatar: row.worker_avatar || DEFAULT_AVATAR,
        rating: row.worker_rating != null ? Number(row.worker_rating) : 5.0,
        phone: row.worker_phone || null,
        etaMinutes: row.worker_eta_minutes != null ? Number(row.worker_eta_minutes) : 15,
      }
    : null;

  // Approximate neighborhood for pending bookings shown to non-assigned workers
  const publicArea = row.address && row.address.includes(',')
    ? row.address.split(',').slice(-2).join(',').trim()
    : 'Casablanca (zone proche)';

  return {
    id: row.id,
    clientId: row.client_id,
    clientName: redactSensitive ? 'Client InHome' : row.client_name || 'Client InHome',
    clientPhone: redactSensitive ? null : row.client_phone || null,
    categoryId: row.category_id,
    address: redactSensitive ? publicArea : row.address,
    latitude: redactSensitive
      ? Math.round(Number(row.latitude) * 100) / 100
      : Number(row.latitude),
    longitude: redactSensitive
      ? Math.round(Number(row.longitude) * 100) / 100
      : Number(row.longitude),
    proposedPrice: Number(row.proposed_price),
    finalPrice: row.final_price != null ? Number(row.final_price) : null,
    description: row.description || '',
    tier: row.tier || 'STANDARD',
    serviceTypes: Array.isArray(row.service_types) ? row.service_types : [],
    materialIncluded: Boolean(row.material_included),
    photoUrls: Array.isArray(row.photo_urls) ? row.photo_urls : [],
    status: row.status,
    assignedWorker,
    cancelReason: row.cancel_reason || null,
    expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function mapOffer(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingId: row.booking_id,
    providerId: row.provider_id,
    providerName: row.provider_name || 'Artisan InHome',
    providerAvatar: row.provider_avatar || DEFAULT_AVATAR,
    providerRating: row.provider_rating != null ? Number(row.provider_rating) : 5.0,
    providerReviewsCount:
      row.provider_reviews_count != null ? Number(row.provider_reviews_count) : 0,
    providerDistanceKm:
      row.provider_distance_km != null
        ? Math.round(Number(row.provider_distance_km) * 100) / 100
        : 1.5,
    price: Number(row.price),
    etaMinutes: Number(row.eta_minutes),
    message: row.message || '',
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function mapMessage(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingId: row.booking_id,
    senderId: row.is_system ? 'system' : row.sender_id,
    senderName: row.sender_name,
    text: row.text,
    isSystem: Boolean(row.is_system),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function mapRating(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingId: row.booking_id,
    raterId: row.rater_id,
    providerId: row.provider_id,
    rating: Number(row.rating),
    comment: row.comment || '',
    createdAt: new Date(row.created_at).toISOString(),
  };
}

module.exports = {
  DEFAULT_AVATAR,
  mapUser,
  mapProvider,
  mapBooking,
  mapOffer,
  mapMessage,
  mapRating,
};
