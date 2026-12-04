
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import {
  getMyAssignedLeads,
  getMyFollowUps,
  scheduleFollowUp,
  updateFollowUpStatus,
} from "../services/leadService";

const StaffFollowUps = () => {
  const { token } = useAuth();

  const [followUps, setFollowUps] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    lead_id: "",
    follow_up_date: "",
    notes: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [followUpData, leadData] = await Promise.all([
        getMyFollowUps(token),
        getMyAssignedLeads(token),
      ]);

      setFollowUps(followUpData);
      setLeads(leadData);
    } catch (err) {
      setError(err.message || "Unable to load follow-ups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSchedule = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!formData.lead_id || !formData.follow_up_date) {
      setError("Please select a lead and follow-up date.");
      return;
    }

    if (new Date(formData.follow_up_date).getTime() <= Date.now()) {
      setError("Follow-up date must be in the future.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await scheduleFollowUp(token, {
        lead_id: Number(formData.lead_id),
        follow_up_date: formData.follow_up_date,
        notes: formData.notes.trim(),
      });

      setMessage(result.message || "Follow-up scheduled successfully.");

      setFormData({
        lead_id: "",
        follow_up_date: "",
        notes: "",
      });

      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to schedule follow-up");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (followUpId, status) => {
    const action = status === "COMPLETED" ? "complete" : "cancel";

    if (!window.confirm(`Are you sure you want to ${action} this follow-up?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const result = await updateFollowUpStatus(token, followUpId, status);

      setMessage(result.message || "Follow-up status updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update follow-up status");
    }
  };

  const getStatusClass = (status) => {
    return (status || "default").toLowerCase().replaceAll("_", "-");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="leads-header">
            <div>
              <h2>Follow-up Management</h2>
              <p>Schedule and manage your customer follow-ups.</p>
            </div>

            <button
              className="record-call-button"
              onClick={() => {
                setShowForm(!showForm);
                setError("");
                setMessage("");
              }}
            >
              {showForm ? "Close Form" : "+ Schedule Follow-up"}
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          {showForm && (
            <form className="call-form" onSubmit={handleSchedule}>
              <h3>Schedule New Follow-up</h3>

              <div className="form-group">
                <label htmlFor="lead_id">Select Assigned Lead</label>

                <select
                  id="lead_id"
                  name="lead_id"
                  value={formData.lead_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Choose a lead</option>

                  {leads.map((lead) => (
                    <option key={lead.lead_id} value={lead.lead_id}>
                      {lead.customer_name} - {lead.phone} (Lead #
                      {lead.lead_id})
                    </option>
                  ))}
                </select>

                {leads.length === 0 && (
                  <small>No assigned leads available.</small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="follow_up_date">Follow-up Date and Time</label>

                <input
                  id="follow_up_date"
                  type="datetime-local"
                  name="follow_up_date"
                  value={formData.follow_up_date}
                  onChange={handleInputChange}
                  min={new Date(Date.now() + 60000)
                    .toISOString()
                    .slice(0, 16)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="notes">Notes</label>

                <textarea
                  id="notes"
                  name="notes"
                  rows="4"
                  placeholder="Enter follow-up details..."
                  value={formData.notes}
                  onChange={handleInputChange}
                />
              </div>

              <button
                type="submit"
                className="record-call-button"
                disabled={submitting || leads.length === 0}
              >
                {submitting ? "Scheduling..." : "Schedule Follow-up"}
              </button>
            </form>
          )}

          <div className="dashboard-section">
            <h3>My Follow-ups</h3>

            {loading ? (
              <p>Loading follow-ups...</p>
            ) : followUps.length === 0 ? (
              <p>No follow-ups found. Schedule your first follow-up.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Loan Type</th>
                      <th>Follow-up Date</th>
                      <th>Notes</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {followUps.map((item) => (
                      <tr key={item.follow_up_id}>
                        <td>{item.follow_up_id}</td>
                        <td>{item.customer_name || "-"}</td>
                        <td>{item.phone || "-"}</td>
                        <td>{item.loan_type || "-"}</td>
                        <td>
                          {item.follow_up_date
                            ? new Date(item.follow_up_date).toLocaleString()
                            : "-"}
                        </td>
                        <td>{item.notes || "-"}</td>
                        <td>
                          <span
                            className={`status-badge ${getStatusClass(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td>
                          {item.status === "PENDING" ? (
                            <div className="follow-up-actions">
                              <button
                                className="complete-button"
                                onClick={() =>
                                  handleStatusUpdate(
                                    item.follow_up_id,
                                    "COMPLETED"
                                  )
                                }
                              >
                                Complete
                              </button>

                              <button
                                className="cancel-button"
                                onClick={() =>
                                  handleStatusUpdate(
                                    item.follow_up_id,
                                    "CANCELLED"
                                  )
                                }
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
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
};

export default StaffFollowUps;
