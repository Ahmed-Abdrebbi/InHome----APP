import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Pattern,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import clientApi from '../api/clientApi';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceDim: '#09112f',
  surfaceContainerLowest: '#040b2a',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outline: '#9e8e78',
  outlineVariant: '#514532',
  primary: '#ffd79b',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimary: '#432c00',
  tertiary: '#63f4e0',
  onTertiary: '#003731',
  error: '#ffb4ab',
};

const DEFAULT_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAMN_UUaasn6YyYFbvdUDAwCBr5I-NpSs-KSJsmnunpyYPJ2RCdpztEDoqNmImRY6gI47MgVy4C1V3a2xGU1KaAWuV4Xo2r9xChzSgJBNiPe93DXDbRNNLDHwhyzdAybz-g9V2pZlmxJ1zDT0wpWGDjtXhqq9fgRlHZUXtLLU8wRFgLqh5CXdqhcmdbYXVhTTpF3qmYgInB563LqJj0a-fv6WzFCiPp8AcbPTniGXo9V9mBbCcmNkZiBrSDaQG8keyzPzPRGcUmRHVi';

const ROUTE_D =
  'M 110 185 C 130 185, 175 180, 185 200 C 198 225, 192 278, 222 290 C 248 300, 275 305, 275 338';

const COPY = {
  fr: {
    statusPrefix: 'Artisan en route •',
    etaTime: 'Arrivée 14:25',
    homeLabel: 'Votre domicile',
    artisanTag: 'Youssef • 4 min',
    distTag: '(1.1 km)',
    role: 'Plombier Certifié',
    reviewsSuffix: 'avis',
    codeTitle: "Code d'arrivée sécurisé",
    codeSub: "À communiquer à l'artisan sur place",
    agreedPrefix: 'Tarif convenu :',
    cashLabel: 'Paiement en espèces (Cash)',
    freeFee: '0% frais',
    guarantee: 'Garantie InHome 100% • Paiement direct après validation des travaux',
    cancelAction: "Annuler l'intervention",
    cancelTitle: "Annuler l'intervention",
    cancelMsg: "Voulez-vous vraiment annuler l'intervention en cours avec Youssef Benali ?",
    cancelKeep: 'Garder',
    cancelConfirm: 'Confirmer',
    sosTitle: 'Assistance InHome',
    sosMsg: 'Besoin d’aide urgente ? Notre équipe support Maroc est disponible 24/7.',
  },
  ar: {
    statusPrefix: 'الحرفي في الطريق •',
    etaTime: 'الوصول 14:25',
    homeLabel: 'منزلك',
    artisanTag: 'يوسف • 4 د',
    distTag: '(1.1 كلم)',
    role: 'سباك معتمد',
    reviewsSuffix: 'تقييم',
    codeTitle: 'رمز الوصول الآمن',
    codeSub: 'أعطه للحرفي عند وصوله',
    agreedPrefix: 'الثمن المتفق عليه :',
    cashLabel: 'الدفع نقداً (Cash)',
    freeFee: '0% رسوم',
    guarantee: 'ضمان InHome 100% • الدفع مباشرة بعد تأكيد الأشغال',
    cancelAction: 'إلغاء التدخل',
    cancelTitle: 'إلغاء التدخل',
    cancelMsg: 'هل تريد حقاً إلغاء التدخل الجاري مع يوسف بنعلي؟',
    cancelKeep: 'الإبقاء',
    cancelConfirm: 'تأكيد',
    sosTitle: 'مساعدة InHome',
    sosMsg: 'تحتاج مساعدة عاجلة؟ فريق الدعم متوفر 24/7.',
  },
};

