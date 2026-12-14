import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { useSettingsStore } from '../../account/store/useSettingsStore';
import { ROUTES } from '../../../app/navigation/routes';
import { workersApi } from '../api/workersApi';

export const WorkerOnboardingStep3Screen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { setActiveMode } = useSettingsStore();
  const draft = route?.params?.draft || {};

  const [cinRectoAdded, setCinRectoAdded] = useState(Boolean(draft.cinRecto));
  const [cinVersoAdded, setCinVersoAdded] = useState(
    draft.cinVerso !== undefined ? Boolean(draft.cinVerso) : true
  );
  const [selfieAdded, setSelfieAdded] = useState(Boolean(draft.selfie));
  const [certified, setCertified] = useState(false);

  const handleSelectDocument = (docType) => {
    Alert.alert(
      docType === 'recto'
        ? 'CIN — recto'
        : docType === 'verso'
        ? 'CIN — verso'
        : 'Photo de profil',
      'Choisissez une source pour le document (caméra ou galerie).',
      [
        {
          text: 'Simuler import / photo',
          onPress: () => {
            if (docType === 'recto') setCinRectoAdded(true);
            if (docType === 'verso') setCinVersoAdded(true);
            if (docType === 'selfie') setSelfieAdded(true);
          },
        },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const handleSubmit = async () => {
    if (!certified) return;
    try {
      if (typeof draft.cinRecto === 'string' || typeof draft.cinVerso === 'string' || typeof draft.selfie === 'string') {
        const formData = new FormData();
        if (typeof draft.cinRecto === 'string') {
          formData.append('cinFront', { uri: draft.cinRecto, name: 'cin_front.jpg', type: 'image/jpeg' });
        }
        if (typeof draft.cinVerso === 'string') {
          formData.append('cinBack', { uri: draft.cinVerso, name: 'cin_back.jpg', type: 'image/jpeg' });
        }
        if (typeof draft.selfie === 'string') {
          formData.append('avatar', { uri: draft.selfie, name: 'avatar.jpg', type: 'image/jpeg' });
        }
        await workersApi.submitVerification(formData);
      }
    } catch (e) {
      Alert.alert('Erreur', e?.message || 'Impossible de soumettre le dossier.');
      return;
    }
    navigation.navigate(ROUTES.WORKER_VERIFICATION_STATUS, {
      draft: {
        ...draft,
        cinRecto: cinRectoAdded,
        cinVerso: cinVersoAdded,
        selfie: selfieAdded,
        certified: true,
      },
    });
  };

  const handleLater = async () => {
    navigation.navigate(ROUTES.WORKER_VERIFICATION_STATUS, {
      draft: {
        ...draft,
        cinRecto: cinRectoAdded,
        cinVerso: cinVersoAdded,
        selfie: selfieAdded,
        deferred: true,
      },
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 16) + 6,
            paddingBottom: Math.max(insets.bottom, 24) + 12,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Retour"
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressedScale95]}
            >
              <MaterialIcons name="arrow-back" size={20} color="#DDE1FF" />
            </Pressable>

            <Text style={styles.stepLabel}>Étape 3 sur 3</Text>
          </View>

          {/* 3-Segment Progress Bar */}
          <View style={styles.progressRow}>
            <View style={[styles.progressSeg, { backgroundColor: '#FFB300' }]} />
            <View style={[styles.progressSeg, { backgroundColor: '#FFB300' }]} />
            <View style={[styles.progressSeg, { backgroundColor: '#FFB300' }]} />
          </View>

          {/* Headline & Subtitle */}
          <View style={styles.headerBlock}>
            <Text style={styles.headline}>Vérification d&apos;identité</Text>
            <Text style={styles.subtitle}>
              Pour la sécurité des clients, chaque prestataire est vérifié.
            </Text>
          </View>

          {/* Upload Cards */}
          <View style={styles.cardsColumn}>
            {/* Card 1: CIN — recto */}
            <Pressable
              onPress={() => handleSelectDocument('recto')}
              style={({ pressed }) => [
                styles.uploadCard,
                cinRectoAdded && styles.uploadCardVerified,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.iconSquare}>
                <MaterialIcons
                  name={cinRectoAdded ? 'check-circle' : 'photo-camera'}
                  size={24}
                  color={cinRectoAdded ? '#63F4E0' : '#FFB300'}
                />
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardTitle}>CIN — recto</Text>
                <Text
                  style={[
                    styles.cardSubtitle,
                    cinRectoAdded && styles.verifiedSubtitle,
                  ]}
                >
                  {cinRectoAdded
                    ? 'Document ajouté'
                    : 'Prendre une photo ou choisir un fichier'}
                </Text>
              </View>
            </Pressable>

            {/* Card 2: CIN — verso */}
            <View
              style={[
                styles.uploadCard,
                cinVersoAdded && styles.uploadCardVerified,
                styles.versoRow,
              ]}
            >
              <Pressable
                onPress={() => handleSelectDocument('verso')}
                style={styles.versoLeft}
              >
                <View style={styles.versoPreview}>
                  <MaterialIcons name="badge" size={22} color="#FFB300" />
                </View>
                <View style={styles.cardTextCol}>
                  <Text style={styles.cardTitle}>CIN — verso</Text>
                  {cinVersoAdded ? (
                    <View style={styles.verifiedBadgeRow}>
                      <View style={styles.verifiedDot}>
                        <MaterialIcons name="check" size={12} color="#003731" />
                      </View>
                      <Text style={styles.verifiedText}>Document ajouté</Text>
                    </View>
                  ) : (
                    <Text style={styles.cardSubtitle}>
                      Prendre une photo ou choisir un fichier
                    </Text>
                  )}
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleSelectDocument('verso')}
                hitSlop={8}
                style={styles.replaceBtn}
              >
                <Text style={styles.replaceText}>Remplacer</Text>
              </Pressable>
            </View>

            {/* Card 3: Photo de profil */}
            <Pressable
              onPress={() => handleSelectDocument('selfie')}
              style={({ pressed }) => [
                styles.uploadCard,
                selfieAdded && styles.uploadCardVerified,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.selfieCircle}>
                <MaterialIcons
                  name={selfieAdded ? 'check-circle' : 'photo-camera'}
                  size={24}
                  color={selfieAdded ? '#63F4E0' : '#FFB300'}
                />
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardTitle}>Photo de profil</Text>
                <Text
                  style={[
                    styles.cardSubtitle,
                    selfieAdded && styles.verifiedSubtitle,
                  ]}
                >
                  {selfieAdded
                    ? 'Photo ajoutée'
                    : 'Prendre un selfie ou importer une photo'}
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Security Info Row */}
          <View style={styles.securityRow}>
            <MaterialIcons name="lock" size={18} color="#D6C4AC" style={styles.lockIcon} />
            <Text style={styles.securityText}>
              Vos documents sont chiffrés et utilisés uniquement pour la vérification.
            </Text>
          </View>

          {/* Certification Checkbox Row */}
          <Pressable
            onPress={() => setCertified((prev) => !prev)}
            style={styles.certRow}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: certified }}
          >
            <View style={[styles.checkbox, certified && styles.checkboxChecked]}>
              {certified ? (
                <MaterialIcons name="check" size={14} color="#432C00" />
              ) : null}
            </View>
            <Text style={styles.certText}>
              Je certifie que les informations fournies sont exactes.
            </Text>
          </Pressable>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomSection}>
          <Pressable
            onPress={handleSubmit}
            disabled={!certified}
            style={({ pressed }) => [
              styles.submitBtn,
              certified ? styles.submitBtnEnabled : styles.submitBtnDisabled,
              certified && pressed && styles.submitBtnPressed,
            ]}
          >
            <Text
              style={[
                styles.submitBtnText,
                certified ? styles.submitBtnTextEnabled : styles.submitBtnTextDisabled,
              ]}
            >
              Envoyer ma demande
            </Text>
          </Pressable>

          <Pressable onPress={handleLater} style={styles.laterBtn} hitSlop={8}>
            <Text style={styles.laterBtnText}>Je le ferai plus tard</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09112F',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    gap: 28,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedScale95: {
    transform: [{ scale: 0.95 }],
  },
  stepLabel: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#D6C4AC',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  progressSeg: {
    flex: 1,
    height: 6,
    borderRadius: 9999,
  },
  headerBlock: {
    marginBottom: 24,
    gap: 4,
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: '#DDE1FF',
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: '#D6C4AC',
  },
  cardsColumn: {
    gap: 16,
  },
  uploadCard: {
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#2C3352',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  uploadCardVerified: {
    borderColor: 'rgba(99, 244, 224, 0.5)',
  },
  cardPressed: {
    backgroundColor: '#212847',
  },
  iconSquare: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#212847',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextCol: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: '#DDE1FF',
  },
  cardSubtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#D6C4AC',
  },
  verifiedSubtitle: {
    color: '#63F4E0',
    fontWeight: '500',
  },
  versoRow: {
    justifyContent: 'space-between',
    gap: 12,
  },
  versoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  versoPreview: {
    width: 56,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#212847',
    borderWidth: 1,
    borderColor: '#2C3352',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedDot: {
    width: 16,
    height: 16,
    borderRadius: 9999,
    backgroundColor: '#63F4E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#63F4E0',
  },
  replaceBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  replaceText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#FFB300',
  },
  selfieCircle: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#212847',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 179, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 4,
    marginTop: 20,
  },
  lockIcon: {
    marginTop: 1,
  },
  securityText: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#D6C4AC',
  },
  certRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingHorizontal: 4,
    marginTop: 18,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#2C3352',
    backgroundColor: '#09112F',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#FFB300',
    borderColor: '#FFB300',
  },
  certText: {
    flex: 1,
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#DDE1FF',
  },
  bottomSection: {
    paddingTop: 12,
    gap: 8,
  },
  submitBtn: {
    width: '100%',
    height: 56,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    backgroundColor: '#212847',
  },
  submitBtnEnabled: {
    backgroundColor: '#FFB300',
  },
  submitBtnPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
  submitBtnText: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  submitBtnTextDisabled: {
    color: 'rgba(214, 196, 172, 0.5)',
  },
  submitBtnTextEnabled: {
    color: '#432C00',
  },
  laterBtn: {
    width: '100%',
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterBtnText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#D6C4AC',
  },
});

export default WorkerOnboardingStep3Screen;
