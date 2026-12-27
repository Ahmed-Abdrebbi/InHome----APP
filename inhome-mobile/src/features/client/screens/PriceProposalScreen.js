import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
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
  outline: '#9e8e78',
  outlineVariant: '#514532',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  primary: '#ffd79b',
  primaryFixed: '#ffdeac',
  primaryContainer: '#ffb300',
  onPrimaryFixed: '#281900',
  onPrimaryContainer: '#6b4900',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
};

const QUICK_CHIPS = [
  { value: '60', label: '60 DH', tag: '(Min)', tagTone: 'muted' },
  { value: '80', label: '80 DH', tag: '★ Suggéré', tagTone: 'primary' },
  { value: '120', label: '120 DH', tag: 'Express', tagTone: 'tertiary' },
];

const PAYMENT_OPTIONS = [
  {
    id: 'cash',
    titleFr: 'Espèces (Cash)',
    titleAr: 'نقداً (Cash)',
    badge: '0% frais',
    subFr: "Paiement direct à la fin de l'intervention",
    subAr: 'الدفع مباشرة بعد نهاية التدخل',
  },
  {
    id: 'card',
    titleFr: 'Carte / CMI',
    titleAr: 'بطاقة / CMI',
    badge: 'Sécurisé',
    subFr: 'Validation après confirmation du client',
    subAr: 'تأكيد بعد إتمام الخدمة',
  },
];

const COPY = {
  fr: {
    title: 'Proposer votre prix',
    bidBadge: 'InHome Bid',
    subtitle: 'Tarif libre sans frais cachés • Plomberie Casablanca',
    currency: 'MAD',
    homeService: 'À domicile',
    homeServiceSub: 'Artisan sur place',
    videoQuote: 'Devis vidéo',
    videoQuoteSub: 'Visio rapide',
    materialTitle: 'Prestataire apporte le matériel',
    materialSub: 'Joints, colle PVC, tuyauterie inclus',
    confirmCta: 'Confirmer la proposition',
  },
  ar: {
    title: 'اقترح سعرك',
    bidBadge: 'InHome Bid',
    subtitle: 'ثمن حر بدون رسوم خفية • سباكة الدار البيضاء',
    currency: 'MAD',
    homeService: 'في المنزل',
    homeServiceSub: 'حرفي في عين المكان',
    videoQuote: 'تقدير بالفيديو',
    videoQuoteSub: 'مكالمة سريعة',
    materialTitle: 'الحرفي يجلب المواد',
    materialSub: 'جوانات، لاصق PVC، أنابيب مشمولة',
    confirmCta: 'تأكيد الاقتراح',
  },
};

function ZelligePeekHeader() {
  return (
    <View pointerEvents="none" style={styles.peekHeader}>
      <Svg width={120} height={120} viewBox="0 0 100 100" style={styles.peekStar}>
        <Polygon
          points="50,0 62,38 100,50 62,62 50,100 38,62 0,50 38,38"
          fill={PALETTE.primaryFixed}
          opacity={0.12}
        />
        <Polygon
          points="50,15 59,41 85,50 59,59 50,85 41,59 15,50 41,41"
          fill={PALETTE.primaryFixed}
          opacity={0.07}
        />
      </Svg>
    </View>
  );
}

