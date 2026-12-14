// File: src/features/worker/screens/WorkerVerificationStatusScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Rect, Path } from 'react-native-svg';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { tokens } from '../../../core/theme/tokens';
import { useSettingsStore } from '../../account/store/useSettingsStore';
import { ROUTES } from '../../../app/navigation/routes';
import { workersApi } from '../api/workersApi';

export const WorkerVerificationStatusScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { setActiveMode } = useSettingsStore();
  const [verification, setVerification] = useState(null);

  useEffect(() => {
    workersApi.getVerification().then(setVerification).catch(() => {});
  }, []);

  const handleExploreAsClient = async () => {
    await setActiveMode('client');
    navigation.reset({
      index: 0,
      routes: [{ name: ROUTES.MAP_HOME }],
    });
  };

  const handleContactSupport = async () => {
    const whatsappUrl = 'https://wa.me/212600000000';
    try {
      const supported = await Linking.canOpenURL(whatsappUrl);
      if (supported) {
        await Linking.openURL(whatsappUrl);
      } else {
        Alert.alert(
          'Support InHome.ma',
          'Écrivez-nous sur WhatsApp ou via la section Aide pour accélérer la vérification.'
        );
      }
    } catch {
      Alert.alert(
        'Support InHome.ma',
        'Écrivez-nous sur WhatsApp ou via la section Aide pour accélérer la vérification.'
      );
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 24) + 12,
            paddingBottom: Math.max(insets.bottom, 24) + 12,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Section: Illustration + Headline + Subtitle */}
        <View style={styles.heroSection}>
          <View style={styles.illustrationWrap}>
            <Svg width={136} height={112} viewBox="0 0 136 112" fill="none">
              <Circle cx={68} cy={56} r={50} fill="#161E3C" />
              <Rect
                x={22}
                y={26}
                width={82}
                height={54}
                rx={10}
                fill="#121A38"
                stroke="#2C3352"
                strokeWidth={2}
              />
              <Rect x={22} y={26} width={82} height={12} rx={6} fill="#1023D7" />
              <Rect x={32} y={46} width={20} height={22} rx={4} fill="#212847" />
              <Circle cx={42} cy={53} r={4} fill="#BDC2FF" />
              <Path
                d="M35 65C35 61.6863 37.6863 59 41 59H43C46.3137 59 49 61.6863 49 65V66H35V65Z"
                fill="#BDC2FF"
              />
              <Rect x={58} y={48} width={34} height={4} rx={2} fill="#DDE1FF" />
              <Rect x={58} y={56} width={24} height={4} rx={2} fill="#2C3352" />
              <Rect x={58} y={64} width={18} height={4} rx={2} fill="#2C3352" />

              <Path
                d="M98 18L114 24.5V37.5C114 47.8 107.1 56.9 98 60C88.9 56.9 82 47.8 82 37.5V24.5L98 18Z"
                fill="#3FD7C4"
                stroke="#09112F"
                strokeWidth={2.5}
              />
              <Path
                d="M92.5 38.5L96.2 42.2L104 34.4"
                stroke="#003731"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <Circle
                cx={106}
                cy={72}
                r={14}
                fill="#FFB300"
                stroke="#09112F"
                strokeWidth={3}
              />
              <Path
                d="M106 66V72L110 74.5"
                stroke="#281900"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>

          <Text style={styles.headline}>Dossier en cours de vérification</Text>
          <Text style={styles.subtitle}>
            Nous vérifions vos documents. Cela prend en général moins de 24 h. Vous serez notifié dès que votre compte sera validé.
          </Text>
        </View>

        {/* Middle Section: Vertical Timeline Card */}
        <View style={styles.timelineCard}>
          {/* Step 1: Compte créé */}
          <View style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View style={styles.doneCircle}>
                <MaterialIcons name="check" size={16} color="#003731" />
              </View>
              <View style={[styles.connectorLine, styles.connectorDone]} />
            </View>
            <View style={styles.stepLabelCol}>
              <Text style={styles.stepTitleDone}>Compte créé</Text>
            </View>
          </View>

          {/* Step 2: Documents reçus */}
          <View style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View style={styles.doneCircle}>
                <MaterialIcons name="check" size={16} color="#003731" />
              </View>
              <View style={[styles.connectorLine, styles.connectorActive]} />
            </View>
            <View style={styles.stepLabelCol}>
              <Text style={styles.stepTitleDone}>Documents reçus</Text>
            </View>
          </View>

          {/* Step 3: Vérification en cours */}
          <View style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View style={styles.activeOuterCircle}>
                <View style={styles.activeInnerDot} />
              </View>
              <View style={[styles.connectorLine, styles.connectorUpcoming]} />
            </View>
            <View style={styles.stepLabelCol}>
              <Text style={styles.stepTitleActive}>Vérification en cours</Text>
            </View>
          </View>

          {/* Step 4: Prêt à recevoir des demandes */}
          <View style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View style={styles.upcomingCircle} />
            </View>
            <View style={styles.stepLabelColLast}>
              <Text style={styles.stepTitleUpcoming}>Prêt à recevoir des demandes</Text>
            </View>
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.actionsSection}>
          <Pressable
            onPress={handleExploreAsClient}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.primaryBtnText}>Explorer l&apos;app en tant que client</Text>
          </Pressable>

          <Pressable
            onPress={handleContactSupport}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && styles.secondaryBtnPressed,
            ]}
          >
            <FontAwesome name="whatsapp" size={19} color="#DDE1FF" />
            <Text style={styles.secondaryBtnText}>Contacter le support</Text>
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
    gap: 24,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 8,
  },
  illustrationWrap: {
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    fontFamily: tokens.fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontWeight: '700',
    color: '#DDE1FF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: tokens.fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
    color: '#D6C4AC',
    textAlign: 'center',
    maxWidth: 320,
  },
  timelineCard: {
    backgroundColor: '#161E3C',
    borderWidth: 1,
    borderColor: '#2C3352',
    borderRadius: 12,
    padding: 16,
    width: '100%',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  indicatorCol: {
    alignItems: 'center',
  },
  doneCircle: {
    width: 28,
    height: 28,
    borderRadius: 9999,
    backgroundColor: '#3FD7C4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeOuterCircle: {
    width: 28,
    height: 28,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#FFB300',
    backgroundColor: '#212847',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
  },
  upcomingCircle: {
    width: 28,
    height: 28,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#2C3352',
    backgroundColor: '#121A38',
  },
  connectorLine: {
    width: 2,
    height: 28,
    marginVertical: 4,
  },
  connectorDone: {
    backgroundColor: 'rgba(63, 215, 196, 0.4)',
  },
  connectorActive: {
    backgroundColor: 'rgba(255, 179, 0, 0.5)',
  },
  connectorUpcoming: {
    backgroundColor: '#2C3352',
  },
  stepLabelCol: {
    paddingTop: 2,
    paddingBottom: 8,
    flex: 1,
  },
  stepLabelColLast: {
    paddingTop: 2,
    flex: 1,
  },
  stepTitleDone: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: '#DDE1FF',
  },
  stepTitleActive: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: '#FFB300',
  },
  stepTitleUpcoming: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: 'rgba(214, 196, 172, 0.6)',
  },
  actionsSection: {
    gap: 8,
    paddingTop: 8,
    width: '100%',
  },
  primaryBtn: {
    width: '100%',
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primaryBtnText: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#281900',
  },
  secondaryBtn: {
    width: '100%',
    height: 56,
    borderRadius: 9999,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2C3352',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  secondaryBtnPressed: {
    backgroundColor: '#161E3C',
  },
  secondaryBtnText: {
    fontFamily: tokens.fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#DDE1FF',
  },
  btnPressed: {
    transform: [{ scale: 0.96 }],
  },
});

export default WorkerVerificationStatusScreen;
