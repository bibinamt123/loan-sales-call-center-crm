
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getAdminDashboardData } from "../services/adminDashboardService";

function AdminDashboard() {
  const { token } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminDashboardData(token);
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboard();
    }
  }, [token]);

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });
  };

  const stats = dashboard
    ? [
        {
          title: "Total Employees",
          value: dashboard.total_employees,
          icon: "👨‍💼",
        },
        {
          title: "Total Customers",
          value: dashboard.total_customers,
          icon: "👥",
        },
        {
          title: "Total Leads",
          value: dashboard.total_leads,
          icon: "📋",
        },
        {
          title: "Calls Today",
          value: dashboard.total_calls_today,
          icon: "📞",
        },
        {
          title: "Interested Leads",
          value: dashboard.interested_leads,
          icon: "⭐",
        },
        {
          title: "Pending Follow-ups",
          value: dashboard.pending_followups,
          icon: "📅",
        },
        {
          title: "Loan Applications",
          value: dashboard.total_applications,
          icon: "📄",
        },
        {
          title: "Approved Loans",
          value: dashboard.approved_loans,
          icon: "✅",
        },
        {
          title: "Disbursed Loans",
          value: dashboard.disbursed_loans,
          icon: "🏦",
        },
        {
          title: "Total Disbursed Amount",
          value: formatAmount(dashboard.total_disbursed_amount),
          icon: "💰",
        },
      ]
    : [];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="leads-header">
            <div>
              <h1>Admin Dashboard</h1>
              <p>Welcome to the Loan CRM administration panel.</p>
            </div>

            <button
              className="record-call-button"
              onClick={fetchDashboard}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          {loading ? (
            <p>Loading dashboard statistics...</p>
          ) : dashboard ? (
            <div className="dashboard-cards">
              {stats.map((item) => (
                <div className="dashboard-card" key={item.title}>
                  <div className="admin-stat-header">
                    <span>{item.icon}</span>
                    <h3>{item.title}</h3>
                  </div>

                  <h2>{item.value}</h2>
                </div>
              ))}
            </div>
          ) : (
            <p>No dashboard data available.</p>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
