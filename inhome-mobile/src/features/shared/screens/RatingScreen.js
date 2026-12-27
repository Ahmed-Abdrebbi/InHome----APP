import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ROUTES } from '../../../app/navigation/routes';
import clientApi from '../../client/api/clientApi';

const COMPLIMENTS = [
  'Ponctuel',
  'Travail propre',
  'Prix honnête',
  'Poli & respectueux',
  'Rapide',
  'Bien équipé',
];

const LABELS = {
  1: 'Décevant',
  2: 'Moyen',
  3: 'Correct',
  4: 'Très bien',
  5: 'Excellent !',
};

export default function RatingScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const providerName = route?.params?.providerName || 'Youssef Benali';
  const [stars, setStars] = useState(5);
  const [selectedTags, setSelectedTags] = useState(['Ponctuel', 'Travail propre', 'Prix honnête']);
  const [comment, setComment] = useState('');
  const [isFavorite, setIsFavorite] = useState(true);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    const bookingId = route?.params?.bookingId;
    if (bookingId) {
      try {
        await clientApi.submitRating({ bookingId, rating: stars, comment });
      } catch {}
    }
    navigation?.reset?.({
      index: 0,
      routes: [{ name: ROUTES.MAP_HOME }],
    });
  };

  return (
    <View style={styles.backdrop}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.closeBtn}>
          <MaterialIcons name="close" size={22} color="#DDE1FF" />
        </Pressable>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.avatarWrap}>
            <MaterialIcons name="person" size={40} color="#FFD79B" />
            <View style={styles.verifiedBadge}>
              <MaterialIcons name="verified" size={16} color="#281900" />
            </View>
          </View>

          <Text style={styles.title}>Comment s'est passée l'intervention ?</Text>
          <Text style={styles.subtitle}>{providerName} • Plomberie • 80 DH • Aujourd'hui</Text>

          {/* 5 Stars */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setStars(n)} hitSlop={8}>
                <MaterialIcons
                  name={n <= stars ? 'star' : 'star-border'}
                  size={42}
                  color="#FFB300"
                />
              </Pressable>
            ))}
          </View>
          <Text style={styles.starLabel}>{LABELS[stars]}</Text>

          {/* Compliment chips */}
          <View style={styles.chipsWrap}>
            {COMPLIMENTS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{tag}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Comment input */}
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Partagez votre expérience avec la communauté..."
            placeholderTextColor="#9E8E78"
            multiline
            style={styles.commentBox}
          />

          {/* Favorite toggle */}
          <View style={styles.favRow}>
            <MaterialIcons name="favorite" size={22} color="#FFB300" />
            <View style={{ flex: 1 }}>
              <Text style={styles.favTitle}>Ajouter aux artisans favoris</Text>
              <Text style={styles.favSub}>Prioritaire pour vos prochaines demandes</Text>
            </View>
            <Switch
              value={isFavorite}
              onValueChange={setIsFavorite}
              trackColor={{ false: '#2C3352', true: '#FFB300' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </ScrollView>

        <Pressable onPress={handleSubmit} style={styles.cta}>
          <Text style={styles.ctaText}>Envoyer mon avis</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#040B2A', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '90%',
    backgroundColor: '#121A38',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  closeBtn: { alignSelf: 'flex-end', width: 38, height: 38, borderRadius: 19, backgroundColor: '#161E3C', alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: 12, paddingBottom: 16 },
  avatarWrap: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#212847', alignItems: 'center', justifyContent: 'center' },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#DDE1FF', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  subtitle: { color: '#D6C4AC', fontSize: 13, textAlign: 'center' },
  starsRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  starLabel: { color: '#FFD79B', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: { backgroundColor: '#161E3C', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  chipActive: { backgroundColor: 'rgba(255,179,0,0.2)' },
  chipText: { color: '#D6C4AC', fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: '#FFD79B', fontWeight: '700' },
  commentBox: {
    width: '100%',
    height: 96,
    borderRadius: 16,
    backgroundColor: '#161E3C',
    padding: 14,
    color: '#DDE1FF',
    fontSize: 14,
    textAlignVertical: 'top',
    marginTop: 4,
  },
  favRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#161E3C',
    borderRadius: 16,
    padding: 14,
  },
  favTitle: { color: '#DDE1FF', fontSize: 14, fontWeight: '600' },
  favSub: { color: '#9E8E78', fontSize: 12, marginTop: 1 },
  cta: { height: 54, borderRadius: 999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  ctaText: { color: '#281900', fontSize: 16, fontWeight: '700' },
});
