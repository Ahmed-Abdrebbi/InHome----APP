import React, { useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ROUTES } from '../../../app/navigation/routes';
import workerApi from '../api/workerApi';

export default function SendOfferScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const request = route?.params?.request || { price: 80, category: 'Plomberie' };
  const [price, setPrice] = useState(String(route?.params?.initialPrice || request.price || 80));
  const [eta, setEta] = useState('15');
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    const numPrice = Number(price) || request.price;
    try {
      if (request?.id && !String(request.id).startsWith('bk_demo')) {
        await workerApi.sendOffer(request.id, {
          price: numPrice,
          etaMinutes: Number(eta) || 15,
          message,
        });
      }
    } catch {}
    navigation?.navigate?.(ROUTES.ACTIVE_JOB, {
      job: { ...request, price: numPrice },
    });
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 16) + 8,
          paddingBottom: Math.max(insets.bottom, 16) + 12,
        },
      ]}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View>
        <View style={styles.header}>
          <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
            <MaterialIcons name="close" size={22} color="#DDE1FF" />
          </Pressable>
          <Text style={styles.headerTitle}>Proposer un tarif</Text>
          <View style={{ width: 44 }} />
        </View>

        <Text style={styles.label}>Votre prix (DH)</Text>
        <TextInput
          value={price}
          onChangeText={(t) => setPrice(t.replace(/\D/g, ''))}
          keyboardType="numeric"
          style={styles.inputPrice}
        />

        <Text style={styles.label}>Temps d'arrivée estimé (minutes)</Text>
        <TextInput
          value={eta}
          onChangeText={(t) => setEta(t.replace(/\D/g, ''))}
          keyboardType="numeric"
          style={styles.input}
        />

        <Text style={styles.label}>Message au client (optionnel)</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Ex: J'ai les joints et le matériel avec moi."
          placeholderTextColor="#9E8E78"
          multiline
          style={[styles.input, { height: 96, textAlignVertical: 'top', paddingTop: 14 }]}
        />
      </View>

      <Pressable onPress={handleSend} style={styles.cta}>
        <Text style={styles.ctaText}>Envoyer l'offre ({price || '0'} DH)</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', paddingHorizontal: 20, justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: '#161E3C', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#DDE1FF', fontSize: 17, fontWeight: '700' },
  label: { color: '#D6C4AC', fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 14 },
  inputPrice: {
    height: 60,
    borderRadius: 16,
    backgroundColor: '#161E3C',
    paddingHorizontal: 18,
    color: '#FFD79B',
    fontSize: 28,
    fontWeight: '700',
  },
  input: {
    height: 52,
    borderRadius: 16,
    backgroundColor: '#161E3C',
    paddingHorizontal: 16,
    color: '#DDE1FF',
    fontSize: 15,
  },
  cta: { height: 54, borderRadius: 999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#281900', fontSize: 16, fontWeight: '700' },
});
