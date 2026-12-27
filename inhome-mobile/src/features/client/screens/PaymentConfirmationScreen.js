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
import Svg, { Circle, Polygon } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  surfaceTint: '#ffba38',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outline: '#9e8e78',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  onPrimaryFixed: '#281900',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
};

const DEFAULT_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAzJPwmYGNxjng5zpYjqa9brh4lt544wPkZZtsZoNtYkS_i9qpJUQsHGXZyK0zK-lqqxvHAMAXojc6ttj3D47sDR8s_8yQIbTODbawhgSl8DggeDH5CyN01gHbDcdENiJY2oQQG3h_jRBHwuLd7rORNJaWyOXL22r0lcYTQr1Tka9l2F8uS0FcYuGyzJdvJlHwlJcP1R63HUdPOrC-fw1X_jjyoZCRZ49tXaZFn-2UhaY9ekIgnJlioi_eYZniP_R_n2_1pHme9ez9A';

const COPY = {
  fr: {
    headerTitle: 'Détails du règlement',
    heroTitle: 'Intervention terminée !',
    refLabel: 'Réf. #IH-8492',
    serviceCity: 'Plomberie Casablanca',
    role: 'Plombier Certifié',
    duration: '45 min',
    laborLabel: "Main d'œuvre (Tarif InHome Bid)",
    materialsLabel: 'Matériel & joints inclus',
    feeLabel: 'Frais de service plateforme',
    feeValue: '0 DH (Offert)',
    guaranteeLabel: 'Garantie InHome 100%',
    includedBadge: 'Incluse',
    totalLabel: 'Total à régler',
    totalSub: "Montant net validé par l'artisan",
    cashTitle: 'Paiement en Espèces (Cash)',
    cashSub: "Réglez directement l'artisan sur place",
    toPay: 'À régler',
    paid: 'Payé',
    teaser: 'Paiement direct sans commission • Reçu numérique par email',
    confirmCta: 'Confirmer le paiement',
    dispute: 'Signaler un problème ou contestation',
    confirmTitle: 'Paiement confirmé',
    confirmMsg: 'Merci ! Votre reçu numérique a été enregistré pour l’intervention #IH-8492.',
    disputeTitle: 'Signaler un problème',
    disputeMsg: 'Décrivez brièvement le souci constaté avec l’intervention.',
    helpTitle: 'Aide & Règlement',
    helpMsg: 'Aucun frais de plateforme ne s’applique sur ce règlement direct en espèces.',
  },
  ar: {
    headerTitle: 'تفاصيل الأداء',
    heroTitle: 'انتهى التدخل !',
    refLabel: 'مرجع #IH-8492',
    serviceCity: 'السباكة الدار البيضاء',
    role: 'سباك معتمد',
    duration: '45 د',
    laborLabel: 'اليد العاملة (عرض InHome)',
    materialsLabel: 'المواد والجوانات مشمولة',
    feeLabel: 'رسوم المنصة',
    feeValue: '0 درهم (مجاني)',
    guaranteeLabel: 'ضمان InHome 100%',
    includedBadge: 'مشمول',
    totalLabel: 'المجموع للأداء',
    totalSub: 'المبلغ الصافي المؤكد من طرف الحرفي',
    cashTitle: 'الدفع نقداً (Cash)',
    cashSub: 'أدِ للحرفي مباشرة في عين المكان',
    toPay: 'للأداء',
    paid: 'تم الأداء',
    teaser: 'دفع مباشر بدون عمولة • وصل رقمي عبر البريد الإلكتروني',
    confirmCta: 'تأكيد الأداء',
    dispute: 'الإبلاغ عن مشكل أو نزاع',
    confirmTitle: 'تم تأكيد الأداء',
    confirmMsg: 'شكراً! تم تسجيل الوصل الرقمي للتدخل #IH-8492.',
    disputeTitle: 'الإبلاغ عن مشكل',
    disputeMsg: 'صف باختصار المشكل الذي لاحظته أثناء التدخل.',
    helpTitle: 'المساعدة والأداء',
    helpMsg: 'لا توجد أي رسوم منصة على هذا الدفع المباشر نقداً.',
  },
};

