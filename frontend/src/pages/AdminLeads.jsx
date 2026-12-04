
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";

import {
  getAllLeads,
  createCustomer,
  createLead,
  assignLead,
  bulkUploadLeads,
} from "../services/leadService";

import { getAllEmployees } from "../services/employeeService";

function AdminLeads() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  const [leadForm, setLeadForm] = useState({
    customer_id: "",
    source: "",
    loan_type: "",
    loan_amount: "",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    lead_id: "",
    employee_id: "",
  });

  const [csvFile, setCsvFile] = useState(null);

  // Load leads and employees
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [leadsData, employeesData] = await Promise.all([
        getAllLeads(token),
        getAllEmployees(token),
      ]);

      setLeads(leadsData);
      setEmployees(
        employeesData.filter((employee) => employee.status === "ACTIVE")
      );
    } catch (err) {
      setError(err.message || "Unable to load lead information");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  // Create customer
  const handleCustomerSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const result = await createCustomer(token, customerForm);

      setSuccess(
        `Customer created successfully. Customer ID: ${result.customerId}`
      );

      // Automatically fill the customer ID in the lead form
      setLeadForm((prev) => ({
        ...prev,
        customer_id: result.customerId,
      }));

      setCustomerForm({
        name: "",
        phone: "",
        email: "",
        address: "",
      });
    } catch (err) {
      setError(err.message);
    }
  };

  // Create loan lead
  const handleLeadSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const leadDetails = {
        customer_id: Number(leadForm.customer_id),
        source: leadForm.source,
        loan_type: leadForm.loan_type,
        loan_amount: leadForm.loan_amount
          ? Number(leadForm.loan_amount)
          : null,
      };

      const result = await createLead(token, leadDetails);

      setSuccess(
        `Loan lead created successfully. Lead ID: ${result.leadId}`
      );

      setLeadForm({
        customer_id: "",
        source: "",
        loan_type: "",
        loan_amount: "",
      });

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Assign lead to staff
  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      await assignLead(
        token,
        assignmentForm.lead_id,
        assignmentForm.employee_id
      );

      setSuccess("Lead assigned successfully.");

      setAssignmentForm({
        lead_id: "",
        employee_id: "",
      });

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Upload CSV
  const handleCsvUpload = async (e) => {
    e.preventDefault();

    if (!csvFile) {
      setError("Please select a CSV file");
      return;
    }

    try {
      setError("");
      setSuccess("");

      const result = await bulkUploadLeads(token, csvFile);

      setSuccess(
        result.message ||
          `${result.importedCount} leads imported successfully`
      );

      setCsvFile(null);

      // Reset file input
      e.target.reset();

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Search leads
  const filteredLeads = leads.filter((lead) => {
    const searchText = search.toLowerCase();

    return (
      String(lead.lead_id).includes(searchText) ||
      (lead.customer_name || "").toLowerCase().includes(searchText) ||
      (lead.phone || "").toLowerCase().includes(searchText) ||
      (lead.loan_type || "").toLowerCase().includes(searchText) ||
      (lead.status || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <button
            className="back-dashboard-button"
            onClick={() => navigate("/admin")}
          >
            ← Back to Dashboard
          </button>

          <div className="leads-header">
            <div>
              <h2>Lead Management</h2>
              <p>Manage customers, loan leads and staff assignments.</p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchData}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {/* Summary Cards */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Total Leads</h3>
              <h2>{leads.length}</h2>
            </div>

            <div className="dashboard-card">
              <h3>New Leads</h3>
              <h2>
                {leads.filter((lead) => lead.status === "NEW").length}
              </h2>
            </div>

            <div className="dashboard-card">
              <h3>Interested Leads</h3>
              <h2>
                {
                  leads.filter((lead) => lead.status === "INTERESTED")
                    .length
                }
              </h2>
            </div>

            <div className="dashboard-card">
              <h3>Active Staff</h3>
              <h2>{employees.length}</h2>
            </div>
          </div>

          {/* Create Customer */}
          <section className="dashboard-section">
            <h3>Create Customer</h3>

            <form
              className="admin-lead-form"
              onSubmit={handleCustomerSubmit}
            >
              <div className="form-group">
                <label>Customer Name *</label>
                <input
                  type="text"
                  value={customerForm.name}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={customerForm.phone}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      phone: e.target.value,
                    })
                  }
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={customerForm.email}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      email: e.target.value,
                    })
                  }
                  placeholder="Enter email"
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={customerForm.address}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      address: e.target.value,
                    })
                  }
                  placeholder="Enter address"
                />
              </div>

              <div className="admin-form-actions">
                <button type="submit" className="primary-button">
                  Create Customer
                </button>
              </div>
            </form>
          </section>

          {/* Create Loan Lead */}
          <section className="dashboard-section">
            <h3>Create Loan Lead</h3>

            <form className="admin-lead-form" onSubmit={handleLeadSubmit}>
              <div className="form-group">
                <label>Customer ID *</label>
                <input
                  type="number"
                  min="1"
                  value={leadForm.customer_id}
                  onChange={(e) =>
                    setLeadForm({
                      ...leadForm,
                      customer_id: e.target.value,
                    })
                  }
                  placeholder="Create a customer first"
                  required
                />
              </div>

              <div className="form-group">
                <label>Loan Type *</label>
                <select
                  value={leadForm.loan_type}
                  onChange={(e) =>
                    setLeadForm({
                      ...leadForm,
                      loan_type: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select loan type</option>
                  <option value="PERSONAL">Personal Loan</option>
                  <option value="HOME">Home Loan</option>
                  <option value="BUSINESS">Business Loan</option>
                  <option value="VEHICLE">Vehicle Loan</option>
                  <option value="EDUCATION">Education Loan</option>
                  <option value="GOLD">Gold Loan</option>
                </select>
              </div>

              <div className="form-group">
                <label>Lead Source</label>
                <select
                  value={leadForm.source}
                  onChange={(e) =>
                    setLeadForm({
                      ...leadForm,
                      source: e.target.value,
                    })
                  }
                >
                  <option value="">Select source</option>
                  <option value="WEBSITE">Website</option>
                  <option value="REFERRAL">Referral</option>
                  <option value="ADVERTISEMENT">Advertisement</option>
                  <option value="WALK_IN">Walk-in</option>
                  <option value="SOCIAL_MEDIA">Social Media</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Loan Amount</label>
                <input
                  type="number"
                  min="1"
                  value={leadForm.loan_amount}
                  onChange={(e) =>
                    setLeadForm({
                      ...leadForm,
                      loan_amount: e.target.value,
                    })
                  }
                  placeholder="Enter loan amount"
                />
              </div>

              <div className="admin-form-actions">
                <button type="submit" className="primary-button">
                  Create Lead
                </button>
              </div>
            </form>
          </section>

          {/* Assign Lead */}
          <section className="dashboard-section">
            <h3>Assign Lead to Staff</h3>

            <form
              className="admin-lead-form"
              onSubmit={handleAssignmentSubmit}
            >
              <div className="form-group">
                <label>Select Lead *</label>
                <select
                  value={assignmentForm.lead_id}
                  onChange={(e) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      lead_id: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select lead</option>
                  {leads.map((lead) => (
                    <option key={lead.lead_id} value={lead.lead_id}>
                      #{lead.lead_id} - {lead.customer_name} (
                      {lead.loan_type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Select Active Staff *</label>
                <select
                  value={assignmentForm.employee_id}
                  onChange={(e) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      employee_id: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select staff member</option>
                  {employees.map((employee) => (
                    <option
                      key={employee.employee_id}
                      value={employee.employee_id}
                    >
                      {employee.name} - {employee.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={!leads.length || !employees.length}
                >
                  Assign Lead
                </button>
              </div>
            </form>
          </section>

          {/* CSV Upload */}
          <section className="dashboard-section">
            <h3>Bulk Upload Leads</h3>
            <p>
              Upload a CSV file containing customer and loan lead details.
            </p>

            <form className="csv-upload-form" onSubmit={handleCsvUpload}>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) =>
                  setCsvFile(e.target.files?.[0] || null)
                }
              />

              <button
                type="submit"
                className="primary-button"
                disabled={!csvFile}
              >
                Upload CSV
              </button>
            </form>

            <p className="csv-help-text">
              Required CSV columns: name, phone, loan_type. Optional
              columns: email, address, source, loan_amount.
            </p>
          </section>

          {/* All Leads Table */}
          <section className="dashboard-section">
            <div className="employee-list-header">
              <div>
                <h3>All Loan Leads</h3>
                <p>Total records: {filteredLeads.length}</p>
              </div>

              <input
                type="text"
                className="employee-search"
                placeholder="Search customer, phone or loan type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading leads...</p>
            ) : filteredLeads.length === 0 ? (
              <p>No leads found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Lead ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Loan Type</th>
                      <th>Loan Amount</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Created Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLeads.map((lead) => (
                      <tr key={lead.lead_id}>
                        <td>#{lead.lead_id}</td>
                        <td>{lead.customer_name}</td>
                        <td>{lead.phone}</td>
                        <td>{lead.email || "-"}</td>
                        <td>{lead.loan_type}</td>
                        <td>
                          {lead.loan_amount
                            ? `₹${Number(
                                lead.loan_amount
                              ).toLocaleString("en-IN")}`
                            : "-"}
                        </td>
                        <td>{lead.source || "-"}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              (lead.status || "default").toLowerCase()
                            }`}
                          >
                            {lead.status || "NEW"}
                          </span>
                        </td>
                        <td>
                          {lead.created_at
                            ? new Date(
                                lead.created_at
                              ).toLocaleDateString("en-IN")
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default AdminLeads;
