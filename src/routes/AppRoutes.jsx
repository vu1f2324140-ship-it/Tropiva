import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminProtectedRoute from "../components/AdminProtectedRoute";
import { useAuth } from "../contexts/AuthContext";

// Layout
import CustomerLayout from "../layouts/CustomerLayout";

// Customer Pages
import Home          from "../pages/customer/Home";
import Products      from "../pages/customer/Products";
import OrderForm     from "../pages/customer/OrderForm";
import ExportInquiry from "../pages/customer/ExportInquiry";
import About         from "../pages/customer/About";
import Contact       from "../pages/customer/Contact";
import Wishlist      from "../pages/customer/Wishlist";
import Profile       from "../pages/customer/Profile";

// Auth & Admin
import Login           from "../pages/auth/Login";
import Signup          from "../pages/auth/Signup";
import AdminDashboard  from "../pages/admin/AdminDashboard";

/*
  CustomerAuthRoute — wraps /signin and /signup.
  If user is already logged in as a customer → /home.
  If user is already logged in as admin → stay on signin (they can navigate to /admin/login manually).
  Otherwise show the auth page.
*/
function CustomerAuthRoute({ children }) {
  const { currentUser, userData, loading } = useAuth();
  if (loading) return <div style={{ display:"flex", height:"100vh", alignItems:"center", justifyContent:"center", color:"#64748b" }}>Loading…</div>;
  if (currentUser && userData?.role !== "admin") return <Navigate to="/home" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>

      {/* ── ROOT: ALWAYS goes to customer sign-in ── */}
      <Route path="/" element={<Navigate to="/signin" replace />} />

      {/* ── CUSTOMER PANEL ── */}
      <Route element={<CustomerLayout />}>
        {/* Public pages */}
        <Route path="home"     element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="about"    element={<About />} />
        <Route path="contact"  element={<Contact />} />

        {/* Protected: must be logged in */}
        <Route path="order"          element={<ProtectedRoute><OrderForm /></ProtectedRoute>} />
        <Route path="export-inquiry" element={<ProtectedRoute><ExportInquiry /></ProtectedRoute>} />
        <Route path="wishlist"       element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
        <Route path="profile"        element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Route>

      {/* ── CUSTOMER AUTH ── */}
      <Route path="/signin" element={<CustomerAuthRoute><Login /></CustomerAuthRoute>} />
      <Route path="/login"  element={<Navigate to="/signin" replace />} />
      <Route path="/signup" element={<CustomerAuthRoute><Signup /></CustomerAuthRoute>} />

      {/* ── ADMIN AUTH ── */}
      <Route path="/admin/login" element={<Login isAdminLogin={true} />} />

      {/* ── ADMIN PANEL (protected) ── */}
      <Route path="/admin/*" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />

      {/* ── CATCH-ALL → sign-in ── */}
      <Route path="*" element={<Navigate to="/signin" replace />} />

    </Routes>
  );
}
