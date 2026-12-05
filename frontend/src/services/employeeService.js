
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Get all employees
export const getAllEmployees = async (token) => {
  const response = await fetch(`${API_URL}/employees`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch employees");
  }

  return data.employees || [];
};

// Create a new employee
export const createEmployee = async (token, employeeDetails) => {
  const response = await fetch(`${API_URL}/employees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(employeeDetails),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create employee");
  }

  return data;
};

// Update employee details
export const updateEmployee = async (
  token,
  employeeId,
  employeeDetails
) => {
  const response = await fetch(
    `${API_URL}/employees/${employeeId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(employeeDetails),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update employee");
  }

  return data;
};

// Activate or deactivate employee
export const updateEmployeeStatus = async (
  token,
  employeeId,
  status
) => {
  const response = await fetch(
    `${API_URL}/employees/${employeeId}/status`,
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
    throw new Error(data.message || "Unable to update employee status");
  }

  return data;
};
