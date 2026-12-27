import React, { useEffect, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ROUTES } from '../../../app/navigation/routes';
import workerApi from '../api/workerApi';

export default function WorkerVerificationStatusScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [remoteStatus, setRemoteStatus] = useState(null);

  useEffect(() => {
    workerApi
      .getVerification()
      .then((res) => setRemoteStatus(res?.verificationStatus))
      .catch(() => {});
  }, []);

  const status = remoteStatus || route?.params?.status || 'PENDING'; // PENDING | APPROVED | REJECTED

  const isApproved = status === 'APPROVED';
  const isRejected = status === 'REJECTED';

  const badgeColor = isApproved ? '#63F4E0' : isRejected ? '#FFB4AB' : '#FFB300';
  const badgeIcon = isApproved ? 'verified' : isRejected ? 'error-outline' : 'hourglass-top';
  const title = isApproved
    ? 'Compte vérifié !'
    : isRejected
    ? 'Vérification refusée'
    : 'Dossier en cours de vérification';
  const subtitle = isApproved
    ? 'Vous êtes prêt à recevoir des missions à Casablanca.'
    : isRejected
    ? 'Certains documents sont illisibles. Veuillez soumettre à nouveau.'
    : 'Notre équipe vérifie votre CIN et votre profil sous 24h.';

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 20) + 16,
          paddingBottom: Math.max(insets.bottom, 20) + 16,
        },
      ]}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#DDE1FF" />
        </Pressable>
        <Text style={styles.headerTitle}>Statut du dossier</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.center}>
        <View style={[styles.badge, { backgroundColor: `${badgeColor}24` }]}>
          <MaterialIcons name={badgeIcon} size={52} color={badgeColor} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.stepsCard}>
          {[
            { label: 'Informations personnelles', done: true },
            { label: 'Métiers & zone (Casablanca)', done: true },
            { label: 'Documents CIN & selfie', done: true },
            { label: 'Validation équipe InHome', done: isApproved },
          ].map((step) => (
            <View key={step.label} style={styles.stepRow}>
              <MaterialIcons
                name={step.done ? 'check-circle' : 'schedule'}
                size={20}
                color={step.done ? '#63F4E0' : '#FFB300'}
              />
              <Text style={styles.stepText}>{step.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={() =>
            navigation?.navigate?.(
              isApproved ? ROUTES.WORKER_HOME : isRejected ? ROUTES.WORKER_ONBOARDING_STEP_3 : ROUTES.WORKER_HOME
            )
          }
          style={styles.cta}
        >
          <Text style={styles.ctaText}>
            {isApproved
              ? 'Accéder à InHome Pro'
              : isRejected
              ? 'Soumettre à nouveau'
              : 'Voir l’espace Artisan'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => navigation?.navigate?.(ROUTES.MAP_HOME)}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryText}>Explorer en mode Client</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09112F', paddingHorizontal: 20, justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#161E3C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#DDE1FF', fontSize: 16, fontWeight: '700' },
  center: { alignItems: 'center', gap: 14 },
  badge: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { color: '#DDE1FF', fontSize: 24, fontWeight: '700', textAlign: 'center' },
  subtitle: { color: '#D6C4AC', fontSize: 14, lineHeight: 20, textAlign: 'center', paddingHorizontal: 12 },
  stepsCard: {
    width: '100%',
    backgroundColor: '#121A38',
    borderRadius: 24,
    padding: 18,
    gap: 14,
    marginTop: 12,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepText: { color: '#DDE1FF', fontSize: 14, fontWeight: '500' },
  footer: { gap: 12 },
  cta: { height: 54, borderRadius: 999, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#281900', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: '#BDC2FF', fontSize: 14, fontWeight: '600' },
});
