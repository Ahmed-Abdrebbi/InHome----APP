import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import { useI18n } from '../../../core/i18n';
import { useAuthStore } from '../store';

const PALETTE = {
  background: '#09112f',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  onPrimaryFixed: '#281900',
  primaryContainer: '#ffb300',
  tertiaryContainer: '#3fd7c4',
  onTertiary: '#003731',
};

const COPY = {
  fr: {
    title: 'Bienvenue sur InHome !',
    subtitle:
      'Votre compte client est prêt. Trouvez des artisans de confiance près de chez vous en quelques clics.',
    step1: 'Compte créé',
    step2: 'Numéro vérifié',
    step3: 'Prêt à commander un service',
    primaryCta: 'Explorer les services',
    secondaryCta: 'Compléter mon profil',
  },
  ar: {
    title: 'مرحبا بك في InHome !',
    subtitle:
      'حسابك جاهز. اعثر على حرفيين موثوقين بالقرب منك ببضع نقرات.',
    step1: 'تم إنشاء الحساب',
    step2: 'تم التحقق من الرقم',
    step3: 'جاهز لطلب خدمة',
    primaryCta: 'استكشاف الخدمات',
    secondaryCta: 'إكمال ملفي الشخصي',
  },
};

function ZelligeWatermark() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id="zellige-star-client-created"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <G fill="none" stroke="#dde1ff" strokeWidth="1" opacity="0.05">
              <Rect x="20" y="20" width="40" height="40" />
              <Rect
                x="20"
                y="20"
                width="40"
                height="40"
                transform="rotate(45 40 40)"
              />
              <Circle cx="40" cy="40" r="6" />
            </G>
          </Pattern>
        </Defs>
        <Rect
          width="100%"
          height="100%"
          fill="url(#zellige-star-client-created)"
        />
      </Svg>
    </View>
  );
}

function ClientCreatedIllustration() {
  return (
    <View style={styles.illustrationWrap}>
      <Svg width={136} height={112} viewBox="0 0 136 112" fill="none">
        <Circle cx="68" cy="56" r="50" fill="#161e3c" />
        <Path
          d="M68 22L32 50V86C32 89.3137 34.6863 92 38 92H98C101.314 92 104 89.3137 104 86V50L68 22Z"
          fill="#121a38"
          stroke="#3949F0"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <Path
          d="M26 52L68 19L110 52"
          stroke="#3949F0"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Rect
          x="56"
          y="62"
          width="24"
          height="30"
          rx="4"
          fill="#212847"
          stroke="#3949F0"
          strokeWidth="2"
        />
        <Circle
          cx="98"
          cy="34"
          r="16"
          fill="#19C3B1"
          stroke="#09112f"
          strokeWidth="3"
        />
        <Path
          d="M91.5 34L96 38.5L104.5 29.5"
          stroke="#003731"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M28 28L30 22L32 28L38 30L32 32L30 38L28 32L22 30L28 28Z"
          fill="#FFB300"
        />
        <Circle cx="112" cy="74" r="3.5" fill="#FFB300" />
        <Circle cx="24" cy="76" r="2.5" fill="#FFB300" opacity="0.8" />
      </Svg>
    </View>
  );
}

function SaffronPulseNode() {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const haloScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.35],
  });
  const haloOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0],
  });

  return (
    <View style={styles.pulseContainer}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseHalo,
          {
            transform: [{ scale: haloScale }],
            opacity: haloOpacity,
          },
        ]}
      />
      <View style={styles.pulseNode}>
        <View style={styles.pulseCore} />
      </View>
    </View>
  );
}

