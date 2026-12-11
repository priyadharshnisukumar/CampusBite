
import API_BASE_URL from "./api";
import { getToken } from "./authService";

export const placeCODOrder = async (
  canteenId,
  pickupSlotId,
  items
) => {
  const token = await getToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(`${API_BASE_URL}/api/orders/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      canteen_id: canteenId,
      pickup_slot_id: pickupSlotId,
      items: items.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity
      }))
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to place order");
  }

  return data.order;
};


export const getMyOrders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/orders/my-orders`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to retrieve orders");
  }

  return data.orders;
};
