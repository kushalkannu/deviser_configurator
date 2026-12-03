import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Footer, useSiteLinks } from "./Layout.jsx";
import { useContent } from "./content.jsx";
import { usePageSeo } from "./seo.js";

// The new homepage. Layout and styles follow the approved design; text comes from the homepage design settings.
export function HomeDesign() {
  const { homeDesign: c, settings, text: t } = useContent();
  const links = useSiteLinks();
  usePageSeo(undefined, { title: `${settings.brandName} ${settings.brandAccent}`, description: c.heroLead }, settings);
  const root = useRef(null);
  const visual = useRef(null);
  const stack = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); reveal.unobserve(e.target); }
    }), { threshold: 0.08 });
    scope.querySelectorAll(".reveal").forEach((n) => reveal.observe(n));
    const details = [...scope.querySelectorAll(".steps details")];
    const onToggle = (d) => () => { if (d.open) details.forEach((o) => { if (o !== d) o.open = false; }); };
    const handlers = details.map((d) => { const h = onToggle(d); d.addEventListener("toggle", h); return [d, h]; });
    const v = visual.current, s = stack.current;
    const fine = window.matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches;
    const onMove = (e) => {
      const r = v.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      s.style.transform = `rotateX(${53 - y * 15}deg) rotateZ(${-32 + x * 18}deg)`;
    };
    const onLeave = () => { s.style.transform = ""; };
    if (fine && v && s) { v.addEventListener("pointermove", onMove); v.addEventListener("pointerleave", onLeave); }
    return () => {
      reveal.disconnect();
      handlers.forEach(([d, h]) => d.removeEventListener("toggle", h));
      if (fine && v && s) { v.removeEventListener("pointermove", onMove); v.removeEventListener("pointerleave", onLeave); }
    };
  }, []);

  const pad = (n) => String(n).padStart(2, "0");
  const logo = settings.logoUrl
    ? <img src={settings.logoUrl} alt={settings.brandName} style={{ height: 36, width: "auto" }} />
    : <>{settings.brandName}<span style={{ color: "#285bd6" }}>{settings.brandAccent}</span></>;

  return (
    <>
      <div className="nx-home" ref={root}>
        <header>
          <nav>
            <Link className="brand" to="/"><span className="mark"><i></i><i></i><i></i><i></i></span>{logo}</Link>
            <div className={`navlinks${menuOpen ? " open" : ""}`} id="nav">
              {links.map((l) => l.external
                ? <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener" onClick={() => setMenuOpen(false)}>{l.label}</a>
                : <Link key={l.href + l.label} to={l.href} onClick={() => setMenuOpen(false)}>{l.label}</Link>)}
            </div>
            <a className="pill navcta" href={t.ctaPrimaryHref}>{c.ctaNav}</a>
            <button className="menu" aria-expanded={menuOpen} aria-controls="nav" onClick={() => setMenuOpen((o) => !o)}>Menu ☰</button>
          </nav>
        </header>

        <main id="home">
          <div className="hero">
            <div className="wrap">
              <div>
                <div className="eyebrow">{c.eyebrow}</div>
                <h1>{c.heroLine1}<br />{c.heroLine2} <em>{c.heroAccent}</em></h1>
                <p>{c.heroLead}</p>
                <div className="actions">
                  <a className="pill" href={t.ctaPrimaryHref}>{c.heroCta}</a>
                  <Link className="textlink" to="/services">{c.heroLink}</Link>
                </div>
              </div>
              <div className="visual" ref={visual} aria-label="Animated layered software architecture illustration">
                <svg className="orb" viewBox="0 0 500 500" aria-hidden="true">
                  <circle cx="250" cy="250" r="220" /><circle cx="250" cy="250" r="185" /><circle cx="250" cy="250" r="145" />
                </svg>
                <div className="stack" ref={stack}>
                  <div className="plate"></div>
                  <div className="plate"></div>
                  <div className="plate"><div className="chip">&lt;/&gt;</div></div>
                </div>
                <div className="tag a">◈ &nbsp; {c.tag1Title}<small>{c.tag1Sub}</small></div>
                <div className="tag b"><span className="status">●</span> &nbsp; {c.tag2Title}<small>{c.tag2Sub}</small></div>
                <div className="tag c">↗ &nbsp; {c.tag3Title}<small>{c.tag3Sub}</small></div>
              </div>
            </div>
            <div className="wrap herofoot"><span>{c.foot1}</span><span>{c.foot2}</span></div>
          </div>

          <div className="wrap tech">
            <small>{c.techTitle}</small>
            {c.tech.map((x) => <span key={x}>{x}</span>)}
          </div>

          <section id="services" className="wrap">
            <div className="eyebrow">{c.servicesEyebrow}</div>
            <div className="sectionhead reveal">
              <h2>{c.servicesLine1}<br />{c.servicesLine2}</h2>
              <p>{c.servicesLead}</p>
            </div>
            <div className="services">
              {c.services.map((s, i) => (
                <article key={s.num + i} className={`feature${s.big ? " big" : ""}${s.tone === "lav" ? " lav" : ""} reveal`}>
                  <span className="num">{s.num}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <Link to="/services" className="arrow" aria-label={`View ${s.title}`}>↗</Link>
                  {s.big && (
                    <div className="editor">
                      <div className="dots">● ● ●</div>
                      {c.editorLines.map((line, n) => <div key={n}>{line.replace(/\s/g, "\u00a0")}</div>)}
                    </div>
                  )}
                  {s.art && <div className="miniart"></div>}
                </article>
              ))}
            </div>
          </section>

          <section className="work" id="work">
            <div className="wrap">
              <div className="eyebrow">{c.workEyebrow}</div>
              <div className="sectionhead reveal">
                <h2>{c.workTitle}</h2>
                <p>{c.workLead}</p>
              </div>
              <div className="projects">
                <article className="project reveal">
                  <div className="mock">
                    <div className="dashboard">
                      <div className="dots">● ● ● &nbsp; <span style={{ letterSpacing: 0 }}>orbit / analytics</span></div>
                      <div className="dashbody">
                        <div className="sidebar"><span>Overview</span><span>Reports</span><span>Customers</span><span>Settings</span></div>
                        <div>
                          <small>Performance overview</small>
                          <h3>Business intelligence</h3>
                          <div className="chart">
                            {[30, 55, 42, 70, 64, 92, 78].map((h, i) => <i key={i} style={{ "--h": h + "%" }}></i>)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="projectmeta">
                    <div><h3>{c.projects[0]?.name}</h3><small>{c.projects[0]?.meta}</small></div>
                    <span>↗</span>
                  </div>
                </article>
                <article className="project reveal">
                  <div className="mock phones">
                    <div className="phone">
                      <small>flow.</small>
                      <div className="balance">Your balance<strong>$8,240</strong></div>
                      <small>Recent activity</small>
                      <div className="skeleton"></div><div className="skeleton"></div><div className="skeleton"></div>
                    </div>
                    <div className="phone">
                      <small>Insights</small>
                      <h3 style={{ fontSize: 20 }}>Your spending</h3>
                      <div style={{ width: 85, height: 85, borderRadius: "50%", border: "14px solid #b9c8f8", borderTopColor: "#285bd6", margin: "22px auto" }}></div>
                      <div className="skeleton"></div><div className="skeleton"></div>
                    </div>
                  </div>
                  <div className="projectmeta">
                    <div><h3>{c.projects[1]?.name}</h3><small>{c.projects[1]?.meta}</small></div>
                    <span>↗</span>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section className="wrap process" id="process">
            <div className="reveal">
              <div className="eyebrow">{c.processEyebrow}</div>
              <h2 style={{ margin: "24px 0" }}>{c.processLine1}<br />{c.processLine2}</h2>
              <p className="desc">{c.processLead}</p>
            </div>
            <div className="steps reveal">
              {c.steps.map((s, i) => (
                <details key={i} open={i === 0}>
                  <summary><span className="num">{pad(i + 1)}</span> {s.title}</summary>
                  <p>{s.text}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="wrap contact">
            <div className="contactbox reveal">
              <div className="eyebrow">{c.contactEyebrow}</div>
              <h2>{c.contactLine1}<br />{c.contactLine2}</h2>
              <a className="pill" href={t.ctaPrimaryHref}>{c.contactCta}</a>
            </div>
          </section>
        </main>
      </div>
      <Footer />
    </>
  );
}
