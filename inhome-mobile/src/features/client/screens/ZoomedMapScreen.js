import React, { useMemo, useRef, useState } from 'react';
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
import Svg, {
  Circle,
  Defs,
  Path,
  Pattern,
  Rect,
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
  onPrimary: '#432c00',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  onSecondaryContainer: '#a8afff',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
  tertiaryFixed: '#69f9e5',
  onTertiary: '#003731',
  onTertiaryFixed: '#00201c',
  error: '#ffb4ab',
  onError: '#690005',
};

const ARTISANS = [
  {
    id: 'a1',
    name: 'Youssef Benali',
    trade: 'plumbing',
    tradeFr: 'Plomberie',
    tradeAr: 'سباكة',
    badge: '★ 4.9',
    eta: '4 min',
    price: '~150 DH',
    verified: true,
    top: '27%',
    left: '29%',
    bg: PALETTE.tertiary,
    fg: PALETTE.onTertiary,
    icon: '🔧',
  },
  {
    id: 'a2',
    name: 'Karim El Idrissi',
    trade: 'electricity',
    tradeFr: 'Électricité',
    tradeAr: 'كهرباء',
    badge: '3 min',
    eta: '3 min',
    price: '~120 DH',
    verified: true,
    top: '21%',
    left: '65%',
    bg: PALETTE.primaryContainer,
    fg: PALETTE.onPrimary,
    icon: '⚡',
  },
  {
    id: 'a3',
    name: 'Rachid Tazi',
    trade: 'painting',
    tradeFr: 'Peinture',
    tradeAr: 'صباغة',
    badge: '★ 4.8',
    eta: '6 min',
    price: '~200 DH',
    verified: false,
    top: '37%',
    left: '15%',
    bg: PALETTE.error,
    fg: PALETTE.onError,
    icon: '🎨',
  },
  {
    id: 'a4',
    name: 'Omar Chraibi',
    trade: 'electricity',
    tradeFr: 'Électricité',
    tradeAr: 'كهرباء',
    badge: '5 min',
    eta: '5 min',
    price: '~130 DH',
    verified: false,
    top: '47%',
    left: '82%',
    bg: PALETTE.primaryContainer,
    fg: PALETTE.onPrimary,
    icon: '⚡',
  },
  {
    id: 'a5',
    name: 'Mehdi Alaoui',
    trade: 'plumbing',
    tradeFr: 'Plomberie',
    tradeAr: 'سباكة',
    badge: null,
    eta: '4 min',
    price: '~140 DH',
    verified: true,
    top: '57%',
    left: '63%',
    bg: PALETTE.tertiary,
    fg: PALETTE.onTertiary,
    icon: '🔧',
  },
  {
    id: 'a6',
    name: 'Hamza Berrada',
    trade: 'painting',
    tradeFr: 'Peinture',
    tradeAr: 'صباكة',
    badge: '8 min',
    eta: '8 min',
    price: '~190 DH',
    verified: false,
    top: '68%',
    left: '25%',
    bg: PALETTE.error,
    fg: PALETTE.onError,
    icon: '🎨',
  },
  {
    id: 'a7',
    name: 'Amine Fassi',
    trade: 'plumbing',
    tradeFr: 'Plomberie',
    tradeAr: 'سباكة',
    badge: null,
    eta: '7 min',
    price: '~160 DH',
    verified: false,
    top: '73%',
    left: '77%',
    bg: PALETTE.tertiary,
    fg: PALETTE.onTertiary,
    icon: '🔧',
  },
];

