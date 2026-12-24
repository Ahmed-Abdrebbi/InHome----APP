import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';

import SplashScreen from '../../features/onboarding/screens/SplashScreen';
import OnboardingSlideScreen from '../../features/onboarding/screens/OnboardingSlideScreen';
import LocationPermissionScreen from '../../features/onboarding/screens/LocationPermissionScreen';

const Stack = createNativeStackNavigator();

export default function OnboardingStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.SPLASH}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#09112F' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name={ROUTES.SPLASH} component={SplashScreen} />
      <Stack.Screen name={ROUTES.WELCOME} component={OnboardingSlideScreen} />
      <Stack.Screen name={ROUTES.ONBOARDING_SLIDE} component={OnboardingSlideScreen} />
      <Stack.Screen name={ROUTES.LOCATION_PERMISSION} component={LocationPermissionScreen} />
    </Stack.Navigator>
  );
}
