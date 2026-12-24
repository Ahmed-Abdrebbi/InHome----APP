import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ROUTES } from '../../../app/navigation/routes';
import { useI18n } from '../../../core/i18n';
import { useAuthStore } from '../store';

const PALETTE = {
  surface: '#09112f',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  onPrimary: '#432c00',
  primaryContainer: '#ffb300',
  outlineVariant: '#514532',
  error: '#ffb4ab',
};

const COPY = {
  fr: {
    title: 'Mot de passe oublié ?',
    subtitle:
      'Entrez votre numéro de téléphone pour recevoir un code de réinitialisation.',
    phonePlaceholder: '6 12 34 56 78',
    submit: 'Envoyer le code',
    remember: 'Vous vous souvenez de votre mot de passe ?',
    login: 'Se connecter',
    phoneRequired: 'Veuillez saisir votre numéro de téléphone.',
    sendFailed: "Impossible d'envoyer le code. Réessayez.",
  },
  ar: {
    title: 'نسيت كلمة المرور؟',
    subtitle: 'أدخل رقم هاتفك لتلقي رمز إعادة التعيين.',
    phonePlaceholder: '6 12 34 56 78',
    submit: 'إرسال الرمز',
    remember: 'هل تتذكر كلمة المرور؟',
    login: 'تسجيل الدخول',
    phoneRequired: 'يرجى إدخال رقم الهاتف.',
    sendFailed: 'تعذر إرسال الرمز. حاول مرة أخرى.',
  },
};

function ZelligeStarCluster({ style, outerSize, innerSize }) {
  return (
    <View pointerEvents="none" style={[styles.starCluster, style]}>
      <View
        style={[
          styles.starBox,
          { width: outerSize, height: outerSize, transform: [{ rotate: '0deg' }] },
        ]}
      />
      <View
        style={[
          styles.starBox,
          { width: outerSize, height: outerSize, transform: [{ rotate: '45deg' }] },
        ]}
      />
      <View
        style={[
          styles.starBoxInner,
          { width: innerSize, height: innerSize, transform: [{ rotate: '0deg' }] },
        ]}
      />
      <View
        style={[
          styles.starBoxInner,
          { width: innerSize, height: innerSize, transform: [{ rotate: '45deg' }] },
        ]}
      />
    </View>
  );
}

function ZelligeWatermark() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ZelligeStarCluster
        style={styles.topRightWatermark}
        outerSize={192}
        innerSize={128}
      />
      <ZelligeStarCluster
        style={styles.bottomLeftWatermark}
        outerSize={224}
        innerSize={144}
      />
    </View>
  );
}

