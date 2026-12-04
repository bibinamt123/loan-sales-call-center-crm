
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div>
        <h3>Dashboard</h3>
        <p>Welcome back, {user?.name || "User"}</p>
      </div>

      <div className="navbar-profile">
        <span className="profile-avatar">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </span>

        <div className="navbar-user-info">
          <strong>{user?.name || "User"}</strong>
          <p>{user?.role || "STAFF"}</p>
        </div>

        <button
          type="button"
          className="navbar-logout-button"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
