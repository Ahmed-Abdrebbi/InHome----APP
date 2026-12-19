import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Pattern, Rect, Circle, G } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { ROUTES } from '../../../app/navigation/routes';

export default function AuthWelcomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View pointerEvents="none" style={styles.zelligeLayer}>
        <Svg width={width} height={height}>
          <Defs>
            <Pattern id="zellige-auth-welcome" width="64" height="64" patternUnits="userSpaceOnUse">
              <G fill="none" stroke="#DDE1FF" strokeWidth="1">
                <Rect x="16" y="16" width="32" height="32" />
                <Rect x="16" y="16" width="32" height="32" transform="rotate(45 32 32)" />
                <Circle cx="32" cy="32" r="6" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zellige-auth-welcome)" />
        </Svg>
      </View>

      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 20) + 16,
            paddingBottom: Math.max(insets.bottom, 20) + 16,
          },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.logoPill}>
            <MaterialIcons name="home-repair-service" size={22} color="#281900" />
          </View>
          <Text style={styles.brand}>InHome.ma</Text>
          <Text style={styles.headline}>Bienvenue sur InHome</Text>
          <Text style={styles.subtitle}>
            Choisissez votre profil pour commencer à Casablanca et partout au Maroc.
          </Text>
        </View>

        <View style={styles.cards}>
          <Pressable
            onPress={() => navigation.navigate(ROUTES.REGISTER, { role: 'client' })}
            style={({ pressed }) => [styles.card, styles.clientCard, pressed && styles.pressed]}
          >
            <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 179, 0, 0.16)' }]}>
              <MaterialIcons name="search" size={26} color="#FFB300" />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>Je cherche un service</Text>
              <Text style={styles.cardSub}>
                Proposez votre prix et trouvez un artisan qualifié en quelques minutes.
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#FFB300" />
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate(ROUTES.WORKER_ONBOARDING)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={[styles.iconBox, { backgroundColor: 'rgba(99, 244, 224, 0.14)' }]}>
              <MaterialIcons name="handyman" size={26} color="#63F4E0" />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>Je suis prestataire</Text>
              <Text style={styles.cardSub}>
                Recevez des demandes près de chez vous et fixez vos tarifs.
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#63F4E0" />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Vous avez déjà un compte ? </Text>
          <Pressable onPress={() => navigation.navigate(ROUTES.LOGIN)} hitSlop={8}>
            <Text style={styles.footerLink}>Se connecter</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F' },
  zelligeLayer: { ...StyleSheet.absoluteFillObject, opacity: 0.05 },
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 20 },
  header: { marginTop: 12 },
  logoPill: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  brand: {
    fontFamily: tokens.fonts.bold,
    fontSize: 15,
    color: '#63F4E0',
    marginBottom: 8,
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    color: '#DDE1FF',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#BDC2FF',
  },
  cards: { gap: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161E3C',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#2C3352',
    gap: 14,
  },
  clientCard: {
    borderColor: 'rgba(255, 179, 0, 0.45)',
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1 },
  cardTitle: {
    fontFamily: tokens.fonts.bold,
    fontSize: 17,
    color: '#DDE1FF',
    marginBottom: 4,
  },
  cardSub: {
    fontFamily: tokens.fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: '#D6C4AC',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  footerText: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    color: '#BDC2FF',
  },
  footerLink: {
    fontFamily: tokens.fonts.bold,
    fontSize: 14,
    color: '#FFB300',
  },
});
