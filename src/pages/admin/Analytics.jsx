import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import "./admin.css";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [ordersSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, "orders")),
          getDocs(collection(db, "users")),
        ]);

        let totalRevenue = 0;
        let productMap = {};
        let monthMap = {};
        const today = new Date().toDateString();
        let ordersToday = 0;

        ordersSnap.forEach(docSnap => {
          const d = docSnap.data();
          const amt = Number(d.total) || 0;
          totalRevenue += amt;

          if (d.createdAt) {
            const dt = new Date(d.createdAt.seconds * 1000);
            if (dt.toDateString() === today) ordersToday++;
            const monthKey = dt.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
            monthMap[monthKey] = (monthMap[monthKey] || 0) + amt;
          }

          if (d.product) {
            productMap[d.product] = (productMap[d.product] || 0) + (Number(d.quantity) || 1);
          } else if (d.items) {
            d.items.forEach(item => {
              productMap[item.name] = (productMap[item.name] || 0) + (item.count || item.quantity || 1);
            });
          }
        });

        const totalOrders = ordersSnap.size;
        const totalCustomers = usersSnap.docs.filter(d => d.data().role !== "admin").length;
        const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
        const conversionRate = totalCustomers > 0 ? ((totalOrders / totalCustomers) * 100).toFixed(1) : "0.0";
        const topProducts = Object.entries(productMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

        setData({ totalRevenue, totalOrders, totalCustomers, avgOrderValue, conversionRate, ordersToday, topProducts, monthMap });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 28 }}>📈</span> Analytics
          </h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: "6px 0 0" }}>Loading real-time analytics…</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ background: "white", borderRadius: 16, padding: 24, border: "1px solid #e2e8f0" }}>
              <div style={{ height: 14, background: "#f1f5f9", borderRadius: 8, width: "50%", marginBottom: 12 }} />
              <div style={{ height: 28, background: "#e2e8f0", borderRadius: 8, width: "40%" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const maxMonthRevenue = Math.max(...Object.values(data.monthMap), 1);
  const sortedMonths = Object.entries(data.monthMap).sort((a, b) => {
    const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const parse = s => { const [m, y] = s.split(" "); return new Date(`20${y}`, MONTHS.indexOf(m)); };
    return parse(a[0]) - parse(b[0]);
  });

  const METRICS = [
    { label: "Total Revenue",   value: `₹${data.totalRevenue.toLocaleString("en-IN")}`, icon: "💰", gradient: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "#bbf7d0", color: "#166534" },
    { label: "Total Orders",    value: data.totalOrders,                                 icon: "📦", gradient: "linear-gradient(135deg, #eff6ff, #dbeafe)", border: "#bfdbfe", color: "#1e40af" },
    { label: "Total Customers",  value: data.totalCustomers,                              icon: "👥", gradient: "linear-gradient(135deg, #fdf4ff, #fae8ff)", border: "#e9d5ff", color: "#7c3aed" },
    { label: "Avg Order Value",  value: `₹${data.avgOrderValue.toLocaleString("en-IN")}`, icon: "🧮", gradient: "linear-gradient(135deg, #fffbeb, #fef3c7)", border: "#fde68a", color: "#92400e" },
    { label: "Orders Today",     value: data.ordersToday,                                 icon: "🌅", gradient: "linear-gradient(135deg, #f0f9ff, #e0f2fe)", border: "#bae6fd", color: "#0369a1" },
    { label: "Orders / Customer",value: `${data.conversionRate}%`,                        icon: "📊", gradient: "linear-gradient(135deg, #fef2f2, #fecaca)", border: "#fecaca", color: "#b91c1c" },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 28 }}>📈</span> Analytics
        </h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "6px 0 0", fontWeight: 500 }}>All metrics calculated from real order and customer data</p>
      </div>

      {/* Key Metrics — 3-column grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
        {METRICS.map(m => (
          <div key={m.label} style={{
            background: m.gradient, border: `1px solid ${m.border}`,
            borderRadius: 16, padding: "22px 24px",
            display: "flex", alignItems: "center", gap: 16,
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <span style={{ fontSize: 36 }}>{m.icon}</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>{m.label}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: m.color, marginTop: 2 }}>{m.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      {sortedMonths.length > 0 && (
        <div style={{
          background: "white", borderRadius: 18, border: "1px solid #e2e8f0",
          padding: "28px 30px", marginBottom: 32,
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0 }}>📅 Monthly Revenue</h2>
              <p style={{ fontSize: 13, color: "#94a3b8", margin: "4px 0 0" }}>{sortedMonths.length} months tracked</p>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#16a34a", background: "#f0fdf4", padding: "6px 14px", borderRadius: 20, border: "1px solid #bbf7d0" }}>
              Peak: ₹{Math.round(maxMonthRevenue).toLocaleString("en-IN")}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 200, paddingBottom: 8 }}>
            {sortedMonths.map(([month, amt]) => {
              const pct = Math.round((amt / maxMonthRevenue) * 100);
              return (
                <div key={month} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: 1, minWidth: 50 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#16a34a" }}>₹{amt >= 1000 ? `${Math.round(amt / 1000)}k` : amt}</div>
                  <div style={{
                    width: "100%", maxWidth: 52,
                    height: `${Math.max(pct, 5)}%`,
                    background: "linear-gradient(to top, #16a34a, #4ade80)",
                    borderRadius: "10px 10px 4px 4px",
                    transition: "height 0.8s ease",
                    minHeight: 8,
                    boxShadow: "0 2px 8px rgba(34,197,94,0.2)",
                  }} />
                  <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, textAlign: "center" }}>{month}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Selling Products */}
      <div style={{
        background: "white", borderRadius: 18, border: "1px solid #e2e8f0",
        overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}>
        <div style={{ padding: "22px 28px 0" }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            🏆 Top Selling Products
          </h2>
          <p style={{ fontSize: 13, color: "#94a3b8", margin: "4px 0 16px" }}>Based on order quantities</p>
        </div>

        {data.topProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px 50px", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#475569" }}>No sales data yet</h3>
            <p style={{ fontSize: 13 }}>Product analytics will appear once orders are placed.</p>
          </div>
        ) : (
          <div style={{ padding: "0 0 8px" }}>
            {data.topProducts.map(([name, count], i) => {
              const maxCount = data.topProducts[0][1];
              const pct = Math.round((count / maxCount) * 100);
              const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
              return (
                <div key={name} style={{
                  display: "grid", gridTemplateColumns: "50px 1fr 100px 200px",
                  alignItems: "center", padding: "14px 28px", gap: 16,
                  borderBottom: i < data.topProducts.length - 1 ? "1px solid #f1f5f9" : "none",
                  transition: "background 0.15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <span style={{ fontSize: 22, fontWeight: 800, textAlign: "center" }}>{medal}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{name}</span>
                  <span style={{
                    fontSize: 12, fontWeight: 700, color: "#166534",
                    background: "#f0fdf4", padding: "4px 12px", borderRadius: 20,
                    border: "1px solid #bbf7d0", textAlign: "center",
                  }}>{count.toLocaleString()} units</span>
                  <div>
                    <div style={{ background: "#e2e8f0", borderRadius: 8, height: 8, overflow: "hidden", marginBottom: 4 }}>
                      <div style={{
                        width: `${pct}%`, height: "100%",
                        background: i === 0 ? "linear-gradient(to right, #f59e0b, #fbbf24)" :
                          i === 1 ? "linear-gradient(to right, #94a3b8, #cbd5e1)" :
                          "linear-gradient(to right, #16a34a, #4ade80)",
                        borderRadius: 8, transition: "width 1s ease",
                      }} />
                    </div>
                    <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 500 }}>{pct}% of top</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
