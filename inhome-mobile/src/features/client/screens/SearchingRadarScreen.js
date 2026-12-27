import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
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
  Line,
  LinearGradient,
  Path,
  Pattern,
  Rect,
  Stop,
  Text as SvgText,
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
  surfaceVariant: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
  error: '#ffb4ab',
};

const COPY = {
  fr: {
    neighborhood: 'Casablanca • Racine',
    nearbyCount: '3 proches',
    youPin: 'Vous • Racine',
    sheetTitle: 'Recherche en cours...',
    cityBadge: 'Casablanca',
    sheetSub:
      'Diffusion de votre demande aux artisans vérifiés et disponibles autour du quartier Racine.',
    etaLabel: 'Temps estimé : ~45 sec',
    notifiedLabel: '3 artisans notifiés',
    orderTitle: "Plomberie • Fuite d'eau",
    orderProposed: 'proposed DH proposé',
    trustText: "Artisans certifiés InHome avec garantie d'intervention sous 1h.",
    cancelBtn: 'Annuler la demande',
    cancelAlertTitle: 'Annuler la recherche',
    cancelAlertMsg: 'Voulez-vous interrompre la recherche en cours à Casablanca Racine ?',
    cancelKeep: 'Continuer',
    cancelConfirm: 'Annuler',
    canceledLabel: 'Demande annulée',
  },
  ar: {
    neighborhood: 'الدار البيضاء • راسين',
    nearbyCount: '3 قريبين',
    youPin: 'أنت • راسين',
    sheetTitle: 'جاري البحث...',
    cityBadge: 'الدار البيضاء',
    sheetSub: 'يتم إرسال طلبك إلى الحرفيين الموثوقين والمتاحين حول حي راسين.',
    etaLabel: 'الوقت المقدر : ~45 ثانية',
    notifiedLabel: 'تم إشعار 3 حرفيين',
    orderTitle: 'السباكة • تسرب ماء',
    trustText: 'حرفيون معتمدون InHome مع ضمان التدخل خلال ساعة.',
    cancelBtn: 'إلغاء الطلب',
    cancelAlertTitle: 'إلغاء البحث',
    cancelAlertMsg: 'هل تريد إيقاف البحث الجاري في الدار البيضاء راسين؟',
    cancelKeep: 'متابعة',
    cancelConfirm: 'إلغاء',
    canceledLabel: 'تم إلغاء الطلب',
  },
};

function RacineRadarMapSvg() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 390 520"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Pattern id="zelligeRadar" width="36" height="36" patternUnits="userSpaceOnUse">
          <Path
            d="M18,0 L22,10 L32,6 L28,16 L36,18 L26,22 L30,32 L20,28 L18,36 L14,26 L4,30 L8,20 L0,18 L10,14 L6,4 L16,8 Z"
            fill="none"
            stroke="#2c3352"
            strokeOpacity="0.14"
            strokeWidth="0.75"
          />
        </Pattern>
      </Defs>

      <Rect x="0" y="0" width="390" height="520" fill="#09112f" />

      {/* District Urban Blocks */}
      {[
        { x: 15, y: 24, w: 110, h: 96 },
        { x: 140, y: 10, w: 235, h: 110 },
        { x: 15, y: 136, w: 105, h: 140 },
        { x: 270, y: 136, w: 105, h: 135 },
        { x: 15, y: 292, w: 120, h: 190 },
        { x: 260, y: 288, w: 115, h: 195 },
      ].map((b, i) => (
        <React.Fragment key={i}>
          <Rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="#121a38" />
          <Rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="url(#zelligeRadar)" />
        </React.Fragment>
      ))}

      {/* Arterial Roads */}
      <Line x1="-30" y1="90" x2="420" y2="390" stroke="#161e3c" strokeWidth="26" strokeLinecap="round" />
      <Line x1="-30" y1="90" x2="420" y2="390" stroke="#212847" strokeWidth="18" strokeLinecap="round" />

      <Line x1="135" y1="-10" x2="135" y2="530" stroke="#161e3c" strokeWidth="22" strokeLinecap="round" />
      <Line x1="135" y1="-10" x2="135" y2="530" stroke="#212847" strokeWidth="14" strokeLinecap="round" />

      <Line x1="-10" y1="284" x2="400" y2="284" stroke="#161e3c" strokeWidth="18" strokeLinecap="round" />
      <Line x1="-10" y1="284" x2="400" y2="284" stroke="#212847" strokeWidth="10" strokeLinecap="round" />
      <Line x1="255" y1="120" x2="255" y2="520" stroke="#212847" strokeWidth="10" strokeLinecap="round" />

      {/* Street Labels */}
      <SvgText x="32" y="70" fill="#514532" fontSize="8.5" fontWeight="700" letterSpacing="1.2">
        RUE AHMED EL MEJJATI
      </SvgText>
      <SvgText x="144" y="65" fill="#9e8e78" fontSize="9" fontWeight="700" letterSpacing="1.5">
        BD D'ANFA
      </SvgText>
      <SvgText
        x="210"
        y="200"
        fill="#ffd79b"
        fillOpacity="0.4"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="2"
        transform="rotate(33 210 200)"
      >
        BD ZERKTOUNI
      </SvgText>
      <SvgText x="30" y="278" fill="#9e8e78" fontSize="8.5" fontWeight="700" letterSpacing="1.2">
        RUE EL BOHTORI
      </SvgText>
      <SvgText x="270" y="340" fill="#514532" fontSize="8" fontWeight="600" letterSpacing="1.1">
        AV. MARRAKECH
      </SvgText>

      {/* Subtle POIs */}
      <Circle cx="85" cy="80" r="3.5" fill="#303757" />
      <Circle cx="95" cy="205" r="3" fill="#303757" />
      <Circle cx="310" cy="95" r="3" fill="#303757" />
      <Circle cx="330" cy="385" r="3.5" fill="#303757" />
    </Svg>
  );
}

