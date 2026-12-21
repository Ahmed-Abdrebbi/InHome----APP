import React, { useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  G,
  Path,
  Pattern,
  Rect,
  Circle,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import {
  useFonts,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

const COLORS = {
  navy: '#0A1230', 
  navyMid: '#0E1B46', 
  navyLight: '#1B2A63', 
  saffron: '#FFB300', 
  saffronDim: '#FFBA38', 
  blue: '#1023D7', 
  textPrimary: '#F4F6FF', 
  textMuted: 'rgba(214, 196, 172, 0.8)', 
  dot: 'rgba(255, 179, 0, 0.6)', 
  pattern: '#FFD79B', 
};

const TILE = 104; 
const GLOW_CANVAS = 300; 
const MIN_DURATION_MS = 1200;


function ZelligePattern() {
  return (
    <Svg style={[StyleSheet.absoluteFill, { opacity: 0.05 }]}>
      <Defs>
        <Pattern id="zellige" patternUnits="userSpaceOnUse" width="72" height="72">
          <G fill="none" stroke={COLORS.pattern} strokeLinejoin="round" strokeWidth="1.25">
            <Rect x="24" y="36" width="24" height="24" />
            <Rect x="24" y="24" width="24" height="24" transform="rotate(45 36 36)" />
            <Path d="M0 36 L16 36 M56 36 L72 36 M36 0 L36 16 M36 56 L36 72" />
            <Path d="M0 0 L18 18 M54 54 L72 72 M72 0 L54 18 M18 54 L0 72" />
            <Rect x="-8" y="-8" width="16" height="16" transform="rotate(45 0 0)" />
            <Rect x="64" y="-8" width="16" height="16" transform="rotate(45 72 0)" />
            <Rect x="-8" y="64" width="16" height="16" transform="rotate(45 0 72)" />
            <Rect x="64" y="64" width="16" height="16" transform="rotate(45 72 72)" />
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#zellige)" />
    </Svg>
  );
}

function AmbientGlows({ width, height }) {
  const cx = width / 2;
  const saffronY = height / 2;
  const blueY = (height * 2) / 3 + 192;

  return (
    <Svg style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id="glowSaffron" cx={cx} cy={saffronY} r="280" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={COLORS.saffron} stopOpacity="0.09" />
          <Stop offset="0.35" stopColor={COLORS.saffron} stopOpacity="0.07" />
          <Stop offset="0.65" stopColor={COLORS.saffron} stopOpacity="0.03" />
          <Stop offset="1" stopColor={COLORS.saffron} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="glowBlue" cx={cx} cy={blueY} r="330" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={COLORS.blue} stopOpacity="0.12" />
          <Stop offset="0.35" stopColor={COLORS.blue} stopOpacity="0.095" />
          <Stop offset="0.65" stopColor={COLORS.blue} stopOpacity="0.04" />
          <Stop offset="1" stopColor={COLORS.blue} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#glowSaffron)" />
      <Rect width="100%" height="100%" fill="url(#glowBlue)" />
    </Svg>
  );
}

function IconGlow() {
  const c = GLOW_CANVAS / 2;

  return (
    <Svg width={GLOW_CANVAS} height={GLOW_CANVAS} style={styles.iconGlow}>
      <Defs>
        <RadialGradient id="haloOuter" cx={c} cy={c} r="150" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={COLORS.saffron} stopOpacity="0.22" />
          <Stop offset="0.35" stopColor={COLORS.saffron} stopOpacity="0.17" />
          <Stop offset="0.6" stopColor={COLORS.saffron} stopOpacity="0.08" />
          <Stop offset="0.8" stopColor={COLORS.saffron} stopOpacity="0.03" />
          <Stop offset="1" stopColor={COLORS.saffron} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="haloInner" cx={c} cy={c} r="90" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={COLORS.saffronDim} stopOpacity="0.35" />
          <Stop offset="0.55" stopColor={COLORS.saffronDim} stopOpacity="0.28" />
          <Stop offset="0.67" stopColor={COLORS.saffronDim} stopOpacity="0.175" />
          <Stop offset="0.8" stopColor={COLORS.saffronDim} stopOpacity="0.055" />
          <Stop offset="0.93" stopColor={COLORS.saffronDim} stopOpacity="0.008" />
          <Stop offset="1" stopColor={COLORS.saffronDim} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="dropShadow" cx={c} cy={c + 20} r="110" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={COLORS.saffron} stopOpacity="0.39" />
          <Stop offset="0.29" stopColor={COLORS.saffron} stopOpacity="0.29" />
          <Stop offset="0.4" stopColor={COLORS.saffron} stopOpacity="0.21" />
          <Stop offset="0.51" stopColor={COLORS.saffron} stopOpacity="0.13" />
          <Stop offset="0.73" stopColor={COLORS.saffron} stopOpacity="0.028" />
          <Stop offset="1" stopColor={COLORS.saffron} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={c} cy={c} r="150" fill="url(#haloOuter)" />
      <Circle cx={c} cy={c} r="90" fill="url(#haloInner)" />
      <Circle cx={c} cy={c + 20} r="110" fill="url(#dropShadow)" />
    </Svg>
  );
}


function HouseIcon() {
  return (
    <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
      <Path
        d="M28 8L10 23V46C10 47.1 10.9 48 12 48H44C45.1 48 46 47.1 46 46V23L28 8Z"
        fill={COLORS.navy}
      />
      <Path
        d="M23 48V32C23 29.2386 25.2386 27 28 27C30.7614 27 33 29.2386 33 32V48H23Z"
        fill={COLORS.saffron}
      />
      <Path
        d="M28 30C26.6193 30 25.5 31.1193 25.5 32.5C25.5 33.37 25.95 34.13 26.63 34.56L26.5 44H29.5L29.37 34.56C30.05 34.13 30.5 33.37 30.5 32.5C30.5 31.1193 29.3807 30 28 30ZM28 31.5C28.5523 31.5 29 31.9477 29 32.5C29 32.8 28.87 33.06 28.66 33.24L28 32.7L27.34 33.24C27.13 33.06 27 32.8 27 32.5C27 31.9477 27.4477 31.5 28 31.5Z"
        fill={COLORS.navy}
      />
    </Svg>
  );
}


export default function SplashScreen({ onFinish }) {
  const { width, height } = useWindowDimensions();
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (!fontsLoaded || !onFinish) return undefined;
    const timer = setTimeout(onFinish, MIN_DURATION_MS);
    return () => clearTimeout(timer);
  }, [fontsLoaded, onFinish]);

  // Avoid showing the wordmark in a fallback font for a split second
  if (!fontsLoaded) {
    return <View style={styles.boot} />;
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Night background: top -> bottom gradient */}
      <LinearGradient
        colors={[COLORS.navy, COLORS.navyMid, COLORS.navyLight]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <AmbientGlows width={width} height={height} />
      <ZelligePattern />

      <View style={styles.center}>
        {/* Saffron app icon tile */}
        <View style={styles.tileWrap}>
          <IconGlow />
          <View style={styles.tile}>
            {/* Soft light: dark at bottom-left, white at top-right (two segments to avoid a gray tint) */}
            <LinearGradient
              colors={[
                'rgba(0,0,0,0.10)',
                'rgba(0,0,0,0)',
                'rgba(255,255,255,0)',
                'rgba(255,255,255,0.40)',
              ]}
              locations={[0, 0.5, 0.5, 1]}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <HouseIcon />
          </View>
        </View>

        {/* Wordmark */}
        <View style={styles.wordmark}>
          <Text style={styles.brand}>InHome</Text>
          <Text style={styles.tld}>.ma</Text>
        </View>

        {/* Bilingual tagline */}
        <View style={styles.tagline}>
          <Text style={styles.taglineLatin}>Services d'Artisans</Text>
          <View style={styles.dot} />
          <Text style={styles.taglineArabic}>خدمات منزلية</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: COLORS.navy,
  },
  root: {
    flex: 1,
    backgroundColor: COLORS.navy,
    overflow: 'hidden',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: -8 }],
  },
  tileWrap: {
    width: TILE,
    height: TILE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGlow: {
    position: 'absolute',
    left: (TILE - GLOW_CANVAS) / 2,
    top: (TILE - GLOW_CANVAS) / 2,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: 28,
    backgroundColor: COLORS.saffron,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  wordmark: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brand: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: COLORS.textPrimary,
  },
  tld: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    lineHeight: 26,
    marginLeft: 2,
    color: COLORS.saffron,
  },
  tagline: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  taglineLatin: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: COLORS.textMuted,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.dot,
  },
  
  taglineArabic: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
});