

import * as SecureStore from "expo-secure-store";
import API_BASE_URL from "./api";
import { registerForPushNotifications } from "./notificationService";
import { savePushToken } from "./pushNotificationService";

// REGISTER SHOPKEEPER
export const registerShopkeeper = async (shopkeeperData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/shopkeeper/register`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(shopkeeperData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
};

// LOGIN SHOPKEEPER
export const loginShopkeeper = async (email, password) => {
  const response = await fetch(
    `${API_BASE_URL}/api/shopkeeper/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  // Store authentication token
  await SecureStore.setItemAsync(
    "shopkeeper_token",
    data.access_token
  );

  // Store shop information
  await SecureStore.setItemAsync(
    "shopkeeper_shop",
    JSON.stringify(data.shop)
  );

  // Store shopkeeper information
  await SecureStore.setItemAsync(
    "shopkeeper_user",
    JSON.stringify(data.shopkeeper)
  );

  // Register this device for push notifications
  try {
    const expoPushToken = await registerForPushNotifications();

    if (expoPushToken) {
      await savePushToken(expoPushToken, data.access_token);
      console.log("Shopkeeper device registered for notifications.");
    }
  } catch (error) {
    console.log(
      "Push notification registration failed:",
      error.message
    );
  }

  return data;
};

// GET SAVED TOKEN
export const getShopkeeperToken = async () => {
  return await SecureStore.getItemAsync("shopkeeper_token");
};

// GET SAVED SHOP DETAILS
export const getShopDetails = async () => {
  const shop = await SecureStore.getItemAsync("shopkeeper_shop");
  return shop ? JSON.parse(shop) : null;
};

// LOGOUT
export const logoutShopkeeper = async () => {
  await SecureStore.deleteItemAsync("shopkeeper_token");
  await SecureStore.deleteItemAsync("shopkeeper_shop");
  await SecureStore.deleteItemAsync("shopkeeper_user");
};
