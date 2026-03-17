import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>Company</h3>
          <p><strong>Tropiva</strong></p>
          <p>Umesh Import Export</p>
          <p>Fresh Grapes & Mangoes Exported from India</p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/order">Order</Link></li>
            <li><Link to="/export-inquiry">Export Inquiry</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact Info</h3>
          <p>📞 +91 8767012247</p>
          <p>📧 Umesh.iimport.exporrt@gmail.com</p>
          <p>📍 Pune, Maharashtra, India</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>© 2026 Tropiva – Umesh iimport exporrt</p>
      </div>
    </footer>
  );
}
