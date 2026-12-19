import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { ROUTES } from '../../../app/navigation/routes';

export default function OtpVerificationScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const phone = route?.params?.phone || '+212 6 XX XX XX XX';
  const onVerified = route?.params?.onVerified;

  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setError(null);
    if (code.trim().length < 4) {
      setError('Veuillez saisir le code à 4 chiffres.');
      return;
    }
    setLoading(true);
    try {
      if (onVerified) {
        await onVerified();
      }
      navigation.navigate(ROUTES.CLIENT_CREATED);
    } catch (e) {
      setError(e?.message || 'Code invalide.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 20) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 12,
          },
        ]}
      >
        <View>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
          </Pressable>

          <Text style={styles.title}>Vérification du numéro</Text>
          <Text style={styles.subtitle}>
            Entrez le code envoyé par SMS au {phone} (mode démo : 1234).
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            placeholder="• • • •"
            placeholderTextColor="#68729A"
            maxLength={6}
            style={styles.otpInput}
          />
        </View>

        <Pressable
          onPress={handleVerify}
          disabled={loading}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          {loading ? (
            <ActivityIndicator color="#281900" />
          ) : (
            <Text style={styles.ctaText}>Vérifier le numéro</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F' },
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 20 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    color: '#DDE1FF',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#BDC2FF',
    marginBottom: 24,
  },
  errorBox: {
    backgroundColor: 'rgba(255, 180, 171, 0.14)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: '#FFB4AB', fontSize: 13 },
  otpInput: {
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    borderRadius: 16,
    height: 60,
    textAlign: 'center',
    fontFamily: tokens.fonts.bold,
    fontSize: 24,
    letterSpacing: 12,
    color: '#FFD79B',
  },
  cta: {
    height: 54,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 16,
    color: '#281900',
  },
});