function RadarSweepArc() {
  return (
    <Svg width="340" height="340" viewBox="0 0 340 340">
      <Defs>
        <LinearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#1023d7" stopOpacity="0.02" />
          <Stop offset="60%" stopColor="#1023d7" stopOpacity="0.28" />
          <Stop offset="100%" stopColor="#ffb300" stopOpacity="0.48" />
        </LinearGradient>
      </Defs>
      <Path d="M170 170 L170 0 A170 170 0 0 1 325 98 Z" fill="url(#sweepGrad)" />
    </Svg>
  );
}

export default function SearchingRadarScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const proposedPrice = route?.params?.price ?? 80;
  const tierLabel =
    route?.params?.tier === 'urgent'
      ? 'Urgent'
      : route?.params?.tier === 'diagnostic'
      ? 'Diagnostic'
      : 'Standard';

  const [progressPct, setProgressPct] = useState(58);
  const [isCanceled, setIsCanceled] = useState(false);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 4000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 1200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    spinLoop.start();
    pulseLoop.start();

    const progressTimer = setInterval(() => {
      setProgressPct((prev) => (prev >= 92 ? 58 : prev + 4));
    }, 1800);

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
      clearInterval(progressTimer);
    };
  }, [pulseAnim, spinAnim]);

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handleCancel = () => {
    if (isCanceled) return;
    Alert.alert(t.cancelAlertTitle, t.cancelAlertMsg, [
      { text: t.cancelKeep, style: 'cancel' },
      {
        text: t.cancelConfirm,
        style: 'destructive',
        onPress: () => {
          setIsCanceled(true);
          setTimeout(() => handleBack(), 600);
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top Floating Controls */}
      <SafeAreaView style={styles.topSafe}>
        <View style={styles.topBar}>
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
            <Text style={styles.livePillText}>{t.neighborhood}</Text>
          </View>

          <View style={styles.nearbyPill}>
            <Text style={styles.nearbyIcon}>◎</Text>
            <Text style={styles.nearbyText}>{t.nearbyCount}</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Radar Map Area */}
      <View style={styles.mapContainer}>
        <RacineRadarMapSvg />

        {/* Concentric Radar Rings */}
        <Animated.View
          pointerEvents="none"
          style={[styles.ringOuter, { transform: [{ scale: pulseAnim }] }]}
        />
        <View pointerEvents="none" style={styles.ringMiddle} />
        <View pointerEvents="none" style={styles.ringInner} />

        {/* Sweeping Sector */}
        {!isCanceled ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.sweepWrap, { transform: [{ rotate: spinInterpolate }] }]}
          >
            <RadarSweepArc />
          </Animated.View>
        ) : null}

        {/* Client Center Saffron Pin */}
        <View style={styles.centerPinWrap}>
          <View style={styles.centerPinCircle}>
            <Text style={styles.centerPinEmoji}>⌂</Text>
          </View>
          <View style={styles.centerPinShadow} />
          <View style={styles.youPill}>
            <Text style={styles.youPillText}>{t.youPin}</Text>
          </View>
        </View>

        {/* Nearby Artisan Markers */}
        <View style={[styles.workerMarker, { top: 158, right: 56 }]}>
          <View style={styles.workerCircleTeal}>
            <Text style={styles.workerEmoji}>🔧</Text>
          </View>
          <View style={styles.workerTag}>
            <Text style={styles.workerTagText}>Ahmed • 350m</Text>
          </View>
        </View>

        <View style={[styles.workerMarker, { bottom: 132, left: 40 }]}>
          <View style={styles.workerCircleSmall}>
            <Text style={styles.workerEmojiSmall}>⚡</Text>
          </View>
          <Text style={styles.workerNameMuted}>Karim</Text>
        </View>

        <View style={[styles.workerMarker, { top: 94, left: 66 }]}>
          <View style={styles.workerCircleSmall}>
            <Text style={styles.workerEmojiSmall}>🎨</Text>
          </View>
          <Text style={styles.workerNameMuted}>Youssef</Text>
        </View>

        <View style={[styles.workerMarker, { bottom: 146, right: 48 }]}>
          <View style={styles.workerCircleSmall}>
            <Text style={styles.workerEmojiSmall}>🛠</Text>
          </View>
          <Text style={styles.workerNameMuted}>Rachid</Text>
        </View>
      </View>

      {/* Bottom Sheet */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['44%', '60%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        <View style={styles.headerBlock}>
          <View style={styles.headerLine}>
            <Text style={styles.sheetTitle}>{t.sheetTitle}</Text>
            <View style={styles.cityChip}>
              <Text style={styles.cityChipText}>{t.cityBadge}</Text>
            </View>
          </View>
          <Text style={styles.sheetSub}>{t.sheetSub}</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
          <View style={styles.progressMetaRow}>
            <Text style={styles.etaText}>⏱ {t.etaLabel}</Text>
            <Text style={styles.notifiedText}>👥 {t.notifiedLabel}</Text>
          </View>
        </View>

        {/* Order Recap Tile */}
        <View style={styles.recapTile}>
          <View style={styles.recapLeft}>
            <View style={styles.recapIconBox}>
              <Text style={styles.recapEmoji}>🔧</Text>
            </View>
            <View style={styles.recapTextCol}>
              <Text style={styles.recapTitle} numberOfLines={1}>
                {route?.params?.categoryLabel || t.orderTitle}
              </Text>
              <Text style={styles.recapPrice}>{proposedPrice} DH proposé</Text>
            </View>
          </View>
          <View style={styles.tierBadge}>
            <Text style={styles.tierBadgeText}>{tierLabel}</Text>
          </View>
        </View>

        {/* Trust Badge */}
        <View style={styles.trustRow}>
          <Text style={styles.trustText}>🛡 {t.trustText}</Text>
        </View>

        {/* Cancel Action */}
        <Pressable
          accessibilityRole="button"
          onPress={handleCancel}
          style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.7 }]}
        >
          <Text style={[styles.cancelText, isCanceled && styles.cancelTextDone]}>
            {isCanceled ? t.canceledLabel : t.cancelBtn}
          </Text>
        </Pressable>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surface },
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
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  backGlyph: { color: PALETTE.onSurface, fontSize: 20, fontWeight: '600' },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  livePillText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  nearbyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    elevation: 6,
  },
  nearbyIcon: { color: PALETTE.tertiary, fontSize: 13 },
  nearbyText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  mapContainer: {
    height: 520,
    width: '100%',
    backgroundColor: PALETTE.surfaceContainerLowest,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOuter: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 155, 0.16)',
  },
  ringMiddle: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 155, 0.3)',
  },
  ringInner: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 155, 0.55)',
  },
  sweepWrap: {
    position: 'absolute',
    width: 340,
    height: 340,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPinWrap: {
    alignItems: 'center',
    zIndex: 20,
  },
  centerPinCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
  },
  centerPinEmoji: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 24,
    fontWeight: '700',
  },
  centerPinShadow: {
    width: 18,
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(40, 25, 0, 0.5)',
    marginTop: 2,
  },
  youPill: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
  },
  youPillText: {
    color: PALETTE.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  workerMarker: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 15,
  },
  workerCircleTeal: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1.5,
    borderColor: PALETTE.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  workerEmoji: { fontSize: 15 },
  workerTag: {
    marginTop: 3,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: PALETTE.surfaceContainer,
  },
  workerTagText: { color: PALETTE.onSurface, fontSize: 10, fontWeight: '500' },
  workerCircleSmall: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  workerEmojiSmall: { fontSize: 13 },
  workerNameMuted: { color: PALETTE.onSurfaceVariant, fontSize: 9, marginTop: 2 },
  sheetBody: {
    gap: 14,
    paddingBottom: 24,
  },
  headerBlock: { gap: 4 },
  headerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sheetTitle: { color: PALETTE.onSurface, fontSize: 19, fontWeight: '700' },
  cityChip: {
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.2)',
  },
  cityChipText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '600' },
  sheetSub: { color: PALETTE.onSurfaceVariant, fontSize: 14, lineHeight: 20 },
  progressSection: { gap: 8 },
  progressTrack: {
    height: 6,
    width: '100%',
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  progressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  etaText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  notifiedText: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '600' },
  recapTile: {
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  recapLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  recapIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recapEmoji: { fontSize: 18 },
  recapTextCol: { flex: 1, minWidth: 0 },
  recapTitle: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  recapPrice: { color: PALETTE.primary, fontSize: 12, fontWeight: '600', marginTop: 1 },
  tierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
  },
  tierBadgeText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '500' },
  trustRow: {
    backgroundColor: 'rgba(4, 11, 42, 0.6)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  trustText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  cancelBtn: {
    width: '100%',
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelText: { color: PALETTE.onSurfaceVariant, fontSize: 14, fontWeight: '600' },
  cancelTextDone: { color: PALETTE.error },
  pressedScale: { transform: [{ scale: 0.94 }] },
});