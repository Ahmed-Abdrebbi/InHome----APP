import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';
import { ROUTES } from '../../../app/navigation/routes';
import workerApi from '../api/workerApi';

const SAMPLE_REQUEST = {
  id: 'bk_demo_1',
  category: 'Plomberie Urgente',
  distance: '1,2 km',
  eta: '4 min',
  clientName: 'Ahmed A.',
  clientRating: '4.9',
  clientMissions: 12,
  description: 'Fuite sous évier cuisine, joint à remplacer.',
  address: 'Quartier Racine, Casablanca',
  price: 80,
};

export default function WorkerHomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    workerApi.getNearbyBookings().catch(() => {});
  }, []);

  const handleToggleOnline = (val) => {
    setIsOnline(val);
    workerApi.updateAvailability(val).catch(() => {});
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top status bar over map area */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
        <View style={styles.statusPill}>
          <View style={[styles.dot, { backgroundColor: isOnline ? '#63F4E0' : '#9E8E78' }]} />
          <Text style={styles.statusText}>
            {isOnline ? 'En ligne • Recherche' : 'Hors ligne'}
          </Text>
          <Switch
            value={isOnline}
            onValueChange={handleToggleOnline}
            trackColor={{ false: '#2C3352', true: '#3FD7C4' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.timerBadge}>
          <Text style={styles.timerText}>24s</Text>
        </View>
      </View>

      <View style={styles.mapHint}>
        <MaterialIcons name="location-on" size={32} color="#FFB300" />
        <Text style={styles.mapHintText}>Casablanca • 1,2 km (4 min)</Text>
      </View>

      {/* Incoming Job Bottom Sheet */}
      <MajorelleBottomSheet
        index={0}
        snapPoints={['58%', '82%']}
        scrollable
        contentContainerStyle={styles.sheet}
      >
        <View style={styles.badgeRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{SAMPLE_REQUEST.category}</Text>
          </View>
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>
              À {SAMPLE_REQUEST.distance} ({SAMPLE_REQUEST.eta})
            </Text>
          </View>
        </View>

        <Text style={styles.clientText}>
          {SAMPLE_REQUEST.clientName} • {SAMPLE_REQUEST.clientRating} ★ ({SAMPLE_REQUEST.clientMissions} missions)
        </Text>

        <Pressable
          onPress={() =>
            navigation?.navigate?.(ROUTES.WORKER_REQUEST_DETAIL, { request: SAMPLE_REQUEST })
          }
          style={styles.problemCard}
        >
          <View style={styles.thumb}>
            <MaterialIcons name="plumbing" size={26} color="#63F4E0" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.problemTitle}>{SAMPLE_REQUEST.description}</Text>
            <Text style={styles.problemAddr}>{SAMPLE_REQUEST.address}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={22} color="#9E8E78" />
        </Pressable>

        <View style={styles.offerBox}>
          <Text style={styles.offerLabel}>Tarif proposé par le client</Text>
          <Text style={styles.offerPrice}>{SAMPLE_REQUEST.price} DH</Text>
          <View style={styles.zeroFeeBadge}>
            <Text style={styles.zeroFeeText}>Espèces • 0% commission</Text>
          </View>
        </View>

        <Pressable
          onPress={() =>
            navigation?.navigate?.(ROUTES.ACTIVE_JOB, { job: SAMPLE_REQUEST })
          }
          style={styles.acceptBtn}
        >
          <Text style={styles.acceptText}>Accepter pour {SAMPLE_REQUEST.price} DH</Text>
        </Pressable>

        <Text style={styles.counterLabel}>Ou proposer un autre tarif</Text>
        <View style={styles.counterRow}>
          {[90, 100, 120].map((price) => (
            <Pressable
              key={price}
              onPress={() =>
                navigation?.navigate?.(ROUTES.SEND_OFFER, {
                  request: SAMPLE_REQUEST,
                  initialPrice: price,
                })
              }
              style={styles.counterPill}
            >
              <Text style={styles.counterText}>{price} DH</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.bottomNav}>
          <Pressable onPress={() => navigation?.navigate?.(ROUTES.WORKER_EARNINGS)} style={styles.navBtn}>
            <MaterialIcons name="account-balance-wallet" size={20} color="#63F4E0" />
            <Text style={styles.navText}>Revenus</Text>
          </Pressable>
          <Pressable onPress={() => navigation?.navigate?.(ROUTES.WORKER_PROFILE)} style={styles.navBtn}>
            <MaterialIcons name="person" size={20} color="#BDC2FF" />
            <Text style={styles.navText}>Profil</Text>
          </Pressable>
        </View>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F' },
  topBar: { paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#121A38',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: '#DDE1FF', fontSize: 13, fontWeight: '600' },
  timerBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: { color: '#281900', fontSize: 14, fontWeight: '700' },
  mapHint: { flex: 0.42, alignItems: 'center', justifyContent: 'center', gap: 6 },
  mapHintText: { color: '#D6C4AC', fontSize: 13, fontWeight: '600' },
  sheet: { gap: 14 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  categoryBadge: { backgroundColor: 'rgba(255,179,0,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  categoryText: { color: '#FFD79B', fontSize: 12, fontWeight: '700' },
  distanceBadge: { backgroundColor: '#212847', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  distanceText: { color: '#63F4E0', fontSize: 12, fontWeight: '600' },
  clientText: { color: '#D6C4AC', fontSize: 13, fontWeight: '500' },
  problemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161E3C',
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  thumb: { width: 52, height: 52, borderRadius: 14, backgroundColor: 'rgba(99,244,224,0.12)', alignItems: 'center', justifyContent: 'center' },
  problemTitle: { color: '#DDE1FF', fontSize: 14, fontWeight: '600' },
  problemAddr: { color: '#9E8E78', fontSize: 12, marginTop: 2 },
  offerBox: { backgroundColor: '#161E3C', borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  offerLabel: { color: '#D6C4AC', fontSize: 12 },
  offerPrice: { color: '#DDE1FF', fontSize: 32, fontWeight: '700' },
  zeroFeeBadge: { backgroundColor: 'rgba(99,244,224,0.14)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 4 },
  zeroFeeText: { color: '#63F4E0', fontSize: 12, fontWeight: '600' },
  acceptBtn: { height: 54, borderRadius: 999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  acceptText: { color: '#281900', fontSize: 16, fontWeight: '700' },
  counterLabel: { color: '#9E8E78', fontSize: 12, textAlign: 'center' },
  counterRow: { flexDirection: 'row', gap: 10 },
  counterPill: { flex: 1, height: 42, borderRadius: 999, backgroundColor: '#212847', alignItems: 'center', justifyContent: 'center' },
  counterText: { color: '#FFD79B', fontSize: 14, fontWeight: '700' },
  bottomNav: { flexDirection: 'row', gap: 12, marginTop: 6 },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#161E3C',
  },
  navText: { color: '#DDE1FF', fontSize: 13, fontWeight: '600' },
});
