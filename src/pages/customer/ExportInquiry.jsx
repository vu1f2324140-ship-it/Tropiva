import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";

export default function ExportInquiry() {
  const [form, setForm] = useState({
    companyName: "",
    email: "",
    country: "",
    fruit: "",
    quantity: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await addDoc(collection(db, "inquiries"), {
        ...form,
        status: "New",
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
      setForm({ companyName: "", email: "", country: "", fruit: "", quantity: "", message: "" });
    } catch (err) {
      console.error(err);
      setError("Failed to submit inquiry. Please try again or contact us via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-hero-small">
        <span className="section-tag">Global Exports</span>
        <h2>Export Inquiry</h2>
        <p>Send us your requirements and our export team will respond within 24 hours with pricing, samples, and shipping details.</p>
      </div>

      <div className="export-layout">
        {/* Info Panel */}
        <div className="export-info-panel">
          <h3>Why Export With Tropiva?</h3>
          <ul className="export-benefits">
            <li>✅ APEDA Registered Exporter</li>
            <li>✅ GlobalGAP certified farm sourcing</li>
            <li>✅ Full phytosanitary compliance</li>
            <li>✅ Reefer container logistics</li>
            <li>✅ Air &amp; sea freight options</li>
            <li>✅ Available in 15+ countries</li>
          </ul>
          <div className="export-contact-box">
            <p><strong>Quick Response</strong></p>
            <p>📧 exports@tropiva.in</p>
            <p>📞 +91 98765 43210</p>
            <a
              href="https://wa.me/919876543210?text=Hi%2C%20I%20want%20to%20inquire%20about%20export%20orders%20from%20Tropiva."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp-outline"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp Us
            </a>
          </div>
        </div>

        {/* Form Panel */}
        <div className="form-container export-form-panel">
          {success ? (
            <div className="success-card">
              <div className="success-icon">✅</div>
              <h3>Inquiry Submitted!</h3>
              <p>Thank you! Our export team will contact you within <strong>24 hours</strong> with pricing, shipping details, and samples availability.</p>
              <button className="btn btn-primary" onClick={() => setSuccess(false)}>Submit Another Inquiry</button>
            </div>
          ) : (
            <form className="standard-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Company Name *</label>
                  <input name="companyName" type="text" placeholder="Your business / company name" value={form.companyName} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Business Email *</label>
                  <input name="email" type="email" placeholder="your@company.com" value={form.email} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Country of Import *</label>
                  <input name="country" type="text" placeholder="e.g., United Arab Emirates" value={form.country} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Fruit Required *</label>
                  <select name="fruit" value={form.fruit} onChange={handleChange} required>
                    <option value="">Select fruit type</option>
                    <option value="Grapes – Thompson Seedless">Grapes – Thompson Seedless</option>
                    <option value="Grapes – Flame Seedless">Grapes – Flame Seedless</option>
                    <option value="Mangoes – Alphonso">Mangoes – Alphonso (GI Certified)</option>
                    <option value="Mangoes – Kesar">Mangoes – Kesar</option>
                    <option value="Mixed – Grapes + Mango">Mixed – Grapes + Mango</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Required Quantity *</label>
                <input name="quantity" type="text" placeholder="e.g., 10 MT, 2 × 40ft reefer containers" value={form.quantity} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label>Message / Specific Requirements</label>
                <textarea name="message" rows="5" placeholder="Include packaging requirements, quality grade, delivery timeline, Incoterms preference (FOB/CIF), etc." value={form.message} onChange={handleChange}></textarea>
              </div>

              {error && <p className="form-error">{error}</p>}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting ? "Submitting..." : "📩 Submit Inquiry"}
                </button>
              </div>
              <p className="form-note">Our export team typically responds within 24–48 business hours.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
