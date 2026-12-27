import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import OnboardingStack from "./OnboardingStack";
import AuthStack from "./AuthStack";
import ClientStack from "./ClientStack";
import WorkerStack from "./WorkerStack";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="OnboardingStack"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="OnboardingStack" component={OnboardingStack} />
        <Stack.Screen name="AuthStack" component={AuthStack} />
        <Stack.Screen name="ClientStack" component={ClientStack} />
        <Stack.Screen name="WorkerStack" component={WorkerStack} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
