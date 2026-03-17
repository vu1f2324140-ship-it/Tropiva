import { useState, useEffect } from "react";
import {
  collection, addDoc, getDocs, deleteDoc, doc, updateDoc
} from "firebase/firestore";
import { db } from "../../services/firebase";
import "./admin.css";

const UNSPLASH_KEY = "kMI1whHrVcfFh3gILX6LErocAiHuN7vY6ZzgrgmzvvE";
const CATEGORIES = ["Grapes", "Mango", "Banana", "Pomegranate", "Citrus", "Berries", "Other"];
const STOCK_OPTIONS = [
  { value: "Active",       label: "In Stock" },
  { value: "Limited",      label: "Limited Stock" },
  { value: "Low Stock",    label: "Low Stock" },
  { value: "Out Of Stock", label: "Out of Stock" },
  { value: "Hidden",       label: "Hidden" },
];
const FALLBACK_IMG = "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&q=80";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch]     = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [fruitName, setFruitName]     = useState("");
  const [imageUrl, setImageUrl]       = useState("");
  const [status, setStatus]           = useState("Active");
  const [stock, setStock]             = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [category, setCategory]       = useState("Grapes");
  const [quantities, setQuantities]   = useState([{ label: "", price: "" }]);
  const [editingId, setEditingId]     = useState(null);
  const [saving, setSaving]           = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "products"));
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchProducts(); }, []);

  const fetchUnsplashImage = async (fruit) => {
    try {
      const res = await fetch(`https://api.unsplash.com/search/photos?query=${fruit}%20fruit&per_page=1&client_id=${UNSPLASH_KEY}`);
      const data = await res.json();
      return data.results?.[0]?.urls?.regular || FALLBACK_IMG;
    } catch { return FALLBACK_IMG; }
  };

  const addMore = () => setQuantities([...quantities, { label: "", price: "" }]);
  const removeQty = (i) => setQuantities(quantities.filter((_, idx) => idx !== i));
  const handleChange = (i, field, val) => {
    const u = [...quantities]; u[i][field] = val; setQuantities(u);
  };

  const resetForm = () => {
    setFruitName(""); setImageUrl(""); setStock(""); setIsAvailable(true);
    setCategory("Grapes"); setStatus("Active");
    setQuantities([{ label: "", price: "" }]); setEditingId(null);
    setShowModal(false);
  };

  const saveProduct = async () => {
    if (!fruitName.trim()) { alert("Enter fruit name"); return; }
    setSaving(true);
    try {
      let finalImage = imageUrl;
      if (!imageUrl) finalImage = await fetchUnsplashImage(fruitName);
      const data = {
        name: fruitName, image: finalImage, quantities, status,
        stock: stock ? Number(stock) : null, isAvailable, category,
      };
      if (editingId) await updateDoc(doc(db, "products", editingId), data);
      else await addDoc(collection(db, "products"), data);
      resetForm(); fetchProducts();
    } catch (err) { alert("Error: " + err.message); }
    finally { setSaving(false); }
  };

  const startEdit = (p) => {
    setEditingId(p.id); setFruitName(p.name || ""); setImageUrl(p.image || "");
    setQuantities(p.quantities?.length ? p.quantities : [{ label: "", price: "" }]);
    setStatus(p.status || "Active"); setStock(p.stock || "");
    setIsAvailable(p.isAvailable !== false); setCategory(p.category || "Grapes");
    setShowModal(true);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await deleteDoc(doc(db, "products", id)); fetchProducts();
  };

  // Filters
  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "All" || p.category === catFilter ||
      (catFilter === "Seasonal" && p.isAvailable) ||
      (catFilter === "Out of Season" && !p.isAvailable);
    return matchSearch && matchCat;
  });

  // Stats
  const totalInStock = products.filter(p => p.status === "Active" || p.status === "Limited").length;
  const totalLowStock = products.filter(p => p.status === "Low Stock" || p.status === "Out Of Stock").length;
  const totalSeasonal = products.filter(p => p.isAvailable).length;

  const getMinPrice = (p) => {
    if (!p.quantities?.length) return null;
    const prices = p.quantities.map(q => Number(q.price)).filter(n => n > 0);
    return prices.length ? Math.min(...prices) : null;
  };

  return (
    <div>
      {/* ── Page Header ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 28 }}>🍎</span> Products
          </h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: "6px 0 0", fontWeight: 500 }}>Manage your fruit export catalog</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          style={{
            background: "linear-gradient(135deg, #16a34a, #22c55e)",
            color: "white", border: "none", padding: "12px 24px",
            borderRadius: 12, fontSize: 14, fontWeight: 700,
            cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
            boxShadow: "0 4px 14px rgba(34,197,94,0.35)",
            transition: "all 0.2s ease", whiteSpace: "nowrap",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(34,197,94,0.45)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(34,197,94,0.35)"; }}
        >
          <span style={{ fontSize: 18 }}>+</span> Add Product
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Products", value: products.length, icon: "📦", gradient: "linear-gradient(135deg, #eff6ff, #dbeafe)", border: "#bfdbfe", color: "#1e40af" },
          { label: "In Stock",       value: totalInStock,     icon: "✅", gradient: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "#bbf7d0", color: "#166534" },
          { label: "Low Stock",      value: totalLowStock,    icon: "⚠️", gradient: "linear-gradient(135deg, #fffbeb, #fef3c7)", border: "#fde68a", color: "#92400e" },
          { label: "Seasonal",       value: totalSeasonal,    icon: "🌿", gradient: "linear-gradient(135deg, #fdf4ff, #fae8ff)", border: "#e9d5ff", color: "#7c3aed" },
        ].map(s => (
          <div key={s.label} style={{
            background: s.gradient, border: `1px solid ${s.border}`,
            borderRadius: 16, padding: "20px 22px",
            display: "flex", alignItems: "center", gap: 16,
          }}>
            <span style={{ fontSize: 32 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color, marginTop: 2 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search + Category Filter ── */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 24, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 220, maxWidth: 340 }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "#94a3b8", pointerEvents: "none" }}>🔍</span>
          <input
            placeholder="Search products by name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: "100%", padding: "11px 14px 11px 42px", border: "1.5px solid #e2e8f0",
              borderRadius: 12, fontSize: 14, fontFamily: "Inter, sans-serif",
              background: "white", outline: "none", transition: "border-color 0.2s",
              boxSizing: "border-box", color: "#0f172a",
            }}
            onFocus={e => e.target.style.borderColor = "#22c55e"}
            onBlur={e => e.target.style.borderColor = "#e2e8f0"}
          />
        </div>
        <div className="admin-filter-tabs">
          {["All", "Seasonal", "Out of Season", ...CATEGORIES.slice(0, 4)].map(tab => (
            <button
              key={tab}
              className={`admin-filter-tab${catFilter === tab ? " admin-filter-tab--active" : ""}`}
              onClick={() => setCatFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── Product Grid ── */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ background: "white", borderRadius: 18, overflow: "hidden", border: "1px solid #e2e8f0" }}>
              <div style={{ height: 180, background: "#f1f5f9", animation: "pulse 1.5s ease-in-out infinite" }} />
              <div style={{ padding: 18 }}>
                <div style={{ height: 16, background: "#e2e8f0", borderRadius: 8, marginBottom: 10, width: "70%" }} />
                <div style={{ height: 12, background: "#f1f5f9", borderRadius: 8, width: "50%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🍎</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "#475569", margin: "0 0 8px" }}>No products found</h3>
          <p style={{ fontSize: 14 }}>Click "+ Add Product" to add your first fruit to the catalog.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 20 }}>
          {filtered.map(product => {
            const minPrice = getMinPrice(product);
            const statusDot = product.status === "Active" ? "🟢" :
              product.status === "Limited" ? "🟡" :
              product.status === "Low Stock" ? "🟠" :
              product.status === "Out Of Stock" ? "🔴" : "⚫";
            return (
              <div
                key={product.id}
                style={{
                  background: "white", borderRadius: 18, overflow: "hidden",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease",
                  cursor: "default", display: "flex", flexDirection: "column",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 28px rgba(0,0,0,0.1)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
              >
                {/* Image */}
                <div style={{ position: "relative", height: 190, overflow: "hidden", background: "#f8fafc" }}>
                  <img
                    src={product.image || FALLBACK_IMG}
                    alt={product.name}
                    loading="lazy"
                    onError={e => { e.target.src = FALLBACK_IMG; }}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.5s ease" }}
                    onMouseEnter={e => e.target.style.transform = "scale(1.05)"}
                    onMouseLeave={e => e.target.style.transform = "scale(1)"}
                  />
                  {/* Status badge */}
                  <div style={{
                    position: "absolute", top: 12, left: 12,
                    background: product.status === "Active" ? "#dcfce7" :
                      product.status === "Low Stock" || product.status === "Out Of Stock" ? "#fee2e2" : "#fef3c7",
                    color: product.status === "Active" ? "#166534" :
                      product.status === "Low Stock" || product.status === "Out Of Stock" ? "#991b1b" : "#92400e",
                    fontSize: 11, fontWeight: 700, padding: "5px 12px",
                    borderRadius: 20, backdropFilter: "blur(4px)",
                  }}>
                    {statusDot} {product.status || "Active"}
                  </div>
                  {/* Seasonal badge */}
                  {product.isAvailable && (
                    <div style={{
                      position: "absolute", top: 12, right: 12,
                      background: "rgba(124,58,237,0.9)", color: "white",
                      fontSize: 10, fontWeight: 700, padding: "4px 10px",
                      borderRadius: 20, letterSpacing: "0.3px",
                    }}>
                      🌿 Seasonal
                    </div>
                  )}
                </div>

                {/* Body */}
                <div style={{ padding: "16px 18px 14px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  {/* Name + Price */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: 0, lineHeight: 1.3 }}>{product.name}</h3>
                      {product.category && (
                        <span style={{
                          display: "inline-block", marginTop: 4,
                          fontSize: 10, fontWeight: 700, color: "#16a34a",
                          background: "#f0fdf4", border: "1px solid #bbf7d0",
                          padding: "2px 8px", borderRadius: 20,
                          textTransform: "uppercase", letterSpacing: "0.5px",
                        }}>{product.category}</span>
                      )}
                    </div>
                    {minPrice != null && (
                      <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 10 }}>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#16a34a" }}>₹{minPrice}</div>
                        <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 500 }}>per kg</div>
                      </div>
                    )}
                  </div>

                  {/* Variant chips */}
                  {product.quantities?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {product.quantities.slice(0, 3).map((q, i) => (
                        <span key={i} style={{
                          fontSize: 11, fontWeight: 600, padding: "3px 10px",
                          background: "#f1f5f9", borderRadius: 20, color: "#475569",
                          border: "1px solid #e2e8f0",
                        }}>{q.label} · ₹{q.price}</span>
                      ))}
                      {product.quantities.length > 3 && (
                        <span style={{ fontSize: 11, color: "#94a3b8", padding: "3px 6px" }}>+{product.quantities.length - 3}</span>
                      )}
                    </div>
                  )}

                  {/* Stock */}
                  {product.stock != null && (
                    <div style={{ fontSize: 12, color: "#64748b", fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                      <span>📦</span> {product.stock} units
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 8, borderTop: "1px solid #f1f5f9" }}>
                    <button
                      onClick={() => startEdit(product)}
                      style={{
                        flex: 1, padding: "9px 0", border: "1.5px solid #e2e8f0",
                        borderRadius: 10, background: "white", fontSize: 13,
                        fontWeight: 600, color: "#334155", cursor: "pointer",
                        fontFamily: "Inter, sans-serif", transition: "all 0.15s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = "#22c55e"; e.currentTarget.style.color = "#166534"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#334155"; }}
                    >✏️ Edit</button>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      style={{
                        flex: 1, padding: "9px 0", border: "1.5px solid #fee2e2",
                        borderRadius: 10, background: "#fef2f2", fontSize: 13,
                        fontWeight: 600, color: "#dc2626", cursor: "pointer",
                        fontFamily: "Inter, sans-serif", transition: "all 0.15s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "#fee2e2"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "#fef2f2"; }}
                    >🗑 Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── ADD / EDIT MODAL ── */}
      {showModal && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)",
            backdropFilter: "blur(4px)", display: "flex", alignItems: "center",
            justifyContent: "center", zIndex: 1000, padding: 20,
          }}
          onClick={resetForm}
        >
          <div
            style={{
              background: "white", borderRadius: 20, width: 520,
              maxWidth: "100%", maxHeight: "90vh", overflowY: "auto",
              boxShadow: "0 25px 50px rgba(0,0,0,0.2)", padding: "28px 30px",
              animation: "modalSlideIn 0.25s ease",
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid #f1f5f9" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
                  {editingId ? "✏️ Edit Product" : "➕ Add New Product"}
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>Fill in the product details below</p>
              </div>
              <button onClick={resetForm} style={{
                background: "#f1f5f9", border: "none", width: 36, height: 36,
                borderRadius: 10, fontSize: 16, cursor: "pointer", color: "#64748b",
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.background = "#e2e8f0"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#f1f5f9"; }}
              >✕</button>
            </div>

            {/* Form Fields */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {/* Product Name */}
              <div>
                <label style={labelStyle}>Product Name</label>
                <input style={inputStyle} placeholder="e.g., Premium Alphonso Mango"
                  value={fruitName} onChange={e => setFruitName(e.target.value)} />
              </div>

              {/* Image URL */}
              <div>
                <label style={labelStyle}>Image URL <span style={{ fontWeight: 400, color: "#94a3b8" }}>(auto-fetches if empty)</span></label>
                <input style={inputStyle} placeholder="https://..." value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
                {imageUrl && (
                  <img src={imageUrl} alt="preview" onError={e => e.target.style.display = "none"}
                    style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 10, marginTop: 8, border: "1px solid #e2e8f0" }} />
                )}
              </div>

              {/* Category + Status */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Category</label>
                  <select style={inputStyle} value={category} onChange={e => setCategory(e.target.value)}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Stock Status</label>
                  <select style={inputStyle} value={status} onChange={e => setStatus(e.target.value)}>
                    {STOCK_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Stock + Seasonal */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Stock Quantity</label>
                  <input style={inputStyle} type="number" placeholder="e.g., 500"
                    value={stock} onChange={e => setStock(e.target.value)} />
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 2 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                    <input type="checkbox" checked={isAvailable} onChange={e => setIsAvailable(e.target.checked)}
                      style={{ width: 18, height: 18, cursor: "pointer", accentColor: "#22c55e" }} />
                    🌿 Mark as Seasonal
                  </label>
                </div>
              </div>

              {/* Quantity Variants */}
              <div>
                <label style={labelStyle}>Quantity Variants & Pricing</label>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {quantities.map((q, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input style={{ ...inputStyle, flex: 1, marginBottom: 0 }} placeholder="Label (e.g. 500g)"
                        value={q.label} onChange={e => handleChange(i, "label", e.target.value)} />
                      <input style={{ ...inputStyle, flex: 1, marginBottom: 0 }} placeholder="Price (₹)"
                        value={q.price} onChange={e => handleChange(i, "price", e.target.value)} />
                      {quantities.length > 1 && (
                        <button onClick={() => removeQty(i)} style={{
                          background: "#fee2e2", border: "none", borderRadius: 8,
                          width: 36, height: 36, cursor: "pointer", color: "#dc2626",
                          fontSize: 16, fontWeight: 700, flexShrink: 0,
                        }}>✕</button>
                      )}
                    </div>
                  ))}
                  <button onClick={addMore} style={{
                    background: "none", border: "1.5px dashed #cbd5e1", borderRadius: 10,
                    padding: "8px 14px", fontSize: 13, fontWeight: 600, color: "#64748b",
                    cursor: "pointer", fontFamily: "Inter, sans-serif", width: "fit-content",
                  }}>+ Add Variant</button>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10, paddingTop: 8, borderTop: "1px solid #f1f5f9" }}>
                <button onClick={resetForm} style={{
                  flex: 1, padding: "12px 0", border: "1.5px solid #e2e8f0",
                  borderRadius: 12, background: "white", fontSize: 14,
                  fontWeight: 600, color: "#475569", cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                }}>Cancel</button>
                <button onClick={saveProduct} disabled={saving} style={{
                  flex: 2, padding: "12px 0", border: "none", borderRadius: 12,
                  background: "linear-gradient(135deg, #16a34a, #22c55e)",
                  fontSize: 14, fontWeight: 700, color: "white", cursor: "pointer",
                  fontFamily: "Inter, sans-serif", opacity: saving ? 0.6 : 1,
                  boxShadow: "0 4px 14px rgba(34,197,94,0.3)",
                }}>{saving ? "Saving..." : (editingId ? "Update Product" : "Add Product")}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Keyframe for modal */}
      <style>{`
        @keyframes modalSlideIn {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: 13, fontWeight: 700,
  color: "#334155", marginBottom: 6,
};

const inputStyle = {
  width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0",
  borderRadius: 10, fontSize: 14, fontFamily: "Inter, sans-serif",
  background: "#f8fafc", outline: "none", boxSizing: "border-box",
  color: "#0f172a", transition: "border-color 0.2s",
};
