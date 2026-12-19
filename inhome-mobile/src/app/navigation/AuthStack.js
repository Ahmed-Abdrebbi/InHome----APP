// File: src/app/navigation/AuthStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';
import { useTheme } from '../../core/theme';

import AuthWelcomeScreen from '../../features/auth/screens/AuthWelcomeScreen';
import LoginScreen from '../../features/auth/screens/LoginScreen';
import RegisterScreen from '../../features/auth/screens/RegisterScreen';
import OtpVerificationScreen from '../../features/auth/screens/OtpVerificationScreen';
import ClientCreatedScreen from '../../features/auth/screens/ClientCreatedScreen';
import WorkerOnboardingScreen from '../../features/worker/screens/WorkerOnboardingScreen';
import WorkerOnboardingStep2Screen from '../../features/worker/screens/WorkerOnboardingStep2Screen';
import WorkerOnboardingStep3Screen from '../../features/worker/screens/WorkerOnboardingStep3Screen';
import WorkerVerificationStatusScreen from '../../features/worker/screens/WorkerVerificationStatusScreen';

const Stack = createNativeStackNavigator();

export const AuthStack = () => {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName={ROUTES.AUTH_WELCOME}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name={ROUTES.AUTH_WELCOME} component={AuthWelcomeScreen} />
      <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
      <Stack.Screen name={ROUTES.REGISTER} component={RegisterScreen} />
      <Stack.Screen name={ROUTES.OTP_VERIFICATION} component={OtpVerificationScreen} />
      <Stack.Screen name={ROUTES.CLIENT_CREATED} component={ClientCreatedScreen} />
      <Stack.Screen name={ROUTES.WORKER_ONBOARDING} component={WorkerOnboardingScreen} />
      <Stack.Screen name={ROUTES.WORKER_ONBOARDING_STEP_2} component={WorkerOnboardingStep2Screen} />
      <Stack.Screen name={ROUTES.WORKER_ONBOARDING_STEP_3} component={WorkerOnboardingStep3Screen} />
      <Stack.Screen name={ROUTES.WORKER_VERIFICATION_STATUS} component={WorkerVerificationStatusScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;
