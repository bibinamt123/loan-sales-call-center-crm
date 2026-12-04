
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { getMyAssignedLeads } from "../services/leadService";

const StaffCustomers = () => {
  const { token } = useAuth();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyAssignedLeads(token);
        setLeads(data);
      } catch (err) {
        setError(err.message || "Unable to fetch customers");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchCustomers();
    }
  }, [token]);

  // Group multiple leads belonging to the same customer
  const customers = useMemo(() => {
    const customerMap = new Map();

    leads.forEach((lead) => {
      const id = lead.customer_id;

      if (!customerMap.has(id)) {
        customerMap.set(id, {
          customer_id: id,
          customer_name: lead.customer_name,
          phone: lead.phone,
          email: lead.email,
          loans: [],
        });
      }

      customerMap.get(id).loans.push({
        lead_id: lead.lead_id,
        loan_type: lead.loan_type,
        loan_amount: lead.loan_amount,
        status: lead.status,
      });
    });

    return Array.from(customerMap.values());
  }, [leads]);

  // Search customers
  const filteredCustomers = customers.filter((customer) => {
    const searchValue = search.toLowerCase();

    return (
      String(customer.customer_name || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.phone || "").includes(searchValue) ||
      String(customer.email || "")
        .toLowerCase()
        .includes(searchValue)
    );
  });

  const getStatusClass = (status) => {
    return (status || "default").toLowerCase().replaceAll("_", "-");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="dashboard-content">
          <div className="leads-header">
            <div>
              <h2>Customer Management</h2>
              <p>View and search customers assigned to you.</p>
            </div>
          </div>

          {/* Customer Summary */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h4>Total Customers</h4>
              <h2>{customers.length}</h2>
            </div>

            <div className="dashboard-card">
              <h4>Total Assigned Leads</h4>
              <h2>{leads.length}</h2>
            </div>
          </div>

          {/* Search */}
          <div className="customer-search-container">
            <input
              type="text"
              className="lead-search"
              placeholder="Search by customer name, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="dashboard-section">
            <h3>My Customers</h3>

            {loading ? (
              <p>Loading customers...</p>
            ) : filteredCustomers.length === 0 ? (
              <p>
                {search
                  ? "No customers match your search."
                  : "No customers assigned to you yet."}
              </p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Customer ID</th>
                      <th>Customer Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Loan Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.customer_id}>
                        <td>{customer.customer_id}</td>
                        <td>{customer.customer_name}</td>
                        <td>{customer.phone}</td>
                        <td>{customer.email || "-"}</td>
                        <td>
                          {customer.loans.map((loan) => (
                            <div
                              key={loan.lead_id}
                              className="customer-loan-item"
                            >
                              <strong>{loan.loan_type}</strong>
                              <div>
                                Amount: ₹
                                {loan.loan_amount
                                  ? Number(loan.loan_amount).toLocaleString(
                                      "en-IN"
                                    )
                                  : "-"}
                              </div>
                              <span
                                className={`status-badge ${getStatusClass(
                                  loan.status
                                )}`}
                              >
                                {loan.status}
                              </span>
                            </div>
                          ))}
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

export default StaffCustomers;
