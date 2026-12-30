import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

let MapView = null;
let Marker = null;
let Polyline = null;
let Circle = null;
let PROVIDER_GOOGLE = null;

if (Platform.OS !== 'web') {
  try {
    const RNMaps = require('react-native-maps');
    MapView = RNMaps.default;
    Marker = RNMaps.Marker;
    Polyline = RNMaps.Polyline;
    Circle = RNMaps.Circle;
    PROVIDER_GOOGLE = RNMaps.PROVIDER_GOOGLE;
  } catch (_err) {
    MapView = null;
  }
}

export const DEFAULT_REGION = {
  latitude: 33.5731,
  longitude: -7.5898,
  latitudeDelta: 0.035,
  longitudeDelta: 0.035,
};

export const DARK_MAJORELLE_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#09112f' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#09112f' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8f9bbf' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#d6c4ac' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#6b789d' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#161e3c' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#212847' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#2c3352' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#ffd79b' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#040b2a' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#63f4e0' }],
  },
];

const CATEGORY_META = {
  plumbing: { icon: '🔧', color: '#3fd7c4', fg: '#003731', labelFr: 'Plomberie' },
  plomberie: { icon: '🔧', color: '#3fd7c4', fg: '#003731', labelFr: 'Plomberie' },
  electricity: { icon: '⚡', color: '#ffb300', fg: '#432c00', labelFr: 'Électricité' },
  electricite: { icon: '⚡', color: '#ffb300', fg: '#432c00', labelFr: 'Électricité' },
  painting: { icon: '🎨', color: '#ffb4ab', fg: '#690005', labelFr: 'Peinture' },
  peinture: { icon: '🎨', color: '#ffb4ab', fg: '#690005', labelFr: 'Peinture' },
  cleaning: { icon: '🧹', color: '#bdc2ff', fg: '#1023d7', labelFr: 'Ménage' },
  menage: { icon: '🧹', color: '#bdc2ff', fg: '#1023d7', labelFr: 'Ménage' },
  moving: { icon: '🚚', color: '#ffdeac', fg: '#432c00', labelFr: 'Transport' },
  transport: { icon: '🚚', color: '#ffdeac', fg: '#432c00', labelFr: 'Transport' },
  ac: { icon: '❄️', color: '#63f4e0', fg: '#003731', labelFr: 'Clim & Froid' },
  clim: { icon: '❄️', color: '#63f4e0', fg: '#003731', labelFr: 'Clim & Froid' },
  carpentry: { icon: '🔨', color: '#ffd79b', fg: '#432c00', labelFr: 'Menuiserie' },
  menuiserie: { icon: '🔨', color: '#ffd79b', fg: '#432c00', labelFr: 'Menuiserie' },
  handyman: { icon: '🛠', color: '#63f4e0', fg: '#003731', labelFr: 'Bricolage' },
};

export function getCategoryMeta(category) {
  const key = String(category || 'handyman').toLowerCase().trim();
  return CATEGORY_META[key] || CATEGORY_META.handyman;
}

export function normalizeWorkerCoords(worker, idx = 0, base = DEFAULT_REGION) {
  const lat = Number(
    worker?.lat ?? worker?.latitude ?? worker?.location?.lat ?? worker?.location?.latitude
  );
  const lng = Number(
    worker?.lng ?? worker?.longitude ?? worker?.location?.lng ?? worker?.location?.longitude
  );

  if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
    return { latitude: lat, longitude: lng };
  }

  // Deterministic spread around base when coordinates aren't provided yet
  const offsets = [
    [0.008, -0.009],
    [0.005, 0.011],
    [-0.006, 0.008],
    [-0.009, -0.007],
    [0.012, 0.003],
    [-0.003, -0.012],
  ];
  const [dLat, dLng] = offsets[idx % offsets.length];
  return {
    latitude: base.latitude + dLat,
    longitude: base.longitude + dLng,
  };
}