export default function ClientCreatedScreen({ navigation, route }) {
  const i18n = useI18n?.() || {};
  const authStore = useAuthStore?.() || {};

  const locale =
    route?.params?.lang === 'ar' || route?.params?.lang === 'fr'
      ? route.params.lang
      : i18n.locale === 'ar'
        ? 'ar'
        : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const handleExploreServices = () => {
    if (typeof authStore.completeOnboarding === 'function') {
      authStore.completeOnboarding();
    }
    navigation?.reset?.({
      index: 0,
      routes: [{ name: 'ClientStack' }],
    });
  };

  const handleCompleteProfile = () => {
    navigation?.navigate?.('ClientStack', {
      screen: ROUTES.PROFILE_ADDRESSES,
      params: { role: 'CLIENT', lang: locale },
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.background} />
      <ZelligeWatermark />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Section */}
          <View style={styles.topSection}>
            <ClientCreatedIllustration />
            <Text style={styles.title}>{t.title}</Text>
            <Text style={styles.subtitle}>{t.subtitle}</Text>
          </View>

          {/* Middle Section: Vertical Timeline Card */}
          <View style={styles.timelineCard}>
            <View style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={styles.checkBadge}>
                  <Text style={styles.checkGlyph}>✓</Text>
                </View>
                <View style={styles.connectorTertiary} />
              </View>
              <View style={styles.timelineTextWrap}>
                <Text style={styles.stepDoneText}>{t.step1}</Text>
              </View>
            </View>

            <View style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={styles.checkBadge}>
                  <Text style={styles.checkGlyph}>✓</Text>
                </View>
                <View style={styles.connectorAmber} />
              </View>
              <View style={styles.timelineTextWrap}>
                <Text style={styles.stepDoneText}>{t.step2}</Text>
              </View>
            </View>

            <View style={styles.timelineRowLast}>
              <View style={styles.timelineRail}>
                <SaffronPulseNode />
              </View>
              <View style={styles.timelineTextWrapLast}>
                <Text style={styles.stepActiveText}>{t.step3}</Text>
              </View>
            </View>
          </View>

          {/* Bottom Actions */}
          <View style={styles.actionsWrap}>
            <Pressable
              accessibilityRole="button"
              onPress={handleExploreServices}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.primaryLabel}>{t.primaryCta}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={handleCompleteProfile}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.secondaryPressed,
              ]}
            >
              <Text style={styles.secondaryPin}>📍</Text>
              <Text style={styles.secondaryLabel}>{t.secondaryCta}</Text>
            </Pressable>
          </View>
        </ScrollView>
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
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: Platform.OS === 'ios' ? 20 : 24,
    gap: 24,
  },
  topSection: {
    alignItems: 'center',
    marginTop: 8,
  },
  illustrationWrap: {
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: PALETTE.onSurface,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.52,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 320,
  },
  timelineCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    borderRadius: 12,
    padding: 16,
    width: '100%',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  timelineRowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  timelineRail: {
    alignItems: 'center',
    width: 28,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkGlyph: {
    color: PALETTE.onTertiary,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  connectorTertiary: {
    width: 2,
    height: 28,
    backgroundColor: 'rgba(63, 215, 196, 0.4)',
    marginVertical: 4,
  },
  connectorAmber: {
    width: 2,
    height: 28,
    backgroundColor: 'rgba(255, 179, 0, 0.5)',
    marginVertical: 4,
  },
  timelineTextWrap: {
    paddingTop: 2,
    paddingBottom: 8,
  },
  timelineTextWrapLast: {
    paddingTop: 2,
  },
  stepDoneText: {
    color: PALETTE.onSurface,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  stepActiveText: {
    color: PALETTE.primaryContainer,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  pulseContainer: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseHalo: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.45)',
  },
  pulseNode: {
    width: 28,
    height: 28,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: PALETTE.primaryContainer,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseCore: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  actionsWrap: {
    gap: 8,
    width: '100%',
    paddingTop: 8,
  },
  primaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primaryLabel: {
    color: PALETTE.onPrimaryFixed,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  secondaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  secondaryPressed: {
    backgroundColor: PALETTE.surfaceContainer,
    transform: [{ scale: 0.95 }],
  },
  secondaryPin: {
    fontSize: 16,
    lineHeight: 20,
  },
  secondaryLabel: {
    color: PALETTE.onSurface,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }],
  },
});