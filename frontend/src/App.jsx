
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";

// Admin pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminEmployees from "./pages/AdminEmployees";
import AdminLeads from "./pages/AdminLeads";
import AdminFollowUps from "./pages/AdminFollowUps";
import AdminDocuments from "./pages/AdminDocuments";
import AdminBanks from "./pages/AdminBanks";
import AdminLoanSchemes from "./pages/AdminLoanSchemes";
import AdminLoanApplications from "./pages/AdminLoanApplications";
import AdminReports from "./pages/AdminReports";
import AdminUsers from "./pages/AdminUsers";

import MobileAdminPortal from "./pages/MobileAdminPortal";


// Staff pages
import StaffDashboard from "./pages/StaffDashboard";
import StaffLeads from "./pages/StaffLeads";
import StaffFollowUps from "./pages/StaffFollowUps";
import StaffCustomers from "./pages/StaffCustomers";
import StaffBanks from "./pages/StaffBanks";
import StaffLoanSchemes from "./pages/StaffLoanSchemes";
import StaffLoanApplications from "./pages/StaffLoanApplications";
import StaffDocuments from "./pages/StaffDocuments";


// Protected Route
function ProtectedRoute({ allowedRole, children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (!user || user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const { isAuthenticated, user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              user?.role === "ADMIN" ? (
                <Navigate to="/admin" replace />
              ) : (
                <Navigate to="/staff" replace />
              )
            ) : (
              <Login />
            )
          }
        />

        {/* ================= ADMIN ROUTES ================= */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/employees"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminEmployees />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/leads"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLeads />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/follow-ups"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminFollowUps />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/documents"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDocuments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/banks"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminBanks />
            </ProtectedRoute>
          }
        />

        {/* Admin Loan Scheme Management */}
        <Route
          path="/admin/loan-schemes"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLoanSchemes />
            </ProtectedRoute>
          }
        />
        <Route
  path="/admin/loan-applications"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <AdminLoanApplications />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/reports"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <AdminReports />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <AdminUsers />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/mobile"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <MobileAdminPortal />
    </ProtectedRoute>
  }
/>


        {/* ================= STAFF ROUTES ================= */}

        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/leads"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffLeads />
            </ProtectedRoute>
          }
        />

        <Route
          path="/follow-ups"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffFollowUps />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customers"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffCustomers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/banks"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffBanks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/loan-schemes"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffLoanSchemes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/loan-applications"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffLoanApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/documents"
          element={
            <ProtectedRoute allowedRole="STAFF">
              <StaffDocuments />
            </ProtectedRoute>
          }
        />

        {/* Invalid routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
