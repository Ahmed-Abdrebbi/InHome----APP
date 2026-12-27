import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import { useI18n } from '../../../core/i18n';
import { useAuthStore } from '../store';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 42;

const PALETTE = {
  background: '#09112f',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  secondary: '#bdc2ff',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  error: '#ffb4ab',
};

const COPY = {
  fr: {
    title: 'Vérifiez votre numéro',
    subtitlePrefix: 'Entrez le code à 6 chiffres envoyé au ',
    resendPrefix: 'Renvoyer le code dans ',
    resendAction: 'Renvoyer le code',
    changeNumber: 'Modifier le numéro',
    verify: 'Vérifier',
    incompleteCode: 'Veuillez saisir le code complet à 6 chiffres.',
    verifyFailed: 'Code invalide ou expiré. Réessayez.',
  },
  ar: {
    title: 'تحقق من رقمك',
    subtitlePrefix: 'أدخل الرمز المكون من 6 أرقام المرسل إلى ',
    resendPrefix: 'إعادة إرسال الرمز خلال ',
    resendAction: 'إعادة إرسال الرمز',
    changeNumber: 'تغيير الرقم',
    verify: 'تحقق',
    incompleteCode: 'يرجى إدخال الرمز الكامل المكون من 6 أرقام.',
    verifyFailed: 'الرمز غير صحيح أو منتهي الصلاحية.',
  },
};

function formatPhoneMask(rawPhone) {
  if (!rawPhone) return '+212 6•• •• •• 78';
  const digits = String(rawPhone).replace(/\D/g, '');
  const local = digits.startsWith('212') ? digits.slice(3) : digits;
  if (local.length >= 2) {
    const first = local[0];
    const lastTwo = local.slice(-2);
    return `+212 ${first}•• •• •• ${lastTwo}`;
  }
  return rawPhone;
}

function formatCountdown(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function ZelligeStarBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id="zellige-star-otp-input"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <Path
              d="M32 4 L39 25 L60 32 L39 39 L32 60 L25 39 L4 32 L25 25 Z"
              fill="none"
              stroke={PALETTE.onSurface}
              strokeWidth="1.2"
              opacity="0.05"
            />
            <Rect
              x="14"
              y="14"
              width="36"
              height="36"
              fill="none"
              stroke={PALETTE.primaryContainer}
              strokeWidth="1"
              opacity="0.05"
              transform="rotate(45 32 32)"
            />
            <Circle
              cx="32"
              cy="32"
              r="4"
              fill="none"
              stroke={PALETTE.onSurface}
              strokeWidth="1"
              opacity="0.05"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#zellige-star-otp-input)" />
      </Svg>
    </View>
  );
}

function BlinkingCursor() {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[styles.cursor, { opacity }]} />;
}

