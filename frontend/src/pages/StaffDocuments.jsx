
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

import {
  uploadCustomerDocument,
  getMyDocuments,
} from "../services/documentService";

import { getMyAssignedLeads } from "../services/leadService";

function StaffDocuments() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    lead_id: "",
    document_type: "ID_PROOF",
    document: null,
  });

  const fetchPageData = async () => {
    try {
      setLoading(true);
      setError("");

      const [documentsData, leadsData] = await Promise.all([
        getMyDocuments(token),
        getMyAssignedLeads(token),
      ]);

      setDocuments(documentsData);
      setLeads(leadsData);
    } catch (err) {
      setError(err.message || "Unable to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchPageData();
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "document" ? files[0] : value,
    }));
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.lead_id || !formData.document) {
      setError("Please select a customer and choose a document.");
      return;
    }

    try {
      setUploading(true);

      await uploadCustomerDocument(token, formData);

      setSuccess("Document uploaded successfully.");

      setFormData({
        lead_id: "",
        document_type: "ID_PROOF",
        document: null,
      });

      e.target.reset();

      await fetchPageData();
    } catch (err) {
      setError(err.message || "Unable to upload document");
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    return bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(2)} KB`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleString("en-IN");
  };

  const pendingCount = documents.filter(
    (doc) => doc.status === "PENDING"
  ).length;

  const verifiedCount = documents.filter(
    (doc) => doc.status === "VERIFIED"
  ).length;

  const rejectedCount = documents.filter(
    (doc) => doc.status === "REJECTED"
  ).length;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <button
            className="back-dashboard-button"
            onClick={() => navigate("/staff")}
          >
            ← Back to Dashboard
          </button>

          <div className="leads-header">
            <div>
              <h1>Document Management</h1>
              <p>Upload and manage customer documents</p>
            </div>

            <button
              className="record-call-button"
              onClick={fetchPageData}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Total Documents</h3>
              <h2>{documents.length}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Pending</h3>
              <h2>{pendingCount}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Verified</h3>
              <h2>{verifiedCount}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Rejected</h3>
              <h2>{rejectedCount}</h2>
            </div>
          </div>

          <section className="dashboard-section">
            <h2>Upload Customer Document</h2>

            <form
              className="document-upload-form"
              onSubmit={handleUpload}
            >
              <div className="form-group">
                <label>Select Customer / Lead</label>

                <select
                  name="lead_id"
                  value={formData.lead_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a customer</option>

                  {leads.map((lead) => (
                    <option
                      key={lead.lead_id}
                      value={lead.lead_id}
                    >
                      {lead.customer_name} - Lead #{lead.lead_id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Document Type</label>

                <select
                  name="document_type"
                  value={formData.document_type}
                  onChange={handleChange}
                  required
                >
                  <option value="ID_PROOF">ID Proof</option>
                  <option value="ADDRESS_PROOF">Address Proof</option>
                  <option value="INCOME_PROOF">Income Proof</option>
                  <option value="BANK_STATEMENT">Bank Statement</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Choose Document</label>

                <input
                  type="file"
                  name="document"
                  onChange={handleChange}
                  required
                />

                <small>Select the document file to upload.</small>
              </div>

              <div className="form-group">
                <label>&nbsp;</label>

                <button
                  type="submit"
                  className="submit-application-button"
                  disabled={uploading}
                >
                  {uploading ? "Uploading..." : "Upload Document"}
                </button>
              </div>
            </form>
          </section>

          <section className="dashboard-section">
            <h2>My Uploaded Documents</h2>

            {loading ? (
              <p>Loading documents...</p>
            ) : documents.length === 0 ? (
              <p>No documents uploaded yet.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Document ID</th>
                      <th>Customer</th>
                      <th>Lead ID</th>
                      <th>Document Type</th>
                      <th>File Name</th>
                      <th>File Size</th>
                      <th>Status</th>
                      <th>Remarks</th>
                      <th>Uploaded Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {documents.map((doc) => (
                      <tr key={doc.document_id}>
                        <td>{doc.document_id}</td>
                        <td>{doc.customer_name || "-"}</td>
                        <td>{doc.lead_id}</td>
                        <td>
                          {doc.document_type.replaceAll("_", " ")}
                        </td>
                        <td>{doc.original_name}</td>
                        <td>{formatFileSize(doc.file_size)}</td>
                        <td>
                          <span
                            className={`status-badge ${doc.status?.toLowerCase()}`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td>{doc.verification_remarks || "-"}</td>
                        <td>{formatDate(doc.uploaded_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default StaffDocuments;
