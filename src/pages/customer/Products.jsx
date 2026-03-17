import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import ProductCard from "../../components/product/ProductCard";

// ✅ Category-specific fruit images  
const GRAPES_IMG = "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=600&h=400&fit=crop";
const MANGO_IMG = "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600&h=400&fit=crop";
const POMEGRANATE_IMG = "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&h=400&fit=crop"; 
const BANANA_IMG = "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&h=400&fit=crop";

const STATIC_PRODUCTS = [
  { id: "s1", name: "Thompson Seedless Grapes", price: 120, quality: "Export Grade AAA", status: "Active", isAvailable: true, image: GRAPES_IMG, category: "Grapes" },
  { id: "s2", name: "Flame Seedless Grapes", price: 140, quality: "Export Grade AA", status: "Active", isAvailable: true, image: GRAPES_IMG, category: "Grapes" },
  { id: "s3", name: "Alphonso Mango", price: 250, quality: "GI Certified", status: "Active", isAvailable: false, image: MANGO_IMG, category: "Mango" },
  { id: "s4", name: "Kesar Mango", price: 180, quality: "Premium Quality", status: "Active", isAvailable: false, image: MANGO_IMG, category: "Mango" },
  { id: "s5", name: "Papaya", price: 90, quality: "Export Grade A", status: "Active", isAvailable: true, image: "https://images.unsplash.com/photo-1617112848923-cc2234394a8a?w=600&h=400&fit=crop", category: "Papaya" },
  { id: "s6", name: "Cavendish Banana", price: 60, quality: "Premium Quality", status: "Active", isAvailable: true, image: BANANA_IMG, category: "Banana" },
];

const FILTERS = ["All", "Grapes", "Mango", "Papaya", "Banana", "Watermelon"];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const list = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(p => p.status !== "Hidden");

        if (list.length > 0) {
          setProducts(list);
        } else {
          setProducts(STATIC_PRODUCTS);
        }
      } catch (err) {
        console.warn("Firebase fetch failed, using fallback products:", err);
        setProducts(STATIC_PRODUCTS);
        setError(null); // Suppress error when fallback is loaded
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filtered = filter === "All"
    ? products
    : products.filter(p =>
        p.category?.toLowerCase() === filter.toLowerCase() ||
        p.name?.toLowerCase().includes(filter.toLowerCase())
      );

  return (
    <div className="products-page-v2">
      {/* Page Hero */}
      <section className="products-hero">
        <div className="page-container">
          <span className="section-tag">Farm to World</span>
          <h2>Our Premium Export Fruits</h2>
          <p>Sourced directly from certified farms across Maharashtra. Export quality, graded, and packed for freshness.</p>
        </div>
      </section>

      <div className="page-container">
        {/* Filter Tabs */}
        <div className="filter-tabs">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* States */}
        {loading && (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading fresh produce...</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-state">
            <p>⚠️ {error}</p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>Try Again</button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="empty-state">
            <p>No products found for the selected filter.</p>
            <button className="btn btn-secondary" onClick={() => setFilter("All")}>Show All</button>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="product-grid">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
