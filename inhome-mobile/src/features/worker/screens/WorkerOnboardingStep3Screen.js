import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, G, Pattern, Rect } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';

const PALETTE = {
  background: '#09112f',
  onBackground: '#dde1ff',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  onPrimary: '#432c00',
  primaryContainer: '#ffb300',
  tertiary: '#63f4e0',
  onTertiary: '#003731',
};

const DEFAULT_CIN_VERSO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDmarz2b3ccr6ZTO9KL7Qi8XRjMoHNCpQjp1oOw9ac8TeSDX8g6rsUhONwKJKVu6M-zMlijGR6n8t8mFbyTMEJ9gLt626Qq3vD5i_QBrXiaV1f-x_Ad0JucDzPpxE10luAQFk7F0txkrjtwrXIARwKRYhiaYyEmH0JcD3mkx8Us4WWla9V4JVhTS0ZhbQH1G7n5K0GgaISRYkxCg7nuEddTdFtEloxnr679s8obUCiC';

const COPY = {
  fr: {
    step: 'Étape 3 sur 3',
    title: "Vérification d'identité",
    subtitle: 'Pour la sécurité des clients, chaque prestataire est vérifié.',
    cinFrontTitle: 'CIN — recto',
    cinFrontSub: 'Prendre une photo ou choisir un fichier',
    cinBackTitle: 'CIN — verso',
    addedBadge: 'Document ajouté',
    replaceBtn: 'Remplacer',
    selfieTitle: 'Photo de profil',
    selfieSub: 'Prendre un selfie ou importer une photo',
    securityNote:
      'Vos documents sont chiffrés et utilisés uniquement pour la vérification.',
    certifyLabel: 'Je certifie que les informations fournies sont exactes.',
    submitCta: 'Envoyer ma demande',
    laterCta: 'Je le ferai plus tard',
    submittedTitle: 'Demande envoyée',
    submittedMsg:
      'Votre dossier prestataire InHome est en cours de vérification. Vous recevrez une notification sous 24h.',
    pickerMissingMsg:
      'Installez expo-image-picker pour ouvrir la caméra/galerie. Aperçu local simulé activé.',
  },
  ar: {
    step: 'الخطوة 3 من 3',
    title: 'التحقق من الهوية',
    subtitle: 'لسلامة الزبناء، يتم التحقق من كل حرفي.',
    cinFrontTitle: 'البطاقة الوطنية — الوجه',
    cinFrontSub: 'التقط صورة أو اختر ملفاً',
    cinBackTitle: 'البطاقة الوطنية — الظهر',
    addedBadge: 'تمت إضافة الوثيقة',
    replaceBtn: 'تغيير',
    selfieTitle: 'صورة الملف الشخصي',
    selfieSub: 'التقط سيلفي أو استورد صورة',
    securityNote: 'وثائقك مشفرة وتُستخدم فقط لأغراض التحقق.',
    certifyLabel: 'أقر بأن المعلومات المقدمة صحيحة.',
    submitCta: 'إرسال الطلب',
    laterCta: 'سأقوم بذلك لاحقاً',
    submittedTitle: 'تم إرسال الطلب',
    submittedMsg:
      'ملفك كحرفي في InHome قيد المراجعة. ستصلك إشعارات خلال 24 ساعة.',
    pickerMissingMsg:
      'ثبّت expo-image-picker لفتح الكاميرا أو المعرض. تم تفعيل معاينة محلية.',
  },
};

