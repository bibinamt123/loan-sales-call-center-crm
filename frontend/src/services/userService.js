
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common protected API function
const fetchWithAuth = async (endpoint, token, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "User API request failed");
  }

  return data;
};

// Get all users
export const getAllUsers = async (token) => {
  const data = await fetchWithAuth("/users", token);
  return data.users || [];
};

// Activate or deactivate a user
export const updateUserStatus = async (token, userId, status) => {
  return await fetchWithAuth(`/users/${userId}/status`, token, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

// Create STAFF account and linked employee record
export const createStaffUser = async (token, userData) => {
  return await fetchWithAuth("/employees", token, {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// Create ADMIN account
export const createAdminUser = async (token, userData) => {
  return await fetchWithAuth("/users/admin", token, {
    method: "POST",
    body: JSON.stringify(userData),
  });
};