const COPY = {
  fr: {
    city: 'CASABLANCA',
    availableLive: (n) => `${n} disponibles`,
    live: 'en direct',
    youAreHere: 'Vous êtes ici',
    area: '• Racine, Casablanca',
    peekTitle: '14 artisans disponibles à proximité',
    peekSubtitle: 'Glisser vers le haut pour demander un dépannage',
    listTitle: 'Artisans à proximité',
    filterAll: 'Tous',
    plumbing: 'Plomberie',
    electricity: 'Électricité',
    painting: 'Peinture',
    requestBtn: 'Demander',
    verified: 'Vérifié',
  },
  ar: {
    city: 'الدار البيضاء',
    availableLive: (n) => `${n} متاحين`,
    live: 'مباشر',
    youAreHere: 'أنت هنا',
    area: '• راسين، الدار البيضاء',
    peekTitle: '14 حرفي متاح بالقرب منك',
    peekSubtitle: 'اسحب للأعلى لطلب خدمة سريعة',
    listTitle: 'الحرفيون القريبون',
    filterAll: 'الكل',
    plumbing: 'سباكة',
    electricity: 'كهرباء',
    painting: 'صباغة',
    requestBtn: 'اطلب',
    verified: 'موثق',
  },
};

function ZoomedMapCanvas() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 420 840"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Pattern id="zellige-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <Path
            d="M24 0 L48 24 L24 48 L0 24 Z"
            fill="none"
            stroke="#212847"
            strokeOpacity="0.25"
            strokeWidth="0.75"
          />
          <Path
            d="M24 12 L36 24 L24 36 L12 24 Z"
            fill="none"
            stroke="#3fd7c4"
            strokeOpacity="0.08"
            strokeWidth="0.5"
          />
          <Circle cx="24" cy="24" r="2" fill="#ffd79b" fillOpacity="0.12" />
        </Pattern>
      </Defs>

      {/* Harbor / Ocean peek */}
      <Path
        d="M-20,-20 L440,-20 L440,75 C370,82 320,68 250,88 C180,108 120,84 -20,110 Z"
        fill="#003731"
        fillOpacity="0.55"
      />
      <Path
        d="M-20,-20 L440,-20 L440,75 C370,82 320,68 250,88 C180,108 120,84 -20,110 Z"
        fill="none"
        stroke="#3fd7c4"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />

      {/* Urban Footprints */}
      <Rect x="25" y="140" width="80" height="95" rx="8" fill="#121a38" fillOpacity="0.85" />
      <Rect x="25" y="140" width="80" height="95" rx="8" fill="url(#zellige-grid)" />
      <Rect x="125" y="130" width="130" height="85" rx="10" fill="#121a38" fillOpacity="0.9" />
      <Rect x="125" y="130" width="130" height="85" rx="10" fill="url(#zellige-grid)" />
      <Rect x="275" y="115" width="130" height="110" rx="10" fill="#121a38" fillOpacity="0.8" />
      <Rect x="275" y="115" width="130" height="110" rx="10" fill="url(#zellige-grid)" />

      {/* Mid-tier Blocks (Racine) */}
      <Rect x="20" y="270" width="105" height="140" rx="12" fill="#121a38" fillOpacity="0.95" />
      <Rect x="20" y="270" width="105" height="140" rx="12" fill="url(#zellige-grid)" />
      <Rect x="145" y="245" width="125" height="95" rx="8" fill="#161e3c" fillOpacity="0.75" />
      <Rect x="145" y="360" width="115" height="115" rx="10" fill="#121a38" fillOpacity="0.9" />
      <Rect x="145" y="360" width="115" height="115" rx="10" fill="url(#zellige-grid)" />
      <Rect x="290" y="250" width="115" height="160" rx="12" fill="#121a38" fillOpacity="0.85" />
      <Rect x="290" y="250" width="115" height="160" rx="12" fill="url(#zellige-grid)" />

      {/* Lower Blocks (Gauthier) */}
      <Rect x="18" y="440" width="105" height="150" rx="10" fill="#121a38" fillOpacity="0.9" />
      <Rect x="150" y="505" width="125" height="135" rx="10" fill="#121a38" fillOpacity="0.85" />
      <Rect x="295" y="440" width="110" height="180" rx="12" fill="#121a38" fillOpacity="0.95" />
      <Rect x="295" y="440" width="110" height="180" rx="12" fill="url(#zellige-grid)" />
      <Rect x="20" y="620" width="120" height="160" rx="12" fill="#121a38" fillOpacity="0.8" />
      <Rect x="160" y="665" width="240" height="130" rx="12" fill="#121a38" fillOpacity="0.8" />

      {/* Tertiary Lanes */}
      <Path d="M-10,310 L430,310" stroke="#161e3c" strokeLinecap="round" strokeWidth="5" />
      <Path d="M-10,480 L430,460" stroke="#161e3c" strokeLinecap="round" strokeWidth="6" />
      <Path d="M75,100 L75,760" stroke="#161e3c" strokeLinecap="round" strokeWidth="5" />
      <Path d="M350,80 L350,780" stroke="#161e3c" strokeLinecap="round" strokeWidth="6" />

      {/* Secondary Avenues */}
      <Path d="M-20,235 L440,230" stroke="#212847" strokeWidth="12" />
      <Path d="M-20,600 L440,590" stroke="#212847" strokeWidth="14" />
      <Path d="M280,-10 L275,850" stroke="#212847" strokeWidth="15" />

      {/* Major Arterials */}
      <Path d="M-40,680 L390,90" stroke="#2c3352" strokeLinecap="round" strokeWidth="22" />
      <Path
        d="M-40,680 L390,90"
        stroke="#ffd79b"
        strokeDasharray="8 10"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
      <Path d="M-20,420 L440,410" stroke="#2c3352" strokeWidth="26" />
      <Path
        d="M-20,420 L440,410"
        stroke="#a8afff"
        strokeDasharray="10 12"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      <Path d="M135,40 L135,840" stroke="#212847" strokeWidth="14" />

      {/* Street & District Labels */}
      <SvgText
        x="210"
        y="398"
        fill="#dde1ff"
        fillOpacity="0.45"
        fontSize="11"
        fontWeight="600"
        letterSpacing="1.5"
      >
        BD ZERKTOUNI
      </SvgText>
      <SvgText
        x="75"
        y="525"
        fill="#dde1ff"
        fillOpacity="0.4"
        fontSize="11"
        fontWeight="600"
        letterSpacing="2"
        transform="rotate(-53 75 525)"
      >
        BOULEVARD D&apos;ANFA
      </SvgText>
      <SvgText
        x="145"
        y="720"
        fill="#a8afff"
        fillOpacity="0.35"
        fontSize="10"
        fontWeight="500"
        letterSpacing="1"
      >
        RUE JEAN JAURÈS
      </SvgText>
      <SvgText
        x="310"
        y="340"
        fill="#a8afff"
        fillOpacity="0.3"
        fontSize="10"
        fontWeight="500"
      >
        RUE DE NORMANDIE
      </SvgText>
      <SvgText
        x="30"
        y="180"
        fill="#3fd7c4"
        fillOpacity="0.45"
        fontSize="13"
        fontWeight="700"
        letterSpacing="2.5"
      >
        RACINE
      </SvgText>
      <SvgText
        x="305"
        y="160"
        fill="#3fd7c4"
        fillOpacity="0.35"
        fontSize="13"
        fontWeight="700"
        letterSpacing="2"
      >
        GAUTHIER
      </SvgText>
    </Svg>
  );
}

