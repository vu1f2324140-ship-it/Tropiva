import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const RAZORPAY_KEY = "rzp_test_YourKeyHere"; // Replace with actual Razorpay key

function generateInvoice(order) {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("TROPIVA", 14, 16);
  doc.setFontSize(10);
  doc.text("Umesh Import Export | Nashik, Maharashtra", 14, 24);

  // Invoice details
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", 150, 45);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Order ID: ${order.orderId}`, 140, 55);
  doc.text(`Date: ${new Date().toLocaleDateString("en-IN")}`, 140, 62);

  // Customer info
  doc.setFont("helvetica", "bold");
  doc.text("Bill To:", 14, 50);
  doc.setFont("helvetica", "normal");
  doc.text(order.customerName, 14, 57);
  doc.text(order.mobile, 14, 64);
  doc.text(order.address || "", 14, 71);

  // Table
  autoTable(doc, {
    startY: 85,
    head: [["Product", "Quantity", "Unit Price", "Total"]],
    body: [
      [order.product, `${order.quantity} kg`, `₹${order.unitPrice}/kg`, `₹${order.total}`]
    ],
    headStyles: { fillColor: [34, 197, 94], textColor: 255, fontStyle: "bold" },
    styles: { fontSize: 11 },
    theme: "striped"
  });

  const finalY = doc.lastAutoTable.finalY || 120;

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`Grand Total: ₹${order.total}`, 14, finalY + 15);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  doc.text("Payment: Razorpay (Verified)", 14, finalY + 25);
  doc.text("Thank you for choosing Tropiva – Umesh Import Export!", 14, finalY + 35);

  doc.save(`Invoice_${order.orderId}.pdf`);
}

