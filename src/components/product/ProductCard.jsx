import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../services/firebase";

const WHATSAPP_PHONE = "919876543210"; // Replace with business WhatsApp number
const FRUIT_PLACEHOLDER = "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop";

function getStockBadge(stock, status) {
  if (status === "Out Of Stock" || status === "Out of Stock" || stock === 0) {
    return { label: "Out of Stock", cls: "badge-out" };
  }
  if (!isAvailableNum(stock)) {
    // If no stock number, rely on status
    const inStock = status !== "Out Of Stock" && status !== "Out of Stock" && status !== "Hidden";
    return inStock
      ? { label: "In Stock", cls: "badge-in" }
      : { label: "Out of Stock", cls: "badge-out" };
  }
  if (stock === 0) return { label: "Out of Stock", cls: "badge-out" };
  if (stock <= 10) return { label: "Low Stock", cls: "badge-low" };
  if (stock <= 20) return { label: "Limited Stock", cls: "badge-limited" };
  return { label: "In Stock", cls: "badge-in" };
}

function isAvailableNum(val) {
  return typeof val === "number" && !isNaN(val);
}

export default function ProductCard({ product }) {
  const { currentUser, wishlist } = useAuth();

  const name = product.name || "Unknown Product";
  const image = product.image && product.image.startsWith("http")
    ? product.image
    : FRUIT_PLACEHOLDER;
  const price = product.price || product.quantities?.[0]?.price || "N/A";
  const quality = product.quality || product.grade || "Premium Quality";
  const stock = product.stock;
  const isAvailable = product.isAvailable !== false; // default true unless explicitly false

  const badge = getStockBadge(stock, product.status);
  const canOrder = badge.cls === "badge-in" || badge.cls === "badge-limited" || badge.cls === "badge-low";

  const isWishlisted = wishlist?.some(item => item.productId === product.id);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Please login to manage your wishlist.");
      return;
    }

    try {
      let updatedWishlist = [];
      let message = "";
      if (isWishlisted) {
        updatedWishlist = wishlist.filter(item => item.productId !== product.id);
        message = "Removed from wishlist!";
      } else {
        updatedWishlist = [...wishlist, {
          productId: product.id,
          name,
          image,
          price,
          quality,
          status: product.status || "Active"
        }];
        message = "Added to wishlist ❤️";
      }

      await setDoc(doc(db, "wishlists", currentUser.uid), {
        userId: currentUser.uid,
        items: updatedWishlist
      });
      
      alert(message);
    } catch (err) {
      console.error("Wishlist update failed:", err);
      alert("Failed to update wishlist.");
    }
  };

  const whatsappMsg = encodeURIComponent(`Hi, I want to order *${name}* from Tropiva (Umesh Import Export). Please provide availability and pricing.`);
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${whatsappMsg}`;

  if (!isAvailable) {
    return (
      <div className="product-card product-card--unavailable" style={{ position: "relative" }}>
        <div className="product-image-container">
          <img src={image} alt={name} className="product-image" onError={e => { e.target.src = FRUIT_PLACEHOLDER; }} />
          <span className="stock-badge badge-season">Out of Season</span>
          <button onClick={toggleWishlist} className="wishlist-btn" title="Add to Wishlist" 
            style={{ position: "absolute", top: 10, right: 10, background: "white", border: "none", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", zIndex: 10 }}>
            {isWishlisted ? "❤️" : "🤍"}
          </button>
        </div>
        <div className="product-details">
          <h3 className="product-title">{name}</h3>
          <div className="product-meta">
            <span className="product-price">₹{price}/kg</span>
            <span className="product-quality">{quality}</span>
          </div>
          <p className="season-msg">🌿 This fruit is not currently in season. Check back soon!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-card" style={{ position: "relative" }}>
      <div className="product-image-container">
        <img
          src={image}
          alt={name}
          className="product-image"
          onError={e => { e.target.src = FRUIT_PLACEHOLDER; }}
        />
        <span className={`stock-badge ${badge.cls}`}>{badge.label}</span>
        <button onClick={toggleWishlist} className="wishlist-btn" title="Add to Wishlist" 
          style={{ position: "absolute", top: 10, right: 10, background: "white", border: "none", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", zIndex: 10, fontSize: "1.2rem" }}>
          {isWishlisted ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="product-details">
        <h3 className="product-title">{name}</h3>

        <div className="product-meta">
          <span className="product-price">₹{price}/kg</span>
          <span className="product-quality">{quality}</span>
        </div>

        <div className="product-actions">
          {canOrder ? (
            <Link to={`/order?product=${encodeURIComponent(name)}&price=${price}`} className="btn-block">
              <button className="btn btn-primary" style={{ width: "100%" }}>Order Now</button>
            </Link>
          ) : (
            <button className="btn btn-secondary" style={{ width: "100%", opacity: 0.6, cursor: "not-allowed" }} disabled>
              Out of Stock
            </button>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-btn"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp Order
          </a>
        </div>
      </div>
    </div>
  );
}
