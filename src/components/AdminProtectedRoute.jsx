import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

/**
 * AdminProtectedRoute
 * ─────────────────────────────────────────────────────────────
 * Wraps all /admin/* routes.
 * Allows access ONLY when user is logged in AND has role === "admin".
 * Any other case → /admin/login.
 */
export default function AdminProtectedRoute({ children }) {
  const { currentUser, userData, loading } = useAuth();

  // Wait for Firebase auth to resolve (avoids redirect on page reload)
  if (loading) {
    return (
      <div style={{
        display: "flex", height: "100vh", alignItems: "center",
        justifyContent: "center", gap: 12, color: "#64748b",
        fontFamily: "Inter, sans-serif", fontSize: 15, fontWeight: 500,
      }}>
        <span style={{ fontSize: 22 }}>🌿</span> Loading admin panel…
      </div>
    );
  }

  // Not logged in at all → admin login page
  if (!currentUser) return <Navigate to="/admin/login" replace />;

  // Logged in but not admin role → admin login page
  if (userData?.role !== "admin") return <Navigate to="/admin/login" replace />;

  return children;
}
