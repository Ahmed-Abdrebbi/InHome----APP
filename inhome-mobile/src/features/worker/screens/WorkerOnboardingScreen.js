// File: src/features/worker/screens/WorkerOnboardingScreen.js
import React, { useState } from "react";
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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Pattern, Rect, Circle, G } from "react-native-svg";
import { MaterialIcons } from "@expo/vector-icons";
import { tokens } from "../../../core/theme/tokens";
import { useAuthStore } from "../../auth/store/useAuthStore";
import { useSettingsStore } from "../../account/store/useSettingsStore";
import { ROUTES } from "../../../app/navigation/routes";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

function normalizeMoroccanPhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("212") && digits.length === 12) {
    return "0" + digits.slice(3);
  }
  if (digits.length === 9 && (digits.startsWith("6") || digits.startsWith("7") || digits.startsWith("5"))) {
    return "0" + digits;
  }
  return digits;
}

export const WorkerOnboardingScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { register, user, status, error } = useAuthStore();
  const { setActiveMode } = useSettingsStore();

  const [fullName, setFullName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [localError, setLocalError] = useState(null);

  const isLoading = status === "loading";

  const seg1Color =
    password.length >= 10 ? "#63F4E0" : password.length >= 8 ? "#FFB300" : "#FFB4AB";
  const seg2Color =
    password.length >= 10 ? "#63F4E0" : password.length >= 8 ? "#FFB300" : "#2C3352";
  const seg3Color = password.length >= 10 ? "#63F4E0" : "#2C3352";

  const handleContinue = async () => {
    setLocalError(null);
    const trimmedName = fullName.trim();
    const normalizedPhone = normalizeMoroccanPhone(phone);

    if (!trimmedName || trimmedName.length < 2) {
      setLocalError("Veuillez saisir votre nom complet.");
      return;
    }
    if (!normalizedPhone || normalizedPhone.length < 10) {
      setLocalError("Veuillez saisir un numéro de téléphone valide.");
      return;
    }
    if (!password || password.length < 8) {
      setLocalError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    try {
      await setActiveMode("worker");
      await register({
        name: trimmedName,
        phone: normalizedPhone,
        password,
        role: "worker",
      });
      Alert.alert(
        "Étape 1 sur 3 validée",
        "Votre compte professionnel est créé. Prêt pour l'étape 2 (métier et zone)."
      );
    } catch (e) {
      setLocalError(e?.message || "Erreur lors de la création du compte prestataire.");
    }
  };

  const handleGoToLogin = () => {
    navigation.navigate(ROUTES.AUTH_STACK, { screen: ROUTES.LOGIN });
  };

  const displayError = localError || error;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View pointerEvents="none" style={styles.zelligeLayer}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          <Defs>
            <Pattern id="zellige-worker-star" width="64" height="64" patternUnits="userSpaceOnUse">
              <G fill="none" stroke="#DDE1FF" strokeWidth="1">
                <Rect x="16" y="16" width="32" height="32" />
                <Rect x="16" y="16" width="32" height="32" transform="rotate(45 32 32)" />
                <Circle cx="32" cy="32" r="6" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zellige-worker-star)" />
        </Svg>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.scrollContainer,
            {
              paddingTop: Math.max(insets.top, 14) + 6,
              paddingBottom: Math.max(insets.bottom, 20) + 12,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <View style={styles.topBar}>
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityLabel="Retour"
                style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
              >
                <MaterialIcons name="arrow-back" size={20} color="#DDE1FF" />
              </Pressable>

              <Text style={styles.stepLabel}>Étape 1 sur 3</Text>
            </View>

            <View style={styles.progressRow}>
              <View style={[styles.progressSeg, { backgroundColor: "#FFB300" }]} />
              <View style={[styles.progressSeg, { backgroundColor: "#2C3352" }]} />
              <View style={[styles.progressSeg, { backgroundColor: "#2C3352" }]} />
            </View>

            <View style={styles.headerBlock}>
              <Text style={styles.headline}>Devenir prestataire</Text>
              <Text style={styles.subtitle}>Créez votre compte professionnel.</Text>
            </View>

            {displayError ? (
              <View style={styles.errorBox}>
                <MaterialIcons name="error-outline" size={18} color="#FFB4AB" />
                <Text style={styles.errorText}>{displayError}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Nom complet</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "name" && styles.inputBoxFocused,
                  ]}
                >
                  <MaterialIcons name="person" size={20} color="#D6C4AC" style={styles.iconLeft} />
                  <TextInput
                    style={styles.textInput}
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Ahmed Alaoui"
                    placeholderTextColor="rgba(214, 196, 172, 0.6)"
                    autoCapitalize="words"
                    editable={!isLoading}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Téléphone</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "phone" && styles.inputBoxFocused,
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
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="6 12 34 56 78"
                    placeholderTextColor="rgba(214, 196, 172, 0.6)"
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mot de passe</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "password" && styles.inputBoxFocused,
                  ]}
                >
                  <MaterialIcons name="lock" size={20} color="#D6C4AC" style={styles.iconLeft} />
                  <TextInput
                    style={styles.passwordInput}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Mot de passe"
                    placeholderTextColor="rgba(214, 196, 172, 0.6)"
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
                      name={showPassword ? "visibility-off" : "visibility"}
                      size={20}
                      color="#D6C4AC"
                    />
                  </Pressable>
                </View>

                <View style={styles.strengthBlock}>
                  <View style={styles.strengthBars}>
                    <View style={[styles.strengthBar, { backgroundColor: seg1Color }]} />
                    <View style={[styles.strengthBar, { backgroundColor: seg2Color }]} />
                    <View style={[styles.strengthBar, { backgroundColor: seg3Color }]} />
                  </View>
                  <Text style={styles.strengthHint}>8 caractères minimum</Text>
                </View>
              </View>

              <View style={styles.benefitsCard}>
                <View style={styles.benefitRow}>
                  <View style={styles.benefitBadge}>
                    <MaterialIcons name="location-on" size={18} color="#63F4E0" />
                  </View>
                  <Text style={styles.benefitText}>Recevez des demandes près de chez vous</Text>
                </View>

                <View style={styles.benefitRow}>
                  <View style={styles.benefitBadge}>
                    <MaterialIcons name="payments" size={18} color="#63F4E0" />
                  </View>
                  <Text style={styles.benefitText}>Fixez votre propre prix</Text>
                </View>

                <View style={styles.benefitRow}>
                  <View style={styles.benefitBadge}>
                    <MaterialIcons name="handshake" size={18} color="#63F4E0" />
                  </View>
                  <Text style={styles.benefitText}>Soyez payé directement par le client</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <Pressable
              onPress={handleContinue}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.continueBtn,
                pressed && styles.continueBtnPressed,
                isLoading && styles.continueBtnDisabled,
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color="#281900" />
              ) : (
                <Text style={styles.continueBtnText}>Continuer</Text>
              )}
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginPrompt}>Déjà un compte ? </Text>
              <Pressable onPress={handleGoToLogin} hitSlop={8}>
                <Text style={styles.loginLink}>Se connecter</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#09112F",
  },
  zelligeLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    gap: 24,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: "#161E3C",
    borderWidth: 1,
    borderColor: "#2C3352",
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnPressed: {
    backgroundColor: "#212847",
    transform: [{ scale: 0.95 }],
  },
  stepLabel: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
    color: "#D6C4AC",
  },
  progressRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 22,
  },
  progressSeg: {
    flex: 1,
    height: 6,
    borderRadius: 9999,
  },
  headerBlock: {
    marginBottom: 22,
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: "700",
    color: "#DDE1FF",
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400",
    color: "#D6C4AC",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#93000A",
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
    color: "#FFDAD6",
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
    fontWeight: "500",
    color: "#DDE1FF",
  },
  inputBox: {
    height: 56,
    backgroundColor: "#161E3C",
    borderWidth: 1,
    borderColor: "#2C3352",
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  inputBoxFocused: {
    borderColor: "#FFB300",
  },
  iconLeft: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: "#DDE1FF",
    paddingVertical: 0,
  },
  phonePrefix: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingRight: 10,
  },
  flagText: {
    fontSize: 18,
    lineHeight: 22,
  },
  prefixCode: {
    fontFamily: tokens.fonts.medium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "500",
    color: "#DDE1FF",
  },
  verticalDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#2C3352",
    marginRight: 10,
  },
  phoneInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: "#DDE1FF",
    paddingVertical: 0,
  },
  passwordInput: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 16,
    color: "#DDE1FF",
    paddingVertical: 0,
  },
  eyeBtn: {
    marginLeft: 8,
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  strengthBlock: {
    marginTop: 6,
    gap: 6,
  },
  strengthBars: {
    flexDirection: "row",
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 9999,
  },
  strengthHint: {
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: "#D6C4AC",
  },
  benefitsCard: {
    marginTop: 8,
    backgroundColor: "#161E3C",
    borderWidth: 1,
    borderColor: "#2C3352",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  benefitBadge: {
    width: 32,
    height: 32,
    borderRadius: 9999,
    backgroundColor: "rgba(99, 244, 224, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: "#DDE1FF",
  },
  bottomSection: {
    paddingTop: 12,
    gap: 14,
  },
  continueBtn: {
    width: "100%",
    height: 56,
    borderRadius: 9999,
    backgroundColor: "#FFB300",
    alignItems: "center",
    justifyContent: "center",
  },
  continueBtnPressed: {
    backgroundColor: "#FFBA38",
    transform: [{ scale: 0.98 }],
  },
  continueBtnDisabled: {
    opacity: 0.7,
  },
  continueBtnText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "700",
    color: "#281900",
  },
  loginRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loginPrompt: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: "#D6C4AC",
  },
  loginLink: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFB300",
  },
});
