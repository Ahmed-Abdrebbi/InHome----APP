import React, { useEffect, useMemo, useState } from 'react';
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
import { ROUTES } from '../../../app/navigation/routes';
import clientApi from '../api/clientApi';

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
  outlineVariant: '#514532',
  primary: '#ffd79b',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimaryFixed: '#281900',
  secondary: '#bdc2ff',
  secondaryContainer: '#1023d7',
  tertiary: '#63f4e0',
  onTertiary: '#003731',
};

const ARTISAN_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDGgHqj6kgnrlVLESqfqs9n1A5Hpy1ih6H3mykTYkSMX5l8A3MfmMqLtsmA9uIsjcJbDS6XU9yZm0pxBfc9Suy6CIBWugs-cGkfDdwDGOGd2ESUz2Pj6e5OjNs_n5pqS4UixdKCOhzSGZ5OPO8_-iG9g-z1uo5V7CnS5tuhtCqidylXv135362xUCBRMZTAyS3_NYGLU-hp6alLYbdDqGX6ZPaOB7l9bQ2W8FNupNQ2eVopg4YkrSkj4TC5jNun2vXkg2b0mRdAxBTZ';

const ORDERS = {
  active: [
    {
      id: 'renovation-1',
      type: 'quote',
      titleFr: 'Rénovation salle de bain',
      titleAr: 'تجديد الحمام',
      addressFr: 'Av. Marrakech, Imm. 14 • Racine',
      addressAr: 'شارع مراكش، عمارة 14 • راسين',
      statusFr: 'Devis complet • En attente',
      statusAr: 'عرض كامل • قيد الانتظار',
      visitFr: 'Visite technique + métré sous 24h',
      visitAr: 'زيارة تقنية + قياس خلال 24 ساعة',
      visitTimeFr: 'Demain, 11:00',
      visitTimeAr: 'غداً، 11:00',
      hubFr: 'Artisan certifié InHome • Hub Racine Nord assigné',
      hubAr: 'حرفي معتمد InHome • مركز راسين الشمالي',
      price: 350,
      priceSubFr: 'Acompte devis déductible',
      priceSubAr: 'تسبيق العرض قابل للخصم',
      ctaFr: 'Suivre le devis',
      ctaAr: 'تتبع العرض',
    },
    {
      id: 'plumbing-2',
      type: 'express',
      titleFr: "Réparation fuite d'eau",
      titleAr: 'إصلاح تسرب المياه',
      subFr: "Plomberie d'urgence • Express",
      subAr: 'سباكة مستعجلة • سريع',
      statusFr: 'En route (4 min)',
      statusAr: 'في الطريق (4 د)',
      artisanName: 'Youssef Benali',
      rating: 4.9,
      reviews: 142,
      price: 80,
      paymentFr: 'Espèces (Cash)',
      paymentAr: 'نقداً (Cash)',
      code: '4829',
      ctaFr: 'Voir sur la carte',
      ctaAr: 'عرض على الخريطة',
    },
  ],
  completed: [
    {
      id: 'done-1',
      type: 'completed',
      titleFr: 'Débouchage évier cuisine',
      titleAr: 'تسليك حوض المطبخ',
      addressFr: 'Maârif, Casablanca',
      addressAr: 'المعاريف، الدار البيضاء',
      dateFr: '14 Déc 2026',
      dateAr: '14 دجنبر 2026',
      artisanName: 'Karim Tazi',
      price: 120,
    },
  ],
  canceled: [
    {
      id: 'cancel-1',
      type: 'canceled',
      titleFr: 'Vérification tableau électrique',
      titleAr: 'فحص اللوحة الكهربائية',
      addressFr: 'Gauthier, Casablanca',
      addressAr: 'غوتييه، الدار البيضاء',
      dateFr: '02 Déc 2026',
      dateAr: '02 دجنبر 2026',
      price: 90,
    },
  ],
};

