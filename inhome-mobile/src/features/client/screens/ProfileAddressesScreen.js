import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { ROUTES } from '../../../app/navigation/routes';

const PALETTE = {
  background: '#09112f',
  surface: '#09112f',
  surfaceContainerLowest: '#040b2a',
  surfaceContainerLow: '#121a38',
  surfaceContainer: '#161e3c',
  surfaceContainerHigh: '#212847',
  surfaceContainerHighest: '#2c3352',
  surfaceVariant: '#2c3352',
  onBackground: '#dde1ff',
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outlineVariant: '#514532',
  primary: '#ffd79b',
  primaryContainer: '#ffb300',
  onPrimaryFixed: '#281900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  onTertiaryFixed: '#00201c',
  error: '#ffb4ab',
  errorContainer: '#93000a',
  sheet: '#121A38',
  saffron: '#FFB300',
  saffronDark: '#281900',
  textMuted: '#8E96BE',
};

const DEFAULT_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrAyRCYJCuDaUDGvyLfNi8HYdn8EbyKPZcrehIdF124d9_nNPCSikFu3Sus6iwxBI1zvm-n6ACxdagheClrfGbN4hQOsDae-lvwltOh_bf4-ue2C5EF0qJr-h5gAmT9JHb1uhiyLmlUjSE8SAyH4b8bLCSQ2CVwvepSpJv7Y87QOkkqSd0pHTKln0ztP9KPWQ-4Xv3IK3BnYrOXufGjs-vjqpSNK2uGNttc5YMUKXsQ28g';

const INITIAL_ADDRESSES = [
  {
    id: 'addr-home',
    labelFr: 'Maison • Racine',
    labelAr: 'المنزل • راسين',
    streetFr: 'Avenue Marrakech, Imm. 14, Casablanca',
    streetAr: 'شارع مراكش، عمارة 14، الدار البيضاء',
    detailFr: 'Étage 3, Apt 12 • Code porte: 4829',
    detailAr: 'الطابق 3، شقة 12 • رمز الباب: 4829',
    isDefault: true,
    icon: '🏠',
    detailIcon: '🔑',
    accent: 'gold',
  },
  {
    id: 'addr-office',
    labelFr: 'Bureau • Maârif',
    labelAr: 'المكتب • المعاريف',
    streetFr: 'Boulevard Bir Anzarane, Casablanca',
    streetAr: 'شارع بئر أنزران، الدار البيضاء',
    detailFr: 'Hub Coworking 2e étage',
    detailAr: 'مركز العمل المشترك الطابق 2',
    isDefault: false,
    icon: '🏢',
    detailIcon: '🏙',
    accent: 'teal',
  },
];

