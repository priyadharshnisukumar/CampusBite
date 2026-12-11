
import API_BASE_URL from "./api";
import { getShopkeeperToken } from "./authService";

const orderRequest = async (endpoint, method = "GET", body = null) => {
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
    `${API_BASE_URL}/api/shopkeeper/orders/${endpoint}`,
    options
  );

  const responseText = await response.text();

  let data = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    throw new Error("Invalid server response.");
  }

  if (!response.ok) {
    throw new Error(data.message || data.msg || "Order request failed.");
  }

  return data;
};


// GET ALL SHOP ORDERS
export const getShopOrders = async () => {
  const data = await orderRequest("");
  return data.orders;
};


// UPDATE ORDER STATUS
export const updateOrderStatus = async (orderId, status) => {
  const data = await orderRequest(
    `${orderId}/status`,
    "PATCH",
    { order_status: status }
  );

  return data.order;
};
