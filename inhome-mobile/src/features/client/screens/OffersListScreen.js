import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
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
import Svg, { Path, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import { ROUTES } from '../../../app/navigation/routes';
import clientApi from '../api/clientApi';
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
  onSecondary: '#0010a2',
  tertiary: '#63f4e0',
  onTertiary: '#003731',
  outlineVariant: '#514532',
  error: '#ffb4ab',
};

const INITIAL_OFFERS = [
  {
    id: 'youssef',
    name: 'Youssef Benali',
    rating: 4.9,
    missions: 142,
    etaMin: 4,
    distanceKm: 1.1,
    price: 80,
    badgeFr: 'Prix accepté',
    badgeAr: 'سعر مقبول',
    subFr: 'Tarif initial',
    subAr: 'السعر الأولي',
    featured: true,
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuALA9b39dyt7ohHDDduO23e1UCzKwfksOa2SUvkD1MXpGzjkKwRFBlX5ABq5w89rQp_bU1i_v7UGCi_UhUHElNEhZRTPNRgPZ6cy5IOyVZrLnW8EZRm42YelajEv3pLi85NxozCKdSWgVQnckKoG2SIsjkaMlucdqaWUsNq8GxSDXpkxvEFqmSa0NMEucGxS9OuOlqx2DgCyDtlwFQvl8B0oubTtulRFaf3_oN5ca8q_b-uSsG0qvAY8_pI3VqMhfCRTIM2g_w3qPty',
  },
  {
    id: 'karim',
    name: 'Karim Tazi',
    rating: 4.8,
    missions: 89,
    etaMin: 7,
    distanceKm: 2.3,
    price: 95,
    badgeFr: 'Matériel inclus',
    badgeAr: 'المواد مشمولة',
    subFr: '',
    subAr: '',
    featured: false,
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD2nLY-pa5rrEKVF1rcR4IadaZyJwTGDxTfSHyhrW9ycDF7ANJ5AtAkOD2tW-Z9X3iAubhT6Fp7h9IGmPSqncIMxPuLNV4BIbDPWWC9GVl9TqW5dz30RpFkLXEqJrHXhZbZphej1lTWbT0KBsxghyE9a4Lf369yfyjQSC--FOxqeO69GajaChQmTjVdZEsdFVVVA49IiLQeZpemx9UnAelBHh1YUuvsiTtCLxv55FTB5uwUP5f5vgFVuP_TrFZcw2l0LRMARqdxZPFD',
  },
  {
    id: 'hassan',
    name: 'Hassan Alami',
    rating: 4.7,
    missions: 64,
    etaMin: 11,
    distanceKm: 3.4,
    price: 85,
    badgeFr: '',
    badgeAr: '',
    subFr: 'Contre-proposition',
    subAr: 'عرض مضاد',
    featured: false,
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAHVxafNIZIDNTpHUxOjXinWJGz7VQkp9mWqjpF9IH5jVFJXyJA2Parn5UpGR_jMq_REbLR9brKzISLUhfd3KiYT12GZCQIJBMhwAFx-l3sZkWnMqUQ3x4-bM_CBwmNr7_TJAy9NPw6qIf-sIUv5iiFaJu9VoJllzlr7oDxYgk1Z9r72MjjX48ZAlUiU4qQCNRTEI3p2wwlOmrz-1vbsyO6Q3gKAV2estNbSOJlXuqa9wFAbQTw6eU06GwIBNzaxYq7NOzQXSee3iTE',
  },
];

const COPY = {
  fr: {
    headerTitle: 'Offres reçues',
    myOffer: 'Mon offre',
    edit: 'Modifier',
    availableSuffix: 'artisans disponibles',
    live: 'En direct',
    location: 'Maârif, Casa',
    filterRecommended: 'Recommandé',
    filterPrice: 'Prix',
    filterClosest: 'Plus proche',
    expiresIn: 'Offre expire dans',
    missions: 'missions',
    refuse: 'Refuser',
    accept: 'Accepter',
    emptyTitle: 'Aucune offre restante',
    emptySub: 'Vous avez refusé toutes les offres. Patientez pour de nouvelles propositions.',
    navExplorer: 'Explorer',
    navDemandes: 'Demandes',
    navMessages: 'Messages',
    navProfil: 'Profil',
  },
  ar: {
    headerTitle: 'العروض المتوصل بها',
    myOffer: 'عرضي',
    edit: 'تعديل',
    availableSuffix: 'حرفيين متاحين',
    live: 'مباشر',
    location: 'المعاريف، الدار البيضاء',
    filterRecommended: 'موصى به',
    filterPrice: 'السعر',
    filterClosest: 'الأقرب',
    expiresIn: 'ينتهي العرض خلال',
    missions: 'مهمة',
    refuse: 'رفض',
    accept: 'قبول',
    emptyTitle: 'لا توجد عروض متبقية',
    emptySub: 'لقد رفضت جميع العروض. انتظر وصول عروض جديدة.',
    navExplorer: 'استكشاف',
    navDemandes: 'الطلبات',
    navMessages: 'الرسائل',
    navProfil: 'حسابي',
  },
};

