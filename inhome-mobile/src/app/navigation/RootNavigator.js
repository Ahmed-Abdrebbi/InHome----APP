import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';

import SplashScreen from '../../features/onboarding/screens/SplashScreen';
import OnboardingSlideScreen from '../../features/onboarding/screens/OnboardingSlideScreen';
import LocationPermissionScreen from '../../features/onboarding/screens/LocationPermissionScreen';
import AuthWelcomeScreen from '../../features/auth/screens/AuthWelcomeScreen';
import LoginScreen from '../../features/auth/screens/LoginScreen';
import RegisterScreen from '../../features/auth/screens/RegisterScreen';
import OtpVerificationScreen from '../../features/auth/screens/OtpVerificationScreen';
import ClientCreatedScreen from '../../features/auth/screens/ClientCreatedScreen';
import ForgotPasswordScreen from '../../features/auth/screens/ForgotPasswordScreen';
import MenuDrawerScreen from '../../features/client/screens/MenuDrawerScreen';
import MapHomeScreen from '../../features/client/screens/MapHomeScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={ROUTES.SPLASH}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#09112F' },
          animation: 'slide_from_right',
        }}
      >
        {/* Onboarding */}
        <Stack.Screen name={ROUTES.SPLASH} component={SplashScreen} />
        <Stack.Screen name={ROUTES.WELCOME} component={OnboardingSlideScreen} />
        <Stack.Screen name={ROUTES.ONBOARDING_SLIDE} component={OnboardingSlideScreen} />
        <Stack.Screen name={ROUTES.LOCATION_PERMISSION} component={LocationPermissionScreen} />

        {/* Auth */}
        <Stack.Screen name={ROUTES.AUTH_WELCOME} component={AuthWelcomeScreen} />
        <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
        <Stack.Screen name={ROUTES.REGISTER} component={RegisterScreen} />
        <Stack.Screen name={ROUTES.OTP_VERIFICATION} component={OtpVerificationScreen} />
        <Stack.Screen name={ROUTES.CLIENT_CREATED} component={ClientCreatedScreen} />
        <Stack.Screen name={ROUTES.FORGOT_PASSWORD} component={ForgotPasswordScreen} />

        {/* Client (ready screens) */}
        <Stack.Screen name={ROUTES.MAP_HOME} component={MapHomeScreen} />
        <Stack.Screen
          name={ROUTES.MENU_DRAWER}
          component={MenuDrawerScreen}
          options={{ animation: 'slide_from_left' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
