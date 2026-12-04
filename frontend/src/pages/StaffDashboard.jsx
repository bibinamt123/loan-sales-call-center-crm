
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getStaffDashboardData } from "../services/dashboardService";

function StaffDashboard() {
  const { token } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getStaffDashboardData(token);
        setDashboard(data);
      } catch (err) {
        setError(err.message || "Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboard();
    } else {
      setError("Please log in again.");
      setLoading(false);
    }
  }, [token]);

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "default";
  };

  const completion = Math.min(
    100,
    Math.max(
      0,
      Number(dashboard?.callSummary?.completion_percentage) || 0
    )
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <h2>Staff Dashboard</h2>
          <p>Welcome to your Loan CRM workspace.</p>

          {loading && <p>Loading dashboard data...</p>}

          {error && <p className="error-message">{error}</p>}

          {dashboard && !loading && !error && (
            <>
              {/* Dashboard Summary Cards */}
              <div className="dashboard-cards">
                <div className="dashboard-card">
                  <h3>Total Assigned Leads</h3>
                  <h2>{dashboard.totalLeads}</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Calls Made Today</h3>
                  <h2>{dashboard.callSummary.calls_made ?? 0}</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Calls Remaining</h3>
                  <h2>{dashboard.callSummary.calls_remaining ?? 0}</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Pending Follow-ups</h3>
                  <h2>{dashboard.totalFollowUps}</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Loan Applications</h3>
                  <h2>{dashboard.totalApplications}</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Call Completion</h3>
                  <h2>{completion}%</h2>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${completion}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Assigned Leads */}
              <section className="dashboard-section">
                <h3>My Assigned Leads</h3>

                {dashboard.leads.length === 0 ? (
                  <p>No assigned leads found.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Phone</th>
                          <th>Loan Type</th>
                          <th>Loan Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {dashboard.leads.map((lead) => (
                          <tr key={lead.lead_id}>
                            <td>{lead.customer_name}</td>
                            <td>{lead.phone}</td>
                            <td>{lead.loan_type}</td>
                            <td>{lead.loan_amount}</td>
                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  lead.status
                                )}`}
                              >
                                {lead.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Follow-ups */}
              <section className="dashboard-section">
                <h3>My Follow-ups</h3>

                {dashboard.followUps.length === 0 ? (
                  <p>No follow-ups found.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Phone</th>
                          <th>Loan Type</th>
                          <th>Follow-up Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {dashboard.followUps.map((followUp) => (
                          <tr key={followUp.follow_up_id}>
                            <td>{followUp.customer_name}</td>
                            <td>{followUp.phone}</td>
                            <td>{followUp.loan_type}</td>
                            <td>
                              {followUp.follow_up_date
                                ? new Date(
                                    followUp.follow_up_date
                                  ).toLocaleDateString()
                                : "-"}
                            </td>
                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  followUp.status
                                )}`}
                              >
                                {followUp.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default StaffDashboard;
