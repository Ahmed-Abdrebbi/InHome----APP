import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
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
import Svg, {
  Circle,
  Defs,
  G,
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
  outline: '#9e8e78',
  outlineVariant: '#514532',
  primary: '#ffd79b',
  primaryFixed: '#ffdeac',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
};

const NEIGHBORHOODS = [
  {
    id: 'racine',
    label: 'Racine',
    street: 'Avenue Marrakech',
    shortStreet: 'Av. Marrakech',
    area: 'RACINE • CASABLANCA',
    residence: 'Résidence Al Manar, Immeuble B',
    floor: 'Étage 3, N° 12',
    precision: 'Précision: 3m',
    artisans: 8,
  },
  {
    id: 'gauthier',
    label: 'Gauthier',
    street: 'Rue Jean Jaurès',
    shortStreet: 'Rue Jean Jaurès',
    area: 'GAUTHIER • CASABLANCA',
    residence: 'Résidence Les Fleurs, Entrée A',
    floor: 'Étage 2, N° 7',
    precision: 'Précision: 4m',
    artisans: 6,
  },
  {
    id: 'maarif',
    label: 'Maârif',
    street: 'Bd Al Massira Al Khadra',
    shortStreet: 'Bd Al Massira',
    area: 'MAÂRIF • CASABLANCA',
    residence: 'Immeuble Yasmine, Bloc C',
    floor: 'Étage 4, N° 15',
    precision: 'Précision: 5m',
    artisans: 11,
  },
  {
    id: 'anfa',
    label: 'Anfa Supérieur',
    street: 'Bd d’Anfa',
    shortStreet: 'Bd d’Anfa',
    area: 'ANFA SUPÉRIEUR • CASABLANCA',
    residence: 'Villa Palmier, Lot 14',
    floor: 'RDC, Portail 2',
    precision: 'Précision: 3m',
    artisans: 5,
  },
];

const COPY = {
  fr: {
    searchPlaceholder: 'Rechercher une rue ou quartier...',
    coveredZone: 'ZONE COUVERTE PAR INHOME',
    artisansAvailable: (n) => `${n} artisans dispo`,
    edit: 'Modifier',
    confirmCta: 'Confirmer cette adresse',
    validating: 'Localisation validée...',
    confirmed: 'Adresse enregistrée',
    assurance: 'Artisans qualifiés prêts à intervenir à Casablanca • الحرفي ديالك واجد',
    residenceLabel: 'Résidence / Immeuble',
    floorLabel: 'Étage / Appartement',
    saveDetails: 'Enregistrer',
  },
  ar: {
    searchPlaceholder: 'ابحث عن شارع أو حي...',
    coveredZone: 'منطقة مغطاة من طرف InHome',
    artisansAvailable: (n) => `${n} حرفيين متاحين`,
    edit: 'تعديل',
    confirmCta: 'تأكيد هذا العنوان',
    validating: 'جاري التحقق...',
    confirmed: 'تم حفظ العنوان',
    assurance: 'حرفيون مؤهلون مستعدون للتدخل في الدار البيضاء • الحرفي ديالك واجد',
    residenceLabel: 'الإقامة / العمارة',
    floorLabel: 'الطابق / الشقة',
    saveDetails: 'حفظ',
  },
};