function RacineTrackingMap({ dashOffset, showTraffic }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 390 475"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Pattern id="zelligeTrack" width="48" height="48" patternUnits="userSpaceOnUse">
          <Path
            d="M24 0 L31 7 L31 17 L24 24 L17 17 L17 7 Z M24 24 L31 31 L31 41 L24 48 L17 41 L17 31 Z M0 24 L7 17 L17 17 L24 24 L17 31 L7 31 Z M48 24 L41 17 L31 17 L24 24 L31 31 L41 31 Z"
            fill="none"
            stroke="#212847"
            strokeWidth="0.75"
            opacity="0.35"
          />
          <Polygon
            points="24,14 26.5,21.5 34,24 26.5,26.5 24,34 21.5,26.5 14,24 21.5,21.5"
            fill="#161e3c"
            opacity="0.25"
          />
        </Pattern>
        <LinearGradient id="routeGrad" x1="110" y1="170" x2="282" y2="330" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#63f4e0" />
          <Stop offset="55%" stopColor="#3fd7c4" />
          <Stop offset="100%" stopColor="#ffb300" />
        </LinearGradient>
      </Defs>

      <Rect width="390" height="475" fill="#09112f" />
      <Rect width="390" height="475" fill="url(#zelligeTrack)" />

      {/* Urban Land Parcels */}
      <Path d="M -10 60 L 95 40 L 80 140 L -20 155 Z" fill="#101a38" stroke="#161e3c" strokeWidth="1.2" />
      <Path d="M 115 35 L 250 20 L 235 125 L 105 135 Z" fill="#121a38" stroke="#161e3c" strokeWidth="1.2" />
      <Path d="M 270 15 L 410 -5 L 395 110 L 255 120 Z" fill="#101a38" stroke="#161e3c" strokeWidth="1.2" />
      <Path d="M -20 180 L 75 165 L 55 295 L -35 285 Z" fill="#121a38" stroke="#161e3c" strokeWidth="1.2" />
      <Path d="M 100 160 L 230 148 L 210 270 L 80 280 Z" fill="#141f4a" stroke="#1b2a63" strokeWidth="1.2" />
      <Path d="M 255 142 L 390 128 L 370 260 L 235 265 Z" fill="#101a38" stroke="#161e3c" strokeWidth="1.2" />
      <Path d="M 70 305 L 195 295 L 180 430 L 40 435 Z" fill="#101a38" stroke="#161e3c" strokeWidth="1.2" />
      <Path d="M 225 288 L 360 275 L 340 440 L 205 435 Z" fill="#121a38" stroke="#161e3c" strokeWidth="1.2" />

      {/* Roads */}
      <Path d="M -40 20 L 430 80" fill="none" stroke="#212847" strokeWidth="14" strokeLinecap="round" />
      <Path d="M 70 -20 L 360 490" fill="none" stroke="#212847" strokeWidth="16" />
      <Path d="M -20 160 L 410 135" fill="none" stroke="#1b2a63" strokeWidth="11" />
      <Path d="M -20 288 L 410 268" fill="none" stroke="#1b2a63" strokeWidth="10" />
      <Path d="M 85 140 L 60 460" fill="none" stroke="#1b2a63" strokeWidth="9" />
      <Path d="M 238 125 L 210 460" fill="none" stroke="#1b2a63" strokeWidth="10" />

      {/* Optional Traffic Overlay */}
      {showTraffic ? (
        <>
          <Path d="M -20 160 L 185 148" fill="none" stroke="#ffb300" strokeWidth="4" opacity="0.85" />
          <Path d="M 185 200 L 195 280" fill="none" stroke="#63f4e0" strokeWidth="4" opacity="0.85" />
        </>
      ) : null}

      {/* Street Labels */}
      <SvgText x="260" y="70" fill="#514532" fontSize="9" fontWeight="600" letterSpacing="1">
        BD D'ANFA
      </SvgText>
      <SvgText
        x="145"
        y="250"
        fill="#514532"
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="1.2"
        transform="rotate(59 145 250)"
      >
        BD ZERKTOUNI
      </SvgText>
      <SvgText x="110" y="152" fill="#9e8e78" fontSize="8" fontWeight="500">
        Rue Ahmed El Mejjati
      </SvgText>
      <SvgText x="85" y="280" fill="#514532" fontSize="8" fontWeight="500">
        Rue Jean Jaurès
      </SvgText>

      {/* Route Glow + Core + Animated Dashes */}
      <Path d={ROUTE_D} fill="none" stroke="url(#routeGrad)" strokeWidth="9" strokeLinecap="round" opacity="0.3" />
      <Path d={ROUTE_D} fill="none" stroke="url(#routeGrad)" strokeWidth="4.5" strokeLinecap="round" />
      <AnimatedPath
        d={ROUTE_D}
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeDasharray="6,6"
        strokeDashoffset={dashOffset}
        opacity="0.85"
      />
    </Svg>
  );
}

