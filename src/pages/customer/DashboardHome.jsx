import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";

const STAT_CARDS = [
  { key: "totalRevenue", label: "Total Revenue", icon: "💰", color: "color-green", prefix: "₹", format: true },
  { key: "totalOrders", label: "Total Orders", icon: "📦", color: "color-blue" },
  { key: "totalCustomers", label: "Total Customers", icon: "👥", color: "color-purple" },
  { key: "avgOrderValue", label: "Avg Order Value", icon: "🧮", color: "color-orange", prefix: "₹", format: true },
  { key: "totalInquiries", label: "Export Inquiries", icon: "📩", color: "color-red" },
  { key: "lowStock", label: "Low Stock", icon: "⚠️", color: "color-yellow" },
];

function StatCardSkeleton() {
  return (
    <div className="admin-stat-card skeleton-card">
      <div className="skeleton skeleton-line skeleton-title" />
      <div className="skeleton skeleton-line skeleton-body" />
    </div>
  );
}

export default function DashboardHome({ setPage }) {
  const { userData } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revenueInsight, setRevenueInsight] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [productsSnap, ordersSnap, inquiriesSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, "products")),
          getDocs(collection(db, "orders")),
          getDocs(collection(db, "inquiries")),
          getDocs(collection(db, "users")),
        ]);

        let totalRevenue = 0;
        let ordersToday = 0;
        let lowStockCount = 0;
        let thisMonthRevenue = 0;
        let lastMonthRevenue = 0;

        const now = new Date();
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const thisMonth = now.getMonth();
        const thisYear = now.getFullYear();
        const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
        const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

        ordersSnap.forEach(doc => {
          const d = doc.data();
          if (d.total) totalRevenue += Number(d.total);
          if (d.createdAt) {
            const orderDate = new Date(d.createdAt.seconds * 1000);
            if (orderDate >= today) ordersToday++;
            if (orderDate.getMonth() === thisMonth && orderDate.getFullYear() === thisYear) {
              thisMonthRevenue += Number(d.total || 0);
            }
            if (orderDate.getMonth() === lastMonth && orderDate.getFullYear() === lastMonthYear) {
              lastMonthRevenue += Number(d.total || 0);
            }
          }
        });

        productsSnap.forEach(doc => {
          const d = doc.data();
          let stock = 0;
          if (d.quantities && d.quantities.length > 0) {
            stock = d.quantities.reduce((acc, q) => acc + (q.stock || 0), 0);
          } else {
            stock = typeof d.stock === "number" ? d.stock : 0;
          }
          if (stock < 50) lowStockCount++;
        });

        const totalOrders = ordersSnap.size;
        const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

        // Revenue insight: % change this month vs last month
        let pctChange = null;
        if (lastMonthRevenue > 0) {
          pctChange = Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100);
        } else if (thisMonthRevenue > 0) {
          pctChange = 100;
        }
        setRevenueInsight({ thisMonthRevenue, lastMonthRevenue, pctChange });

        setStats({
          totalRevenue,
          totalOrders,
          totalCustomers: usersSnap.docs.filter(d => d.data().role !== "admin").length,
          avgOrderValue,
          totalInquiries: inquiriesSnap.size,
          lowStock: lowStockCount,
          ordersToday,
        });
      } catch (err) {
        console.error("Failed to fetch stats", err);
        setStats({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, avgOrderValue: 0, totalInquiries: 0, lowStock: 0, ordersToday: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatVal = (card, val) => {
    if (!val && val !== 0) return "—";
    if (card.format) return (card.prefix || "") + Number(val).toLocaleString("en-IN");
    return (card.prefix || "") + val;
  };

  return (
    <div>
      {/* Page Header */}
      <div className="admin-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>🌿 Dashboard</h1>
          <p>Welcome back{userData?.name ? `, ${userData.name}` : ""}! Here's your Tropiva store overview.</p>
        </div>
        <div style={{ textAlign: "right", fontSize: 13, color: "#64748b" }}>
          <div style={{ fontWeight: 600, color: "#0f172a" }}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </div>
          {stats && <div style={{ marginTop: 4 }}>📦 {stats.ordersToday} order{stats.ordersToday !== 1 ? "s" : ""} placed today</div>}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="admin-stats-grid">
        {loading
          ? STAT_CARDS.map((_, i) => <StatCardSkeleton key={i} />)
          : STAT_CARDS.map(card => (
              <div key={card.key} className={`admin-stat-card ${card.color}`}>
                <div className="stat-card-icon">{card.icon}</div>
                <div className="stat-card-label">{card.label}</div>
                <div className="stat-card-value">{formatVal(card, stats[card.key])}</div>
              </div>
            ))}
      </div>

      {/* Revenue Insight Strip */}
      {!loading && revenueInsight && (
        <div className="admin-insight-strip" style={{ marginBottom: 32 }}>
          <div className="admin-insight-item">
            <span className="insight-label">💹 This Month</span>
            <span className="insight-value">₹{revenueInsight.thisMonthRevenue.toLocaleString("en-IN")}</span>
          </div>
          <div className="admin-insight-divider" />
          <div className="admin-insight-item">
            <span className="insight-label">📅 Last Month</span>
            <span className="insight-value">₹{revenueInsight.lastMonthRevenue.toLocaleString("en-IN")}</span>
          </div>
          <div className="admin-insight-divider" />
          <div className="admin-insight-item">
            <span className="insight-label">📈 Growth</span>
            <span className="insight-value" style={{
              color: revenueInsight.pctChange === null ? "#64748b" :
                     revenueInsight.pctChange >= 0 ? "#16a34a" : "#dc2626"
            }}>
              {revenueInsight.pctChange === null ? "—" :
               `${revenueInsight.pctChange >= 0 ? "+" : ""}${revenueInsight.pctChange}%`}
            </span>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 16 }}>Quick Actions</h2>
      </div>
      <div className="admin-quick-actions" style={{ marginBottom: 32 }}>
        {[
          { page: "products", icon: "🍎", label: "Add New Product", sub: "Manage fruit catalog", bg: "#f0fdf4", border: "#bbf7d0", color: "#166534", subColor: "#4ade80" },
          { page: "orders", icon: "📦", label: "View All Orders", sub: "Process & update orders", bg: "#eff6ff", border: "#bfdbfe", color: "#1e40af", subColor: "#60a5fa" },
          { page: "customers", icon: "👥", label: "View Customers", sub: "Customer profiles & history", bg: "#fdf4ff", border: "#e9d5ff", color: "#6b21a8", subColor: "#c084fc" },
          { page: "inquiries", icon: "📩", label: "Export Inquiries", sub: "Review international requests", bg: "#fef3c7", border: "#fde68a", color: "#92400e", subColor: "#fbbf24" },
        ].map(({ page, icon, label, sub, bg, border, color, subColor }) => (
          <div
            key={page}
            onClick={() => setPage(page)}
            className="admin-quick-action-card"
            style={{ background: bg, border: `1px solid ${border}`, borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", transition: "transform 0.15s ease, box-shadow 0.15s ease" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <span style={{ fontSize: 26 }}>{icon}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color }}>{label}</div>
              <div style={{ fontSize: 12, color: subColor }}>{sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
