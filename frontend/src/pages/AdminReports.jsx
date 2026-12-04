
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import {
  getAdminReportSummary,
  getEmployeePerformance,
} from "../services/dashboardService";

function AdminReports() {
  const { token } = useAuth();

  const [summary, setSummary] = useState({});
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [summaryData, performanceData] = await Promise.all([
        getAdminReportSummary(token),
        getEmployeePerformance(token),
      ]);

      setSummary(summaryData);
      setEmployees(performanceData);
    } catch (err) {
      setError(err.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchReports();
    }
  }, [token]);

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });
  };

  const reportCards = [
    {
      title: "Total Employees",
      value: summary.total_employees ?? 0,
      icon: "👨‍💼",
    },
    {
      title: "Total Customers",
      value: summary.total_customers ?? 0,
      icon: "👥",
    },
    {
      title: "Total Leads",
      value: summary.total_leads ?? 0,
      icon: "📋",
    },
    {
      title: "Calls Today",
      value: summary.total_calls_today ?? 0,
      icon: "📞",
    },
    {
      title: "Interested Leads",
      value: summary.interested_leads ?? 0,
      icon: "⭐",
    },
    {
      title: "Pending Follow-ups",
      value: summary.pending_followups ?? 0,
      icon: "📅",
    },
    {
      title: "Loan Applications",
      value: summary.total_applications ?? 0,
      icon: "📄",
    },
    {
      title: "Approved Loans",
      value: summary.approved_loans ?? 0,
      icon: "✅",
    },
    {
      title: "Disbursed Loans",
      value: summary.disbursed_loans ?? 0,
      icon: "🏦",
    },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="leads-header">
            <div>
              <h1>Reports & Analytics</h1>
              <p>
                Overview of loan CRM performance and business statistics.
              </p>
            </div>

            <button
              className="record-call-button"
              onClick={fetchReports}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}

          {loading ? (
            <p>Loading reports...</p>
          ) : (
            <>
              <div className="report-highlight">
                <div>
                  <p>Total Disbursed Amount</p>
                  <h2>
                    {formatCurrency(summary.total_disbursed_amount)}
                  </h2>
                </div>
                <span className="report-highlight-icon">💰</span>
              </div>

              <div className="dashboard-cards">
                {reportCards.map((item) => (
                  <div className="dashboard-card" key={item.title}>
                    <div className="admin-stat-header">
                      <span>{item.icon}</span>
                      <h3>{item.title}</h3>
                    </div>

                    <h2>
                      {Number(item.value).toLocaleString("en-IN")}
                    </h2>
                  </div>
                ))}
              </div>

              <div className="report-table-section">
                <h2>Employee Performance</h2>
                <p>Today's employee activity and performance.</p>

                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Daily Call Target</th>
                        <th>Calls Made Today</th>
                        <th>Calls Remaining</th>
                        <th>Interested Leads</th>
                        <th>Completed Follow-ups</th>
                      </tr>
                    </thead>

                    <tbody>
                      {employees.length > 0 ? (
                        employees.map((employee) => (
                          <tr key={employee.employee_id}>
                            <td>{employee.employee_name}</td>
                            <td>{employee.daily_call_target ?? 0}</td>
                            <td>{employee.calls_made_today ?? 0}</td>
                            <td>{employee.calls_remaining ?? 0}</td>
                            <td>{employee.interested_leads ?? 0}</td>
                            <td>{employee.completed_followups ?? 0}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6">
                            No employee performance data available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminReports;
