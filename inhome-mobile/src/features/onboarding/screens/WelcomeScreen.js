
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Image,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Pattern, Polygon, Rect, Circle, G } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { majorelleTheme } from '../../../core/theme/themes/majorelle';
import { tokens } from '../../../core/theme/tokens';
import { useSettingsStore } from '../../account/store/useSettingsStore';
import { ROUTES } from '../../../app/navigation/routes';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const COPY = {
  fr: {
    title: 'Bienvenue sur InHome',
    subtitle: 'Votre maison, entre de bonnes mains.',
    clientTitle: 'Je cherche un service',
    clientDesc: 'Plomberie, électricité, ménage... trouvez un pro près de chez vous.',
    workerTitle: 'Je suis prestataire',
    workerDesc: 'Recevez des demandes près de chez vous et fixez votre prix.',
    hasAccount: 'Vous avez déjà un compte ?',
    loginLink: 'Se connecter',
  },
  ar: {
    title: 'مرحبا بك في InHome',
    subtitle: 'منزلك بين أيدٍ أمينة.',
    clientTitle: 'أبحث عن خدمة',
    clientDesc: 'سباكة، كهرباء، تنظيف... اعثر على محترف قريب منك.',
    workerTitle: 'أنا حرفي / مقدم خدمة',
    workerDesc: 'استقبل الطلبات القريبة منك وحدد سعرك بنفسك.',
    hasAccount: 'هل لديك حساب بالفعل؟',
    loginLink: 'تسجيل الدخول',
  },
};

