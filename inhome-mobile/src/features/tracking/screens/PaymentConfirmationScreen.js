import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { ROUTES } from '../../../app/navigation/routes';
import { formatPrice } from '../../../core/utils/formatPrice';

export default function PaymentConfirmationScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { bookingId, providerId, providerName = 'Artisan InHome', amount = 80 } =
    route?.params || {};
  const [confirming, setConfirming] = useState(false);

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      navigation.navigate(ROUTES.RATING, { bookingId, providerId, providerName });
    } finally {
      setConfirming(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 20) + 16, paddingBottom: Math.max(insets.bottom, 20) + 16 }]}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <MaterialIcons name="verified" size={48} color="#63F4E0" />
        </View>
        <Text style={styles.title}>Intervention terminée !</Text>
        <Text style={styles.subtitle}>Paiement en espèces à l'artisan</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.rowLabel}>Artisan</Text>
        <Text style={styles.rowValue}>{providerName}</Text>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Frais de plateforme</Text>
          <Text style={[styles.rowValue, { color: '#63F4E0' }]}>0 DH</Text>
        </View>
        <View style={[styles.row, { marginTop: 12 }]}>
          <Text style={styles.totalLabel}>Total à régler</Text>
          <Text style={styles.totalValue}>{formatPrice(amount)}</Text>
        </View>
      </View>

      <Pressable onPress={handleConfirm} disabled={confirming} style={styles.cta}>
        {confirming ? (
          <ActivityIndicator color="#281900" />
        ) : (
          <Text style={styles.ctaText}>Confirmer le paiement ({formatPrice(amount)})</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', justifyContent: 'space-between', paddingHorizontal: 20 },
  hero: { alignItems: 'center', marginTop: 20 },
  badge: { width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(63,215,196,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontFamily: tokens.fonts.bold, fontSize: 24, color: '#DDE1FF', marginBottom: 6 },
  subtitle: { fontFamily: tokens.fonts.regular, fontSize: 14, color: '#D6C4AC' },
  card: { backgroundColor: '#121A38', borderRadius: 24, padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontFamily: tokens.fonts.regular, fontSize: 14, color: '#D6C4AC' },
  rowValue: { fontFamily: tokens.fonts.semiBold, fontSize: 15, color: '#DDE1FF', marginTop: 4 },
  divider: { height: 1, backgroundColor: '#2C3352', marginVertical: 14 },
  totalLabel: { fontFamily: tokens.fonts.bold, fontSize: 16, color: '#DDE1FF' },
  totalValue: { fontFamily: tokens.fonts.bold, fontSize: 24, color: '#FFD79B' },
  cta: { height: 54, borderRadius: 9999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontFamily: tokens.fonts.bold, fontSize: 16, color: '#281900' },
});