
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Upload a customer document
export const uploadCustomerDocument = async (token, documentDetails) => {
  const formData = new FormData();

  formData.append("lead_id", documentDetails.lead_id);
  formData.append("document_type", documentDetails.document_type);
  formData.append("document", documentDetails.document);

  const response = await fetch(`${API_URL}/leads/documents`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to upload document");
  }

  return data;
};

// Get documents uploaded by the logged-in staff member
export const getMyDocuments = async (token) => {
  const response = await fetch(`${API_URL}/leads/my-documents`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch documents");
  }

  return data.documents || [];
};


// Get all customer documents (Admin)
export const getAllDocuments = async (token) => {
  const response = await fetch(
    `${API_URL}/leads/documents`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch documents");
  }

  return data.documents || [];
};

// Verify or reject a customer document (Admin)
export const verifyCustomerDocument = async (
  token,
  documentId,
  status,
  verificationRemarks = ""
) => {
  const response = await fetch(
    `${API_URL}/leads/documents/${documentId}/verify`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status,
        verification_remarks: verificationRemarks,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update document status");
  }

  return data;
};
