import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import "./admin.css";

const STATUS_CONFIG = {
  Pending:    { badge: "badge-pending",    icon: "⏳" },
  Processing: { badge: "badge-processing", icon: "⚙️" },
  Shipped:    { badge: "badge-shipped",    icon: "🚚" },
  Delivered:  { badge: "badge-delivered",  icon: "✅" },
  Cancelled:  { badge: "badge-cancelled",  icon: "❌" },
};

const PAYMENT_CONFIG = {
  Completed: { badge: "badge-delivered", label: "Completed" },
  Pending:   { badge: "badge-pending",   label: "Pending" },
  Failed:    { badge: "badge-cancelled", label: "Failed" },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));
      setOrders(list);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleUpdateStatus = async (status) => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, "orders", selectedOrder.id), { status });
      setSelectedOrder(prev => ({ ...prev, status }));
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePayment = async (paymentStatus) => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, "orders", selectedOrder.id), { paymentStatus });
      setSelectedOrder(prev => ({ ...prev, paymentStatus }));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (ts) => {
    if (!ts) return "—";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  // Stats
  const totalOrders = orders.length;
  const pending = orders.filter(o => o.status === "Pending").length;
  const processing = orders.filter(o => o.status === "Processing").length;
  const shipped = orders.filter(o => o.status === "Shipped").length;
  const delivered = orders.filter(o => o.status === "Delivered").length;
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  // Filter
  const STATUSES = ["All", "Pending", "Processing", "Shipped", "Delivered"];
  const filtered = orders.filter(o => {
    const matchStatus = filterStatus === "All" || o.status === filterStatus;
    const matchSearch = !search ||
      (o.customerName || "").toLowerCase().includes(search.toLowerCase()) ||
      (o.orderId || "").toLowerCase().includes(search.toLowerCase()) ||
      (o.userEmail || "").toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      {/* Page Header */}
      <div className="admin-page-header">
        <h1>📦 Orders</h1>
        <p>Manage and track all customer orders.</p>
      </div>

      {/* Stats Row */}
      <div className="admin-stats-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", marginBottom: 28 }}>
        <div className="admin-stat-card color-blue">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>📋</div>
          <div className="stat-card-label">Total</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{totalOrders}</div>
        </div>
        <div className="admin-stat-card color-orange">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>⏳</div>
          <div className="stat-card-label">Pending</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{pending}</div>
        </div>
        <div className="admin-stat-card color-purple">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>⚙️</div>
          <div className="stat-card-label">Processing</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{processing}</div>
        </div>
        <div className="admin-stat-card color-blue">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>🚚</div>
          <div className="stat-card-label">Shipped</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{shipped}</div>
        </div>
        <div className="admin-stat-card color-green">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>✅</div>
          <div className="stat-card-label">Delivered</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{delivered}</div>
        </div>
        <div className="admin-stat-card color-green">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>💰</div>
          <div className="stat-card-label">Revenue</div>
          <div className="stat-card-value" style={{ fontSize: 22 }}>₹{totalRevenue.toLocaleString("en-IN")}</div>
        </div>
      </div>

      {/* Search + Filter */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
        <input
          className="admin-search-input"
          placeholder="🔍 Search by order ID, customer, email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: 280 }}
        />
        <div className="admin-filter-tabs">
          {STATUSES.map(s => (
            <button
              key={s}
              className={`admin-filter-tab${filterStatus === s ? " admin-filter-tab--active" : ""}`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-table-wrap" style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
          Loading orders...
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <div className="admin-empty-icon">📦</div>
          <h3>No orders found</h3>
          <p>Orders placed by customers will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Delivery</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => {
                const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending;
                const pc = PAYMENT_CONFIG[order.paymentStatus] || PAYMENT_CONFIG.Pending;
                return (
                  <tr key={order.id} onClick={() => setSelectedOrder(order)} style={{ cursor: "pointer" }}>
                    <td><span style={{ fontWeight: 700, color: "#0f172a", fontSize: 13 }}>{order.orderId || order.id.slice(0, 8)}</span></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.customerName || "—"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{order.userEmail || order.mobile || ""}</div>
                    </td>
                    <td>
                      <span className={`admin-badge ${order.deliveryType === "home" ? "badge-delivered" : "badge-confirmed"}`}>
                        {order.deliveryType === "home" ? "🚚 Home" : "🏪 Pickup"}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: "#16a34a" }}>₹{Number(order.total || 0).toLocaleString("en-IN")}</td>
                    <td>
                      <span className={`admin-badge ${sc.badge}`}>{sc.icon} {order.status || "Pending"}</span>
                    </td>
                    <td>
                      <span className={`admin-badge ${pc.badge}`}>{order.paymentStatus || "Pending"}</span>
                    </td>
                    <td style={{ fontSize: 13, color: "#64748b" }}>{formatDate(order.createdAt)}</td>
                    <td>
                      <button
                        className="admin-btn-edit"
                        style={{ padding: "5px 12px", fontSize: 12 }}
                        onClick={e => { e.stopPropagation(); setSelectedOrder(order); }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="admin-modal admin-modal-wide" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="admin-modal-header">
              <div>
                <h3 style={{ margin: 0 }}>{selectedOrder.orderId || selectedOrder.id.slice(0, 8)}</h3>
                <span style={{ fontSize: 13, color: "#64748b" }}>Placed on {formatDate(selectedOrder.createdAt)}</span>
              </div>
              <button className="admin-modal-close-btn" onClick={() => setSelectedOrder(null)}>✕</button>
            </div>

            <div className="admin-modal-body">
              {/* Customer Info */}
              <div className="modal-section">
                <div className="modal-section-title">👤 Customer Information</div>
                <div className="modal-info-grid">
                  <div className="modal-info-item">
                    <span className="modal-info-label">Name</span>
                    <span className="modal-info-value">{selectedOrder.customerName || "—"}</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">Email</span>
                    <span className="modal-info-value">{selectedOrder.userEmail || "—"}</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">Phone</span>
                    <span className="modal-info-value">{selectedOrder.mobile || "—"}</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">User ID</span>
                    <span className="modal-info-value" style={{ fontSize: 12, color: "#64748b" }}>{selectedOrder.userId || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Info */}
              <div className="modal-section">
                <div className="modal-section-title">📍 Delivery Information</div>
                <div className="modal-info-grid">
                  <div className="modal-info-item">
                    <span className="modal-info-label">Delivery Type</span>
                    <span className="modal-info-value">
                      <span className={`admin-badge ${selectedOrder.deliveryType === "home" ? "badge-delivered" : "badge-confirmed"}`}>
                        {selectedOrder.deliveryType === "home" ? "🚚 Home Delivery" : "🏪 Self Pickup"}
                      </span>
                    </span>
                  </div>
                  {selectedOrder.deliveryType === "home" && (
                    <div className="modal-info-item" style={{ gridColumn: "span 2" }}>
                      <span className="modal-info-label">Delivery Address</span>
                      <span className="modal-info-value">{selectedOrder.address || "No address provided"}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="modal-section">
                <div className="modal-section-title">🛒 Order Items</div>
                <div className="modal-items-list">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, i) => (
                      <div key={i} className="modal-order-item">
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.name}</div>
                          <div style={{ fontSize: 12, color: "#64748b" }}>Qty: {item.count || item.quantity} × ₹{item.price || item.unitPrice}/kg</div>
                        </div>
                        <div style={{ fontWeight: 700, color: "#16a34a" }}>₹{((item.count || item.quantity || 1) * (item.price || item.unitPrice || 0)).toLocaleString("en-IN")}</div>
                      </div>
                    ))
                  ) : (
                    <div className="modal-order-item">
                      <div>
                        <div style={{ fontWeight: 600 }}>{selectedOrder.product || "—"}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>Qty: {selectedOrder.quantity} kg × ₹{selectedOrder.unitPrice}/kg</div>
                      </div>
                      <div style={{ fontWeight: 700, color: "#16a34a" }}>₹{Number(selectedOrder.total || 0).toLocaleString("en-IN")}</div>
                    </div>
                  )}
                  <div className="modal-order-total">
                    <span>Total Amount</span>
                    <span>₹{Number(selectedOrder.total || 0).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Status Controls */}
              <div className="modal-section">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  {/* Order Status */}
                  <div>
                    <div className="modal-section-title">📋 Order Status</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {["Pending", "Processing", "Shipped", "Delivered"].map(status => {
                        const sc = STATUS_CONFIG[status];
                        const isActive = selectedOrder.status === status;
                        return (
                          <button
                            key={status}
                            onClick={() => handleUpdateStatus(status)}
                            disabled={updating || isActive}
                            className={`admin-status-btn ${isActive ? "admin-status-btn--active" : ""}`}
                          >
                            {sc.icon} {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {/* Payment Status */}
                  <div>
                    <div className="modal-section-title">💳 Payment Status</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {["Completed", "Pending", "Failed"].map(status => {
                        const isActive = (selectedOrder.paymentStatus || "Pending") === status;
                        return (
                          <button
                            key={status}
                            onClick={() => handleUpdatePayment(status)}
                            disabled={updating || isActive}
                            className={`admin-status-btn ${isActive ? "admin-status-btn--active" : ""}`}
                          >
                            {status === "Completed" ? "✅" : status === "Pending" ? "⏳" : "❌"} {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
