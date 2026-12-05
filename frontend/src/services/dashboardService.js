
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common function to call protected backend APIs
const fetchWithAuth = async (endpoint, token) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard data");
  }

  return data;
};

// ==========================================
// STAFF: Fetch Staff Dashboard Information
// ==========================================

export const getStaffDashboardData = async (token) => {
  const [
    leadsData,
    callData,
    performanceData,
    followUpsData,
    applicationsData,
  ] = await Promise.all([
    fetchWithAuth("/leads/my-assigned", token),
    fetchWithAuth("/leads/my-call-summary", token),
    fetchWithAuth("/leads/my-performance", token),
    fetchWithAuth("/leads/my-follow-ups", token),
    fetchWithAuth("/loan-applications/my-applications", token),
  ]);

  return {
    leads: leadsData.leads || [],
    totalLeads: leadsData.count || 0,

    callSummary: callData,

    performance: performanceData.performance || {},

    followUps: followUpsData.followUps || [],
    totalFollowUps: followUpsData.count || 0,

    applications: applicationsData.applications || [],
    totalApplications: applicationsData.count || 0,
  };
};

// ==========================================
// ADMIN: Fetch Overall Dashboard Statistics
// ==========================================

export const getAdminReportSummary = async (token) => {
  const data = await fetchWithAuth("/dashboard/", token);

  return data.dashboard || {};
};

// ==========================================
// ADMIN: Fetch Employee Performance
// ==========================================

export const getEmployeePerformance = async (token) => {
  const data = await fetchWithAuth(
    "/dashboard/employee-performance",
    token
  );

  return data.employees || [];
};