const COPY = {
  fr: {
    pageTitle: 'Mon Profil',
    pageSub: 'الملف الشخصي',
    verified: 'Membre vérifié',
    statJobs: 'Interventions',
    statRating: 'Note client',
    statFavs: 'Favoris',
    artisanTitle: 'Mode Artisan',
    artisanSub: 'Recevez des missions près de chez vous',
    addressesTitle: 'Adresses enregistrées',
    addBtn: 'Ajouter',
    defaultBadge: 'Par défaut',
    prefsTitle: 'Préférences & Paramètres',
    langLabel: 'Langue',
    langValue: 'Français / العربية',
    favsLabel: 'Artisans favoris',
    supportLabel: 'Aide & Support WhatsApp',
    supportBadge: 'Direct 7j/7',
    logoutLabel: 'Déconnexion',
    logoutAr: 'تسجيل الخروج',
    footnote: 'InHome Casablanca • v2.4.1 (Maroc)',
    navExplorer: 'Explorer',
    navDemandes: 'Demandes',
    navMessages: 'Messages',
    navProfil: 'Profil',
    logoutTitle: 'Déconnexion',
    logoutMsg: 'Voulez-vous vraiment vous déconnecter de votre compte InHome ?',
    cancel: 'Annuler',
    confirm: 'Déconnexion',
    artisanModeMsg: 'Activation du Mode Artisan PRO bientôt disponible dans votre espace.',
    addAddressMsg: 'Formulaire d’ajout d’adresse prêt à être branché.',
  },
  ar: {
    pageTitle: 'حسابي',
    pageSub: 'الملف الشخصي',
    verified: 'عضو موثق',
    statJobs: 'تدخلات',
    statRating: 'تقييم العميل',
    statFavs: 'المفضلة',
    artisanTitle: 'وضع الحرفي',
    artisanSub: 'استقبل طلبات بالقرب منك',
    addressesTitle: 'العناوين المسجلة',
    addBtn: 'إضافة',
    defaultBadge: 'افتراضي',
    prefsTitle: 'الإعدادات والتفضيلات',
    langLabel: 'اللغة',
    langValue: 'Français / العربية',
    favsLabel: 'الحرفيون المفضلون',
    supportLabel: 'مساعدة ودعم واتساب',
    supportBadge: 'مباشر 7/7',
    logoutLabel: 'تسجيل الخروج',
    logoutAr: 'Déconnexion',
    footnote: 'InHome الدار البيضاء • v2.4.1 (المغرب)',
    navExplorer: 'استكشاف',
    navDemandes: 'الطلبات',
    navMessages: 'الرسائل',
    navProfil: 'حسابي',
    logoutTitle: 'تسجيل الخروج',
    logoutMsg: 'هل تريد حقاً تسجيل الخروج من حسابك في InHome؟',
    cancel: 'إلغاء',
    confirm: 'خروج',
    artisanModeMsg: 'تفعيل وضع الحرفي PRO سيكون متاحاً قريباً في حسابك.',
    addAddressMsg: 'نموذج إضافة عنوان جديد جاهز للربط.',
  },
};

