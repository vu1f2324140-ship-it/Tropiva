import { Link } from "react-router-dom";

// ✅ Fruit-relevant About page images (verified Unsplash IDs)
const ABOUT_HERO_IMG = "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=800&h=500&fit=crop"; // Export Shipping / Crates
const STORY_IMG = "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&h=400&fit=crop"; // Mango orchard / fruit farm harvest
const SHIPPING_IMG = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop"; // Grocery / Supply chain logistics

export default function About() {
  return (
    <div className="about-page">
      {/* Hero Banner */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-tag">Company Overview</span>
          <h1>About Tropiva</h1>
          <p>Your trusted partner for premium quality fruits — from the fertile fields of India to global markets.</p>
          <Link to="/contact">
            <button className="btn btn-primary">Get In Touch</button>
          </Link>
        </div>
        <div className="about-hero-image">
          <img src={ABOUT_HERO_IMG} alt="Fruit Orchard — Umesh Import Export" />
        </div>
      </section>

      {/* Company Story */}
      <section className="about-section-full page-container">
        <div className="about-two-col">
          <div className="about-text-block">
            <span className="section-tag">Our Story</span>
            <h2>Born from the Fields, Built on Trust</h2>
            <p>Tropiva was founded by Umesh Patil with a simple vision — to connect India's finest fruit producers with customers around the world. What began as a small family trading business in Nashik, Maharashtra, has grown into a recognized name in the fruit export industry.</p>
            <p>Today, we source directly from certified farms across Maharashtra, Karnataka, and Andhra Pradesh, ensuring the highest quality at every step. Our supply chain is transparent, traceable, and built on decade-long relationships with farmers who share our commitment to excellence.</p>
          </div>
          <div className="about-image-block">
            <img src={STORY_IMG} alt="Fresh Fruits — Farm to Export" />
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="stat-item">
          <h3>15+</h3>
          <p>Years Experience</p>
        </div>
        <div className="stat-item">
          <h3>20+</h3>
          <p>Countries Exported</p>
        </div>
        <div className="stat-item">
          <h3>500+</h3>
          <p>Farmer Partners</p>
        </div>
        <div className="stat-item">
          <h3>10k+</h3>
          <p>Happy Customers</p>
        </div>
      </section>

      {/* Export Expertise */}
      <section className="expertise-section">
        <div className="page-container">
          <div className="section-header">
            <span className="section-tag">Export Expertise</span>
            <h2>Serving Global Markets</h2>
            <p>We have successfully exported fresh fruits to buyers in the Middle East, Europe, Southeast Asia, and the UK.</p>
          </div>
          <div className="expertise-grid">
            <div className="expertise-card">
              <span className="expertise-icon">🌍</span>
              <h3>International Compliance</h3>
              <p>We comply with APEDA, DGFT, and international phytosanitary regulations for safe and legal export.</p>
            </div>
            <div className="expertise-card">
              <span className="expertise-icon">❄️</span>
              <h3>Cold Chain Logistics</h3>
              <p>State-of-the-art refrigerated transport and storage networks ensure freshness from farm to destination.</p>
            </div>
            <div className="expertise-card">
              <span className="expertise-icon">📋</span>
              <h3>Documentation & Customs</h3>
              <p>Full export documentation support — phytosanitary certificates, fumigation, SGS inspection, and customs clearance.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quality Standards */}
      <section className="quality-section page-container">
        <div className="section-header">
          <span className="section-tag">Quality First</span>
          <h2>Our Quality Standards</h2>
        </div>
        <div className="quality-grid">
          <div className="quality-card">
            <div className="quality-icon">🍇</div>
            <h3>Fruit Grading</h3>
            <p>All fruits are carefully graded by size, color, and maturity using international export grading standards (Grade A, AA, AAAA).</p>
          </div>
          <div className="quality-card">
            <div className="quality-icon">🧪</div>
            <h3>Pesticide Residue Testing</h3>
            <p>We operate under MRL (Maximum Residue Limit) compliant practices and conduct regular lab testing before dispatch.</p>
          </div>
          <div className="quality-card">
            <div className="quality-icon">📦</div>
            <h3>Export-Grade Packaging</h3>
            <p>Fruits are packed in specialized ventilated cartons with cushioning to prevent bruising during long-distance transit.</p>
          </div>
          <div className="quality-card">
            <div className="quality-icon">✅</div>
            <h3>Certifications</h3>
            <p>Registered with APEDA, GlobalGAP certified farms, and compliant with EU and GCC import standards.</p>
          </div>
        </div>
      </section>

      {/* Packaging & Shipping */}
      <section className="shipping-section">
        <div className="page-container">
          <div className="shipping-inner">
            <div className="shipping-content">
              <span className="section-tag">Packaging & Logistics</span>
              <h2>Freshness Delivered Worldwide</h2>
              <p>Our fruits travel in temperature-controlled reefer containers to maintain freshness over long distances. We offer flexible packaging formats to suit retail, wholesale, and industrial buyers.</p>
              <ul className="shipping-features">
                <li>✅ 2kg, 4kg, 8kg retail punnets for local market</li>
                <li>✅ 5kg, 10kg, 20kg export cartons for bulk orders</li>
                <li>✅ Labeling & branding options available</li>
                <li>✅ Air freight for premium fast delivery</li>
                <li>✅ Sea freight for large volume shipments</li>
              </ul>
            </div>
            <div className="shipping-image">
              <img src={SHIPPING_IMG} alt="Export Packaging & Shipping" />
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="vision-section">
        <div className="page-container">
          <div className="section-header">
            <span className="section-tag">Why Choose Us</span>
            <h2>Why Tropiva?</h2>
            <p>We eliminate middlemen to bring the freshest quality directly from certified farms to global markets.</p>
          </div>
          <div className="vision-grid">
            <div className="vision-card">
              <div className="vision-icon">🌱</div>
              <h3>Farm-Direct Sourcing</h3>
              <p>Partnering directly with 500+ certified farmers ensuring complete traceability and freshness.</p>
            </div>
            <div className="vision-card">
              <div className="vision-icon">🏆</div>
              <h3>Premium Quality</h3>
              <p>Only Grade A and above fruits make it through our strict quality screening process for export.</p>
            </div>
            <div className="vision-card">
              <div className="vision-icon">📦</div>
              <h3>Export Packaging</h3>
              <p>International export-grade packaging with precise cushioning, ventilation and moisture control.</p>
            </div>
            <div className="vision-card">
              <div className="vision-icon">🌍</div>
              <h3>Trusted Export</h3>
              <p>APEDA registered with over a decade of successful exports to 15+ countries worldwide.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <h2>Ready to Partner With Us?</h2>
        <p>Contact our export team today for pricing, samples, and shipment schedules.</p>
        <div className="cta-buttons">
          <Link to="/export-inquiry"><button className="btn btn-primary">Submit Export Inquiry</button></Link>
          <Link to="/contact"><button className="btn btn-secondary">Contact Us</button></Link>
        </div>
      </section>
    </div>
  );
}
