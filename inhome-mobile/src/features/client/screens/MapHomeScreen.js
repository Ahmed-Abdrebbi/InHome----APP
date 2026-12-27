import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import { MajorelleBottomSheet } from '../../../shared/components/ui/MajorelleBottomSheet';
import clientApi from '../api/clientApi';
import { useMapStore } from '../store/useMapStore';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outline: '#9e8e78',
  primary: '#ffd79b',
  primaryFixed: '#ffdeac',
  primaryContainer: '#ffb300',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
  onTertiaryContainer: '#005a51',
  error: '#ffb4ab',
};

const SERVICES = [
  {
    id: 'plumbing',
    labelFr: 'Plomberie',
    labelAr: 'سباكة',
    priceFr: '~150 DH',
    priceAr: '~150 د.م',
    icon: '🔧',
    iconBg: 'rgba(0, 90, 81, 0.15)',
  },
  {
    id: 'electricity',
    labelFr: 'Électricité',
    labelAr: 'كهرباء',
    priceFr: '~120 DH',
    priceAr: '~120 د.م',
    icon: '⚡',
    iconBg: 'rgba(255, 179, 0, 0.15)',
  },
  {
    id: 'painting',
    labelFr: 'Peinture',
    labelAr: 'صباغة',
    priceFr: '~200 DH',
    priceAr: '~200 د.م',
    icon: '🎨',
    iconBg: 'rgba(255, 180, 171, 0.15)',
  },
  {
    id: 'cleaning',
    labelFr: 'Ménage',
    labelAr: 'تنظيف',
    priceFr: '~80 DH/h',
    priceAr: '~80 د.م/س',
    icon: '🧹',
    iconBg: 'rgba(224, 224, 255, 0.15)',
  },
  {
    id: 'moving',
    labelFr: 'Transport',
    labelAr: 'نقل',
    priceFr: 'Sur devis',
    priceAr: 'حسب الطلب',
    icon: '🚚',
    iconBg: 'rgba(255, 222, 172, 0.2)',
  },
  {
    id: 'ac',
    labelFr: 'Clim & Froid',
    labelAr: 'تكييف',
    priceFr: '~180 DH',
    priceAr: '~180 د.م',
    icon: '❄️',
    iconBg: 'rgba(99, 244, 224, 0.15)',
  },
];

const RECENT_ADDRESSES = [
  {
    id: 'home',
    titleFr: 'Domicile',
    titleAr: 'المنزل',
    subtitle: 'Av. Marrakech, Guéliz',
    icon: '🏠',
    isFavorite: true,
  },
  {
    id: 'office',
    titleFr: 'Bureau',
    titleAr: 'المكتب',
    subtitle: 'Centre-ville, Bd Mohammed V',
    icon: '💼',
    isFavorite: false,
  },
];

const COPY = {
  fr: {
    activeArtisans: '18 Artisans actifs',
    userLocation: 'Casablanca, Racine',
    emergencyMode: 'Mode Urgence 24/7 disponible',
    activeBadge: 'Actif',
    greeting: (name) => `Bonjour ${name}`,
    vipBadge: 'VIP Pro',
    prompt: 'De quoi avez-vous besoin ?',
    searchPlaceholder: 'Quel service, et à quel prix ?',
    nearbyTitle: 'Services à proximité',
    seeAll: 'Tout voir (14)',
    expressTitle: 'Artisan en moins de 15 min',
    expressSubtitle: 'Attribution directe sans négociation',
    propose: 'Proposer',
    recentAddresses: 'Adresses récentes',
    favorite: 'Favori',
    orderCta: (service) => `Commander un service (${service})`,
  },
  ar: {
    activeArtisans: '18 حرفي نشط',
    userLocation: 'الدار البيضاء، راسين',
    emergencyMode: 'وضع الطوارئ 24/7 متاح',
    activeBadge: 'نشط',
    greeting: (name) => `مرحبا ${name}`,
    vipBadge: 'VIP Pro',
    prompt: 'بماذا تحتاج المساعدة؟',
    searchPlaceholder: 'أي خدمة، وبأي ثمن؟',
    nearbyTitle: 'الخدمات القريبة',
    seeAll: 'عرض الكل (14)',
    expressTitle: 'حرفي في أقل من 15 دقيقة',
    expressSubtitle: 'تعيين مباشر بدون تفاوض',
    propose: 'اقترح',
    recentAddresses: 'العناوين الأخيرة',
    favorite: 'مفضل',
    orderCta: (service) => `اطلب خدمة (${service})`,
  },
};

