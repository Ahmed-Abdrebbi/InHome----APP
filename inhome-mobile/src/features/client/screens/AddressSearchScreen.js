import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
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
import Svg, { Path } from 'react-native-svg';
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
  onSurface: '#dde1ff',
  onSurfaceVariant: '#d6c4ac',
  outline: '#9e8e78',
  primary: '#ffd79b',
  primaryFixedDim: '#ffba38',
  primaryContainer: '#ffb300',
  onPrimaryContainer: '#6b4900',
  secondary: '#bdc2ff',
  tertiary: '#63f4e0',
  tertiaryContainer: '#3fd7c4',
};

const ADDRESS_CATALOG = [
  {
    id: 'fgdal',
    title: 'Résidence Fgdal, Imm. C',
    matchToken: 'Fgd',
    neighborhood: 'Maârif',
    city: 'Casablanca',
    distance: '1.4 km',
    icon: '🏢',
    kind: 'results',
    savedDefault: false,
  },
  {
    id: 'oasis',
    title: 'Café Fgd Oasis',
    matchToken: 'Fgd',
    neighborhood: 'Quartier Oasis',
    city: 'Casablanca',
    distance: '2.8 km',
    icon: '☕',
    kind: 'results',
    savedDefault: false,
  },
  {
    id: 'fgdani',
    title: 'Pharmacie Fgdani',
    matchToken: 'Fgd',
    neighborhood: 'Racine, Rue El Bohtori',
    city: 'Casablanca',
    distance: '3.2 km',
    icon: '🏥',
    kind: 'results',
    savedDefault: true,
  },
  {
    id: 'bab-fgdoud',
    title: 'Résidence Bab Fgdoud',
    matchToken: 'Fgd',
    neighborhood: "Ain Diab, Bd de l'Océan",
    city: 'Casablanca',
    distance: '5.1 km',
    icon: '🏠',
    kind: 'suggested',
    savedDefault: false,
  },
  {
    id: 'domicile',
    title: 'Résidence Al Manar, Imm. B',
    matchToken: 'Manar',
    neighborhood: 'Racine, Av. Marrakech',
    city: 'Casablanca',
    distance: '0.9 km',
    icon: '📍',
    kind: 'saved',
    savedDefault: true,
  },
  {
    id: 'bureau',
    title: 'Centre-ville, Bd Mohammed V',
    matchToken: 'Mohammed',
    neighborhood: 'Gauthier',
    city: 'Casablanca',
    distance: '2.1 km',
    icon: '💼',
    kind: 'saved',
    savedDefault: true,
  },
];

const PREDICTIVE_SUGGESTIONS = ['"Fgdal"', 'Ghandi', 'Fiduciaire'];

const COPY = {
  fr: {
    title: 'Entrez votre adresse',
    subtitle: 'Casablanca • خدمة المنازل',
    currentPos: 'Ma position actuelle',
    gpsActive: 'GPS actif',
    currentStreet: "Boulevard d'Anfa, Casablanca",
    searchPlaceholder: 'Rechercher une rue, résidence...',
    tabs: {
      results: (n) => `Résultats (${n})`,
      suggested: 'Suggérées',
      saved: 'Enregistrées',
    },
    nearbyHeader: 'Adresses à proximité',
    filter: 'Filtrer',
    pinOnMap: 'Pointer directement sur la carte',
    access: 'Accéder',
    emptyTitle: 'Aucune adresse trouvée',
    emptySub: 'Essayez "Fgd", "Racine" ou pointez directement sur la carte.',
  },
  ar: {
    title: 'أدخل عنوانك',
    subtitle: 'الدار البيضاء • خدمة المنازل',
    currentPos: 'موقعي الحالي',
    gpsActive: 'GPS نشط',
    currentStreet: 'شارع أنفا، الدار البيضاء',
    searchPlaceholder: 'ابحث عن شارع أو إقامة...',
    tabs: {
      results: (n) => `النتائج (${n})`,
      suggested: 'مقترحة',
      saved: 'محفوظة',
    },
    nearbyHeader: 'عناوين قريبة',
    filter: 'تصفية',
    pinOnMap: 'تحديد مباشرة على الخريطة',
    access: 'دخول',
    emptyTitle: 'لم يتم العثور على عنوان',
    emptySub: 'جرب "Fgd" أو "Racine" أو حدد العنوان على الخريطة.',
  },
};