export default function ZoomedMapScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [selectedTrade, setSelectedTrade] = useState('all');
  const [zoomScale, setZoomScale] = useState(1);
  const recenterScale = useRef(new Animated.Value(1)).current;

  const filteredArtisans = useMemo(() => {
    if (selectedTrade === 'all') return ARTISANS;
    return ARTISANS.filter((a) => a.trade === selectedTrade);
  }, [selectedTrade]);

  const handleRecenter = () => {
    setZoomScale(1);
    recenterScale.setValue(1);
    Animated.sequence([
      Animated.timing(recenterScale, { toValue: 1.22, duration: 130, useNativeDriver: true }),
      Animated.timing(recenterScale, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
  };

  const handleZoomIn = () => setZoomScale((z) => Math.min(1.25, +(z + 0.1).toFixed(2)));
  const handleZoomOut = () => setZoomScale((z) => Math.max(0.88, +(z - 0.1).toFixed(2)));

  const handleSelectArtisan = (artisan) => {
    navigation?.navigate?.(ROUTES.REQUEST_DETAILS, {
      category: artisan.trade,
      categoryLabel: locale === 'ar' ? artisan.tradeAr : artisan.tradeFr,
      artisanId: artisan.id,
      artisanName: artisan.name,
      lang: locale,
    });
  };

  const handleOpenMenu = () => {
    navigation?.navigate?.(ROUTES.MENU_DRAWER);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Full-screen Interactive Map Canvas */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ scale: zoomScale }] },
        ]}
      >
        <ZoomedMapCanvas />

        {/* Artisan Pins */}
        {filteredArtisans.map((artisan) => (
          <Pressable
            key={artisan.id}
            accessibilityRole="button"
            onPress={() => handleSelectArtisan(artisan)}
            style={({ pressed }) => [
              styles.artisanPinWrap,
              { top: artisan.top, left: artisan.left },
              pressed && styles.pinPressed,
            ]}
          >
            {artisan.badge ? (
              <View style={styles.pinTag}>
                <Text
                  style={[
                    styles.pinTagText,
                    artisan.trade === 'electricity' && styles.pinTagSaffron,
                  ]}
                >
                  {artisan.badge}
                </Text>
              </View>
            ) : null}

            <View style={[styles.pinBadge, { backgroundColor: artisan.bg }]}>
              <Text style={styles.pinIcon}>{artisan.icon}</Text>
              {artisan.verified ? (
                <View style={styles.verifiedRing}>
                  <View style={styles.verifiedDot}>
                    <Text style={styles.verifiedCheck}>✓</Text>
                  </View>
                </View>
              ) : null}
            </View>
          </Pressable>
        ))}

        {/* Client Location: Ahmed (Racine, Casablanca) */}
        <View style={styles.clientPinWrap}>
          <View style={styles.clientAddressPill}>
            <View style={styles.clientDot} />
            <Text style={styles.clientHereText}>{t.youAreHere}</Text>
            <Text style={styles.clientAreaText}>{t.area}</Text>
          </View>

          <View style={styles.gpsOuterRing}>
            <View style={styles.gpsInnerRing}>
              <View style={styles.clientPinCore}>
                <Text style={styles.clientHomeGlyph}>⌂</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Top Floating Bar */}
      <SafeAreaView style={styles.topSafe}>
        <View style={styles.topCityRow}>
          <Text style={styles.cityLabel}>{t.city}</Text>
        </View>

        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Menu principal"
            onPress={handleOpenMenu}
            style={({ pressed }) => [styles.menuBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.menuGlyph}>☰</Text>
          </Pressable>

          <View style={styles.liveRadarPill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveCountText}>{t.availableLive(filteredArtisans.length)}</Text>
            <Text style={styles.liveSubText}>{t.live}</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Right Side Floating Glass Controls */}
      <View style={styles.rightControls}>
        <Pressable
          accessibilityLabel="Zoom avant"
          onPress={handleZoomIn}
          style={({ pressed }) => [styles.utilityBtn, pressed && styles.pressedScale]}
        >
          <Text style={styles.utilityGlyph}>+</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Zoom arrière"
          onPress={handleZoomOut}
          style={({ pressed }) => [styles.utilityBtn, pressed && styles.pressedScale]}
        >
          <Text style={styles.utilityGlyph}>−</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Recentrer ma position"
          onPress={handleRecenter}
          style={({ pressed }) => [
            styles.utilityBtn,
            styles.utilityBtnGap,
            pressed && styles.pressedScale,
          ]}
        >
          <Animated.Text
            style={[
              styles.recenterGlyph,
              { transform: [{ scale: recenterScale }] },
            ]}
          >
            ◎
          </Animated.Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Filtres"
          onPress={() => sheetRef.current?.snapToIndex?.(1)}
          style={({ pressed }) => [
            styles.utilityBtn,
            styles.utilityBtnGap,
            pressed && styles.pressedScale,
          ]}
        >
          <Text style={styles.filterGlyph}>⚙</Text>
        </Pressable>
      </View>

      {/* Discreet Trade Legend */}
      <View style={styles.legendCard}>
        <Pressable
          style={styles.legendRow}
          onPress={() => setSelectedTrade(selectedTrade === 'plumbing' ? 'all' : 'plumbing')}
        >
          <View style={[styles.legendDot, { backgroundColor: PALETTE.tertiary }]} />
          <Text style={styles.legendText}>{t.plumbing}</Text>
        </Pressable>
        <Pressable
          style={styles.legendRow}
          onPress={() => setSelectedTrade(selectedTrade === 'electricity' ? 'all' : 'electricity')}
        >
          <View style={[styles.legendDot, { backgroundColor: PALETTE.primaryContainer }]} />
          <Text style={styles.legendText}>{t.electricity}</Text>
        </Pressable>
        <Pressable
          style={styles.legendRow}
          onPress={() => setSelectedTrade(selectedTrade === 'painting' ? 'all' : 'painting')}
        >
          <View style={[styles.legendDot, { backgroundColor: PALETTE.error }]} />
          <Text style={styles.legendText}>{t.painting}</Text>
        </Pressable>
      </View>

      {/* Draggable Majorelle Bottom Sheet (Peek -> Half -> Expanded) */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['12%', '48%', '82%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* Peek Row */}
        <Pressable
          accessibilityRole="button"
          onPress={() => sheetRef.current?.snapToIndex?.(1)}
          style={styles.peekRow}
        >
          <View style={styles.peekLeft}>
            <View style={styles.peekIconWrap}>
              <Text style={styles.peekIcon}>🛠</Text>
            </View>
            <View style={styles.peekTextCol}>
              <Text style={styles.peekTitle}>{t.peekTitle}</Text>
              <Text style={styles.peekSubtitle}>{t.peekSubtitle}</Text>
            </View>
          </View>
          <View style={styles.peekChevronWrap}>
            <Text style={styles.peekChevron}>⌃</Text>
          </View>
        </Pressable>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          {[
            { id: 'all', label: t.filterAll },
            { id: 'plumbing', label: t.plumbing },
            { id: 'electricity', label: t.electricity },
            { id: 'painting', label: t.painting },
          ].map((chip) => {
            const active = selectedTrade === chip.id;
            return (
              <Pressable
                key={chip.id}
                onPress={() => setSelectedTrade(chip.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Artisans List */}
        <Text style={styles.listHeader}>{t.listTitle}</Text>
        <View style={styles.artisanList}>
          {filteredArtisans.map((artisan) => (
            <Pressable
              key={artisan.id}
              onPress={() => handleSelectArtisan(artisan)}
              style={({ pressed }) => [
                styles.artisanCard,
                pressed && styles.artisanCardPressed,
              ]}
            >
              <View style={styles.artisanCardLeft}>
                <View style={[styles.artisanAvatar, { backgroundColor: artisan.bg }]}>
                  <Text style={styles.artisanAvatarIcon}>{artisan.icon}</Text>
                </View>
                <View style={styles.artisanInfo}>
                  <View style={styles.artisanNameRow}>
                    <Text style={styles.artisanName} numberOfLines={1}>
                      {artisan.name}
                    </Text>
                    {artisan.verified ? (
                      <View style={styles.verifiedPill}>
                        <Text style={styles.verifiedPillText}>{t.verified}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.artisanMeta}>
                    {locale === 'ar' ? artisan.tradeAr : artisan.tradeFr} • {artisan.eta} •{' '}
                    {artisan.price}
                  </Text>
                </View>
              </View>

              <View style={styles.requestChip}>
                <Text style={styles.requestChipText}>{t.requestBtn}</Text>
              </View>
            </Pressable>
          ))}
        </View>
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
  topCityRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
  },
  cityLabel: {
    color: PALETTE.onSurface,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  topBar: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBtn: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  menuGlyph: { color: PALETTE.onSurface, fontSize: 20 },
  liveRadarPill: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    elevation: 6,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  liveCountText: {
    color: PALETTE.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  liveSubText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
  },
  rightControls: {
    position: 'absolute',
    right: 16,
    top: 124,
    gap: 8,
    zIndex: 30,
  },
  utilityBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  utilityBtnGap: { marginTop: 4 },
  utilityGlyph: { color: PALETTE.onSurface, fontSize: 20, fontWeight: '600' },
  recenterGlyph: { color: PALETTE.primaryContainer, fontSize: 20, fontWeight: '700' },
  filterGlyph: { color: PALETTE.tertiary, fontSize: 18 },
  artisanPinWrap: {
    position: 'absolute',
    alignItems: 'center',
    marginLeft: -18,
    marginTop: -18,
    zIndex: 20,
  },
  pinPressed: { transform: [{ scale: 1.12 }] },
  pinTag: {
    marginBottom: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    elevation: 3,
  },
  pinTagText: {
    color: PALETTE.onSurface,
    fontSize: 11,
    fontWeight: '600',
  },
  pinTagSaffron: { color: PALETTE.primary },
  pinBadge: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    position: 'relative',
  },
  pinIcon: { fontSize: 16 },
  verifiedRing: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheck: {
    color: PALETTE.onTertiaryFixed,
    fontSize: 7,
    fontWeight: '800',
  },
  clientPinWrap: {
    position: 'absolute',
    top: '48%',
    left: '22%',
    alignItems: 'center',
    zIndex: 25,
  },
  clientAddressPill: {
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    elevation: 8,
  },
  clientDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  clientHereText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  clientAreaText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  gpsOuterRing: {
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsInnerRing: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clientPinCore: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    borderWidth: 4,
    borderColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  clientHomeGlyph: { color: PALETTE.onPrimaryContainer, fontSize: 22, fontWeight: '700' },
  legendCard: {
    position: 'absolute',
    right: 16,
    bottom: 110,
    zIndex: 30,
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(33, 40, 71, 0.88)',
    gap: 6,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 999 },
  legendText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  sheetBody: { gap: 14, paddingBottom: 32 },
  peekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  peekLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  peekIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peekIcon: { fontSize: 16 },
  peekTextCol: { flex: 1 },
  peekTitle: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  peekSubtitle: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  peekChevronWrap: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peekChevron: { color: PALETTE.onSurfaceVariant, fontSize: 18, marginTop: 4 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
  },
  filterChipActive: { backgroundColor: PALETTE.primaryContainer },
  filterChipText: { color: PALETTE.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  filterChipTextActive: { color: PALETTE.onPrimaryContainer },
  listHeader: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  artisanList: { gap: 10 },
  artisanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    backgroundColor: PALETTE.surfaceContainer,
  },
  artisanCardPressed: { backgroundColor: PALETTE.surfaceContainerHigh },
  artisanCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  artisanAvatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artisanAvatarIcon: { fontSize: 18 },
  artisanInfo: { flex: 1, minWidth: 0 },
  artisanNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  artisanName: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  verifiedPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.18)',
  },
  verifiedPillText: { color: PALETTE.tertiary, fontSize: 10, fontWeight: '600' },
  artisanMeta: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 2 },
  requestChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  requestChipText: { color: PALETTE.onPrimaryContainer, fontSize: 12, fontWeight: '700' },
  pressedScale: { transform: [{ scale: 0.94 }] },
});