import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "./content.jsx";
import { useCart } from "./cart.jsx";
import { useWishlist } from "./wishlist.jsx";

// Reveals sections as they scroll into view
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".rv, .chart");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

// Header: the homepage header design, used on every page. Menu and button come from the admin.
export function SiteHeader() {
  const { headerMenu, settings: s } = useContent();
  const [open, setOpen] = useState(false);
  const cartCount = useCart()?.count || 0;
  const wishCount = useWishlist()?.count || 0;
  const logo = s.logoUrl
    ? <img src={s.logoUrl} alt={s.brandName} style={{ height: 36, width: "auto" }} />
    : <>{s.brandName}<span style={{ color: "#285bd6" }}>{s.brandAccent}</span></>;
  return (
    <div className="nx-home nx-site-header" style={{ display: "contents" }}>
      <header>
        <nav>
          <Link className="brand" to="/"><span className="mark"><i></i><i></i><i></i><i></i></span>{logo}</Link>
          <div className={`navlinks${open ? " open" : ""}`} id="site-nav">
            {headerMenu.map((item) => item.external
              ? <a key={item.href + item.label} href={item.href} target="_blank" rel="noopener" onClick={() => setOpen(false)}>{item.label}</a>
              : <Link key={item.href + item.label} to={item.href} onClick={() => setOpen(false)}>{item.label}</Link>)}
          </div>
          <Link className="cart-link" to="/wishlist" aria-label={`Wishlist, ${wishCount} items`}>♥ <b>{wishCount}</b></Link>
          <Link className="cart-link" to="/checkout" aria-label={`Cart, ${cartCount} items`}>🛒 <b>{cartCount}</b></Link>
          <a className="pill navcta" href={s.headerCtaHref}>{s.headerCtaLabel}</a>
          <button className="menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>Menu ☰</button>
        </nav>
      </header>
    </div>
  );
}

// Pages use the name Header; it is the same component
export const Header = SiteHeader;

const SOCIAL = [
  ["facebook", "Facebook", "f"],
  ["instagram", "Instagram", "◎"],
  ["linkedin", "LinkedIn", "in"],
  ["twitter", "X", "X"],
  ["youtube", "YouTube", "▶"],
  ["whatsapp", "WhatsApp", "W"],
];

// Footer: menu, contact and call to action all come from the admin
export function Footer() {
  const { settings: s, footerMenu } = useContent();
  const social = s.social || {};
  const phoneHref = (s.contactPhone || "").replace(/[^+\d]/g, "");

  return (
    <footer className="site-footer">
      <div className="wrap ft-grid">
        <div className="ft-brand">
          <Link to="/" className="ft-logo">
            {s.logoUrl ? <img src={s.logoUrl} alt={s.brandName} /> : <>{s.brandName}<span>{s.brandAccent}</span></>}
          </Link>
          <p>{s.footerAbout}</p>
          <div className="ft-social">
            {SOCIAL.filter(([k]) => social[k]).map(([k, label, icon]) => (
              <a key={k} href={social[k]} target="_blank" rel="noopener" aria-label={label} title={label}>{icon}</a>
            ))}
          </div>
        </div>

        <div className="ft-col">
          <h4>{s.footerNavTitle}</h4>
          <ul>
            {footerMenu.map((p) => (
              <li key={p.href + p.label}>
                {p.external ? <a href={p.href} target="_blank" rel="noopener">{p.label}</a> : <Link to={p.href}>{p.label}</Link>}
              </li>
            ))}
          </ul>
        </div>

        <div className="ft-col">
          <h4>{s.footerContactTitle}</h4>
          <ul className="ft-contact">
            {s.address && <li><span aria-hidden="true">📍</span><span style={{ whiteSpace: "pre-line" }}>{s.address}</span></li>}
            {s.contactPhone && <li><span aria-hidden="true">📞</span><a href={"tel:" + phoneHref}>{s.contactPhone}</a></li>}
            {s.contactEmail && <li><span aria-hidden="true">✉</span><a href={"mailto:" + s.contactEmail}>{s.contactEmail}</a></li>}
          </ul>
        </div>

        <div className="ft-col">
          <h4>{s.footerCtaTitle}</h4>
          <p className="ft-note">{s.footerCtaText}</p>
          <a className="btn sm" href={s.footerCtaHref}>{s.footerCtaLabel}</a>
        </div>
      </div>

      <div className="ft-bottom">
        <div className="wrap ft-bottom-in">
          <a href={s.footerUrl}>{s.footerText}</a>
          <button type="button" className="ft-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button>
        </div>
      </div>
    </footer>
  );
}
