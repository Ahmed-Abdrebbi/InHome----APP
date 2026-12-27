import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ROUTES } from '../../../app/navigation/routes';

export default function WorkerProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
        </Pressable>
        <Text style={styles.headerTitle}>Profil Artisan</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <MaterialIcons name="handyman" size={32} color="#FFB300" />
          </View>
          <Text style={styles.name}>Youssef El Amrani</Text>
          <Text style={styles.role}>Plombier Certifié • Casablanca</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statVal}>4.9 ★</Text>
              <Text style={styles.statLbl}>Note</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statVal}>48</Text>
              <Text style={styles.statLbl}>Avis</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statVal}>15 km</Text>
              <Text style={styles.statLbl}>Rayon</Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={() => navigation?.navigate?.(ROUTES.WORKER_VERIFICATION_STATUS)}
          style={styles.row}
        >
          <MaterialIcons name="verified-user" size={22} color="#63F4E0" />
          <Text style={styles.rowText}>Statut de vérification</Text>
          <MaterialIcons name="chevron-right" size={20} color="#9E8E78" />
        </Pressable>

        <Pressable
          onPress={() => navigation?.navigate?.(ROUTES.WORKER_EARNINGS)}
          style={styles.row}
        >
          <MaterialIcons name="account-balance-wallet" size={22} color="#FFB300" />
          <Text style={styles.rowText}>Revenus & commissions</Text>
          <MaterialIcons name="chevron-right" size={20} color="#9E8E78" />
        </Pressable>

        <Pressable
          onPress={() => navigation?.navigate?.(ROUTES.MAP_HOME)}
          style={styles.row}
        >
          <MaterialIcons name="swap-horiz" size={22} color="#BDC2FF" />
          <Text style={styles.rowText}>Passer en mode Client</Text>
          <MaterialIcons name="chevron-right" size={20} color="#9E8E78" />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: '#161E3C', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#DDE1FF', fontSize: 17, fontWeight: '700' },
  content: { gap: 12, paddingBottom: 28 },
  profileCard: { backgroundColor: '#121A38', borderRadius: 24, padding: 20, alignItems: 'center', gap: 6, marginBottom: 6 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#212847', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  name: { color: '#DDE1FF', fontSize: 20, fontWeight: '700' },
  role: { color: '#63F4E0', fontSize: 13, fontWeight: '600' },
  statsRow: { flexDirection: 'row', width: '100%', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#2C3352' },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { color: '#FFD79B', fontSize: 16, fontWeight: '700' },
  statLbl: { color: '#9E8E78', fontSize: 12, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161E3C', borderRadius: 16, padding: 16, gap: 12 },
  rowText: { flex: 1, color: '#DDE1FF', fontSize: 15, fontWeight: '600' },
});
