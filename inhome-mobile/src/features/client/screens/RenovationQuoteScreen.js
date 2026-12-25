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
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceContainerLowest: '#040b2a',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  surfaceBright: '#303757',
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  primary: '#ffd79b',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
};

const QUOTE_TIERS = [
  {
    id: 'complet',
    titleFr: 'Devis complet',
    titleAr: 'تقدير كامل',
    badgeFr: 'Optimal',
    badgeAr: 'الأفضل',
    subFr: 'Visite + métré + chiffrage sous 24h',
    subAr: 'زيارة + قياس + تسعير خلال 24 ساعة',
    price: 350,
    noteFr: 'Déductible des travaux',
    noteAr: 'يُخصم من تكلفة الأشغال',
    chipsFr: ['🛡 Garantie InHome 100%', '🚗 Déplacement inclus'],
    chipsAr: ['🛡 ضمان InHome 100%', '🚗 التنقل مشمول'],
    icon: '✓',
  },
  {
    id: 'express',
    titleFr: 'Devis express — visite rapide',
    titleAr: 'تقدير سريع — زيارة فورية',
    subFr: 'Évaluation 30 min sur place',
    subAr: 'تقييم 30 دقيقة في عين المكان',
    price: 268,
    icon: '⏱',
  },
  {
    id: 'remote',
    titleFr: 'Devis à distance',
    titleAr: 'تقدير عن بُعد',
    badgeFr: 'Économique',
    badgeAr: 'اقتصادي',
    subFr: 'Estimation sous 2h par photo/vidéo',
    subAr: 'تقدير خلال ساعتين بالصورة/الفيديو',
    price: 100,
    icon: '🎥',
  },
];

const COPY = {
  fr: {
    edit: 'Modifier',
    sitePin: 'Votre chantier',
    supplierPin: 'Comptoir BTP Racine',
    hubPill: 'Hub logistique à 1,4 km • Racine Nord',
    scopeTitle: 'Rénovation salle de bain',
    scopeSub: 'Intervention estimée à ~2 jours',
    sheetTitle: 'Formules de devis',
    proBadge: 'Pro Recommandé',
    sheetSub: 'Intervention gros œuvre & rénovation certifiée',
    assurance: "Paiement sécurisé après validation de l'artisan",
    terms: 'Conditions',
    cta: 'Trouver un prestataire',
  },
  ar: {
    edit: 'تعديل',
    sitePin: 'ورش عملك',
    supplierPin: 'ممون مواد البناء راسين',
    hubPill: 'مركز لوجستي على بعد 1.4 كلم • راسين',
    scopeTitle: 'تجديد الحمام',
    scopeSub: 'المدة المقدرة ~ يومين',
    sheetTitle: 'باقات التقدير',
    proBadge: 'موصى به',
    sheetSub: 'تدخل إصلاح وتجديد معتمد',
    assurance: 'دفع آمن بعد تأكيد الحرفي',
    terms: 'الشروط',
    cta: 'ابحث عن حرفي',
  },
};

function RenovationMapCanvas() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 390 370"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Pattern id="zelligeRenov" width="48" height="48" patternUnits="userSpaceOnUse">
          <Path
            d="M24 0 L28 14 L42 14 L31 22 L35 36 L24 28 L13 36 L17 22 L6 14 L20 14 Z"
            fill="#63f4e0"
            fillOpacity="0.05"
          />
          <Path
            d="M0 24 L14 20 L14 6 L22 17 L36 13 L28 24 L36 35 L22 31 L14 42 L14 28 Z"
            fill="#ffd79b"
            fillOpacity="0.04"
          />
        </Pattern>
        <LinearGradient id="routeGlow" x1="110" y1="215" x2="275" y2="145" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#ffb300" stopOpacity="0.9" />
          <Stop offset="100%" stopColor="#3fd7c4" stopOpacity="0.8" />
        </LinearGradient>
        <RadialGradient id="clientRadar" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#ffb300" stopOpacity="0.35" />
          <Stop offset="100%" stopColor="#ffb300" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Rect width="390" height="370" fill={PALETTE.surfaceContainerLowest} />
      <Rect width="390" height="370" fill="url(#zelligeRenov)" />

      {/* Midnight Road Network */}
      <Path d="M-20 80 Q 90 90, 180 50 T 410 70" stroke="#161e3c" strokeLinecap="round" strokeWidth="14" />
      <Path d="M60 -20 L95 190 L130 380" stroke="#161e3c" strokeLinecap="round" strokeWidth="12" />
      <Path d="M220 -20 L240 180 L290 380" stroke="#121a38" strokeLinecap="round" strokeWidth="18" />
      <Path d="M-10 240 C 90 230, 200 270, 400 220" stroke="#161e3c" strokeLinecap="round" strokeWidth="10" />
      <Path d="M110 215 L 275 145" stroke="#212847" strokeLinecap="round" strokeWidth="6" />

      {/* Supply Corridor */}
      <Path
        d="M110 215 C 160 210, 205 185, 275 145"
        stroke="url(#routeGlow)"
        strokeDasharray="6 6"
        strokeLinecap="round"
        strokeWidth="3.5"
        fill="none"
      />

      {/* Radar Glow */}
      <Circle cx="110" cy="215" r="34" fill="url(#clientRadar)" />

      {/* Nearby inactive markers */}
      <Circle cx="68" cy="130" r="14" fill="#161e3c" />
      <Circle cx="68" cy="130" r="5" fill="#bdc2ff" fillOpacity="0.7" />
      <Circle cx="330" cy="245" r="14" fill="#161e3c" />
      <Circle cx="330" cy="245" r="5" fill="#bdc2ff" fillOpacity="0.6" />
    </Svg>
  );
}

