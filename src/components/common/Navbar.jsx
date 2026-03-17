import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

const NAV_LINKS = [
  { to: "/home", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/order", label: "Order" },
  { to: "/export-inquiry", label: "Export Inquiry" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) =>
    path === "/home" ? location.pathname === "/home" : location.pathname.startsWith(path);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/home" onClick={() => setMenuOpen(false)}>
          <div className="logo-container">
            <span className="logo-icon">🌿</span>
            <div className="brand-text">
              <span className="brand-title">TROPIVA</span>
              <span className="brand-subtitle">Umesh iimport exporrt</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Desktop Links */}
      <div className={`navbar-links ${menuOpen ? "navbar-links--open" : ""}`}>
        {NAV_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={isActive(link.to) ? "nav-link active" : "nav-link"}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="navbar-actions">
        <Link to="/order" className="btn btn-primary navbar-cta" onClick={() => setMenuOpen(false)}>
          Order Now
        </Link>
        {/* Mobile Hamburger */}
        <button
          className={`hamburger ${menuOpen ? "hamburger--open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}
