// File: src/features/auth/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Pressable,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Pattern, Line, G, Rect } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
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

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { login, status, error } = useAuthStore();
  const { setActiveMode, setHasSeenOnboarding } = useSettingsStore();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [logoError, setLogoError] = useState(false);

  const isLoading = status === 'loading';

  const handleBack = async () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      await setHasSeenOnboarding(false);
    }
  };

  const handleLogin = async () => {
    setLocalError(null);
    const normalizedPhone = normalizeMoroccanPhone(phone);

    if (!normalizedPhone || normalizedPhone.length < 10) {
      setLocalError('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    if (!password || password.length < 4) {
      setLocalError('Veuillez saisir votre mot de passe.');
      return;
    }

    try {
      const res = await login({ phone: normalizedPhone, password });
      if (res?.user?.role) {
        await setActiveMode(res.user.role === 'worker' ? 'worker' : 'client');
      }
    } catch (e) {
      setLocalError(e?.message || 'Numéro de téléphone ou mot de passe incorrect.');
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Mot de passe oublié',
      'Contactez le support InHome.ma ou réinitialisez votre code via SMS.'
    );
  };

  const displayError = localError || error;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle Zellige Geometric Grid & Diagonal Pattern */}
      <View pointerEvents="none" style={styles.zelligeLayer}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          <Defs>
            <Pattern
              id="zellige-login-grid"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <G>
                <Line
                  x1="0"
                  y1="0"
                  x2="28"
                  y2="28"
                  stroke="rgba(255, 179, 0, 0.035)"
                  strokeWidth="1"
                />
                <Line
                  x1="28"
                  y1="0"
                  x2="0"
                  y2="28"
                  stroke="rgba(255, 179, 0, 0.035)"
                  strokeWidth="1"
                />
                <Line
                  x1="0"
                  y1="0"
                  x2="28"
                  y2="0"
                  stroke="rgba(221, 225, 255, 0.025)"
                  strokeWidth="1"
                />
                <Line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="28"
                  stroke="rgba(221, 225, 255, 0.025)"
                  strokeWidth="1"
                />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zellige-login-grid)" />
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
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header with Circular Back Button */}
          <View style={styles.header}>
            <Pressable
              onPress={handleBack}
              accessibilityLabel="Retour"
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.pressedScale95,
              ]}
            >
              <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
            </Pressable>
          </View>

          {/* Main Centered Auth Content */}
          <View style={styles.mainContent}>
            {/* Brand Logo + Headline + Subtitle */}
            <View style={styles.heroBlock}>
              {!logoError ? (
                <Image
                  source={require('../../../../assets/icon.png')}
                  style={styles.logo}
                  resizeMode="contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <View style={styles.logoFallback}>
                  <MaterialIcons name="home-repair-service" size={26} color="#FFB300" />
                  <Text style={styles.logoFallbackText}>InHome.ma</Text>
                </View>
              )}

              <Text style={styles.headline}>Content de vous revoir</Text>
              <Text style={styles.subtitle}>Connectez-vous pour continuer.</Text>
            </View>

            {/* Error Banner if any */}
            {displayError ? (
              <View style={styles.errorBox}>
                <MaterialIcons name="error-outline" size={18} color="#FFB4AB" />
                <Text style={styles.errorText}>{displayError}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View style={styles.form}>
              {/* Téléphone Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Téléphone</Text>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === 'phone' && styles.inputContainerFocused,
                  ]}
                >
                  <View style={styles.prefixBox}>
                    <Text style={styles.flagEmoji}>🇲🇦</Text>
                    <Text style={styles.prefixText}>+212</Text>
                  </View>
                  <TextInput
                    style={styles.phoneInput}
                    value={phone}
                    onChangeText={setPhone}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="6 12 34 56 78"
                    placeholderTextColor="#9E8E78"
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Mot de passe Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mot de passe</Text>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === 'password' && styles.inputContainerFocused,
                  ]}
                >
                  <MaterialIcons
                    name="lock-outline"
                    size={20}
                    color="#9E8E78"
                    style={styles.leftIcon}
                  />
                  <TextInput
                    style={styles.passwordInput}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Mot de passe"
                    placeholderTextColor="#9E8E78"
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
                    <MaterialIcons
                      name={showPassword ? 'visibility-off' : 'visibility'}
                      size={20}
                      color="#9E8E78"
                    />
                  </Pressable>
                </View>
              </View>

              {/* Mot de passe oublié ? */}
              <View style={styles.forgotRow}>
                <Pressable onPress={handleForgotPassword} hitSlop={8}>
                  <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
                </Pressable>
              </View>

              {/* Primary CTA: Se connecter */}
              <Pressable
                onPress={handleLogin}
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
                  <Text style={styles.submitBtnText}>Se connecter</Text>
                )}
              </Pressable>
            </View>
          </View>

          {/* Footer: Créer un compte + Shield Badge */}
          <View style={styles.footer}>
            <View style={styles.signupRow}>
              <Text style={styles.signupPrompt}>Pas encore de compte ?</Text>
              <Pressable
                onPress={() => navigation.navigate(ROUTES.REGISTER)}
                hitSlop={8}
              >
                <Text style={styles.signupLink}>Créer un compte</Text>
              </Pressable>
            </View>

            <View style={styles.securityRow}>
              <MaterialIcons name="shield" size={14} color="#9E8E78" />
              <Text style={styles.securityText}>Vos données sont protégées</Text>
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
    opacity: 0.85,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