export default function WelcomeScreen({ navigation }) {
  const { colors } = majorelleTheme;
  const insets = useSafeAreaInsets();
  const { language, setLanguage, setActiveMode, setHasSeenOnboarding } = useSettingsStore();

  const [logoError, setLogoError] = useState(false);

  const lang = language === 'ar' ? 'ar' : 'fr';
  const t = COPY[lang];

  const navigateToAuth = async (targetRoute, params = {}) => {
    await setHasSeenOnboarding(true);
    const stateRoutes = navigation.getState?.()?.routeNames || [];
    if (stateRoutes.includes(targetRoute)) {
      navigation.navigate(targetRoute, params);
    } else {
      const parentNav = navigation.getParent?.();
      if (parentNav?.navigate) {
        parentNav.navigate(ROUTES.AUTH_STACK, { screen: targetRoute, params });
      } else {
        navigation.navigate(targetRoute, params);
      }
    }
  };

  const handleSelectClient = async () => {
    await setActiveMode('client');
    await navigateToAuth(ROUTES.REGISTER, { role: 'client' });
  };

  const handleSelectWorker = async () => {
    await setActiveMode('worker');
    await navigateToAuth(ROUTES.REGISTER, { role: 'worker' });
  };

  const handleLoginPress = async () => {
    await navigateToAuth(ROUTES.LOGIN);
  };

  const handleToggleLang = async () => {
    await setLanguage(lang === 'fr' ? 'ar' : 'fr');
  };

  return (
    <View style={[styles.root, { backgroundColor: '#09112F' }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle 8-point Moroccan Zellige Star Pattern (5% opacity) */}
      <View pointerEvents="none" style={styles.zelligeLayer}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          <Defs>
            <Pattern
              id="zellige-star"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <G fill="none" stroke="#FFD79B" strokeWidth="1">
                <Polygon points="32,4 39,25 60,32 39,39 32,60 25,39 4,32 25,25" />
                <Rect
                  x="14"
                  y="14"
                  width="36"
                  height="36"
                  transform="rotate(45 32 32)"
                />
                <Circle cx="32" cy="32" r="5" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zellige-star)" />
        </Svg>
      </View>

      {/* Top Section: Centered Logo & Language Switch Pill */}
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top, 16) + 8 },
        ]}
      >
        <View style={styles.logoBox}>
          {!logoError ? (
            <Image
              source={require('../../../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
              onError={() => setLogoError(true)}
            />
          ) : (
            <View style={styles.logoFallback}>
              <MaterialIcons name="home-repair-service" size={22} color="#FFB300" />
              <Text style={styles.logoFallbackText}>InHome.ma</Text>
            </View>
          )}
        </View>

        <Pressable
          onPress={handleToggleLang}
          style={({ pressed }) => [
            styles.langPill,
            pressed && styles.pressedScale95,
          ]}
          accessibilityLabel="Changer la langue"
        >
          <Text style={lang === 'fr' ? styles.langActive : styles.langInactive}>
            FR
          </Text>
          <Text style={styles.langDivider}>|</Text>
          <Text style={lang === 'ar' ? styles.langActive : styles.langInactive}>
            العربية
          </Text>
        </Pressable>
      </View>

      {/* Middle Section: Headline, Subtitle & Role Selection Cards */}
      <View style={styles.middleSection}>
        <View style={styles.headerBlock}>
          <Text style={[styles.headline, { color: colors.onSurface || '#DDE1FF' }]}>
            {t.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant || '#D6C4AC' }]}>
            {t.subtitle}
          </Text>
        </View>

        <View style={styles.cardsStack}>
          {/* Card 1: Client / Service Seeker */}
          <Pressable
            onPress={handleSelectClient}
            style={({ pressed }) => [
              styles.roleCard,
              pressed && styles.roleCardClientPressed,
            ]}
          >
            <View style={styles.clientIconBox}>
              <MaterialIcons name="home-work" size={24} color="#FFB300" />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardTitle}>{t.clientTitle}</Text>
              <Text style={styles.cardDesc}>{t.clientDesc}</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={22}
              color="#D6C4AC"
            />
          </Pressable>

          {/* Card 2: Service Provider / Artisan */}
          <Pressable
            onPress={handleSelectWorker}
            style={({ pressed }) => [
              styles.roleCard,
              pressed && styles.roleCardWorkerPressed,
            ]}
          >
            <View style={styles.workerIconBox}>
              <MaterialIcons name="handyman" size={24} color="#BDC2FF" />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardTitle}>{t.workerTitle}</Text>
              <Text style={styles.cardDesc}>{t.workerDesc}</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={22}
              color="#D6C4AC"
            />
          </Pressable>
        </View>
      </View>

      {/* Bottom Section: Login Prompt & Home Indicator */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 12) + 4 },
        ]}
      >
        <View style={styles.loginPromptRow}>
          <Text style={styles.loginPromptText}>{t.hasAccount}</Text>
          <Pressable onPress={handleLoginPress} hitSlop={8}>
            <Text style={styles.loginLinkText}>{t.loginLink}</Text>
          </Pressable>
        </View>

        <View style={styles.homeIndicator} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09112F',
    justifyContent: 'space-between',
  },
  zelligeLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 10,
  },
  logoBox: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  logoFallback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#161E3C',
  },
  logoFallbackText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 16,
    fontWeight: '700',
    color: '#DDE1FF',
  },
  langPill: {
    position: 'absolute',
    right: 20,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.4)',
  },
  langActive: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    color: '#DDE1FF',
  },
  langInactive: {
    fontFamily: tokens.fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    color: '#D6C4AC',
  },
  langDivider: {
    marginHorizontal: 4,
    fontSize: 11,
    color: '#9E8E78',
  },
  middleSection: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
    zIndex: 10,
  },
  headerBlock: {
    marginBottom: 32,
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: '#DDE1FF',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    color: '#D6C4AC',
  },
  cardsStack: {
    gap: 16,
  },
  roleCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.4)',
  },
  roleCardClientPressed: {
    backgroundColor: '#212847',
    borderColor: 'rgba(255, 179, 0, 0.5)',
    transform: [{ scale: 0.98 }],
  },
  roleCardWorkerPressed: {
    backgroundColor: '#212847',
    borderColor: 'rgba(189, 194, 255, 0.5)',
    transform: [{ scale: 0.98 }],
  },
  clientIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 35, 215, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(189, 194, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextCol: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: '#DDE1FF',
    marginBottom: 4,
  },
  cardDesc: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: '#D6C4AC',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    alignItems: 'center',
    gap: 24,
    zIndex: 10,
  },
  loginPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  loginPromptText: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#D6C4AC',
  },
  loginLinkText: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#FFB300',
    marginLeft: 6,
  },
  homeIndicator: {
    width: 128,
    height: 4,
    borderRadius: 9999,
    backgroundColor: 'rgba(221, 225, 255, 0.3)',
  },
  pressedScale95: {
    transform: [{ scale: 0.95 }],
  },
});
