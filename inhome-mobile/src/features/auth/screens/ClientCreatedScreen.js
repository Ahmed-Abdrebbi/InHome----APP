import React from 'react';
import { View, Text, StyleSheet, StatusBar, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { useAuthStore } from '../store/useAuthStore';

export default function ClientCreatedScreen() {
  const insets = useSafeAreaInsets();
  const { completePendingAuth } = useAuthStore();

  const handleContinue = () => {
    if (completePendingAuth) {
      completePendingAuth();
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 20) + 24,
            paddingBottom: Math.max(insets.bottom, 20) + 16,
          },
        ]}
      >
        <View style={styles.center}>
          <View style={styles.badge}>
            <MaterialIcons name="check-circle" size={64} color="#63F4E0" />
          </View>
          <Text style={styles.title}>Compte client créé !</Text>
          <Text style={styles.subtitle}>
            Bienvenue sur InHome. Vous pouvez maintenant publier votre première demande et recevoir des offres d'artisans près de chez vous.
          </Text>
        </View>

        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.ctaText}>Découvrir les artisans</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F' },
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  badge: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: 'rgba(99, 244, 224, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    color: '#DDE1FF',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: '#BDC2FF',
    textAlign: 'center',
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
