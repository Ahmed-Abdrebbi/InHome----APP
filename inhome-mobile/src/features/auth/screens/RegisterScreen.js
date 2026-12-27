import React, { useMemo, useRef, useState } from 'react';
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
import Svg, { Circle, Defs, G, Pattern, Rect } from 'react-native-svg';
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
  secondary: '#bdc2ff',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  tertiary: '#63f4e0',
  error: '#ffb4ab',
};

const COPY = {
  fr: {
    title: 'Créer un compte',
    subtitleClient: 'Trouvez un prestataire en quelques minutes.',
    subtitleWorker: 'Recevez des demandes près de chez vous et fixez votre prix.',
    fullNameLabel: 'Nom complet',
    fullNamePlaceholder: 'Ahmed Alaoui',
    phoneLabel: 'Téléphone',
    phonePlaceholder: '6 12 34 56 78',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: 'Mot de passe',
    passwordHint: '8 caractères minimum',
    termsPrefix: "J'accepte les ",
    termsLink: "Conditions d'utilisation",
    termsMiddle: ' et la ',
    privacyLink: 'Politique de confidentialité',
    submit: 'Créer mon compte',
    becomeWorker: 'Vous êtes un professionnel ? Devenir prestataire',
    switchToClient: 'Vous cherchez un service ? Compte client',
    hasAccount: 'Déjà un compte ?',
    login: 'Se connecter',
    nameRequired: 'Veuillez saisir votre nom complet.',
    phoneRequired: 'Veuillez saisir votre numéro de téléphone.',
    passwordTooShort: 'Le mot de passe doit contenir au moins 8 caractères.',
    termsRequired: "Veuillez accepter les conditions d'utilisation.",
    registerFailed: 'Impossible de créer le compte. Réessayez.',
  },
  ar: {
    title: 'إنشاء حساب',
    subtitleClient: 'اعثر على حرفي في بضع دقائق.',
    subtitleWorker: 'استقبل الطلبات القريبة منك وحدد سعرك.',
    fullNameLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'أحمد العلوي',
    phoneLabel: 'رقم الهاتف',
    phonePlaceholder: '6 12 34 56 78',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: 'كلمة المرور',
    passwordHint: '8 أحرف على الأقل',
    termsPrefix: 'أوافق على ',
    termsLink: 'شروط الاستخدام',
    termsMiddle: ' و',
    privacyLink: 'سياسة الخصوصية',
    submit: 'إنشاء حسابي',
    becomeWorker: 'هل أنت محترف؟ كن مقدم خدمة',
    switchToClient: 'تبحث عن خدمة؟ حساب عميل',
    hasAccount: 'لديك حساب بالفعل؟',
    login: 'تسجيل الدخول',
    nameRequired: 'يرجى إدخال الاسم الكامل.',
    phoneRequired: 'يرجى إدخال رقم الهاتف.',
    passwordTooShort: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
    termsRequired: 'يرجى الموافقة على شروط الاستخدام.',
    registerFailed: 'تعذر إنشاء الحساب. حاول مرة أخرى.',
  },
};

function ZelligeStarBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id="zellige-star-register"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <G fill="none" stroke={PALETTE.onSurface} strokeWidth="1" opacity="0.05">
              <Rect x="16" y="16" width="32" height="32" />
              <Rect x="16" y="16" width="32" height="32" transform="rotate(45 32 32)" />
              <Circle cx="32" cy="32" r="6" />
            </G>
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#zellige-star-register)" />
      </Svg>
    </View>
  );
}

function getPasswordStrength(password) {
  if (!password) return 0;
  if (password.length < 8) return 1;
  if (!/[A-Z]/.test(password)) return 2;
  return 3;
}

