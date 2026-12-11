import * as SecureStore from "expo-secure-store";
import API_BASE_URL from "./api";

// STUDENT REGISTRATION
export const registerUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
};


// STUDENT LOGIN
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  // Securely save JWT token
  await SecureStore.setItemAsync("accessToken", data.access_token);

  return data;
};


// GET STORED TOKEN
export const getToken = async () => {
  return await SecureStore.getItemAsync("accessToken");
};


// LOGOUT
export const logoutUser = async () => {
  await SecureStore.deleteItemAsync("accessToken");
};