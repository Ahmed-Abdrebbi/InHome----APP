import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import workerApi from '../api/workerApi';

const HISTORY = [
  { id: '1', title: 'Réparation fuite lavabo', date: "Aujourd'hui • 11:30", amount: '120 DH' },
  { id: '2', title: 'Remplacement mitigeur', date: "Aujourd'hui • 09:15", amount: '180 DH' },
  { id: '3', title: 'Débouchage douche', date: 'Hier • 16:45', amount: '150 DH' },
];

export default function WorkerEarningsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [earnings, setEarnings] = useState(null);
  const [commissions, setCommissions] = useState(null);

  useEffect(() => {
    workerApi.getEarnings().then(setEarnings).catch(() => {});
    workerApi.getCommissions().then(setCommissions).catch(() => {});
  }, []);

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
        </Pressable>
        <Text style={styles.headerTitle}>Mes revenus</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Revenus d'aujourd'hui</Text>
          <Text style={styles.heroAmount}>420 DH</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Cette semaine</Text>
            <Text style={styles.statValue}>2 850 DH</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Ce mois</Text>
            <Text style={styles.statValue}>9 400 DH</Text>
          </View>
        </View>

        <View style={styles.commissionCard}>
          <Text style={styles.statLabel}>Commission due</Text>
          <Text style={[styles.statValue, { color: '#63F4E0' }]}>0 DH</Text>
        </View>

        <Text style={styles.sectionTitle}>Dernières interventions</Text>
        {HISTORY.map((item) => (
          <View key={item.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowDate}>{item.date}</Text>
            </View>
            <Text style={styles.rowAmount}>{item.amount}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: '#161E3C', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#DDE1FF', fontSize: 17, fontWeight: '700' },
  content: { gap: 14, paddingBottom: 28 },
  heroCard: { backgroundColor: '#FFB300', borderRadius: 24, padding: 24, alignItems: 'center' },
  heroLabel: { color: '#281900', fontSize: 13, fontWeight: '600' },
  heroAmount: { color: '#281900', fontSize: 36, fontWeight: '700', marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: '#161E3C', borderRadius: 16, padding: 16 },
  commissionCard: { backgroundColor: '#161E3C', borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { color: '#D6C4AC', fontSize: 12 },
  statValue: { color: '#DDE1FF', fontSize: 18, fontWeight: '700', marginTop: 4 },
  sectionTitle: { color: '#D6C4AC', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161E3C', borderRadius: 16, padding: 14 },
  rowTitle: { color: '#DDE1FF', fontSize: 14, fontWeight: '600' },
  rowDate: { color: '#9E8E78', fontSize: 12, marginTop: 2 },
  rowAmount: { color: '#FFD79B', fontSize: 15, fontWeight: '700' },
});
