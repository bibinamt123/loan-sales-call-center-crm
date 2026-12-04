
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getAllLoanSchemes } from "../services/loanSchemeService";

const StaffLoanSchemes = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [schemes, setSchemes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSchemes = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllLoanSchemes(token);
        setSchemes(data);
      } catch (err) {
        setError(err.message || "Unable to fetch loan schemes");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchSchemes();
    }
  }, [token]);

  // Search schemes
  const filteredSchemes = schemes.filter((scheme) => {
    const searchValue = search.toLowerCase();

    return (
      String(scheme.scheme_name || "").toLowerCase().includes(searchValue) ||
      String(scheme.bank_name || "").toLowerCase().includes(searchValue) ||
      String(scheme.loan_type || "").toLowerCase().includes(searchValue)
    );
  });

  // Format currency
  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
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
              <h2>Loan Scheme Management</h2>
              <p>View and search available loan schemes.</p>
            </div>
          </div>

          {/* Summary */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h4>Total Loan Schemes</h4>
              <h2>{schemes.length}</h2>
            </div>

            <div className="dashboard-card">
              <h4>Active Schemes</h4>
              <h2>
                {schemes.filter(
                  (scheme) => scheme.status === "ACTIVE"
                ).length}
              </h2>
            </div>
          </div>

          {/* Search */}
          <div className="customer-search-container">
            <input
              type="text"
              className="lead-search"
              placeholder="Search by scheme name, bank or loan type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          {/* Schemes Table */}
          <div className="dashboard-section">
            <h3>Available Loan Schemes</h3>

            {loading ? (
              <p>Loading loan schemes...</p>
            ) : filteredSchemes.length === 0 ? (
              <p>
                {search
                  ? "No loan schemes match your search."
                  : "No loan schemes available."}
              </p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Scheme ID</th>
                      <th>Scheme Name</th>
                      <th>Bank</th>
                      <th>Loan Type</th>
                      <th>Loan Amount</th>
                      <th>Interest Rate</th>
                      <th>Tenure</th>
                      <th>Processing Fee</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredSchemes.map((scheme) => (
                      <tr key={scheme.id}>
                        <td>{scheme.id}</td>
                        <td>
                          <strong>{scheme.scheme_name}</strong>
                          <div>{scheme.description || "-"}</div>
                        </td>
                        <td>{scheme.bank_name}</td>
                        <td>{scheme.loan_type}</td>
                        <td>
                          ₹{formatAmount(scheme.min_loan_amount)}
                          {" - "}
                          ₹{formatAmount(scheme.max_loan_amount)}
                        </td>
                        <td>{scheme.interest_rate}%</td>
                        <td>
                          {scheme.min_tenure_months} -{" "}
                          {scheme.max_tenure_months} months
                        </td>
                        <td>₹{formatAmount(scheme.processing_fee)}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              scheme.status === "ACTIVE"
                                ? "approved"
                                : "default"
                            }`}
                          >
                            {scheme.status}
                          </span>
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

export default StaffLoanSchemes;