function MaarifMapCanvas() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 390 300"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Pattern id="zelligeOffers" width="48" height="48" patternUnits="userSpaceOnUse">
        <Path
          d="M24 0 L31 17 L48 24 L31 31 L24 48 L17 31 L0 24 L17 17 Z"
          fill="none"
          stroke="#63f4e0"
          strokeOpacity="0.06"
          strokeWidth="0.75"
        />
        <Rect
          x="20"
          y="20"
          width="8"
          height="8"
          fill="none"
          stroke="#ffd79b"
          strokeOpacity="0.05"
          strokeWidth="0.5"
          transform="rotate(45 24 24)"
        />
      </Pattern>

      <Rect width="390" height="300" fill={PALETTE.surface} />
      <Rect width="390" height="300" fill="url(#zelligeOffers)" />

      {/* Roads */}
      <Path d="M-40 60 L430 260" stroke="#161e3c" strokeWidth="22" strokeLinecap="round" />
      <Path d="M-40 60 L430 260" stroke="#1d274f" strokeWidth="12" strokeLinecap="round" />
      <Path d="M120 -20 L30 320" stroke="#161e3c" strokeWidth="14" />
      <Path d="M120 -20 L30 320" stroke="#1a254b" strokeWidth="8" />
      <Path d="M290 -10 L190 320" stroke="#161e3c" strokeWidth="16" />
      <Path d="M290 -10 L190 320" stroke="#1d274f" strokeWidth="9" />
      <Path d="M10 160 L380 90" stroke="#161e3c" strokeWidth="10" />
      <Path d="M10 160 L380 90" stroke="#1a254b" strokeWidth="5" />
      <Path d="M80 270 L350 200" stroke="#1a254b" strokeWidth="6" />

      {/* Street Labels */}
      <SvgText x="35" y="115" fill="#514532" fontSize="9" fontWeight="600" letterSpacing="1">
        RUE JEAN JAURÈS
      </SvgText>
      <SvgText x="175" y="180" fill="#9e8e78" fontSize="10" fontWeight="700" letterSpacing="1.2" opacity="0.6">
        BD ZERKTOUNI
      </SvgText>
      <SvgText x="210" y="70" fill="#514532" fontSize="9" fontWeight="700" letterSpacing="1.5">
        MAÂRIF
      </SvgText>
    </Svg>
  );
}

