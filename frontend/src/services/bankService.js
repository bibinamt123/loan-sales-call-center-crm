
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Get all banks
export const getAllBanks = async (token) => {
  const response = await fetch(`${API_URL}/banks`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch banks");
  }

  return data.banks || [];
};

// Create a new bank (Admin only)
export const createBank = async (token, bankDetails) => {
  const response = await fetch(`${API_URL}/banks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bankDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create bank");
  }

  return data;
};
