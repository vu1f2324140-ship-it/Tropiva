import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy
} from "firebase/firestore";
import { db } from "../../services/firebase";

const STATUS_OPTIONS = ["Pending", "Confirmed", "Processing", "Out for Delivery", "Delivered", "Cancelled"];

const getStatusClass = (status) => {
  const map = {
    Pending: "badge-pending",
    Confirmed: "badge-confirmed",
    Processing: "badge-confirmed",
    "Out for Delivery": "badge-confirmed",
    Delivered: "badge-active",
    Cancelled: "badge-out",
  };
  return map[status] || "badge-pending";
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(list);
    } catch (err) {
      // Fallback: fetch without orderBy if index not set
      try {
        const snapshot = await getDocs(collection(db, "orders"));
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setOrders(list);
      } catch (e) { console.error(e); }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (ts) => {
    if (!ts) return "—";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
  };

  const filtered = orders.filter(o =>
    [o.name, o.customerName, o.phone, o.product]
      .map(v => v?.toLowerCase() || "")
      .some(v => v.includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="admin-page-header">
        <h1>📦 Order Management</h1>
        <p>View and update the status of all customer orders.</p>
      </div>

      <div className="admin-search-bar">
        <input
          className="admin-search-input"
          placeholder="🔍 Search by customer name, product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ color: "#64748b", fontSize: 14 }}>{filtered.length} order(s)</span>
      </div>

      {loading ? (
        <div className="admin-table-wrap">
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ padding: 20, borderBottom: "1px solid #f1f5f9" }}>
              <div className="skeleton skeleton-line" style={{ width: "35%" }} />
              <div className="skeleton skeleton-line" style={{ width: "60%", marginTop: 8 }} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <div className="admin-empty-icon">📦</div>
          <h3>No orders yet</h3>
          <p>Customer orders will appear here once they place an order.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Delivery</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.id}>
                  <td style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 13 }}>
                    #{order.orderId || order.id.slice(0, 8)}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.customerName || order.name || "—"}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{order.mobile || order.phone || "—"}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.product || "—"}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>Qty: {order.quantity || "—"}</div>
                  </td>
                  <td style={{ fontSize: 13, color: "#64748b" }}>
                    {order.deliveryType || "—"}
                    {order.address && (
                      <div style={{ fontSize: 11, marginTop: 2 }}>{order.address.slice(0, 40)}...</div>
                    )}
                  </td>
                  <td style={{ fontWeight: 800, color: "#22c55e", fontSize: 16 }}>
                    ₹{order.total?.toLocaleString("en-IN") || "—"}
                  </td>
                  <td style={{ fontSize: 12, color: "#64748b" }}>{formatDate(order.createdAt)}</td>
                  <td>
                    <select
                      className="admin-order-select"
                      value={order.status || "Pending"}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      style={{ width: 160 }}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <span className={`admin-badge ${getStatusClass(order.status || "Pending")}`}
                      style={{ display: "block", marginTop: 4, width: "fit-content" }}>
                      {order.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