export default function ForgotPasswordScreen({ navigation, route }) {
  const i18n = useI18n?.() || {};
  const authStore = useAuthStore?.() || {};

  const locale =
    route?.params?.lang === 'ar' || route?.params?.lang === 'fr'
      ? route.params.lang
      : i18n.locale === 'ar'
        ? 'ar'
        : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [phone, setPhone] = useState(route?.params?.phone || '');
  const [focused, setFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const normalizePhone = (raw) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('00212')) digits = digits.slice(5);
    else if (digits.startsWith('212')) digits = digits.slice(3);
    const stripped = digits.startsWith('0') ? digits.slice(1) : digits;
    return `+212${stripped}`;
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES?.LOGIN || 'Login', { lang: locale });
    }
  };

  const handleLogin = () => {
    navigation?.navigate?.(ROUTES?.LOGIN || 'Login', { lang: locale });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setErrorMessage('');
    const digits = phone.replace(/\D/g, '');
    if (!digits) {
      setErrorMessage(t.phoneRequired);
      return;
    }

    const formattedPhone = normalizePhone(phone);
    setSubmitting(true);

    try {
      if (typeof authStore.requestPasswordReset === 'function') {
        await authStore.requestPasswordReset({ phone: formattedPhone });
      } else if (typeof authStore.sendOtp === 'function') {
        await authStore.sendOtp({ phone: formattedPhone, purpose: 'reset' });
      } else {
        throw new Error(t.sendFailed);
      }

      navigation?.navigate?.(ROUTES?.OTP || 'OtpVerification',
        phone: formattedPhone,
        purpose: 'reset',
        lang: locale,
      });
    } catch (err) {
      setErrorMessage(t.sendFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.surface} />
      <ZelligeWatermark />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View>
              {/* Top Back Button */}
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

              {/* Header Section */}
              <View style={styles.heroBlock}>
                <View style={styles.iconBadge}>
                  <Text style={styles.iconGlyph}>🔐</Text>
                </View>
                <Text style={styles.title}>{t.title}</Text>
                <Text style={styles.subtitle}>{t.subtitle}</Text>
              </View>

              {/* Form Section */}
              <View style={styles.form}>
                <View
                  style={[
                    styles.inputShell,
                    focused && styles.inputShellFocused,
                  ]}
                >
                  <Text style={styles.phoneGlyph}>📞</Text>
                  <Text style={styles.prefixText}>+212</Text>
                  <View style={styles.prefixDivider} />
                  <TextInput
                    value={phone}
                    onChangeText={(val) => {
                      setPhone(val);
                      if (errorMessage) setErrorMessage('');
                    }}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder={t.phonePlaceholder}
                    placeholderTextColor="rgba(214, 196, 172, 0.5)"
                    keyboardType="phone-pad"
                    textContentType="telephoneNumber"
                    autoComplete="tel"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    style={styles.phoneInput}
                  />
                </View>

                {errorMessage ? (
                  <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  disabled={submitting}
                  onPress={handleSubmit}
                  style={({ pressed }) => [
                    styles.submitButton,
                    submitting && styles.submitDisabled,
                    pressed && !submitting && styles.submitPressed,
                  ]}
                >
                  {submitting ? (
                    <ActivityIndicator color={PALETTE.onPrimary} />
                  ) : (
                    <Text style={styles.submitLabel}>{t.submit}</Text>
                  )}
                </Pressable>
              </View>
            </View>

            {/* Bottom Auth Switch */}
            <View style={styles.footer}>
              <View style={styles.loginRow}>
                <Text style={styles.loginPrompt}>{t.remember}</Text>
                <Pressable onPress={handleLogin} hitSlop={6}>
                  <Text style={styles.loginLink}>{t.login}</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PALETTE.surface,
  },
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 16 : 24,
  },
  starCluster: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.05,
  },
  topRightWatermark: {
    top: -64,
    right: -64,
    width: 288,
    height: 288,
  },
  bottomLeftWatermark: {
    bottom: 48,
    left: -80,
    width: 320,
    height: 320,
  },
  starBox: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: PALETTE.primaryContainer,
  },
  starBoxInner: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: PALETTE.primaryContainer,
  },
  header: {
    paddingTop: 4,
    paddingBottom: 32,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.4)',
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
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  iconGlyph: {
    fontSize: 24,
    lineHeight: 28,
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
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    gap: 24,
  },
  inputShell: {
    height: 56,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.5)',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputShellFocused: {
    borderColor: PALETTE.primaryContainer,
  },
  phoneGlyph: {
    fontSize: 18,
    lineHeight: 22,
  },
  prefixText: {
    color: PALETTE.onSurface,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    paddingRight: 4,
  },
  prefixDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(81, 69, 50, 0.4)',
    marginRight: 4,
  },
  phoneInput: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 16,
    lineHeight: 24,
    paddingVertical: 0,
  },
  errorText: {
    color: PALETTE.error,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: -12,
  },
  submitButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.95 }],
  },
  submitDisabled: {
    opacity: 0.65,
  },
  submitLabel: {
    color: PALETTE.onPrimary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  footer: {
    paddingTop: 32,
    paddingBottom: 8,
    alignItems: 'center',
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
    fontWeight: '700',
  },
});