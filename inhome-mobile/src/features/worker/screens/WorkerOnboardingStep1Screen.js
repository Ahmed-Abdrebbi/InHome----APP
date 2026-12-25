import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import Svg, { Circle, Defs, Pattern, Rect, G } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';

const PALETTE = {
  background: '#09112f',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceVariant: '#2c3352',
  onBackground: '#dde1ff',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  primaryContainer: '#ffb300',
  primaryFixedDim: '#ffba38',
  onPrimaryFixed: '#281900',
  tertiary: '#63f4e0',
  error: '#ffb4ab',
};

const COPY = {
  fr: {
    step: 'Étape 1 sur 3',
    title: 'Devenir prestataire',
    subtitle: 'Créez votre compte professionnel.',
    nameLabel: 'Nom complet',
    namePlaceholder: 'Ahmed Alaoui',
    phoneLabel: 'Téléphone',
    phonePlaceholder: '6 12 34 56 78',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: 'Mot de passe',
    passwordHint: '8 caractères minimum',
    benefit1: 'Recevez des demandes près de chez vous',
    benefit2: 'Fixez votre propre prix',
    benefit3: 'Soyez payé directement par le client',
    cta: 'Continuer',
    hasAccount: 'Déjà un compte ?',
    login: 'Se connecter',
    errTitle: 'Champs requis',
    errMsg: 'Veuillez renseigner votre nom complet, téléphone (9 chiffres) et mot de passe (8+ caractères).',
  },
  ar: {
    step: 'الخطوة 1 من 3',
    title: 'كن حرفياً محترفاً',
    subtitle: 'أنشئ حسابك المهني.',
    nameLabel: 'الاسم الكامل',
    namePlaceholder: 'أحمد العلوي',
    phoneLabel: 'الهاتف',
    phonePlaceholder: '6 12 34 56 78',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: 'كلمة المرور',
    passwordHint: '8 أحرف على الأقل',
    benefit1: 'استقبل طلبات بالقرب منك',
    benefit2: 'حدد سعرك بنفسك',
    benefit3: 'تلقَّ مستحقاتك مباشرة من الزبون',
    cta: 'متابعة',
    hasAccount: 'لديك حساب بالفعل؟',
    login: 'تسجيل الدخول',
    errTitle: 'حقول مطلوبة',
    errMsg: 'المرجو إدخال الاسم الكامل ورقم الهاتف (9 أرقام) وكلمة المرور (8 أحرف على الأقل).',
  },
};

