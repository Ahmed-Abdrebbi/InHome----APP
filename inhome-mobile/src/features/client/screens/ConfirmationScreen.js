import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import clientApi from '../api/clientApi';
import { useBookingStore } from '../store/useBookingStore';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceContainerLowest: '#040b2a',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  primary: '#ffd79b',
  primaryFixed: '#ffdeac',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimaryFixed: '#281900',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  secondaryFixed: '#e0e0ff',
  onSecondary: '#0010a2',
  tertiary: '#63f4e0',
  tertiaryFixed: '#69f9e5',
  tertiaryContainer: '#3fd7c4',
  onTertiary: '#003731',
  onTertiaryContainer: '#005a51',
};

const COPY = {
  fr: {
    cityLive: 'Casablanca • En direct',
    youAreHere: 'Vous êtes ici',
    guaranteed: 'Garanti',
    urgencyMod: 'Urgence modérée',
    sheetTitle: 'Détails & Proposition de tarif',
    stepLabel: 'Étape 2/3',
    sheetSub: "Fixez votre prix ou choisissez un mode d'intervention",
    standardTitle: 'Standard',
    recommended: 'Recommandé',
    standardSub: "Intervention flexible aujourd'hui",
    proposedPrice: 'Prix proposé',
    directNote: 'Prix direct artisan, sans commission cachée • MAD',
    urgentTitle: 'Urgent — Immédiat',
    urgentEta: 'Arrivée ~15 min',
    directPackage: 'Forfait direct',
    diagTitle: 'Diagnostic visuel',
    noTravel: 'Sans déplacement',
    diagSub: 'Devis photo & vidéo instantané',
    teleExpertise: 'Télé-expertise',
    trustText: 'Artisans agréés InHome Maroc & CNI vérifiée',
    ctaIdle: 'Trouver un prestataire',
    ctaLoading: 'Diffusion en cours...',
    ctaDone: '3 Artisans notifiés',
  },
  ar: {
    cityLive: 'الدار البيضاء • مباشر',
    youAreHere: 'أنت هنا',
    guaranteed: 'مضمون',
    urgencyMod: 'استعجال متوسط',
    sheetTitle: 'التفاصيل واقتراح السعر',
    stepLabel: 'المرحلة 2/3',
    sheetSub: 'حدد سعرك أو اختر نوع التدخل',
    standardTitle: 'عادي (Standard)',
    recommended: 'مقترح',
    standardSub: 'تدخل مرن اليوم',
    proposedPrice: 'السعر المقترح',
    directNote: 'سعر مباشر مع الحرفي بدون عمولة خفية • MAD',
    urgentTitle: 'مستعجل — فوري',
    urgentEta: 'وصول ~15 دقيقة',
    directPackage: 'ثمن ثابت مباشر',
    diagTitle: 'تشخيص بصري',
    noTravel: 'بدون تنقل',
    diagSub: 'تقدير بالصورة والفيديو فوري',
    teleExpertise: 'خبرة عن بعد',
    trustText: 'حرفيون معتمدون InHome المغرب وبطاقة وطنية موثقة',
    ctaIdle: 'ابحث عن حرفي',
    ctaLoading: 'جاري الإرسال...',
    ctaDone: 'تم إشعار 3 حرفيين',
  },
};

function MapCanvas() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 420 360"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Rect width="420" height="360" fill={PALETTE.surfaceContainerLowest} />
      <Path d="M-20 80 L420 110" stroke="#161e3c" strokeLinecap="round" strokeWidth="14" />
      <Path d="M60 -20 L90 380" stroke="#161e3c" strokeLinecap="round" strokeWidth="12" />
      <Path d="M-10 260 L430 200" stroke="#212847" strokeLinecap="round" strokeWidth="18" />
      <Path d="M280 -10 L250 380" stroke="#161e3c" strokeLinecap="round" strokeWidth="10" />
      <Path d="M140 100 Q 220 180 340 160" fill="none" stroke="#161e3c" strokeWidth="8" />
      <Path d="M-10 180 L200 240 L420 310" fill="none" stroke="#212847" strokeWidth="9" />

      <SvgText x="70" y="278" fill="#d6c4ac" fontSize="10" letterSpacing="1" opacity="0.35">
        BD ZERKTOUNI
      </SvgText>
      <SvgText x="210" y="98" fill="#d6c4ac" fontSize="9" letterSpacing="0.8" opacity="0.35">
        RUE EL BOHTORI
      </SvgText>
      <SvgText x="290" y="235" fill="#d6c4ac" fontSize="9" letterSpacing="0.8" opacity="0.35">
        RACINE
      </SvgText>
    </Svg>
  );
}

