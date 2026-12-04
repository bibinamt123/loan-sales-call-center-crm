
import { useEffect, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";

import {
  getAllUsers,
  updateUserStatus,
  createStaffUser,
  createAdminUser,
} from "../services/userService";

function AdminUsers() {
  const { token, user } = useAuth();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "STAFF",
    phone: "",
    joining_date: "",
  });

  // ==========================================
  // Get all users
  // ==========================================
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllUsers(token);
      setUsers(data);
    } catch (err) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token]);

  // ==========================================
  // Handle form input
  // ==========================================
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // Reset create user form
  // ==========================================
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "STAFF",
      phone: "",
      joining_date: "",
    });

    setShowCreateForm(false);
  };

  // ==========================================
  // Create STAFF or ADMIN account
  // ==========================================
  const handleCreateUser = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const userData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
    };

    try {
      setCreating(true);

      if (formData.role === "STAFF") {
        await createStaffUser(token, {
          ...userData,
          phone: formData.phone.trim() || null,
          joining_date: formData.joining_date || null,
        });

        setMessage("Staff account and employee record created successfully.");
      } else {
        await createAdminUser(token, userData);

        setMessage("Admin account created successfully.");
      }

      resetForm();
      await fetchUsers();
    } catch (err) {
      setError(err.message || "Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  // ==========================================
  // Activate / Deactivate user
  // ==========================================
  const handleStatusChange = async (userId, currentStatus) => {
    const newStatus =
      currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "ACTIVE" ? "activate" : "deactivate"
      } this user?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(userId);
      setError("");
      setMessage("");

      await updateUserStatus(token, userId, newStatus);

      setMessage(`User ${newStatus.toLowerCase()} successfully.`);
      await fetchUsers();
    } catch (err) {
      setError(err.message || "Failed to update user status");
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // Search and filters
  // ==========================================
  const filteredUsers = users.filter((item) => {
    const searchMatch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.email.toLowerCase().includes(search.toLowerCase());

    const roleMatch =
      roleFilter === "ALL" || item.role === roleFilter;

    const statusMatch =
      statusFilter === "ALL" || item.status === statusFilter;

    return searchMatch && roleMatch && statusMatch;
  });

  const activeCount = users.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const inactiveCount = users.filter(
    (item) => item.status === "INACTIVE"
  ).length;

  const adminCount = users.filter(
    (item) => item.role === "ADMIN"
  ).length;

  const staffCount = users.filter(
    (item) => item.role === "STAFF"
  ).length;

  // ==========================================
  // UI
  // ==========================================
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">

          {/* Page Header */}
          <div className="leads-header">
            <div>
              <h1>User Management</h1>
              <p>Manage user accounts, roles and account status.</p>
            </div>

            <div className="user-header-actions">
              <button
                className="create-user-button"
                onClick={() => {
                  setShowCreateForm(!showCreateForm);
                  setError("");
                  setMessage("");
                }}
              >
                {showCreateForm ? "Close Form" : "+ Create User"}
              </button>

              <button
                className="record-call-button"
                onClick={fetchUsers}
                disabled={loading}
              >
                {loading ? "Loading..." : "Refresh"}
              </button>
            </div>
          </div>

          {/* Messages */}
          {error && <p className="error-message">{error}</p>}
          {message && <p className="success-message">{message}</p>}

          {/* Create User Form */}
          {showCreateForm && (
            <div className="create-user-section">
              <h2>Create New User</h2>
              <p className="create-user-description">
                Create a new ADMIN or STAFF account.
              </p>

              <form onSubmit={handleCreateUser}>
                <div className="create-user-grid">

                  <div className="create-user-field">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter full name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="create-user-field">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter email address"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="create-user-field">
                    <label>Password *</label>
                    <input
                      type="password"
                      name="password"
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={handleInputChange}
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="create-user-field">
                    <label>User Role *</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="STAFF">Staff</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>

                  {formData.role === "STAFF" && (
                    <>
                      <div className="create-user-field">
                        <label>Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          placeholder="Enter phone number"
                          value={formData.phone}
                          onChange={handleInputChange}
                          maxLength={15}
                        />
                      </div>

                      <div className="create-user-field">
                        <label>Joining Date</label>
                        <input
                          type="date"
                          name="joining_date"
                          value={formData.joining_date}
                          onChange={handleInputChange}
                        />
                      </div>
                    </>
                  )}

                </div>

                <div className="create-user-actions">
                  <button
                    type="submit"
                    className="create-user-submit"
                    disabled={creating}
                  >
                    {creating ? "Creating..." : "Create User"}
                  </button>

                  <button
                    type="button"
                    className="create-user-cancel"
                    onClick={resetForm}
                    disabled={creating}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Summary Cards */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>👥</span>
                <h3>Total Users</h3>
              </div>
              <h2>{users.length}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>👨‍💼</span>
                <h3>Admins</h3>
              </div>
              <h2>{adminCount}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>👤</span>
                <h3>Staff</h3>
              </div>
              <h2>{staffCount}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>✅</span>
                <h3>Active Users</h3>
              </div>
              <h2>{activeCount}</h2>
            </div>

            <div className="dashboard-card">
              <div className="admin-stat-header">
                <span>🚫</span>
                <h3>Inactive Users</h3>
              </div>
              <h2>{inactiveCount}</h2>
            </div>
          </div>

          {/* Filters */}
          <div className="user-management-filters">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="STAFF">Staff</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {/* Users Table */}
          <div className="user-management-table">
            <h2>All Users</h2>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7">Loading users...</td>
                    </tr>
                  ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((item) => {
                      const isCurrentUser =
                        Number(item.id) === Number(user?.id);

                      return (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.name}</td>
                          <td>{item.email}</td>

                          <td>
                            <span className={`user-role ${item.role.toLowerCase()}`}>
                              {item.role}
                            </span>
                          </td>

                          <td>
                            <span className={`user-status ${item.status.toLowerCase()}`}>
                              {item.status}
                            </span>
                          </td>

                          <td>
                            {item.created_at
                              ? new Date(item.created_at).toLocaleDateString("en-IN")
                              : "-"}
                          </td>

                          <td>
                            {isCurrentUser ? (
                              <span className="current-user-label">
                                Current User
                              </span>
                            ) : (
                              <button
                                className={
                                  item.status === "ACTIVE"
                                    ? "deactivate-user-button"
                                    : "activate-user-button"
                                }
                                onClick={() =>
                                  handleStatusChange(item.id, item.status)
                                }
                                disabled={updatingId === item.id}
                              >
                                {updatingId === item.id
                                  ? "Updating..."
                                  : item.status === "ACTIVE"
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7">No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="user-table-count">
              Showing {filteredUsers.length} of {users.length} users
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}

export default AdminUsers;
