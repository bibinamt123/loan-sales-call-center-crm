
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getAllBanks } from "../services/bankService";

const StaffBanks = () => {
  const { token } = useAuth();

  const [banks, setBanks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllBanks(token);
        setBanks(data);
      } catch (err) {
        setError(err.message || "Unable to fetch banks");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchBanks();
    }
  }, [token]);

  // Search banks by name, branch, phone or email
  const filteredBanks = banks.filter((bank) => {
    const searchValue = search.toLowerCase();

    return (
      String(bank.bank_name || "").toLowerCase().includes(searchValue) ||
      String(bank.branch_name || "").toLowerCase().includes(searchValue) ||
      String(bank.phone || "").includes(searchValue) ||
      String(bank.email || "").toLowerCase().includes(searchValue)
    );
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          {/* Page Header */}
          <div className="leads-header">
            <div>
              <h2>Bank Management</h2>
              <p>View and search available banks.</p>
            </div>
          </div>

          {/* Summary */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h4>Total Banks</h4>
              <h2>{banks.length}</h2>
            </div>
          </div>

          {/* Search */}
          <div className="customer-search-container">
            <input
              type="text"
              className="lead-search"
              placeholder="Search by bank name, branch, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          {/* Banks Table */}
          <div className="dashboard-section">
            <h3>Available Banks</h3>

            {loading ? (
              <p>Loading banks...</p>
            ) : filteredBanks.length === 0 ? (
              <p>
                {search
                  ? "No banks match your search."
                  : "No banks available."}
              </p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Bank ID</th>
                      <th>Bank Name</th>
                      <th>Branch</th>
                      <th>Contact Person</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Address</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBanks.map((bank) => (
                      <tr key={bank.id}>
                        <td>{bank.id}</td>
                        <td><strong>{bank.bank_name}</strong></td>
                        <td>{bank.branch_name || "-"}</td>
                        <td>{bank.contact_person || "-"}</td>
                        <td>{bank.phone || "-"}</td>
                        <td>{bank.email || "-"}</td>
                        <td>{bank.address || "-"}</td>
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

export default StaffBanks;