export default function RenovationQuoteScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [selectedTier, setSelectedTier] = useState('complet');

  const addressStreet =
    route?.params?.address?.street ||
    (typeof route?.params?.address === 'string'
      ? route.params.address
      : 'Avenue Marrakech, Imm. 14');
  const addressArea = route?.params?.address?.label
    ? `${route.params.address.label}, Casablanca`
    : 'Quartier Racine, Casablanca';

  const handleFindProvider = () => {
    const chosen = QUOTE_TIERS.find((x) => x.id === selectedTier) || QUOTE_TIERS[0];
    navigation?.navigate?.(ROUTES.SEARCH_MATCHING || ROUTES.MAP_HOME, {
      ...route?.params,
      tier: chosen.id,
      price: chosen.price,
      isRenovation: true,
      lang: locale,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Ambient Map Section */}
      <View style={styles.mapSection}>
        <RenovationMapCanvas />

        {/* Client Site Pin */}
        <View pointerEvents="none" style={styles.sitePinWrap}>
          <View style={styles.pinLabelPill}>
            <View style={styles.pinLiveDot} />
            <Text style={styles.sitePinLabel}>{t.sitePin}</Text>
          </View>
          <View style={styles.sitePinCircle}>
            <Text style={styles.sitePinEmoji}>⌂</Text>
          </View>
          <View style={styles.sitePinTail} />
        </View>

        {/* Supplier Pin */}
        <View pointerEvents="none" style={styles.supplierPinWrap}>
          <View style={styles.supplierLabelPill}>
            <Text style={styles.supplierLabel} numberOfLines={1}>
              🏪 {t.supplierPin}
            </Text>
          </View>
          <View style={styles.supplierCircle}>
            <Text style={styles.supplierEmoji}>🧱</Text>
          </View>
          <View style={styles.supplierTail} />
        </View>

        {/* Live Logistics Pill */}
        <View style={styles.logisticsPill}>
          <Text style={styles.logisticsText}>🚚 {t.hubPill}</Text>
        </View>

        {/* Floating Top Context Card */}
        <SafeAreaView style={styles.topSafe}>
          <View style={styles.topCard}>
            <View style={styles.topCardRow}>
              <View style={styles.topCardLeft}>
                <View style={styles.locIconCircle}>
                  <Text style={styles.locEmoji}>📍</Text>
                </View>
                <View style={styles.topTextCol}>
                  <Text style={styles.topTitle} numberOfLines={1}>
                    {addressStreet}
                  </Text>
                  <Text style={styles.topSub} numberOfLines={1}>
                    {addressArea}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => navigation?.navigate?.(ROUTES.LOCATION_PICKER, { lang: locale })}
                style={styles.modifyBtn}
              >
                <Text style={styles.modifyBtnText}>{t.edit}</Text>
              </Pressable>
            </View>

            <View style={styles.topDivider} />

            <View style={styles.topCardRow}>
              <View style={styles.topCardLeft}>
                <View style={styles.scopeIconCircle}>
                  <Text style={styles.scopeEmoji}>🛁</Text>
                </View>
                <View style={styles.topTextCol}>
                  <Text style={styles.topTitle} numberOfLines={1}>
                    {route?.params?.categoryLabel || t.scopeTitle}
                  </Text>
                  <Text style={styles.topSub} numberOfLines={1}>
                    {t.scopeSub}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => navigation?.goBack?.()}
                style={styles.editIconCircle}
              >
                <Text style={styles.editGlyph}>✎</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>

      {/* Bottom Sheet */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['60%', '86%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* Sheet Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.titleLine}>
              <Text style={styles.sheetTitle}>{t.sheetTitle}</Text>
              <View style={styles.proBadge}>
                <Text style={styles.proBadgeText}>{t.proBadge}</Text>
              </View>
            </View>
            <Text style={styles.sheetSub}>{t.sheetSub}</Text>
          </View>
          <View style={styles.verifiedCircle}>
            <Text style={styles.verifiedGlyph}>🛡</Text>
          </View>
        </View>

        {/* Tier Radio Stack */}
        <View style={styles.tiersStack}>
          {QUOTE_TIERS.map((tier) => {
            const isSelected = selectedTier === tier.id;
            const title = locale === 'ar' ? tier.titleAr : tier.titleFr;
            const sub = locale === 'ar' ? tier.subAr : tier.subFr;
            const badge = locale === 'ar' ? tier.badgeAr : tier.badgeFr;
            const note = locale === 'ar' ? tier.noteAr : tier.noteFr;
            const chips = locale === 'ar' ? tier.chipsAr : tier.chipsFr;

            return (
              <Pressable
                key={tier.id}
                onPress={() => setSelectedTier(tier.id)}
                style={[
                  styles.tierCard,
                  isSelected ? styles.tierCardSelected : styles.tierCardIdle,
                ]}
              >
                <View style={styles.tierMainRow}>
                  <View style={styles.tierLeft}>
                    <View
                      style={[
                        styles.tierIconCircle,
                        isSelected && styles.tierIconCircleSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.tierIconGlyph,
                          isSelected && styles.tierIconGlyphSelected,
                        ]}
                      >
                        {isSelected ? '✓' : tier.icon}
                      </Text>
                    </View>
                    <View style={styles.tierTextCol}>
                      <View style={styles.tierTitleLine}>
                        <Text
                          style={[
                            styles.tierTitle,
                            isSelected && styles.tierTitleSelected,
                          ]}
                          numberOfLines={2}
                        >
                          {title}
                        </Text>
                        {badge ? (
                          <View
                            style={[
                              styles.tierBadge,
                              tier.id === 'remote'
                                ? styles.tierBadgeTeal
                                : styles.tierBadgeGold,
                            ]}
                          >
                            <Text
                              style={[
                                styles.tierBadgeText,
                                tier.id === 'remote'
                                  ? styles.tierBadgeTextTeal
                                  : styles.tierBadgeTextGold,
                              ]}
                            >
                              {badge}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.tierSub}>{sub}</Text>
                    </View>
                  </View>

                  <View style={styles.priceCol}>
                    <View style={styles.priceLine}>
                      <Text style={[styles.priceValue, isSelected && styles.priceValueBig]}>
                        {tier.price}
                      </Text>
                      <Text style={[styles.priceUnit, isSelected && styles.priceUnitGold]}>
                        DH
                      </Text>
                    </View>
                    {note ? <Text style={styles.priceNote}>{note}</Text> : null}
                  </View>
                </View>

                {isSelected && chips?.length ? (
                  <View style={styles.chipsWrap}>
                    {chips.map((c, idx) => (
                      <View key={c} style={styles.trustChip}>
                        <Text
                          style={[
                            styles.trustChipText,
                            idx === 0 ? styles.trustChipSecondary : styles.trustChipTertiary,
                          ]}
                        >
                          {c}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* Assurance Note */}
        <View style={styles.assuranceBar}>
          <Text style={styles.assuranceText} numberOfLines={1}>
            ⓘ {t.assurance}
          </Text>
          <Text style={styles.termsLink}>{t.terms}</Text>
        </View>

        {/* Bottom CTA Row */}
        <View style={styles.ctaRow}>
          <Pressable
            accessibilityRole="button"
            onPress={handleFindProvider}
            style={({ pressed }) => [styles.primaryCta, pressed && styles.pressedScale]}
          >
            <Text style={styles.primaryCtaText}>{t.cta} →</Text>
          </Pressable>

          <Pressable
            accessibilityLabel="Filtres avancés"
            onPress={() => navigation?.navigate?.(ROUTES.PRICE_PROPOSAL, { lang: locale })}
            style={({ pressed }) => [styles.filterBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.filterGlyph}>⚙</Text>
          </Pressable>
        </View>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surfaceContainerLowest },
  mapSection: {
    height: 365,
    width: '100%',
    backgroundColor: PALETTE.surfaceContainerLowest,
    overflow: 'hidden',
  },
  topSafe: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 10 : 0,
    left: 12,
    right: 12,
    zIndex: 20,
  },
  topCard: {
    backgroundColor: 'rgba(22, 30, 60, 0.94)',
    borderRadius: 16,
    padding: 13,
    gap: 10,
    elevation: 10,
  },
  topCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  topCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  locIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scopeIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locEmoji: { fontSize: 15 },
  scopeEmoji: { fontSize: 15 },
  topTextCol: { flex: 1, minWidth: 0 },
  topTitle: { color: PALETTE.onSurface, fontSize: 13, fontWeight: '600' },
  topSub: { color: PALETTE.onSurfaceVariant, fontSize: 11 },
  modifyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  modifyBtnText: { color: PALETTE.secondary, fontSize: 12, fontWeight: '500' },
  topDivider: { height: 1, backgroundColor: 'rgba(44, 51, 82, 0.55)' },
  editIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editGlyph: { color: PALETTE.onSurfaceVariant, fontSize: 13 },
  sitePinWrap: {
    position: 'absolute',
    left: 60,
    top: 152,
    alignItems: 'center',
  },
  pinLabelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    marginBottom: 6,
    elevation: 6,
  },
  pinLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  sitePinLabel: { color: PALETTE.primary, fontSize: 11, fontWeight: '600' },
  sitePinCircle: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  sitePinEmoji: { color: PALETTE.onPrimaryContainer, fontSize: 22, fontWeight: '700' },
  sitePinTail: {
    width: 8,
    height: 8,
    backgroundColor: PALETTE.primaryContainer,
    transform: [{ rotate: '45deg' }],
    marginTop: -4,
  },
  supplierPinWrap: {
    position: 'absolute',
    right: 48,
    top: 98,
    alignItems: 'center',
  },
  supplierLabelPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    marginBottom: 5,
    maxWidth: 165,
  },
  supplierLabel: { color: PALETTE.onSurfaceVariant, fontSize: 11 },
  supplierCircle: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceBright,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  supplierEmoji: { fontSize: 17 },
  supplierTail: {
    width: 8,
    height: 8,
    backgroundColor: PALETTE.surfaceBright,
    transform: [{ rotate: '45deg' }],
    marginTop: -4,
  },
  logisticsPill: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    elevation: 6,
  },
  logisticsText: { color: PALETTE.onSurface, fontSize: 12 },
  sheetBody: {
    gap: 13,
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: { flex: 1, minWidth: 0 },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  sheetTitle: { color: PALETTE.onSurface, fontSize: 19, fontWeight: '700' },
  proBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(16, 35, 215, 0.45)',
  },
  proBadgeText: { color: PALETTE.secondary, fontSize: 11, fontWeight: '600' },
  sheetSub: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 2 },
  verifiedCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedGlyph: { fontSize: 15 },
  tiersStack: { gap: 10 },
  tierCard: {
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  tierCardSelected: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 2,
    borderColor: PALETTE.primaryContainer,
    elevation: 6,
  },
  tierCardIdle: {
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tierMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  tierLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  tierIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceBright,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  tierIconCircleSelected: {
    backgroundColor: PALETTE.primaryContainer,
  },
  tierIconGlyph: { color: PALETTE.onSurfaceVariant, fontSize: 13 },
  tierIconGlyphSelected: { color: PALETTE.onPrimaryContainer, fontWeight: '800' },
  tierTextCol: { flex: 1, minWidth: 0 },
  tierTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  tierTitle: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  tierTitleSelected: { fontSize: 16, fontWeight: '700' },
  tierBadge: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 999 },
  tierBadgeGold: { backgroundColor: 'rgba(255, 179, 0, 0.2)' },
  tierBadgeTeal: { backgroundColor: 'rgba(63, 215, 196, 0.2)' },
  tierBadgeText: { fontSize: 10, fontWeight: '700' },
  tierBadgeTextGold: { color: PALETTE.primaryFixedDim },
  tierBadgeTextTeal: { color: PALETTE.tertiary },
  tierSub: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 2 },
  priceCol: { alignItems: 'flex-end' },
  priceLine: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  priceValue: { color: PALETTE.onSurface, fontSize: 18, fontWeight: '700' },
  priceValueBig: { fontSize: 24 },
  priceUnit: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  priceUnitGold: { color: PALETTE.primary, fontWeight: '700' },
  priceNote: { color: PALETTE.onSurfaceVariant, fontSize: 10, marginTop: 2 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 2 },
  trustChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: PALETTE.surfaceContainer,
  },
  trustChipText: { fontSize: 12, fontWeight: '500' },
  trustChipSecondary: { color: PALETTE.secondary },
  trustChipTertiary: { color: PALETTE.tertiary },
  assuranceBar: {
    backgroundColor: 'rgba(22, 30, 60, 0.7)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  assuranceText: { color: PALETTE.onSurfaceVariant, fontSize: 12, flex: 1 },
  termsLink: { color: PALETTE.secondary, fontSize: 12, fontWeight: '600' },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 2,
  },
  primaryCta: {
    flex: 1,
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  primaryCtaText: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 16,
    fontWeight: '700',
  },
  filterBtn: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  filterGlyph: { color: PALETTE.onSurface, fontSize: 20 },
  pressedScale: { transform: [{ scale: 0.96 }] },
});