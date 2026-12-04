
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

import {
  getAllLoanApplications,
  updateLoanApplicationStatus,
} from "../services/loanApplicationService";

function AdminLoanApplications() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [updateForms, setUpdateForms] = useState({});

  // Permitted status transitions from the backend
  const allowedTransitions = {
    SUBMITTED: ["UNDER_REVIEW", "DOCUMENTS_PENDING", "REJECTED"],
    UNDER_REVIEW: ["DOCUMENTS_PENDING", "APPROVED", "REJECTED"],
    DOCUMENTS_PENDING: ["UNDER_REVIEW", "REJECTED"],
    APPROVED: ["DISBURSED", "CLOSED"],
    REJECTED: [],
    DISBURSED: ["CLOSED"],
    CLOSED: [],
  };

  // Fetch all applications
  const fetchApplications = async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const data = await getAllLoanApplications(token);
      setApplications(data);
    } catch (err) {
      setError(err.message || "Unable to load loan applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token]);

  // Handle update form fields
  const handleFormChange = (applicationId, field, value) => {
    setUpdateForms((previous) => ({
      ...previous,
      [applicationId]: {
        ...previous[applicationId],
        [field]: value,
      },
    }));
  };

  // Update application status
  const handleStatusUpdate = async (application) => {
    const applicationId = application.id;

    const form = updateForms[applicationId] || {};
    const newStatus = form.status;

    setError("");
    setSuccess("");

    if (!newStatus) {
      setError("Please select a new status");
      return;
    }

    const allowed = allowedTransitions[application.status] || [];

    if (!allowed.includes(newStatus)) {
      setError("This status transition is not allowed");
      return;
    }

    try {
      setUpdatingId(applicationId);

      const updateDetails = {
        status: newStatus,
        bank_reference_number:
          form.bank_reference_number?.trim() || null,
        remarks: form.remarks?.trim() || null,
      };

      const result = await updateLoanApplicationStatus(
        token,
        applicationId,
        updateDetails
      );

      setSuccess(
        result.message || "Application status updated successfully"
      );

      setUpdateForms((previous) => ({
        ...previous,
        [applicationId]: {
          status: "",
          bank_reference_number: "",
          remarks: "",
        },
      }));

      await fetchApplications();
    } catch (err) {
      setError(err.message || "Unable to update application status");
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and status filtering
  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(application.application_number || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.customer_name || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.customer_phone || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.bank_name || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.scheme_name || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.employee_name || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Currency formatting
  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Status badge styling
  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
      case "DISBURSED":
      case "CLOSED":
        return "approved";

      case "REJECTED":
        return "rejected";

      case "DOCUMENTS_PENDING":
        return "pending";

      case "UNDER_REVIEW":
        return "confirmed";

      case "SUBMITTED":
        return "new";

      default:
        return "default";
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <button
            type="button"
            className="back-dashboard-button"
            onClick={() => navigate("/admin")}
          >
            ← Back to Dashboard
          </button>

          {/* Page Header */}
          <div className="page-header">
            <div>
              <h2>Loan Application Management</h2>
              <p>
                View, review and manage all customer loan applications.
              </p>
            </div>

            <button
              type="button"
              className="record-call-button"
              onClick={fetchApplications}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="error-message">{error}</div>
          )}

          {success && (
            <div className="success-message">{success}</div>
          )}

          {/* Summary Cards */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Total Applications</h3>
              <p>{applications.length}</p>
            </div>

            <div className="dashboard-card">
              <h3>Submitted</h3>
              <p>
                {
                  applications.filter(
                    (item) => item.status === "SUBMITTED"
                  ).length
                }
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Approved</h3>
              <p>
                {
                  applications.filter(
                    (item) => item.status === "APPROVED"
                  ).length
                }
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Rejected</h3>
              <p>
                {
                  applications.filter(
                    (item) => item.status === "REJECTED"
                  ).length
                }
              </p>
            </div>
          </div>

          {/* Application List */}
          <div className="dashboard-section">
            <div className="leads-header">
              <h3>All Loan Applications</h3>

              <input
                type="text"
                className="lead-search"
                placeholder="Search application, customer, bank or staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div className="admin-application-filters">
              <label htmlFor="application-status-filter">
                Filter by status:
              </label>

              <select
                id="application-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="DOCUMENTS_PENDING">
                  Documents Pending
                </option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="DISBURSED">Disbursed</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            {loading ? (
              <p>Loading loan applications...</p>
            ) : filteredApplications.length === 0 ? (
              <p>No loan applications found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Application No.</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Bank</th>
                      <th>Loan Scheme</th>
                      <th>Amount</th>
                      <th>Tenure</th>
                      <th>Staff</th>
                      <th>Status</th>
                      <th>Submitted Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredApplications.map((application) => {
                      const applicationId = application.id;
                      const permittedStatuses =
                        allowedTransitions[application.status] || [];

                      const form =
                        updateForms[applicationId] || {};

                      return (
                        <>
                          <tr key={applicationId}>
                            <td>{application.application_number}</td>
                            <td>{application.customer_name}</td>
                            <td>{application.customer_phone}</td>
                            <td>{application.bank_name}</td>
                            <td>{application.scheme_name}</td>
                            <td>
                              {formatAmount(application.requested_amount)}
                            </td>
                            <td>{application.tenure_months} months</td>
                            <td>{application.employee_name || "-"}</td>

                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  application.status
                                )}`}
                              >
                                {application.status?.replaceAll("_", " ")}
                              </span>
                            </td>

                            <td>{formatDate(application.submitted_at)}</td>
                          </tr>

                          {/* Status Update Row */}
                          <tr key={`${applicationId}-update`}>
                            <td colSpan="10">
                              <div className="admin-application-update">
                                <strong>Update Application:</strong>

                                {permittedStatuses.length > 0 ? (
                                  <>
                                    <select
                                      value={form.status || ""}
                                      onChange={(e) =>
                                        handleFormChange(
                                          applicationId,
                                          "status",
                                          e.target.value
                                        )
                                      }
                                    >
                                      <option value="">
                                        Select New Status
                                      </option>

                                      {permittedStatuses.map((status) => (
                                        <option
                                          key={status}
                                          value={status}
                                        >
                                          {status.replaceAll("_", " ")}
                                        </option>
                                      ))}
                                    </select>

                                    <input
                                      type="text"
                                      placeholder="Bank reference number (optional)"
                                      value={
                                        form.bank_reference_number || ""
                                      }
                                      onChange={(e) =>
                                        handleFormChange(
                                          applicationId,
                                          "bank_reference_number",
                                          e.target.value
                                        )
                                      }
                                    />

                                    <input
                                      type="text"
                                      placeholder="Remarks (optional)"
                                      value={form.remarks || ""}
                                      onChange={(e) =>
                                        handleFormChange(
                                          applicationId,
                                          "remarks",
                                          e.target.value
                                        )
                                      }
                                    />

                                    <button
                                      type="button"
                                      className="primary-button"
                                      onClick={() =>
                                        handleStatusUpdate(application)
                                      }
                                      disabled={
                                        updatingId === applicationId
                                      }
                                    >
                                      {updatingId === applicationId
                                        ? "Updating..."
                                        : "Update Status"}
                                    </button>
                                  </>
                                ) : (
                                  <span>
                                    No further status updates available.
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        </>
                      );
                    })}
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

export default AdminLoanApplications;
