import { useState } from "react";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { useContent, submitEnquiry } from "./content.jsx";
import { usePageSeo } from "./seo.js";

const SUBJECTS = ["Sales and pricing", "Technical support", "Partnership", "Other"];
const EMAIL = /^\S+@\S+\.\S+$/;

// Contact us page: details from Settings, an enquiry form, and the intro text from the page content
export function ContactView({ page }) {
  useReveal();
  const { settings } = useContent();
  usePageSeo(page?.seo, { title: page?.title, description: "Get in touch with our team for products, services and support." }, settings);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", subject: SUBJECTS[0], message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  // Address and map come from the Contact page settings (edited in the admin)
  const addr = page?.contact?.address || settings.address || "";
  const mapHeight = Math.max(200, Math.min(900, Number(page?.contact?.mapHeight) || 360));
  const embed = page?.contact?.mapEmbed || "";
  const mapSrc = /^https:\/\/(www\.google\.com\/maps|maps\.google\.com)\//.test(embed)
    ? embed
    : `https://www.google.com/maps?q=${encodeURIComponent(page?.contact?.mapQuery || addr || "Ludhiana")}&output=embed`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(page?.contact?.mapQuery || addr || "")}`;
  const intro = (page?.content || "").split(/\n\s*\n/).filter((x) => x.trim());
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); };

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Please enter your name";
    if (!EMAIL.test(form.email)) err.email = "Please enter a valid email";
    if (form.message.trim().length < 10) err.message = "Please write a short message";
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    try {
      await submitEnquiry({ type: "contact", ...form });
      setSent(true);
    } catch {
      setErrors({ message: "We could not send your message. Please try again or email us directly." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header />
      <main className="ct-main">
        <section className="ct-band ct-hero">
          <div className="ct-inner">
            <span className="ct-kicker">Contact</span>
            <h1>{page?.title || "Contact us"}</h1>
            {intro.map((p, i) => <p key={i}>{p.trim()}</p>)}
          </div>
        </section>

        <section className="ct-band ct-soft">
          <div className="ct-inner ct-grid">
            <div className="ct-info">
              <div className="ct-card">
                <span className="ct-icon">📍</span>
                <div><h3>Visit us</h3><p style={{ whiteSpace: "pre-line" }}>{addr}</p></div>
              </div>
              <div className="ct-card">
                <span className="ct-icon">📞</span>
                <div><h3>Call us</h3><p><a href={"tel:" + (settings.contactPhone || "").replace(/[^+\d]/g, "")}>{settings.contactPhone}</a></p></div>
              </div>
              <div className="ct-card">
                <span className="ct-icon">✉</span>
                <div><h3>Email us</h3><p><a href={"mailto:" + settings.contactEmail}>{settings.contactEmail}</a></p></div>
              </div>
              <div className="ct-card">
                <span className="ct-icon">🕘</span>
                <div><h3>Office hours</h3><p>{settings.officeHours}</p></div>
              </div>
            </div>

            <div className="ct-form-card">
              <h2>Send us a message</h2>
              {sent ? (
                <div className="ct-sent">
                  <h3>Thank you!</h3>
                  <p>Your message has been received. We will reply within one business day.</p>
                  <button className="btn" onClick={() => { setSent(false); setForm({ name: "", email: "", phone: "", company: "", subject: SUBJECTS[0], message: "" }); }}>Send another message</button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <div className="ct-row">
                    <label className="ct-field"><span>Full name *</span><input value={form.name} onChange={set("name")} placeholder="Your name" />{errors.name && <em>{errors.name}</em>}</label>
                    <label className="ct-field"><span>Email *</span><input type="email" value={form.email} onChange={set("email")} placeholder="you@company.com" />{errors.email && <em>{errors.email}</em>}</label>
                  </div>
                  <div className="ct-row">
                    <label className="ct-field"><span>Phone</span><input type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 00000 00000" /></label>
                    <label className="ct-field"><span>Company</span><input value={form.company} onChange={set("company")} placeholder="Company name" /></label>
                  </div>
                  <label className="ct-field"><span>Topic</span>
                    <select value={form.subject} onChange={set("subject")}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
                  </label>
                  <label className="ct-field"><span>Message *</span><textarea rows={5} value={form.message} onChange={set("message")} placeholder="Tell us what you need" />{errors.message && <em>{errors.message}</em>}</label>
                  <button className="btn ct-submit" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="ct-band ct-white">
          <div className="ct-inner ct-map">
            <div>
              <span className="ct-kicker">Find us</span>
              <h2>Our office</h2>
              <p style={{ whiteSpace: "pre-line" }}>{addr}</p>
              <p style={{ marginTop: 16 }}><a className="ct-directions" href={directions} target="_blank" rel="noopener">Get directions ↗</a></p>
            </div>
            <div className="ct-map-frame" style={{ height: mapHeight }}>
              <iframe title="Map showing our office" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
