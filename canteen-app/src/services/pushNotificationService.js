
import API_BASE_URL from "./api";

// Register this device's Expo Push Token with the backend
export const savePushToken = async (expoPushToken, authToken) => {
  if (!authToken) {
    throw new Error("Shopkeeper authentication token is missing.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/shopkeeper/push-token`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        push_token: expoPushToken,
      }),
    }
  );

  const responseText = await response.text();
  let data = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Invalid server response.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || "Could not register notification device."
    );
  }

  return data;
};