const COPY = {
  fr: {
    title: 'Mes demandes',
    subtitle: 'Casablanca & Régions • En temps réel',
    tabActive: 'En cours',
    tabDone: 'Terminées',
    tabCanceled: 'Annulées',
    codeLabel: 'Code :',
    quickTitle: "Besoin d'un autre dépannage ?",
    quickSub: 'Électricité, peinture, serrurerie...',
    quickBtn: '+ Demander',
    guarantee: 'Garantie intervention sereine • Tarifs transparents InHome',
    emptyTitle: 'Aucune demande dans cet onglet',
    emptySub: 'Vos demandes passées ou annulées apparaîtront ici.',
    navExplorer: 'Explorer',
    navDemandes: 'Demandes',
    navMessages: 'Messages',
    navProfil: 'Profil',
    supportTitle: 'Support InHome',
    supportMsg: 'Assistance disponible 24/7 pour vos interventions en cours.',
  },
  ar: {
    title: 'طلباتي',
    subtitle: 'الدار البيضاء والجهات • مباشر',
    tabActive: 'الجارية',
    tabDone: 'المنتهية',
    tabCanceled: 'الملغاة',
    codeLabel: 'الرمز :',
    quickTitle: 'تحتاج إصلاحاً آخر؟',
    quickSub: 'كهرباء، صباغة، أقفال...',
    quickBtn: '+ طلب',
    guarantee: 'ضمان تدخل آمن • أسعار شفافة InHome',
    emptyTitle: 'لا توجد طلبات في هذا القسم',
    emptySub: 'ستظهر طلباتك المنتهية أو الملغاة هنا.',
    navExplorer: 'استكشاف',
    navDemandes: 'الطلبات',
    navMessages: 'الرسائل',
    navProfil: 'حسابي',
    supportTitle: 'دعم InHome',
    supportMsg: 'فريق المساعدة متوفر 24/7 لتدخلاتك الجارية.',
  },
};

