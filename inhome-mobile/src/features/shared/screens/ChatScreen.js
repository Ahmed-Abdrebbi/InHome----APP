import React, { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import chatApi from '../api/chatApi';
import { useAuthStore } from '../../auth/store/useAuthStore';

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    mine: false,
    text: "Salam ! Je suis en route vers Quartier Racine, j'arrive dans 4 minutes.",
    time: '14:20',
  },
  {
    id: 'm2',
    mine: true,
    text: "Marhba, l'immeuble 14 est juste à côté de la pharmacie.",
    time: '14:21',
  },
  {
    id: 'm3',
    mine: false,
    text: "Parfait, j'ai pris les joints et la colle PVC avec moi.",
    time: '14:21',
  },
];

const QUICK_REPLIES = ['Je descends', 'Code porte: 1234', 'Merci !', 'Où êtes-vous ?'];

export default function ChatScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const artisanName = route?.params?.providerName || 'Youssef Benali';
  const bookingId = route?.params?.bookingId;
  const currentUserId = useAuthStore((s) => s.user?.id);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!bookingId || String(bookingId).startsWith('bk_demo')) return;
    let mounted = true;
    const load = () => {
      chatApi
        .getMessages(bookingId)
        .then((list) => {
          if (mounted && Array.isArray(list) && list.length > 0) {
            setMessages(
              list.map((m) => ({
                id: m.id,
                mine: m.senderId === currentUserId,
                text: m.text,
                time: m.createdAt ? m.createdAt.slice(11, 16) : '',
              }))
            );
          }
        })
        .catch(() => {});
    };
    load();
    const interval = setInterval(load, 3000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [bookingId, currentUserId]);

  const sendText = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: `m_${Date.now()}`, mine: true, text: trimmed, time: 'Maintenant' },
    ]);
    setInput('');
    if (bookingId && !String(bookingId).startsWith('bk_demo')) {
      chatApi.sendMessage(bookingId, trimmed).catch(() => {});
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <MaterialIcons name="chevron-left" size={26} color="#DDE1FF" />
        </Pressable>
        <View style={styles.avatarWrap}>
          <MaterialIcons name="person" size={22} color="#FFD79B" />
          <View style={styles.onlineDot} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{artisanName}</Text>
            <MaterialIcons name="verified" size={16} color="#63F4E0" />
          </View>
          <Text style={styles.sub}>Plomberie • En route (4 min)</Text>
        </View>
        <Pressable onPress={() => Linking.openURL('tel:+212661234567')} style={styles.callBtn}>
          <MaterialIcons name="phone" size={20} color="#281900" />
        </Pressable>
      </View>

      {/* Pinned Mission Strip */}
      <View style={styles.strip}>
        <Text style={styles.stripText}>Tarif convenu: 80 DH • À domicile</Text>
        <Text style={styles.stripLink}>Détails</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.bubbleWrap, item.mine ? styles.right : styles.left]}>
              <View style={[styles.bubble, item.mine ? styles.myBubble : styles.otherBubble]}>
                <Text style={styles.bubbleText}>{item.text}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
            </View>
          )}
        />

        {/* Composer */}
        <View style={[styles.composerWrap, { paddingBottom: Math.max(insets.bottom, 12) + 6 }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {QUICK_REPLIES.map((chip) => (
              <Pressable key={chip} onPress={() => sendText(chip)} style={styles.chip}>
                <Text style={styles.chipText}>{chip}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.inputRow}>
            <Pressable style={styles.camBtn}>
              <MaterialIcons name="photo-camera" size={20} color="#BDC2FF" />
            </Pressable>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Écrire un message..."
              placeholderTextColor="#9E8E78"
              style={styles.input}
              onSubmitEditing={() => sendText(input)}
            />
            <Pressable onPress={() => sendText(input)} style={styles.sendBtn}>
              <MaterialIcons name="send" size={20} color="#281900" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#121A38',
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  avatarWrap: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#212847', alignItems: 'center', justifyContent: 'center' },
  onlineDot: { position: 'absolute', bottom: 1, right: 1, width: 10, height: 10, borderRadius: 5, backgroundColor: '#63F4E0', borderWidth: 2, borderColor: '#121A38' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { color: '#DDE1FF', fontSize: 15, fontWeight: '700' },
  sub: { color: '#63F4E0', fontSize: 12, marginTop: 1 },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  strip: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#161E3C', paddingHorizontal: 16, paddingVertical: 10 },
  stripText: { color: '#D6C4AC', fontSize: 12, fontWeight: '500' },
  stripLink: { color: '#FFB300', fontSize: 12, fontWeight: '700' },
  list: { padding: 16, gap: 10 },
  bubbleWrap: { flexDirection: 'row' },
  left: { justifyContent: 'flex-start' },
  right: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '80%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  otherBubble: { backgroundColor: '#161E3C', borderBottomLeftRadius: 4 },
  myBubble: { backgroundColor: '#1023D7', borderBottomRightRadius: 4 },
  bubbleText: { color: '#DDE1FF', fontSize: 14, lineHeight: 20 },
  time: { color: '#BDC2FF', fontSize: 10, marginTop: 4, textAlign: 'right' },
  composerWrap: { backgroundColor: '#121A38', paddingTop: 10, paddingHorizontal: 14, gap: 10 },
  chipsRow: { gap: 8 },
  chip: { backgroundColor: '#161E3C', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  chipText: { color: '#DDE1FF', fontSize: 12, fontWeight: '500' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  camBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#161E3C', alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, height: 44, borderRadius: 999, backgroundColor: '#161E3C', paddingHorizontal: 16, color: '#DDE1FF', fontSize: 14 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
});
