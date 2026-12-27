import React, { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceDim: '#09112f',
  surfaceContainerLowest: '#040b2a',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  surfaceBright: '#303757',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outlineVariant: '#514532',
  primary: '#ffd79b',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  tertiaryFixed: '#69f9e5',
  tertiaryContainer: '#3fd7c4',
  onTertiary: '#003731',
};

const COPY = {
  fr: {
    cityPill: 'Casablanca • Racine',
    stepLabel: 'ÉTAPE 2/3 • DEMANDE EN COURS',
    readyArtisans: '3 artisans prêts',
    title: 'Détails de la demande',
    edit: 'Modifier',
    photosTitle: 'Photos du problème',
    photosSub: (count) => `${count} photos ajoutées (fuite lavabo)`,
    descTitle: 'Décrire le problème',
    descDefault: "« Fuite d'eau sous l'évier depuis hier »",
    priceTitle: 'Votre proposition de tarif',
    priceSub: '80 DH suggéré pour plomberie rapide',
    recommended: 'Recommandé',
    trustBanner: 'Artisans certifiés InHome • Paiement direct après service',
    cta: 'Trouver un prestataire',
  },
  ar: {
    cityPill: 'الدار البيضاء • راسين',
    stepLabel: 'المرحلة 2/3 • طلب جاري',
    readyArtisans: '3 حرفيين جاهزين',
    title: 'تفاصيل الطلب',
    edit: 'تعديل',
    photosTitle: 'صور المشكل',
    photosSub: (count) => `${count} صور مضافة (تسرب المغسلة)`,
    descTitle: 'وصف المشكل',
    descDefault: '« تسرب المياه تحت المغسلة منذ البارحة »',
    priceTitle: 'اقتراح السعر ديالك',
    priceSub: '80 د.م مقترح لسباكة سريعة',
    recommended: 'مقترح',
    trustBanner: 'حرفيون موثقون InHome • الدفع مباشرة بعد الخدمة',
    cta: 'ابحث عن حرفي',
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
      <Defs>
        <Pattern id="zellige-req-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <Path
            d="M20 0 L25 15 L40 20 L25 25 L20 40 L15 25 L0 20 L15 15 Z"
            fill="none"
            stroke="#2c3352"
            strokeOpacity="0.25"
            strokeWidth="0.75"
          />
        </Pattern>
      </Defs>

      <Rect width="420" height="360" fill={PALETTE.surface} />
      <Path d="M -20 -10 Q 90 20, 180 -20 L 440 -20 L 440 40 L -20 40 Z" fill="#003731" fillOpacity="0.25" />
      <Path d="M -20 25 Q 120 45, 220 5 L 440 10" fill="none" stroke="#3fd7c4" strokeOpacity="0.15" strokeWidth="1" />
      <Rect width="420" height="360" fill="url(#zellige-req-grid)" />

      {/* Arteries */}
      <Path d="M-40 260 L460 70" stroke="#161e3c" strokeLinecap="round" strokeWidth="16" />
      <Path d="M-40 260 L460 70" stroke="#212847" strokeWidth="7" />
      <Path d="M70 -30 L210 390" stroke="#161e3c" strokeWidth="12" />
      <Path d="M70 -30 L210 390" stroke="#212847" strokeWidth="5" />

      {/* Secondary Grid */}
      <Path d="M10 130 L430 200" stroke="#121a38" strokeWidth="6" />
      <Path d="M10 130 L430 200" stroke="#2c3352" strokeOpacity="0.6" strokeWidth="2" />
      <Path d="M160 50 L390 320" stroke="#121a38" strokeWidth="5" />
      <Path d="M160 50 L390 320" stroke="#2c3352" strokeOpacity="0.5" strokeWidth="1.8" />
      <Path d="M-20 60 L240 290" stroke="#2c3352" strokeOpacity="0.4" strokeWidth="1.5" />
      <Path d="M260 -20 L90 340" stroke="#2c3352" strokeOpacity="0.45" strokeWidth="1.5" />
      <Path d="M230 180 L440 130" stroke="#2c3352" strokeOpacity="0.35" strokeWidth="1.5" />

      {/* Urban Blocks */}
      <Rect x="110" y="80" width="46" height="38" rx="4" fill="#121a38" opacity="0.6" />
      <Rect x="175" y="100" width="34" height="28" rx="3" fill="#121a38" opacity="0.5" />
      <Rect x="235" y="140" width="58" height="38" rx="4" fill="#121a38" opacity="0.7" />
      <Rect x="75" y="170" width="42" height="42" rx="3" fill="#121a38" opacity="0.5" />

      {/* Street Labels */}
      <SvgText
        x="310"
        y="86"
        fill="#a8afff"
        fontSize="7"
        fontWeight="600"
        letterSpacing="1"
        opacity="0.4"
        transform="rotate(-21 310 86)"
      >
        BD ZERKTOUNI
      </SvgText>
      <SvgText
        x="180"
        y="224"
        fill="#a8afff"
        fontSize="6.5"
        fontWeight="600"
        letterSpacing="0.8"
        opacity="0.35"
        transform="rotate(9 180 224)"
      >
        AV. MARRAKECH
      </SvgText>
      <SvgText
        x="135"
        y="325"
        fill="#a8afff"
        fontSize="6"
        fontWeight="500"
        letterSpacing="0.5"
        opacity="0.3"
      >
        QUARTIER GAUTHIER
      </SvgText>
    </Svg>
  );
}

