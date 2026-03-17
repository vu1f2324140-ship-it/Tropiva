import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../services/firebase";
import "./admin.css";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlists, setWishlists] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState("All");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [userSnap, orderSnap, wishlistSnap, productSnap] = await Promise.all([
        getDocs(collection(db, "users")),
        getDocs(collection(db, "orders")),
        getDocs(collection(db, "wishlists")),
        getDocs(collection(db, "products")),
      ]);

      setCustomers(userSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(u => u.role !== "admin"));
      setOrders(orderSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setWishlists(wishlistSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setProducts(productSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Helpers
  const getCustomerOrders = (uid) => orders.filter(o => o.userId === uid || o.userEmail === selectedCustomer?.email);
  const getCustomerOrdersById = (uid, email) => orders.filter(o => o.userId === uid || (email && o.userEmail === email));
  const getWishlist = (uid) => {
    const wl = wishlists.find(w => w.id === uid || w.userId === uid);
    return wl?.items || [];
  };
  const resolveProductName = (item) => {
    if (item.name) return item.name;
    const productId = item.productId || item.id;
    const found = products.find(p => p.id === productId || String(p.id) === String(productId));
    return found ? found.name : (productId ? `Product #${productId}` : "Unknown Product");
  };
  const getSegment = (uid, email) => {
    const count = getCustomerOrdersById(uid, email).length;
    if (count === 0) return { label: "New", cls: "badge-pending" };
    if (count >= 3) return { label: "Frequent Buyer", cls: "badge-confirmed" };
    return { label: "Active", cls: "badge-active" };
  };
  const formatDate = (ts) => {
    if (!ts) return "—";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  // Filter
  const filtered = customers.filter(c => {
    const segment = getSegment(c.id, c.email).label;
    const matchTab = filterTab === "All" || segment === filterTab ||
      (filterTab === "Inactive" && getCustomerOrdersById(c.id, c.email).length === 0);
    const matchSearch = !search ||
      (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || "").includes(search);
    return matchTab && matchSearch;
  });

  const active = customers.filter(c => getCustomerOrdersById(c.id, c.email).length > 0).length;
  const inactive = customers.length - active;

  const deleteCustomer = async (uid) => {
    if (!window.confirm("Delete this customer? This action cannot be undone.")) return;
    await deleteDoc(doc(db, "users", uid));
    setSelectedCustomer(null);
    fetchData();
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>👥 Customers</h1>
        <p>Manage and view customer information, orders, and wishlists.</p>
      </div>

      {/* Stats Row */}
      <div className="admin-stats-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", marginBottom: 28 }}>
        <div className="admin-stat-card color-blue">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>👥</div>
          <div className="stat-card-label">Total Customers</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{customers.length}</div>
        </div>
        <div className="admin-stat-card color-green">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>✅</div>
          <div className="stat-card-label">Active</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{active}</div>
        </div>
        <div className="admin-stat-card color-orange">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>💤</div>
          <div className="stat-card-label">No Orders Yet</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{inactive}</div>
        </div>
      </div>

      {/* Search + Tabs */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
        <input
          className="admin-search-input"
          placeholder="🔍 Search customers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: 260 }}
        />
        <div className="admin-filter-tabs">
          {["All", "Frequent Buyer", "Active", "New"].map(tab => (
            <button
              key={tab}
              className={`admin-filter-tab${filterTab === tab ? " admin-filter-tab--active" : ""}`}
              onClick={() => setFilterTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-table-wrap" style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
          Loading customers...
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <div className="admin-empty-icon">👥</div>
          <h3>No customers found</h3>
          <p>Registered customers will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Segment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const userOrders = getCustomerOrdersById(user.id, user.email);
                const totalSpent = userOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
                const segment = getSegment(user.id, user.email);
                return (
                  <tr key={user.id} onClick={() => setSelectedCustomer(user)} style={{ cursor: "pointer" }}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div className="admin-customer-avatar" style={{ width: 38, height: 38, fontSize: 15 }}>
                          {(user.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700 }}>{user.name || "—"}</div>
                          <div style={{ fontSize: 12, color: "#64748b" }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: "#64748b", fontSize: 13 }}>{user.phone || "—"}</td>
                    <td style={{ fontWeight: 600 }}>{userOrders.length}</td>
                    <td style={{ fontWeight: 700, color: "#16a34a" }}>₹{totalSpent.toLocaleString("en-IN")}</td>
                    <td><span className={`admin-badge ${segment.cls}`}>{segment.label}</span></td>
                    <td>
                      <button
                        className="admin-btn-edit"
                        style={{ padding: "5px 12px", fontSize: 12 }}
                        onClick={e => { e.stopPropagation(); setSelectedCustomer(user); }}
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

      {/* Customer Detail Modal */}
      {selectedCustomer && (() => {
        const userOrders = getCustomerOrdersById(selectedCustomer.id, selectedCustomer.email);
        const wishlist = getWishlist(selectedCustomer.id);
        const totalSpent = userOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
        const segment = getSegment(selectedCustomer.id, selectedCustomer.email);
        return (
          <div className="admin-modal-overlay" onClick={() => setSelectedCustomer(null)}>
            <div className="admin-modal admin-modal-wide" onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div className="admin-modal-header">
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div className="admin-customer-avatar" style={{ width: 52, height: 52, fontSize: 22 }}>
                    {(selectedCustomer.name || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 20 }}>{selectedCustomer.name || "Customer"}</h3>
                    <div style={{ fontSize: 13, color: "#64748b" }}>{selectedCustomer.email}</div>
                    <span className={`admin-badge ${segment.cls}`} style={{ marginTop: 4, display: "inline-block" }}>{segment.label}</span>
                  </div>
                </div>
                <button className="admin-modal-close-btn" onClick={() => setSelectedCustomer(null)}>✕</button>
              </div>

              <div className="admin-modal-body">
                {/* Profile Info */}
                <div className="modal-section">
                  <div className="modal-section-title">📋 Profile</div>
                  <div className="modal-info-grid">
                    <div className="modal-info-item">
                      <span className="modal-info-label">Phone</span>
                      <span className="modal-info-value">{selectedCustomer.phone || "—"}</span>
                    </div>
                    <div className="modal-info-item">
                      <span className="modal-info-label">Total Spent</span>
                      <span className="modal-info-value" style={{ color: "#16a34a", fontWeight: 700 }}>₹{totalSpent.toLocaleString("en-IN")}</span>
                    </div>
                    {(selectedCustomer.addressLine || selectedCustomer.city) && (
                      <div className="modal-info-item" style={{ gridColumn: "span 2" }}>
                        <span className="modal-info-label">Address</span>
                        <span className="modal-info-value">
                          {[selectedCustomer.addressLine, selectedCustomer.city, selectedCustomer.state, selectedCustomer.pincode].filter(Boolean).join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Order History */}
                <div className="modal-section">
                  <div className="modal-section-title">📦 Order History ({userOrders.length})</div>
                  {userOrders.length === 0 ? (
                    <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>No orders yet.</p>
                  ) : (
                    <div style={{ maxHeight: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
                      {userOrders.slice().sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(order => (
                        <div key={order.id} className="modal-order-item" style={{ background: "#f8fafc", borderRadius: 10, padding: "10px 14px" }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{order.orderId || order.id.slice(0, 8)}</div>
                            <div style={{ fontSize: 12, color: "#64748b" }}>{order.product || "Multiple items"} • {formatDate(order.createdAt)}</div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontWeight: 700, color: "#16a34a" }}>₹{Number(order.total || 0).toLocaleString("en-IN")}</div>
                            <span className={`admin-badge ${STATUS_BADGE[order.status] || "badge-pending"}`} style={{ fontSize: 11 }}>{order.status || "Pending"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wishlist */}
                <div className="modal-section">
                  <div className="modal-section-title">❤️ Wishlist ({wishlist.length} items)</div>
                  {wishlist.length === 0 ? (
                    <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>No wishlist items.</p>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {wishlist.map((item, i) => (
                        <div key={i} style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{resolveProductName(item)}</span>
                          {item.price && <span style={{ color: "#16a34a", fontWeight: 700, fontSize: 12 }}>₹{item.price}/kg</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="admin-btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedCustomer(null)}>
                    Close
                  </button>
                  <button className="admin-btn-delete" style={{ flex: 1 }} onClick={() => deleteCustomer(selectedCustomer.id)}>
                    Delete Customer
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

const STATUS_BADGE = {
  Pending: "badge-pending",
  Processing: "badge-confirmed",
  Shipped: "badge-confirmed",
  Delivered: "badge-delivered",
  Cancelled: "badge-out",
};