export default function WorkerOnboardingStep1Screen({ navigation, route }) {
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [fullName, setFullName] = useState(route?.params?.draft?.fullName || '');
  const [phone, setPhone] = useState(route?.params?.draft?.phone || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const strengthLevel = useMemo(() => {
    if (password.length >= 10) return 3;
    if (password.length >= 8) return 2;
    return 1;
  }, [password]);

  const segColor = (index) => {
    if (strengthLevel === 3) return PALETTE.tertiary;
    if (strengthLevel === 2) return index <= 2 ? PALETTE.primaryContainer : PALETTE.surfaceVariant;
    return index === 1 ? PALETTE.error : PALETTE.surfaceVariant;
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handleContinue = () => {
    const digits = phone.replace(/\D/g, '');
    if (fullName.trim().length < 2 || digits.length < 9 || password.length < 8) {
      Alert.alert(t.errTitle, t.errMsg, [{ text: 'OK' }]);
      return;
    }

    const payload = {
      fullName: fullName.trim(),
      phone: `+212 ${phone.trim()}`,
      lang: locale,
    };

    navigation?.navigate?.(ROUTES.WORKER_ONBOARDING_STEP2 || ROUTES.MAP_HOME, {
      ...payload,
      draft: payload,
    });
  };

  const handleLogin = () => {
    navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale, authMode: 'login' });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle 8-point Zellige star pattern */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern
              id="zelligeStar"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <G fill="none" stroke="rgba(221, 225, 255, 0.05)" strokeWidth="1">
                <Rect x="16" y="16" width="32" height="32" />
                <Rect
                  x="16"
                  y="16"
                  width="32"
                  height="32"
                  transform="rotate(45 32 32)"
                />
                <Circle cx="32" cy="32" r="6" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zelligeStar)" />
        </Svg>
      </View>

      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Top Bar */}
            <View style={styles.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retour"
                onPress={handleBack}
                style={({ pressed }) => [styles.backBtn, pressed && styles.pressedScale]}
              >
                <Text style={styles.backIcon}>←</Text>
              </Pressable>
              <Text style={styles.stepLabel}>{t.step}</Text>
            </View>

            {/* 3-Segment Progress Bar */}
            <View style={styles.progressRow}>
              <View style={[styles.progressSeg, styles.progressActive]} />
              <View style={styles.progressSeg} />
              <View style={styles.progressSeg} />
            </View>

            {/* Headline */}
            <View style={styles.headerBlock}>
              <Text style={styles.title}>{t.title}</Text>
              <Text style={styles.subtitle}>{t.subtitle}</Text>
            </View>

            {/* Form */}
            <View style={styles.formStack}>
              {/* Nom complet */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{t.nameLabel}</Text>
                <View style={styles.inputBox}>
                  <Text style={styles.leadingIcon}>👤</Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder={t.namePlaceholder}
                    placeholderTextColor="rgba(214, 196, 172, 0.55)"
                    autoCapitalize="words"
                    style={styles.input}
                  />
                </View>
              </View>

              {/* Téléphone */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{t.phoneLabel}</Text>
                <View style={styles.inputBox}>
                  <View style={styles.prefixWrap}>
                    <Text style={styles.flag}>🇲🇦</Text>
                    <Text style={styles.prefixText}>+212</Text>
                  </View>
                  <View style={styles.vDivider} />
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    placeholder={t.phonePlaceholder}
                    placeholderTextColor="rgba(214, 196, 172, 0.55)"
                    keyboardType="phone-pad"
                    style={styles.input}
                  />
                </View>
              </View>

              {/* Mot de passe */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{t.passwordLabel}</Text>
                <View style={styles.inputBox}>
                  <Text style={styles.leadingIcon}>🔒</Text>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder={t.passwordPlaceholder}
                    placeholderTextColor="rgba(214, 196, 172, 0.55)"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    style={styles.input}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Afficher le mot de passe"
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={styles.eyeBtn}
                  >
                    <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁'}</Text>
                  </Pressable>
                </View>

                {/* Strength Bar + Hint */}
                <View style={styles.strengthWrap}>
                  <View style={styles.strengthRow}>
                    <View style={[styles.strengthSeg, { backgroundColor: segColor(1) }]} />
                    <View style={[styles.strengthSeg, { backgroundColor: segColor(2) }]} />
                    <View style={[styles.strengthSeg, { backgroundColor: segColor(3) }]} />
                  </View>
                  <Text style={styles.hintText}>{t.passwordHint}</Text>
                </View>
              </View>

              {/* Compact Benefits Card */}
              <View style={styles.benefitsCard}>
                <View style={styles.benefitRow}>
                  <View style={styles.benefitIconBox}>
                    <Text style={styles.benefitIcon}>📍</Text>
                  </View>
                  <Text style={styles.benefitText}>{t.benefit1}</Text>
                </View>
                <View style={styles.benefitRow}>
                  <View style={styles.benefitIconBox}>
                    <Text style={styles.benefitIcon}>💵</Text>
                  </View>
                  <Text style={styles.benefitText}>{t.benefit2}</Text>
                </View>
                <View style={styles.benefitRow}>
                  <View style={styles.benefitIconBox}>
                    <Text style={styles.benefitIcon}>🤝</Text>
                  </View>
                  <Text style={styles.benefitText}>{t.benefit3}</Text>
                </View>
              </View>
            </View>

            {/* Bottom CTA & Login Link */}
            <View style={styles.footerBlock}>
              <Pressable
                accessibilityRole="button"
                onPress={handleContinue}
                style={({ pressed }) => [styles.primaryCta, pressed && styles.pressedScale]}
              >
                <Text style={styles.primaryCtaText}>{t.cta}</Text>
              </Pressable>

              <View style={styles.loginRow}>
                <Text style={styles.loginHint}>{t.hasAccount}</Text>
                <Pressable onPress={handleLogin}>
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
  root: { flex: 1, backgroundColor: PALETTE.background },
  safe: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 8 : 0,
  },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: PALETTE.onSurface, fontSize: 20, fontWeight: '600' },
  stepLabel: { color: PALETTE.onSurfaceVariant, fontSize: 13, fontWeight: '500' },
  progressRow: { flexDirection: 'row', gap: 8, marginBottom: 22 },
  progressSeg: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
  },
  progressActive: { backgroundColor: PALETTE.primaryContainer },
  headerBlock: { marginBottom: 22 },
  title: { color: PALETTE.onSurface, fontSize: 26, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { color: PALETTE.onSurfaceVariant, fontSize: 15, marginTop: 4 },
  formStack: { gap: 16 },
  fieldGroup: { gap: 8 },
  label: { color: PALETTE.onSurface, fontSize: 13, fontWeight: '500' },
  inputBox: {
    height: 56,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leadingIcon: { fontSize: 17 },
  input: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 15,
    paddingVertical: 0,
  },
  prefixWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  flag: { fontSize: 18 },
  prefixText: { color: PALETTE.onSurface, fontSize: 15, fontWeight: '600' },
  vDivider: { width: 1, height: 24, backgroundColor: PALETTE.surfaceVariant },
  eyeBtn: { padding: 4 },
  eyeIcon: { fontSize: 18 },
  strengthWrap: { gap: 6, marginTop: 2 },
  strengthRow: { flexDirection: 'row', gap: 6 },
  strengthSeg: { flex: 1, height: 4, borderRadius: 999 },
  hintText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  benefitsCard: {
    marginTop: 8,
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    padding: 16,
    gap: 12,
  },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  benefitIconBox: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitIcon: { fontSize: 15 },
  benefitText: { color: PALETTE.onSurface, fontSize: 14, flex: 1 },
  footerBlock: { paddingTop: 24, gap: 14 },
  primaryCta: {
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  primaryCtaText: { color: PALETTE.onPrimaryFixed, fontSize: 16, fontWeight: '700' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  loginHint: { color: PALETTE.onSurfaceVariant, fontSize: 14 },
  loginLink: { color: PALETTE.primaryContainer, fontSize: 14, fontWeight: '600' },
  pressedScale: { transform: [{ scale: 0.97 }] },
});