export default function OtpVerificationScreen({ navigation, route }) {
  const i18n = useI18n?.() || {};
  const authStore = useAuthStore?.() || {};

  const locale =
    route?.params?.lang === 'ar' || route?.params?.lang === 'fr'
      ? route.params.lang
      : i18n.locale === 'ar'
        ? 'ar'
        : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const phone = route?.params?.phone || authStore?.pendingPhone || '+212612345678';
  const role = route?.params?.role || authStore?.role || 'CLIENT';

  const [digits, setDigits] = useState(() => Array(OTP_LENGTH).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const code = digits.join('');

  const handleDigitPress = (key) => {
    if (submitting) return;
    setErrorMessage('');

    setDigits((prev) => {
      const next = [...prev];
      const targetIdx = activeIndex < OTP_LENGTH ? activeIndex : OTP_LENGTH - 1;
      next[targetIdx] = key;
      const nextActive = targetIdx < OTP_LENGTH - 1 ? targetIdx + 1 : OTP_LENGTH;
      setActiveIndex(nextActive);
      return next;
    });
  };

  const handleBackspace = () => {
    if (submitting) return;
    setErrorMessage('');

    setDigits((prev) => {
      const next = [...prev];
      if (activeIndex === OTP_LENGTH) {
        next[OTP_LENGTH - 1] = '';
        setActiveIndex(OTP_LENGTH - 1);
      } else if (next[activeIndex]) {
        next[activeIndex] = '';
      } else if (activeIndex > 0) {
        const prevIdx = activeIndex - 1;
        next[prevIdx] = '';
        setActiveIndex(prevIdx);
      }
      return next;
    });
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES?.REGISTER || 'Register', { role, lang: locale });
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;
    setErrorMessage('');
    setResending(true);
    try {
      if (typeof authStore.resendOtp === 'function') {
        await authStore.resendOtp({ phone });
      }
      setSecondsLeft(RESEND_SECONDS);
      setDigits(Array(OTP_LENGTH).fill(''));
      setActiveIndex(0);
    } catch (err) {
      setErrorMessage(err?.message || t.verifyFailed);
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async () => {
    if (code.length < OTP_LENGTH) {
      setErrorMessage(t.incompleteCode);
      return;
    }

    setErrorMessage('');
    setSubmitting(true);
    try {
      if (typeof authStore.verifyOtp === 'function') {
        await authStore.verifyOtp({ phone, code, role });
      }
      navigation?.navigate?.(ROUTES?.VERIFICATION_SUCCESS || 'VerificationReady', {
        phone,
        role,
        lang: locale,
      });
    } catch (err) {
      setErrorMessage(err?.message || t.verifyFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const keypadRows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['', '0', 'BACKSPACE'],
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.background} />
      <ZelligeStarBackground />

      <SafeAreaView style={styles.safeArea}>
        {/* Main Content */}
        <View style={styles.main}>
          {/* Back Button */}
          <View style={styles.header}>
            <Pressable
              accessibilityLabel="Retour"
              accessibilityRole="button"
              onPress={handleBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.backGlyph}>←</Text>
            </Pressable>
          </View>

          {/* Headline & Subtitle */}
          <View style={styles.heroBlock}>
            <Text style={styles.title}>{t.title}</Text>
            <Text style={styles.subtitle}>
              {t.subtitlePrefix}
              <Text style={styles.phoneHighlight}>{formatPhoneMask(phone)}</Text>.
            </Text>
          </View>

          {/* 6-Digit OTP Boxes */}
          <View style={styles.otpRow}>
            {digits.map((digit, index) => {
              const isActive = index === activeIndex;
              return (
                <Pressable
                  key={index}
                  onPress={() => setActiveIndex(index)}
                  style={[
                    styles.otpBox,
                    isActive ? styles.otpBoxActive : styles.otpBoxIdle,
                  ]}
                >
                  {digit ? (
                    <Text style={styles.otpDigit}>{digit}</Text>
                  ) : isActive ? (
                    <BlinkingCursor />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* Resend Timer & Change Number */}
          <View style={styles.metaBlock}>
            {secondsLeft > 0 ? (
              <Text style={styles.countdownText}>
                {t.resendPrefix}
                <Text style={styles.countdownHighlight}>
                  {formatCountdown(secondsLeft)}
                </Text>
              </Text>
            ) : (
              <Pressable onPress={handleResend} disabled={resending} hitSlop={6}>
                <Text style={styles.resendAction}>
                  {resending ? '...' : t.resendAction}
                </Text>
              </Pressable>
            )}

            <Pressable onPress={handleBack} hitSlop={6}>
              <Text style={styles.changeNumber}>{t.changeNumber}</Text>
            </Pressable>
          </View>

          {/* Error Message */}
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          {/* Primary CTA */}
          <View style={styles.ctaWrap}>
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={handleVerify}
              style={({ pressed }) => [
                styles.verifyButton,
                submitting && styles.verifyDisabled,
                pressed && !submitting && styles.verifyPressed,
              ]}
            >
              {submitting ? (
                <ActivityIndicator color={PALETTE.background} />
              ) : (
                <Text style={styles.verifyLabel}>{t.verify}</Text>
              )}
            </Pressable>
          </View>
        </View>

        {/* Dark Native-Style Numeric Keypad */}
        <View style={styles.keypadSheet}>
          {keypadRows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.keypadRow}>
              {row.map((key, colIndex) => {
                if (key === '') {
                  return <View key={colIndex} style={styles.keypadSpacer} />;
                }

                if (key === 'BACKSPACE') {
                  return (
                    <Pressable
                      key={colIndex}
                      accessibilityLabel="Effacer"
                      accessibilityRole="button"
                      onPress={handleBackspace}
                      style={({ pressed }) => [
                        styles.keypadBtn,
                        pressed && styles.keypadPressed,
                      ]}
                    >
                      <Text style={styles.backspaceGlyph}>⌫</Text>
                    </Pressable>
                  );
                }

                return (
                  <Pressable
                    key={colIndex}
                    accessibilityRole="button"
                    onPress={() => handleDigitPress(key)}
                    style={({ pressed }) => [
                      styles.keypadBtn,
                      pressed && styles.keypadPressed,
                    ]}
                  >
                    <Text style={styles.keypadDigit}>{key}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}

          {/* Home Indicator */}
          <View style={styles.homeIndicatorWrap}>
            <View style={styles.homeIndicator} />
          </View>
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
  main: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 32,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backGlyph: {
    color: PALETTE.onSurface,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '600',
  },
  pressedScale: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    transform: [{ scale: 0.95 }],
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
    color: PALETTE.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  phoneHighlight: {
    color: PALETTE.onSurface,
    fontWeight: '500',
  },
  otpRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  otpBox: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxIdle: {
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
  },
  otpBoxActive: {
    borderWidth: 2,
    borderColor: PALETTE.primaryContainer,
  },
  otpDigit: {
    color: PALETTE.onSurface,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
  },
  cursor: {
    width: 2,
    height: 24,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  metaBlock: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  countdownText: {
    color: PALETTE.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  countdownHighlight: {
    color: PALETTE.primaryContainer,
    fontWeight: '600',
  },
  resendAction: {
    color: PALETTE.primaryContainer,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  changeNumber: {
    color: PALETTE.primaryContainer,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  errorText: {
    color: PALETTE.error,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 12,
  },
  ctaWrap: {
    marginTop: 'auto',
    paddingTop: 16,
  },
  verifyButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyPressed: {
    backgroundColor: PALETTE.primary,
    transform: [{ scale: 0.95 }],
  },
  verifyDisabled: {
    opacity: 0.65,
  },
  verifyLabel: {
    color: PALETTE.background,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  keypadSheet: {
    backgroundColor: 'rgba(18, 26, 56, 0.95)',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingTop: 8,
    paddingHorizontal: 8,
    paddingBottom: Platform.OS === 'ios' ? 8 : 12,
    gap: 4,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 4,
  },
  keypadSpacer: {
    flex: 1,
    height: 48,
  },
  keypadBtn: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keypadPressed: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    transform: [{ scale: 0.95 }],
  },
  keypadDigit: {
    color: PALETTE.onSurface,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  backspaceGlyph: {
    color: PALETTE.onSurface,
    fontSize: 18,
    lineHeight: 22,
  },
  homeIndicatorWrap: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 4,
  },
  homeIndicator: {
    width: 128,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(221, 225, 255, 0.3)',
  },
});