function ZelligeSheetWatermark() {
  return (
    <View pointerEvents="none" style={styles.zelligeBg}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="zelligeConfirm" width="48" height="48" patternUnits="userSpaceOnUse">
            <Polygon
              points="24,0 30,18 48,24 30,30 24,48 18,30 0,24 18,18"
              fill="#ffd79b"
            />
            <Circle cx="24" cy="24" r="4" fill="#63f4e0" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#zelligeConfirm)" />
      </Svg>
    </View>
  );
}

export default function ConfirmationScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [selectedTier, setSelectedTier] = useState('standard'); // 'standard' | 'urgent' | 'diagnostic'
  const [standardPrice, setStandardPrice] = useState(
    route?.params?.price ?? route?.params?.suggestedPrice ?? 80
  );
  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'loading' | 'done'

  const addressStreet =
    route?.params?.address?.street ||
    (typeof route?.params?.address === 'string'
      ? route.params.address
      : 'Av. Marrakech, Imm. 14');
  const addressArea = route?.params?.address?.label
    ? `${route.params.address.label}, Casablanca`
    : 'Racine, Casablanca';
  const serviceLabel = route?.params?.categoryLabel
    ? `${route.params.categoryLabel} — Fuite d'eau`
    : "Plomberie — Fuite d'eau";

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.REQUEST_DETAILS, { lang: locale });
    }
  };

  const handleSubmit = async () => {
    if (submitState === 'loading') return;
    setSubmitState('loading');

    const finalPrice =
      selectedTier === 'urgent' ? 100 : selectedTier === 'diagnostic' ? 20 : standardPrice;

    try {
      const draft = useBookingStore.getState().draft;
      const booking = await clientApi.createBooking({
        ...draft,
        tier: selectedTier.toUpperCase(),
        proposedPrice: finalPrice,
      });
      useBookingStore.getState().setActiveBooking(booking);
      setSubmitState('done');
      navigation?.navigate?.(ROUTES.SEARCHING_RADAR || ROUTES.MAP_HOME, {
        ...route?.params,
        bookingId: booking.id,
        tier: selectedTier,
        price: finalPrice,
        lang: locale,
      });
    } catch {
      setSubmitState('done');
      navigation?.navigate?.(ROUTES.SEARCHING_RADAR || ROUTES.MAP_HOME, {
        ...route?.params,
        tier: selectedTier,
        price: finalPrice,
        lang: locale,
      });
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Map Canvas Header */}
      <View style={styles.mapLayer}>
        <MapCanvas />

        {/* Radar Waves + Client Pin */}
        <View pointerEvents="none" style={styles.clientAnchor}>
          <View style={styles.radarOuter} />
          <View style={styles.radarInner} />
          <View style={styles.clientPinCircle}>
            <Text style={styles.clientPinEmoji}>⌂</Text>
            <View style={styles.clientPinDot} />
          </View>
          <View style={styles.youAreHerePill}>
            <Text style={styles.youAreHereText}>{t.youAreHere}</Text>
          </View>
        </View>

        {/* Nearby Artisan Pins */}
        <View pointerEvents="none" style={[styles.artisanMarker, { left: 32, top: 88 }]}>
          <View style={[styles.artisanIconCircle, { backgroundColor: PALETTE.tertiary }]}>
            <Text style={styles.artisanEmoji}>🔧</Text>
          </View>
          <View style={styles.etaBadge}>
            <Text style={[styles.etaText, { color: PALETTE.tertiaryFixed }]}>4 min</Text>
          </View>
        </View>

        <View pointerEvents="none" style={[styles.artisanMarker, { right: 28, top: 102 }]}>
          <View style={styles.etaBadge}>
            <Text style={[styles.etaText, { color: PALETTE.primaryFixed }]}>7 min</Text>
          </View>
          <View style={[styles.artisanIconCircle, { backgroundColor: PALETTE.primaryFixedDim }]}>
            <Text style={styles.artisanEmoji}>⚡</Text>
          </View>
        </View>

        <View pointerEvents="none" style={[styles.artisanMarker, { right: 64, top: 196 }]}>
          <View style={[styles.artisanSmallCircle, { backgroundColor: PALETTE.secondary }]}>
            <Text style={styles.artisanSmallEmoji}>🎨</Text>
          </View>
          <View style={styles.etaBadgeSmall}>
            <Text style={styles.etaTextSmall}>12 min</Text>
          </View>
        </View>

        {/* Floating Top Navigation */}
        <SafeAreaView style={styles.topSafe}>
          <View style={styles.topRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retour"
              onPress={handleBack}
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.backGlyph}>←</Text>
            </Pressable>

            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{t.cityLive}</Text>
            </View>
          </View>
        </SafeAreaView>

        {/* Floating Summary Card */}
        <View style={styles.summaryWrap}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryLeft}>
                <View style={styles.summaryIconCircle}>
                  <Text style={styles.summaryPinEmoji}>📍</Text>
                </View>
                <View style={styles.summaryTextCol}>
                  <Text style={styles.summaryTitle} numberOfLines={1}>
                    {addressStreet}
                  </Text>
                  <Text style={styles.summarySub} numberOfLines={1}>
                    {addressArea}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => navigation?.navigate?.(ROUTES.LOCATION_PICKER, { lang: locale })}
                style={styles.editCircleBtn}
              >
                <Text style={styles.editGlyph}>✎</Text>
              </Pressable>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <View style={styles.summaryLeft}>
                <View style={styles.summaryIconCircle}>
                  <Text style={styles.summaryServiceEmoji}>💧</Text>
                </View>
                <View style={styles.summaryTextCol}>
                  <Text style={styles.summaryTitle} numberOfLines={1}>
                    {serviceLabel}
                  </Text>
                  <View style={styles.urgencyChip}>
                    <Text style={styles.urgencyChipText}>{t.urgencyMod}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.guaranteedWrap}>
                <Text style={styles.guaranteedText}>✓ {t.guaranteed}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Sheet */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['60%', '86%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        <ZelligeSheetWatermark />

        {/* Sheet Header */}
        <View style={styles.headerBlock}>
          <View style={styles.headerLine}>
            <Text style={styles.sheetTitle}>{t.sheetTitle}</Text>
            <Text style={styles.stepLabel}>{t.stepLabel}</Text>
          </View>
          <Text style={styles.sheetSub}>{t.sheetSub}</Text>
        </View>

        {/* Tier Cards */}
        <View style={styles.tiersStack}>
          {/* Tier 1: Standard with Price Stepper */}
          <Pressable
            onPress={() => setSelectedTier('standard')}
            style={[
              styles.tierCardActive,
              selectedTier !== 'standard' && styles.tierCardInactiveBorder,
            ]}
          >
            {selectedTier === 'standard' ? <View style={styles.goldAccentStrip} /> : null}

            <View style={styles.tierTopRow}>
              <View style={styles.tierLeft}>
                <View
                  style={[
                    styles.radioCircle,
                    selectedTier === 'standard' && styles.radioCircleActive,
                  ]}
                >
                  {selectedTier === 'standard' ? (
                    <Text style={styles.radioCheck}>✓</Text>
                  ) : (
                    <View style={styles.radioDotIdle} />
                  )}
                </View>
                <View style={styles.tierTitleCol}>
                  <View style={styles.tierTitleLine}>
                    <Text style={styles.tierTitleBold}>{t.standardTitle}</Text>
                    <View style={styles.recBadge}>
                      <Text style={styles.recBadgeText}>{t.recommended}</Text>
                    </View>
                  </View>
                  <Text style={styles.tierSub}>{t.standardSub}</Text>
                </View>
              </View>

              {/* Stepper */}
              <View style={styles.stepperCol}>
                <View style={styles.stepperPill}>
                  <Pressable
                    hitSlop={6}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      setStandardPrice((p) => Math.max(40, p - 10));
                    }}
                    style={styles.stepperBtn}
                  >
                    <Text style={styles.stepperGlyph}>−</Text>
                  </Pressable>
                  <View style={styles.stepperValueWrap}>
                    <Text style={styles.stepperCurrency}>DH</Text>
                    <Text style={styles.stepperValue}>{standardPrice}</Text>
                  </View>
                  <Pressable
                    hitSlop={6}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      setStandardPrice((p) => Math.min(350, p + 10));
                    }}
                    style={styles.stepperBtn}
                  >
                    <Text style={styles.stepperGlyph}>+</Text>
                  </Pressable>
                </View>
                <Text style={styles.stepperCaption}>{t.proposedPrice}</Text>
              </View>
            </View>

            <View style={styles.reassuranceStrip}>
              <Text style={styles.reassuranceText}>ℹ {t.directNote}</Text>
            </View>
          </Pressable>

          {/* Tier 2: Urgent */}
          <Pressable
            onPress={() => setSelectedTier('urgent')}
            style={[
              styles.tierRowCard,
              selectedTier === 'urgent' && styles.tierRowCardSelected,
            ]}
          >
            <View style={styles.tierLeft}>
              <View
                style={[
                  styles.radioCircle,
                  selectedTier === 'urgent' && styles.radioCircleActive,
                ]}
              >
                {selectedTier === 'urgent' ? (
                  <Text style={styles.radioCheck}>✓</Text>
                ) : (
                  <View style={styles.radioDotIdle} />
                )}
              </View>
              <View>
                <View style={styles.tierTitleLine}>
                  <Text style={styles.tierRowTitle}>{t.urgentTitle}</Text>
                  <View style={styles.urgentBadge}>
                    <Text style={styles.urgentBadgeText}>⚡ +20%</Text>
                  </View>
                </View>
                <Text style={styles.tierRowSubTeal}>➤ {t.urgentEta}</Text>
              </View>
            </View>
            <View style={styles.priceRight}>
              <Text style={styles.priceRightBold}>DH 100</Text>
              <Text style={styles.priceRightSub}>{t.directPackage}</Text>
            </View>
          </Pressable>

          {/* Tier 3: Diagnostic */}
          <Pressable
            onPress={() => setSelectedTier('diagnostic')}
            style={[
              styles.tierRowCard,
              selectedTier === 'diagnostic' && styles.tierRowCardSelected,
            ]}
          >
            <View style={styles.tierLeft}>
              <View
                style={[
                  styles.radioCircle,
                  selectedTier === 'diagnostic' && styles.radioCircleActive,
                ]}
              >
                {selectedTier === 'diagnostic' ? (
                  <Text style={styles.radioCheck}>✓</Text>
                ) : (
                  <View style={styles.radioDotIdle} />
                )}
              </View>
              <View>
                <View style={styles.tierTitleLine}>
                  <Text style={styles.tierRowTitle}>{t.diagTitle}</Text>
                  <View style={styles.diagBadge}>
                    <Text style={styles.diagBadgeText}>{t.noTravel}</Text>
                  </View>
                </View>
                <Text style={styles.tierSub}>{t.diagSub}</Text>
              </View>
            </View>
            <View style={styles.priceRight}>
              <Text style={[styles.priceRightBold, { color: PALETTE.tertiary }]}>
                DH 20
              </Text>
              <Text style={styles.priceRightSub}>{t.teleExpertise}</Text>
            </View>
          </Pressable>
        </View>

        {/* Trust Capsule */}
        <View style={styles.trustCapsule}>
          <Text style={styles.trustLeftText}>🛡 {t.trustText}</Text>
          <Text style={styles.trustRating}>4.9/5 ★</Text>
        </View>

        {/* Bottom CTA Row */}
        <View style={styles.ctaRow}>
          <Pressable
            accessibilityLabel="Préférences et options"
            onPress={() => navigation?.navigate?.(ROUTES.PRICE_PROPOSAL, { lang: locale })}
            style={({ pressed }) => [styles.filterCircleBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.filterGlyph}>⚙</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={submitState === 'loading'}
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitBtn,
              submitState === 'loading' && styles.submitBtnLoading,
              pressed && submitState === 'idle' && styles.submitBtnPressed,
            ]}
          >
            {submitState === 'loading' ? (
              <>
                <ActivityIndicator color={PALETTE.onPrimaryContainer} size="small" />
                <Text style={styles.submitText}>{t.ctaLoading}</Text>
              </>
            ) : submitState === 'done' ? (
              <Text style={styles.submitText}>✓ {t.ctaDone}</Text>
            ) : (
              <Text style={styles.submitText}>◎ {t.ctaIdle}</Text>
            )}
          </Pressable>
        </View>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surface },
  mapLayer: {
    height: 360,
    width: '100%',
    backgroundColor: PALETTE.surfaceContainerLowest,
    overflow: 'hidden',
  },
  topSafe: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 10 : 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  topRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  backGlyph: {
    color: PALETTE.onSurface,
    fontSize: 20,
    fontWeight: '600',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    elevation: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  liveText: {
    color: PALETTE.onSurface,
    fontSize: 12,
    fontWeight: '600',
  },
  clientAnchor: {
    position: 'absolute',
    left: '50%',
    top: 132,
    marginLeft: -48,
    width: 96,
    alignItems: 'center',
  },
  radarOuter: {
    position: 'absolute',
    top: -28,
    width: 112,
    height: 112,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.1)',
  },
  radarInner: {
    position: 'absolute',
    top: -8,
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
  },
  clientPinCircle: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  clientPinEmoji: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 22,
    fontWeight: '700',
  },
  clientPinDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: PALETTE.primary,
    borderWidth: 2,
    borderColor: PALETTE.primaryContainer,
  },
  youAreHerePill: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
  },
  youAreHereText: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  artisanMarker: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  artisanIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  artisanEmoji: { fontSize: 16 },
  artisanSmallCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artisanSmallEmoji: { fontSize: 13 },
  etaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(44, 51, 82, 0.92)',
  },
  etaText: { fontSize: 11, fontWeight: '700' },
  etaBadgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.9)',
  },
  etaTextSmall: {
    color: PALETTE.secondaryFixed,
    fontSize: 10,
  },
  summaryWrap: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    zIndex: 20,
  },
  summaryCard: {
    backgroundColor: 'rgba(33, 40, 71, 0.95)',
    borderRadius: 16,
    padding: 13,
    gap: 10,
    elevation: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  summaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  summaryIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryPinEmoji: { fontSize: 15 },
  summaryServiceEmoji: { fontSize: 15 },
  summaryTextCol: { flex: 1, minWidth: 0 },
  summaryTitle: {
    color: PALETTE.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  summarySub: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
  },
  editCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editGlyph: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  urgencyChip: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
  },
  urgencyChipText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '500',
  },
  guaranteedWrap: {
    paddingLeft: 4,
  },
  guaranteedText: {
    color: PALETTE.tertiary,
    fontSize: 12,
    fontWeight: '600',
  },
  zelligeBg: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
  },
  sheetBody: {
    gap: 14,
    paddingBottom: 28,
  },
  headerBlock: { gap: 3 },
  headerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sheetTitle: {
    color: PALETTE.onSurface,
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
  },
  stepLabel: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sheetSub: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
  },
  tiersStack: { gap: 10 },
  tierCardActive: {
    position: 'relative',
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainerHigh,
    padding: 14,
    gap: 10,
    elevation: 4,
  },
  tierCardInactiveBorder: {
    backgroundColor: PALETTE.surfaceContainer,
  },
  goldAccentStrip: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: PALETTE.primaryContainer,
  },
  tierTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingLeft: 4,
  },
  tierLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  radioCircle: {
    marginTop: 2,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    backgroundColor: PALETTE.primaryContainer,
  },
  radioCheck: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 11,
    fontWeight: '800',
  },
  radioDotIdle: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
  },
  tierTitleCol: { flex: 1, minWidth: 0 },
  tierTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  tierTitleBold: {
    color: PALETTE.onSurface,
    fontSize: 16,
    fontWeight: '700',
  },
  recBadge: {
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
  },
  recBadgeText: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  tierSub: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    marginTop: 2,
  },
  stepperCol: { alignItems: 'flex-end' },
  stepperPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PALETTE.surfaceContainerLowest,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stepperBtn: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperGlyph: {
    color: PALETTE.primaryFixedDim,
    fontSize: 16,
    fontWeight: '700',
  },
  stepperValueWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    minWidth: 50,
    justifyContent: 'center',
  },
  stepperCurrency: {
    color: PALETTE.primary,
    fontSize: 11,
    marginRight: 3,
  },
  stepperValue: {
    color: PALETTE.onSurface,
    fontSize: 17,
    fontWeight: '700',
  },
  stepperCaption: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 11,
    marginTop: 4,
  },
  reassuranceStrip: {
    backgroundColor: 'rgba(44, 51, 82, 0.42)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 4,
  },
  reassuranceText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
  },
  tierRowCard: {
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainer,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tierRowCardSelected: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.45)',
  },
  tierRowTitle: {
    color: PALETTE.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  urgentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
  },
  urgentBadgeText: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  tierRowSubTeal: {
    color: PALETTE.tertiary,
    fontSize: 12,
    marginTop: 2,
  },
  diagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.2)',
  },
  diagBadgeText: {
    color: PALETTE.tertiary,
    fontSize: 11,
    fontWeight: '600',
  },
  priceRight: { alignItems: 'flex-end' },
  priceRightBold: {
    color: PALETTE.onSurface,
    fontSize: 15,
    fontWeight: '700',
  },
  priceRightSub: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 11,
  },
  trustCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(44, 51, 82, 0.6)',
  },
  trustLeftText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
  },
  trustRating: {
    color: PALETTE.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 2,
  },
  filterCircleBtn: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  filterGlyph: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 20,
  },
  submitBtn: {
    flex: 1,
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    elevation: 6,
  },
  submitBtnLoading: {
    opacity: 0.9,
  },
  submitBtnPressed: {
    transform: [{ scale: 0.98 }],
  },
  submitText: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 17,
    fontWeight: '700',
  },
  pressedScale: {
    transform: [{ scale: 0.94 }],
  },
});