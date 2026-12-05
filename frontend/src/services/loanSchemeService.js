
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Get all loan schemes
export const getAllLoanSchemes = async (token) => {
  const response = await fetch(`${API_URL}/loan-schemes`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch loan schemes");
  }

  return data.schemes || [];
};

// Create a new loan scheme (Admin only)
export const createLoanScheme = async (token, schemeDetails) => {
  const response = await fetch(`${API_URL}/loan-schemes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(schemeDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create loan scheme");
  }

  return data;
};
