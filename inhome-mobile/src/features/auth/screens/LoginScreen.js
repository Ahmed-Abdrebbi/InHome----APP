import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
  background: '#09112f',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outline: '#9e8e78',
  primaryContainer: '#ffb300',
  error: '#ffb4ab',
};

const COPY = {
  fr: {
    title: 'Content de vous revoir',
    subtitle: 'Connectez-vous pour continuer.',
    phoneLabel: 'Téléphone',
    phonePlaceholder: '6 12 34 56 78',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: 'Mot de passe',
    forgotPassword: 'Mot de passe oublié ?',
    submit: 'Se connecter',
    noAccount: 'Pas encore de compte ?',
    createAccount: 'Créer un compte',
    protected: 'Vos données sont protégées',
    phoneRequired: 'Veuillez saisir votre numéro de téléphone.',
    passwordRequired: 'Veuillez saisir votre mot de passe.',
    loginFailed: 'Identifiants invalides. Vérifiez votre numéro et mot de passe.',
  },
  ar: {
    title: 'سعداء بعودتك',
    subtitle: 'سجّل الدخول للمتابعة.',
    phoneLabel: 'رقم الهاتف',
    phonePlaceholder: '6 12 34 56 78',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: 'كلمة المرور',
    forgotPassword: 'نسيت كلمة المرور؟',
    submit: 'تسجيل الدخول',
    noAccount: 'ليس لديك حساب بعد؟',
    createAccount: 'إنشاء حساب',
    protected: 'بياناتك محمية',
    phoneRequired: 'يرجى إدخال رقم الهاتف.',
    passwordRequired: 'يرجى إدخال كلمة المرور.',
    loginFailed: 'بيانات الدخول غير صحيحة.',
  },
};
const { login } = useAuthStore()
const { register } = useAuthStore()



function ZelligeGridBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.gridOverlayA} />
      <View style={styles.gridOverlayB} />
    </View>
  );
}

function BrandLogo() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <View style={styles.logoWrap}>
      {!imgFailed ? (
        <Image
          source={require('../../../../assets/icon.png')}
          style={styles.logoImage}
          resizeMode="contain"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <View style={styles.logoFallback}>
          <Text style={styles.logoFallbackText}>⌂</Text>
        </View>
      )}
      <Text style={styles.logoText}>
        InHome<Text style={styles.logoAccent}>.ma</Text>
      </Text>
    </View>
  );
}

