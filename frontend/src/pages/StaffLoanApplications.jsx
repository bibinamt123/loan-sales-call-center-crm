
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

import {
  getMyLoanApplications,
  submitLoanApplication,
} from "../services/loanApplicationService";

import { getMyAssignedLeads } from "../services/leadService";
import { getAllLoanSchemes } from "../services/loanSchemeService";

function StaffLoanApplications() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [leads, setLeads] = useState([]);
  const [schemes, setSchemes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    lead_id: "",
    scheme_id: "",
    requested_amount: "",
    tenure_months: "",
    remarks: "",
  });

  // Fetch applications, leads and loan schemes
  const fetchPageData = async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const [applicationData, leadData, schemeData] =
        await Promise.all([
          getMyLoanApplications(token),
          getMyAssignedLeads(token),
          getAllLoanSchemes(token),
        ]);

      setApplications(applicationData);

      // Only interested leads can have loan applications
      setLeads(
        leadData.filter((lead) => lead.status === "INTERESTED")
      );

      // Only active loan schemes can be selected
      setSchemes(
        schemeData.filter((scheme) => scheme.status === "ACTIVE")
      );
    } catch (err) {
      setError(err.message || "Unable to load loan application data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, [token]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Selected loan scheme
  const selectedScheme = schemes.find(
    (scheme) => String(scheme.id) === formData.scheme_id
  );

  // Submit loan application
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.lead_id ||
      !formData.scheme_id ||
      !formData.requested_amount ||
      !formData.tenure_months
    ) {
      setError("Please fill in all required fields");
      return;
    }

    const amount = Number(formData.requested_amount);
    const tenure = Number(formData.tenure_months);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid loan amount");
      return;
    }

    if (!Number.isInteger(tenure) || tenure <= 0) {
      setError("Enter a valid tenure in months");
      return;
    }

    try {
      setSubmitting(true);

      const result = await submitLoanApplication(token, {
        lead_id: Number(formData.lead_id),
        scheme_id: Number(formData.scheme_id),
        requested_amount: amount,
        tenure_months: tenure,
        remarks: formData.remarks.trim(),
      });

      setSuccess(
        `${result.message}. Application Number: ${result.applicationNumber}`
      );

      setFormData({
        lead_id: "",
        scheme_id: "",
        requested_amount: "",
        tenure_months: "",
        remarks: "",
      });

      await fetchPageData();
    } catch (err) {
      setError(err.message || "Failed to submit loan application");
    } finally {
      setSubmitting(false);
    }
  };

  // Search applications
  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase();

    return (
      String(application.application_number || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.customer_name || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.bank_name || "")
        .toLowerCase()
        .includes(searchText) ||
      String(application.scheme_name || "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  // Format currency
  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Status styling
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
      {/* Sidebar */}
      <Sidebar />

      <main className="dashboard-main">
        {/* Navbar */}
        <Navbar />

        <div className="dashboard-content">

          {/* Back to Dashboard */}
          <button
            type="button"
            className="back-dashboard-button"
            onClick={() => navigate("/staff")}
          >
            ← Back to Dashboard
          </button>

          {/* Page Header */}
          <div className="page-header">
            <div>
              <h2>Loan Application Management</h2>
              <p>Submit and track your customer loan applications.</p>
            </div>

            <button
              type="button"
              className="record-call-button"
              onClick={fetchPageData}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Error and Success Messages */}
          {error && <div className="error-message">{error}</div>}

          {success && <div className="success-message">{success}</div>}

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

          {/* Submit Application Form */}
          <div className="dashboard-section">
            <h3>Submit New Loan Application</h3>

            <form
              className="loan-application-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label>Select Interested Lead *</label>

                <select
                  name="lead_id"
                  value={formData.lead_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select customer</option>

                  {leads.map((lead) => (
                    <option key={lead.lead_id} value={lead.lead_id}>
                      {lead.customer_name} - {lead.phone} (Lead #{lead.lead_id})
                    </option>
                  ))}
                </select>

                {leads.length === 0 && (
                  <small>No interested leads available.</small>
                )}
              </div>

              <div className="form-group">
                <label>Select Loan Scheme *</label>

                <select
                  name="scheme_id"
                  value={formData.scheme_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select loan scheme</option>

                  {schemes.map((scheme) => (
                    <option key={scheme.id} value={scheme.id}>
                      {scheme.scheme_name} - {scheme.bank_name}
                    </option>
                  ))}
                </select>

                {schemes.length === 0 && (
                  <small>No active loan schemes available.</small>
                )}
              </div>

              {/* Selected Scheme Information */}
              {selectedScheme && (
                <div className="scheme-information">
                  <p>
                    <strong>Bank:</strong> {selectedScheme.bank_name}
                  </p>

                  <p>
                    <strong>Interest Rate:</strong>{" "}
                    {selectedScheme.interest_rate}%
                  </p>

                  <p>
                    <strong>Minimum Amount:</strong>{" "}
                    {formatAmount(selectedScheme.min_loan_amount)}
                  </p>

                  <p>
                    <strong>Maximum Amount:</strong>{" "}
                    {formatAmount(selectedScheme.max_loan_amount)}
                  </p>

                  <p>
                    <strong>Tenure:</strong>{" "}
                    {selectedScheme.min_tenure_months} -{" "}
                    {selectedScheme.max_tenure_months} months
                  </p>
                </div>
              )}

              <div className="form-group">
                <label>Requested Loan Amount (₹) *</label>

                <input
                  type="number"
                  name="requested_amount"
                  value={formData.requested_amount}
                  onChange={handleChange}
                  placeholder="Enter requested amount"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tenure (Months) *</label>

                <input
                  type="number"
                  name="tenure_months"
                  value={formData.tenure_months}
                  onChange={handleChange}
                  placeholder="Enter tenure in months"
                  min="1"
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Remarks</label>

                <textarea
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Enter additional remarks"
                  rows="3"
                />
              </div>

              <button
                type="submit"
                className="submit-application-button"
                disabled={
                  submitting ||
                  leads.length === 0 ||
                  schemes.length === 0
                }
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>

          {/* Application List */}
          <div className="dashboard-section">
            <div className="leads-header">
              <h3>My Loan Applications</h3>

              <input
                type="text"
                className="lead-search"
                placeholder="Search application, customer or bank..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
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
                      <th>Interest</th>
                      <th>Tenure</th>
                      <th>Status</th>
                      <th>Submitted Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredApplications.map((application) => (
                      <tr key={application.application_id}>
                        <td>{application.application_number}</td>
                        <td>{application.customer_name}</td>
                        <td>{application.customer_phone}</td>
                        <td>{application.bank_name}</td>
                        <td>{application.scheme_name}</td>
                        <td>{formatAmount(application.requested_amount)}</td>
                        <td>{application.interest_rate}%</td>
                        <td>{application.tenure_months} months</td>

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
                    ))}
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

export default StaffLoanApplications;
