import { useEffect, useState } from "react";
import { collection, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../services/firebase";
import "./admin.css";

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState("All");
  const [replyModal, setReplyModal] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "inquiries"));
      const list = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setInquiries(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInquiries(); }, []);

  const markResponded = async (id) => {
    await updateDoc(doc(db, "inquiries", id), { status: "Responded" });
    setInquiries(prev => prev.map(i => i.id === id ? { ...i, status: "Responded" } : i));
    if (selected?.id === id) setSelected(prev => ({ ...prev, status: "Responded" }));
  };

  const sendReply = async () => {
    if (!replyText.trim() || !replyModal) return;
    setSendingReply(true);
    try {
      await updateDoc(doc(db, "inquiries", replyModal.id), {
        status: "Responded",
        reply: replyText.trim(),
        repliedAt: new Date(),
      });
      setInquiries(prev => prev.map(i =>
        i.id === replyModal.id ? { ...i, status: "Responded", reply: replyText.trim() } : i
      ));
      if (selected?.id === replyModal.id) setSelected(prev => ({ ...prev, status: "Responded", reply: replyText.trim() }));
      setReplyModal(null);
      setReplyText("");
    } catch (err) {
      console.error(err);
      alert("Failed to send reply. Please try again.");
    } finally {
      setSendingReply(false);
    }
  };

  const deleteInquiry = async (id) => {
    if (!window.confirm("Delete this inquiry?")) return;
    await deleteDoc(doc(db, "inquiries", id));
    setInquiries(prev => prev.filter(i => i.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const formatDate = (ts) => {
    if (!ts) return "—";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const totalNew = inquiries.filter(i => !i.status || i.status === "New").length;
  const totalResponded = inquiries.filter(i => i.status === "Responded").length;

  const filtered = inquiries.filter(i => {
    const matchTab = filterTab === "All" ||
      (filterTab === "New" && (!i.status || i.status === "New")) ||
      (filterTab === "Responded" && i.status === "Responded");
    const matchSearch = !search ||
      [i.companyName, i.email, i.country, i.fruit, i.name]
        .map(v => v?.toLowerCase() || "")
        .some(v => v.includes(search.toLowerCase()));
    return matchTab && matchSearch;
  });

  return (
    <div>
      <div className="admin-page-header">
        <h1>📩 Export Inquiries</h1>
        <p>Manage incoming export inquiries from international and domestic buyers.</p>
      </div>

      {/* Stats Row */}
      <div className="admin-stats-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", marginBottom: 28 }}>
        <div className="admin-stat-card color-blue">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>📩</div>
          <div className="stat-card-label">Total Inquiries</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{inquiries.length}</div>
        </div>
        <div className="admin-stat-card color-orange">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>🆕</div>
          <div className="stat-card-label">New</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{totalNew}</div>
        </div>
        <div className="admin-stat-card color-green">
          <div className="stat-card-icon" style={{ fontSize: 22 }}>✅</div>
          <div className="stat-card-label">Responded</div>
          <div className="stat-card-value" style={{ fontSize: 26 }}>{totalResponded}</div>
        </div>
      </div>

      {/* Search + Filter */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
        <input
          className="admin-search-input"
          placeholder="🔍 Search by name, email, country, fruit..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: 290 }}
        />
        <div className="admin-filter-tabs">
          {["All", "New", "Responded"].map(tab => (
            <button
              key={tab}
              className={`admin-filter-tab${filterTab === tab ? " admin-filter-tab--active" : ""}`}
              onClick={() => setFilterTab(tab)}
            >
              {tab} {tab === "New" && totalNew > 0 ? `(${totalNew})` : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="admin-table-wrap" style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading inquiries...</div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <div className="admin-empty-icon">📩</div>
          <h3>No inquiries found</h3>
          <p>Export inquiries submitted by businesses will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 380px" : "1fr", gap: 24 }}>
          {/* Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Company / Name</th>
                  <th>Country</th>
                  <th>Fruit</th>
                  <th>Quantity</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inq => (
                  <tr
                    key={inq.id}
                    style={{ cursor: "pointer", background: selected?.id === inq.id ? "#f0fdf4" : undefined, fontWeight: (!inq.status || inq.status === "New") ? 600 : 400 }}
                    onClick={() => setSelected(inq)}
                  >
                    <td>
                      <div style={{ fontWeight: 700 }}>{inq.companyName || inq.name || "—"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{inq.email || "—"}</div>
                    </td>
                    <td>🌍 {inq.country || "—"}</td>
                    <td>{inq.fruit || "—"}</td>
                    <td>{inq.quantity || "—"}</td>
                    <td style={{ fontSize: 12, color: "#64748b" }}>{formatDate(inq.createdAt)}</td>
                    <td>
                      <span className={`admin-badge ${inq.status === "Responded" ? "badge-delivered" : "badge-pending"}`}>
                        {inq.status || "New"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="admin-btn-primary"
                          style={{ padding: "5px 12px", fontSize: 12, width: "auto" }}
                          onClick={e => { e.stopPropagation(); setReplyModal(inq); setReplyText(""); }}
                        >
                          ↩ Reply
                        </button>
                        <button
                          className="admin-btn-delete"
                          style={{ padding: "5px 10px", fontSize: 12 }}
                          onClick={e => { e.stopPropagation(); deleteInquiry(inq.id); }}
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Side Detail Panel */}
          {selected && (
            <div className="admin-form-card" style={{ position: "sticky", top: 0, maxHeight: "calc(100vh - 80px)", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ margin: 0, fontSize: 17 }}>Inquiry Details</h2>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#64748b" }}>✕</button>
              </div>

              {[
                { label: "Company", value: selected.companyName || selected.name },
                { label: "Email", value: selected.email },
                { label: "Country", value: selected.country },
                { label: "Fruit Required", value: selected.fruit },
                { label: "Quantity", value: selected.quantity },
                { label: "Date", value: formatDate(selected.createdAt) },
              ].map(row => (
                <div key={row.label} className="admin-modal-detail-row">
                  <span className="admin-modal-label">{row.label}</span>
                  <span className="admin-modal-value">{row.value || "—"}</span>
                </div>
              ))}

              {selected.message && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 6 }}>Message</p>
                  <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.7, background: "#f8fafc", padding: 12, borderRadius: 8, margin: 0 }}>
                    {selected.message}
                  </p>
                </div>
              )}

              {selected.reply && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", textTransform: "uppercase", marginBottom: 6 }}>Your Reply</p>
                  <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.7, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: 12, borderRadius: 8, margin: 0 }}>
                    {selected.reply}
                  </p>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button
                  className="admin-btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => { setReplyModal(selected); setReplyText(""); }}
                >
                  ↩ {selected.reply ? "Update Reply" : "Reply"}
                </button>
                {selected.status !== "Responded" && (
                  <button className="admin-btn-secondary" style={{ flex: 1 }} onClick={() => markResponded(selected.id)}>
                    ✓ Mark Responded
                  </button>
                )}
              </div>
              <button className="admin-btn-delete" style={{ width: "100%", marginTop: 6 }} onClick={() => deleteInquiry(selected.id)}>
                Delete Inquiry
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reply Modal */}
      {replyModal && (
        <div className="admin-modal-overlay" onClick={() => { setReplyModal(null); setReplyText(""); }}>
          <div className="admin-modal" style={{ width: 520 }} onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <h3 style={{ margin: 0 }}>Reply to Inquiry</h3>
                <span style={{ fontSize: 13, color: "#64748b" }}>From: {replyModal.companyName || replyModal.name} — {replyModal.email}</span>
              </div>
              <button className="admin-modal-close-btn" onClick={() => { setReplyModal(null); setReplyText(""); }}>✕</button>
            </div>
            <div className="admin-modal-body">
              {/* Original Message */}
              <div className="modal-section" style={{ background: "#f8fafc", borderRadius: 10, padding: 16 }}>
                <div className="modal-section-title" style={{ marginBottom: 8 }}>📨 Original Inquiry</div>
                <p style={{ margin: 0, fontSize: 13, color: "#334155", lineHeight: 1.7 }}>
                  {replyModal.message || `Interested in: ${replyModal.fruit} — ${replyModal.quantity} from ${replyModal.country}`}
                </p>
              </div>

              {/* Reply Box */}
              <div className="modal-section">
                <div className="modal-section-title">✏️ Your Reply</div>
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="Type your reply message here..."
                  rows={5}
                  style={{
                    width: "100%", padding: "12px 14px", border: "1px solid #e2e8f0", borderRadius: 10,
                    fontSize: 14, fontFamily: "Inter, sans-serif", resize: "vertical",
                    background: "#f8fafc", boxSizing: "border-box", transition: "border-color 0.2s",
                    outline: "none",
                  }}
                  onFocus={e => e.target.style.borderColor = "#22c55e"}
                  onBlur={e => e.target.style.borderColor = "#e2e8f0"}
                />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button className="admin-btn-secondary" style={{ flex: 1 }} onClick={() => { setReplyModal(null); setReplyText(""); }}>
                  Cancel
                </button>
                <button
                  className="admin-btn-primary"
                  style={{ flex: 2 }}
                  onClick={sendReply}
                  disabled={sendingReply || !replyText.trim()}
                >
                  {sendingReply ? "Sending..." : "↩ Send Reply"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
