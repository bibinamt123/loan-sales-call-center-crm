
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getAllFollowUps } from "../services/leadService";

function AdminFollowUps() {
  const { token } = useAuth();

  const [followUps, setFollowUps] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllFollowUps(token);
      setFollowUps(data);
    } catch (err) {
      setError(err.message || "Unable to load follow-ups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchFollowUps();
    }
  }, [token]);

  const filteredFollowUps = followUps.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(item.follow_up_id).includes(searchText) ||
      item.customer_name?.toLowerCase().includes(searchText) ||
      item.customer_phone?.toLowerCase().includes(searchText) ||
      item.employee_name?.toLowerCase().includes(searchText) ||
      item.loan_type?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = followUps.filter(
    (item) => item.status === "PENDING"
  ).length;

  const completedCount = followUps.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const cancelledCount = followUps.filter(
    (item) => item.status === "CANCELLED"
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

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="leads-header">
            <div>
              <h2>Follow-up Management</h2>
              <p>View and monitor follow-ups scheduled by all employees.</p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchFollowUps}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* Summary Cards */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>📅</span>
                <h3>Total Follow-ups</h3>
              </div>
              <h2>{followUps.length}</h2>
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
                <h3>Completed</h3>
              </div>
              <h2>{completedCount}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>❌</span>
                <h3>Cancelled</h3>
              </div>
              <h2>{cancelledCount}</h2>
            </div>
          </div>

          {/* Follow-up Table */}
          <div className="dashboard-section">
            <div className="employee-list-header">
              <h3>All Scheduled Follow-ups</h3>

              <div className="follow-up-filters">
                <input
                  type="text"
                  className="employee-search"
                  placeholder="Search customer or employee..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            {loading ? (
              <p>Loading follow-ups...</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Employee</th>
                      <th>Loan Type</th>
                      <th>Loan Amount</th>
                      <th>Follow-up Date</th>
                      <th>Notes</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredFollowUps.length > 0 ? (
                      filteredFollowUps.map((item) => (
                        <tr key={item.follow_up_id}>
                          <td>{item.follow_up_id}</td>
                          <td>{item.customer_name}</td>
                          <td>{item.customer_phone}</td>
                          <td>{item.employee_name}</td>
                          <td>{item.loan_type}</td>
                          <td>
                            {item.loan_amount
                              ? `₹${Number(item.loan_amount).toLocaleString("en-IN")}`
                              : "-"}
                          </td>
                          <td>{formatDate(item.follow_up_date)}</td>
                          <td>{item.notes || "-"}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                item.status?.toLowerCase() || "default"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" style={{ textAlign: "center" }}>
                          No follow-ups found.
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

export default AdminFollowUps;
