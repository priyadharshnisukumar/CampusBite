
import API_BASE_URL from "./api";
import { getShopkeeperToken } from "./authService";

const slotRequest = async (endpoint, method = "GET", body = null) => {
  const token = await getShopkeeperToken();

  if (!token) {
    throw new Error("Please login again");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/shopkeeper/slots/${endpoint}`,
    {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Pickup slot request failed");
  }

  return data;
};

export const getShopSlots = async () => {
  return slotRequest("");
};

export const createShopSlot = async (start_time, end_time, capacity) => {
  return slotRequest("", "POST", {
    start_time,
    end_time,
    capacity: Number(capacity),
  });
};

export const updateShopSlotStatus = async (slotId, is_active) => {
  return slotRequest(String(slotId), "PATCH", { is_active });
};
