import React, { useState } from 'react';
import { Linking, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';
import RealMap, { DEFAULT_REGION } from '../../../shared/components/map/RealMap';
import { ROUTES } from '../../../app/navigation/routes';
import workerApi from '../api/workerApi';

const STEPS = [
  { key: 'EN_ROUTE', label: 'En route vers le client', action: 'Je suis arrivé sur place' },
  { key: 'ARRIVED', label: 'Arrivé sur place', action: "Commencer l'intervention" },
  { key: 'IN_PROGRESS', label: 'Intervention en cours', action: 'Terminer & encaisser' },
  { key: 'COMPLETED', label: 'Terminée', action: 'Évaluer le client' },
];

export default function ActiveJobScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const job = route?.params?.job || {
    id: 'bk_demo_1',
    clientName: 'Ahmed A.',
    address: 'Quartier Racine, Casablanca',
    price: 80,
  };
  const [stepIdx, setStepIdx] = useState(0);
  const current = STEPS[stepIdx];

  const handleNext = async () => {
    if (stepIdx < STEPS.length - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      if (job?.id && !String(job.id).startsWith('bk_demo')) {
        workerApi.updateJobStatus(job.id, STEPS[nextIdx].key).catch(() => {});
      }
    } else {
      navigation?.navigate?.(ROUTES.RATING, { bookingId: job.id, providerName: job.clientName });
    }
  };

  const clientCoord = {
    latitude: Number(job?.lat ?? job?.latitude) || DEFAULT_REGION.latitude + 0.009,
    longitude: Number(job?.lng ?? job?.longitude) || DEFAULT_REGION.longitude + 0.007,
  };
  const workerCoord = {
    latitude: DEFAULT_REGION.latitude,
    longitude: DEFAULT_REGION.longitude,
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <RealMap
        style={StyleSheet.absoluteFill}
        region={{
          latitude: (clientCoord.latitude + workerCoord.latitude) / 2,
          longitude: (clientCoord.longitude + workerCoord.longitude) / 2,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        userLocation={clientCoord}
        userLabel={job.clientName || 'Client'}
        workers={[
          {
            id: 'me_worker',
            category: job.category || 'plumbing',
            eta: current.key === 'ARRIVED' ? 'Arrivé' : '4 min',
            lat: workerCoord.latitude,
            lng: workerCoord.longitude,
          },
        ]}
        routeCoords={[workerCoord, clientCoord]}
      />

      <View style={[styles.topPillWrap, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
        <View style={styles.topPill}>
          <View style={styles.liveDot} />
          <Text style={styles.topPillText}>{current.label}</Text>
        </View>
      </View>

      <MajorelleBottomSheet index={0} snapPoints={['46%', '70%']} contentContainerStyle={styles.sheet}>
        <View style={styles.clientRow}>
          <View style={styles.avatar}>
            <MaterialIcons name="person" size={24} color="#FFD79B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.clientName}>{job.clientName}</Text>
            <Text style={styles.clientAddr}>{job.address}</Text>
          </View>
          <Pressable onPress={() => navigation?.navigate?.(ROUTES.CHAT, { bookingId: job.id })} style={styles.iconBtn}>
            <MaterialIcons name="chat-bubble-outline" size={20} color="#DDE1FF" />
          </Pressable>
          <Pressable onPress={() => Linking.openURL('tel:+212612345678')} style={[styles.iconBtn, styles.callBtn]}>
            <MaterialIcons name="phone" size={20} color="#281900" />
          </Pressable>
        </View>

        <View style={styles.priceCard}>
          <Text style={styles.priceLabel}>Tarif convenu (Espèces)</Text>
          <Text style={styles.priceValue}>{job.price} DH</Text>
        </View>

        <Pressable onPress={handleNext} style={styles.cta}>
          <Text style={styles.ctaText}>{current.action}</Text>
        </Pressable>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F' },
  topPillWrap: { alignItems: 'center', paddingHorizontal: 16 },
  topPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#121A38', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#63F4E0' },
  topPillText: { color: '#DDE1FF', fontSize: 13, fontWeight: '600' },
  mapArea: { flex: 0.54, alignItems: 'center', justifyContent: 'center', gap: 8 },
  mapText: { color: '#D6C4AC', fontSize: 14 },
  sheet: { gap: 16 },
  clientRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#212847', alignItems: 'center', justifyContent: 'center' },
  clientName: { color: '#DDE1FF', fontSize: 16, fontWeight: '700' },
  clientAddr: { color: '#9E8E78', fontSize: 12 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#212847', alignItems: 'center', justifyContent: 'center' },
  callBtn: { backgroundColor: '#FFB300' },
  priceCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#161E3C', borderRadius: 16, padding: 16 },
  priceLabel: { color: '#D6C4AC', fontSize: 13 },
  priceValue: { color: '#FFD79B', fontSize: 20, fontWeight: '700' },
  cta: { height: 54, borderRadius: 999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#281900', fontSize: 16, fontWeight: '700' },
});
