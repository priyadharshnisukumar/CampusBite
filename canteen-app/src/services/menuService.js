
import API_BASE_URL from "./api";
import { getShopkeeperToken } from "./authService";

// Common function to communicate with the backend
const menuRequest = async (endpoint, method = "GET", body = null) => {
  const token = await getShopkeeperToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  const options = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/shopkeeper/menu/${endpoint}`,
    options
  );

  console.log("========== MENU API DEBUG ==========");
console.log("REQUEST URL:", response.url);
console.log("REQUEST METHOD:", method);
console.log("RESPONSE STATUS:", response.status);
console.log("====================================");

  // Read the response as text first
  const responseText = await response.text();

  let data = {};

  // Convert response text into JSON
  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    console.log("SERVER RESPONSE:", responseText);

    throw new Error(
      "Invalid server response: " + responseText.substring(0, 300)
    );
  }

  if (!response.ok) {
    throw new Error(data.message || "Menu operation failed");
  }

  return data;
};


// GET ALL MENU ITEMS
export const getShopMenu = async () => {
  const data = await menuRequest("");
  return data.menu;
};


// ADD MENU ITEM
export const addMenuItem = async (item) => {
  const data = await menuRequest("", "POST", item);
  return data.item;
};


// UPDATE MENU ITEM
export const updateMenuItem = async (itemId, updates) => {
  const data = await menuRequest(
    String(itemId),
    "PATCH",
    updates
  );

  return data.item;
};


// DELETE MENU ITEM
export const deleteMenuItem = async (itemId) => {
  return await menuRequest(String(itemId), "DELETE");
};
