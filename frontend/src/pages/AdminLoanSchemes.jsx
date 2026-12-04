
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import {
  getAllLoanSchemes,
  createLoanScheme,
} from "../services/loanSchemeService";
import { getAllBanks } from "../services/bankService";

function AdminLoanSchemes() {
  const { token } = useAuth();

  const [schemes, setSchemes] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [loanTypeFilter, setLoanTypeFilter] = useState("ALL");

  const initialForm = {
    bank_id: "",
    scheme_name: "",
    loan_type: "PERSONAL",
    min_loan_amount: "",
    max_loan_amount: "",
    interest_rate: "",
    min_tenure_months: "",
    max_tenure_months: "",
    processing_fee: "0",
    description: "",
  };

  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [schemeResult, bankResult] = await Promise.all([
        getAllLoanSchemes(token),
        getAllBanks(token),
      ]);

      setSchemes(
        Array.isArray(schemeResult)
          ? schemeResult
          : schemeResult?.schemes || []
      );

      const bankList = Array.isArray(bankResult)
        ? bankResult
        : bankResult?.banks || [];

      setBanks(bankList.filter(
        (bank) => bank.status === "ACTIVE"
      ));
    } catch (err) {
      setError(err.message || "Unable to load loan scheme details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const minAmount = Number(form.min_loan_amount);
    const maxAmount = Number(form.max_loan_amount);
    const interestRate = Number(form.interest_rate);
    const minTenure = Number(form.min_tenure_months);
    const maxTenure = Number(form.max_tenure_months);
    const processingFee = Number(form.processing_fee || 0);

    if (!form.bank_id) {
      setError("Please select a bank.");
      return;
    }

    if (!form.scheme_name.trim()) {
      setError("Please enter a scheme name.");
      return;
    }

    if (
      !Number.isFinite(minAmount) ||
      !Number.isFinite(maxAmount) ||
      minAmount <= 0 ||
      maxAmount < minAmount
    ) {
      setError("Please enter valid minimum and maximum loan amounts.");
      return;
    }

    if (
      !Number.isFinite(interestRate) ||
      interestRate <= 0 ||
      interestRate > 100
    ) {
      setError("Interest rate must be greater than 0 and at most 100.");
      return;
    }

    if (
      form.min_tenure_months &&
      (!Number.isInteger(minTenure) || minTenure <= 0)
    ) {
      setError("Minimum tenure must be a positive whole number.");
      return;
    }

    if (
      form.max_tenure_months &&
      (!Number.isInteger(maxTenure) || maxTenure <= 0)
    ) {
      setError("Maximum tenure must be a positive whole number.");
      return;
    }

    if (
      form.min_tenure_months &&
      form.max_tenure_months &&
      maxTenure < minTenure
    ) {
      setError("Maximum tenure cannot be less than minimum tenure.");
      return;
    }

    if (!Number.isFinite(processingFee) || processingFee < 0) {
      setError("Please enter a valid processing fee.");
      return;
    }

    const schemeDetails = {
      bank_id: Number(form.bank_id),
      scheme_name: form.scheme_name.trim(),
      loan_type: form.loan_type,
      min_loan_amount: minAmount,
      max_loan_amount: maxAmount,
      interest_rate: interestRate,
      min_tenure_months: form.min_tenure_months
        ? minTenure
        : null,
      max_tenure_months: form.max_tenure_months
        ? maxTenure
        : null,
      processing_fee: processingFee,
      description: form.description.trim(),
    };

    try {
      setSaving(true);

      await createLoanScheme(token, schemeDetails);

      setSuccess("Loan scheme created successfully!");
      setForm(initialForm);

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to create loan scheme.");
    } finally {
      setSaving(false);
    }
  };

  const filteredSchemes = schemes.filter((scheme) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(scheme.scheme_name || "").toLowerCase().includes(searchText) ||
      String(scheme.bank_name || "").toLowerCase().includes(searchText) ||
      String(scheme.loan_type || "").toLowerCase().includes(searchText);

    const matchesType =
      loanTypeFilter === "ALL" ||
      scheme.loan_type === loanTypeFilter;

    return matchesSearch && matchesType;
  });

  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="admin-scheme-header">
            <div>
              <h2>Loan Scheme Management</h2>
              <p>Manage bank loan schemes and eligibility details.</p>
            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={fetchData}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          {/* Add Loan Scheme Form */}
          <div className="dashboard-section">
            <h3>Add New Loan Scheme</h3>

            {banks.length === 0 && (
              <p className="error-message">
                No active banks found. Please add or activate a bank first.
              </p>
            )}

            <form
              className="admin-scheme-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label>Bank *</label>
                <select
                  name="bank_id"
                  value={form.bank_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Bank</option>
                  {banks.map((bank) => (
                    <option
                      key={bank.id || bank.bank_id}
                      value={bank.id || bank.bank_id}
                    >
                      {bank.bank_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Scheme Name *</label>
                <input
                  type="text"
                  name="scheme_name"
                  value={form.scheme_name}
                  onChange={handleChange}
                  placeholder="Enter scheme name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Loan Type *</label>
                <select
                  name="loan_type"
                  value={form.loan_type}
                  onChange={handleChange}
                  required
                >
                  <option value="PERSONAL">Personal Loan</option>
                  <option value="HOME">Home Loan</option>
                  <option value="BUSINESS">Business Loan</option>
                  <option value="VEHICLE">Vehicle Loan</option>
                  <option value="EDUCATION">Education Loan</option>
                  <option value="GOLD">Gold Loan</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Minimum Loan Amount (₹) *</label>
                <input
                  type="number"
                  name="min_loan_amount"
                  value={form.min_loan_amount}
                  onChange={handleChange}
                  placeholder="Enter minimum amount"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Maximum Loan Amount (₹) *</label>
                <input
                  type="number"
                  name="max_loan_amount"
                  value={form.max_loan_amount}
                  onChange={handleChange}
                  placeholder="Enter maximum amount"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Interest Rate (%) *</label>
                <input
                  type="number"
                  name="interest_rate"
                  value={form.interest_rate}
                  onChange={handleChange}
                  placeholder="Example: 10.5"
                  min="0.01"
                  max="100"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Minimum Tenure (Months)</label>
                <input
                  type="number"
                  name="min_tenure_months"
                  value={form.min_tenure_months}
                  onChange={handleChange}
                  placeholder="Example: 12"
                  min="1"
                />
              </div>

              <div className="form-group">
                <label>Maximum Tenure (Months)</label>
                <input
                  type="number"
                  name="max_tenure_months"
                  value={form.max_tenure_months}
                  onChange={handleChange}
                  placeholder="Example: 60"
                  min="1"
                />
              </div>

              <div className="form-group">
                <label>Processing Fee (₹)</label>
                <input
                  type="number"
                  name="processing_fee"
                  value={form.processing_fee}
                  onChange={handleChange}
                  placeholder="Enter processing fee"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter scheme description"
                  rows="3"
                />
              </div>

              <div className="admin-scheme-form-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || banks.length === 0}
                >
                  {saving ? "Adding Scheme..." : "Add Scheme"}
                </button>
              </div>
            </form>
          </div>

          {/* Loan Scheme List */}
          <div className="dashboard-section">
            <div className="admin-scheme-list-header">
              <h3>Loan Schemes ({filteredSchemes.length})</h3>

              <div className="admin-scheme-filters">
                <input
                  type="text"
                  placeholder="Search scheme or bank..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={loanTypeFilter}
                  onChange={(e) => setLoanTypeFilter(e.target.value)}
                >
                  <option value="ALL">All Loan Types</option>
                  <option value="PERSONAL">Personal</option>
                  <option value="HOME">Home</option>
                  <option value="BUSINESS">Business</option>
                  <option value="VEHICLE">Vehicle</option>
                  <option value="EDUCATION">Education</option>
                  <option value="GOLD">Gold</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p>Loading loan schemes...</p>
            ) : filteredSchemes.length === 0 ? (
              <p>No loan schemes found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Bank</th>
                      <th>Scheme Name</th>
                      <th>Loan Type</th>
                      <th>Min Amount</th>
                      <th>Max Amount</th>
                      <th>Interest</th>
                      <th>Min Tenure</th>
                      <th>Max Tenure</th>
                      <th>Processing Fee</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredSchemes.map((scheme, index) => (
                      <tr key={scheme.id || scheme.scheme_id || index}>
                        <td>{scheme.id || scheme.scheme_id || index + 1}</td>
                        <td>{scheme.bank_name || "-"}</td>
                        <td>{scheme.scheme_name || "-"}</td>
                        <td>{scheme.loan_type || "-"}</td>
                        <td>{formatAmount(scheme.min_loan_amount)}</td>
                        <td>{formatAmount(scheme.max_loan_amount)}</td>
                        <td>{scheme.interest_rate}%</td>
                        <td>{scheme.min_tenure_months || "-"}</td>
                        <td>{scheme.max_tenure_months || "-"}</td>
                        <td>{formatAmount(scheme.processing_fee)}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              String(scheme.status || "default").toLowerCase()
                            }`}
                          >
                            {scheme.status || "N/A"}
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
}

export default AdminLoanSchemes;
