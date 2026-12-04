
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

import {
  getAllEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
} from "../services/employeeService";

function AdminEmployees() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    password: "",
    phone: "",
    joining_date: "",
    daily_call_target: 30,
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllEmployees(token);
      setEmployees(data);
    } catch (err) {
      setError(err.message || "Unable to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchEmployees();
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingEmployee(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (employee) => {
    setEditingEmployee(employee);

    setFormData({
      name: employee.name || "",
      email: employee.email || "",
      password: "",
      phone: employee.phone || "",
      joining_date: employee.joining_date
        ? String(employee.joining_date).slice(0, 10)
        : "",
      daily_call_target: employee.daily_call_target || 30,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingEmployee(null);
    setFormData(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      if (editingEmployee) {
        const { password, ...updateData } = formData;

        await updateEmployee(
          token,
          editingEmployee.employee_id,
          {
            ...updateData,
            daily_call_target: Number(formData.daily_call_target),
          }
        );

        setSuccess("Employee updated successfully.");
      } else {
        await createEmployee(token, {
          ...formData,
          daily_call_target: undefined,
        });

        setSuccess("Employee created successfully.");
      }

      closeForm();
      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Unable to save employee");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (employee) => {
    const newStatus =
      employee.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} ${employee.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await updateEmployeeStatus(
        token,
        employee.employee_id,
        newStatus
      );

      setSuccess(`Employee ${newStatus.toLowerCase()} successfully.`);
      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Unable to update employee status");
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const searchText = search.toLowerCase();

    return (
      employee.name?.toLowerCase().includes(searchText) ||
      employee.email?.toLowerCase().includes(searchText) ||
      employee.phone?.toLowerCase().includes(searchText)
    );
  });

  const activeEmployees = employees.filter(
    (employee) => employee.status === "ACTIVE"
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "INACTIVE"
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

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
              <h1>Employee Management</h1>
              <p>Manage your staff employees and their details.</p>
            </div>

            <button
              className="record-call-button"
              onClick={openAddForm}
            >
              + Add Employee
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          {/* Employee Summary */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Total Employees</h3>
              <h2>{employees.length}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Active Employees</h3>
              <h2>{activeEmployees}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Inactive Employees</h3>
              <h2>{inactiveEmployees}</h2>
            </div>
          </div>

          {/* Add / Edit Employee Form */}
          {showForm && (
            <section className="dashboard-section">
              <h2>
                {editingEmployee ? "Edit Employee" : "Add New Employee"}
              </h2>

              <form
                className="employee-form"
                onSubmit={handleSubmit}
              >
                <div className="form-group">
                  <label>Employee Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter employee name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>

                {!editingEmployee && (
                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 characters"
                      minLength={8}
                      required
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="form-group">
                  <label>Joining Date</label>
                  <input
                    type="date"
                    name="joining_date"
                    value={formData.joining_date}
                    onChange={handleChange}
                  />
                </div>

                {editingEmployee && (
                  <div className="form-group">
                    <label>Daily Call Target</label>
                    <input
                      type="number"
                      name="daily_call_target"
                      value={formData.daily_call_target}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                  </div>
                )}

                <div className="employee-form-actions">
                  <button
                    type="submit"
                    className="submit-application-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingEmployee
                      ? "Update Employee"
                      : "Create Employee"}
                  </button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Employee List */}
          <section className="dashboard-section">
            <div className="employee-list-header">
              <h2>All Employees</h2>

              <input
                type="text"
                className="employee-search"
                placeholder="Search by name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading employees...</p>
            ) : filteredEmployees.length === 0 ? (
              <p>No employees found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Employee Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Joining Date</th>
                      <th>Daily Call Target</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.employee_id}>
                        <td>{employee.employee_id}</td>
                        <td>{employee.name}</td>
                        <td>{employee.email}</td>
                        <td>{employee.phone || "-"}</td>
                        <td>{formatDate(employee.joining_date)}</td>
                        <td>{employee.daily_call_target}</td>

                        <td>
                          <span
                            className={`status-badge ${
                              employee.status?.toLowerCase()
                            }`}
                          >
                            {employee.status}
                          </span>
                        </td>

                        <td>
                          <div className="employee-actions">
                            <button
                              className="edit-employee-button"
                              onClick={() => openEditForm(employee)}
                            >
                              Edit
                            </button>

                            <button
                              className={
                                employee.status === "ACTIVE"
                                  ? "deactivate-employee-button"
                                  : "activate-employee-button"
                              }
                              onClick={() =>
                                handleStatusChange(employee)
                              }
                            >
                              {employee.status === "ACTIVE"
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          </div>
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

export default AdminEmployees;
