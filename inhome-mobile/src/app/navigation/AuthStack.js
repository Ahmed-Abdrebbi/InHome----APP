import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';

import AuthWelcomeScreen from '../../features/auth/screens/AuthWelcomeScreen';
import LoginScreen from '../../features/auth/screens/LoginScreen';
import RegisterScreen from '../../features/auth/screens/RegisterScreen';
import OtpVerificationScreen from '../../features/auth/screens/OtpVerificationScreen';
import ClientCreatedScreen from '../../features/auth/screens/ClientCreatedScreen';
import ForgotPasswordScreen from '../../features/auth/screens/ForgotPasswordScreen';

const Stack = createNativeStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.AUTH_WELCOME}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#09112F' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name={ROUTES.AUTH_WELCOME} component={AuthWelcomeScreen} />
      <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
      <Stack.Screen name={ROUTES.REGISTER} component={RegisterScreen} />
      <Stack.Screen name={ROUTES.OTP_VERIFICATION} component={OtpVerificationScreen} />
      <Stack.Screen name={ROUTES.CLIENT_CREATED} component={ClientCreatedScreen} />
      <Stack.Screen name={ROUTES.FORGOT_PASSWORD} component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}
