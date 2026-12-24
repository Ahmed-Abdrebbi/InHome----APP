import React, { useMemo, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Linking,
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
import { useI18n } from '../../../core/i18n';
import { useAuthStore } from '../../auth/store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.round(SCREEN_WIDTH * 0.82);

const PALETTE = {
  surface: '#09112f',
  surfaceContainerLowest: '#040b2a',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  onSurface: '#dde1ff',
  onPrimary: '#432c00',
  secondary: '#bdc2ff',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
};

const COPY = {
  fr: {
    verifiedClient: 'Client vérifié',
    activeBookings: (n) => `${n} en cours`,
    favoritesCount: (n) => `${n} enregistrés`,
    supportBadge: '24/7',
    becomeWorker: 'Devenir prestataire',
    versionLabel: 'InHome.ma v1.2',
    country: 'Maroc',
    items: {
      bookings: 'Mes demandes',
      history: 'Historique',
      favorites: 'Prestataires favoris',
      addresses: 'Adresses enregistrées',
      notifications: 'Notifications',
      security: 'Sécurité',
      settings: 'Paramètres',
      help: 'Aide',
      support: 'Support',
    },
  },
  ar: {
    verifiedClient: 'عميل موثق',
    activeBookings: (n) => `${n} قيد التنفيذ`,
    favoritesCount: (n) => `${n} محفوظ`,
    supportBadge: '24/7',
    becomeWorker: 'كن مقدم خدمة',
    versionLabel: 'InHome.ma v1.2',
    country: 'المغرب',
    items: {
      bookings: 'طلباتي',
      history: 'السجل',
      favorites: 'الحرفيون المفضلون',
      addresses: 'العناوين المحفوظة',
      notifications: 'الإشعارات',
      security: 'الأمان',
      settings: 'الإعدادات',
      help: 'المساعدة',
      support: 'الدعم',
    },
  },
};

function ZelligeStarWatermark() {
  return (
    <View pointerEvents="none" style={styles.watermarkWrap}>
      <Svg width={420} height={420} viewBox="0 0 200 200" fill={PALETTE.primary}>
        <Polygon points="100,0 128,68 200,68 144,112 168,180 100,138 32,180 56,112 0,68 72,68" />
        <Polygon
          points="100,200 128,132 200,132 144,88 168,20 100,62 32,20 56,88 0,132 72,132"
          transform="rotate(45 100 100)"
        />
        <Circle
          cx="100"
          cy="100"
          r="30"
          fill="none"
          stroke={PALETTE.primary}
          strokeWidth="4"
        />
        <Polygon
          points="100,30 115,75 160,75 125,100 140,145 100,120 60,145 75,100 40,75 85,75"
          fill="none"
          stroke={PALETTE.primary}
          strokeWidth="2"
        />
      </Svg>
    </View>
  );
}

export default function MenuDrawerScreen({
  navigation,
  route,
  activeRoute = 'bookings',
  activeBookingsCount = 0,
  favoritesCount = 0,
  hasUnreadNotifications = false,
  onClose,
  onBecomeWorker,
}) {
  const i18n = useI18n?.() || {};
  const authStore = useAuthStore?.() || {};

  const locale =
    route?.params?.lang === 'ar' || route?.params?.lang === 'fr'
      ? route.params.lang
      : i18n.locale === 'ar'
        ? 'ar'
        : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const user = authStore?.user || {};
  const displayName = user?.full_name?.split(' ')?.[0] || user?.name || 'Ahmed';
  const ratingValue =
    typeof user?.rating === 'number' ? user.rating.toFixed(1).replace('.', ',') : '5,0';
  const avatarUri = user?.avatar_url || null;

  const [selectedKey, setSelectedKey] = useState(route?.params?.activeKey || activeRoute);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleClose = () => {
    if (typeof onClose === 'function') {
      onClose();
      return;
    }
    if (navigation?.closeDrawer) {
      navigation.closeDrawer();
    } else if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const handleNavigate = (key, routeName) => {
    setSelectedKey(key);
    if (routeName && navigation?.navigate) {
      if (typeof onClose === 'function') onClose();
      else navigation?.closeDrawer?.();
      navigation.navigate(routeName);
      return;
    }
    handleClose();
  };

  const handleBecomeWorkerPress = () => {
    if (typeof onBecomeWorker === 'function') {
      onBecomeWorker();
      return;
    }
    handleClose();
    navigation?.navigate?.(ROUTES?.REGISTER || 'Register', {
      role: 'WORKER',
      lang: locale,
    });
  };

  const navItems = [
    {
      key: 'bookings',
      label: t.items.bookings,
      icon: '📋',
      route: ROUTES?.BOOKINGS || 'BookingsList',
      badgeText: activeBookingsCount > 0 ? t.activeBookings(activeBookingsCount) : null,
      badgeVariant: 'saffron',
    },
    {
      key: 'history',
      label: t.items.history,
      icon: '🕒',
      route: ROUTES?.HISTORY || 'BookingHistory',
    },
    {
      key: 'favorites',
      label: t.items.favorites,
      icon: '♡',
      route: ROUTES?.FAVORITES || 'FavoriteWorkers',
      metaText: favoritesCount > 0 ? t.favoritesCount(favoritesCount) : null,
    },
    {
      key: 'addresses',
      label: t.items.addresses,
      icon: '📍',
      route: ROUTES?.ADDRESSES || 'SavedAddresses',
    },
    {
      key: 'notifications',
      label: t.items.notifications,
      icon: '🔔',
      route: ROUTES?.NOTIFICATIONS || 'Notifications',
      hasDot: hasUnreadNotifications,
    },
    {
      key: 'security',
      label: t.items.security,
      icon: '🛡',
      route: ROUTES?.SECURITY || 'Security',
    },
    {
      key: 'settings',
      label: t.items.settings,
      icon: '⚙',
      route: ROUTES?.SETTINGS || 'Settings',
    },
    {
      key: 'help',
      label: t.items.help,
      icon: '❓',
      route: ROUTES?.HELP || 'Help',
    },
    {
      key: 'support',
      label: t.items.support,
      icon: '🎧',
      route: ROUTES?.SUPPORT || 'Support',
      badgeText: t.supportBadge,
      badgeVariant: 'muted',
    },
  ];

  const socialChannels = [
    { label: 'WhatsApp', glyph: '💬', url: 'https://whatsapp.com' },
    { label: 'Instagram', glyph: '📷', url: 'https://instagram.com' },
    { label: 'Facebook', glyph: '🌐', url: 'https://facebook.com' },
    { label: 'FAQ', glyph: '💭', url: 'https://inhome.ma' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.surface} />

      {/* Map Underlay & Dark Scrim */}
      <View style={styles.mapBackdrop}>
        <View style={styles.roadHorizontalTop} />
        <View style={styles.roadVerticalRight} />
        <View style={styles.roadDiagonal} />
        <View style={styles.pinPrimary}>
          <Text style={styles.pinGlyph}>🔧</Text>
        </View>
        <View style={styles.pinSecondary}>
          <Text style={styles.pinGlyphSmall}>⚡</Text>
        </View>
        <View style={styles.scrimOverlay} />
      </View>

      {/* 82% Width Drawer */}
      <Animated.View style={[styles.drawerContainer, { width: DRAWER_WIDTH }]}>
        <ZelligeStarWatermark />

        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Profile Header Card */}
            <View style={styles.headerBlock}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Voir le profil"
                onPress={() => handleNavigate('profile', ROUTES?.PROFILE || 'AccountProfile')}
                style={({ pressed }) => [
                  styles.profileCard,
                  pressed && styles.profileCardPressed,
                ]}
              >
                <View style={styles.profileLeft}>
                  <View style={styles.avatarRing}>
                    {avatarUri && !avatarFailed ? (
                      <Image
                        source={{ uri: avatarUri }}
                        style={styles.avatarImage}
                        onError={() => setAvatarFailed(true)}
                      />
                    ) : (
                      <View style={styles.avatarFallback}>
                        <Text style={styles.avatarInitials}>
                          {displayName.slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                    )}
                    <View style={styles.onlineDot} />
                  </View>

                  <View style={styles.profileMeta}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {displayName}
                    </Text>
                    <View style={styles.ratingRow}>
                      <Text style={styles.starGlyph}>★</Text>
                      <Text style={styles.ratingValue}>{ratingValue}</Text>
                      <Text style={styles.verifiedLabel} numberOfLines={1}>
                        {t.verifiedClient}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.chevronGlyph}>›</Text>
              </Pressable>
            </View>

            <View style={styles.divider} />

            {/* Navigation Items */}
            <View style={styles.navList}>
              {navItems.map((item) => {
                const isActive = selectedKey === item.key;
                return (
                  <Pressable
                    key={item.key}
                    accessibilityRole="button"
                    onPress={() => handleNavigate(item.key, item.route)}
                    style={({ pressed }) => [
                      styles.navItem,
                      isActive && styles.navItemActive,
                      pressed && styles.navItemPressed,
                    ]}
                  >
                    {isActive ? <View style={styles.activeBar} /> : null}

                    <View style={[styles.navLeft, isActive && styles.navLeftActive]}>
                      <View style={styles.iconSlot}>
                        <Text
                          style={[
                            styles.navIcon,
                            isActive && styles.navIconActive,
                          ]}
                        >
                          {item.icon}
                        </Text>
                        {item.hasDot ? <View style={styles.iconUnreadDot} /> : null}
                      </View>
                      <Text
                        style={[
                          styles.navLabel,
                          isActive && styles.navLabelActive,
                        ]}
                        numberOfLines={1}
                      >
                        {item.label}
                      </Text>
                    </View>

                    {item.badgeText ? (
                      <View
                        style={
                          item.badgeVariant === 'saffron'
                            ? styles.badgeSaffron
                            : styles.badgeMuted
                        }
                      >
                        <Text
                          style={
                            item.badgeVariant === 'saffron'
                              ? styles.badgeSaffronText
                              : styles.badgeMutedText
                          }
                        >
                          {item.badgeText}
                        </Text>
                      </View>
                    ) : item.metaText ? (
                      <Text style={styles.metaText}>{item.metaText}</Text>
                    ) : item.hasDot ? (
                      <View style={styles.trailingDot} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {/* Bottom CTA & Footer */}
          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={handleBecomeWorkerPress}
              style={({ pressed }) => [
                styles.workerCta,
                pressed && styles.workerCtaPressed,
              ]}
            >
              <Text style={styles.workerCtaIcon}>🛠</Text>
              <Text style={styles.workerCtaText}>{t.becomeWorker}</Text>
            </Pressable>

            <View style={styles.socialRow}>
              {socialChannels.map((ch) => (
                <Pressable
                  key={ch.label}
                  accessibilityRole="button"
                  accessibilityLabel={ch.label}
                  onPress={() => Linking.openURL?.(ch.url)?.catch(() => {})}
                  style={({ pressed }) => [
                    styles.socialBtn,
                    pressed && styles.socialBtnPressed,
                  ]}
                >
                  <Text style={styles.socialGlyph}>{ch.glyph}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.versionRow}>
              <Text style={styles.versionText}>{t.versionLabel}</Text>
              <Text style={styles.versionDot}>•</Text>
              <Text style={styles.versionText}>{t.country}</Text>
              <View style={styles.countryDot} />
            </View>

            <View style={styles.homeIndicator} />
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* Right 18% Dismiss Strip */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fermer le menu"
        onPress={handleClose}
        style={styles.dismissStrip}
      >
        <View style={styles.dismissPill} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: PALETTE.surface,
  },
  mapBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: PALETTE.surfaceContainerLowest,
  },
  roadHorizontalTop: {
    position: 'absolute',
    top: 175,
    right: -20,
    width: 240,
    height: 12,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    opacity: 0.45,
    transform: [{ rotate: '-6deg' }],
  },
  roadVerticalRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 62,
    width: 14,
    backgroundColor: PALETTE.surfaceContainer,
    opacity: 0.45,
  },
  roadDiagonal: {
    position: 'absolute',
    top: 380,
    right: -20,
    width: 160,
    height: 6,
    backgroundColor: PALETTE.surfaceContainer,
    opacity: 0.45,
    transform: [{ rotate: '28deg' }],
  },
  pinPrimary: {
    position: 'absolute',
    top: 168,
    right: 16,
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinSecondary: {
    position: 'absolute',
    top: 406,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinGlyph: {
    fontSize: 13,
  },
  pinGlyphSmall: {
    fontSize: 11,
  },
  scrimOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 11, 42, 0.72)',
  },
  drawerContainer: {
    height: '100%',
    backgroundColor: PALETTE.surfaceContainerLowest,
    overflow: 'hidden',
    zIndex: 20,
    shadowColor: '#040b2a',
    shadowOpacity: 0.95,
    shadowRadius: 24,
    shadowOffset: { width: 12, height: 0 },
    elevation: 20,
  },
  watermarkWrap: {
    position: 'absolute',
    top: -40,
    left: -96,
    opacity: 0.04,
    pointerEvents: 'none',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  scrollContent: {
    paddingBottom: 16,
  },
  headerBlock: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainerLow,
  },
  profileCardPressed: {
    backgroundColor: PALETTE.surfaceContainer,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  avatarRing: {
    width: 48,
    height: 48,
    borderRadius: 999,
    padding: 2,
    backgroundColor: PALETTE.primaryContainer,
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
  avatarFallback: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: PALETTE.primaryContainer,
    fontSize: 15,
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiaryContainer,
    borderWidth: 2,
    borderColor: PALETTE.surfaceContainerLowest,
  },
  profileMeta: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    color: PALETTE.onSurface,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  starGlyph: {
    color: PALETTE.primaryContainer,
    fontSize: 12,
  },
  ratingValue: {
    color: PALETTE.primaryContainer,
    fontSize: 12,
    fontWeight: '600',
  },
  verifiedLabel: {
    color: 'rgba(189, 194, 255, 0.7)',
    fontSize: 12,
    marginLeft: 4,
  },
  chevronGlyph: {
    color: PALETTE.secondary,
    fontSize: 22,
    paddingHorizontal: 4,
  },
  divider: {
    marginHorizontal: 20,
    height: 1,
    backgroundColor: 'rgba(44, 51, 82, 0.6)',
    marginBottom: 8,
  },
  navList: {
    paddingHorizontal: 8,
    gap: 2,
  },
  navItem: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  navItemActive: {
    backgroundColor: PALETTE.surfaceContainer,
  },
  navItemPressed: {
    backgroundColor: PALETTE.surfaceContainerLow,
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: PALETTE.primaryContainer,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    minWidth: 0,
  },
  navLeftActive: {
    marginLeft: 6,
  },
  iconSlot: {
    position: 'relative',
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 18,
    color: PALETTE.secondary,
  },
  navIconActive: {
    color: PALETTE.primaryContainer,
  },
  iconUnreadDot: {
    position: 'absolute',
    top: -1,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    borderWidth: 2,
    borderColor: PALETTE.surfaceContainerLowest,
  },
  navLabel: {
    color: PALETTE.onSurface,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  navLabelActive: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  badgeSaffron: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
  },
  badgeSaffronText: {
    color: PALETTE.primaryContainer,
    fontSize: 11,
    fontWeight: '600',
  },
  badgeMuted: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  badgeMutedText: {
    color: PALETTE.secondary,
    fontSize: 11,
    fontWeight: '500',
  },
  metaText: {
    color: 'rgba(189, 194, 255, 0.6)',
    fontSize: 12,
  },
  trailingDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 8 : 14,
    backgroundColor: PALETTE.surfaceContainerLowest,
    gap: 14,
  },
  workerCta: {
    height: 56,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  workerCtaPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  workerCtaIcon: {
    fontSize: 18,
  },
  workerCtaText: {
    color: PALETTE.onPrimary,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  socialBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialBtnPressed: {
    backgroundColor: PALETTE.surfaceContainer,
  },
  socialGlyph: {
    fontSize: 14,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  versionText: {
    color: 'rgba(189, 194, 255, 0.5)',
    fontSize: 11,
  },
  versionDot: {
    color: 'rgba(189, 194, 255, 0.5)',
    fontSize: 11,
  },
  countryDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiaryContainer,
  },
  homeIndicator: {
    width: 128,
    height: 4,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
    alignSelf: 'center',
  },
  dismissStrip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
  dismissPill: {
    width: 6,
    height: 48,
    borderRadius: 999,
    backgroundColor: 'rgba(189, 194, 255, 0.3)',
  },
});