export default function RealMap({
  style,
  region = DEFAULT_REGION,
  userLocation,
  userLabel = 'Votre position',
  workers = [],
  selectedWorkerId,
  onWorkerPress,
  routeCoords = [],
  radiusMeters,
  mapRef: externalRef,
  showsUserLocation = false,
  interactive = true,
  children,
}) {
  const internalRef = useRef(null);
  const ref = externalRef || internalRef;

  useEffect(() => {
    if (ref?.current?.animateToRegion && region?.latitude && region?.longitude) {
      ref.current.animateToRegion(region, 350);
    }
  }, [region?.latitude, region?.longitude]);

  const userCoord = userLocation?.latitude
    ? userLocation
    : { latitude: region.latitude, longitude: region.longitude };

  // Web fallback so browser preview never crashes
  if (Platform.OS === 'web' || !MapView) {
    return (
      <View style={[styles.webFallback, style]}>
        <View style={styles.webGrid} />
        <View style={styles.webBadge}>
          <Text style={styles.webBadgeText}>
            🗺️ Carte interactive (GPS réel sur mobile)
          </Text>
        </View>

        <View style={styles.webUserPin}>
          <View style={styles.userBadge}>
            <View style={styles.userBadgeDot} />
            <Text style={styles.userBadgeText}>{userLabel}</Text>
          </View>
          <View style={styles.userPinOuter}>
            <View style={styles.userPinCore}>
              <Text style={styles.userPinGlyph}>⌂</Text>
            </View>
          </View>
        </View>

        {workers.slice(0, 6).map((w, idx) => {
          const meta = getCategoryMeta(w.category || w.trade || w.specialty);
          const pos = [
            { top: '20%', left: '16%' },
            { top: '24%', left: '70%' },
            { top: '52%', left: '72%' },
            { top: '56%', left: '18%' },
            { top: '16%', left: '46%' },
            { top: '62%', left: '46%' },
          ][idx % 6];
          const badge =
            w.eta ||
            (w.rating ? `★ ${Number(w.rating).toFixed(1)}` : meta.labelFr);
          return (
            <View
              key={w.id || idx}
              style={[styles.webWorkerPin, pos]}
            >
              <View style={[styles.etaPill, { backgroundColor: meta.color }]}>
                <Text style={[styles.etaText, { color: meta.fg }]}>{badge}</Text>
              </View>
              <View
                style={[
                  styles.workerCircle,
                  selectedWorkerId === w.id && styles.workerCircleSelected,
                ]}
              >
                <Text style={styles.workerEmoji}>{w.icon || meta.icon}</Text>
              </View>
            </View>
          );
        })}

        {children}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={ref}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={region}
        customMapStyle={DARK_MAJORELLE_MAP_STYLE}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        rotateEnabled={interactive}
        pitchEnabled={false}
      >
        {radiusMeters ? (
          <Circle
            center={userCoord}
            radius={radiusMeters}
            strokeColor="rgba(99, 244, 224, 0.45)"
            fillColor="rgba(99, 244, 224, 0.08)"
          />
        ) : null}

        {routeCoords.length >= 2 ? (
          <Polyline
            coordinates={routeCoords}
            strokeColor="#63f4e0"
            strokeWidth={4}
            lineDashPattern={[1]}
          />
        ) : null}

        {/* User Anchor Pin */}
        <Marker coordinate={userCoord} anchor={{ x: 0.5, y: 0.85 }}>
          <View style={styles.markerWrap}>
            <View style={styles.userBadge}>
              <View style={styles.userBadgeDot} />
              <Text style={styles.userBadgeText}>{userLabel}</Text>
            </View>
            <View style={styles.userPinOuter}>
              <View style={styles.userPinCore}>
                <Text style={styles.userPinGlyph}>⌂</Text>
              </View>
            </View>
          </View>
        </Marker>

        {/* Worker Category Icon Markers */}
        {workers.map((worker, idx) => {
          const coord = normalizeWorkerCoords(worker, idx, region);
          const meta = getCategoryMeta(
            worker.category || worker.trade || worker.specialty
          );
          const isSelected = selectedWorkerId === worker.id;
          const badge =
            worker.eta ||
            worker.badge ||
            (worker.rating ? `★ ${Number(worker.rating).toFixed(1)}` : meta.labelFr);

          return (
            <Marker
              key={String(worker.id || idx)}
              coordinate={coord}
              anchor={{ x: 0.5, y: 0.9 }}
              onPress={() => onWorkerPress?.(worker)}
            >
              <View style={styles.markerWrap}>
                <View style={[styles.etaPill, { backgroundColor: meta.color }]}>
                  <Text style={[styles.etaText, { color: meta.fg }]} numberOfLines={1}>
                    {badge}
                  </Text>
                </View>
                <View
                  style={[
                    styles.workerCircle,
                    isSelected && styles.workerCircleSelected,
                  ]}
                >
                  <Text style={styles.workerEmoji}>{worker.icon || meta.icon}</Text>
                </View>
              </View>
            </Marker>
          );
        })}
      </MapView>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#09112f',
  },
  markerWrap: {
    alignItems: 'center',
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(44, 51, 82, 0.95)',
    marginBottom: 4,
  },
  userBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#ffb300',
  },
  userBadgeText: {
    color: '#dde1ff',
    fontSize: 11,
    fontWeight: '600',
  },
  userPinOuter: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPinCore: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: '#ffb300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPinGlyph: {
    color: '#432c00',
    fontSize: 16,
    fontWeight: '700',
  },
  etaPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    marginBottom: 3,
  },
  etaText: {
    fontSize: 10,
    fontWeight: '700',
  },
  workerCircle: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#1023d7',
    borderWidth: 2,
    borderColor: '#dde1ff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  workerCircleSelected: {
    transform: [{ scale: 1.18 }],
    borderColor: '#ffb300',
    backgroundColor: '#212847',
  },
  workerEmoji: {
    fontSize: 16,
  },
  webFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: '#09112f',
    overflow: 'hidden',
    position: 'relative',
  },
  webGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.16,
    backgroundColor: '#121a38',
  },
  webBadge: {
    position: 'absolute',
    bottom: 62,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(18, 26, 56, 0.9)',
    borderWidth: 1,
    borderColor: '#2c3352',
    zIndex: 5,
  },
  webBadgeText: {
    color: '#d6c4ac',
    fontSize: 11,
    fontWeight: '600',
  },
  webUserPin: {
    position: 'absolute',
    top: '36%',
    left: '38%',
    alignItems: 'center',
    zIndex: 4,
  },
  webWorkerPin: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 4,
  },
});