function MapCanvas() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 390 480"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <Pattern id="zellige-map-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
          <Path
            d="M30 15 L33 24 L42 21 L36 29 L45 30 L36 31 L42 39 L33 36 L30 45 L27 36 L18 39 L24 31 L15 30 L24 29 L18 21 L27 24 Z"
            fill={PALETTE.tertiary}
            fillOpacity="0.04"
          />
          <Circle cx="30" cy="30" r="1.5" fill={PALETTE.primary} fillOpacity="0.05" />
        </Pattern>
      </Defs>

      <Path d="M-20 -10 Q140 110 410 40 L410 -20 L-20 -20 Z" fill="#003731" opacity="0.35" />
      <Path
        d="M-10 10 Q150 95 400 32"
        fill="none"
        stroke={PALETTE.tertiary}
        strokeOpacity="0.25"
        strokeWidth="2.5"
      />
      <Rect width="390" height="480" fill="url(#zellige-map-pattern)" />

      <Path
        d="M-10 130 C120 150 210 110 410 170"
        fill="none"
        stroke={PALETTE.surfaceContainer}
        strokeLinecap="round"
        strokeWidth="16"
      />
      <Path
        d="M-10 130 C120 150 210 110 410 170"
        fill="none"
        stroke={PALETTE.surfaceContainerHigh}
        strokeLinecap="round"
        strokeWidth="6"
      />
      <Path
        d="M260 -20 C230 140 180 260 120 480"
        fill="none"
        stroke={PALETTE.surfaceContainer}
        strokeWidth="14"
      />
      <Path
        d="M260 -20 C230 140 180 260 120 480"
        fill="none"
        stroke={PALETTE.surfaceContainerHigh}
        strokeWidth="5"
      />
      <Path
        d="M40 280 Q210 230 390 310"
        fill="none"
        stroke={PALETTE.surfaceContainer}
        strokeWidth="12"
      />
      <Path
        d="M40 280 Q210 230 390 310"
        fill="none"
        stroke={PALETTE.surfaceContainerHighest}
        strokeWidth="4"
      />
      <Path
        d="M70 70 L140 240 M210 80 L290 280 M330 150 L390 230 M-10 210 L160 330 M180 300 L270 380"
        stroke={PALETTE.surfaceContainer}
        strokeWidth="3"
        strokeDasharray="2 3"
        opacity="0.6"
      />
    </Svg>
  );
}

