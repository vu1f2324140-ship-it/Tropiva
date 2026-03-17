import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import ProductCard from "../../components/product/ProductCard";
import { useAuth } from "../../contexts/AuthContext";

// ✅ Fruit-relevant images — export packaging, grape orchard, mango basket
const HERO_IMG = "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=900&h=650&fit=crop"; 
const GRAPES_IMG = "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=600&h=400&fit=crop"; 
const MANGO_IMG = "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600&h=400&fit=crop"; 
const POMEGRANATE_IMG = "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&h=400&fit=crop"; 
const BANANA_IMG = "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&h=400&fit=crop"; 

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const { userData } = useAuth();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const list = snapshot.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.status !== "Hidden" && p.isAvailable !== false)
          .slice(0, 4);
        if (list.length > 0) setFeaturedProducts(list);
      } catch {
        // Use static fallback cards
        setFeaturedProducts([]);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="home-container">

      {/* ── HERO ── */}
      <section className="hero-v2">
        <div className="hero-v2-left">
          <div className="hero-tag">🌿 {userData ? `Welcome back, ${userData.name}` : "Umesh Import Export"}</div>
          <h1>Fresh Grapes &amp; Mangoes<br /><span className="hero-accent">Exported from India</span></h1>
          <p>Premium quality fruits supplied locally and internationally with reliable export standards, cold-chain logistics, and direct farm sourcing.</p>
          <div className="hero-v2-buttons">
            <Link to="/order"><button className="btn btn-primary btn-lg">Order Now →</button></Link>
            <Link to="/products"><button className="btn btn-outline-dark btn-lg">View Products</button></Link>
            <Link to="/export-inquiry"><button className="btn btn-outline-green btn-lg">Export Inquiry</button></Link>
          </div>
          <div className="hero-trust-row">
            <span>✅ APEDA Registered</span>
            <span>✅ Export Quality</span>
            <span>✅ Cold Chain Certified</span>
          </div>
        </div>
        <div className="hero-v2-right">
          <div className="hero-img-wrapper">
            <img src={HERO_IMG} alt="Fresh Fruits Export" />
            <div className="hero-badge-float">
              <span>🏆</span>
              <p>Premium<br />Quality</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SEASONAL FRUITS ── */}
      <section className="seasonal-section">
        <div className="page-container">
          <div className="section-header">
            <span className="section-tag">Season 2026</span>
            <h2>Seasonal Availability</h2>
          </div>
          <div className="seasonal-grid">
            <div className="seasonal-card seasonal-available">
              <div className="seasonal-img">
                <img src={GRAPES_IMG} alt="Grapes" />
                <span className="seasonal-badge-avail">✅ Available Now</span>
              </div>
              <div className="seasonal-info">
                <h3>🍇 Premium Export Grapes</h3>
                <p>Freshly harvested from Nashik's finest vineyards. Export quality, seedless varieties available.</p>
                <div className="seasonal-details">
                  <span>Starting ₹120/kg</span>
                  <span>Export Grade AAA</span>
                </div>
                <Link to="/products"><button className="btn btn-primary">Order Grapes</button></Link>
              </div>
            </div>

            <div className="seasonal-card seasonal-coming">
              <div className="seasonal-img">
                <img src={MANGO_IMG} alt="Mangoes" />
                <span className="seasonal-badge-soon">🔔 Coming Soon</span>
              </div>
              <div className="seasonal-info">
                <h3>🥭 Alphonso &amp; Kesar Mangoes</h3>
                <p>The King of Fruits — India's most prized export mangoes from Ratnagiri &amp; Kutch.</p>
                <div className="seasonal-details">
                  <span>Season: Apr – Jun</span>
                  <span>Pre-book available</span>
                </div>
                <Link to="/export-inquiry"><button className="btn btn-secondary">Pre-Book Now</button></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS (from DB or static) ── */}
      <section className="featured-section">
        <div className="page-container">
          <div className="section-header">
            <span className="section-tag">Our Products</span>
            <h2>Featured Fruits</h2>
            <p>Directly sourced from certified Indian farms.</p>
          </div>
          {featuredProducts.length > 0 ? (
            <div className="product-grid">
              {featuredProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="product-grid">
              {[
                { id: 1, name: "Premium Seedless Grapes", price: 120, quality: "Export Grade AAA", status: "Active", image: GRAPES_IMG },
                { id: 2, name: "Alphonso Mango", price: 250, quality: "GI Certified", isAvailable: false, status: "Active", image: MANGO_IMG },
                { id: 3, name: "Export Papaya", price: 90, quality: "Export Grade A", status: "Active", image: "https://images.unsplash.com/photo-1617112848923-cc2234394a8a?w=600&h=400&fit=crop" },
                { id: 4, name: "Cavendish Banana", price: 60, quality: "Premium Quality", status: "Active", image: BANANA_IMG },
              ].map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
          <div className="view-all-row">
            <Link to="/products"><button className="btn btn-outline-dark">View All Products →</button></Link>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ── */}
      <section className="why-section">
        <div className="page-container">
          <div className="section-header">
            <span className="section-tag">Why Tropiva</span>
            <h2>Why Choose Us?</h2>
          </div>
          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon">🌱</div>
              <h3>Farm-Direct Sourcing</h3>
              <p>We partner directly with 500+ certified farmers eliminating middlemen and ensuring freshness.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">🏆</div>
              <h3>Premium Quality Fruits</h3>
              <p>Only Grade A and above fruits make it through our strict quality screening process.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">📦</div>
              <h3>Export Packaging Standards</h3>
              <p>International export-grade packaging with cushioning, ventilation and moisture control.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">🌍</div>
              <h3>Trusted Export Business</h3>
              <p>APEDA registered with over a decade of successful exports to 15+ countries worldwide.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── DELIVERY OPTIONS ── */}
      <section className="delivery-section">
        <div className="page-container">
          <div className="section-header">
            <span className="section-tag">Delivery</span>
            <h2>Flexible Delivery Options</h2>
          </div>
          <div className="delivery-v2-grid">
            <div className="delivery-v2-card">
              <span className="delivery-v2-icon">🏪</span>
              <h3>Self Pickup</h3>
              <p>Collect directly from our cold storage in Nashik. Available 7 days a week.</p>
              <span className="delivery-detail">📍 Nashik, Maharashtra</span>
            </div>
            <div className="delivery-v2-card featured-delivery">
              <span className="delivery-v2-icon">🚚</span>
              <h3>Home Delivery</h3>
              <p>Fresh fruits delivered to your door. Same-day delivery available in Nashik city.</p>
              <span className="delivery-detail">📦 Free above ₹500</span>
            </div>
            <div className="delivery-v2-card">
              <span className="delivery-v2-icon">✈️</span>
              <h3>International Export</h3>
              <p>Full export support with documentation, customs, and freight coordination worldwide.</p>
              <span className="delivery-detail">🌍 15+ Countries</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA STRIP ── */}
      <section className="cta-strip">
        <div className="cta-strip-content">
          <h2>Ready to Order Fresh Fruits?</h2>
          <p>Place your order today or send us an export inquiry for bulk requirements.</p>
          <div className="cta-strip-buttons">
            <Link to="/order"><button className="btn btn-primary btn-lg">Order Now</button></Link>
            <Link to="/export-inquiry"><button className="btn btn-outline-white btn-lg">Export Inquiry</button></Link>
          </div>
        </div>
      </section>

    </div>
  );
}