export default function PriceProposalScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const initialPrice = String(route?.params?.price ?? route?.params?.suggestedPrice ?? 80);
  const [priceStr, setPriceStr] = useState(initialPrice);
  const [serviceMode, setServiceMode] = useState('home'); // 'home' | 'video'
  const [paymentIndex, setPaymentIndex] = useState(0);
  const [includeMaterial, setIncludeMaterial] = useState(false);

  const cursorOpacity = useRef(new Animated.Value(1)).current;
  const thumbAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0.15, duration: 550, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 550, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [cursorOpacity]);

  useEffect(() => {
    Animated.timing(thumbAnim, {
      toValue: includeMaterial ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [includeMaterial, thumbAnim]);

  const numericPrice = useMemo(() => {
    const parsed = parseInt(priceStr, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  }, [priceStr]);

  const isValidPrice = numericPrice > 0;
  const payment = PAYMENT_OPTIONS[paymentIndex] || PAYMENT_OPTIONS[0];

  const appendDigit = (digit) => {
    setPriceStr((prev) => {
      if (prev.length >= 4) return prev;
      if (!prev || prev === '0') return digit;
      return `${prev}${digit}`;
    });
  };

  const backspaceDigit = () => {
    setPriceStr((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const clearPrice = () => setPriceStr('0');

  const handleClose = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.REQUEST_DETAILS, { lang: locale });
    }
  };

  const handleConfirm = () => {
    if (!isValidPrice) return;
    const payload = {
      ...route?.params,
      price: numericPrice,
      serviceMode,
      paymentMethod: payment.id,
      includeMaterial,
      lang: locale,
    };

    if (typeof route?.params?.onConfirmProposal === 'function') {
      route.params.onConfirmProposal(payload);
      navigation?.goBack?.();
      return;
    }

    navigation?.navigate?.(ROUTES.REQUEST_DETAILS, payload);
  };

  const thumbTranslateX = thumbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 26],
  });

  const subtitleText = route?.params?.categoryLabel
    ? `Tarif libre sans frais cachés • ${route.params.categoryLabel} Casablanca`
    : t.subtitle;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <SafeAreaView style={styles.topSafe}>
        <ZelligePeekHeader />
      </SafeAreaView>

      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['90%', '96%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextCol}>
            <View style={styles.titleLine}>
              <Text style={styles.title}>{t.title}</Text>
              <View style={styles.bidBadge}>
                <Text style={styles.bidBadgeText}>{t.bidBadge}</Text>
              </View>
            </View>
            <View style={styles.subLine}>
              <Text style={styles.verifiedGlyph}>✓</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitleText}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            onPress={handleClose}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.closeGlyph}>×</Text>
          </Pressable>
        </View>

        {/* Hero Price Display */}
        <View style={styles.priceHero}>
          <View style={styles.priceDisplayRow}>
            <Text style={styles.currencyLabel}>{t.currency}</Text>
            <Text style={styles.priceDisplay}>{numericPrice}</Text>
            <Animated.View style={[styles.caret, { opacity: cursorOpacity }]} />
          </View>
          <View style={styles.accentUnderline} />

          {/* Quick Suggested Price Chips */}
          <View style={styles.chipsRow}>
            {QUICK_CHIPS.map((chip) => {
              const selected = priceStr === chip.value;
              return (
                <Pressable
                  key={chip.value}
                  onPress={() => setPriceStr(chip.value)}
                  style={[
                    styles.quickChip,
                    selected && styles.quickChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.quickChipLabel,
                      selected && styles.quickChipLabelSelected,
                    ]}
                  >
                    {chip.label}{' '}
                    <Text
                      style={[
                        styles.quickChipTag,
                        chip.tagTone === 'primary' && styles.tagPrimary,
                        chip.tagTone === 'tertiary' && styles.tagTertiary,
                      ]}
                    >
                      {chip.tag}
                    </Text>
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Service Mode Toggles */}
        <View style={styles.modesGrid}>
          <Pressable
            onPress={() => setServiceMode('home')}
            style={[
              styles.modeCard,
              serviceMode === 'home' ? styles.modeCardActive : styles.modeCardInactive,
            ]}
          >
            <View style={styles.modeLeft}>
              <View
                style={[
                  styles.modeIconBox,
                  serviceMode === 'home' && styles.modeIconBoxActive,
                ]}
              >
                <Text style={styles.modeEmoji}>🛠</Text>
              </View>
              <View style={styles.modeTextCol}>
                <Text
                  style={[
                    styles.modeTitle,
                    serviceMode !== 'home' && styles.modeTitleMuted,
                  ]}
                  numberOfLines={1}
                >
                  {t.homeService}
                </Text>
                <Text
                  style={[
                    styles.modeSub,
                    serviceMode === 'home' ? styles.modeSubActive : styles.modeSubMuted,
                  ]}
                  numberOfLines={1}
                >
                  {t.homeServiceSub}
                </Text>
              </View>
            </View>
            {serviceMode === 'home' ? (
              <View style={styles.modeCheck}>
                <Text style={styles.modeCheckGlyph}>✓</Text>
              </View>
            ) : (
              <View style={styles.modeRing} />
            )}
          </Pressable>

          <Pressable
            onPress={() => setServiceMode('video')}
            style={[
              styles.modeCard,
              serviceMode === 'video' ? styles.modeCardActive : styles.modeCardInactive,
            ]}
          >
            <View style={styles.modeLeft}>
              <View
                style={[
                  styles.modeIconBox,
                  serviceMode === 'video' && styles.modeIconBoxActive,
                ]}
              >
                <Text style={styles.modeEmoji}>🎥</Text>
              </View>
              <View style={styles.modeTextCol}>
                <Text
                  style={[
                    styles.modeTitle,
                    serviceMode !== 'video' && styles.modeTitleMuted,
                  ]}
                  numberOfLines={1}
                >
                  {t.videoQuote}
                </Text>
                <Text
                  style={[
                    styles.modeSub,
                    serviceMode === 'video' ? styles.modeSubActive : styles.modeSubMuted,
                  ]}
                  numberOfLines={1}
                >
                  {t.videoQuoteSub}
                </Text>
              </View>
            </View>
            {serviceMode === 'video' ? (
              <View style={styles.modeCheck}>
                <Text style={styles.modeCheckGlyph}>✓</Text>
              </View>
            ) : (
              <View style={styles.modeRing} />
            )}
          </Pressable>
        </View>

        {/* Payment Method Row */}
        <Pressable
          onPress={() => setPaymentIndex((i) => (i + 1) % PAYMENT_OPTIONS.length)}
          style={({ pressed }) => [styles.infoCard, pressed && styles.infoCardPressed]}
        >
          <View style={styles.infoLeft}>
            <View style={styles.paymentIconBox}>
              <Text style={styles.paymentEmoji}>💵</Text>
            </View>
            <View style={styles.infoTextCol}>
              <View style={styles.paymentTitleRow}>
                <Text style={styles.infoTitle}>
                  {locale === 'ar' ? payment.titleAr : payment.titleFr}
                </Text>
                <View style={styles.feeBadge}>
                  <Text style={styles.feeBadgeText}>{payment.badge}</Text>
                </View>
              </View>
              <Text style={styles.infoSub} numberOfLines={1}>
                {locale === 'ar' ? payment.subAr : payment.subFr}
              </Text>
            </View>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        {/* Material Inclusion Toggle Row */}
        <Pressable
          onPress={() => setIncludeMaterial((v) => !v)}
          style={styles.infoCard}
        >
          <View style={styles.infoLeft}>
            <View style={styles.materialIconBox}>
              <Text style={styles.materialEmoji}>🧰</Text>
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoTitle} numberOfLines={1}>
                {t.materialTitle}
              </Text>
              <Text style={styles.infoSub} numberOfLines={1}>
                {t.materialSub}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.switchTrack,
              includeMaterial && styles.switchTrackActive,
            ]}
          >
            <Animated.View
              style={[
                styles.switchThumb,
                { transform: [{ translateX: thumbTranslateX }] },
              ]}
            />
          </View>
        </Pressable>

        {/* Primary CTA */}
        <Pressable
          accessibilityRole="button"
          disabled={!isValidPrice}
          onPress={handleConfirm}
          style={({ pressed }) => [
            styles.confirmBtn,
            !isValidPrice && styles.confirmBtnDisabled,
            pressed && isValidPrice && styles.confirmBtnPressed,
          ]}
        >
          <Text style={styles.confirmText}>{t.confirmCta}</Text>
          <View style={styles.confirmTag}>
            <Text style={styles.confirmTagText}>{numericPrice} DH</Text>
          </View>
        </Pressable>

        {/* Dark Numeric Mobile Keypad */}
        <View style={styles.keypadGrid}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <Pressable
              key={digit}
              onPress={() => appendDigit(digit)}
              style={({ pressed }) => [styles.keyBtn, pressed && styles.keyBtnPressed]}
            >
              <Text style={styles.keyText}>{digit}</Text>
            </Pressable>
          ))}

          <Pressable
            onPress={clearPrice}
            style={({ pressed }) => [styles.keyBtnUtility, pressed && styles.keyBtnPressed]}
          >
            <Text style={styles.keyUtilityText}>C</Text>
          </Pressable>

          <Pressable
            onPress={() => appendDigit('0')}
            style={({ pressed }) => [styles.keyBtn, pressed && styles.keyBtnPressed]}
          >
            <Text style={styles.keyText}>0</Text>
          </Pressable>

          <Pressable
            onPress={backspaceDigit}
            style={({ pressed }) => [styles.keyBtnUtility, pressed && styles.keyBtnPressed]}
          >
            <Text style={styles.keyBackspaceText}>⌫</Text>
          </Pressable>
        </View>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PALETTE.surfaceContainerLowest,
  },
  topSafe: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 8 : 0,
  },
  peekHeader: {
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.75,
  },
  peekStar: {
    marginTop: 8,
  },
  sheetBody: {
    gap: 12,
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    color: PALETTE.onSurface,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
  },
  bidBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 215, 155, 0.12)',
  },
  bidBadgeText: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  subLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  verifiedGlyph: {
    color: PALETTE.tertiary,
    fontSize: 12,
    fontWeight: '700',
  },
  subtitle: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    flex: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeGlyph: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 20,
    lineHeight: 22,
  },
  priceHero: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  priceDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 8,
  },
  currencyLabel: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 18,
    fontWeight: '600',
  },
  priceDisplay: {
    color: PALETTE.onSurface,
    fontSize: 46,
    lineHeight: 54,
    fontWeight: '800',
  },
  caret: {
    width: 3.5,
    height: 36,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    marginLeft: 2,
  },
  accentUnderline: {
    width: 192,
    height: 2,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    marginTop: 6,
    marginBottom: 10,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
  },
  quickChipSelected: {
    backgroundColor: 'rgba(255, 215, 155, 0.16)',
  },
  quickChipLabel: {
    color: PALETTE.onSurface,
    fontSize: 12,
    fontWeight: '500',
  },
  quickChipLabelSelected: {
    color: PALETTE.primary,
    fontWeight: '700',
  },
  quickChipTag: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 10,
  },
  tagPrimary: {
    color: PALETTE.primary,
    fontWeight: '700',
  },
  tagTertiary: {
    color: PALETTE.tertiary,
    fontWeight: '600',
  },
  modesGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  modeCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  modeCardActive: {
    backgroundColor: PALETTE.surfaceContainer,
  },
  modeCardInactive: {
    backgroundColor: 'rgba(4, 11, 42, 0.65)',
  },
  modeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  modeIconBox: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeIconBoxActive: {
    backgroundColor: 'rgba(255, 215, 155, 0.15)',
  },
  modeEmoji: { fontSize: 15 },
  modeTextCol: { flex: 1, minWidth: 0 },
  modeTitle: {
    color: PALETTE.onSurface,
    fontSize: 13,
    fontWeight: '600',
  },
  modeTitleMuted: {
    color: PALETTE.onSurfaceVariant,
    fontWeight: '500',
  },
  modeSub: { fontSize: 10, marginTop: 1 },
  modeSubActive: { color: PALETTE.primary },
  modeSubMuted: { color: PALETTE.outline },
  modeCheck: {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeCheckGlyph: {
    color: PALETTE.onPrimaryFixed,
    fontSize: 10,
    fontWeight: '800',
  },
  modeRing: {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
  },
  infoCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoCardPressed: {
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
    minWidth: 0,
  },
  paymentIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(63, 215, 196, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentEmoji: { fontSize: 17 },
  materialIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  materialEmoji: { fontSize: 17 },
  infoTextCol: { flex: 1, minWidth: 0 },
  paymentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoTitle: {
    color: PALETTE.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  feeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(99, 244, 224, 0.12)',
  },
  feeBadgeText: {
    color: PALETTE.tertiary,
    fontSize: 10,
    fontWeight: '700',
  },
  infoSub: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    marginTop: 2,
  },
  chevron: {
    color: PALETTE.outline,
    fontSize: 20,
  },
  switchTrack: {
    width: 50,
    height: 26,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    justifyContent: 'center',
  },
  switchTrackActive: {
    backgroundColor: PALETTE.secondaryContainer,
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: PALETTE.onSurface,
  },
  confirmBtn: {
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 6,
  },
  confirmBtnDisabled: {
    opacity: 0.6,
  },
  confirmBtnPressed: {
    transform: [{ scale: 0.98 }],
  },
  confirmText: {
    color: PALETTE.onPrimaryFixed,
    fontSize: 17,
    fontWeight: '700',
  },
  confirmTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(40, 25, 0, 0.15)',
  },
  confirmTagText: {
    color: PALETTE.onPrimaryFixed,
    fontSize: 13,
    fontWeight: '700',
  },
  keypadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  keyBtn: {
    width: '31.5%',
    height: 48,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBtnUtility: {
    width: '31.5%',
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(22, 30, 60, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBtnPressed: {
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  keyText: {
    color: PALETTE.onSurface,
    fontSize: 21,
    fontWeight: '600',
  },
  keyUtilityText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    fontWeight: '600',
  },
  keyBackspaceText: {
    color: PALETTE.onSurface,
    fontSize: 18,
  },
  pressedScale: {
    transform: [{ scale: 0.94 }],
  },
});