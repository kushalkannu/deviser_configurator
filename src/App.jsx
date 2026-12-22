import { Routes, Route, Link, Navigate, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { Watch, ProductImage } from "./Visuals.jsx";
import ProductPage from "./ProductPage.jsx";
import { PageView, BlogList, PostView } from "./Pages.jsx";
import { ServicesList, ServiceDetail } from "./Services.jsx";
import { HomeDesign } from "./HomeDesign.jsx";
import { NotFound } from "./NotFound.jsx";
import { AccountPage } from "./Account.jsx";

// Pages live at /slug (for example /about)
function SlugPage() {
  const { slug } = useParams();
  const { pages } = useContent();
  const page = pages.find((p) => p.slug === slug && p.status === "published");
  if (!page) return <NotFound />;
  return <PageView page={page} />;
}
// Old addresses (/page/about) go to the new one (/about)
function OldPageRedirect() {
  const { slug } = useParams();
  return <Navigate to={"/" + slug} replace />;
}
import { ShopList, CheckoutPage, OrderPage, CartRedirect, WishlistPage } from "./Shop.jsx";
import { useContent } from "./content.jsx";
import { usePageSeo } from "./seo.js";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/demo/smart-watch" element={<ProductPage fixedSlug="watch" />} />
      <Route path="/demo/:slug" element={<ProductPage />} />
      <Route path="*" element={<NotFound />} />
      <Route path="/page/:slug" element={<OldPageRedirect />} />
      <Route path="/:slug" element={<SlugPage />} />
      <Route path="/blog" element={<BlogList />} />
      <Route path="/blog/:slug" element={<PostView />} />
      <Route path="/smart-configurator" element={<Home />} />
      <Route path="/shop" element={<ShopList />} />
      <Route path="/cart" element={<CartRedirect />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/account/orders/:orderId" element={<AccountPage />} />
      <Route path="/account/reset/:resetToken" element={<AccountPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/order/:id" element={<OrderPage />} />
      <Route path="/services" element={<ServicesList />} />
      <Route path="/services/:slug" element={<ServiceDetail />} />
    </Routes>
  );
}

// Heading with an optional gradient word, e.g. "Simple <pricing>"
function Title({ start, accent, end, as: Tag = "h2" }) {
  return (
    <Tag>
      {start}
      {accent ? (<>{" "}<span className="grad">{accent}</span></>) : null}
      {end ? " " + end : ""}
    </Tag>
  );
}

// The homepage is either the landing sections or any page chosen in Settings > Reading
function HomeRoute() {
  const { pages, settings } = useContent();
  const page = pages.find((p) => p.id === settings.homePageId && p.status === "published");
  if (!page || page.template === "landing") return <Home />;
  if (page.template === "design") return <HomeDesign />;
  return <PageView page={page} />;
}

function Home() {
  useReveal();
  const { text: home, settings } = useContent();
  usePageSeo({ metaTitle: settings.homeTitle, metaDescription: settings.homeDescription }, { title: home.heroTitle + " " + home.heroTitleAccent, description: home.heroLead }, settings);
  return (
    <>
      <Header />
      <Hero />
      <Marquee />
      <Stats />
      <HowItWorks />
      <ProductDemos />
      <Features />
      <UseCases />
      <Analytics />
      <Pricing />
      <Comparison />
      <FAQ />
      <CTA />
      <Footer />
    </>
  );
}

// Hover label with extra price, e.g. "Gold +$120" or "Silver (included)"
const tip = (o) => `${o.name} ${o.price ? "+$" + o.price : "(included)"}`;

function Hero() {
  const { text: t, heroConfig: CONFIG } = useContent();
  const [mode, setMode] = useState("2d");
  const [view, setView] = useState("f");
  const [sel, setSel] = useState({ case: 0, strap: 0, dial: 0 });
  const [text, setText] = useState("");
  const [sapphire, setSapphire] = useState(false);
  const [extraStrap, setExtraStrap] = useState(false);
  const [rot, setRot] = useState(null);
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x;
      setRot((((drag.current.base + dx * 0.8) % 360) + 360) % 360);
    };
    const up = () => { drag.current = null; setDragging(false); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging]);

  const onDragStart = (e) => {
    if (mode !== "3d" || e.target.tagName === "INPUT" || e.target.tagName === "BUTTON") return;
    e.preventDefault();
    drag.current = { x: e.clientX, base: rot === null ? 0 : rot };
    setDragging(true);
  };

  const c = CONFIG.case[sel.case];
  const s = CONFIG.strap[sel.strap];
  const d = CONFIG.dial[sel.dial];
  const total = 299 + c.price + s.price + d.price + (text.trim() ? 15 : 0) + (sapphire ? 40 : 0) + (extraStrap ? 60 : 0);
  const summary = [c.name + " case", s.name + " strap", d.name + " dial", text.trim() && "Engraved", sapphire && "Sapphire", extraStrap && "Extra strap"].filter(Boolean).join(" · ");

  const reset = () => { setSel({ case: 0, strap: 0, dial: 0 }); setText(""); setSapphire(false); setExtraStrap(false); setRot(null); };
  const r = rot === null ? 0 : rot % 360;
  const showBack = mode === "3d" ? rot !== null && r > 90 && r < 270 : view === "b";
  const setModeFresh = (m) => { setMode(m); setRot(null); };

  return (
    <div className="hero">
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="wrap hg">
        <div>
          <span className="tag">{t.heroTag}</span>
          <Title as="h1" start={t.heroTitle} accent={t.heroTitleAccent} />
          <p className="lead">{t.heroLead}</p>
          <div className="cta">
            <a className="btn" href={t.heroPrimaryHref}>{t.heroPrimary}</a>
            <a className="btn o" href={t.heroSecondaryHref} target="_blank" rel="noopener">{t.heroSecondary}</a>
          </div>
          <div className="trust">{t.heroTrust.map((x) => <span key={x}>{x}</span>)}</div>
        </div>

        <div style={{ position: "relative" }}>
          <span className="chip c1">{t.heroChip1}</span>
          <span className="chip c2">{t.heroChip2}</span>
          <div className="demo">
            <div className="dh">
              <b>{t.heroDemoTitle}</b>
              <div className="seg">
                <button className={mode === "2d" ? "on" : ""} onClick={() => setModeFresh("2d")}>2D</button>
                <button className={mode === "3d" ? "on" : ""} onClick={() => setModeFresh("3d")}>3D</button>
              </div>
            </div>
            <div className="explain">
              <div className={mode === "2d" ? "on" : ""} onClick={() => setModeFresh("2d")}>
                <b>{t.explain2dTitle}</b>{t.explain2dText}
              </div>
              <div className={mode === "3d" ? "on" : ""} onClick={() => setModeFresh("3d")}>
                <b>{t.explain3dTitle}</b>{t.explain3dText}
              </div>
            </div>

            <div className="dg">
              <div
                className={`stage${mode === "3d" ? " is3d" : ""}`}
                onPointerDown={onDragStart}
                style={mode === "3d" ? { touchAction: "none", cursor: dragging ? "grabbing" : "grab", userSelect: "none" } : undefined}
              >
                <span className="hint3">3D · drag to rotate</span>
                <div className="views">
                  <button className={view === "f" ? "on" : ""} onClick={() => setView("f")}>Front</button>
                  <button className={view === "b" ? "on" : ""} onClick={() => setView("b")}>Back</button>
                </div>
                <div
                  className={rot === null && mode === "3d" ? "spin" : ""}
                  style={{ transform: rot !== null && mode === "3d" ? `rotateY(${rot}deg)` : undefined, transformStyle: "preserve-3d" }}
                >
                  <Watch caseColor={c.color} strapColor={s.color} dialColor={d.color} dialText={d.text}
                    engraving={text.trim()} glass={sapphire} view={showBack ? "b" : "f"} />
                </div>
                <div className="rot">
                  <span>Rotate</span>
                  <input type="range" min="0" max="360" value={rot === null ? 0 : rot} onChange={(e) => setRot(Number(e.target.value))} />
                  <span>{rot === null ? "auto" : rot + "°"}</span>
                </div>
              </div>

              <div className="ctl">
                <Swatches label="Case" name={c.name} items={CONFIG.case} value={sel.case} onPick={(i) => setSel({ ...sel, case: i })} />
                <Swatches label="Strap" name={s.name} items={CONFIG.strap} value={sel.strap} onPick={(i) => setSel({ ...sel, strap: i })} />
                <Swatches label="Dial" name={d.name} items={CONFIG.dial} value={sel.dial} onPick={(i) => setSel({ ...sel, dial: i })} />
                <div>
                  <label className="t">Engraving (Pro text input)</label>
                  <input type="text" maxLength={12} placeholder="e.g. Alex 2026" value={text} onChange={(e) => setText(e.target.value)} />
                </div>
                <label className="ck"><input type="checkbox" checked={sapphire} onChange={(e) => setSapphire(e.target.checked)} /> Sapphire glass (+$40)</label>
                <label className="ck"><input type="checkbox" checked={extraStrap} onChange={(e) => setExtraStrap(e.target.checked)} /> Extra strap (+$60)</label>
              </div>
            </div>

            <div className="tot">
              <div>
                <small>Your configuration</small>
                <span id="sum" style={{ fontSize: 12 }}>{summary}</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <small>Total</small>
                <b>${total}</b>
                <button className="rs" style={{ marginLeft: 8 }} onClick={reset}>Reset</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Swatches({ label, name, items, value, onPick }) {
  return (
    <div>
      <label className="t">{label} <em>{name}</em></label>
      <div className="sws">
        {items.map((o, i) => (
          <i key={o.name + i} className={value === i ? "on" : ""} style={{ background: o.color }} data-tip={tip(o)} onClick={() => onPick(i)} />
        ))}
      </div>
    </div>
  );
}

function Marquee() {
  const { text: t } = useContent();
  return (
    <div className="mq">
      <div>
        {Array.from({ length: 4 }).map((_, k) => t.marquee.map((x) => <span key={k + x}>{x}</span>))}
      </div>
    </div>
  );
}

function Counter({ to }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let i = 0;
      const timer = setInterval(() => {
        i++;
        setN(i);
        if (i >= to) clearInterval(timer);
      }, 45);
    }, { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [to]);
  return <b ref={ref}>{n}</b>;
}

