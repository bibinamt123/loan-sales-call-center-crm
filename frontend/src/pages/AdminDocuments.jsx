
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import {
  getAllDocuments,
  verifyCustomerDocument,
} from "../services/documentService";

function AdminDocuments() {
  const { token } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllDocuments(token);
      setDocuments(data);
    } catch (err) {
      setError(err.message || "Unable to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDocuments();
    }
  }, [token]);

  const handleVerification = async (documentId, status) => {
    if (status === "REJECTED" && !remarks.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      const result = await verifyCustomerDocument(
        token,
        documentId,
        status,
        status === "REJECTED" ? remarks.trim() : ""
      );

      setSuccess(result.message);
      setSelectedDocument(null);
      setRemarks("");

      await fetchDocuments();
    } catch (err) {
      setError(err.message || "Unable to update document");
    } finally {
      setProcessing(false);
    }
  };

  const openRejectForm = (document) => {
    setSelectedDocument(document);
    setRemarks("");
    setError("");
    setSuccess("");
  };

  const filteredDocuments = documents.filter((document) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(document.document_id).includes(searchText) ||
      String(document.lead_id).includes(searchText) ||
      document.customer_name?.toLowerCase().includes(searchText) ||
      document.phone?.toLowerCase().includes(searchText) ||
      document.original_name?.toLowerCase().includes(searchText) ||
      document.document_type?.toLowerCase().includes(searchText) ||
      document.uploaded_by?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" || document.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = documents.filter(
    (document) => document.status === "PENDING"
  ).length;

  const verifiedCount = documents.filter(
    (document) => document.status === "VERIFIED"
  ).length;

  const rejectedCount = documents.filter(
    (document) => document.status === "REJECTED"
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === null || bytes === undefined) return "-";

    const size = Number(bytes);

    if (Number.isNaN(size)) return "-";
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          {/* Page Header */}
          <div className="leads-header">
            <div>
              <h2>Document Management</h2>
              <p>Review and verify documents uploaded by Staff.</p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchDocuments}
              disabled={loading || processing}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* Summary Cards */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>📁</span>
                <h3>Total Documents</h3>
              </div>
              <h2>{documents.length}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>⏳</span>
                <h3>Pending</h3>
              </div>
              <h2>{pendingCount}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>✅</span>
                <h3>Verified</h3>
              </div>
              <h2>{verifiedCount}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>❌</span>
                <h3>Rejected</h3>
              </div>
              <h2>{rejectedCount}</h2>
            </div>
          </div>

          {/* Messages */}
          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          {/* Rejection Form */}
          {selectedDocument && (
            <div className="dashboard-section rejection-form">
              <h3>Reject Document #{selectedDocument.document_id}</h3>

              <p>
                Customer: <strong>{selectedDocument.customer_name}</strong>
              </p>

              <div className="form-group">
                <label>Rejection Reason *</label>
                <textarea
                  rows="3"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter the reason for rejecting this document"
                />
              </div>

              <div className="admin-form-actions">
                <button
                  className="reject-document-button"
                  onClick={() =>
                    handleVerification(
                      selectedDocument.document_id,
                      "REJECTED"
                    )
                  }
                  disabled={processing || !remarks.trim()}
                >
                  {processing ? "Processing..." : "Confirm Rejection"}
                </button>

                <button
                  className="cancel-button"
                  onClick={() => {
                    setSelectedDocument(null);
                    setRemarks("");
                    setError("");
                  }}
                  disabled={processing}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Documents Table */}
          <div className="dashboard-section">
            <div className="employee-list-header">
              <h3>All Customer Documents</h3>

              <div className="document-filters">
                <input
                  type="text"
                  className="employee-search"
                  placeholder="Search customer, file or employee..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="VERIFIED">Verified</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p>Loading documents...</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Document ID</th>
                      <th>Lead ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Document Type</th>
                      <th>File Name</th>
                      <th>File Size</th>
                      <th>Uploaded By</th>
                      <th>Uploaded Date</th>
                      <th>Status</th>
                      <th>Remarks</th>
                      <th>Verified Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDocuments.length > 0 ? (
                      filteredDocuments.map((document) => (
                        <tr key={document.document_id}>
                          <td>{document.document_id}</td>
                          <td>{document.lead_id}</td>
                          <td>{document.customer_name}</td>
                          <td>{document.phone}</td>
                          <td>{document.document_type}</td>
                          <td>{document.original_name}</td>
                          <td>{formatFileSize(document.file_size)}</td>
                          <td>{document.uploaded_by}</td>
                          <td>{formatDate(document.uploaded_at)}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                document.status?.toLowerCase() || "default"
                              }`}
                            >
                              {document.status}
                            </span>
                          </td>
                          <td>{document.verification_remarks || "-"}</td>
                          <td>{formatDate(document.verified_at)}</td>
                          <td>
                            {document.status === "PENDING" ? (
                              <div className="document-actions">
                                <button
                                  className="verify-document-button"
                                  onClick={() =>
                                    handleVerification(
                                      document.document_id,
                                      "VERIFIED"
                                    )
                                  }
                                  disabled={processing}
                                >
                                  Verify
                                </button>

                                <button
                                  className="reject-document-button"
                                  onClick={() => openRejectForm(document)}
                                  disabled={processing}
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="completed-label">
                                Processed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="13" style={{ textAlign: "center" }}>
                          No documents found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDocuments;