export default function HistoryScreen({ navigation, route }) {
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'completed' | 'canceled'
  const currentList = ORDERS[activeTab] || [];

  useEffect(() => {
    clientApi.getMyBookings().catch(() => {});
  }, []);

  const handleSupport = () => {
    Alert.alert(t.supportTitle, t.supportMsg, [{ text: 'OK' }]);
  };

  const handleOpenTracking = (item) => {
    navigation?.navigate?.(ROUTES.JOB_TRACKING || ROUTES.MAP_HOME, {
      selectedOffer: { name: item.artisanName, rating: item.rating, missions: item.reviews },
      price: item.price,
      arrivalCode: item.code,
      lang: locale,
    });
  };

  const handleOpenQuote = (item) => {
    navigation?.navigate?.(ROUTES.PAYMENT_CONFIRMATION || ROUTES.MAP_HOME, {
      price: item.price,
      categoryLabel: locale === 'ar' ? item.titleAr : item.titleFr,
      lang: locale,
    });
  };

  const handleNewRequest = () => {
    navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <SafeAreaView style={styles.safe}>
        {/* Top Bar */}
        <View style={styles.topHeader}>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.pageTitle}>{t.title}</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{ORDERS.active.length}</Text>
              </View>
            </View>
            <View style={styles.subRow}>
              <View style={styles.liveDot} />
              <Text style={styles.subText}>{t.subtitle}</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Support InHome"
            onPress={handleSupport}
            style={({ pressed }) => [styles.supportBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.supportIcon}>🎧</Text>
          </Pressable>
        </View>

        {/* Segmented Tab Bar */}
        <View style={styles.tabsWrap}>
          <View style={styles.tabsContainer}>
            {[
              { id: 'active', label: t.tabActive, count: ORDERS.active.length },
              { id: 'completed', label: t.tabDone },
              { id: 'canceled', label: t.tabCanceled },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.tabBtn, selected && styles.tabBtnActive]}
                >
                  <Text style={[styles.tabText, selected && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                  {typeof tab.count === 'number' ? (
                    <View style={[styles.tabPill, selected && styles.tabPillActive]}>
                      <Text style={[styles.tabPillText, selected && styles.tabPillTextActive]}>
                        {tab.count}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Scrollable Cards */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {currentList.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>{t.emptyTitle}</Text>
              <Text style={styles.emptySub}>{t.emptySub}</Text>
            </View>
          ) : (
            currentList.map((item) => {
              if (item.type === 'quote') {
                return (
                  <View key={item.id} style={styles.quoteCard}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.cardTopLeft}>
                        <View style={styles.quoteIconBox}>
                          <Text style={styles.quoteEmoji}>🛁</Text>
                        </View>
                        <View style={styles.cardTitleCol}>
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {locale === 'ar' ? item.titleAr : item.titleFr}
                          </Text>
                          <Text style={styles.addressText} numberOfLines={1}>
                            📍 {locale === 'ar' ? item.addressAr : item.addressFr}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.quoteBadge}>
                        <Text style={styles.quoteBadgeText} numberOfLines={1}>
                          {locale === 'ar' ? item.statusAr : item.statusFr}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.middleBox}>
                      <View style={styles.visitRow}>
                        <Text style={styles.visitText} numberOfLines={1}>
                          🗓 {locale === 'ar' ? item.visitAr : item.visitFr}
                        </Text>
                        <Text style={styles.visitTime}>
                          {locale === 'ar' ? item.visitTimeAr : item.visitTimeFr}
                        </Text>
                      </View>
                      <View style={styles.hubDivider} />
                      <Text style={styles.hubText}>
                        ✓ {locale === 'ar' ? item.hubAr : item.hubFr}
                      </Text>
                    </View>

                    <View style={styles.cardFooterRow}>
                      <View>
                        <View style={styles.priceRow}>
                          <Text style={styles.quotePrice}>{item.price} DH</Text>
                          <Text style={styles.madLabel}>MAD</Text>
                        </View>
                        <Text style={styles.priceNote}>
                          {locale === 'ar' ? item.priceSubAr : item.priceSubFr}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => handleOpenQuote(item)}
                        style={({ pressed }) => [styles.quoteCta, pressed && styles.pressedScale]}
                      >
                        <Text style={styles.quoteCtaText}>
                          {locale === 'ar' ? item.ctaAr : item.ctaFr} →
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              }

              if (item.type === 'express') {
                return (
                  <View key={item.id} style={styles.expressCard}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.cardTopLeft}>
                        <View style={styles.expressIconBox}>
                          <Text style={styles.expressEmoji}>🔧</Text>
                        </View>
                        <View>
                          <Text style={styles.cardTitle}>
                            {locale === 'ar' ? item.titleAr : item.titleFr}
                          </Text>
                          <Text style={styles.expressSub}>
                            {locale === 'ar' ? item.subAr : item.subFr}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.liveEtaBadge}>
                        <View style={styles.etaDot} />
                        <Text style={styles.liveEtaText}>
                          {locale === 'ar' ? item.statusAr : item.statusFr}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.middleBoxRow}>
                      <View style={styles.artisanInfo}>
                        <View style={styles.avatarWrap}>
                          <Image source={{ uri: ARTISAN_AVATAR }} style={styles.avatarImg} />
                          <View style={styles.avatarBadge}>
                            <Text style={styles.avatarBadgeText}>🛠</Text>
                          </View>
                        </View>
                        <View>
                          <Text style={styles.artisanName}>{item.artisanName}</Text>
                          <Text style={styles.artisanRating}>
                            ★ <Text style={styles.ratingBold}>{item.rating}</Text> ({item.reviews})
                          </Text>
                        </View>
                      </View>

                      <View style={styles.expressPriceCol}>
                        <Text style={styles.expressPrice}>{item.price} DH</Text>
                        <Text style={styles.paymentMethod}>
                          💵 {locale === 'ar' ? item.paymentAr : item.paymentFr}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.expressFooterRow}>
                      <View style={styles.codePill}>
                        <Text style={styles.codeLabel}>{t.codeLabel}</Text>
                        <Text style={styles.codeValue}>{item.code}</Text>
                      </View>

                      <Pressable
                        onPress={() => handleOpenTracking(item)}
                        style={({ pressed }) => [styles.mapCta, pressed && styles.pressedScale]}
                      >
                        <Text style={styles.mapCtaText}>
                          ➤ {locale === 'ar' ? item.ctaAr : item.ctaFr} →
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              }

              return (
                <View key={item.id} style={styles.historyCard}>
                  <View style={styles.historyTop}>
                    <Text style={styles.cardTitle}>
                      {locale === 'ar' ? item.titleAr : item.titleFr}
                    </Text>
                    <Text style={styles.expressPrice}>{item.price} DH</Text>
                  </View>
                  <Text style={styles.addressText}>
                    {locale === 'ar' ? item.addressAr : item.addressFr} •{' '}
                    {locale === 'ar' ? item.dateAr : item.dateFr}
                  </Text>
                </View>
              );
            })
          )}

          {/* Quick Action Mini-Banner */}
          <View style={styles.quickBanner}>
            <View style={styles.quickLeft}>
              <View style={styles.quickIconCircle}>
                <Text style={styles.quickIcon}>⊕</Text>
              </View>
              <View>
                <Text style={styles.quickTitle}>{t.quickTitle}</Text>
                <Text style={styles.quickSub}>{t.quickSub}</Text>
              </View>
            </View>
            <Pressable
              onPress={handleNewRequest}
              style={({ pressed }) => [styles.quickBtn, pressed && styles.pressedScale]}
            >
              <Text style={styles.quickBtnText}>{t.quickBtn}</Text>
            </Pressable>
          </View>

          <Text style={styles.guaranteeText}>🛡 {t.guarantee}</Text>
        </ScrollView>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <Pressable onPress={handleNewRequest} style={styles.navItem}>
            <Text style={styles.navIcon}>🧭</Text>
            <Text style={styles.navLabel}>{t.navExplorer}</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Text style={[styles.navIcon, styles.navActive]}>🛠</Text>
            <Text style={[styles.navLabel, styles.navActive]}>{t.navDemandes}</Text>
            <View style={styles.navActiveDot} />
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
  safe: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 8 : 0,
  },
  topHeader: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pageTitle: { color: PALETTE.onSurface, fontSize: 24, fontWeight: '700' },
  countBadge: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: { color: PALETTE.onPrimaryFixed, fontSize: 11, fontWeight: '800' },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  liveDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: PALETTE.tertiary },
  subText: { color: PALETTE.onSurfaceVariant, fontSize: 12 },
  supportBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportIcon: { fontSize: 20 },
  tabsWrap: { paddingHorizontal: 20, marginBottom: 14 },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 999,
    padding: 4,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHigh,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tabBtnActive: { backgroundColor: PALETTE.primaryContainer },
  tabText: { color: PALETTE.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: PALETTE.onPrimaryFixed, fontWeight: '700' },
  tabPill: {
    width: 17,
    height: 17,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: { backgroundColor: PALETTE.onPrimaryFixed },
  tabPillText: { color: PALETTE.onSurface, fontSize: 10, fontWeight: '700' },
  tabPillTextActive: { color: PALETTE.primaryContainer, fontWeight: '800' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 92, gap: 14 },
  quoteCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHigh,
    gap: 11,
  },
  expressCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.45)',
    gap: 11,
  },
  historyCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHigh,
    gap: 6,
  },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTopLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, flex: 1, minWidth: 0 },
  cardTitleCol: { flex: 1, minWidth: 0 },
  quoteIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(99, 244, 224, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteEmoji: { fontSize: 21 },
  expressIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 179, 0, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expressEmoji: { fontSize: 20 },
  cardTitle: { color: PALETTE.onSurface, fontSize: 15, fontWeight: '700' },
  addressText: { color: PALETTE.onSurfaceVariant, fontSize: 12, marginTop: 3 },
  expressSub: { color: PALETTE.primary, fontSize: 11, fontWeight: '500', marginTop: 2 },
  quoteBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 35, 215, 0.24)',
    borderWidth: 1,
    borderColor: 'rgba(189, 194, 255, 0.32)',
  },
  quoteBadgeText: { color: PALETTE.secondary, fontSize: 10, fontWeight: '600' },
  liveEtaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(99, 244, 224, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(99, 244, 224, 0.4)',
  },
  etaDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: PALETTE.tertiary },
  liveEtaText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '700' },
  middleBox: {
    backgroundColor: PALETTE.surfaceContainerLowest,
    borderRadius: 13,
    padding: 11,
    borderWidth: 1,
    borderColor: 'rgba(33, 40, 71, 0.7)',
    gap: 7,
  },
  visitRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  visitText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '500', flex: 1 },
  visitTime: { color: PALETTE.onSurfaceVariant, fontSize: 11 },
  hubDivider: { height: 1, backgroundColor: 'rgba(33, 40, 71, 0.5)' },
  hubText: { color: PALETTE.tertiary, fontSize: 11, fontWeight: '500' },
  middleBoxRow: {
    backgroundColor: PALETTE.surfaceContainerLowest,
    borderRadius: 13,
    padding: 11,
    borderWidth: 1,
    borderColor: 'rgba(33, 40, 71, 0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  artisanInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatarWrap: { width: 40, height: 40, position: 'relative' },
  avatarImg: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'rgba(255, 179, 0, 0.6)',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadgeText: { fontSize: 9, color: PALETTE.onTertiary },
  artisanName: { color: PALETTE.onSurface, fontSize: 13, fontWeight: '700' },
  artisanRating: { color: PALETTE.onSurfaceVariant, fontSize: 11, marginTop: 2 },
  ratingBold: { color: PALETTE.onSurface, fontWeight: '700' },
  expressPriceCol: { alignItems: 'flex-end' },
  expressPrice: { color: PALETTE.primaryContainer, fontSize: 16, fontWeight: '800' },
  paymentMethod: { color: PALETTE.onSurfaceVariant, fontSize: 10, marginTop: 2 },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  quotePrice: { color: PALETTE.primary, fontSize: 19, fontWeight: '800' },
  madLabel: { color: PALETTE.onSurfaceVariant, fontSize: 10, fontWeight: '600' },
  priceNote: { color: PALETTE.onSurfaceVariant, fontSize: 10, marginTop: 1 },
  quoteCta: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
  },
  quoteCtaText: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '600' },
  expressFooterRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(33, 40, 71, 0.85)',
    borderWidth: 1,
    borderColor: PALETTE.surfaceVariant,
  },
  codeLabel: { color: PALETTE.onSurfaceVariant, fontSize: 10 },
  codeValue: { color: PALETTE.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  mapCta: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  mapCtaText: { color: PALETTE.onPrimaryFixed, fontSize: 12, fontWeight: '700' },
  quickBanner: {
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHigh,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  quickIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: 'rgba(189, 194, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIcon: { color: PALETTE.secondary, fontSize: 18, fontWeight: '700' },
  quickTitle: { color: PALETTE.onSurface, fontSize: 12, fontWeight: '700' },
  quickSub: { color: PALETTE.onSurfaceVariant, fontSize: 10, marginTop: 1 },
  quickBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: PALETTE.surfaceContainer,
    borderWidth: 1,
    borderColor: PALETTE.surfaceContainerHigh,
  },
  quickBtnText: { color: PALETTE.primary, fontSize: 12, fontWeight: '600' },
  guaranteeText: {
    color: 'rgba(214, 196, 172, 0.8)',
    fontSize: 11,
    textAlign: 'center',
    paddingVertical: 4,
  },
  emptyCard: {
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { color: PALETTE.onSurface, fontSize: 15, fontWeight: '700' },
  emptySub: { color: PALETTE.onSurfaceVariant, fontSize: 12, textAlign: 'center' },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: PALETTE.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: 'rgba(81, 69, 50, 0.35)',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  navIcon: { fontSize: 18, color: PALETTE.onSurfaceVariant },
  navLabel: { fontSize: 11, color: PALETTE.onSurfaceVariant, fontWeight: '500' },
  navActive: { color: PALETTE.primaryContainer, fontWeight: '700' },
  navActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    marginTop: 1,
  },
  msgBadge: {
    position: 'absolute',
    top: -3,
    right: -8,
    minWidth: 15,
    height: 15,
    borderRadius: 999,
    backgroundColor: PALETTE.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  msgBadgeText: { color: PALETTE.onPrimaryFixed, fontSize: 9, fontWeight: '800' },
  pressedScale: { transform: [{ scale: 0.96 }] },
});