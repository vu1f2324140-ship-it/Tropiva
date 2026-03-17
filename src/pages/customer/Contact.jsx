import Button from "../../components/common/Button";

export default function Contact() {
  return (
    <div className="page-container contact-page">
      <h2>Contact Us</h2>
      <p>We would love to hear from you. Get in touch with us for orders, export inquiries, or general support.</p>
      
      <div className="contact-content">
        <div className="contact-info-panel">
          <h3>Get in Touch</h3>
          <div className="info-item">
            <span className="icon">📞</span>
            <div>
              <p><strong>Phone</strong></p>
              <p>+91 98765 43210</p>
            </div>
          </div>
          
          <div className="info-item">
            <span className="icon">📧</span>
            <div>
              <p><strong>Email</strong></p>
              <p>info@umeshimportexport.com</p>
            </div>
          </div>

          <div className="info-item">
            <span className="icon">💬</span>
            <div>
              <p><strong>WhatsApp</strong></p>
              <Button variant="secondary" onClick={() => alert('WhatsApp functionality coming soon!')}>Chat on WhatsApp</Button>
            </div>
          </div>
          
          <div className="map-placeholder">
            <p>Google Maps Integration Here</p>
            <p>Nashik, Maharashtra, India</p>
          </div>
        </div>

        <div className="contact-form-panel">
          <form className="standard-form">
            <h3>Send a Message</h3>
            <div className="form-group">
              <label>Name</label>
              <input type="text" placeholder="Your full name" required />
            </div>
            
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="Your email address" required />
            </div>
            
            <div className="form-group">
              <label>Message</label>
              <textarea rows="6" placeholder="How can we help you?" required></textarea>
            </div>
            
            <div className="form-actions">
              <Button variant="primary" type="button" onClick={() => alert('Message Sent!')}>Send Message</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