function NocturnalCasablancaMap() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 884"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Pattern id="zellige-map-pattern" width="64" height="64" patternUnits="userSpaceOnUse">
          <Path
            d="M32 0 L40 16 L56 8 L48 24 L64 32 L48 40 L56 56 L40 48 L32 64 L24 48 L8 56 L16 40 L0 32 L16 24 L8 8 L24 16 Z"
            fill="none"
            opacity="0.18"
            stroke="#212847"
            strokeWidth="0.8"
          />
          <Circle
            cx="32"
            cy="32"
            r="6"
            fill="none"
            opacity="0.12"
            stroke="#212847"
            strokeWidth="0.6"
          />
        </Pattern>
      </Defs>

      {/* Atlantic Coastal Curve */}
      <Path d="M-40 -40 L220 -40 C190 60 140 110 -20 130 Z" fill="#040b2a" />
      <Path d="M-30 -30 L200 -30 C175 55 125 100 -20 120 Z" fill="#121a38" opacity="0.6" />

      {/* Zellige Watermark */}
      <Rect width="400" height="884" fill="url(#zellige-map-pattern)" />

      {/* Arteries */}
      <Path d="M-50 490 L450 310" stroke="#212847" strokeLinecap="round" strokeWidth="26" />
      <Path d="M-50 490 L450 310" stroke="#161e3c" strokeLinecap="round" strokeWidth="22" />
      <Path d="M120 -50 L270 920" stroke="#212847" strokeLinecap="round" strokeWidth="22" />
      <Path d="M120 -50 L270 920" stroke="#161e3c" strokeLinecap="round" strokeWidth="18" />
      <Path d="M-30 415 L430 460" stroke="#2c3352" strokeLinecap="round" strokeWidth="20" />
      <Path d="M-30 415 L430 460" stroke="#161e3c" strokeLinecap="round" strokeWidth="16" />

      {/* Secondary Residential Streets */}
      <Path d="M-20 220 L420 250" stroke="#161e3c" strokeWidth="10" />
      <Path d="M-30 330 L430 365" stroke="#161e3c" strokeWidth="12" />
      <Path d="M-20 570 L420 540" stroke="#161e3c" strokeWidth="12" />
      <Path d="M-20 670 L420 620" stroke="#161e3c" strokeWidth="10" />
      <Path d="M50 80 L90 850" stroke="#161e3c" strokeWidth="9" />
      <Path d="M200 60 L180 850" stroke="#161e3c" strokeWidth="11" />
      <Path d="M330 90 L320 860" stroke="#161e3c" strokeWidth="10" />
      <Path d="M380 150 L370 750" stroke="#161e3c" strokeWidth="7" />
      <Path d="M60 330 L230 490" stroke="#161e3c" strokeWidth="8" />
      <Path d="M180 340 L340 510" stroke="#161e3c" strokeWidth="8" />
      <Path d="M70 480 L190 620" stroke="#161e3c" strokeWidth="7" />

      {/* Street Labels */}
      <SvgText
        x="75"
        y="482"
        fill="#d6c4ac"
        fontSize="9"
        fontWeight="600"
        letterSpacing="1.2"
        opacity="0.65"
        transform="rotate(-13 75 482)"
      >
        BD ZERKTOUNI
      </SvgText>
      <SvgText
        x="210"
        y="240"
        fill="#d6c4ac"
        fontSize="9"
        fontWeight="600"
        letterSpacing="1.5"
        opacity="0.65"
        transform="rotate(82 210 240)"
      >
        BD D&apos;ANFA
      </SvgText>
      <SvgText
        x="35"
        y="430"
        fill="#ffd79b"
        fontSize="10"
        fontWeight="700"
        letterSpacing="1"
        opacity="0.9"
      >
        AVENUE MARRAKECH
      </SvgText>
      <SvgText x="235" y="380" fill="#d6c4ac" fontSize="8" fontWeight="500" opacity="0.5">
        RUE EL BOHTORI
      </SvgText>
      <SvgText x="45" y="240" fill="#d6c4ac" fontSize="8" fontWeight="500" opacity="0.5">
        RUE JEAN JAURÈS
      </SvgText>

      {/* POI Markers */}
      <G transform="translate(68, 305)">
        <Circle cx="12" cy="12" r="11" fill="#161e3c" />
        <Circle cx="12" cy="12" r="4" fill="#3fd7c4" />
        <SvgText x="28" y="15" fill="#d6c4ac" fontSize="8.5" fontWeight="500">
          Pharmacie Racine
        </SvgText>
      </G>
      <G transform="translate(245, 275)">
        <Circle cx="12" cy="12" r="11" fill="#161e3c" />
        <Circle cx="12" cy="12" r="4" fill="#ffba38" />
        <SvgText x="28" y="15" fill="#d6c4ac" fontSize="8.5" fontWeight="500">
          Café Carré Racine
        </SvgText>
      </G>
      <G transform="translate(48, 520)">
        <Circle cx="12" cy="12" r="11" fill="#161e3c" />
        <Circle cx="12" cy="12" r="4" fill="#3fd7c4" />
        <SvgText x="28" y="15" fill="#d6c4ac" fontSize="8.5" fontWeight="500">
          Mosquée Badr
        </SvgText>
      </G>
      <G transform="translate(250, 560)">
        <Circle cx="12" cy="12" r="11" fill="#161e3c" />
        <Circle cx="12" cy="12" r="4" fill="#bdc2ff" />
        <SvgText x="28" y="15" fill="#d6c4ac" fontSize="8.5" fontWeight="500">
          Lycée Lyautey
        </SvgText>
      </G>

      {/* Nearby Artisan Ambient Pulses */}
      <G transform="translate(130, 360)">
        <Circle cx="0" cy="0" r="18" fill="#3fd7c4" opacity="0.15" />
        <Circle cx="0" cy="0" r="6" fill="#3fd7c4" />
      </G>
      <G transform="translate(270, 480)">
        <Circle cx="0" cy="0" r="18" fill="#ffba38" opacity="0.15" />
        <Circle cx="0" cy="0" r="6" fill="#ffba38" />
      </G>
    </Svg>
  );
}

