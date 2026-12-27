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
import Svg, { Circle, Defs, G, Pattern, Polygon, Rect } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  secondary: '#bdc2ff',
  tertiary: '#63f4e0',
};

const SERVICES = [
  { id: 'plumbing', icon: '🔧', fr: 'Plomberie', ar: 'السباكة' },
  { id: 'electricity', icon: '⚡', fr: 'Électricité', ar: 'الكهرباء' },
  { id: 'painting', icon: '🖌', fr: 'Peinture', ar: 'الصباغة' },
  { id: 'cleaning', icon: '🧹', fr: 'Ménage', ar: 'التنظيف' },
  { id: 'moving', icon: '🚚', fr: 'Déménagement', ar: 'النقل' },
  { id: 'ac', icon: '❄️', fr: 'Climatisation', ar: 'التبريد' },
  { id: 'carpentry', icon: '🪚', fr: 'Menuiserie', ar: 'النجارة' },
  { id: 'gardening', icon: '🌿', fr: 'Jardinage', ar: 'البستنة' },
  { id: 'other', icon: '🛠', fr: 'Autre', ar: 'أخرى' },
];

const EXPERIENCE_OPTIONS = [
  { id: '<1', fr: '< 1 an', ar: '< سنة' },
  { id: '1-3', fr: '1-3 ans', ar: '1-3 سنوات' },
  { id: '3-5', fr: '3-5 ans', ar: '3-5 سنوات' },
  { id: '5+', fr: '5 ans et +', ar: '5 سنوات +' },
];

const CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Fès',
  'Agadir',
  'El Jadida',
];

const RADIUS_STEPS = [1, 5, 10, 15, 20, 25, 30];

const COPY = {
  fr: {
    step: 'Étape 2 sur 3',
    title: 'Votre métier',
    subtitle: 'Choisissez ce que vous savez faire.',
    servicesTitle: 'Services proposés',
    expTitle: 'Expérience',
    cityTitle: 'Votre ville',
    cityPlaceholder: 'Choisir votre ville',
    radiusTitle: "Rayon d'intervention",
    bioTitle: 'Présentez-vous (optionnel)',
    bioPlaceholder: 'Ex : plombier depuis 8 ans, intervention rapide...',
    continueCta: 'Continuer',
    backCta: 'Retour',
    errTitle: 'Sélection incomplète',
    errMsg: 'Veuillez choisir au moins un service et votre ville.',
  },
  ar: {
    step: 'الخطوة 2 من 3',
    title: 'حرفتك',
    subtitle: 'اختر الخدمات التي تتقنها.',
    servicesTitle: 'الخدمات المقدمة',
    expTitle: 'الخبرة',
    cityTitle: 'مدينتك',
    cityPlaceholder: 'اختر مدينتك',
    radiusTitle: 'نطاق التدخل',
    bioTitle: 'عرّف بنفسك (اختياري)',
    bioPlaceholder: 'مثال: سباك منذ 8 سنوات، تدخل سريع...',
    continueCta: 'متابعة',
    backCta: 'رجوع',
    errTitle: 'اختيار غير مكتمل',
    errMsg: 'المرجو اختيار خدمة واحدة على الأقل ومدينتك.',
  },
};

