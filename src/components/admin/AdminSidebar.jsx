import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../services/firebase";

const MENU_SECTIONS = [
  {
    label: "MAIN",
    items: [
      { id: "dashboard", icon: "📊", label: "Dashboard" },
    ],
  },
  {
    label: "CATALOG",
    items: [
      { id: "products", icon: "🍇", label: "Products" },
    ],
  },
  {
    label: "TRANSACTIONS",
    items: [
      { id: "orders", icon: "📦", label: "Orders" },
      { id: "inquiries", icon: "📩", label: "Inquiries" },
      { id: "customers", icon: "👥", label: "Customers" },
    ],
  },
  {
    label: "REPORTS",
    items: [
      { id: "analytics", icon: "📈", label: "Analytics" },
    ],
  },
];

export default function AdminSidebar({ page, setPage }) {
  const navigate = useNavigate();

  const logout = async () => {
    await signOut(auth);
    navigate("/admin/login");
  };

  return (
    <div className="admin-sidebar">
      {/* Brand */}
      <div className="admin-sidebar-brand">
        <span className="admin-sidebar-logo">🌿</span>
        <div>
          <div className="admin-sidebar-name">TROPIVA</div>
          <div className="admin-sidebar-sub">Admin Panel</div>
        </div>
      </div>

      {/* Navigation — grouped sections */}
      <nav className="admin-sidebar-nav">
        {MENU_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="admin-sidebar-section-label">{section.label}</p>
            {section.items.map((item) => (
              <button
                key={item.id}
                className={`admin-menu-item ${page === item.id ? "admin-menu-item--active" : ""}`}
                onClick={() => setPage(item.id)}
              >
                <span className="admin-menu-icon">{item.icon}</span>
                <span>{item.label}</span>
                {page === item.id && <span className="admin-menu-indicator" />}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Footer */}
      <div className="admin-sidebar-footer">
        <div style={{ fontSize: 11, color: "#475569", textAlign: "center", marginBottom: 10, letterSpacing: "0.5px" }}>
          Tropiva v2.0 · Umesh Import Export
        </div>
        <button className="admin-logout-btn" onClick={logout}>
          <span>🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
}
