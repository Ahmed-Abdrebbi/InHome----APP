// File: src/features/auth/screens/RegisterScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Pattern, Rect, Circle, G } from 'react-native-svg';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { useAuthStore } from '../store/useAuthStore';
import { useSettingsStore } from '../../account/store/useSettingsStore';
import { ROUTES } from '../../../app/navigation/routes';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function normalizeMoroccanPhone(raw) {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('212') && digits.length === 12) {
    return '0' + digits.slice(3);
  }
  if (digits.length === 9 && (digits.startsWith('6') || digits.startsWith('7') || digits.startsWith('5'))) {
    return '0' + digits;
  }
  return digits;
}

export default function RegisterScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { register, status, error } = useAuthStore();
  const { activeMode, setActiveMode } = useSettingsStore();

  const initialRole =
    route?.params?.role === 'worker' || activeMode === 'worker' ? 'worker' : 'client';

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [localError, setLocalError] = useState(null);

  const isLoading = status === 'loading';

  useEffect(() => {
    if (route?.params?.role === 'worker' || route?.params?.role === 'client') {
      setRole(route.params.role);
    }
  }, [route?.params?.role]);

  const getStrengthLevel = (val) => {
    if (!val || val.length < 8) return 1;
    if (!/[A-Z]/.test(val)) return 2;
    return 3;
  };

  const strengthLevel = getStrengthLevel(password);

  const seg1Color = strengthLevel >= 3 ? '#3FD7C4' : strengthLevel >= 2 ? '#FFB300' : '#FFB4AB';
  const seg2Color = strengthLevel >= 3 ? '#3FD7C4' : strengthLevel >= 2 ? '#FFB300' : '#212847';
  const seg3Color = strengthLevel >= 3 ? '#3FD7C4' : '#212847';

  const handleToggleProRole = async () => {
    const nextRole = role === 'worker' ? 'client' : 'worker';
    setRole(nextRole);
    await setActiveMode(nextRole);
  };

  const handleRegister = async () => {
    setLocalError(null);
    const trimmedName = fullName.trim();
    const normalizedPhone = normalizeMoroccanPhone(phone);

    if (!trimmedName || trimmedName.length < 2) {
      setLocalError('Veuillez saisir votre nom complet.');
      return;
    }
    if (!normalizedPhone || normalizedPhone.length < 10) {
      setLocalError('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    if (!password || password.length < 8) {
      setLocalError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (!acceptedTerms) {
      setLocalError("Veuillez accepter les Conditions d'utilisation et la Politique de confidentialité.");
      return;
    }

    try {
      await setActiveMode(role);
      await register({
        name: trimmedName,
        phone: normalizedPhone,
        password,
        role,
      });
    } catch (e) {
      setLocalError(e?.message || "Impossible de créer le compte. Réessayez.");
    }
  };

  const handleLegalInfo = (title) => {
    Alert.alert(title, 'Consultez nos conditions légales sur InHome.ma.');
  };

  const displayError = localError || error;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle 8-point zellige star pattern at 5% opacity */}
      <View pointerEvents="none" style={styles.zelligeLayer}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          <Defs>
            <Pattern
              id="zellige-star"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <G fill="none" stroke="#DDE1FF" strokeWidth="1">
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
          <Rect width="100%" height="100%" fill="url(#zellige-star)" />
        </Svg>
      </View>

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            {
              paddingTop: Math.max(insets.top, 16) + 8,
              paddingBottom: Math.max(insets.bottom, 16) + 12,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Section: Back Button, Header & Form */}
          <View>
            <View style={styles.backRow}>
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityLabel="Retour"
                style={({ pressed }) => [
                  styles.backBtn,
                  pressed && styles.backBtnPressed,
                ]}
              >
                <Feather name="arrow-left" size={20} color="#DDE1FF" />
              </Pressable>
            </View>

            <View style={styles.titleBlock}>
              <Text style={styles.headline}>Créer un compte</Text>
              <Text style={styles.subtitle}>
                {role === 'worker'
                  ? 'Rejoignez les prestataires près de chez vous.'
                  : 'Trouvez un prestataire en quelques minutes.'}
              </Text>
            </View>

            {displayError ? (
              <View style={styles.errorBox}>
                <MaterialIcons name="error-outline" size={18} color="#FFB4AB" />
                <Text style={styles.errorText}>{displayError}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              {/* Nom complet */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Nom complet</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === 'name' && styles.inputBoxFocused,
                  ]}
                >
                  <Feather name="user" size={20} color="#BDC2FF" style={styles.iconLeft} />
                  <TextInput
                    style={styles.textInput}
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Ahmed Alaoui"
                    placeholderTextColor="rgba(189, 194, 255, 0.5)"
                    autoCapitalize="words"
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Téléphone */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Téléphone</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === 'phone' && styles.inputBoxFocused,
                  ]}
                >
                  <View style={styles.phonePrefix}>
                    <Text style={styles.flagText}>🇲🇦</Text>
                    <Text style={styles.prefixCode}>+212</Text>
                  </View>
                  <View style={styles.verticalDivider} />
                  <TextInput
                    style={styles.phoneInput}
                    value={phone}
                    onChangeText={setPhone}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="6 12 34 56 78"
                    placeholderTextColor="rgba(189, 194, 255, 0.5)"
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Mot de passe */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mot de passe</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === 'password' && styles.inputBoxFocused,
                  ]}
                >
                  <Feather name="lock" size={20} color="#BDC2FF" style={styles.iconLeft} />
                  <TextInput
                    style={styles.passwordInput}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Mot de passe"
                    placeholderTextColor="rgba(189, 194, 255, 0.5)"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={8}
                    accessibilityLabel="Afficher le mot de passe"
                    style={styles.eyeBtn}
                  >
                    <Feather
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color="#BDC2FF"
                    />
                  </Pressable>
                </View>

                {/* 3-segment password strength bar */}
                <View style={styles.strengthBlock}>
                  <View style={styles.strengthBars}>
                    <View style={[styles.strengthBar, { backgroundColor: seg1Color }]} />
                    <View style={[styles.strengthBar, { backgroundColor: seg2Color }]} />
                    <View style={[styles.strengthBar, { backgroundColor: seg3Color }]} />
                  </View>
                  <Text style={styles.strengthHint}>8 caractères minimum</Text>
                </View>
              </View>

              {/* Terms Checkbox */}
              <View style={styles.termsRow}>
                <Pressable
                  onPress={() => setAcceptedTerms((prev) => !prev)}
                  style={[
                    styles.checkboxBox,
                    acceptedTerms && styles.checkboxBoxChecked,
                  ]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedTerms }}
                >
                  {acceptedTerms ? (
                    <Feather name="check" size={14} color="#09112F" />
                  ) : null}
                </Pressable>

                <Text style={styles.termsText}>
                  J'accepte les{' '}
                  <Text
                    onPress={() => handleLegalInfo("Conditions d'utilisation")}
                    style={styles.termsLink}
                  >
                    Conditions d'utilisation
                  </Text>{' '}
                  et la{' '}
                  <Text
                    onPress={() => handleLegalInfo('Politique de confidentialité')}
                    style={styles.termsLink}
                  >
                    Politique de confidentialité
                  </Text>
                </Text>
              </View>

              {/* Submit CTA */}
              <View style={styles.submitWrapper}>
                <Pressable
                  onPress={handleRegister}
                  disabled={isLoading}
                  style={({ pressed }) => [
                    styles.submitBtn,
                    pressed && styles.submitBtnPressed,
                    isLoading && styles.submitBtnDisabled,
                  ]}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#09112F" />
                  ) : (
                    <Text style={styles.submitBtnText}>Créer mon compte</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>

          {/* Bottom Section */}
          <View style={styles.bottomSection}>
            <Pressable
              onPress={handleToggleProRole}
              style={({ pressed }) => [
                styles.proPill,
                role === 'worker' && styles.proPillActive,
                pressed && styles.backBtnPressed,
              ]}
            >
              <Feather name="tool" size={15} color="#FFB300" />
              <Text style={styles.proPillText}>
                {role === 'worker'
                  ? 'Mode prestataire actif — Passer en client'
                  : 'Vous êtes un professionnel ? Devenir prestataire'}
              </Text>
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginPrompt}>Déjà un compte ? </Text>
              <Pressable
                onPress={() => navigation.navigate(ROUTES.LOGIN)}
                hitSlop={8}
              >
                <Text style={styles.loginLink}>Se connecter</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09112F',
  },
  flex1: {
    flex: 1,
  },
  zelligeLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  backRow: {
    marginBottom: 24,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: '#212847',
    transform: [{ scale: 0.95 }],
  },
  titleBlock: {
    marginBottom: 32,
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: '#DDE1FF',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: '#BDC2FF',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#93000A',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: '#FFDAD6',
  },
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#DDE1FF',
  },
  inputBox: {
    height: 56,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  inputBoxFocused: {
    borderColor: '#FFB300',
  },
  iconLeft: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: '#DDE1FF',
    paddingVertical: 0,
  },
  phonePrefix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 10,
  },
  flagText: {
    fontSize: 16,
    lineHeight: 20,
  },
  prefixCode: {
    fontFamily: tokens.fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: '#DDE1FF',
  },
  verticalDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#2C3352',
    marginRight: 12,
  },
  phoneInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: '#DDE1FF',
    paddingVertical: 0,
  },
  passwordInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: '#DDE1FF',
    paddingVertical: 0,
  },
  eyeBtn: {
    marginLeft: 8,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strengthBlock: {
    marginTop: 8,
    gap: 6,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 6,
    borderRadius: 9999,
  },
  strengthHint: {
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#BDC2FF',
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
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#2C3352',
    backgroundColor: '#09112F',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxBoxChecked: {
    backgroundColor: '#FFB300',
    borderColor: '#FFB300',
  },
  termsText: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#BDC2FF',
  },
  termsLink: {
    color: '#FFB300',
    textDecorationLine: 'underline',
  },
  submitWrapper: {
    paddingTop: 8,
  },
  submitBtn: {
    width: '100%',
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnPressed: {
    backgroundColor: '#FFD79B',
    transform: [{ scale: 0.98 }],
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: '#09112F',
  },
  bottomSection: {
    marginTop: 32,
    paddingTop: 16,
    alignItems: 'center',
    gap: 16,
  },
  proPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
  },
  proPillActive: {
    borderColor: '#FFB300',
  },
  proPillText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: '#DDE1FF',
  },
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginPrompt: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#BDC2FF',
  },
  loginLink: {
    fontFamily: tokens.fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: '#FFB300',
  },
});
