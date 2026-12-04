
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./MobileAdminPortal.css";

function MobileAdminPortal() {
  const { user } = useAuth();

  const modules = [
    {
      title: "Dashboard",
      description: "Overall business statistics",
      icon: "📊",
      path: "/admin",
    },
    {
      title: "Employees",
      description: "Manage employees and targets",
      icon: "👥",
      path: "/admin/employees",
    },
    {
      title: "Leads",
      description: "Manage and assign customer leads",
      icon: "📞",
      path: "/admin/leads",
    },
    {
      title: "Follow-ups",
      description: "Track customer follow-ups",
      icon: "📅",
      path: "/admin/follow-ups",
    },
    {
      title: "Documents",
      description: "Manage customer documents",
      icon: "📁",
      path: "/admin/documents",
    },
    {
      title: "Banks",
      description: "Manage bank details",
      icon: "🏦",
      path: "/admin/banks",
    },
    {
      title: "Loan Schemes",
      description: "Manage available loan schemes",
      icon: "💰",
      path: "/admin/loan-schemes",
    },
    {
      title: "Applications",
      description: "Track loan applications",
      icon: "📋",
      path: "/admin/loan-applications",
    },
    {
      title: "Reports",
      description: "View performance analytics",
      icon: "📈",
      path: "/admin/reports",
    },
    {
      title: "User Management",
      description: "Create and manage user accounts",
      icon: "🔐",
      path: "/admin/users",
    },
  ];

  return (
    <div className="mobile-admin-page">
      <header className="mobile-admin-header">
        <div className="mobile-admin-brand">
          <div className="mobile-admin-logo">LC</div>

          <div>
            <h2>Loan CRM</h2>
            <p>Admin Portal</p>
          </div>
        </div>

        <Link to="/admin" className="mobile-home-button">
          🏠
        </Link>
      </header>

      <main className="mobile-admin-content">
        <section className="mobile-admin-welcome">
          <p className="mobile-admin-label">ADMIN WORKSPACE</p>

          <h1>Welcome, {user?.name || "Admin"}!</h1>

          <p>
            Manage your loan sales and call centre operations from one place.
          </p>
        </section>

        <div className="mobile-admin-section-heading">
          <h2>Admin Modules</h2>
          <span>{modules.length} Modules</span>
        </div>

        <section className="mobile-admin-grid">
          {modules.map((module) => (
            <Link
              to={module.path}
              className="mobile-admin-card"
              key={module.path}
            >
              <div className="mobile-admin-card-icon">
                {module.icon}
              </div>

              <div className="mobile-admin-card-content">
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </div>

              <span className="mobile-admin-arrow">›</span>
            </Link>
          ))}
        </section>

        <div className="mobile-admin-notice">
          <span>ℹ️</span>
          <p>
            Select a module to access its existing features and management
            functions.
          </p>
        </div>
      </main>

      <nav className="mobile-admin-bottom-nav">
        <Link to="/admin/mobile" className="mobile-nav-item active">
          <span>🏠</span>
          <small>Home</small>
        </Link>

        <Link to="/admin/leads" className="mobile-nav-item">
          <span>📞</span>
          <small>Leads</small>
        </Link>

        <Link to="/admin/employees" className="mobile-nav-item">
          <span>👥</span>
          <small>Employees</small>
        </Link>

        <Link to="/admin/reports" className="mobile-nav-item">
          <span>📈</span>
          <small>Reports</small>
        </Link>
      </nav>
    </div>
  );
}

export default MobileAdminPortal;
