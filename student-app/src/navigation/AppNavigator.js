import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import MenuScreen from "../screens/MenuScreen";
import CartScreen from "../screens/CartScreen";
import BillingScreen from "../screens/BillingScreen";
import PickupSlotScreen from "../screens/PickupSlotScreen";
import PaymentScreen from "../screens/PaymentScreen";
import OrderConfirmationScreen from "../screens/OrderConfirmationScreen";
import MyOrdersScreen from "../screens/MyOrdersScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Menu" component={MenuScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Billing" component={BillingScreen} />
        <Stack.Screen
  name="PickupSlots"
  component={PickupSlotScreen}
/>
<Stack.Screen
  name="Payment"
  component={PaymentScreen}
/>
<Stack.Screen
  name="OrderConfirmation"
  component={OrderConfirmationScreen}
/>
<Stack.Screen
  name="MyOrders"
  component={MyOrdersScreen}
/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}