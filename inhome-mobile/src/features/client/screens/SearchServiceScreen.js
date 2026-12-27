import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ROUTES } from '../../../app/navigation/routes';

const SERVICES = [
  { id: 'plumbing', name: 'Plomberie', desc: 'Fuites, robinets, chauffe-eau', price: '~100 DH', icon: 'plumbing', color: '#63F4E0' },
  { id: 'electricity', name: 'Électricité', desc: 'Pannes, prises, éclairage', price: '~120 DH', icon: 'bolt', color: '#FFB300' },
  { id: 'painting', name: 'Peinture', desc: 'Intérieur, murs, retouches', price: '~200 DH', icon: 'format-paint', color: '#FFB4AB' },
  { id: 'cleaning', name: 'Ménage', desc: 'Nettoyage complet, vitres', price: '~150 DH', icon: 'cleaning-services', color: '#BDC2FF' },
  { id: 'ac', name: 'Climatisation', desc: 'Recharge gaz, entretien', price: '~180 DH', icon: 'ac-unit', color: '#63F4E0' },
  { id: 'carpentry', name: 'Menuiserie', desc: 'Portes, serrures, montage', price: '~130 DH', icon: 'carpenter', color: '#FFD79B' },
  { id: 'moving', name: 'Déménagement', desc: 'Transport de meubles, cartons', price: '~350 DH', icon: 'local-shipping', color: '#FFDEAC' },
  { id: 'gardening', name: 'Jardinage', desc: 'Taille, pelouse, arrosage', price: '~140 DH', icon: 'yard', color: '#63F4E0' },
];

export default function SearchServiceScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SERVICES;
    return SERVICES.filter(
      (s) => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (service) => {
    navigation?.navigate?.(ROUTES.REQUEST_DETAILS, {
      category: service.id,
      categoryLabel: service.name,
    });
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
        </Pressable>
        <View style={styles.searchWrap}>
          <MaterialIcons name="search" size={20} color="#D6C4AC" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Quel service cherchez-vous ?"
            placeholderTextColor="#9E8E78"
            autoFocus
            style={styles.input}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <MaterialIcons name="close" size={18} color="#9E8E78" />
            </Pressable>
          ) : null}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Services disponibles</Text>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: Math.max(insets.bottom, 20) + 16 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="search-off" size={40} color="#68729A" />
            <Text style={styles.emptyText}>Aucun service trouvé pour "{query}"</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleSelect(item)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <View style={[styles.iconBox, { backgroundColor: `${item.color}1F` }]}>
              <MaterialIcons name={item.icon} size={24} color={item.color} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardDesc}>{item.desc}</Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.price}>{item.price}</Text>
              <MaterialIcons name="chevron-right" size={20} color="#9E8E78" />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#161E3C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: { flex: 1, color: '#DDE1FF', fontSize: 15, paddingVertical: 0 },
  sectionTitle: {
    color: '#D6C4AC',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  list: { gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161E3C',
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  cardPressed: { backgroundColor: '#212847', transform: [{ scale: 0.99 }] },
  iconBox: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1 },
  cardTitle: { color: '#DDE1FF', fontSize: 16, fontWeight: '700' },
  cardDesc: { color: '#D6C4AC', fontSize: 12, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 2 },
  price: { color: '#FFD79B', fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 48, gap: 10 },
  emptyText: { color: '#9E8E78', fontSize: 14 },
});
