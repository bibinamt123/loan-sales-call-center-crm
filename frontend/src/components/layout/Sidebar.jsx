
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Sidebar() {
  const { user } = useAuth();

  const adminMenu = [
    { name: "Dashboard", path: "/admin", icon: "📊" },
    { name: "Employees", path: "/admin/employees", icon: "👨‍💼" },
    { name: "Leads", path: "/admin/leads", icon: "👥" },
    { name: "Follow-ups", path: "/admin/follow-ups", icon: "📅" },
    { name: "Documents", path: "/admin/documents", icon: "📁" },
    { name: "Banks", path: "/admin/banks", icon: "🏦" },
    { name: "Loan Schemes", path: "/admin/loan-schemes", icon: "💰" },
    { name: "Loan Applications", path: "/admin/loan-applications", icon: "📋" },
    { name: "Reports & Analytics", path: "/admin/reports", icon: "📊" },
    { name: "User Management", path: "/admin/users", icon: "👥" },
  ];

  const staffMenu = [
    { name: "Dashboard", path: "/staff", icon: "📊" },
    { name: "Leads", path: "/leads", icon: "👥" },
    { name: "Customers", path: "/customers", icon: "👤" },
    { name: "Banks", path: "/banks", icon: "🏦" },
    { name: "Loan Schemes", path: "/loan-schemes", icon: "💰" },
    { name: "Loan Applications", path: "/loan-applications", icon: "📋" },
    { name: "Follow-ups", path: "/follow-ups", icon: "📅" },
    { name: "Documents", path: "/documents", icon: "📁" },
  ];

  const menuItems =
    user?.role === "ADMIN" ? adminMenu : staffMenu;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>Loan CRM</h2>
        <p>{user?.role === "ADMIN" ? "Admin Panel" : "Staff Panel"}</p>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.name === "Dashboard"}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <div>
          <strong>{user?.name || "User"}</strong>
          <p>{user?.role || "STAFF"}</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
