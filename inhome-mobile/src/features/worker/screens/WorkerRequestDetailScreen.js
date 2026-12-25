import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ROUTES } from '../../../app/navigation/routes';

export default function WorkerRequestDetailScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const request = route?.params?.request || {
    id: 'bk_demo_1',
    category: 'Plomberie Urgente',
    description: 'Fuite sous évier cuisine, joint à remplacer.',
    address: 'Quartier Racine, Casablanca',
    distance: '1,2 km',
    eta: '4 min',
    price: 80,
    clientName: 'Ahmed A.',
    clientRating: '4.9',
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
        </Pressable>
        <Text style={styles.headerTitle}>Détail de la mission</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.privacyBanner}>
          <MaterialIcons name="verified-user" size={18} color="#63F4E0" />
          <Text style={styles.privacyText}>
            L’adresse exacte sera visible après acceptation de votre offre.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.category}>{request.category}</Text>
          <Text style={styles.price}>{request.price} DH</Text>
          <Text style={styles.desc}>{request.description}</Text>

          <View style={styles.metaRow}>
            <MaterialIcons name="location-on" size={16} color="#FFB300" />
            <Text style={styles.metaText}>{request.address}</Text>
          </View>
          <View style={styles.metaRow}>
            <MaterialIcons name="person" size={16} color="#63F4E0" />
            <Text style={styles.metaText}>
              {request.clientName} • {request.clientRating} ★
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <Pressable
          onPress={() => navigation?.navigate?.(ROUTES.SEND_OFFER, { request })}
          style={styles.cta}
        >
          <Text style={styles.ctaText}>Envoyer une offre</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: '#161E3C', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#DDE1FF', fontSize: 17, fontWeight: '700' },
  content: { gap: 14 },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(99,244,224,0.12)',
    borderRadius: 14,
    padding: 12,
  },
  privacyText: { flex: 1, color: '#63F4E0', fontSize: 12, fontWeight: '500' },
  card: { backgroundColor: '#161E3C', borderRadius: 20, padding: 18, gap: 10 },
  category: { color: '#FFD79B', fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  price: { color: '#DDE1FF', fontSize: 30, fontWeight: '700' },
  desc: { color: '#D6C4AC', fontSize: 15, lineHeight: 22 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  metaText: { color: '#DDE1FF', fontSize: 14 },
  footer: { paddingTop: 12 },
  cta: { height: 54, borderRadius: 999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#281900', fontSize: 16, fontWeight: '700' },
});
