import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

/**
 * ProtectedRoute
 * ─────────────────────────────────────────────────────────────
 * Wraps customer-only pages (order, wishlist, profile, etc).
 * Redirects to /signin if not authenticated.
 */
export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: "flex", height: "100vh", alignItems: "center",
        justifyContent: "center", color: "#64748b",
        fontFamily: "Inter, sans-serif", fontSize: 15, fontWeight: 500,
      }}>
        Loading…
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/signin" replace />;

  return children;
}