export default function WorkerOnboardingStep2Screen({ navigation, route }) {
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [selectedServices, setSelectedServices] = useState(['plumbing', 'electricity']);
  const [experience, setExperience] = useState('3-5');
  const [city, setCity] = useState('');
  const [cityOpen, setCityOpen] = useState(false);
  const [radiusKm, setRadiusKm] = useState(10);
  const [bio, setBio] = useState('');
  const [sliderWidth, setSliderWidth] = useState(300);

  const toggleService = (id) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const radiusPercent = ((radiusKm - 1) / (30 - 1)) * 100;

  const updateRadiusFromX = (x) => {
    const ratio = Math.max(0, Math.min(1, x / Math.max(1, sliderWidth)));
    const value = Math.round(1 + ratio * 29);
    setRadiusKm(value);
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.WORKER_ONBOARDING_STEP1 || ROUTES.MAP_HOME, {
        ...route?.params,
        lang: locale,
      });
    }
  };

  const handleContinue = () => {
    if (selectedServices.length === 0 || !city) {
      Alert.alert(t.errTitle, t.errMsg, [{ text: 'OK' }]);
      return;
    }

    const payload = {
      ...route?.params?.draft,
      services: selectedServices,
      experience,
      city,
      radiusKm,
      bio: bio.trim(),
      lang: locale,
    };

    navigation?.navigate?.(ROUTES.WORKER_ONBOARDING_STEP3 || ROUTES.MAP_HOME, {
      ...payload,
      draft: payload,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Subtle Zellige 8-point star watermark */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern id="zelligeStep2" width="96" height="96" patternUnits="userSpaceOnUse">
              <G fill="none" stroke="rgba(255, 215, 155, 0.05)" strokeWidth="1">
                <Polygon points="48,8 58,38 88,48 58,58 48,88 38,58 8,48 38,38" />
                <Rect x="24" y="24" width="48" height="48" transform="rotate(45 48 48)" />
                <Circle cx="48" cy="48" r="10" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zelligeStep2)" />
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
              <View style={[styles.progressSeg, styles.progressActive]} />
              <View style={styles.progressSeg} />
            </View>

            {/* Title */}
            <View style={styles.headerBlock}>
              <Text style={styles.title}>{t.title}</Text>
              <Text style={styles.subtitle}>{t.subtitle}</Text>
            </View>

            {/* Services Grid */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>{t.servicesTitle}</Text>
              <View style={styles.chipsWrap}>
                {SERVICES.map((srv) => {
                  const active = selectedServices.includes(srv.id);
                  return (
                    <Pressable
                      key={srv.id}
                      onPress={() => toggleService(srv.id)}
                      style={({ pressed }) => [
                        styles.chip,
                        active && styles.chipActive,
                        pressed && styles.pressedScale,
                      ]}
                    >
                      <Text style={styles.chipIcon}>{srv.icon}</Text>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {locale === 'ar' ? srv.ar : srv.fr}
                      </Text>
                      {active ? <Text style={styles.checkGlyph}>✓</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Experience Segmented Control */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>{t.expTitle}</Text>
              <View style={styles.expBox}>
                {EXPERIENCE_OPTIONS.map((opt) => {
                  const selected = experience === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => setExperience(opt.id)}
                      style={[styles.expBtn, selected && styles.expBtnActive]}
                    >
                      <Text style={[styles.expText, selected && styles.expTextActive]}>
                        {locale === 'ar' ? opt.ar : opt.fr}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* City Dropdown */}
            <View style={[styles.sectionBlock, styles.cityBlock]}>
              <Text style={styles.sectionTitle}>{t.cityTitle}</Text>
              <Pressable
                onPress={() => setCityOpen((prev) => !prev)}
                style={styles.cityBtn}
              >
                <View style={styles.cityLeft}>
                  <Text style={styles.cityPin}>📍</Text>
                  <Text style={[styles.cityValue, city && styles.cityValueSelected]}>
                    {city || t.cityPlaceholder}
                  </Text>
                </View>
                <Text style={styles.cityChevron}>{cityOpen ? '▴' : '▾'}</Text>
              </Pressable>

              {cityOpen ? (
                <View style={styles.cityMenu}>
                  {CITIES.map((c, index) => (
                    <Pressable
                      key={c}
                      onPress={() => {
                        setCity(c);
                        setCityOpen(false);
                      }}
                      style={[
                        styles.cityOption,
                        index > 0 && styles.cityOptionBorder,
                      ]}
                    >
                      <Text style={styles.cityOptionText}>{c}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>

            {/* Radius Slider */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>{t.radiusTitle}</Text>
              <View style={styles.sliderWrapper}>
                <View
                  style={[
                    styles.radiusBubble,
                    { left: `${Math.min(92, Math.max(8, radiusPercent))}%` },
                  ]}
                >
                  <Text style={styles.radiusBubbleText}>{radiusKm} km</Text>
                </View>

                <Pressable
                  onLayout={(e) => setSliderWidth(e.nativeEvent.layout.width)}
                  onPress={(e) => updateRadiusFromX(e.nativeEvent.locationX)}
                  style={styles.sliderHitArea}
                >
                  <View style={styles.trackBg}>
                    <View style={[styles.trackFill, { width: `${radiusPercent}%` }]} />
                  </View>
                  <View
                    style={[
                      styles.sliderThumb,
                      { left: `${radiusPercent}%` },
                    ]}
                  />
                </Pressable>

                <View style={styles.sliderQuickRow}>
                  {RADIUS_STEPS.map((stepVal) => (
                    <Pressable
                      key={stepVal}
                      onPress={() => setRadiusKm(stepVal)}
                      style={styles.rangeLabelsBtn}
                    >
                      <Text
                        style={[
                          styles.rangeLabelText,
                          radiusKm === stepVal && styles.rangeLabelActive,
                        ]}
                      >
                        {stepVal === 1 || stepVal === 30 ? `${stepVal} km` : `${stepVal}`}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            {/* Bio Textarea */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>{t.bioTitle}</Text>
              <View style={styles.bioBox}>
                <TextInput
                  value={bio}
                  onChangeText={(txt) => setBio(txt.slice(0, 200))}
                  placeholder={t.bioPlaceholder}
                  placeholderTextColor="rgba(189, 194, 255, 0.55)"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={styles.bioInput}
                />
                <Text style={styles.bioCounter}>{bio.length}/200</Text>
              </View>
            </View>

            {/* Footer CTAs */}
            <View style={styles.footer}>
              <Pressable
                onPress={handleContinue}
                style={({ pressed }) => [styles.primaryCta, pressed && styles.pressedScale]}
              >
                <Text style={styles.primaryCtaText}>{t.continueCta}</Text>
              </Pressable>
              <Pressable onPress={handleBack} style={styles.backTextBtn}>
                <Text style={styles.backText}>{t.backCta}</Text>
              </Pressable>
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
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 28, gap: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: PALETTE.onSurface, fontSize: 19, fontWeight: '600' },
  stepLabel: { color: PALETTE.onSurface, fontSize: 13, fontWeight: '500' },
  progressRow: { flexDirection: 'row', gap: 8 },
  progressSeg: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
  },
  progressActive: { backgroundColor: PALETTE.primaryContainer },
  headerBlock: { gap: 4 },
  title: { color: PALETTE.onSurface, fontSize: 26, fontWeight: '700' },
  subtitle: { color: PALETTE.onSurfaceVariant, fontSize: 14 },
  sectionBlock: { gap: 10 },
  sectionTitle: { color: PALETTE.onSurface, fontSize: 16, fontWeight: '600' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
  },
  chipActive: {
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    borderColor: PALETTE.primaryContainer,
  },
  chipIcon: { fontSize: 14 },
  chipText: { color: PALETTE.secondary, fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: PALETTE.primaryContainer, fontWeight: '600' },
  checkGlyph: { color: PALETTE.primaryContainer, fontSize: 13, fontWeight: '800' },
  expBox: {
    flexDirection: 'row',
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    padding: 4,
    gap: 4,
  },
  expBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expBtnActive: { backgroundColor: PALETTE.primaryContainer },
  expText: { color: PALETTE.secondary, fontSize: 11, fontWeight: '500' },
  expTextActive: { color: PALETTE.surface, fontWeight: '700' },
  cityBlock: { zIndex: 30 },
  cityBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cityPin: { fontSize: 16 },
  cityValue: { color: PALETTE.secondary, fontSize: 14 },
  cityValueSelected: { color: PALETTE.onSurface, fontWeight: '600' },
  cityChevron: { color: PALETTE.secondary, fontSize: 16 },
  cityMenu: {
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    overflow: 'hidden',
  },
  cityOption: { paddingHorizontal: 16, paddingVertical: 12 },
  cityOptionBorder: { borderTopWidth: 1, borderTopColor: 'rgba(44, 51, 82, 0.55)' },
  cityOptionText: { color: PALETTE.onSurface, fontSize: 14 },
  sliderWrapper: { paddingTop: 28, gap: 6 },
  radiusBubble: {
    position: 'absolute',
    top: 0,
    marginLeft: -26,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  radiusBubbleText: { color: PALETTE.surface, fontSize: 11, fontWeight: '700' },
  sliderHitArea: {
    height: 30,
    justifyContent: 'center',
    position: 'relative',
  },
  trackBg: {
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    backgroundColor: PALETTE.primaryContainer,
    borderRadius: 999,
  },
  sliderThumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    marginLeft: -11,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    borderWidth: 3,
    borderColor: PALETTE.surface,
  },
  sliderQuickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rangeLabelsBtn: { paddingVertical: 2 },
  rangeLabelText: { color: PALETTE.secondary, fontSize: 12 },
  rangeLabelActive: { color: PALETTE.primaryContainer, fontWeight: '700' },
  bioBox: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
    padding: 14,
    paddingBottom: 28,
    position: 'relative',
  },
  bioInput: {
    color: PALETTE.onSurface,
    fontSize: 14,
    minHeight: 72,
  },
  bioCounter: {
    position: 'absolute',
    bottom: 10,
    right: 14,
    color: PALETTE.secondary,
    fontSize: 12,
  },
  footer: { marginTop: 8, gap: 12, alignItems: 'center' },
  primaryCta: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  primaryCtaText: { color: PALETTE.surface, fontSize: 15, fontWeight: '700' },
  backTextBtn: { paddingVertical: 6, paddingHorizontal: 14 },
  backText: { color: PALETTE.secondary, fontSize: 15, fontWeight: '600' },
  pressedScale: { transform: [{ scale: 0.96 }] },
});