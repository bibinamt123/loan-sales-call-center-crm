
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ==========================================
// STAFF: Get My Loan Applications
// ==========================================

export const getMyLoanApplications = async (token) => {
  const response = await fetch(
    `${API_URL}/loan-applications/my-applications`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch loan applications"
    );
  }

  return data.applications || [];
};

// ==========================================
// STAFF: Submit Loan Application
// ==========================================

export const submitLoanApplication = async (
  token,
  applicationDetails
) => {
  const response = await fetch(
    `${API_URL}/loan-applications`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(applicationDetails),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to submit loan application"
    );
  }

  return data;
};

// ==========================================
// ADMIN: Get All Loan Applications
// ==========================================

export const getAllLoanApplications = async (token) => {
  const response = await fetch(
    `${API_URL}/loan-applications`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch all loan applications"
    );
  }

  return data.applications || [];
};

// ==========================================
// ADMIN: Update Loan Application Status
// ==========================================

export const updateLoanApplicationStatus = async (
  token,
  applicationId,
  updateDetails
) => {
  const response = await fetch(
    `${API_URL}/loan-applications/${applicationId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updateDetails),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to update loan application status"
    );
  }

  return data;
};
