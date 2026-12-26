import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ROUTES } from "./routes";

import MapHomeScreen from "../../features/client/screens/MapHomeScreen";
import ZoomedMapScreen from "../../features/client/screens/ZoomedMapScreen";
import SearchServiceScreen from "../../features/client/screens/SearchServiceScreen";
import MenuDrawerScreen from "../../features/client/screens/MenuDrawerScreen";
import LocationPickerScreen from "../../features/client/screens/LocationPickerScreen";
import AddressSearchScreen from "../../features/client/screens/AddressSearchScreen";
import RequestDetailsScreen from "../../features/client/screens/RequestDetailsScreen";
import PriceProposalScreen from "../../features/client/screens/PriceProposalScreen";
import ConfirmationScreen from "../../features/client/screens/ConfirmationScreen";
import RenovationQuoteScreen from "../../features/client/screens/RenovationQuoteScreen";
import SearchingRadarScreen from "../../features/client/screens/SearchingRadarScreen";
import OffersListScreen from "../../features/client/screens/OffersListScreen";
import JobTrackingScreen from "../../features/client/screens/JobTrackingScreen";
import PaymentConfirmationScreen from "../../features/client/screens/PaymentConfirmationScreen";
import HistoryScreen from "../../features/client/screens/HistoryScreen";
import ProfileAddressesScreen from "../../features/client/screens/ProfileAddressesScreen";
import ChatScreen from "../../features/shared/screens/ChatScreen";
import RatingScreen from "../../features/shared/screens/RatingScreen";

const Stack = createNativeStackNavigator();

export default function ClientStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.MAP_HOME}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#09112F" },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name={ROUTES.MAP_HOME} component={MapHomeScreen} />
      <Stack.Screen name={ROUTES.ZOOMED_MAP} component={ZoomedMapScreen} />
      <Stack.Screen
        name={ROUTES.SEARCH_SERVICE}
        component={SearchServiceScreen}
      />
      <Stack.Screen
        name={ROUTES.MENU_DRAWER}
        component={MenuDrawerScreen}
        options={{ animation: "slide_from_left" }}
      />
      <Stack.Screen
        name={ROUTES.LOCATION_PICKER}
        component={LocationPickerScreen}
      />
      <Stack.Screen
        name={ROUTES.ADDRESS_SEARCH}
        component={AddressSearchScreen}
      />
      <Stack.Screen
        name={ROUTES.REQUEST_DETAILS}
        component={RequestDetailsScreen}
      />
      <Stack.Screen
        name={ROUTES.PRICE_PROPOSAL}
        component={PriceProposalScreen}
      />
      <Stack.Screen name={ROUTES.CONFIRMATION} component={ConfirmationScreen} />
      <Stack.Screen
        name={ROUTES.RENOVATION_QUOTE}
        component={RenovationQuoteScreen}
      />
      <Stack.Screen
        name={ROUTES.SEARCHING_RADAR}
        component={SearchingRadarScreen}
      />
      <Stack.Screen name={ROUTES.OFFERS_LIST} component={OffersListScreen} />
      <Stack.Screen name={ROUTES.JOB_TRACKING} component={JobTrackingScreen} />
      <Stack.Screen
        name={ROUTES.PAYMENT_CONFIRMATION}
        component={PaymentConfirmationScreen}
      />
      <Stack.Screen name={ROUTES.HISTORY} component={HistoryScreen} />
      <Stack.Screen
        name={ROUTES.PROFILE_ADDRESSES}
        component={ProfileAddressesScreen}
      />
      <Stack.Screen name={ROUTES.CHAT} component={ChatScreen} />
      <Stack.Screen name={ROUTES.RATING} component={RatingScreen} />
    </Stack.Navigator>
  );
}