export default function OffersListScreen({ navigation, route }) {
  const sheetRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const proposedPrice = route?.params?.price ?? 80;
  const serviceName = route?.params?.categoryLabel || 'Plomberie';

  const [offers, setOffers] = useState(INITIAL_OFFERS);
  const [activeFilter, setActiveFilter] = useState('recommended'); // 'recommended' | 'price' | 'closest'
  const [secondsLeft, setSecondsLeft] = useState(105); // 01:45

  const pulseAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.4,
          duration: 1300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 1300,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();

    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    return () => {
      loop.stop();
      clearInterval(timer);
    };
  }, [pulseAnim]);

  const formattedCountdown = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const sortedOffers = useMemo(() => {
    const copy = [...offers];
    if (activeFilter === 'price') return copy.sort((a, b) => a.price - b.price);
    if (activeFilter === 'closest') return copy.sort((a, b) => a.etaMin - b.etaMin);
    return copy.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating);
  }, [activeFilter, offers]);

  const handleRefuse = (id) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
  };

  const handleAccept = async (offer) => {
    let jobId = route?.params?.bookingId;
    try {
      if (offer?.id && !String(offer.id).startsWith('o_')) {
        const res = await clientApi.acceptOffer(offer.id);
        jobId = res?.booking?.id || jobId;
      }
    } catch {}
    navigation?.navigate?.(ROUTES.JOB_TRACKING || ROUTES.MAP_HOME, {
      ...route?.params,
      jobId,
      selectedOffer: offer,
      price: offer.price,
      lang: locale,
    });
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top App Bar */}
      <SafeAreaView style={styles.headerSafe}>
        <View style={styles.headerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retour"
            onPress={handleBack}
            style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.headerIconText}>←</Text>
          </Pressable>

          <Text style={styles.headerTitle}>{t.headerTitle}</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filtres"
            onPress={() =>
              setActiveFilter((prev) =>
                prev === 'recommended' ? 'price' : prev === 'price' ? 'closest' : 'recommended'
              )
            }
            style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.headerIconText}>⚙</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* Top Map Canvas */}
      <View style={styles.mapSection}>
        <MaarifMapCanvas />

        {/* Floating Request Summary Pill */}
        <View style={styles.summaryPill}>
          <View style={styles.summaryLeft}>
            <View style={styles.dropIconCircle}>
              <Text style={styles.dropEmoji}>💧</Text>
            </View>
            <Text style={styles.summaryText} numberOfLines={1}>
              <Text style={styles.summaryBold}>{serviceName}</Text>
              {' • '}
              {t.myOffer}:{' '}
              <Text style={styles.summaryPrice}>{proposedPrice} DH</Text>
            </Text>
          </View>
          <View style={styles.summaryActions}>
            <Pressable
              onPress={() => navigation?.navigate?.(ROUTES.CONFIRMATION || ROUTES.MAP_HOME, { lang: locale })}
              style={styles.modifyChip}
            >
              <Text style={styles.modifyChipText}>{t.edit}</Text>
            </Pressable>
            <Pressable onPress={handleBack} style={styles.closeChip}>
              <Text style={styles.closeChipText}>✕</Text>
            </Pressable>
          </View>
        </View>

        {/* Client Location Pin + Pulse Ring */}
        <View pointerEvents="none" style={styles.clientAnchor}>
          <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]} />
          <View style={styles.clientPinCircle}>
            <Text style={styles.clientPinEmoji}>⌂</Text>
          </View>
        </View>

        {/* Artisan Pins */}
        <View pointerEvents="none" style={[styles.artisanPin, { left: '16%', top: '34%' }]}>
          <View style={styles.pinTagTeal}>
            <Text style={styles.pinTagTealText}>Youssef • 4m</Text>
          </View>
          <View style={[styles.pinCircle, { backgroundColor: PALETTE.tertiary }]}>
            <Text style={styles.pinEmoji}>🔧</Text>
          </View>
        </View>

        <View pointerEvents="none" style={[styles.artisanPin, { right: '10%', top: '30%' }]}>
          <View style={styles.pinTagGold}>
            <Text style={styles.pinTagGoldText}>Karim • 7m</Text>
          </View>
          <View style={[styles.pinCircle, { backgroundColor: PALETTE.primaryContainer }]}>
            <Text style={styles.pinEmoji}>💧</Text>
          </View>
        </View>

        <View pointerEvents="none" style={[styles.artisanPin, { right: '24%', top: '66%' }]}>
          <View style={[styles.pinCircleSmall, { backgroundColor: PALETTE.secondary }]}>
            <Text style={styles.pinEmojiSmall}>🛠</Text>
          </View>
        </View>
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
        <View style={styles.sheetHeaderRow}>
          <View style={styles.sheetTitleGroup}>
            <Text style={styles.sheetTitle}>
              {offers.length} {t.availableSuffix}
            </Text>
            <View style={styles.liveChip}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{t.live}</Text>
            </View>
          </View>
          <Text style={styles.locationText}>{t.location}</Text>
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
        >
          {[
            { id: 'recommended', label: `✓ ${t.filterRecommended}` },
            { id: 'price', label: `${t.filterPrice} ↕` },
            { id: 'closest', label: `➤ ${t.filterClosest}` },
          ].map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <Pressable
                key={chip.id}
                onPress={() => setActiveFilter(chip.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Offers List */}
        <View style={styles.cardsStack}>
          {sortedOffers.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>{t.emptyTitle}</Text>
              <Text style={styles.emptySub}>{t.emptySub}</Text>
            </View>
          ) : (
            sortedOffers.map((offer) => {
              const badgeText = locale === 'ar' ? offer.badgeAr : offer.badgeFr;
              const subText = locale === 'ar' ? offer.subAr : offer.subFr;
              return (
                <View
                  key={offer.id}
                  style={[styles.offerCard, offer.featured && styles.offerCardFeatured]}
                >
                  {offer.featured ? (
                    <>
                      <View style={styles.countdownTrack}>
                        <View
                          style={[
                            styles.countdownFill,
                            { width: `${Math.max(10, (secondsLeft / 105) * 100)}%` },
                          ]}
                        />
                      </View>
                      <View style={styles.featuredTopRow}>
                        <Text style={styles.countdownLabel}>
                          ⏱ {t.expiresIn} {formattedCountdown}
                        </Text>
                        {badgeText ? (
                          <View style={styles.tealBadge}>
                            <Text style={styles.tealBadgeText}>{badgeText}</Text>
                          </View>
                        ) : null}
                      </View>
                    </>
                  ) : null}

                  <View style={styles.cardMainRow}>
                    <View style={styles.artisanInfo}>
                      <View style={styles.avatarWrap}>
                        <Image source={{ uri: offer.avatar }} style={styles.avatarImg} />
                        <View style={styles.verifiedDot}>
                          <Text style={styles.verifiedCheck}>✓</Text>
                        </View>
                      </View>
                      <View style={styles.artisanTextCol}>
                        <Text style={styles.artisanName} numberOfLines={1}>
                          {offer.name}
                        </Text>
                        <Text style={styles.artisanMeta}>
                          <Text style={styles.starText}>★ {offer.rating}</Text>
                          {' • '}
                          {offer.missions} {t.missions}
                        </Text>
                        <View
                          style={[
                            styles.etaChip,
                            offer.featured ? styles.etaChipTeal : styles.etaChipMuted,
                          ]}
                        >
                          <Text
                            style={[
                              styles.etaChipText,
                              offer.featured ? styles.etaChipTextTeal : styles.etaChipTextMuted,
                            ]}
                          >
                            🚗 {offer.etaMin} min ({offer.distanceKm} km)
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.priceCol}>
                      <Text
                        style={[
                          styles.priceValue,
                          offer.featured && styles.priceValueGold,
                        ]}
                      >
                        {offer.price} DH
                      </Text>
                      {!offer.featured && badgeText ? (
                        <View style={[styles.tealBadge, { marginTop: 4 }]}>
                          <Text style={styles.tealBadgeText}>{badgeText}</Text>
                        </View>
                      ) : subText ? (
                        <Text style={styles.priceSub}>{subText}</Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.cardActions}>
                    <Pressable
                      onPress={() => handleRefuse(offer.id)}
                      style={({ pressed }) => [styles.refuseBtn, pressed && styles.pressedScale]}
                    >
                      <Text style={styles.refuseText}>{t.refuse}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleAccept(offer)}
                      style={({ pressed }) => [styles.acceptBtn, pressed && styles.pressedScale]}
                    >
                      <Text style={styles.acceptText}>
                        {t.accept} {offer.price} DH →
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </MajorelleBottomSheet>

      {/* Bottom Navigation Bar */}
      <SafeAreaView style={styles.bottomNavSafe}>
        <View style={styles.bottomNav}>
          <Pressable
            onPress={() => navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale })}
            style={styles.navItem}
          >
            <Text style={styles.navIcon}>🧭</Text>
            <Text style={styles.navLabel}>{t.navExplorer}</Text>
          </Pressable>
          <Pressable style={styles.navItem}>
            <Text style={[styles.navIcon, styles.navActive]}>🛠</Text>
            <Text style={[styles.navLabel, styles.navActive]}>{t.navDemandes}</Text>
          </Pressable>
          <Pressable style={styles.navItem}>
            <View>
              <Text style={styles.navIcon}>💬</Text>
              <View style={styles.unreadDot} />
            </View>
            <Text style={styles.navLabel}>{t.navMessages}</Text>
          </Pressable>
          <Pressable style={styles.navItem}>
            <Text style={styles.navIcon}>👤</Text>
            <Text style={styles.navLabel}>{t.navProfil}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.background },
  headerSafe: {
    backgroundColor: PALETTE.surfaceContainerLow,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 8 : 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(81, 69, 50, 0.35)',
    zIndex: 40,
  },
  headerBar: {
    height: 52,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconText: { color: PALETTE.onSurface, fontSize: 20, fontWeight: '600' },
  headerTitle: { color: PALETTE.onSurface, fontSize: 18, fontWeight: '700' },
  mapSection: {
    height: 275,
    width: '100%',
    backgroundColor: PALETTE.surfaceContainerLowest,
    overflow: 'hidden',
  },
  summaryPill: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    backgroundColor: 'rgba(18, 26, 56, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.45)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    zIndex: 20,
    elevation: 6,
  },
  summaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  dropIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropEmoji: { fontSize: 12 },
  summaryText: { color: PALETTE.onSurfaceVariant, fontSize: 12, flexShrink: 1 },
  summaryBold: { color: PALETTE.onSurface, fontWeight: '700' },
  summaryPrice: { color: PALETTE.primary, fontWeight: '700' },
  summaryActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modifyChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
  },
  modifyChipText: { color: PALETTE.onSurface, fontSize: 11, fontWeight: '600' },
  closeChip: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeChipText: { color: PALETTE.onSurfaceVariant, fontSize: 11, fontWeight: '700' },
  clientAnchor: {
    position: 'absolute',
    left: '50%',
    top: '58%',
    marginLeft: -22,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 74,
    height: 74,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 179, 0, 0.45)',
  },
  clientPinCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    borderWidth: 2,
    borderColor: PALETTE.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  clientPinEmoji: { color: PALETTE.onPrimaryContainer, fontSize: 20, fontWeight: '700' },
  artisanPin: { position: 'absolute', alignItems: 'center' },
  pinTagTeal: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(18, 26, 56, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.6)',
    marginBottom: 4,
  },
  pinTagTealText: { color: PALETTE.tertiary, fontSize: 10, fontWeight: '700' },
  pinTagGold: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(18, 26, 56, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.6)',
    marginBottom: 4,
  },
  pinTagGoldText: { color: PALETTE.primary, fontSize: 10, fontWeight: '700' },
  pinCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: PALETTE.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  pinEmoji: { fontSize: 13 },
  pinCircleSmall: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: PALETTE.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinEmojiSmall: { fontSize: 11 },
  sheetBody: {
    gap: 12,
    paddingBottom: 90,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sheetTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sheetTitle: { color: PALETTE.onSurface, fontSize: 18, fontWeight: '700' },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.35)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  liveText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '700' },
  locationText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  filtersRow: { gap: 8, paddingVertical: 2 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
  },
  filterChipActive: {
    backgroundColor: PALETTE.primaryContainer,
    borderColor: PALETTE.primaryContainer,
  },
  filterChipText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '500' },
  filterChipTextActive: { color: PALETTE.onPrimaryContainer, fontWeight: '700' },
  cardsStack: { gap: 12 },
  offerCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.35)',
    gap: 10,
    overflow: 'hidden',
  },
  offerCardFeatured: {
    borderColor: 'rgba(255, 179, 0, 0.65)',
    elevation: 6,
  },
  countdownTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  countdownFill: {
    height: '100%',
    backgroundColor: PALETTE.primaryContainer,
  },
  featuredTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  countdownLabel: { color: PALETTE.primary, fontSize: 12, fontWeight: '700' },
  tealBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.35)',
  },
  tealBadgeText: { color: PALETTE.tertiary, fontSize: 10, fontWeight: '700' },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  artisanInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  avatarWrap: { width: 48, height: 48, position: 'relative' },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.45)',
  },
  verifiedDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    borderWidth: 1.5,
    borderColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheck: { color: PALETTE.onTertiary, fontSize: 9, fontWeight: '900' },
  artisanTextCol: { flex: 1, minWidth: 0 },
  artisanName: { color: PALETTE.onSurface, fontSize: 16, fontWeight: '700' },
  artisanMeta: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 1 },
  starText: { color: PALETTE.primary, fontWeight: '700' },
  etaChip: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  etaChipTeal: { backgroundColor: 'rgba(99, 244, 224, 0.12)' },
  etaChipMuted: { backgroundColor: PALETTE.surfaceContainerHigh },
  etaChipText: { fontSize: 11, fontWeight: '600' },
  etaChipTextTeal: { color: PALETTE.tertiary },
  etaChipTextMuted: { color: PALETTE.onSurfaceVariant },
  priceCol: { alignItems: 'flex-end' },
  priceValue: { color: PALETTE.onSurface, fontSize: 21, fontWeight: '700' },
  priceValueGold: { color: PALETTE.primary },
  priceSub: { color: PALETTE.onSurfaceVariant, fontSize: 11, marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 10 },
  refuseBtn: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.background,
    borderWidth: 1,
    borderColor: 'rgba(81, 69, 50, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refuseText: { color: PALETTE.onSurfaceVariant, fontSize: 14, fontWeight: '600' },
  acceptBtn: {
    flex: 1.2,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  acceptText: { color: PALETTE.onPrimaryContainer, fontSize: 14, fontWeight: '700' },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { color: PALETTE.onSurface, fontSize: 16, fontWeight: '700' },
  emptySub: { color: PALETTE.onSurfaceVariant, fontSize: 13, textAlign: 'center' },
  bottomNavSafe: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: PALETTE.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: 'rgba(81, 69, 50, 0.35)',
    zIndex: 50,
  },
  bottomNav: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  navIcon: { fontSize: 18, color: PALETTE.onSurfaceVariant },
  navLabel: { fontSize: 11, color: PALETTE.onSurfaceVariant, fontWeight: '500' },
  navActive: { color: PALETTE.primaryContainer, fontWeight: '700' },
  unreadDot: {
    position: 'absolute',
    top: -1,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  pressedScale: { transform: [{ scale: 0.96 }] },
});