function TeardropPin() {
  return (
    <View style={styles.teardropWrap}>
      <Svg width={48} height={56} viewBox="0 0 48 56" fill="none">
        <Path
          d="M24 0C10.745 0 0 10.745 0 24C0 39.5 21.5 54.2 22.8 55.1C23.5 55.6 24.5 55.6 25.2 55.1C26.5 54.2 48 39.5 48 24C48 10.745 37.255 0 24 0Z"
          fill="#ffba38"
        />
        <Circle cx="24" cy="22" r="14" fill="#040b2a" />
      </Svg>
      <Text style={styles.teardropIcon}>⌂</Text>
    </View>
  );
}

export default function LocationPickerScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const inputRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [selectedId, setSelectedId] = useState('racine');
  const [searchQuery, setSearchQuery] = useState('Avenue Marrakech, Racine');
  const [zoomScale, setZoomScale] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmState, setConfirmState] = useState('idle'); // idle | loading | done

  const activeNeighborhood = useMemo(
    () => NEIGHBORHOODS.find((n) => n.id === selectedId) || NEIGHBORHOODS[0],
    [selectedId]
  );

  const [residenceText, setResidenceText] = useState(activeNeighborhood.residence);
  const [floorText, setFloorText] = useState(activeNeighborhood.floor);
  const recenterRotate = useRef(new Animated.Value(0)).current;

  const handleSelectNeighborhood = (item) => {
    setSelectedId(item.id);
    setSearchQuery(`${item.street}, ${item.label}`);
    setResidenceText(item.residence);
    setFloorText(item.floor);
    setConfirmState('idle');
  };

  const handleRecenter = () => {
    setZoomScale(1);
    recenterRotate.setValue(0);
    Animated.sequence([
      Animated.timing(recenterRotate, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(recenterRotate, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  const rotateInterpolate = recenterRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handleConfirm = () => {
    if (confirmState === 'loading') return;
    setConfirmState('loading');

    setTimeout(() => {
      setConfirmState('done');
      const selectedAddress = {
        id: activeNeighborhood.id,
        street: activeNeighborhood.street,
        area: activeNeighborhood.area,
        residence: residenceText.trim() || activeNeighborhood.residence,
        floor: floorText.trim() || activeNeighborhood.floor,
        label: activeNeighborhood.label,
      };

      setTimeout(() => {
        if (typeof route?.params?.onSelectAddress === 'function') {
          route.params.onSelectAddress(selectedAddress);
        }
        if (navigation?.canGoBack?.()) {
          navigation.goBack();
        } else {
          navigation?.navigate?.(ROUTES.REQUEST_DETAILS, {
            ...route?.params,
            address: selectedAddress,
            lang: locale,
          });
        }
      }, 350);
    }, 550);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Full-screen Nocturnal Map Canvas */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ scale: zoomScale }] },
        ]}
      >
        <NocturnalCasablancaMap />
      </View>

      {/* Static Center Anchor Pin */}
      <View pointerEvents="none" style={styles.centerPinWrap}>
        <View style={styles.calloutPill}>
          <View style={styles.calloutDot} />
          <View style={styles.calloutTextCol}>
            <Text style={styles.calloutStreet}>{activeNeighborhood.shortStreet}</Text>
            <Text style={styles.calloutArea}>{activeNeighborhood.area}</Text>
          </View>
          <View style={styles.calloutNotch} />
        </View>
        <TeardropPin />
        <View style={styles.pinShadow} />
      </View>

      {/* Floating Top Search & Neighborhood Chips */}
      <SafeAreaView style={styles.topSafe}>
        <View style={styles.topOverlay}>
          <View style={styles.searchRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retour"
              onPress={handleBack}
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.backGlyph}>←</Text>
            </Pressable>

            <View style={styles.searchCapsule}>
              <Text style={styles.searchGlyph}>🔍</Text>
              <TextInput
                ref={inputRef}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t.searchPlaceholder}
                placeholderTextColor={PALETTE.outline}
                style={styles.searchInput}
                numberOfLines={1}
              />
              {searchQuery ? (
                <Pressable
                  accessibilityLabel="Effacer recherche"
                  onPress={() => {
                    setSearchQuery('');
                    inputRef.current?.focus?.();
                  }}
                  style={styles.clearBtn}
                >
                  <Text style={styles.clearGlyph}>×</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Neighborhood Shortcuts */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {NEIGHBORHOODS.map((item) => {
              const active = item.id === selectedId;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleSelectNeighborhood(item)}
                  style={({ pressed }) => [
                    styles.hoodChip,
                    active && styles.hoodChipActive,
                    pressed && styles.pressedScale,
                  ]}
                >
                  {active ? <Text style={styles.hoodPinGlyph}>◎</Text> : null}
                  <Text style={[styles.hoodChipText, active && styles.hoodChipTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Right Flank Floating Map Controls */}
      <View style={styles.rightControls}>
        <View style={styles.zoomCapsule}>
          <Pressable
            accessibilityLabel="Zoomer"
            onPress={() => setZoomScale((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))}
            style={({ pressed }) => [styles.zoomBtn, pressed && styles.zoomBtnPressed]}
          >
            <Text style={styles.zoomGlyph}>+</Text>
          </Pressable>
          <View style={styles.zoomDivider} />
          <Pressable
            accessibilityLabel="Dézoomer"
            onPress={() => setZoomScale((z) => Math.max(0.85, +(z - 0.1).toFixed(2)))}
            style={({ pressed }) => [styles.zoomBtn, pressed && styles.zoomBtnPressed]}
          >
            <Text style={styles.zoomGlyph}>−</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityLabel="Ma position actuelle"
          onPress={handleRecenter}
          style={({ pressed }) => [styles.fabBtn, pressed && styles.pressedScale]}
        >
          <Animated.Text
            style={[
              styles.recenterGlyph,
              { transform: [{ rotate: rotateInterpolate }] },
            ]}
          >
            ➤
          </Animated.Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Artisans à proximité"
          onPress={() => navigation?.navigate?.(ROUTES.ZOOMED_MAP, { lang: locale })}
          style={({ pressed }) => [styles.fabBtn, pressed && styles.pressedScale]}
        >
          <Text style={styles.radarGlyph}>🛠</Text>
        </Pressable>
      </View>

      {/* Draggable Bottom Action Sheet */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['36%', '62%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* Coverage & Live Artisans Row */}
        <View style={styles.statusRow}>
          <View style={styles.coveredLeft}>
            <Text style={styles.verifiedGlyph}>✓</Text>
            <Text style={styles.coveredText}>{t.coveredZone}</Text>
          </View>
          <View style={styles.dispoPill}>
            <View style={styles.dispoDot} />
            <Text style={styles.dispoText}>
              {t.artisansAvailable(activeNeighborhood.artisans)}
            </Text>
          </View>
        </View>

        {/* Address Card */}
        <View style={styles.addressCard}>
          <View style={styles.addressIconBox}>
            <Text style={styles.addressPinGlyph}>📍</Text>
          </View>

          <View style={styles.addressInfo}>
            <View style={styles.addressTitleRow}>
              <Text style={styles.addressTitle} numberOfLines={1}>
                {activeNeighborhood.street}
              </Text>
              <Pressable
                hitSlop={6}
                onPress={() => {
                  const next = !isEditing;
                  setIsEditing(next);
                  sheetRef.current?.snapToIndex?.(next ? 1 : 0);
                }}
              >
                <Text style={styles.editLink}>
                  {isEditing ? t.saveDetails : t.edit}
                </Text>
              </Pressable>
            </View>

            {isEditing ? (
              <View style={styles.editFields}>
                <TextInput
                  value={residenceText}
                  onChangeText={setResidenceText}
                  placeholder={t.residenceLabel}
                  placeholderTextColor={PALETTE.outline}
                  style={styles.inlineInput}
                />
                <TextInput
                  value={floorText}
                  onChangeText={setFloorText}
                  placeholder={t.floorLabel}
                  placeholderTextColor={PALETTE.outline}
                  style={styles.inlineInput}
                />
              </View>
            ) : (
              <>
                <Text style={styles.residenceText} numberOfLines={1}>
                  {residenceText}
                </Text>
                <View style={styles.metaBadges}>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeTextAmber}>🏢 {floorText}</Text>
                  </View>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeTextTeal}>
                      ◎ {activeNeighborhood.precision}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Confirm CTA */}
        <Pressable
          accessibilityRole="button"
          disabled={confirmState === 'loading'}
          onPress={handleConfirm}
          style={({ pressed }) => [
            styles.confirmBtn,
            pressed && confirmState === 'idle' && styles.confirmBtnPressed,
          ]}
        >
          {confirmState === 'loading' ? (
            <>
              <ActivityIndicator color={PALETTE.onPrimaryContainer} size="small" />
              <Text style={styles.confirmLabel}>{t.validating}</Text>
            </>
          ) : confirmState === 'done' ? (
            <>
              <Text style={styles.confirmLabel}>{t.confirmed}</Text>
              <Text style={styles.confirmArrow}>✓</Text>
            </>
          ) : (
            <>
              <Text style={styles.confirmLabel}>{t.confirmCta}</Text>
              <Text style={styles.confirmArrow}>→</Text>
            </>
          )}
        </Pressable>

        {/* Bilingual Footnote */}
        <Text style={styles.assuranceText}>{t.assurance}</Text>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surface },
  centerPinWrap: {
    position: 'absolute',
    top: '34%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 25,
  },
  calloutPill: {
    position: 'relative',
    backgroundColor: PALETTE.surfaceContainerHighest,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    elevation: 10,
  },
  calloutDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  calloutTextCol: { alignItems: 'center' },
  calloutStreet: {
    color: PALETTE.onSurface,
    fontSize: 13,
    fontWeight: '700',
  },
  calloutArea: {
    color: PALETTE.primaryFixed,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  calloutNotch: {
    position: 'absolute',
    bottom: -5,
    left: '50%',
    marginLeft: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: PALETTE.surfaceContainerHighest,
  },
  teardropWrap: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teardropIcon: {
    position: 'absolute',
    top: 10,
    color: PALETTE.primaryFixedDim,
    fontSize: 19,
    fontWeight: '700',
  },
  pinShadow: {
    width: 24,
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(4, 11, 42, 0.78)',
    marginTop: 2,
  },
  topSafe: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 12 : 0,
    left: 0,
    right: 0,
    zIndex: 40,
  },
  topOverlay: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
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
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '600',
  },
  searchCapsule: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.95)',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 6,
  },
  searchGlyph: { fontSize: 15 },
  searchInput: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearGlyph: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 15,
    lineHeight: 17,
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  hoodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hoodChipActive: {
    backgroundColor: PALETTE.primaryContainer,
  },
  hoodPinGlyph: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 13,
    fontWeight: '700',
  },
  hoodChipText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '500',
  },
  hoodChipTextActive: {
    color: PALETTE.onPrimaryContainer,
    fontWeight: '700',
  },
  rightControls: {
    position: 'absolute',
    right: 16,
    top: '40%',
    gap: 10,
    alignItems: 'center',
    zIndex: 30,
  },
  zoomCapsule: {
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
  },
  zoomBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnPressed: {
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  zoomGlyph: {
    color: PALETTE.onSurface,
    fontSize: 20,
    fontWeight: '600',
  },
  zoomDivider: {
    width: 24,
    height: 1,
    backgroundColor: 'rgba(81, 69, 50, 0.3)',
    alignSelf: 'center',
  },
  fabBtn: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  recenterGlyph: {
    color: PALETTE.primaryContainer,
    fontSize: 19,
  },
  radarGlyph: { fontSize: 18 },
  sheetBody: {
    gap: 12,
    paddingBottom: 28,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  coveredLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedGlyph: {
    color: PALETTE.tertiary,
    fontSize: 14,
    fontWeight: '700',
  },
  coveredText: {
    color: PALETTE.tertiary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  dispoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
  },
  dispoDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
  },
  dispoText: {
    color: PALETTE.onSurface,
    fontSize: 12,
    fontWeight: '500',
  },
  addressCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  addressIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  addressPinGlyph: { fontSize: 18 },
  addressInfo: { flex: 1, minWidth: 0 },
  addressTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  addressTitle: {
    color: PALETTE.onSurface,
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  editLink: {
    color: PALETTE.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  residenceText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 14,
    marginTop: 2,
  },
  metaBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  metaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  metaBadgeTextAmber: {
    color: PALETTE.primaryFixed,
    fontSize: 11,
    fontWeight: '500',
  },
  metaBadgeTextTeal: {
    color: PALETTE.tertiary,
    fontSize: 11,
    fontWeight: '500',
  },
  editFields: {
    gap: 8,
    marginTop: 8,
  },
  inlineInput: {
    height: 38,
    borderRadius: 10,
    backgroundColor: PALETTE.surfaceContainerHigh,
    paddingHorizontal: 10,
    color: PALETTE.onSurface,
    fontSize: 13,
    borderWidth: 1,
    borderColor: PALETTE.outlineVariant,
  },
  confirmBtn: {
    width: '100%',
    height: 54,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 6,
  },
  confirmBtnPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  confirmLabel: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 15,
    fontWeight: '700',
  },
  confirmArrow: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 18,
    fontWeight: '700',
  },
  assuranceText: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.85,
  },
  pressedScale: {
    transform: [{ scale: 0.94 }],
  },
});