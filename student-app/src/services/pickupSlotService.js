
import API_BASE_URL from "./api";

export const getPickupSlots = async (canteenId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/canteens/${canteenId}/slots`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch pickup slots");
  }

  return data.slots || [];
};
