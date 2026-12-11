

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import DashboardScreen from "../screens/DashboardScreen";
import MenuManagementScreen from "../screens/MenuManagementScreen";
import OrdersScreen from "../screens/OrdersScreen";
import SlotManagementScreen from "../screens/SlotManagementScreen";
import NewOrdersScreen from "../screens/NewOrdersScreen";
import ActiveOrdersScreen from "../screens/ActiveOrdersScreen";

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
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="MenuManagement" component={MenuManagementScreen} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
        <Stack.Screen
  name="SlotManagement"
  component={SlotManagementScreen}
/>
<Stack.Screen
  name="NewOrders"
  component={NewOrdersScreen}
/>

<Stack.Screen
  name="ActiveOrders"
  component={ActiveOrdersScreen}
/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
