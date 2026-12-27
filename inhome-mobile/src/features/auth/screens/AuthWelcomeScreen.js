import React, { useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, G, Pattern, Polygon, Rect } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import { useI18n } from '../../../core/i18n';

const PALETTE = {
  background: '#09112f',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outline: '#9e8e78',
  outlineVariant: '#514532',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
};

const COPY = {
  fr: {
    title: 'Bienvenue sur InHome',
    subtitle: 'Votre maison, entre de bonnes mains.',
    clientTitle: 'Je cherche un service',
    clientSubtitle: 'Plomberie, électricité, ménage... trouvez un pro près de chez vous.',
    workerTitle: 'Je suis prestataire',
    workerSubtitle: 'Recevez des demandes près de chez vous et fixez votre prix.',
    hasAccount: 'Vous avez déjà un compte ?',
    login: 'Se connecter',
  },
  ar: {
    title: 'مرحبا بك في InHome',
    subtitle: 'منزلك بين أيدٍ أمينة.',
    clientTitle: 'أبحث عن خدمة',
    clientSubtitle: 'سباكة، كهرباء، تنظيف... اعثر على حرفي قريب منك.',
    workerTitle: 'أنا مقدم خدمة',
    workerSubtitle: 'استقبل الطلبات القريبة منك وحدد سعرك.',
    hasAccount: 'لديك حساب بالفعل؟',
    login: 'تسجيل الدخول',
  },
};

function ZelligeBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id="zellige-star"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <G fill="none" stroke={PALETTE.primary} strokeWidth="1" opacity="0.05">
              <Polygon points="32,4 39,25 60,32 39,39 32,60 25,39 4,32 25,25" />
              <Rect x="14" y="14" width="36" height="36" transform="rotate(45 32 32)" />
              <Circle cx="32" cy="32" r="5" />
            </G>
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#zellige-star)" />
      </Svg>
    </View>
  );
}

function BrandMark() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <View style={styles.brandRow}>
      {!imgFailed ? (
        <Image
          source={require('../../../../assets/icon.png')}
          style={styles.brandIcon}
          resizeMode="contain"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <View style={styles.brandFallbackBadge}>
          <Text style={styles.brandFallbackGlyph}>⌂</Text>
        </View>
      )}
      <Text style={styles.brandWordmark}>
        InHome<Text style={styles.brandDomain}>.ma</Text>
      </Text>
    </View>
  );
}

export default function AuthWelcomeScreen({ navigation }) {
  const i18n = useI18n?.() || {};
  const [localLang, setLocalLang] = useState(i18n.locale === 'ar' ? 'ar' : 'fr');
  const lang = i18n.locale === 'ar' || i18n.locale === 'fr' ? i18n.locale : localLang;
  const t = useMemo(() => COPY[lang] || COPY.fr, [lang]);

  const handleToggleLang = () => {
    const next = lang === 'fr' ? 'ar' : 'fr';
    setLocalLang(next);
    if (typeof i18n.setLocale === 'function') {
      i18n.setLocale(next);
    }
  };

  const handleSelectRole = (role) => {
    const targetRoute = ROUTES?.REGISTER || 'Register';
    navigation?.navigate(targetRoute, { role, lang });
  };

  const handleLogin = () => {
    const targetRoute = ROUTES?.LOGIN || 'Login';
    navigation?.navigate(targetRoute, { lang });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.background} />
      <ZelligeBackground />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Section: Centered Logo & FR | العربية Switch */}
        <View style={styles.topBar}>
          <BrandMark />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Changer la langue"
            onPress={handleToggleLang}
            style={({ pressed }) => [
              styles.langPill,
              pressed && styles.pressedScale,
            ]}
          >
            <Text style={lang === 'fr' ? styles.langActive : styles.langInactive}>FR</Text>
            <Text style={styles.langDivider}>|</Text>
            <Text style={lang === 'ar' ? styles.langActive : styles.langInactive}>العربية</Text>
          </Pressable>
        </View>

        {/* Middle Section: Headline, Subtitle & Role Selection Cards */}
        <View style={styles.main}>
          <View style={styles.heroBlock}>
            <Text style={styles.title}>{t.title}</Text>
            <Text style={styles.subtitle}>{t.subtitle}</Text>
          </View>

          <View style={styles.cardsStack}>
            {/* Card 1: Client */}
            <Pressable
              accessibilityRole="button"
              onPress={() => handleSelectRole('CLIENT')}
              style={({ pressed }) => [
                styles.roleCard,
                styles.clientCardBorder,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.clientIconBox}>
                <Text style={styles.clientIconGlyph}>⌂</Text>
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardTitle}>{t.clientTitle}</Text>
                <Text style={styles.cardSubtitle}>{t.clientSubtitle}</Text>
              </View>
              <Text style={styles.clientChevron}>›</Text>
            </Pressable>

            {/* Card 2: Worker */}
            <Pressable
              accessibilityRole="button"
              onPress={() => handleSelectRole('WORKER')}
              style={({ pressed }) => [
                styles.roleCard,
                styles.workerCardBorder,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.workerIconBox}>
                <Text style={styles.workerIconGlyph}>⚒</Text>
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardTitle}>{t.workerTitle}</Text>
                <Text style={styles.cardSubtitle}>{t.workerSubtitle}</Text>
              </View>
              <Text style={styles.workerChevron}>›</Text>
            </Pressable>
          </View>
        </View>

        {/* Bottom Section: Login Prompt & Home Indicator */}
        <View style={styles.footer}>
          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>{t.hasAccount}</Text>
            <Pressable onPress={handleLogin} hitSlop={8}>
              <Text style={styles.loginLink}>{t.login}</Text>
            </Pressable>
          </View>
          <View style={styles.homeIndicator} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PALETTE.background,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  brandRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  brandFallbackBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 179, 0, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandFallbackGlyph: {
    color: PALETTE.primaryContainer,
    fontSize: 16,
    fontWeight: '700',
  },
  brandWordmark: {
    color: PALETTE.onSurface,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  brandDomain: {
    color: PALETTE.primaryContainer,
  },
  langPill: {
    position: 'absolute',
    right: 20,
    top: 22,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.4)',
  },
  langActive: {
    color: PALETTE.onSurface,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.22,
  },
  langInactive: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.22,
  },
  langDivider: {
    color: PALETTE.outline,
    marginHorizontal: 4,
    fontSize: 11,
  },
  main: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  heroBlock: {
    marginBottom: 32,
  },
  title: {
    color: PALETTE.onSurface,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.52,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  cardsStack: {
    gap: 16,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.4)',
  },
  clientCardBorder: {
    shadowColor: PALETTE.primaryContainer,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  workerCardBorder: {
    shadowColor: PALETTE.secondary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardPressed: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    transform: [{ scale: 0.98 }],
  },
  pressedScale: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    transform: [{ scale: 0.95 }],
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
  clientIconGlyph: {
    color: PALETTE.primaryContainer,
    fontSize: 22,
    fontWeight: '700',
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
  workerIconGlyph: {
    color: PALETTE.secondary,
    fontSize: 20,
    fontWeight: '700',
  },
  cardTextCol: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    color: PALETTE.onSurface,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  clientChevron: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '400',
  },
  workerChevron: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '400',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 12 : 16,
    alignItems: 'center',
    gap: 24,
  },
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  loginPrompt: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
  },
  loginLink: {
    color: PALETTE.primaryContainer,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  homeIndicator: {
    width: 128,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(221, 225, 255, 0.3)',
  },
});