function ZelligeWatermark() {
  return (
    <View pointerEvents="none" style={styles.watermarkWrap}>
      <Svg width={460} height={460} viewBox="0 0 100 100" fill={PALETTE.primary}>
        <Path
          d="M50 0 L61 39 L100 50 L61 61 L50 100 L39 61 L0 50 L39 39 Z"
          opacity={0.035}
        />
        <Path
          d="M50 7 L59 41 L93 50 L59 59 L50 93 L41 59 L7 50 L41 41 Z"
          opacity={0.02}
        />
      </Svg>
    </View>
  );
}

function HighlightedTitle({ title, query }) {
  const q = query.trim();
  if (!q) {
    return <Text style={styles.itemTitle} numberOfLines={1}>{title}</Text>;
  }

  const lowerTitle = title.toLowerCase();
  const lowerQ = q.toLowerCase();
  const idx = lowerTitle.indexOf(lowerQ);

  if (idx === -1) {
    return <Text style={styles.itemTitle} numberOfLines={1}>{title}</Text>;
  }

  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + q.length);
  const after = title.slice(idx + q.length);

  return (
    <Text style={styles.itemTitle} numberOfLines={1}>
      {before}
      <Text style={styles.itemHighlight}>{match}</Text>
      {after}
    </Text>
  );
}