export default function RequestDetailsScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [price, setPrice] = useState(route?.params?.suggestedPrice ?? 80);
  const photosCount = route?.params?.photosCount ?? 2;
  const description = route?.params?.description || t.descDefault;
  const addressLabel =
    route?.params?.address?.street
      ? `${route.params.address.street} • ${route.params.address.label || 'Racine'}`
      : 'Av. Marrakech, Imm. 14 • Racine';

  const minPrice = 50;
  const maxPrice = 300;
  const step = 10;

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handleFindArtisan = () => {
    navigation?.navigate?.(ROUTES.SEARCH_MATCHING || ROUTES.MAP_HOME, {
      ...route?.params,
      price,
      address: addressLabel,
      description,
      photosCount,
      lang: locale,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Map Canvas Header Layer */}
      <View style={styles.mapLayer}>
        <MapCanvas />

        {/* Top Floating Bar */}
        <SafeAreaView style={styles.topSafe}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retour"
              onPress={handleBack}
              style={({ pressed }) => [styles.roundBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.backGlyph}>‹</Text>
            </Pressable>

            <View style={styles.locationPill}>
              <View style={styles.pulseDot} />
              <Text style={styles.locationPillText}>{t.cityPill}</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Recentrer ma position"
              style={({ pressed }) => [styles.roundBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.recenterGlyph}>➤</Text>
            </Pressable>
          </View>
        </SafeAreaView>

        {/* Active Map Markers */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {/* Plumber 4 min */}
          <View style={[styles.markerWrap, { top: 82, left: 32 }]}>
            <View style={[styles.markerCircle, styles.markerTeal]}>
              <Text style={styles.markerEmoji}>🔧</Text>
            </View>
            <View style={styles.etaPill}>
              <Text style={[styles.etaText, { color: PALETTE.tertiaryFixed }]}>4 min</Text>
            </View>
          </View>

          {/* Electrician 6 min */}
          <View style={[styles.markerWrap, { top: 108, right: 32 }]}>
            <View style={[styles.markerCircle, styles.markerAmber]}>
              <Text style={styles.markerEmoji}>⚡</Text>
            </View>
            <View style={styles.etaPill}>
              <Text style={[styles.etaText, { color: PALETTE.primary }]}>6 min</Text>
            </View>
          </View>

          {/* Painter 9 min */}
          <View style={[styles.markerWrap, { top: 186, left: 68 }]}>
            <View style={[styles.markerCircle, styles.markerBlue]}>
              <Text style={styles.markerEmoji}>🎨</Text>
            </View>
            <View style={styles.etaPill}>
              <Text style={[styles.etaText, { color: PALETTE.secondary }]}>9 min</Text>
            </View>
          </View>

          {/* Client Home Pin */}
          <View style={styles.clientPinWrap}>
            <View style={styles.clientHalo} />
            <View style={styles.clientPin}>
              <Text style={styles.clientPinEmoji}>⌂</Text>
            </View>
            <View style={styles.clientStem} />
          </View>
        </View>
      </View>

      {/* Bottom Sheet (Majorelle Night Elevation Level 2) */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['62%', '90%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* Header Section */}
        <View style={styles.headerBlock}>
          <View style={styles.stepRow}>
            <Text style={styles.stepText}>{t.stepLabel}</Text>
            <View style={styles.readyBadge}>
              <View style={styles.readyDot} />
              <Text style={styles.readyText}>{t.readyArtisans}</Text>
            </View>
          </View>

          <Text style={styles.title}>{t.title}</Text>

          {/* Confirmed Address Bar */}
          <View style={styles.addressBar}>
            <View style={styles.addressLeft}>
              <Text style={styles.addressPin}>📍</Text>
              <Text style={styles.addressText} numberOfLines={1}>
                {addressLabel}
              </Text>
            </View>
            <Pressable
              hitSlop={8}
              onPress={() => navigation?.navigate?.(ROUTES.LOCATION_PICKER, { lang: locale })}
            >
              <Text style={styles.editLink}>{t.edit}</Text>
            </Pressable>
          </View>
        </View>

        {/* Bento Checklist Stack */}
        <View style={styles.cardsStack}>
          {/* Row 1: Photos */}
          <Pressable
            onPress={() =>
              navigation?.navigate?.(ROUTES.PHOTO_UPLOAD || ROUTES.REQUEST_DETAILS, {
                lang: locale,
              })
            }
            style={({ pressed }) => [styles.rowCard, pressed && styles.rowCardPressed]}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconBox, { backgroundColor: 'rgba(16, 35, 215, 0.25)' }]}>
                <Text style={styles.rowEmoji}>📷</Text>
              </View>
              <View style={styles.rowTextCol}>
                <View style={styles.rowTitleLine}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {t.photosTitle}
                  </Text>
                  <Text style={styles.checkGlyph}>✓</Text>
                </View>
                <Text style={styles.rowSubtitle} numberOfLines={1}>
                  {t.photosSub(photosCount)}
                </Text>
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          {/* Row 2: Description */}
          <Pressable
            onPress={() =>
              navigation?.navigate?.(ROUTES.ISSUE_DESCRIPTION || ROUTES.REQUEST_DETAILS, {
                lang: locale,
              })
            }
            style={({ pressed }) => [styles.rowCard, pressed && styles.rowCardPressed]}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.rowIconBox, { backgroundColor: 'rgba(63, 215, 196, 0.2)' }]}>
                <Text style={styles.rowEmoji}>📝</Text>
              </View>
              <View style={styles.rowTextCol}>
                <View style={styles.rowTitleLine}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {t.descTitle}
                  </Text>
                  <Text style={styles.checkGlyph}>✓</Text>
                </View>
                <Text style={styles.rowSubtitle} numberOfLines={1}>
                  {description}
                </Text>
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          {/* Row 3: Price Proposal Stepper Card */}
          <View style={styles.priceCard}>
            <View style={styles.priceTopRow}>
              <View style={styles.rowLeft}>
                <View style={[styles.rowIconBox, { backgroundColor: 'rgba(255, 179, 0, 0.2)' }]}>
                  <Text style={styles.rowEmoji}>💵</Text>
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {t.priceTitle}
                  </Text>
                  <Text style={styles.priceSub}>{t.priceSub}</Text>
                </View>
              </View>
              <View style={styles.recBadge}>
                <Text style={styles.recBadgeText}>{t.recommended}</Text>
              </View>
            </View>

            {/* Interactive Stepper */}
            <View style={styles.stepperBox}>
              <Pressable
                accessibilityLabel="Diminuer le prix"
                onPress={() => setPrice((p) => Math.max(minPrice, p - step))}
                style={({ pressed }) => [styles.stepBtn, pressed && styles.pressedScale]}
              >
                <Text style={styles.stepBtnGlyph}>−</Text>
              </Pressable>

              <View style={styles.priceValueRow}>
                <Text style={styles.priceValue}>{price}</Text>
                <Text style={styles.priceCurrency}>DH</Text>
              </View>

              <Pressable
                accessibilityLabel="Augmenter le prix"
                onPress={() => setPrice((p) => Math.min(maxPrice, p + step))}
                style={({ pressed }) => [styles.stepBtn, pressed && styles.pressedScale]}
              >
                <Text style={styles.stepBtnGlyph}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Trust Banner */}
        <View style={styles.trustBanner}>
          <Text style={styles.trustIcon}>🛡</Text>
          <Text style={styles.trustText}>{t.trustBanner}</Text>
        </View>

        {/* Primary CTA */}
        <Pressable
          accessibilityRole="button"
          onPress={handleFindArtisan}
          style={({ pressed }) => [styles.primaryCta, pressed && styles.primaryCtaPressed]}
        >
          <Text style={styles.primaryCtaIcon}>◎</Text>
          <Text style={styles.primaryCtaText}>{t.cta}</Text>
        </Pressable>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surface },
  mapLayer: {
    height: 360,
    width: '100%',
    backgroundColor: PALETTE.surfaceDim,
    overflow: 'hidden',
  },
  topSafe: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 10 : 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  backGlyph: {
    color: PALETTE.onSurface,
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '400',
    marginTop: -2,
  },
  recenterGlyph: {
    color: PALETTE.secondary,
    fontSize: 17,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    elevation: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  locationPillText: {
    color: PALETTE.onSurface,
    fontSize: 12,
    fontWeight: '600',
  },
  markerWrap: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  markerCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    elevation: 6,
  },
  markerTeal: {
    backgroundColor: PALETTE.tertiaryContainer,
    borderColor: PALETTE.tertiary,
  },
  markerAmber: {
    backgroundColor: PALETTE.primaryContainer,
    borderColor: PALETTE.primary,
  },
  markerBlue: {
    backgroundColor: PALETTE.secondaryContainer,
    borderColor: PALETTE.secondary,
  },
  markerEmoji: { fontSize: 16 },
  etaPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(44, 51, 82, 0.92)',
  },
  etaText: { fontSize: 11, fontWeight: '700' },
  clientPinWrap: {
    position: 'absolute',
    top: 146,
    left: '50%',
    marginLeft: -22,
    alignItems: 'center',
  },
  clientHalo: {
    position: 'absolute',
    top: -10,
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 215, 155, 0.22)',
  },
  clientPin: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    borderWidth: 4,
    borderColor: PALETTE.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
  },
  clientPinEmoji: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 21,
    fontWeight: '700',
  },
  clientStem: {
    width: 10,
    height: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    marginTop: 2,
    opacity: 0.85,
  },
  sheetBody: {
    gap: 14,
    paddingBottom: 28,
  },
  headerBlock: { gap: 4 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepText: {
    color: PALETTE.secondary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  readyDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  readyText: {
    color: PALETTE.tertiary,
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    color: PALETTE.onSurface,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  addressBar: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainerLow,
  },
  addressLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  addressPin: { fontSize: 15 },
  addressText: {
    color: PALETTE.onSurface,
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  editLink: {
    color: PALETTE.secondary,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  cardsStack: { gap: 10 },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainerHigh,
    elevation: 2,
  },
  rowCardPressed: {
    backgroundColor: PALETTE.surfaceContainerHighest,
    transform: [{ scale: 0.99 }],
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  rowIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowEmoji: { fontSize: 20 },
  rowTextCol: { flex: 1, minWidth: 0 },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowTitle: {
    color: PALETTE.onSurface,
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
  },
  checkGlyph: {
    color: PALETTE.tertiary,
    fontSize: 14,
    fontWeight: '700',
  },
  rowSubtitle: {
    color: PALETTE.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  chevron: {
    color: PALETTE.outlineVariant,
    fontSize: 22,
    marginLeft: 8,
  },
  priceCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainerHigh,
    gap: 10,
    elevation: 2,
  },
  priceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  priceSub: {
    color: PALETTE.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  recBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
  },
  recBadgeText: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  stepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: PALETTE.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnGlyph: {
    color: PALETTE.onSurface,
    fontSize: 20,
    fontWeight: '600',
  },
  priceValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  priceValue: {
    color: PALETTE.primary,
    fontSize: 26,
    fontWeight: '700',
  },
  priceCurrency: {
    color: PALETTE.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(18, 26, 56, 0.65)',
  },
  trustIcon: { fontSize: 15 },
  trustText: {
    color: PALETTE.secondary,
    fontSize: 12,
    textAlign: 'center',
  },
  primaryCta: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 6,
  },
  primaryCtaPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  primaryCtaIcon: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 19,
    fontWeight: '700',
  },
  primaryCtaText: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 16,
    fontWeight: '700',
  },
  pressedScale: {
    transform: [{ scale: 0.94 }],
  },
});