import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ROUTES } from "./routes";

import WorkerOnboardingStep1Screen from "../../features/worker/screens/WorkerOnboardingStep1Screen";
import WorkerOnboardingStep2Screen from "../../features/worker/screens/WorkerOnboardingStep2Screen";
import WorkerOnboardingStep3Screen from "../../features/worker/screens/WorkerOnboardingStep3Screen";
import WorkerVerificationStatusScreen from "../../features/worker/screens/WorkerVerificationStatusScreen";
import WorkerHomeScreen from "../../features/worker/screens/WorkerHomeScreen";
import WorkerRequestDetailScreen from "../../features/worker/screens/WorkerRequestDetailScreen";
import SendOfferScreen from "../../features/worker/screens/SendOfferScreen";
import ActiveJobScreen from "../../features/worker/screens/ActiveJobScreen";
import WorkerEarningsScreen from "../../features/worker/screens/WorkerEarningsScreen";
import WorkerProfileScreen from "../../features/worker/screens/WorkerProfileScreen";
import ChatScreen from "../../features/shared/screens/ChatScreen";
import RatingScreen from "../../features/shared/screens/RatingScreen";

const Stack = createNativeStackNavigator();

export default function WorkerStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.WORKER_HOME}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#09112F" },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen
        name={ROUTES.WORKER_ONBOARDING_STEP_1}
        component={WorkerOnboardingStep1Screen}
      />
      <Stack.Screen
        name={ROUTES.WORKER_ONBOARDING_STEP_2}
        component={WorkerOnboardingStep2Screen}
      />
      <Stack.Screen
        name={ROUTES.WORKER_ONBOARDING_STEP_3}
        component={WorkerOnboardingStep3Screen}
      />
      <Stack.Screen
        name={ROUTES.WORKER_VERIFICATION_STATUS}
        component={WorkerVerificationStatusScreen}
      />
      <Stack.Screen name={ROUTES.WORKER_HOME} component={WorkerHomeScreen} />
      <Stack.Screen
        name={ROUTES.WORKER_REQUEST_DETAIL}
        component={WorkerRequestDetailScreen}
      />
      <Stack.Screen name={ROUTES.SEND_OFFER} component={SendOfferScreen} />
      <Stack.Screen name={ROUTES.ACTIVE_JOB} component={ActiveJobScreen} />
      <Stack.Screen
        name={ROUTES.WORKER_EARNINGS}
        component={WorkerEarningsScreen}
      />
      <Stack.Screen
        name={ROUTES.WORKER_PROFILE}
        component={WorkerProfileScreen}
      />
      <Stack.Screen name={ROUTES.CHAT} component={ChatScreen} />
      <Stack.Screen name={ROUTES.RATING} component={RatingScreen} />
    </Stack.Navigator>
  );
}
