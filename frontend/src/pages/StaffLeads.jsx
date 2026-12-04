
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import {
  getMyAssignedLeads,
  recordCustomerCall,
} from "../services/leadService";

function StaffLeads() {
  const { token } = useAuth();

  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showCallForm, setShowCallForm] = useState(false);
  const [selectedLead, setSelectedLead] = useState("");
  const [callStatus, setCallStatus] = useState("CONNECTED");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyAssignedLeads(token);
      setLeads(data);
    } catch (err) {
      setError(err.message || "Unable to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchLeads();
    } else {
      setError("Please log in again.");
      setLoading(false);
    }
  }, [token]);

  const filteredLeads = leads.filter((lead) => {
    const searchValue = search.toLowerCase();

    return (
      lead.customer_name?.toLowerCase().includes(searchValue) ||
      lead.phone?.toString().includes(searchValue) ||
      lead.loan_type?.toLowerCase().includes(searchValue)
    );
  });

  const handleRecordCall = async (e) => {
    e.preventDefault();

    if (!selectedLead) {
      setError("Please select a lead.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const result = await recordCustomerCall(token, {
        lead_id: Number(selectedLead),
        call_status: callStatus,
        remarks: remarks,
      });

      setMessage(result.message || "Call recorded successfully!");

      setShowCallForm(false);
      setSelectedLead("");
      setCallStatus("CONNECTED");
      setRemarks("");

      // Refresh the lead list to show updated status
      await fetchLeads();
    } catch (err) {
      setError(err.message || "Failed to record call");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusClass = (status) =>
    status?.toLowerCase().replace(/\s+/g, "-") || "default";

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <h2>My Assigned Leads</h2>
          <p>View and manage your assigned customer leads.</p>

          {error && <p className="error-message">{error}</p>}
          {message && <p className="success-message">{message}</p>}

          <section className="dashboard-section">
            <div className="leads-header">
              <div>
                <h3>Lead List</h3>
                <p>Total Assigned Leads: {leads.length}</p>
              </div>

              <button
                className="record-call-button"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setShowCallForm(!showCallForm);
                }}
              >
                {showCallForm ? "Close Form" : "+ Record Customer Call"}
              </button>
            </div>

            {showCallForm && (
              <form className="call-form" onSubmit={handleRecordCall}>
                <h3>Record Customer Call</h3>

                <div className="form-group">
                  <label>Select Customer / Lead</label>
                  <select
                    value={selectedLead}
                    onChange={(e) => setSelectedLead(e.target.value)}
                    required
                  >
                    <option value="">Select a lead</option>

                    {leads.map((lead) => (
                      <option key={lead.lead_id} value={lead.lead_id}>
                        {lead.customer_name} - {lead.phone}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Call Outcome</label>
                  <select
                    value={callStatus}
                    onChange={(e) => setCallStatus(e.target.value)}
                    required
                  >
                    <option value="CONNECTED">Connected</option>
                    <option value="NO_ANSWER">No Answer</option>
                    <option value="BUSY">Busy</option>
                    <option value="INTERESTED">Interested</option>
                    <option value="NOT_INTERESTED">Not Interested</option>
                    <option value="CALLBACK">Callback Required</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Call Remarks</label>
                  <textarea
                    rows="4"
                    placeholder="Enter details about the customer conversation..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="record-call-button"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Submit Call"}
                </button>
              </form>
            )}

            <div className="leads-search-container">
              <input
                type="text"
                className="lead-search"
                placeholder="Search by customer, phone or loan type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading leads...</p>
            ) : (
              <div className="table-container">
                {filteredLeads.length === 0 ? (
                  <p>
                    {leads.length === 0
                      ? "No assigned leads found."
                      : "No matching leads found."}
                  </p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Lead ID</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Loan Type</th>
                        <th>Loan Amount</th>
                        <th>Source</th>
                        <th>Status</th>
                        <th>Assigned Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredLeads.map((lead) => (
                        <tr key={lead.lead_id}>
                          <td>{lead.lead_id}</td>
                          <td>{lead.customer_name}</td>
                          <td>{lead.phone}</td>
                          <td>{lead.loan_type}</td>
                          <td>
                            ₹
                            {Number(lead.loan_amount || 0).toLocaleString(
                              "en-IN"
                            )}
                          </td>
                          <td>{lead.source || "-"}</td>
                          <td>
                            <span
                              className={`status-badge ${getStatusClass(
                                lead.status
                              )}`}
                            >
                              {lead.status || "Unknown"}
                            </span>
                          </td>
                          <td>
                            {lead.assigned_date
                              ? new Date(
                                  lead.assigned_date
                                ).toLocaleDateString("en-IN")
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default StaffLeads;
