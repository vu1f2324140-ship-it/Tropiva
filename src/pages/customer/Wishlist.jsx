import { useAuth } from "../../contexts/AuthContext";
import { Link } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../services/firebase";

export default function Wishlist() {
  const { currentUser, wishlist } = useAuth();

  const removeItem = async (productId) => {
    if (!currentUser) return;
    const updated = wishlist.filter(item => item.productId !== productId);
    try {
      await setDoc(doc(db, "wishlists", currentUser.uid), {
        userId: currentUser.uid,
        items: updated
      });
    } catch (err) {
      console.error("Failed to remove from wishlist", err);
    }
  };

  return (
    <div className="page-container">
      <div className="page-hero-small">
        <h2>Your Wishlist</h2>
        <p>Review the products you saved for later.</p>
      </div>

      {!wishlist || wishlist.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", backgroundColor: "white", borderRadius: "12px" }}>
          <h3 style={{fontSize:"2rem"}}>❤️</h3>
          <h3>Your wishlist is empty</h3>
          <p>Browse our products to find your favorite fruits.</p>
          <Link to="/products"><button className="btn btn-primary" style={{marginTop: 15}}>Browse Products</button></Link>
        </div>
      ) : (
        <div className="product-grid">
          {wishlist.map(item => (
            <div key={item.productId} className="product-card">
              <div className="product-image-container">
                <img
                  src={item.image}
                  alt={item.name}
                  className="product-image"
                />
              </div>

              <div className="product-details">
                <h3 className="product-title" style={{ margin: "10px 0" }}>
                  {item.name}
                </h3>
                
                <div className="product-meta">
                  <span className="product-price">₹{item.price}/kg</span>
                </div>

                {item.status === "Out Of Stock" && (
                  <p style={{ color: "red", fontWeight: "bold" }}>Out Of Stock</p>
                )}

                <div className="product-actions" style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                  {item.status !== "Out Of Stock" ? (
                    <Link to={`/order?product=${encodeURIComponent(item.name)}&price=${item.price}`} style={{ flex: 1 }}>
                      <button className="btn btn-primary" style={{ width: "100%", padding: "10px 0" }}>
                        Order Now
                      </button>
                    </Link>
                  ) : (
                    <button className="btn btn-secondary" style={{ flex: 1, padding: "10px 0", cursor: "not-allowed", opacity: 0.6 }} disabled>
                      Out Of Stock
                    </button>
                  )}

                  <button
                    className="btn btn-outline-dark"
                    style={{ flex: 1, padding: "10px 0", color: "#ef4444", borderColor: "#ef4444" }}
                    onClick={() => removeItem(item.productId)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