export default function MapHomeScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);
  const firstName = route?.params?.firstName || 'Ahmed';

  const [selectedServiceId, setSelectedServiceId] = useState('plumbing');
  const [searchQuery, setSearchQuery] = useState('');
  const recenterRotate = useRef(new Animated.Value(0)).current;
  const setProviders = useMapStore((s) => s.setProviders);

  useEffect(() => {
    clientApi
      .getNearbyProviders({ lat: 33.5731, lng: -7.5898, category: selectedServiceId })
      .then((list) => setProviders(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, [selectedServiceId, setProviders]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0],
    [selectedServiceId]
  );
  const selectedServiceLabel =
    locale === 'ar' ? selectedService.labelAr : selectedService.labelFr;

  const handleRecenter = () => {
    recenterRotate.setValue(0);
    Animated.sequence([
      Animated.timing(recenterRotate, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.timing(recenterRotate, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();
  };

  const rotateInterpolate = recenterRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const handleOpenMenu = () => {
    navigation?.navigate?.(ROUTES.MENU_DRAWER);
  };

  const handleOrderService = () => {
    navigation?.navigate?.(ROUTES.REQUEST_DETAILS, {
      category: selectedService.id,
      categoryLabel: selectedServiceLabel,
      query: searchQuery.trim(),
      lang: locale,
    });
  };

  const handleExpressOrder = () => {
    navigation?.navigate?.(ROUTES.REQUEST_DETAILS, {
      category: selectedService.id,
      express: true,
      lang: locale,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Full-screen Map Background */}
      <View style={StyleSheet.absoluteFill}>
        <MapCanvas />

        <SafeAreaView style={styles.topControlsSafe}>
          <View style={styles.topControlsRow}>
            <Pressable
              accessibilityLabel="Menu principal"
              accessibilityRole="button"
              onPress={handleOpenMenu}
              style={({ pressed }) => [styles.roundIconBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.menuGlyph}>☰</Text>
            </Pressable>

            <View style={styles.rightControls}>
              <View style={styles.activePill}>
                <View style={styles.activeDot} />
                <Text style={styles.activePillText}>{t.activeArtisans}</Text>
              </View>

              <Pressable
                accessibilityLabel="Recentrer ma position"
                accessibilityRole="button"
                onPress={handleRecenter}
                style={({ pressed }) => [styles.recenterBtn, pressed && styles.pressedScale]}
              >
                <Animated.Text
                  style={[styles.recenterGlyph, { transform: [{ rotate: rotateInterpolate }] }]}
                >
                  ◎
                </Animated.Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>

        <View style={styles.userPinWrap}>
          <View style={styles.locationBadge}>
            <View style={styles.locationBadgeDot} />
            <Text style={styles.locationBadgeText}>{t.userLocation}</Text>
          </View>
          <View style={styles.userPinPulseOuter}>
            <View style={styles.userPinPulseInner}>
              <View style={styles.userPinCore}>
                <Text style={styles.userPinGlyph}>⌂</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.artisanPin, styles.pinPlumber]}>
          <View style={[styles.etaTag, styles.etaTagTeal]}>
            <Text style={styles.etaTextTeal}>4 min</Text>
          </View>
          <View style={styles.artisanBubble}>
            <Text style={styles.artisanEmoji}>🔧</Text>
          </View>
        </View>

        <View style={[styles.artisanPin, styles.pinElectrician]}>
          <View style={[styles.etaTag, styles.etaTagSaffron]}>
            <Text style={styles.etaTextSaffron}>7 min</Text>
          </View>
          <View style={styles.artisanBubble}>
            <Text style={styles.artisanEmoji}>⚡</Text>
          </View>
        </View>

        <View style={[styles.artisanPin, styles.pinPainter]}>
          <View style={[styles.etaTag, styles.etaTagMuted]}>
            <Text style={styles.etaTextMuted}>12 min</Text>
          </View>
          <View style={styles.artisanBubble}>
            <Text style={styles.artisanEmojiSmall}>🎨</Text>
          </View>
        </View>
      </View>

      {/* Draggable Majorelle Bottom Sheet */}
      <MajorelleBottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={['54%', '88%']}
        scrollable
        contentContainerStyle={styles.sheetBody}
      >
        {/* Express Mode Banner */}
        <View style={styles.emergencyBanner}>
          <View style={styles.emergencyLeft}>
            <Text style={styles.emergencyBolt}>⚡</Text>
            <Text style={styles.emergencyText}>{t.emergencyMode}</Text>
          </View>
          <Text style={styles.emergencyActive}>{t.activeBadge}</Text>
        </View>

        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingLeft}>
            <View style={styles.greetingMeta}>
              <Text style={styles.greetingName}>{t.greeting(firstName)}</Text>
              <Text style={styles.waveEmoji}>👋</Text>
              <View style={styles.vipBadge}>
                <Text style={styles.vipText}>{t.vipBadge}</Text>
              </View>
            </View>
            <Text style={styles.promptTitle}>{t.prompt}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={({ pressed }) => [styles.bellBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.bellGlyph}>🔔</Text>
          </Pressable>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t.searchPlaceholder}
            placeholderTextColor={PALETTE.onSurfaceVariant}
            returnKeyType="search"
            onSubmitEditing={handleOrderService}
            style={styles.searchInput}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filtres"
            style={({ pressed }) => [styles.filterBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.filterGlyph}>⚙</Text>
          </Pressable>
        </View>

        {/* Service Categories */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>{t.nearbyTitle}</Text>
            <Pressable hitSlop={6} onPress={() => navigation?.navigate?.(ROUTES.SEARCH_SERVICE)}>
              <Text style={styles.seeAllText}>{t.seeAll}</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesRow}
          >
            {SERVICES.map((service) => {
              const isActive = service.id === selectedServiceId;
              const label = locale === 'ar' ? service.labelAr : service.labelFr;
              const price = locale === 'ar' ? service.priceAr : service.priceFr;

              return (
                <Pressable
                  key={service.id}
                  accessibilityRole="button"
                  onPress={() => setSelectedServiceId(service.id)}
                  style={({ pressed }) => [
                    styles.categoryTile,
                    isActive && styles.categoryTileActive,
                    pressed && styles.pressedScale,
                  ]}
                >
                  <View
                    style={[
                      styles.categoryIconBox,
                      {
                        backgroundColor: isActive ? 'rgba(0, 90, 81, 0.15)' : service.iconBg,
                      },
                    ]}
                  >
                    <Text style={styles.categoryEmoji}>{service.icon}</Text>
                  </View>
                  <Text
                    style={[styles.categoryLabel, isActive && styles.categoryLabelActive]}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                  <Text
                    style={[styles.categoryPrice, isActive && styles.categoryPriceActive]}
                    numberOfLines={1}
                  >
                    {price}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Express CTA Card */}
        <View style={styles.expressCard}>
          <View style={styles.expressLeft}>
            <View style={styles.expressIconWrap}>
              <Text style={styles.expressIcon}>⚡</Text>
            </View>
            <View style={styles.expressTextCol}>
              <Text style={styles.expressTitle}>{t.expressTitle}</Text>
              <Text style={styles.expressSubtitle}>{t.expressSubtitle}</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={handleExpressOrder}
            style={({ pressed }) => [styles.proposeBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.proposeText}>{t.propose}</Text>
          </Pressable>
        </View>

        {/* Recent Saved Addresses */}
        <View style={styles.sectionBlock}>
          <Text style={styles.addressHeader}>{t.recentAddresses}</Text>
          <View style={styles.addressList}>
            {RECENT_ADDRESSES.map((addr) => (
              <Pressable
                key={addr.id}
                accessibilityRole="button"
                onPress={handleOrderService}
                style={({ pressed }) => [styles.addressRow, pressed && styles.addressRowPressed]}
              >
                <View style={styles.addressLeft}>
                  <View style={styles.addressIconBox}>
                    <Text style={styles.addressEmoji}>{addr.icon}</Text>
                  </View>
                  <View>
                    <Text style={styles.addressTitle}>
                      {locale === 'ar' ? addr.titleAr : addr.titleFr}
                    </Text>
                    <Text style={styles.addressSubtitle}>{addr.subtitle}</Text>
                  </View>
                </View>

                <View style={styles.addressRight}>
                  {addr.isFavorite ? (
                    <View style={styles.favBadge}>
                      <Text style={styles.favText}>{t.favorite}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Primary CTA */}
        <Pressable
          accessibilityRole="button"
          onPress={handleOrderService}
          style={({ pressed }) => [styles.primaryCta, pressed && styles.primaryCtaPressed]}
        >
          <Text style={styles.primaryCtaIcon}>🛠</Text>
          <Text style={styles.primaryCtaText}>{t.orderCta(selectedServiceLabel)}</Text>
        </Pressable>
      </MajorelleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.surface },
  topControlsSafe: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 12 : 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  topControlsRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  menuGlyph: { color: PALETTE.onSurface, fontSize: 20, lineHeight: 22 },
  rightControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  activePill: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activeDot: { width: 8, height: 8, borderRadius: 999, backgroundColor: PALETTE.tertiary },
  activePillText: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '600' },
  recenterBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  recenterGlyph: { color: PALETTE.primaryContainer, fontSize: 20, fontWeight: '700' },
  userPinWrap: { position: 'absolute', left: '33%', top: 148, alignItems: 'center', zIndex: 10 },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(44, 51, 82, 0.95)',
    marginBottom: 6,
  },
  locationBadgeDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: PALETTE.primaryContainer },
  locationBadgeText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  userPinPulseOuter: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPinPulseInner: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPinCore: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPinGlyph: { color: PALETTE.onPrimaryContainer, fontSize: 18, fontWeight: '700' },
  artisanPin: { position: 'absolute', alignItems: 'center', zIndex: 10 },
  pinPlumber: { left: '16%', top: 96 },
  pinElectrician: { left: '71%', top: 118 },
  pinPainter: { left: '74%', top: 234 },
  etaTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, marginBottom: 4 },
  etaTagTeal: { backgroundColor: PALETTE.tertiaryContainer },
  etaTagSaffron: { backgroundColor: PALETTE.primaryContainer },
  etaTagMuted: { backgroundColor: PALETTE.surfaceContainerHighest },
  etaTextTeal: { color: PALETTE.onTertiaryContainer, fontSize: 10, fontWeight: '700' },
  etaTextSaffron: { color: PALETTE.onPrimaryContainer, fontSize: 10, fontWeight: '700' },
  etaTextMuted: { color: PALETTE.secondary, fontSize: 10, fontWeight: '600' },
  artisanBubble: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  artisanEmoji: { fontSize: 15 },
  artisanEmojiSmall: { fontSize: 14 },
  sheetBody: { gap: 16, paddingBottom: 32 },
  emergencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: 'rgba(33, 40, 71, 0.92)',
  },
  emergencyLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emergencyBolt: { fontSize: 15 },
  emergencyText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  emergencyActive: {
    color: PALETTE.tertiary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  greetingLeft: { flex: 1, minWidth: 0 },
  greetingMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  greetingName: { color: PALETTE.onSurfaceVariant, fontSize: 12, fontWeight: '500' },
  waveEmoji: { fontSize: 13 },
  vipBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  vipText: { color: PALETTE.tertiary, fontSize: 10, fontWeight: '600' },
  promptTitle: { color: PALETTE.onSurface, fontSize: 18, lineHeight: 24, fontWeight: '700', marginTop: 2 },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellGlyph: { fontSize: 18 },
  searchBar: {
    height: 48,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, color: PALETTE.onSurface, fontSize: 15, paddingVertical: 0 },
  filterBtn: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterGlyph: { color: PALETTE.primaryContainer, fontSize: 14 },
  sectionBlock: { gap: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionLabel: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  seeAllText: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '500' },
  categoriesRow: { gap: 10, paddingVertical: 2 },
  categoryTile: {
    width: 78,
    height: 86,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  categoryTileActive: { backgroundColor: PALETTE.tertiaryContainer },
  categoryIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  categoryEmoji: { fontSize: 18 },
  categoryLabel: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  categoryLabelActive: { color: PALETTE.onTertiaryContainer, fontWeight: '700' },
  categoryPrice: { color: PALETTE.onSurfaceVariant, fontSize: 10, fontWeight: '500', marginTop: 1 },
  categoryPriceActive: { color: PALETTE.onTertiaryContainer, opacity: 0.85 },
  expressCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: PALETTE.surfaceContainerHigh,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  expressLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 },
  expressIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expressIcon: { fontSize: 18 },
  expressTextCol: { flex: 1, minWidth: 0 },
  expressTitle: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  expressSubtitle: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 1 },
  proposeBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proposeText: { color: PALETTE.onPrimaryContainer, fontSize: 12, fontWeight: '700' },
  addressHeader: {
    color: PALETTE.outline,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  addressList: { gap: 8 },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainer,
  },
  addressRowPressed: { backgroundColor: PALETTE.surfaceContainerHigh },
  addressLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addressIconBox: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressEmoji: { fontSize: 16 },
  addressTitle: { color: PALETTE.onSurface, fontSize: 14, fontWeight: '600' },
  addressSubtitle: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  addressRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  favBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 215, 196, 0.3)',
  },
  favText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '500' },
  chevron: { color: PALETTE.outline, fontSize: 20, lineHeight: 20 },
  primaryCta: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    elevation: 6,
  },
  primaryCtaPressed: { transform: [{ scale: 0.98 }], opacity: 0.92 },
  primaryCtaIcon: { fontSize: 18 },
  primaryCtaText: { color: PALETTE.onPrimaryContainer, fontSize: 16, fontWeight: '700' },
  pressedScale: { transform: [{ scale: 0.95 }] },
});
