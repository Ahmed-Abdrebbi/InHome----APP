const userRepository = require('../repositories/userRepository');
const { mapProvider } = require('../utils/mappers');
const AppError = require('../utils/AppError');

async function getNearbyProviders({ lat, latitude, lng, longitude, category, radiusKm }) {
  const resolvedLat = lat !== undefined ? Number(lat) : latitude !== undefined ? Number(latitude) : 33.5731;
  const resolvedLng = lng !== undefined ? Number(lng) : longitude !== undefined ? Number(longitude) : -7.5898;
  const resolvedRadius = radiusKm !== undefined ? Number(radiusKm) : 15;

  if (Number.isNaN(resolvedLat) || Number.isNaN(resolvedLng) || Number.isNaN(resolvedRadius)) {
    throw new AppError('Paramètres géographiques invalides.', 400);
  }

  const clampedRadius = Math.min(Math.max(resolvedRadius, 1), 50);

  const rows = await userRepository.findNearbyWorkers({
    latitude: resolvedLat,
    longitude: resolvedLng,
    category: category || null,
    radiusKm: clampedRadius,
  });

  return rows.map(mapProvider);
}

module.exports = {
  getNearbyProviders,
};