export default function AddressSearchScreen({ navigation, route }) {
  const inputRef = useRef(null);
  const locale = route?.params?.lang === 'ar' ? 'ar' : 'fr';
  const t = useMemo(() => COPY[locale] || COPY.fr, [locale]);

  const [query, setQuery] = useState(route?.params?.query ?? 'Fgd');
  const [activeTab, setActiveTab] = useState('results');
  const [sortByDistance, setSortByDistance] = useState(false);
  const [savedIds, setSavedIds] = useState(() =>
    ADDRESS_CATALOG.filter((item) => item.savedDefault).map((item) => item.id)
  );

  const toggleBookmark = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = ADDRESS_CATALOG.filter((item) => {
      if (activeTab === 'saved' && !savedIds.includes(item.id)) return false;
      if (activeTab === 'suggested' && item.kind !== 'suggested' && item.kind !== 'results') {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.neighborhood.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
      );
    });

    if (activeTab === 'results' && !q) {
      list = ADDRESS_CATALOG.slice(0, 4);
    }

    if (sortByDistance) {
      list = [...list].sort(
        (a, b) => parseFloat(a.distance) - parseFloat(b.distance)
      );
    }

    return list;
  }, [query, activeTab, savedIds, sortByDistance]);

  const handleClose = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.(ROUTES.MAP_HOME, { lang: locale });
    }
  };

  const handlePickAddress = (address) => {
    const payload = {
      id: address.id,
      street: address.title,
      area: `${address.neighborhood.toUpperCase()} • ${address.city.toUpperCase()}`,
      residence: address.title,
      floor: 'Étage 3, N° 12',
      label: address.neighborhood,
      distance: address.distance,
    };

    if (typeof route?.params?.onSelectAddress === 'function') {
      route.params.onSelectAddress(payload);
      navigation?.goBack?.();
      return;
    }

    navigation?.navigate?.(ROUTES.LOCATION_PICKER, {
      ...route?.params,
      address: payload,
      lang: locale,
    });
  };

  const handlePinOnMap = () => {
    navigation?.navigate?.(ROUTES.LOCATION_PICKER, {
      ...route?.params,
      query: query.trim(),
      lang: locale,
    });
  };

  const handlePredictivePress = (token) => {
    const clean = token.replace(/^"+|"+$/g, '');
    setQuery(clean);
    setActiveTab('results');
    inputRef.current?.focus?.();
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ZelligeWatermark />

      <SafeAreaView style={styles.safeArea}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>{t.title}</Text>
            <Text style={styles.headerSubtitle}>{t.subtitle}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            onPress={handleClose}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressedScale]}
          >
            <Text style={styles.closeGlyph}>×</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Stacked Search Form */}
          <View style={styles.formCard}>
            {/* Field 1: Current Position */}
            <Pressable
              onPress={() =>
                handlePickAddress({
                  id: 'current-gps',
                  title: "Boulevard d'Anfa",
                  neighborhood: 'Racine',
                  city: 'Casablanca',
                  distance: '0.0 km',
                })
              }
              style={({ pressed }) => [
                styles.originBox,
                pressed && styles.originBoxPressed,
              ]}
            >
              <View style={styles.originLeft}>
                <View style={styles.originIconCircle}>
                  <Text style={styles.originArrow}>➤</Text>
                </View>
                <View style={styles.originTextCol}>
                  <View style={styles.originTitleRow}>
                    <Text style={styles.originTitle} numberOfLines={1}>
                      {t.currentPos}
                    </Text>
                    <View style={styles.gpsBadge}>
                      <View style={styles.gpsDot} />
                      <Text style={styles.gpsText}>{t.gpsActive}</Text>
                    </View>
                  </View>
                  <Text style={styles.originSub} numberOfLines={1}>
                    {t.currentStreet}
                  </Text>
                </View>
              </View>
              <Text style={styles.checkGlyph}>✓</Text>
            </Pressable>

            {/* Connector Line */}
            <View style={styles.connectorWrap}>
              <View style={styles.connectorLine} />
            </View>

            {/* Field 2: Focused Search Input */}
            <View style={styles.destBox}>
              <Text style={styles.searchGlyph}>🔍</Text>
              <TextInput
                ref={inputRef}
                value={query}
                onChangeText={setQuery}
                placeholder={t.searchPlaceholder}
                placeholderTextColor={PALETTE.outline}
                autoFocus
                returnKeyType="search"
                onSubmitEditing={() => {
                  if (filteredItems[0]) handlePickAddress(filteredItems[0]);
                }}
                style={styles.destInput}
              />
              {query ? (
                <Pressable
                  accessibilityLabel="Effacer"
                  onPress={() => {
                    setQuery('');
                    inputRef.current?.focus?.();
                  }}
                  style={styles.clearBtn}
                >
                  <Text style={styles.clearGlyph}>×</Text>
                </Pressable>
              ) : null}
              <View style={styles.destDivider} />
              <Pressable
                accessibilityLabel="Choisir sur la carte"
                onPress={handlePinOnMap}
                style={styles.mapShortcutBtn}
              >
                <Text style={styles.mapShortcutGlyph}>🗺</Text>
              </Pressable>
            </View>
          </View>

          {/* Filter Segment Tabs */}
          <View style={styles.tabsRow}>
            {[
              { id: 'results', label: t.tabs.results(filteredItems.length) },
              { id: 'suggested', label: t.tabs.suggested },
              { id: 'saved', label: t.tabs.saved },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* List Header */}
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderLabel}>{t.nearbyHeader}</Text>
            <Pressable
              onPress={() => setSortByDistance((prev) => !prev)}
              style={styles.filterBtn}
            >
              <Text style={styles.filterText}>
                ⚙ {t.filter}
                {sortByDistance ? ' • km' : ''}
              </Text>
            </Pressable>
          </View>

          {/* Suggestions List */}
          {filteredItems.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>{t.emptyTitle}</Text>
              <Text style={styles.emptySub}>{t.emptySub}</Text>
            </View>
          ) : (
            <View style={styles.listStack}>
              {filteredItems.map((item) => {
                const isSaved = savedIds.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handlePickAddress(item)}
                    style={({ pressed }) => [
                      styles.resultCard,
                      pressed && styles.resultCardPressed,
                    ]}
                  >
                    <View style={styles.resultLeft}>
                      <View style={styles.resultIconCircle}>
                        <Text style={styles.resultEmoji}>{item.icon}</Text>
                      </View>
                      <View style={styles.resultTextCol}>
                        <HighlightedTitle title={item.title} query={query} />
                        <Text style={styles.resultSub} numberOfLines={1}>
                          {item.neighborhood} • {item.city}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.resultRight}>
                      <Text style={styles.distanceText}>{item.distance}</Text>
                      <Pressable
                        hitSlop={8}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          toggleBookmark(item.id);
                        }}
                        style={styles.bookmarkBtn}
                      >
                        <Text
                          style={[
                            styles.bookmarkGlyph,
                            isSaved && styles.bookmarkActive,
                          ]}
                        >
                          {isSaved ? '🔖' : '📑'}
                        </Text>
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Direct Map Pinpoint CTA */}
          <Pressable
            onPress={handlePinOnMap}
            style={({ pressed }) => [
              styles.pinMapBtn,
              pressed && styles.pressedScaleSoft,
            ]}
          >
            <Text style={styles.pinMapIcon}>📌</Text>
            <Text style={styles.pinMapText}>{t.pinOnMap}</Text>
          </Pressable>
        </ScrollView>

        {/* Predictive Suggestion Strip + Quick Access Action */}
        <View style={styles.predictiveBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.predictiveScroll}
          >
            {PREDICTIVE_SUGGESTIONS.map((token, idx) => (
              <React.Fragment key={token}>
                <Pressable
                  onPress={() => handlePredictivePress(token)}
                  style={styles.predictiveChip}
                >
                  <Text
                    style={[
                      styles.predictiveText,
                      idx === 1 && styles.predictiveTextBold,
                    ]}
                  >
                    {token}
                  </Text>
                </Pressable>
                {idx < PREDICTIVE_SUGGESTIONS.length - 1 ? (
                  <View style={styles.predictiveDivider} />
                ) : null}
              </React.Fragment>
            ))}
          </ScrollView>

          <Pressable
            onPress={() => {
              if (filteredItems[0]) {
                handlePickAddress(filteredItems[0]);
              } else {
                handlePinOnMap();
              }
            }}
            style={({ pressed }) => [
              styles.accessBtn,
              pressed && styles.pressedScale,
            ]}
          >
            <Text style={styles.accessBtnText}>{t.access}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PALETTE.surface,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 8 : 0,
  },
  watermarkWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: PALETTE.onSurface,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(189, 194, 255, 0.72)',
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  closeGlyph: {
    color: PALETTE.onSurface,
    fontSize: 22,
    lineHeight: 24,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingBottom: 24,
    gap: 12,
  },
  formCard: {
    marginHorizontal: 16,
    backgroundColor: PALETTE.surfaceContainerLow,
    borderRadius: 18,
    padding: 10,
    elevation: 6,
  },
  originBox: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  originBoxPressed: {
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  originLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  originIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  originArrow: {
    color: PALETTE.primaryFixedDim,
    fontSize: 14,
  },
  originTextCol: { flex: 1, minWidth: 0 },
  originTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  originTitle: {
    color: PALETTE.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(63, 215, 196, 0.18)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  gpsDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: PALETTE.tertiary,
  },
  gpsText: {
    color: PALETTE.tertiary,
    fontSize: 10,
    fontWeight: '600',
  },
  originSub: {
    color: 'rgba(189, 194, 255, 0.65)',
    fontSize: 12,
    marginTop: 2,
  },
  checkGlyph: {
    color: 'rgba(189, 194, 255, 0.55)',
    fontSize: 16,
    marginLeft: 8,
  },
  connectorWrap: {
    paddingLeft: 27,
    paddingVertical: 3,
  },
  connectorLine: {
    width: 2,
    height: 12,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  destBox: {
    backgroundColor: PALETTE.surfaceContainerHigh,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 186, 56, 0.45)',
  },
  searchGlyph: { fontSize: 16 },
  destInput: {
    flex: 1,
    color: PALETTE.onSurface,
    fontSize: 16,
    fontWeight: '500',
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
    color: PALETTE.onSurface,
    fontSize: 15,
    lineHeight: 17,
  },
  destDivider: {
    width: 1,
    height: 18,
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  mapShortcutBtn: {
    paddingLeft: 4,
  },
  mapShortcutGlyph: { fontSize: 16 },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 2,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainer,
  },
  tabPillActive: {
    backgroundColor: PALETTE.primaryContainer,
  },
  tabText: {
    color: PALETTE.secondary,
    fontSize: 13,
    fontWeight: '500',
  },
  tabTextActive: {
    color: PALETTE.onPrimaryContainer,
    fontWeight: '700',
  },
  listHeader: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listHeaderLabel: {
    color: 'rgba(189, 194, 255, 0.65)',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  filterText: {
    color: PALETTE.primaryFixedDim,
    fontSize: 12,
    fontWeight: '600',
  },
  listStack: {
    paddingHorizontal: 16,
    gap: 8,
  },
  resultCard: {
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultCardPressed: {
    backgroundColor: PALETTE.surfaceContainerHigh,
  },
  resultLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  resultIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultEmoji: { fontSize: 18 },
  resultTextCol: { flex: 1, minWidth: 0 },
  itemTitle: {
    color: PALETTE.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  itemHighlight: {
    color: PALETTE.primaryFixedDim,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  resultSub: {
    color: 'rgba(189, 194, 255, 0.72)',
    fontSize: 12,
    marginTop: 2,
  },
  resultRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginLeft: 8,
  },
  distanceText: {
    color: 'rgba(189, 194, 255, 0.8)',
    fontSize: 12,
  },
  bookmarkBtn: { padding: 2 },
  bookmarkGlyph: { fontSize: 16, opacity: 0.65 },
  bookmarkActive: { opacity: 1 },
  emptyCard: {
    marginHorizontal: 16,
    backgroundColor: PALETTE.surfaceContainer,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    color: PALETTE.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  emptySub: {
    color: PALETTE.onSurfaceVariant,
    fontSize: 12,
    textAlign: 'center',
  },
  pinMapBtn: {
    marginHorizontal: 16,
    marginTop: 4,
    height: 54,
    borderRadius: 999,
    backgroundColor: PALETTE.surfaceContainerHigh,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 4,
  },
  pinMapIcon: { fontSize: 18 },
  pinMapText: {
    color: PALETTE.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  predictiveBar: {
    backgroundColor: PALETTE.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  predictiveScroll: {
    alignItems: 'center',
    gap: 6,
  },
  predictiveChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  predictiveText: {
    color: 'rgba(221, 225, 255, 0.9)',
    fontSize: 13,
    fontWeight: '500',
  },
  predictiveTextBold: {
    color: PALETTE.onSurface,
    fontWeight: '700',
  },
  predictiveDivider: {
    width: 1,
    height: 16,
    backgroundColor: PALETTE.surfaceContainerHighest,
  },
  accessBtn: {
    backgroundColor: PALETTE.primaryContainer,
    paddingHorizontal: 16,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accessBtnText: {
    color: PALETTE.onPrimaryContainer,
    fontSize: 14,
    fontWeight: '700',
  },
  pressedScale: { transform: [{ scale: 0.95 }] },
  pressedScaleSoft: { transform: [{ scale: 0.98 }] },
});