cat << 'EOF' > src/features/auth/screens/LoginScreen.js
// File: src/features/auth/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Pressable,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Pattern, Line, G, Rect } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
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

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { login, status, error } = useAuthStore();
  const { setActiveMode, setHasSeenOnboarding } = useSettingsStore();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [logoError, setLogoError] = useState(false);

  const isLoading = status === 'loading';

  const handleBack = async () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      await setHasSeenOnboarding(false);
    }
  };

  const handleLogin = async () => {
    setLocalError(null);
    const normalizedPhone = normalizeMoroccanPhone(phone);

    if (!normalizedPhone || normalizedPhone.length < 10) {
      setLocalError('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    if (!password || password.length < 4) {
      setLocalError('Veuillez saisir votre mot de passe.');
      return;
    }

    try {
      const res = await login({ phone: normalizedPhone, password });
      if (res?.user?.role) {
        await setActiveMode(res.user.role === 'worker' ? 'worker' : 'client');
      }
    } catch (e) {
      setLocalError(e?.message || 'Numéro de téléphone ou mot de passe incorrect.');
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Mot de passe oublié',
      'Contactez le support InHome.ma ou réinitialisez votre code via SMS.'
    );
  };

  const displayError = localError || error;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle Zellige Geometric Grid & Diagonal Pattern */}
      <View pointerEvents="none" style={styles.zelligeLayer}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          <Defs>
            <Pattern
              id="zellige-login-grid"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <G>
                <Line
                  x1="0"
                  y1="0"
                  x2="28"
                  y2="28"
                  stroke="rgba(255, 179, 0, 0.035)"
                  strokeWidth="1"
                />
                <Line
                  x1="28"
                  y1="0"
                  x2="0"
                  y2="28"
                  stroke="rgba(255, 179, 0, 0.035)"
                  strokeWidth="1"
                />
                <Line
                  x1="0"
                  y1="0"
                  x2="28"
                  y2="0"
                  stroke="rgba(221, 225, 255, 0.025)"
                  strokeWidth="1"
                />
                <Line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="28"
                  stroke="rgba(221, 225, 255, 0.025)"
                  strokeWidth="1"
                />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zellige-login-grid)" />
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
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header with Circular Back Button */}
          <View style={styles.header}>
            <Pressable
              onPress={handleBack}
              accessibilityLabel="Retour"
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.pressedScale95,
              ]}
            >
              <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
            </Pressable>
          </View>

          {/* Main Centered Auth Content */}
          <View style={styles.mainContent}>
            {/* Brand Logo + Headline + Subtitle */}
            <View style={styles.heroBlock}>
              {!logoError ? (
                <Image
                  source={require('../../../../assets/icon.png')}
                  style={styles.logo}
                  resizeMode="contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <View style={styles.logoFallback}>
                  <MaterialIcons name="home-repair-service" size={26} color="#FFB300" />
                  <Text style={styles.logoFallbackText}>InHome.ma</Text>
                </View>
              )}

              <Text style={styles.headline}>Content de vous revoir</Text>
              <Text style={styles.subtitle}>Connectez-vous pour continuer.</Text>
            </View>

            {/* Error Banner if any */}
            {displayError ? (
              <View style={styles.errorBox}>
                <MaterialIcons name="error-outline" size={18} color="#FFB4AB" />
                <Text style={styles.errorText}>{displayError}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View style={styles.form}>
              {/* Téléphone Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Téléphone</Text>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === 'phone' && styles.inputContainerFocused,
                  ]}
                >
                  <View style={styles.prefixBox}>
                    <Text style={styles.flagEmoji}>🇲🇦</Text>
                    <Text style={styles.prefixText}>+212</Text>
                  </View>
                  <TextInput
                    style={styles.phoneInput}
                    value={phone}
                    onChangeText={setPhone}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="6 12 34 56 78"
                    placeholderTextColor="#9E8E78"
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Mot de passe Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mot de passe</Text>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === 'password' && styles.inputContainerFocused,
                  ]}
                >
                  <MaterialIcons
                    name="lock-outline"
                    size={20}
                    color="#9E8E78"
                    style={styles.leftIcon}
                  />
                  <TextInput
                    style={styles.passwordInput}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Mot de passe"
                    placeholderTextColor="#9E8E78"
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
                    <MaterialIcons
                      name={showPassword ? 'visibility-off' : 'visibility'}
                      size={20}
                      color="#9E8E78"
                    />
                  </Pressable>
                </View>
              </View>

              {/* Mot de passe oublié ? */}
              <View style={styles.forgotRow}>
                <Pressable onPress={handleForgotPassword} hitSlop={8}>
                  <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
                </Pressable>
              </View>

              {/* Primary CTA: Se connecter */}
              <Pressable
                onPress={handleLogin}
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
                  <Text style={styles.submitBtnText}>Se connecter</Text>
                )}
              </Pressable>
            </View>
          </View>

          {/* Footer: Créer un compte + Shield Badge */}
          <View style={styles.footer}>
            <View style={styles.signupRow}>
              <Text style={styles.signupPrompt}>Pas encore de compte ?</Text>
              <Pressable
                onPress={() => navigation.navigate(ROUTES.REGISTER)}
                hitSlop={8}
              >
                <Text style={styles.signupLink}>Créer un compte</Text>
              </Pressable>
            </View>

            <View style={styles.securityRow}>
              <MaterialIcons name="shield" size={14} color="#9E8E78" />
              <Text style={styles.securityText}>Vos données sont protégées</Text>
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
    opacity: 0.85,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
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
  pressedScale95: {
    transform: [{ scale: 0.95 }],
    backgroundColor: '#212847',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  heroBlock: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 14,
    marginBottom: 24,
  },
  logoFallback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#161E3C',
    marginBottom: 24,
  },
  logoFallbackText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 18,
    fontWeight: '700',
    color: '#DDE1FF',
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: '#DDE1FF',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: '#D6C4AC',
    textAlign: 'center',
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
    gap: 8,
  },
  label: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#DDE1FF',
  },
  inputContainer: {
    height: 56,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  inputContainerFocused: {
    borderColor: '#FFB300',
  },
  prefixBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: '#2C3352',
  },
  flagEmoji: {
    fontSize: 16,
    lineHeight: 20,
  },
  prefixText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#DDE1FF',
  },
  phoneInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: '#DDE1FF',
    paddingLeft: 10,
    paddingVertical: 0,
  },
  leftIcon: {
    marginRight: 10,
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
  forgotRow: {
    alignItems: 'flex-end',
    marginTop: -4,
  },
  forgotText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#FFB300',
  },
  submitBtn: {
    marginTop: 8,
    width: '100%',
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#09112F',
  },
  footer: {
    alignItems: 'center',
    gap: 14,
    paddingBottom: 8,
  },
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  signupPrompt: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#D6C4AC',
  },
  signupLink: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#FFB300',
    marginLeft: 4,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  securityText: {
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#9E8E78',
  },
});