export default function LoginScreen({ navigation, route }) {
  const i18n = useI18n?.() || {};
  const authStore = useAuthStore?.() || {};

  const locale =
    route?.params?.lang === 'ar' || route?.params?.lang === 'fr'
      ? route.params.lang
      : i18n.locale === 'ar'
        ? 'ar'
        : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const passwordInputRef = useRef(null);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const normalizePhone = (raw) => {
    const digits = raw.replace(/\D/g, '');
    const stripped = digits.startsWith('0') ? digits.slice(1) : digits;
    return `+212${stripped}`;
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES?.AUTH_WELCOME || 'AuthWelcome');
    }
  };

  const handleForgotPassword = () => {
    navigation?.navigate?.(ROUTES?.FORGOT_PASSWORD || 'ForgotPassword', {
      phone: phone.trim(),
      lang: locale,
    });
  };

  const handleRegister = () => {
    navigation?.navigate?.(ROUTES?.REGISTER || 'Register', {
      role: route?.params?.role || 'CLIENT',
      lang: locale,
    });
  };

  const handleSubmit = async () => {
    setErrorMessage('');
    const cleanDigits = phone.replace(/\D/g, '');
    if (!cleanDigits) {
      setErrorMessage(t.phoneRequired);
      return;
    }
    if (!password) {
      setErrorMessage(t.passwordRequired);
      return;
    }

    const formattedPhone = normalizePhone(phone);
    setSubmitting(true);

    try {
      if (typeof authStore.login === 'function') {
        const user = await authStore.login({ phone: formattedPhone, password });
        navigation.reset({
          index: 0,
          routes: [{ name: user?.role === 'WORKER' ? 'WorkerStack' : 'ClientStack' }],
        });
      } else if (typeof authStore.signIn === 'function') {
        await authStore.signIn({ phone: formattedPhone, password });
      }
    } catch (err) {
      setErrorMessage(err?.message || t.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.background} />
      <ZelligeGridBackground />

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
            {/* Header */}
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

            {/* Main */}
            <View style={styles.main}>
              <View style={styles.heroBlock}>
                <BrandLogo />
                <Text style={styles.title}>{t.title}</Text>
                <Text style={styles.subtitle}>{t.subtitle}</Text>
              </View>

              <View style={styles.form}>
                {/* Phone */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t.phoneLabel}</Text>
                  <View
                    style={[
                      styles.inputShell,
                      focusedField === 'phone' && styles.inputShellFocused,
                    ]}
                  >
                    <View style={styles.prefixBox}>
                      <Text style={styles.flagText}>🇲🇦</Text>
                      <Text style={styles.prefixText}>+212</Text>
                    </View>
                    <TextInput
                      value={phone}
                      onChangeText={(val) => {
                        setPhone(val);
                        if (errorMessage) setErrorMessage('');
                      }}
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => setFocusedField(null)}
                      placeholder={t.phonePlaceholder}
                      placeholderTextColor={PALETTE.outline}
                      keyboardType="phone-pad"
                      textContentType="telephoneNumber"
                      autoComplete="tel"
                      returnKeyType="next"
                      onSubmitEditing={() => passwordInputRef.current?.focus()}
                      style={styles.phoneInput}
                    />
                  </View>
                </View>

                {/* Password */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t.passwordLabel}</Text>
                  <View
                    style={[
                      styles.inputShell,
                      focusedField === 'password' && styles.inputShellFocused,
                    ]}
                  >
                    <Text style={styles.lockGlyph}>🔒</Text>
                    <TextInput
                      ref={passwordInputRef}
                      value={password}
                      onChangeText={(val) => {
                        setPassword(val);
                        if (errorMessage) setErrorMessage('');
                      }}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      placeholder={t.passwordPlaceholder}
                      placeholderTextColor={PALETTE.outline}
                      secureTextEntry={!showPassword}
                      textContentType="password"
                      autoComplete="password"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit}
                      style={styles.passwordInput}
                    />
                    <Pressable
                      accessibilityLabel={
                        showPassword
                          ? 'Masquer le mot de passe'
                          : 'Afficher le mot de passe'
                      }
                      accessibilityRole="button"
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={8}
                      style={styles.eyeButton}
                    >
                      <Text style={styles.eyeGlyph}>
                        {showPassword ? '🙈' : '👁'}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {/* Forgot Password */}
                <View style={styles.forgotRow}>
                  <Pressable onPress={handleForgotPassword} hitSlop={6}>
                    <Text style={styles.forgotLink}>{t.forgotPassword}</Text>
                  </Pressable>
                </View>

                {/* Error Message */}
                {errorMessage ? (
                  <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                {/* Submit CTA */}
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
                    <ActivityIndicator color={PALETTE.background} />
                  ) : (
                    <Text style={styles.submitLabel}>{t.submit}</Text>
                  )}
                </Pressable>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <View style={styles.signupRow}>
                <Text style={styles.signupPrompt}>{t.noAccount}</Text>
                <Pressable onPress={handleRegister} hitSlop={6}>
                  <Text style={styles.signupLink}>{t.createAccount}</Text>
                </Pressable>
              </View>

              <View style={styles.shieldRow}>
                <Text style={styles.shieldGlyph}>🛡</Text>
                <Text style={styles.shieldText}>{t.protected}</Text>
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
    backgroundColor: PALETTE.background,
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
    paddingBottom: 16,
  },
  gridOverlayA: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.45,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.03)',
  },
  gridOverlayB: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.65,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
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
  main: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  heroBlock: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoWrap: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 24,
  },
  logoImage: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  logoFallback: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 179, 0, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoFallbackText: {
    color: PALETTE.primaryContainer,
    fontSize: 20,
    fontWeight: '700',
  },
  logoText: {
    color: PALETTE.onSurface,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  logoAccent: {
    color: PALETTE.primaryContainer,
  },
  title: {
    color: PALETTE.onSurface,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.52,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    color: PALETTE.onSurface,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  inputShell: {
    height: 56,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  inputShellFocused: {
    borderColor: PALETTE.primaryContainer,
  },
  prefixBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: PALETTE.surfaceVariant,
  },
  flagText: {
    fontSize: 16,
    lineHeight: 20,
  },
  prefixText: {
    color: PALETTE.onSurface,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  phoneInput: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 16,
    lineHeight: 22,
    paddingLeft: 12,
    paddingVertical: 0,
  },
  lockGlyph: {
    fontSize: 15,
    marginRight: 8,
  },
  passwordInput: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 0,
  },
  eyeButton: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeGlyph: {
    fontSize: 17,
  },
  forgotRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: -4,
  },
  forgotLink: {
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
  },
  submitButton: {
    marginTop: 8,
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  submitDisabled: {
    opacity: 0.65,
  },
  submitLabel: {
    color: PALETTE.background,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    gap: 16,
    paddingBottom: 8,
  },
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  signupPrompt: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
  },
  signupLink: {
    color: PALETTE.primaryContainer,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  shieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  shieldGlyph: {
    fontSize: 12,
  },
  shieldText: {
    color: PALETTE.outline,
    fontSize: 12,
    lineHeight: 18,
  },
});