
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const getAdminDashboardData = async (token) => {
  const response = await fetch(`${API_URL}/dashboard/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch admin dashboard"
    );
  }

  return data.dashboard;
};
