
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// =====================================================
// STAFF LEAD MANAGEMENT
// =====================================================

// Get all leads assigned to the logged-in staff member
export const getMyAssignedLeads = async (token) => {
  const response = await fetch(`${API_URL}/leads/my-assigned`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch assigned leads");
  }

  return data.leads || [];
};

// Record a customer call
export const recordCustomerCall = async (token, callDetails) => {
  const response = await fetch(`${API_URL}/leads/calls`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(callDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to record customer call");
  }

  return data;
};

// Get follow-ups for the logged-in staff member
export const getMyFollowUps = async (token) => {
  const response = await fetch(`${API_URL}/leads/my-follow-ups`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch follow-ups");
  }

  return data.followUps || [];
};

// Schedule a new follow-up
export const scheduleFollowUp = async (token, followUpDetails) => {
  const response = await fetch(`${API_URL}/leads/follow-ups`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(followUpDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to schedule follow-up");
  }

  return data;
};

// Update a pending follow-up status
export const updateFollowUpStatus = async (token, followUpId, status) => {
  const response = await fetch(
    `${API_URL}/leads/follow-ups/${followUpId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update follow-up status");
  }

  return data;
};

// =====================================================
// ADMIN LEAD MANAGEMENT
// =====================================================

// Get all leads
export const getAllLeads = async (token) => {
  const response = await fetch(`${API_URL}/leads`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch all leads");
  }

  return data.leads || [];
};

// Create a customer
export const createCustomer = async (token, customerDetails) => {
  const response = await fetch(`${API_URL}/leads/customers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(customerDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create customer");
  }

  return data;
};

// Create a lead
export const createLead = async (token, leadDetails) => {
  const response = await fetch(`${API_URL}/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(leadDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create lead");
  }

  return data;
};

// Assign a lead to an employee
export const assignLead = async (token, leadId, employeeId) => {
  const response = await fetch(`${API_URL}/leads/assign`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      lead_id: Number(leadId),
      employee_id: Number(employeeId),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to assign lead");
  }

  return data;
};

// Bulk upload leads using CSV
export const bulkUploadLeads = async (token, csvFile) => {
  const formData = new FormData();

  formData.append("file", csvFile);

  const response = await fetch(`${API_URL}/leads/bulk-upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to upload leads");
  }

  return data;
};


export const getAllFollowUps = async (token) => {
  const response = await fetch(
    `${API_URL}/leads/follow-ups`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch follow-ups");
  }

  return data.followUps || [];
};