export default function WorkerOnboardingStep3Screen({ navigation, route }) {
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [cinFrontUri, setCinFrontUri] = useState(null);
  const [cinBackUri, setCinBackUri] = useState(DEFAULT_CIN_VERSO);
  const [selfieUri, setSelfieUri] = useState(null);
  const [certified, setCertified] = useState(false);

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.WORKER_ONBOARDING_STEP2 || ROUTES.MAP_HOME, {
        ...route?.params,
        lang: locale,
      });
    }
  };

  const handlePickDocument = async (target) => {
    try {
      // Optional dynamic import so the screen compiles even before expo-image-picker is installed
      const ImagePicker = require('expo-image-picker');
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm?.granted) {
        Alert.alert(t.step, t.pickerMissingMsg);
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!res?.canceled && res?.assets?.[0]?.uri) {
        const uri = res.assets[0].uri;
        if (target === 'front') setCinFrontUri(uri);
        if (target === 'back') setCinBackUri(uri);
        if (target === 'selfie') setSelfieUri(uri);
      }
    } catch {
      const fallbackUri = DEFAULT_CIN_VERSO;
      if (target === 'front') setCinFrontUri(fallbackUri);
      if (target === 'back') setCinBackUri(fallbackUri);
      if (target === 'selfie') setSelfieUri(fallbackUri);
      Alert.alert(t.step, t.pickerMissingMsg);
    }
  };

  const handleSubmit = () => {
    if (!certified) return;
    Alert.alert(t.submittedTitle, t.submittedMsg, [
      {
        text: 'OK',
        onPress: () =>
          navigation?.navigate?.(ROUTES.MAP_HOME, {
            ...route?.params?.draft,
            workerOnboardingCompleted: true,
            lang: locale,
          }),
      },
    ]);
  };

  const handleLater = () => {
    navigation?.navigate?.(ROUTES.MAP_HOME, {
      ...route?.params?.draft,
      workerOnboardingSkippedKyc: true,
      lang: locale,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle 8-point Moroccan Zellige Star Watermark */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern id="zelligeStep3" width="72" height="72" patternUnits="userSpaceOnUse">
              <G fill="none" stroke="rgba(221, 225, 255, 0.05)" strokeWidth="1">
                <Rect x="18" y="18" width="36" height="36" />
                <Rect x="18" y="18" width="36" height="36" transform="rotate(45 36 36)" />
                <Circle cx="36" cy="36" r="6" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zelligeStep3)" />
        </Svg>
      </View>

      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Top App Bar */}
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
            <View style={[styles.progressSeg, styles.progressActive]} />
            <View style={[styles.progressSeg, styles.progressActive]} />
          </View>

          {/* Headline */}
          <View style={styles.headerBlock}>
            <Text style={styles.title}>{t.title}</Text>
            <Text style={styles.subtitle}>{t.subtitle}</Text>
          </View>

          {/* Upload Cards */}
          <View style={styles.cardsStack}>
            {/* Card 1: CIN — recto */}
            <Pressable
              onPress={() => handlePickDocument('front')}
              style={({ pressed }) => [
                styles.uploadCard,
                cinFrontUri && styles.uploadCardDone,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.cameraSquare}>
                <Text style={styles.cameraGlyph}>📷</Text>
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardTitle}>{t.cinFrontTitle}</Text>
                <Text style={[styles.cardSub, cinFrontUri && styles.addedText]}>
                  {cinFrontUri ? `✓ ${t.addedBadge}` : t.cinFrontSub}
                </Text>
              </View>
            </Pressable>

            {/* Card 2: CIN — verso (Uploaded state by default) */}
            <View style={[styles.uploadCard, cinBackUri && styles.uploadCardDone]}>
              <View style={styles.backLeft}>
                <View style={styles.thumbBox}>
                  <Image source={{ uri: cinBackUri }} style={styles.thumbImg} />
                </View>
                <View style={styles.cardTextCol}>
                  <Text style={styles.cardTitle}>{t.cinBackTitle}</Text>
                  <View style={styles.addedRow}>
                    <View style={styles.addedDot}>
                      <Text style={styles.addedDotGlyph}>✓</Text>
                    </View>
                    <Text style={styles.addedText}>{t.addedBadge}</Text>
                  </View>
                </View>
              </View>
              <Pressable onPress={() => handlePickDocument('back')} style={styles.replaceBtn}>
                <Text style={styles.replaceText}>{t.replaceBtn}</Text>
              </Pressable>
            </View>

            {/* Card 3: Photo de profil */}
            <Pressable
              onPress={() => handlePickDocument('selfie')}
              style={({ pressed }) => [
                styles.uploadCard,
                selfieUri && styles.uploadCardDone,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.selfieCircle}>
                {selfieUri ? (
                  <Image source={{ uri: selfieUri }} style={styles.selfieImg} />
                ) : (
                  <Text style={styles.cameraGlyph}>📷</Text>
                )}
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardTitle}>{t.selfieTitle}</Text>
                <Text style={[styles.cardSub, selfieUri && styles.addedText]}>
                  {selfieUri ? `✓ ${t.addedBadge}` : t.selfieSub}
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Security Info Row */}
          <View style={styles.securityRow}>
            <Text style={styles.lockGlyph}>🔒</Text>
            <Text style={styles.securityText}>{t.securityNote}</Text>
          </View>

          {/* Certification Checkbox Row */}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: certified }}
            onPress={() => setCertified((prev) => !prev)}
            style={styles.checkboxRow}
          >
            <View style={[styles.checkboxBox, certified && styles.checkboxChecked]}>
              {certified ? <Text style={styles.checkboxGlyph}>✓</Text> : null}
            </View>
            <Text style={styles.checkboxLabel}>{t.certifyLabel}</Text>
          </Pressable>

          {/* Bottom Actions */}
          <View style={styles.footerBlock}>
            <Pressable
              accessibilityRole="button"
              disabled={!certified}
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.submitBtn,
                certified ? styles.submitBtnEnabled : styles.submitBtnDisabled,
                certified && pressed && styles.pressedScale,
              ]}
            >
              <Text
                style={[
                  styles.submitText,
                  certified ? styles.submitTextEnabled : styles.submitTextDisabled,
                ]}
              >
                {t.submitCta}
              </Text>
            </Pressable>

            <Pressable onPress={handleLater} style={styles.laterBtn}>
              <Text style={styles.laterText}>{t.laterCta}</Text>
            </Pressable>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 18,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: PALETTE.onSurface, fontSize: 19, fontWeight: '600' },
  stepLabel: { color: PALETTE.onSurfaceVariant, fontSize: 13, fontWeight: '500' },
  progressRow: { flexDirection: 'row', gap: 8 },
  progressSeg: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  progressActive: { backgroundColor: PALETTE.primaryContainer },
  headerBlock: { gap: 4 },
  title: { color: PALETTE.onSurface, fontSize: 26, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { color: PALETTE.onSurfaceVariant, fontSize: 14, lineHeight: 20 },
  cardsStack: { gap: 12 },
  uploadCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: PALETTE.surfaceContainerHighest,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  uploadCardDone: {
    borderColor: 'rgba(99, 244, 224, 0.5)',
  },
  cameraSquare: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraGlyph: { fontSize: 22 },
  backLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 },
  thumbBox: {
    width: 56,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHighest,
  },
  thumbImg: { width: '100%', height: '100%' },
  selfieCircle: {
    width: 56,
    height: 56,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 179, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfieImg: { width: '100%', height: '100%' },
  cardTextCol: { flex: 1, minWidth: 0, gap: 3 },
  cardTitle: { color: PALETTE.onSurface, fontSize: 16, fontWeight: '600' },
  cardSub: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  addedRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addedDot: {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedDotGlyph: { color: PALETTE.onTertiary, fontSize: 10, fontWeight: '900' },
  addedText: { color: PALETTE.tertiary, fontSize: 13, fontWeight: '500' },
  replaceBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  replaceText: { color: PALETTE.primaryContainer, fontSize: 13, fontWeight: '600' },
  securityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 },
  lockGlyph: { fontSize: 15, marginTop: 1 },
  securityText: { color: PALETTE.onSurfaceVariant, fontSize: 12, lineHeight: 18, flex: 1 },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 4,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: PALETTE.surfaceContainerHighest,
    backgroundColor: PALETTE.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: PALETTE.primaryContainer,
    borderColor: PALETTE.primaryContainer,
  },
  checkboxGlyph: { color: PALETTE.onPrimary, fontSize: 13, fontWeight: '900' },
  checkboxLabel: { color: PALETTE.onSurface, fontSize: 14, lineHeight: 20, flex: 1 },
  footerBlock: { marginTop: 'auto', paddingTop: 14, gap: 10 },
  submitBtn: {
    height: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: { backgroundColor: PALETTE.surfaceContainerHigh },
  submitBtnEnabled: { backgroundColor: PALETTE.primaryContainer, elevation: 6 },
  submitText: { fontSize: 15, fontWeight: '700' },
  submitTextDisabled: { color: 'rgba(214, 196, 172, 0.5)' },
  submitTextEnabled: { color: PALETTE.onPrimary },
  laterBtn: { paddingVertical: 8, alignItems: 'center' },
  laterText: { color: PALETTE.onSurfaceVariant, fontSize: 13, fontWeight: '500' },
  cardPressed: { transform: [{ scale: 0.99 }], backgroundColor: PALETTE.surfaceContainerHigh },
  pressedScale: { transform: [{ scale: 0.97 }] },
});