export default function OrderForm() {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    product: "",
    productId: "",
    quantity: 1,
    deliveryType: "",
    address: "",
    unitPrice: 0,
  });

  useEffect(() => {
    // Pre-fill product from URL query param if navigated from ProductCard
    const params = new URLSearchParams(window.location.search);
    const pName = params.get("product");
    const pPrice = params.get("price");
    if (pName) setForm(f => ({ ...f, product: pName, unitPrice: Number(pPrice) || 0 }));

    // Fetch product list for select
    const fetchProds = async () => {
      try {
        const snap = await getDocs(collection(db, "products"));
        const list = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.status !== "Hidden" && p.status !== "Out Of Stock");
        setProducts(list);
      } catch {
        setProducts([]);
      }
    };
    fetchProds();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "product") {
      const sel = products.find(p => p.id === value);
      setForm(f => ({
        ...f,
        product: sel ? sel.name : value,
        productId: value,
        unitPrice: sel ? (sel.price || sel.quantities?.[0]?.price || 0) : 0
      }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const total = Number(form.quantity) * Number(form.unitPrice);

  const saveOrderToFirebase = async (paymentId) => {
    const orderId = `TRP-${Date.now()}`;
    const orderData = {
      orderId,
      userId: currentUser?.uid || "",
      userEmail: currentUser?.email || "",
      customerName: form.customerName,
      mobile: form.mobile,
      product: form.product,
      productId: form.productId,
      quantity: Number(form.quantity),
      unitPrice: Number(form.unitPrice),
      total,
      deliveryType: form.deliveryType,
      address: form.address,
      paymentId,
      paymentStatus: "Completed",
      status: "Pending",
      createdAt: serverTimestamp(),
    };
    await addDoc(collection(db, "orders"), orderData);
    return { ...orderData, orderId };
  };

  const openRazorpay = () => {
    if (!form.customerName || !form.mobile || !form.product || !form.deliveryType) {
      alert("Please fill all required fields before proceeding to payment.");
      return;
    }
    if (form.deliveryType === "home" && !form.address) {
      alert("Please enter a delivery address.");
      return;
    }

    setSubmitting(true);

    const options = {
      key: RAZORPAY_KEY,
      amount: total * 100,
      currency: "INR",
      name: "Tropiva – Umesh Import Export",
      description: `Order: ${form.product} – ${form.quantity}kg`,
      image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=100&h=100&fit=crop",
      handler: async function (response) {
        try {
          const order = await saveOrderToFirebase(response.razorpay_payment_id);
          setSuccess(true);
          setSubmitting(false);
          generateInvoice(order);
        } catch (err) {
          console.error("Order save failed:", err);
          alert("Payment received but order save failed. Please contact support.");
          setSubmitting(false);
        }
      },
      prefill: {
        name: form.customerName,
        contact: form.mobile,
      },
      theme: { color: "#22c55e" },
      modal: {
        ondismiss: () => setSubmitting(false),
      },
    };

    if (typeof window.Razorpay === "undefined") {
      // Load Razorpay script dynamically
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        const rzp = new window.Razorpay(options);
        rzp.open();
      };
      script.onerror = () => {
        alert("Could not load Razorpay. Check your internet connection.");
        setSubmitting(false);
      };
      document.body.appendChild(script);
    } else {
      const rzp = new window.Razorpay(options);
      rzp.open();
    }
  };

  if (success) {
    return (
      <div className="page-container">
        <div className="success-card">
          <div className="success-icon">✅</div>
          <h2>Order Placed Successfully!</h2>
          <p>Your invoice has been downloaded automatically.</p>
          <p>We will contact you on <strong>{form.mobile}</strong> to confirm delivery.</p>
          <button className="btn btn-primary" onClick={() => { setSuccess(false); setForm({ customerName: "", mobile: "", product: "", productId: "", quantity: 1, deliveryType: "", address: "", unitPrice: 0 }); }}>
            Place Another Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-hero-small">
        <h2>Place an Order</h2>
        <p>Fill in your details to order fresh fruits from Tropiva.</p>
      </div>

      <div className="form-container">
        <form className="standard-form" onSubmit={e => e.preventDefault()}>
          <div className="form-row">
            <div className="form-group">
              <label>Customer Name *</label>
              <input name="customerName" type="text" placeholder="Enter your full name" value={form.customerName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Mobile Number *</label>
              <input name="mobile" type="tel" placeholder="Enter mobile number" value={form.mobile} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Product Selection *</label>
              <select name="product" value={form.productId} onChange={handleChange} required>
                <option value="">Select a product</option>
                {products.length > 0 ? products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — ₹{p.price || p.quantities?.[0]?.price || "N/A"}/kg</option>
                )) : (
                  <>
                    <option value="grapes">Premium Export Grapes — ₹120/kg</option>
                    <option value="grapes-box">Thompson Seedless Grapes — ₹140/kg</option>
                  </>
                )}
              </select>
            </div>
            <div className="form-group">
              <label>Quantity (kg) *</label>
              <input name="quantity" type="number" min="1" placeholder="e.g., 5" value={form.quantity} onChange={handleChange} required />
            </div>
          </div>

          {form.unitPrice > 0 && (
            <div className="order-summary-bar">
              <span>🧾 Order Total: <strong>₹{total}</strong> ({form.quantity} kg × ₹{form.unitPrice}/kg)</span>
            </div>
          )}

          <div className="form-group">
            <label>Delivery Type *</label>
            <select name="deliveryType" value={form.deliveryType} onChange={handleChange} required>
              <option value="">Select delivery method</option>
              <option value="home">🚚 Home Delivery</option>
              <option value="pickup">🏪 Self Pickup (Nashik)</option>
            </select>
          </div>

          {form.deliveryType === "home" && (
            <div className="form-group">
              <label>Delivery Address *</label>
              <textarea name="address" rows="3" placeholder="Enter full delivery address" value={form.address} onChange={handleChange} required></textarea>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={openRazorpay}
              disabled={submitting}
              style={{ minWidth: 220 }}
            >
              {submitting ? "Processing..." : `💳 Proceed to Payment — ₹${total}`}
            </button>
          </div>

          <p className="form-note">🔒 Payments are securely processed via Razorpay. Invoice will be auto-downloaded after payment.</p>
        </form>
      </div>
    </div>
  );
}
