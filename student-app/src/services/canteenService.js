
import API_BASE_URL from "./api";

export const getCanteens = async () => {
  const response = await fetch(`${API_BASE_URL}/api/canteens/`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch canteens");
  }

  return data.canteens;
};