function Stats() {
  const { stats } = useContent();
  return (
    <div className="wrap">
      <div className="sg">
        {stats.map((s) => (
          <div className="st rv" key={s.label}>
            {/^\d+$/.test(s.value) ? <Counter to={Number(s.value)} /> : <b>{s.value}</b>}
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HowItWorks() {
  const { text: t } = useContent();
  return (
    <section id="how" style={{ background: "var(--soft)" }}>
      <div className="wrap">
        <div className="hd rv">
          <Title start={t.howTitle} accent={t.howTitleAccent} />
          <p>{t.howLead}</p>
        </div>
        <div className="steps rv">
          {t.howSteps.map((s) => (
            <div className="step" key={s.title}><h3>{s.title}</h3><p>{s.text}</p></div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductDemos() {
  const { text: t, products } = useContent();
  const [modes, setModes] = useState({});
  const [colors, setColors] = useState({});
  return (
    <section id="demos">
      <div className="wrap">
        <div className="hd rv">
          <Title start={t.demosTitle} accent={t.demosTitleAccent} />
          <p>{t.demosLead}</p>
        </div>
        <div className="pgrid">
          {products.map((p) => {
            const is3d = modes[p.slug] === "3d";
            const color = colors[p.slug] ?? p.colors[0];
            return (
              <div className="pc rv" key={p.slug}>
                <div className="pv">
                  <span className="badge">{is3d ? "3D · rotating" : "2D"}</span>
                  <div className="pw" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                    <div className={is3d ? "spin" : ""} style={{ display: "flex" }}>
                      <ProductImage src={is3d ? "" : p.img} slug={p.slug} color={color} />
                    </div>
                  </div>
                </div>
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <div className="row">
                  <div className="dots">
                    {p.colors.map((c) => (
                      <i key={c} className={c === color ? "on" : ""} style={{ background: c }} onClick={() => setColors({ ...colors, [p.slug]: c })} />
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className={`mini${!is3d ? " on" : ""}`} onClick={() => setModes({ ...modes, [p.slug]: "2d" })}>2D</button>
                    <button className={`mini${is3d ? " on" : ""}`} onClick={() => setModes({ ...modes, [p.slug]: "3d" })}>3D</button>
                  </div>
                </div>
                <Link to={`/demo/${p.slug}`} className="vb">{t.viewDemo}</Link>
              </div>
            );
          })}
        </div>
        <p className="ptab">{t.demosTip}</p>
      </div>
    </section>
  );
}

function Features() {
  const { text: t, features } = useContent();
  const keys = Object.keys(features);
  const [tab, setTab] = useState(keys[0]);
  const active = features[tab] ? tab : keys[0];
  return (
    <section id="features" style={{ background: "var(--soft)" }}>
      <div className="wrap">
        <div className="hd rv">
          <Title start={t.featuresTitle} accent={t.featuresTitleAccent} />
          <p>{t.featuresLead}</p>
        </div>
        <div className="tabs rv">
          {keys.map((k) => (
            <button key={k} className={active === k ? "on" : ""} onClick={() => setTab(k)}>{k}</button>
          ))}
        </div>
        <div id="tp">
          {(features[active] || []).map((f, i) => (
            <div className="card" key={active + f[1] + i} style={{ animationDelay: i * 70 + "ms" }}>
              <div className="ic">{f[0]}</div>
              <h3>{f[1]}</h3>
              <p>{f[2]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function UseCases() {
  const { text: t } = useContent();
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="hd rv">
          <Title start={t.useTitle} accent={t.useTitleAccent} />
          <p>{t.useLead}</p>
        </div>
        <div className="use rv">
          {t.useCases.map((u) => (
            <div key={u.name}><span>{u.icon}</span>{u.name}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Analytics() {
  const { text: t } = useContent();
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="wrap an">
        <div className="rv">
          <Title start={t.analyticsTitle} accent={t.analyticsTitleAccent} />
          <p style={{ color: "var(--mute)", marginBottom: 18 }}>{t.analyticsLead}</p>
          <ul>
            {t.analyticsBullets.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
        <div className="chart rv">
          <div className="met">
            {t.analyticsMetrics.map((m) => (
              <div key={m.label}><b>{m.value}</b>{m.label}</div>
            ))}
          </div>
          <div className="bars">
            {t.analyticsBars.map((h, i) => <i key={i} style={{ "--h": h + "%" }} />)}
          </div>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--mute)", marginTop: 8 }}>{t.analyticsCaption}</p>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const { text: t, plans, proFeatures } = useContent();
  return (
    <section id="pricing" style={{ background: "var(--soft)" }}>
      <div className="wrap">
        <div className="hd rv">
          <Title start={t.pricingTitle} accent={t.pricingTitleAccent} />
          <p>{t.pricingLead}</p>
        </div>
        <div className="pp-grid">
          {plans.map((p) => (
            <div className={`pp rv${p.hot ? " hot" : ""}`} key={p.name}>
              <span className="pp-tag">Most popular</span>
              <h3>{p.name}</h3>
              <p className="pp-sub">{p.sub}</p>
              <div className="pp-price">
                {p.was && <s>{p.was}</s>}
                <span className="pp-now" style={p.custom ? { fontSize: 28, paddingTop: 6 } : undefined}>{p.now}</span>
                <small>{p.suffix}</small>
              </div>
              <span className={`pp-off${p.off ? "" : " none"}`}>{p.off || "\u00a0"}</span>
              <a className={`btn${p.outline ? " o" : ""} pp-btn`} href={p.href}
                {...(p.external ? { target: "_blank", rel: "noopener" } : {})}>{p.btn}</a>
            </div>
          ))}
        </div>
        <div className="pp-feat rv">
          <h3>{t.proIncludedTitle}</h3>
          <div className="pp-list">
            {proFeatures.map((f) => <div key={f}>{f}</div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Comparison() {
  const { text: t, compare } = useContent();
  return (
    <section id="compare">
      <div className="wrap">
        <div className="hd rv">
          <h2>{t.compareTitle} <span className="grad">{t.compareTitleAccent}</span> {t.compareTitleEnd}</h2>
          <p>{t.compareLead}</p>
        </div>
        <div className="tw rv">
          <table>
            <thead>
              <tr><th>Feature</th><th>Free</th><th className="p">Pro ⭐</th></tr>
            </thead>
            <tbody>
              {compare.map((r, i) =>
                r.length === 1 ? (
                  <tr className="cat" key={i}><td colSpan={3}>{r[0]}</td></tr>
                ) : (
                  <tr key={i} style={{ "--i": i }}>
                    <td>{r[0]}</td>
                    <td><Cell v={r[1]} /></td>
                    <td><Cell v={r[2]} /></td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Cell({ v }) {
  if (v === true) return <span className="y">✓</span>;
  if (v === false) return <span className="n">✕</span>;
  return <span className="pill">{v}</span>;
}

function FAQ() {
  const { text: t, faqs } = useContent();
  return (
    <section id="faq" style={{ background: "var(--soft)" }}>
      <div className="wrap">
        <div className="hd rv">
          <Title start={t.faqTitle} accent={t.faqTitleAccent} />
        </div>
        {faqs.map((f) => (
          <details className="rv" key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  const { text: t } = useContent();
  return (
    <section id="get" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <div className="cb rv">
          <h2>{t.ctaTitle} <span className="grad">{t.ctaTitleAccent}</span> {t.ctaTitleEnd}</h2>
          <p>{t.ctaLead}</p>
          <div className="cta" style={{ justifyContent: "center" }}>
            <a className="btn" href={t.ctaPrimaryHref}>{t.ctaPrimary}</a>
            <a className="btn o" href={t.ctaSecondaryHref} target="_blank" rel="noopener">{t.ctaSecondary}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
