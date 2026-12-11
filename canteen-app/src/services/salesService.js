
import API_BASE_URL from "./api";
import { getShopkeeperToken } from "./authService";

// Fetch today's completed orders and revenue
export const getTodaySales = async () => {
  const token = await getShopkeeperToken();

  if (!token) {
    throw new Error("Shopkeeper is not logged in.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/shopkeeper/sales/today`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Invalid response from the sales server.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch today's sales."
    );
  }

  return data;
};
