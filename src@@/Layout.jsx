import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useContent } from "./content.jsx";

// Adds the "in" class to .rv and .chart elements once they scroll into view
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

export function Header() {
  const { text: t, nav, settings: s } = useContent();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const prefix = pathname === "/" ? "" : "/";

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header>
      <div className="wrap">
        <nav>
          <Link to="/" className="logo">
            {s.logoUrl ? <img src={s.logoUrl} alt={s.brandName} style={{ height: 36, width: "auto" }} /> : <>{s.brandName}<span>{s.brandAccent}</span></>}
          </Link>
          <button className={`menubtn${open ? " open" : ""}`} aria-label="Open menu" onClick={() => setOpen((o) => !o)}>
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div className={`l${open ? " open" : ""}`}>
            {nav.map((item) =>
              item.external ? (
                <a key={item.label} href={item.href} target="_blank" rel="noopener">{item.label}</a>
              ) : (
                <a key={item.label} href={item.href.startsWith("#") ? prefix + item.href : item.href}>{item.label}</a>
              )
            )}
            <a className="btn sm" href={t.navCtaHref.startsWith("#") ? prefix + t.navCtaHref : t.navCtaHref}>{t.navCta}</a>
          </div>
        </nav>
      </div>
      <Progress />
    </header>
  );
}

function Progress() {
  const ref = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div className="prog" ref={ref} />;
}

const SOCIAL = [
  ["facebook", "Facebook", "f"],
  ["instagram", "Instagram", "◎"],
  ["linkedin", "LinkedIn", "in"],
  ["twitter", "X", "X"],
  ["youtube", "YouTube", "▶"],
  ["whatsapp", "WhatsApp", "W"],
];

export function Footer() {
  const { settings: s, pages, text: t } = useContent();
  const social = s.social || {};
  // Footer navigation: Home, then every published page
  const pageLinks = [{ label: "Home", href: "/" }, ...pages
    .filter((p) => p.status === "published" && p.template !== "landing")
    .map((p) => ({ label: p.title, href: p.template === "blog" ? "/blog" : "/page/" + p.slug }))];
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
          <h4>Navigation</h4>
          <ul aria-label="Footer navigation">
            {pageLinks.map((p) => (
              <li key={p.href + p.label}><Link to={p.href}>{p.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="ft-col">
          <h4>Contact us</h4>
          <ul className="ft-contact">
            {s.address && <li><span aria-hidden="true">📍</span><span style={{ whiteSpace: "pre-line" }}>{s.address}</span></li>}
            {s.contactPhone && <li><span aria-hidden="true">📞</span><a href={"tel:" + phoneHref}>{s.contactPhone}</a></li>}
            {s.contactEmail && <li><span aria-hidden="true">✉</span><a href={"mailto:" + s.contactEmail}>{s.contactEmail}</a></li>}
          </ul>
        </div>

        <div className="ft-col">
          <h4>Get started</h4>
          <p className="ft-note">Try the configurator on the demo pages, or buy the Pro version for your store.</p>
          <a className="btn sm" href={t.ctaPrimaryHref}>{t.ctaPrimary}</a>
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