export default function PaymentConfirmationScreen({ navigation, route }) {
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const offer = route?.params?.selectedOffer;
  const artisanName = offer?.name || 'Youssef Benali';
  const rating = offer?.rating ?? 4.9;
  const avatarUri = offer?.avatar || DEFAULT_AVATAR;
  const totalPrice = route?.params?.price ?? offer?.price ?? 80;
  const materialsPrice = route?.params?.materialsPrice ?? 0;

  const [isPaid, setIsPaid] = useState(false);

  const handleClose = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handleHelp = () => {
    Alert.alert(t.helpTitle, t.helpMsg, [{ text: 'OK' }]);
  };

  const handleConfirmPayment = () => {
    setIsPaid(true);
    Alert.alert(t.confirmTitle, t.confirmMsg, [
      {
        text: 'OK',
        onPress: () =>
          navigation?.navigate?.(ROUTES.REVIEW || ROUTES.MAP_HOME, {
            artisanName,
            price: totalPrice,
            lang: locale,
          }),
      },
    ]);
  };

  const handleDispute = () => {
    Alert.alert(t.disputeTitle, t.disputeMsg, [{ text: 'OK' }]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Atmospheric Background Zellige Watermark */}
      <View pointerEvents="none" style={styles.bgGlowTop} />
      <View pointerEvents="none" style={styles.bgGlowRight} />
      <View pointerEvents="none" style={styles.watermarkWrap}>
        <Svg width="320" height="320" viewBox="0 0 200 200">
          <Polygon
            points="100,0 125,75 200,100 125,125 100,200 75,125 0,100 75,75"
            fill="rgba(99, 244, 224, 0.04)"
          />
          <Polygon
            points="100,20 120,80 180,100 120,120 100,180 80,120 20,100 80,80"
            fill="none"
            stroke="rgba(99, 244, 224, 0.05)"
            strokeWidth="2"
          />
          <Circle cx="100" cy="100" r="45" fill="none" stroke="rgba(99, 244, 224, 0.04)" strokeWidth="1.5" />
        </Svg>
      </View>

      <SafeAreaView style={styles.safe}>
        {/* Top Navigation Header */}
        <View style={styles.topNav}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            onPress={handleClose}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.navIcon}>✕</Text>
          </Pressable>

          <Text style={styles.headerTitle}>{t.headerTitle}</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Aide"
            onPress={handleHelp}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.navIcon}>?</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Hero Verification Section */}
          <View style={styles.heroSection}>
            <View style={styles.heroHalo} />
            <View style={styles.heroOuterRing}>
              <View style={styles.heroInnerRing}>
                <Text style={styles.heroCheck}>✓</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>{t.heroTitle}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>{t.refLabel}</Text>
              <View style={styles.metaDot} />
              <Text style={styles.metaText}>{t.serviceCity}</Text>
            </View>
          </View>

          {/* Main Receipt Card */}
          <View style={styles.receiptCard}>
            {/* Artisan Profile Row */}
            <View style={styles.artisanRow}>
              <View style={styles.artisanLeft}>
                <View style={styles.avatarWrap}>
                  <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>✓</Text>
                  </View>
                </View>
                <View>
                  <Text style={styles.artisanName}>{artisanName}</Text>
                  <Text style={styles.artisanSub}>
                    {t.role} <Text style={styles.starBold}>★ {rating}</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.durationPill}>
                <View style={styles.durationDot} />
                <Text style={styles.durationText}>{t.duration}</Text>
              </View>
            </View>

            <View style={styles.dashedDivider} />

            {/* Breakdown Lines */}
            <View style={styles.breakdownStack}>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>{t.laborLabel}</Text>
                <Text style={styles.lineValueBold}>{totalPrice} DH</Text>
              </View>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>{t.materialsLabel}</Text>
                <Text style={styles.lineLabel}>{materialsPrice} DH</Text>
              </View>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>ⓘ {t.feeLabel}</Text>
                <Text style={styles.tealValue}>{t.feeValue}</Text>
              </View>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>🛡 {t.guaranteeLabel}</Text>
                <View style={styles.includedBadge}>
                  <Text style={styles.includedText}>{t.includedBadge}</Text>
                </View>
              </View>
            </View>

            <View style={styles.solidDivider} />

            {/* Total Row */}
            <View style={styles.totalRow}>
              <View>
                <Text style={styles.totalTitle}>{t.totalLabel}</Text>
                <Text style={styles.totalSub}>{t.totalSub}</Text>
              </View>
              <Text style={styles.totalAmount}>{totalPrice} DH</Text>
            </View>

            {/* Payment Method Box */}
            <Pressable
              onPress={() => setIsPaid((prev) => !prev)}
              style={styles.paymentBox}
            >
              <View style={styles.paymentLeft}>
                <View style={styles.paymentIconBox}>
                  <Text style={styles.paymentEmoji}>💵</Text>
                </View>
                <View style={styles.paymentTextCol}>
                  <Text style={styles.paymentTitle}>{t.cashTitle}</Text>
                  <Text style={styles.paymentSub}>{t.cashSub}</Text>
                </View>
              </View>
              <View style={[styles.statusBadge, isPaid && styles.statusBadgePaid]}>
                <Text style={[styles.statusBadgeText, isPaid && styles.statusBadgeTextPaid]}>
                  ✓ {isPaid ? t.paid : t.toPay}
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Guarantee Teaser */}
          <View style={styles.teaserPill}>
            <Text style={styles.teaserText}>🛡 {t.teaser}</Text>
          </View>
        </ScrollView>

        {/* Sticky Docked Footer */}
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={handleConfirmPayment}
            style={({ pressed }) => [styles.primaryCta, pressed && styles.pressedScale]}
          >
            <Text style={styles.primaryCtaText}>
              {t.confirmCta} ({totalPrice} DH) →
            </Text>
          </Pressable>

          <Pressable onPress={handleDispute} style={styles.disputeBtn}>
            <Text style={styles.disputeText}>{t.dispute}</Text>
          </Pressable>
        </View>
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
  bgGlowTop: {
    position: 'absolute',
    top: -80,
    left: '15%',
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.11)',
  },
  bgGlowRight: {
    position: 'absolute',
    top: 360,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.06)',
  },
  watermarkWrap: {
    position: 'absolute',
    top: 56,
    alignSelf: 'center',
  },
  topNav: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(44, 51, 82, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: { color: PALETTE.onSurfaceVariant, fontSize: 16, fontWeight: '700' },
  headerTitle: { color: 'rgba(214, 196, 172, 0.85)', fontSize: 14, fontWeight: '600' },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 132,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  heroHalo: {
    position: 'absolute',
    top: -6,
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.2)',
  },
  heroOuterRing: {
    width: 78,
    height: 78,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerLow,
    borderWidth: 2,
    borderColor: 'rgba(99, 244, 224, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInnerRing: {
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCheck: { color: PALETTE.tertiary, fontSize: 28, fontWeight: '800' },
  heroTitle: {
    color: PALETTE.onSurface,
    fontSize: 24,
    fontWeight: '700',
    marginTop: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 4,
  },
  metaText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(214, 196, 172, 0.5)',
  },
  receiptCard: {
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(44, 51, 82, 0.8)',
    elevation: 8,
  },
  artisanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  artisanLeft: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatarWrap: { width: 48, height: 48, position: 'relative' },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'rgba(99, 244, 224, 0.45)',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 19,
    height: 19,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '900' },
  artisanName: { color: PALETTE.onSurface, fontSize: 15, fontWeight: '700' },
  artisanSub: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '500', marginTop: 2 },
  starBold: { fontWeight: '700' },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHighest,
  },
  durationDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: PALETTE.tertiary },
  durationText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  dashedDivider: {
    marginVertical: 15,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: PALETTE.surfaceContainerHighest,
  },
  breakdownStack: { gap: 12 },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  lineLabel: { color: PALETTE.onSurfaceVariant, fontSize: 13, fontWeight: '500' },
  lineValueBold: { color: PALETTE.onSurface, fontSize: 15, fontWeight: '700' },
  tealValue: { color: PALETTE.tertiary, fontSize: 13, fontWeight: '600' },
  includedBadge: {
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.25)',
  },
  includedText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '600' },
  solidDivider: {
    marginVertical: 15,
    borderTopWidth: 1,
    borderColor: PALETTE.surfaceContainerHighest,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  totalTitle: { color: PALETTE.onSurface, fontSize: 18, fontWeight: '600' },
  totalSub: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 2 },
  totalAmount: { color: PALETTE.primary, fontSize: 28, fontWeight: '700' },
  paymentBox: {
    marginTop: 16,
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(44, 51, 82, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  paymentLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  paymentIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentEmoji: { fontSize: 19 },
  paymentTextCol: { flex: 1, minWidth: 0 },
  paymentTitle: { color: PALETTE.onSurface, fontSize: 13, fontWeight: '600' },
  paymentSub: { color: PALETTE.outline, fontSize: 11, marginTop: 2 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.35)',
  },
  statusBadgePaid: { backgroundColor: PALETTE.tertiary },
  statusBadgeText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '700' },
  statusBadgeTextPaid: { color: '#003731' },
  teaserPill: {
    alignSelf: 'center',
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(18, 26, 56, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(44, 51, 82, 0.45)',
  },
  teaserText: { color: PALETTE.onSurfaceVariant, fontSize: 11, textAlign: 'center' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 18,
    backgroundColor: 'rgba(9, 17, 47, 0.96)',
  },
  primaryCta: {
    height: 54,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  primaryCtaText: { color: PALETTE.onPrimaryFixed, fontSize: 16, fontWeight: '700' },
  disputeBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 4 },
  disputeText: { color: PALETTE.outline, fontSize: 12, fontWeight: '500' },
  pressedScale: { transform: [{ scale: 0.97 }] },
});