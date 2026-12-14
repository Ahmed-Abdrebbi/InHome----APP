import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { ROUTES } from '../../../app/navigation/routes';
import { workersApi } from '../api/workersApi';

const SERVICES = [
  { id: 'plumbing', label: 'Plomberie', icon: 'plumbing' },
  { id: 'electricity', label: 'Électricité', icon: 'bolt' },
  { id: 'painting', label: 'Peinture', icon: 'format-paint' },
  { id: 'cleaning', label: 'Ménage', icon: 'cleaning-services' },
  { id: 'moving', label: 'Déménagement', icon: 'local-shipping' },
  { id: 'ac', label: 'Climatisation', icon: 'ac-unit' },
  { id: 'carpentry', label: 'Menuiserie', icon: 'carpenter' },
  { id: 'gardening', label: 'Jardinage', icon: 'yard' },
  { id: 'other', label: 'Autre', icon: 'handyman' },
];

const EXPERIENCE_OPTIONS = ['< 1 an', '1-3 ans', '3-5 ans', '5 ans et +'];

const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Fès', 'Agadir'];

export const WorkerOnboardingStep2Screen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const initialDraft = route?.params?.draft || {};

  const [selectedServices, setSelectedServices] = useState(
    initialDraft.services || ['plumbing', 'electricity']
  );
  const [experience, setExperience] = useState(initialDraft.experience || '3-5 ans');
  const [city, setCity] = useState(initialDraft.city || '');
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [radiusKm, setRadiusKm] = useState(initialDraft.radiusKm || 10);
  const [bio, setBio] = useState(initialDraft.bio || '');
  const [bioFocused, setBioFocused] = useState(false);
  const [localError, setLocalError] = useState(null);

  const toggleService = (id) => {
    setLocalError(null);
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const adjustRadius = (delta) => {
    setRadiusKm((prev) => Math.min(30, Math.max(1, prev + delta)));
  };

  const radiusPercent = ((radiusKm - 1) / (30 - 1)) * 100;

  const handleContinue = async () => {
    setLocalError(null);
    if (selectedServices.length === 0) {
      setLocalError('Choisissez au moins un service proposé.');
      return;
    }
    if (!city) {
      setLocalError('Veuillez choisir votre ville.');
      return;
    }

    const nextDraft = {
      ...initialDraft,
      services: selectedServices,
      experience,
      city,
      radiusKm,
      bio: bio.trim(),
    };

    try {
      await workersApi.updateProfile({
        categories: selectedServices,
        serviceRadiusKm: radiusKm,
        experienceRange: experience,
        city,
        bio: bio.trim(),
      });
    } catch (e) {
      setLocalError(e?.message || 'Erreur lors de la sauvegarde du profil.');
      return;
    }

    if (route?.params?.onNext) {
      route.params.onNext(nextDraft);
      return;
    }

    navigation.navigate(ROUTES.WORKER_ONBOARDING_STEP_3, {
      draft: nextDraft,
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

            <Text style={styles.stepLabel}>Étape 2 sur 3</Text>
          </View>

          {/* 3-Segment Horizontal Progress Bar */}
          <View style={styles.progressRow}>
            <View style={[styles.progressSeg, { backgroundColor: '#FFB300' }]} />
            <View style={[styles.progressSeg, { backgroundColor: '#FFB300' }]} />
            <View style={[styles.progressSeg, { backgroundColor: '#2C3352' }]} />
          </View>

          {/* Headline & Subtitle */}
          <View style={styles.headerBlock}>
            <Text style={styles.headline}>Votre métier</Text>
            <Text style={styles.subtitle}>Choisissez ce que vous savez faire.</Text>
          </View>

          {localError ? (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={18} color="#FFB4AB" />
              <Text style={styles.errorText}>{localError}</Text>
            </View>
          ) : null}

          <View style={styles.sections}>
            {/* Services proposés */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Services proposés</Text>
              <View style={styles.chipsWrap}>
                {SERVICES.map((item) => {
                  const selected = selectedServices.includes(item.id);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => toggleService(item.id)}
                      style={({ pressed }) => [
                        styles.chip,
                        selected ? styles.chipSelected : styles.chipUnselected,
                        pressed && styles.pressedScale95,
                      ]}
                    >
                      <MaterialIcons
                        name={item.icon}
                        size={18}
                        color={selected ? '#FFB300' : '#BDC2FF'}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          selected ? styles.chipTextSelected : styles.chipTextUnselected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {selected ? (
                        <MaterialIcons name="check" size={16} color="#FFB300" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Expérience */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Expérience</Text>
              <View style={styles.segmentedBox}>
                {EXPERIENCE_OPTIONS.map((option) => {
                  const active = experience === option;
                  return (
                    <Pressable
                      key={option}
                      onPress={() => setExperience(option)}
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Text
                        style={[styles.segmentText, active && styles.segmentTextActive]}
                        numberOfLines={1}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Votre ville */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Votre ville</Text>
              <Pressable
                onPress={() => setCityMenuOpen((prev) => !prev)}
                style={[
                  styles.dropdownBtn,
                  cityMenuOpen && styles.dropdownBtnOpen,
                ]}
              >
                <View style={styles.dropdownLeft}>
                  <MaterialIcons name="location-on" size={20} color="#BDC2FF" />
                  <Text
                    style={[
                      styles.dropdownValue,
                      city ? styles.dropdownValueSelected : styles.dropdownPlaceholder,
                    ]}
                  >
                    {city || 'Choisir votre ville'}
                  </Text>
                </View>
                <MaterialIcons
                  name={cityMenuOpen ? 'expand-less' : 'expand-more'}
                  size={22}
                  color="#BDC2FF"
                />
              </Pressable>

              {cityMenuOpen ? (
                <View style={styles.dropdownMenu}>
                  {CITIES.map((item, idx) => (
                    <Pressable
                      key={item}
                      onPress={() => {
                        setCity(item);
                        setCityMenuOpen(false);
                        setLocalError(null);
                      }}
                      style={[
                        styles.dropdownItem,
                        idx > 0 && styles.dropdownItemBorder,
                        city === item && styles.dropdownItemActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          city === item && styles.dropdownItemTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                      {city === item ? (
                        <MaterialIcons name="check" size={18} color="#FFB300" />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>

            {/* Rayon d'intervention */}
            <View style={styles.sectionBlock}>
              <View style={styles.radiusHeader}>
                <Text style={styles.sectionTitle}>Rayon d&apos;intervention</Text>
                <View style={styles.radiusStepper}>
                  <Pressable
                    onPress={() => adjustRadius(-1)}
                    accessibilityLabel="Réduire le rayon"
                    style={styles.stepBtn}
                  >
                    <MaterialIcons name="remove" size={16} color="#DDE1FF" />
                  </Pressable>
                  <Text style={styles.radiusBadgeText}>{radiusKm} km</Text>
                  <Pressable
                    onPress={() => adjustRadius(1)}
                    accessibilityLabel="Augmenter le rayon"
                    style={styles.stepBtn}
                  >
                    <MaterialIcons name="add" size={16} color="#DDE1FF" />
                  </Pressable>
                </View>
              </View>

              <View style={styles.sliderArea}>
                <View style={styles.trackBg}>
                  <View style={[styles.trackFill, { width: `${radiusPercent}%` }]} />
                  <View style={[styles.thumbDot, { left: `${radiusPercent}%` }]} />
                </View>
                <View style={styles.sliderBounds}>
                  <Text style={styles.boundLabel}>1 km</Text>
                  <Text style={styles.boundLabel}>30 km</Text>
                </View>
              </View>
            </View>

            {/* Présentez-vous (optionnel) */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>Présentez-vous (optionnel)</Text>
              <View
                style={[
                  styles.bioCard,
                  bioFocused && styles.bioCardFocused,
                ]}
              >
                <TextInput
                  style={styles.bioInput}
                  value={bio}
                  onChangeText={setBio}
                  onFocus={() => setBioFocused(true)}
                  onBlur={() => setBioFocused(false)}
                  placeholder="Ex : plombier depuis 8 ans, intervention rapide..."
                  placeholderTextColor="rgba(189, 194, 255, 0.6)"
                  multiline
                  maxLength={200}
                  textAlignVertical="top"
                />
                <Text style={styles.bioCounter}>{bio.length}/200</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <Pressable
            onPress={handleContinue}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
          >
            <Text style={styles.primaryBtnText}>Continuer</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.secondaryBtn}
            hitSlop={8}
          >
            <Text style={styles.secondaryBtnText}>Retour</Text>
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
    borderWidth: 1,
    borderColor: '#2C3352',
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
    color: '#DDE1FF',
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
    marginBottom: 22,
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: '#DDE1FF',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: '#D6C4AC',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#93000A',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: '#FFDAD6',
  },
  sections: {
    gap: 24,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: '#DDE1FF',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9999,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    borderColor: '#FFB300',
  },
  chipUnselected: {
    backgroundColor: '#161E3C',
    borderColor: '#2C3352',
  },
  chipText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#FFB300',
  },
  chipTextUnselected: {
    color: '#BDC2FF',
  },
  segmentedBox: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFB300',
  },
  segmentText: {
    fontFamily: tokens.fonts.medium,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    color: '#BDC2FF',
  },
  segmentTextActive: {
    color: '#09112F',
    fontWeight: '700',
  },
  dropdownBtn: {
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownBtnOpen: {
    borderColor: '#FFB300',
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dropdownValue: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  dropdownPlaceholder: {
    color: '#BDC2FF',
  },
  dropdownValueSelected: {
    color: '#DDE1FF',
    fontWeight: '500',
  },
  dropdownMenu: {
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: '#212847',
    borderWidth: 1,
    borderColor: '#2C3352',
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownItemBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(44, 51, 82, 0.5)',
  },
  dropdownItemActive: {
    backgroundColor: '#161E3C',
  },
  dropdownItemText: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#DDE1FF',
  },
  dropdownItemTextActive: {
    color: '#FFB300',
    fontWeight: '600',
  },
  radiusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radiusStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 9999,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusBadgeText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    color: '#09112F',
    backgroundColor: '#FFB300',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  sliderArea: {
    paddingTop: 10,
    gap: 8,
  },
  trackBg: {
    height: 6,
    borderRadius: 9999,
    backgroundColor: '#2C3352',
    position: 'relative',
    justifyContent: 'center',
  },
  trackFill: {
    height: 6,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
  },
  thumbDot: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
    borderWidth: 3,
    borderColor: '#09112F',
    marginLeft: -11,
  },
  sliderBounds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  boundLabel: {
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#BDC2FF',
  },
  bioCard: {
    minHeight: 112,
    borderRadius: 16,
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    padding: 16,
    paddingBottom: 28,
    position: 'relative',
  },
  bioCardFocused: {
    borderColor: '#FFB300',
  },
  bioInput: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#DDE1FF',
    minHeight: 64,
    padding: 0,
  },
  bioCounter: {
    position: 'absolute',
    bottom: 10,
    right: 16,
    fontFamily: tokens.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#BDC2FF',
  },
  bottomActions: {
    gap: 12,
    alignItems: 'center',
  },
  primaryBtn: {
    width: '100%',
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnPressed: {
    transform: [{ scale: 0.98 }],
  },
  primaryBtnText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: '#09112F',
  },
  secondaryBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#BDC2FF',
  },
});

export default WorkerOnboardingStep2Screen;