export default function JobTrackingScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const offer = route?.params?.selectedOffer;
  const artisanName = offer?.name || 'Youssef Benali';
  const rating = offer?.rating ?? 4.9;
  const reviewsCount = offer?.missions ?? 142;
  const price = route?.params?.price ?? offer?.price ?? 80;
  const avatarUri = offer?.avatar || DEFAULT_AVATAR;
  const codeDigits = useMemo(() => {
    const raw = String(route?.params?.arrivalCode || '4829').padEnd(4, '0').slice(0, 4);
    return raw.split('');
  }, [route?.params?.arrivalCode]);

  const [showTraffic, setShowTraffic] = useState(true);
  const dashAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const jobId = route?.params?.jobId || route?.params?.bookingId;
    if (!jobId) return;
    clientApi.getBookingById(jobId).catch(() => {});
    clientApi.getWorkerLocation(jobId).catch(() => {});
  }, [route?.params?.jobId, route?.params?.bookingId]);

  useEffect(() => {
    const dashLoop = Animated.loop(
      Animated.timing(dashAnim, {
        toValue: -40,
        duration: 1400,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.55,
          duration: 1100,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    dashLoop.start();
    pulseLoop.start();
    return () => {
      dashLoop.stop();
      pulseLoop.stop();
    };
  }, [dashAnim, pulseAnim]);

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handleCall = () => {
    Linking.openURL('tel:+212600000000').catch(() => {});
  };

  const handleChat = () => {
    navigation?.navigate?.(ROUTES.CHAT || ROUTES.MAP_HOME, {
      artisanName,
      lang: locale,
    });
  };

  const handleSos = () => {
    Alert.alert(t.sosTitle, t.sosMsg, [{ text: 'OK' }]);
  };

  const handleCancelJob = () => {
    Alert.alert(t.cancelTitle, t.cancelMsg, [
      { text: t.cancelKeep, style: 'cancel' },
      {
        text: t.cancelConfirm,
        style: 'destructive',
        onPress: () => navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale }),
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top Map Section */}
      <View style={styles.mapSection}>
        <RacineTrackingMap dashOffset={dashAnim} showTraffic={showTraffic} />

        {/* Floating Map Header Controls */}
        <SafeAreaView style={styles.topSafe}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retour"
              onPress={handleBack}
              style={({ pressed }) => [styles.topCircleBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.backGlyph}>←</Text>
            </Pressable>

            <View style={styles.statusPill}>
              <View style={styles.tealDot} />
              <Text style={styles.statusText} numberOfLines={1}>
                {t.statusPrefix} <Text style={styles.statusEta}>{t.etaTime}</Text>
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Assistance InHome"
              onPress={handleSos}
              style={({ pressed }) => [styles.topCircleBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.shieldGlyph}>🛡</Text>
            </Pressable>
          </View>
        </SafeAreaView>

        {/* Live Artisan Marker */}
        <View pointerEvents="none" style={styles.artisanPinWrap}>
          <View style={styles.artisanTag}>
            <View style={styles.tealDotSmall} />
            <Text style={styles.artisanTagText}>
              {t.artisanTag} <Text style={styles.artisanDist}>{t.distTag}</Text>
            </Text>
          </View>
          <View style={styles.pinHaloCenter}>
            <Animated.View
              style={[
                styles.haloRing,
                styles.haloTeal,
                { transform: [{ scale: pulseAnim }] },
              ]}
            />
            <View style={styles.artisanPinCircle}>
              <Text style={styles.artisanPinEmoji}>🔧</Text>
            </View>
          </View>
        </View>

        {/* Home Location Pin */}
        <View pointerEvents="none" style={styles.homePinWrap}>
          <View style={styles.homeTag}>
            <View style={styles.goldDotSmall} />
            <Text style={styles.homeTagText}>{t.homeLabel}</Text>
          </View>
          <View style={styles.pinHaloCenter}>
            <Animated.View
              style={[
                styles.haloRing,
                styles.haloGold,
                { transform: [{ scale: pulseAnim }] },
              ]}
            />
            <View style={styles.homePinCircle}>
              <Text style={styles.homePinEmoji}>⌂</Text>
            </View>
          </View>
        </View>

        {/* Right Utility Rail */}
        <View style={styles.rightRail}>
          <Pressable
            accessibilityLabel="Recentrer"
            onPress={() => setShowTraffic(true)}
            style={({ pressed }) => [styles.railBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.railIcon}>◎</Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Afficher le trafic"
            onPress={() => setShowTraffic((v) => !v)}
            style={({ pressed }) => [styles.railBtn, pressed && styles.pressedScale]}
          >
            <Text style={[styles.railIcon, showTraffic && { color: PALETTE.tertiary }]}>🚦</Text>
          </Pressable>
        </View>
      </View>

      {/* Docked Bottom Sheet */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['46%', '64%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* 1. Artisan Header Row */}
        <View style={styles.profileRow}>
          <View style={styles.profileLeft}>
            <View style={styles.avatarWrap}>
              <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedGlyph}>✓</Text>
              </View>
            </View>
            <View style={styles.profileTextCol}>
              <Text style={styles.artisanName} numberOfLines={1}>
                {artisanName}
              </Text>
              <Text style={styles.metaLine} numberOfLines={1}>
                {t.role} •{' '}
                <Text style={styles.ratingText}>{rating} ★</Text>{' '}
                <Text style={styles.reviewsText}>
                  ({reviewsCount} {t.reviewsSuffix})
                </Text>
              </Text>
            </View>
          </View>

          <View style={styles.contactCluster}>
            <Pressable
              accessibilityLabel="Messagerie"
              onPress={handleChat}
              style={({ pressed }) => [styles.chatBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.chatGlyph}>💬</Text>
              <View style={styles.unreadDot} />
            </Pressable>
            <Pressable
              accessibilityLabel="Appeler"
              onPress={handleCall}
              style={({ pressed }) => [styles.callBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.callGlyph}>📞</Text>
            </Pressable>
          </View>
        </View>

        {/* 2. Security Arrival Code Card */}
        <View style={styles.codeCard}>
          <View style={styles.codeLeft}>
            <View style={styles.codeTitleRow}>
              <Text style={styles.lockGlyph}>🔒</Text>
              <Text style={styles.codeTitle}>{t.codeTitle}</Text>
            </View>
            <Text style={styles.codeSub}>{t.codeSub}</Text>
          </View>
          <View style={styles.digitsRow}>
            {codeDigits.map((d, idx) => (
              <View key={`${d}-${idx}`} style={styles.digitBox}>
                <Text style={styles.digitText}>{d}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 3. Agreed Price Card */}
        <View style={styles.priceCard}>
          <View style={styles.priceLeft}>
            <View style={styles.priceIconBox}>
              <Text style={styles.priceIconGlyph}>🔧</Text>
            </View>
            <View>
              <Text style={styles.priceTitle}>
                {t.agreedPrefix} {price} DH
              </Text>
              <Text style={styles.priceSub}>{t.cashLabel}</Text>
            </View>
          </View>
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>{t.freeFee}</Text>
          </View>
        </View>

        {/* 4. Guarantee Note */}
        <Text style={styles.guaranteeText}>🛡 {t.guarantee}</Text>

        {/* 5. Cancel Intervention */}
        <Pressable
          accessibilityRole="button"
          onPress={handleCancelJob}
          style={styles.cancelBtn}
        >
          <Text style={styles.cancelText}>{t.cancelAction}</Text>
        </Pressable>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surfaceDim },
  mapSection: {
    height: 475,
    width: '100%',
    backgroundColor: PALETTE.surfaceContainerLowest,
    overflow: 'hidden',
  },
  topSafe: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 10 : 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  topBar: {
    paddingHorizontal: 14,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  topCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  backGlyph: { color: PALETTE.onSurface, fontSize: 20, fontWeight: '600' },
  shieldGlyph: { fontSize: 16 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.35)',
    elevation: 8,
  },
  tealDot: {
    width: 9,
    height: 9,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  statusText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '500' },
  statusEta: { color: PALETTE.tertiary, fontWeight: '700' },
  artisanPinWrap: { position: 'absolute', left: 54, top: 148, alignItems: 'center', zIndex: 15 },
  artisanTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(22, 30, 60, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.45)',
    marginBottom: 4,
    elevation: 8,
  },
  tealDotSmall: { width: 7, height: 7, borderRadius: 999, backgroundColor: PALETTE.tertiary },
  artisanTagText: { color: PALETTE.onSurface, fontSize: 11, fontWeight: '700' },
  artisanDist: { color: PALETTE.onSurfaceVariant, fontWeight: '400' },
  pinHaloCenter: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  haloRing: { position: 'absolute', width: 40, height: 40, borderRadius: 999 },
  haloTeal: { backgroundColor: 'rgba(99, 244, 224, 0.22)' },
  haloGold: { backgroundColor: 'rgba(255, 179, 0, 0.22)' },
  artisanPinCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    borderWidth: 2,
    borderColor: PALETTE.surfaceDim,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  artisanPinEmoji: { fontSize: 16 },
  homePinWrap: { position: 'absolute', left: 238, top: 298, alignItems: 'center', zIndex: 15 },
  homeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
    marginBottom: 4,
    elevation: 8,
  },
  goldDotSmall: { width: 6, height: 6, borderRadius: 999, backgroundColor: PALETTE.primaryContainer },
  homeTagText: { color: PALETTE.primary, fontSize: 10, fontWeight: '600' },
  homePinCircle: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    borderWidth: 2,
    borderColor: PALETTE.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  homePinEmoji: { color: PALETTE.onPrimary, fontSize: 18, fontWeight: '700' },
  rightRail: { position: 'absolute', right: 14, bottom: 26, gap: 10, zIndex: 20 },
  railBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  railIcon: { color: PALETTE.onSurface, fontSize: 18 },
  sheetBody: { gap: 10, paddingBottom: 22 },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  profileLeft: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, minWidth: 0 },
  avatarWrap: { width: 50, height: 50, position: 'relative' },
  avatarImg: {
    width: 50,
    height: 50,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: PALETTE.surfaceContainerHighest,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedGlyph: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '900' },
  profileTextCol: { flex: 1, minWidth: 0 },
  artisanName: { color: PALETTE.onSurface, fontSize: 18, fontWeight: '700' },
  metaLine: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 2 },
  ratingText: { color: PALETTE.primaryContainer, fontWeight: '700' },
  reviewsText: { color: PALETTE.outline },
  contactCluster: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chatBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  chatGlyph: { fontSize: 18 },
  unreadDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    borderWidth: 1.5,
    borderColor: PALETTE.surfaceContainerHigh,
  },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  callGlyph: { fontSize: 18 },
  codeCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  codeLeft: { flex: 1, minWidth: 0 },
  codeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lockGlyph: { fontSize: 14 },
  codeTitle: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  codeSub: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 2 },
  digitsRow: { flexDirection: 'row', gap: 6 },
  digitBox: {
    width: 28,
    height: 36,
    borderRadius: 11,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: { color: PALETTE.primary, fontSize: 16, fontWeight: '700' },
  priceCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  priceLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  priceIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceIconGlyph: { fontSize: 16 },
  priceTitle: { color: PALETTE.onSurface, fontSize: 13, fontWeight: '600' },
  priceSub: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 1 },
  freeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.35)',
  },
  freeBadgeText: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '600' },
  guaranteeText: {
    color: 'rgba(214, 196, 172, 0.9)',
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  cancelBtn: { paddingVertical: 4, alignItems: 'center' },
  cancelText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  pressedScale: { transform: [{ scale: 0.95 }] },
});