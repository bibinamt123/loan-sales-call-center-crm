
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getAllBanks, createBank } from "../services/bankService";

function AdminBanks() {
  const { token } = useAuth();

  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [bankForm, setBankForm] = useState({
    bank_name: "",
    branch_name: "",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
  });

  const fetchBanks = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllBanks(token);

      // Supports either an array or an API response object.
      setBanks(
        Array.isArray(result)
          ? result
          : result?.banks || []
      );
    } catch (err) {
      setError(err.message || "Unable to fetch banks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchBanks();
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setBankForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await createBank(token, bankForm);

      setSuccess("Bank added successfully!");

      setBankForm({
        bank_name: "",
        branch_name: "",
        contact_person: "",
        phone: "",
        email: "",
        address: "",
      });

      await fetchBanks();
    } catch (err) {
      setError(err.message || "Unable to add bank.");
    } finally {
      setSaving(false);
    }
  };

  const filteredBanks = banks.filter((bank) => {
    const searchText = search.toLowerCase();

    return (
      String(bank.bank_name || "").toLowerCase().includes(searchText) ||
      String(bank.branch_name || "").toLowerCase().includes(searchText) ||
      String(bank.contact_person || "").toLowerCase().includes(searchText) ||
      String(bank.phone || "").toLowerCase().includes(searchText) ||
      String(bank.email || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="admin-bank-header">
            <div>
              <h2>Bank Management</h2>
              <p>Manage bank details in the Loan CRM system.</p>
            </div>

            {/* Both buttons appear in the same row */}
            <div className="admin-bank-header-actions">
              <button
                type="submit"
                form="add-bank-form"
                className="primary-button"
                disabled={saving}
              >
                {saving ? "Adding..." : "Add Bank"}
              </button>

              <button
                type="button"
                className="refresh-button"
                onClick={fetchBanks}
                disabled={loading}
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          {/* Add Bank Form */}
          <div className="dashboard-section">
            <h3>Add New Bank</h3>

            <form
              id="add-bank-form"
              className="admin-bank-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label>Bank Name *</label>
                <input
                  type="text"
                  name="bank_name"
                  value={bankForm.bank_name}
                  onChange={handleChange}
                  placeholder="Enter bank name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Branch Name</label>
                <input
                  type="text"
                  name="branch_name"
                  value={bankForm.branch_name}
                  onChange={handleChange}
                  placeholder="Enter branch name"
                />
              </div>

              <div className="form-group">
                <label>Contact Person</label>
                <input
                  type="text"
                  name="contact_person"
                  value={bankForm.contact_person}
                  onChange={handleChange}
                  placeholder="Enter contact person"
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={bankForm.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={bankForm.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea
                  name="address"
                  value={bankForm.address}
                  onChange={handleChange}
                  placeholder="Enter bank address"
                  rows="3"
                />
              </div>
            </form>
          </div>

          {/* Bank List */}
          <div className="dashboard-section">
            <div className="employee-list-header">
              <h3>Bank List ({filteredBanks.length})</h3>

              <input
                type="text"
                className="employee-search"
                placeholder="Search banks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading banks...</p>
            ) : filteredBanks.length === 0 ? (
              <p>No banks found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Bank Name</th>
                      <th>Branch Name</th>
                      <th>Contact Person</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Address</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBanks.map((bank, index) => (
                      <tr key={bank.id || bank.bank_id || index}>
                        <td>{bank.id || bank.bank_id || index + 1}</td>
                        <td>{bank.bank_name || "-"}</td>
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
}

export default AdminBanks;