export default function ProfileAddressesScreen({ navigation, route }) {
  const [locale, setLocale] = useState(route?.params?.lang === 'ar' ? 'ar' : 'fr');
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);
  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);

  const userName = route?.params?.userName || 'Ahmed Abdrebbi';
  const userPhone = route?.params?.userPhone || '+212 6 61 45 89 20';

  const handleToggleLanguage = () => {
    setLocale((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  };

  const handleSetDefault = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const handleWhatsAppSupport = () => {
    Linking.openURL('https://wa.me/212600000000').catch(() => {
      Alert.alert(t.supportLabel, '+212 6 00 00 00 00');
    });
  };

  const handleLogout = () => {
    Alert.alert(t.logoutTitle, t.logoutMsg, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.confirm,
        style: 'destructive',
        onPress: () => navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale }),
      },
    ]);
  };

  const handleNavExplorer = () => {
    navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
  };

  const handleNavDemandes = () => {
    navigation?.navigate?.(ROUTES.HISTORY || ROUTES.MAP_HOME, { lang: locale });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View>
              <Text style={styles.pageTitle}>{t.pageTitle}</Text>
              <Text style={styles.pageSub}>{t.pageSub}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Paramètres"
              onPress={handleToggleLanguage}
              style={({ pressed }) => [styles.settingsBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.settingsIcon}>⚙</Text>
            </Pressable>
          </View>

          {/* Hero Profile Card */}
          <View style={styles.heroCard}>
            <View pointerEvents="none" style={styles.heroGlow} />

            <Pressable
              accessibilityLabel="Modifier le profil"
              onPress={() => Alert.alert(t.pageTitle, userName)}
              style={({ pressed }) => [styles.editBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.editIcon}>✎</Text>
            </Pressable>

            <View style={styles.avatarOuter}>
              <View style={styles.avatarRing}>
                <Image source={{ uri: DEFAULT_AVATAR }} style={styles.avatarImg} />
              </View>
              <View style={styles.verifiedOverlay}>
                <View style={styles.verifiedInner}>
                  <Text style={styles.verifiedCheck}>✓</Text>
                </View>
              </View>
            </View>

            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userPhone}>{userPhone}</Text>

            <View style={styles.verifiedPill}>
              <Text style={styles.verifiedPillText}>✓ {t.verified}</Text>
            </View>
          </View>

          {/* 3-Column Bento Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>{t.statJobs}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: PALETTE.primaryContainer }]}>4.9 ★</Text>
              <Text style={styles.statLabel}>{t.statRating}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: PALETTE.secondary }]}>3</Text>
              <Text style={styles.statLabel}>{t.statFavs}</Text>
            </View>
          </View>

          {/* Mode Artisan PRO Banner */}
          <Pressable
            onPress={() => Alert.alert('Mode Artisan PRO', t.artisanModeMsg)}
            style={({ pressed }) => [styles.proBorder, pressed && styles.pressedScale]}
          >
            <View style={styles.proInner}>
              <View style={styles.proLeft}>
                <View style={styles.proIconBox}>
                  <Text style={styles.proEmoji}>🛠</Text>
                </View>
                <View style={styles.proTextCol}>
                  <View style={styles.proTitleRow}>
                    <Text style={styles.proTitle}>{t.artisanTitle}</Text>
                    <View style={styles.proBadge}>
                      <Text style={styles.proBadgeText}>PRO</Text>
                    </View>
                  </View>
                  <Text style={styles.proSub} numberOfLines={1}>
                    {t.artisanSub}
                  </Text>
                </View>
              </View>
              <View style={styles.proArrowCircle}>
                <Text style={styles.proArrow}>→</Text>
              </View>
            </View>
          </Pressable>

          {/* Saved Addresses Section */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionPin}>📍</Text>
                <Text style={styles.sectionTitle}>{t.addressesTitle}</Text>
              </View>
              <Pressable
                onPress={() => Alert.alert(t.addressesTitle, t.addAddressMsg)}
                style={({ pressed }) => [styles.addPill, pressed && styles.pressedScale]}
              >
                <Text style={styles.addPillText}>+ {t.addBtn}</Text>
              </Pressable>
            </View>

            {addresses.map((addr) => {
              const isGold = addr.accent === 'gold';
              return (
                <View key={addr.id} style={styles.addressCard}>
                  <View
                    style={[
                      styles.accentBar,
                      { backgroundColor: isGold ? PALETTE.primaryContainer : PALETTE.tertiary },
                    ]}
                  />
                  <View style={styles.addressTop}>
                    <View style={styles.addressLeft}>
                      <View
                        style={[
                          styles.addressIconBox,
                          {
                            backgroundColor: isGold
                              ? 'rgba(255, 179, 0, 0.14)'
                              : 'rgba(99, 244, 224, 0.14)',
                          },
                        ]}
                      >
                        <Text style={styles.addressEmoji}>{addr.icon}</Text>
                      </View>
                      <View style={styles.addressLabelRow}>
                        <Text style={styles.addressLabel}>
                          {locale === 'ar' ? addr.labelAr : addr.labelFr}
                        </Text>
                        {addr.isDefault ? (
                          <View style={styles.defaultBadge}>
                            <Text style={styles.defaultBadgeText}>{t.defaultBadge}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                    <Pressable
                      accessibilityLabel="Définir par défaut"
                      onPress={() => handleSetDefault(addr.id)}
                      style={styles.moreBtn}
                    >
                      <Text style={styles.moreIcon}>⋮</Text>
                    </Pressable>
                  </View>

                  <View style={styles.addressBody}>
                    <Text style={styles.streetText}>
                      {locale === 'ar' ? addr.streetAr : addr.streetFr}
                    </Text>
                    <Text style={styles.detailText}>
                      {addr.detailIcon} {locale === 'ar' ? addr.detailAr : addr.detailFr}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Preferences & Settings */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionPin}>🎛</Text>
              <Text style={styles.sectionTitle}>{t.prefsTitle}</Text>
            </View>

            <View style={styles.prefsCard}>
              <Pressable onPress={handleToggleLanguage} style={styles.prefRow}>
                <View style={styles.prefLeft}>
                  <View style={styles.prefIconBox}>
                    <Text style={styles.prefEmoji}>🌐</Text>
                  </View>
                  <Text style={styles.prefLabel}>{t.langLabel}</Text>
                </View>
                <View style={styles.prefRight}>
                  <Text style={styles.prefValue}>{t.langValue}</Text>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable
                onPress={() => Alert.alert(t.favsLabel, '3 artisans enregistrés.')}
                style={styles.prefRow}
              >
                <View style={styles.prefLeft}>
                  <View style={[styles.prefIconBox, { backgroundColor: 'rgba(255, 179, 0, 0.14)' }]}>
                    <Text style={styles.prefEmoji}>❤️</Text>
                  </View>
                  <Text style={styles.prefLabel}>{t.favsLabel}</Text>
                </View>
                <View style={styles.prefRight}>
                  <View style={styles.favCountBadge}>
                    <Text style={styles.favCountText}>3</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable onPress={handleWhatsAppSupport} style={styles.prefRow}>
                <View style={styles.prefLeft}>
                  <View style={[styles.prefIconBox, { backgroundColor: 'rgba(99, 244, 224, 0.14)' }]}>
                    <Text style={styles.prefEmoji}>🎧</Text>
                  </View>
                  <Text style={styles.prefLabel}>{t.supportLabel}</Text>
                </View>
                <View style={styles.prefRight}>
                  <View style={styles.supportPill}>
                    <Text style={styles.supportPillText}>{t.supportBadge}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>

              <View style={styles.rowDivider} />

              <Pressable onPress={handleLogout} style={styles.prefRow}>
                <View style={styles.prefLeft}>
                  <View style={[styles.prefIconBox, { backgroundColor: 'rgba(255, 180, 171, 0.12)' }]}>
                    <Text style={styles.prefEmoji}>↪</Text>
                  </View>
                  <Text style={styles.logoutText}>{t.logoutLabel}</Text>
                </View>
                <Text style={styles.logoutAr}>{t.logoutAr}</Text>
              </Pressable>
            </View>
          </View>

          {/* Footnote */}
          <Text style={styles.footnote}>🛡 {t.footnote}</Text>
        </ScrollView>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <Pressable onPress={handleNavExplorer} style={styles.navItem}>
            <Text style={styles.navIcon}>🧭</Text>
            <Text style={styles.navLabel}>{t.navExplorer}</Text>
          </Pressable>

          <Pressable onPress={handleNavDemandes} style={styles.navItem}>
            <View>
              <Text style={styles.navIcon}>🛠</Text>
              <View style={styles.demandDot} />
            </View>
            <Text style={styles.navLabel}>{t.navDemandes}</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <View>
              <Text style={styles.navIcon}>💬</Text>
              <View style={styles.msgBadge}>
                <Text style={styles.msgBadgeText}>1</Text>
              </View>
            </View>
            <Text style={styles.navLabel}>{t.navMessages}</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Text style={[styles.navIcon, styles.navActive]}>👤</Text>
            <Text style={[styles.navLabel, styles.navActive]}>{t.navProfil}</Text>
            <View style={styles.navActiveDot} />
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 94,
    paddingTop: 6,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  pageTitle: { color: PALETTE.onBackground, fontSize: 24, fontWeight: '700' },
  pageSub: { color: PALETTE.onSurfaceVariant, fontSize: 12, opacity: 0.85, marginTop: 1 },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: { color: PALETTE.secondary, fontSize: 18 },
  heroCard: {
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -60,
    width: 190,
    height: 190,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 179, 0, 0.1)',
  },
  editBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIcon: { color: PALETTE.secondary, fontSize: 15 },
  avatarOuter: { width: 96, height: 96, marginBottom: 12, position: 'relative' },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 999,
    padding: 3,
    backgroundColor: PALETTE.primaryContainer,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
  },
  verifiedOverlay: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedInner: {
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheck: { color: PALETTE.onTertiaryFixed, fontSize: 12, fontWeight: '900' },
  userName: { color: PALETTE.onBackground, fontSize: 20, fontWeight: '700' },
  userPhone: { color: PALETTE.onSurfaceVariant, fontSize: 13, marginTop: 2 },
  verifiedPill: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.25)',
  },
  verifiedPillText: { color: PALETTE.tertiary, fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
  },
  statValue: { color: PALETTE.onBackground, fontSize: 20, fontWeight: '700' },
  statLabel: { color: PALETTE.onSurfaceVariant, fontSize: 11, fontWeight: '500', marginTop: 3 },
  proBorder: {
    borderRadius: 22,
    padding: 1.5,
    backgroundColor: PALETTE.secondaryContainer,
  },
  proInner: {
    borderRadius: 20.5,
    backgroundColor: '#13227a',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  proLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 },
  proIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proEmoji: { fontSize: 22 },
  proTextCol: { flex: 1, minWidth: 0 },
  proTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  proTitle: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  proBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: PALETTE.primaryContainer,
  },
  proBadgeText: { color: PALETTE.onPrimaryFixed, fontSize: 10, fontWeight: '800' },
  proSub: { color: PALETTE.secondary, fontSize: 12, marginTop: 2 },
  proArrowCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proArrow: { color: PALETTE.onPrimaryFixed, fontSize: 18, fontWeight: '800' },
  sectionBlock: { gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sectionPin: { fontSize: 17 },
  sectionTitle: { color: PALETTE.onBackground, fontSize: 16, fontWeight: '700' },
  addPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  addPillText: { color: PALETTE.secondary, fontSize: 12, fontWeight: '600' },
  addressCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 14,
    paddingLeft: 17,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
    position: 'relative',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  addressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  addressLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  addressIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressEmoji: { fontSize: 17 },
  addressLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap', flex: 1 },
  addressLabel: { color: PALETTE.onBackground, fontSize: 14, fontWeight: '600' },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.15)',
  },
  defaultBadgeText: { color: PALETTE.tertiary, fontSize: 10, fontWeight: '700' },
  moreBtn: { padding: 4 },
  moreIcon: { color: PALETTE.onSurfaceVariant, fontSize: 18, fontWeight: '700' },
  addressBody: { paddingLeft: 46, marginTop: 6, gap: 3 },
  streetText: { color: 'rgba(221, 225, 255, 0.9)', fontSize: 13 },
  detailText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  prefsCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  prefRow: {
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowDivider: { height: 1, backgroundColor: 'rgba(44, 51, 82, 0.45)' },
  prefLeft: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  prefIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(44, 51, 82, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefEmoji: { fontSize: 16 },
  prefLabel: { color: PALETTE.onBackground, fontSize: 14, fontWeight: '500' },
  prefRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  prefValue: { color: PALETTE.onSurfaceVariant, fontSize: 12, fontWeight: '500' },
  chevron: { color: PALETTE.onSurfaceVariant, fontSize: 20 },
  favCountBadge: {
    width: 21,
    height: 21,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favCountText: { color: PALETTE.onPrimaryFixed, fontSize: 11, fontWeight: '700' },
  supportPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.12)',
  },
  supportPillText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '600' },
  logoutText: { color: PALETTE.error, fontSize: 14, fontWeight: '600' },
  logoutAr: { color: 'rgba(255, 180, 171, 0.65)', fontSize: 12 },
  footnote: {
    color: 'rgba(214, 196, 172, 0.45)',
    fontSize: 11,
    textAlign: 'center',
    paddingVertical: 4,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 68,
    backgroundColor: 'rgba(18, 26, 56, 0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 14,
  },
  navItem: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  navIcon: { fontSize: 19, color: PALETTE.textMuted },
  navLabel: { fontSize: 10, color: PALETTE.textMuted, fontWeight: '500' },
  navActive: { color: PALETTE.saffron, fontWeight: '700' },
  navActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.saffron,
    marginTop: 1,
  },
  demandDot: {
    position: 'absolute',
    top: 0,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: PALETTE.saffron,
  },
  msgBadge: {
    position: 'absolute',
    top: -3,
    right: -8,
    minWidth: 15,
    height: 15,
    borderRadius: 999,
    backgroundColor: PALETTE.saffron,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  msgBadgeText: { color: PALETTE.saffronDark, fontSize: 9, fontWeight: '800' },
  pressedScale: { transform: [{ scale: 0.97 }] },
});