export default function RegisterScreen({ navigation, route }) {
  const i18n = useI18n?.() || {};
  const authStore = useAuthStore?.() || {};

  const locale =
    route?.params?.lang === 'ar' || route?.params?.lang === 'fr'
      ? route.params.lang
      : i18n.locale === 'ar'
        ? 'ar'
        : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const initialRole = route?.params?.role === 'WORKER' ? 'WORKER' : 'CLIENT';
  const [role, setRole] = useState(initialRole);

  const phoneInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const strengthLevel = getPasswordStrength(password);

  const segmentColor = (index) => {
    if (index === 0) {
      if (strengthLevel === 1 || strengthLevel === 0) return PALETTE.error;
      if (strengthLevel === 2) return PALETTE.primaryContainer;
      return PALETTE.tertiary;
    }
    if (index === 1) {
      if (strengthLevel === 2) return PALETTE.primaryContainer;
      if (strengthLevel === 3) return PALETTE.tertiary;
      return PALETTE.surfaceContainerHigh;
    }
    if (index === 2) {
      return strengthLevel === 3 ? PALETTE.tertiary : PALETTE.surfaceContainerHigh;
    }
    return PALETTE.surfaceContainerHigh;
  };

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

  const handleLogin = () => {
    navigation?.navigate?.(ROUTES?.LOGIN || 'Login', { role, lang: locale });
  };

  const handleSubmit = async () => {
    setErrorMessage('');
    const trimmedName = fullName.trim();
    const digits = phone.replace(/\D/g, '');

    if (!trimmedName) {
      setErrorMessage(t.nameRequired);
      return;
    }
    if (!digits) {
      setErrorMessage(t.phoneRequired);
      return;
    }
    if (password.length < 8) {
      setErrorMessage(t.passwordTooShort);
      return;
    }
    if (!acceptedTerms) {
      setErrorMessage(t.termsRequired);
      return;
    }

    const payload = {
      full_name: trimmedName,
      phone: normalizePhone(phone),
      password,
      role,
    };

    setSubmitting(true);
    try {
      if (typeof authStore.register === 'function') {
        await authStore.register(payload);
      } else if (typeof authStore.signUp === 'function') {
        await authStore.signUp(payload);
      }
    } catch (err) {
      setErrorMessage(err?.message || t.registerFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.background} />
      <ZelligeStarBackground />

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
            {/* Top Section */}
            <View>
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

              <View style={styles.heroBlock}>
                <Text style={styles.title}>{t.title}</Text>
                <Text style={styles.subtitle}>
                  {role === 'WORKER' ? t.subtitleWorker : t.subtitleClient}
                </Text>
              </View>

              {/* Form */}
              <View style={styles.form}>
                {/* Full Name */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>{t.fullNameLabel}</Text>
                  <View
                    style={[
                      styles.inputShell,
                      focusedField === 'name' && styles.inputShellFocused,
                    ]}
                  >
                    <Text style={styles.leadingGlyph}>👤</Text>
                    <TextInput
                      value={fullName}
                      onChangeText={(val) => {
                        setFullName(val);
                        if (errorMessage) setErrorMessage('');
                      }}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      placeholder={t.fullNamePlaceholder}
                      placeholderTextColor="rgba(189, 194, 255, 0.5)"
                      autoCapitalize="words"
                      textContentType="name"
                      returnKeyType="next"
                      onSubmitEditing={() => phoneInputRef.current?.focus()}
                      style={styles.textInput}
                    />
                  </View>
                </View>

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
                    <View style={styles.prefixDivider} />
                    <TextInput
                      ref={phoneInputRef}
                      value={phone}
                      onChangeText={(val) => {
                        setPhone(val);
                        if (errorMessage) setErrorMessage('');
                      }}
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => setFocusedField(null)}
                      placeholder={t.phonePlaceholder}
                      placeholderTextColor="rgba(189, 194, 255, 0.5)"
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
                    <Text style={styles.leadingGlyph}>🔒</Text>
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
                      placeholderTextColor="rgba(189, 194, 255, 0.5)"
                      secureTextEntry={!showPassword}
                      textContentType="newPassword"
                      autoComplete="password-new"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit}
                      style={styles.textInput}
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

                  {/* 3-segment strength bar */}
                  <View style={styles.strengthWrap}>
                    <View style={styles.strengthBars}>
                      {[0, 1, 2].map((idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.strengthSegment,
                            { backgroundColor: segmentColor(idx) },
                          ]}
                        />
                      ))}
                    </View>
                    <Text style={styles.strengthHint}>{t.passwordHint}</Text>
                  </View>
                </View>

                {/* Terms Checkbox */}
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedTerms }}
                  onPress={() => {
                    setAcceptedTerms((prev) => !prev);
                    if (errorMessage) setErrorMessage('');
                  }}
                  style={styles.termsRow}
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      acceptedTerms && styles.checkboxChecked,
                    ]}
                  >
                    {acceptedTerms ? (
                      <Text style={styles.checkmark}>✓</Text>
                    ) : null}
                  </View>
                  <Text style={styles.termsText}>
                    {t.termsPrefix}
                    <Text style={styles.termsLink}>{t.termsLink}</Text>
                    {t.termsMiddle}
                    <Text style={styles.termsLink}>{t.privacyLink}</Text>
                  </Text>
                </Pressable>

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

            {/* Bottom Section */}
            <View style={styles.footer}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setRole((prev) => (prev === 'WORKER' ? 'CLIENT' : 'WORKER'))
                }
                style={({ pressed }) => [
                  styles.rolePill,
                  pressed && styles.pressedScale,
                ]}
              >
                <Text style={styles.rolePillIcon}>🔧</Text>
                <Text style={styles.rolePillText}>
                  {role === 'WORKER' ? t.switchToClient : t.becomeWorker}
                </Text>
              </Pressable>

              <View style={styles.loginRow}>
                <Text style={styles.loginPrompt}>{t.hasAccount}</Text>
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
    paddingBottom: 24,
  },
  header: {
    marginBottom: 24,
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
    marginBottom: 4,
  },
  subtitle: {
    color: PALETTE.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    color: PALETTE.onSurface,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    marginBottom: 2,
  },
  inputShell: {
    height: 56,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  inputShellFocused: {
    borderColor: PALETTE.primaryContainer,
  },
  leadingGlyph: {
    fontSize: 16,
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 0,
  },
  prefixBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 12,
  },
  flagText: {
    fontSize: 16,
    lineHeight: 20,
  },
  prefixText: {
    color: PALETTE.onSurface,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  prefixDivider: {
    width: 1,
    height: 24,
    backgroundColor: PALETTE.surfaceVariant,
    marginRight: 12,
  },
  phoneInput: {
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
  strengthWrap: {
    marginTop: 8,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 4,
  },
  strengthSegment: {
    flex: 1,
    height: 6,
    borderRadius: 999,
  },
  strengthHint: {
    color: PALETTE.secondary,
    fontSize: 12,
    lineHeight: 18,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingTop: 4,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    marginTop: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    backgroundColor: PALETTE.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: PALETTE.primaryContainer,
    borderColor: PALETTE.primaryContainer,
  },
  checkmark: {
    color: PALETTE.background,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 14,
  },
  termsText: {
    flex: 1,
    color: PALETTE.secondary,
    fontSize: 12,
    lineHeight: 19,
  },
  termsLink: {
    color: PALETTE.primaryContainer,
    textDecorationLine: 'underline',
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
    backgroundColor: PALETTE.primary,
    transform: [{ scale: 0.98 }],
  },
  submitDisabled: {
    opacity: 0.65,
  },
  submitLabel: {
    color: PALETTE.background,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  footer: {
    marginTop: 32,
    paddingTop: 16,
    alignItems: 'center',
    gap: 16,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
  },
  rolePillIcon: {
    fontSize: 14,
  },
  rolePillText: {
    color: PALETTE.onSurface,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  loginPrompt: {
    color: PALETTE.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  loginLink: {
    color: PALETTE.primaryContainer,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
});