
import API_BASE_URL from "./api";

export const getCanteenMenu = async (canteenId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/canteens/${canteenId}/menu`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch menu");
  }

  return data.menu;
};
