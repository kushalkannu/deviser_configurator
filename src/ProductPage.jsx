import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { Watch, ProductDrawing, ProductImage } from "./Visuals.jsx";
import { useContent, submitEnquiry } from "./content.jsx";
import { usePageSeo } from "./seo.js";
import { useCart } from "./cart.jsx";
import { useWishlist } from "./wishlist.jsx";
import { unitPrice, describeSel, formatMoney } from "./pricing.js";

const MAX_IMAGE_MB = 15;

const money = (n) => formatMoney(n, {});
const tip = (name, price) => `${name} ${price ? "+" + money(price) : "(included)"}`;

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

// Route wrapper. fixedSlug lets /demo/smart-watch show the watch configurator.
export default function ProductPage({ fixedSlug }) {
  const params = useParams();
  const { products } = useContent();
  const slug = fixedSlug || params.slug;
  const product = products.find((p) => p.slug === slug);
  if (!product) return <Navigate to="/" replace />;
  const cfg = { views: ["2D", "3D"], groups: [], extras: [], ...(product.config || {}) };
  return <Configurator key={slug} slug={slug} cfg={cfg} product={product} products={products} />;
}

function Configurator({ slug, cfg, product, products }) {
  useReveal();
  const { settings } = useContent();
  usePageSeo(product.seo, { title: product.name + " demo", description: product.desc }, settings);
  const money = (n) => formatMoney(n, settings);
  const [search] = useSearchParams();
  const fromLink = search.has("view");

  const [step, setStep] = useState(1);
  const cart = useCart();
  const wish = useWishlist();
  const [added, setAdded] = useState(false);
  const [view, setView] = useState(() => (fromLink ? search.get("view") : cfg.views[0].toLowerCase()));
  const [sel, setSel] = useState(() => {
    const init = {};
    cfg.groups.forEach((g) => {
      const n = Number(search.get(g.key));
      init[g.key] = fromLink && Number.isInteger(n) && n >= 0 && n < g.options.length ? n : null;
    });
    return init;
  });
  const [extras, setExtras] = useState(() => cfg.extras.map((_, i) => fromLink && search.get("x")?.[i] === "1"));
  const [text, setText] = useState(fromLink ? search.get("text") || "" : "");
  const [length, setLength] = useState(fromLink && cfg.length ? Number(search.get("length") || cfg.length.default) : cfg.length?.default ?? 0);
  const [qty, setQty] = useState(fromLink ? Math.max(1, Number(search.get("qty") || 1)) : 1);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", website: "", message: "", terms: false });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState("");
  const [mail, setMail] = useState({ name: "", email: "" });
  const [mailSent, setMailSent] = useState(false);
  const toastTimer = useRef(null);
  const STORAGE_KEY = `configuration-${slug}`;

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  useEffect(() => () => image && URL.revokeObjectURL(image.url), [image]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Helpers
  const getOpt = (g) => (sel[g.key] === null || sel[g.key] === undefined ? null : g.options[sel[g.key]]);
  const optionsTotal = cfg.groups.reduce((s, g) => s + (getOpt(g)?.price || 0), 0);
  const extrasTotal = cfg.extras.reduce((s, e, i) => s + (extras[i] ? e.price : 0), 0);
  const textTotal = cfg.text && text.trim() ? cfg.text.price : 0;
  const lengthTotal = cfg.length ? cfg.length.base + length * cfg.length.perCm : 0;
  const unit = cfg.base + optionsTotal + extrasTotal + textTotal + lengthTotal;
  const total = unit * qty;

  const flash = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4000);
  };

  const pick = (g, i) => {
    const next = sel[g.key] === i && !g.required ? null : i;
    setSel({ ...sel, [g.key]: next });
    setErrors({ ...errors, [g.key]: undefined });
  };

  const toggleExtra = (i) => setExtras(extras.map((v, j) => (j === i ? !v : v)));

  const requiredMissing = () => {
    const err = {};
    cfg.groups.forEach((g) => { if (g.required && (sel[g.key] === null || sel[g.key] === undefined)) err[g.key] = `Please choose ${g.label.toLowerCase()}`; });
    setErrors(err);
    return Object.keys(err).length > 0;
  };

  const goSummary = () => { if (!requiredMissing()) setStep(2); };

  // Share link carries the whole configuration
  const link = (() => {
    const p = new URLSearchParams({ view, qty: String(qty), length: String(length), text: text.trim(), x: extras.map((v) => (v ? "1" : "0")).join("") });
    cfg.groups.forEach((g) => p.set(g.key, sel[g.key] === null ? "" : String(sel[g.key])));
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  })();

  const shareConfig = async () => {
    const ok = await copyText(link);
    flash(ok ? "Link copied. Anyone with it can open this configuration." : `Copy this link: ${link}`);
  };

  const saveAndContinue = () => {
    if (requiredMissing()) { flash("Choose the required options to continue"); return; }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ view, sel, extras, text, length, qty }));
    setStep(2);
    flash("Configuration saved");
  };

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStep(1); setView(cfg.views[0].toLowerCase());
    setSel(Object.fromEntries(cfg.groups.map((g) => [g.key, null])));
    setExtras(cfg.extras.map(() => false)); setText(""); setQty(1);
    setLength(cfg.length?.default ?? 0);
    setImage(null); setImageError("");
    setForm({ name: "", email: "", phone: "", website: "", message: "", terms: false });
    setErrors({}); setSent(false); setMailSent(false);
    flash("Configuration reset");
  };

  // Uploads
  const onImage = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(f.type)) { setImageError("Please upload PNG, JPG, WEBP, SVG or GIF"); return; }
    if (f.size > MAX_IMAGE_MB * 1024 * 1024) { setImageError(`Image must be under ${MAX_IMAGE_MB} MB`); return; }
    setImageError("");
    if (image) URL.revokeObjectURL(image.url);
    setImage({ name: f.name, url: URL.createObjectURL(f) });
  };

  const update = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Please enter a valid email";
    if (!form.terms) err.terms = "Please accept the terms and conditions";
    setErrors(err);
    if (Object.keys(err).length) return;
    // No backend is connected yet. Connect your form service here.
    submitEnquiry({ type: "enquiry", product: cfg.name, ...form, summary: summary.map(([k, v]) => `${k}: ${v}`).join("; "), total }).catch(() => {});
    setSent(true);
  };

  const sendConfig = (e) => {
    e.preventDefault();
    if (!mail.name.trim() || !/^\S+@\S+\.\S+$/.test(mail.email)) { flash("Enter your name and a valid email to send the configuration"); return; }
    // No backend is connected yet. Connect your email service here.
    submitEnquiry({ type: "configuration", product: cfg.name, name: mail.name, email: mail.email, link, total }).catch(() => {});
    setMailSent(true);
  };

  // Preview
  const renderPreview = () => {
    if (cfg.preview === "watch") {
      const c = getOpt(cfg.groups[0]) || cfg.groups[0].options[0];
      const s = getOpt(cfg.groups[1]) || cfg.groups[1].options[0];
      const d = getOpt(cfg.groups[2]) || cfg.groups[2].options[0];
      const glass = cfg.extras.some((e, i) => extras[i] && e.name.includes("Sapphire"));
      return (
        <Watch caseColor={c.color} strapColor={s.color} dialColor={d.bg} dialText={d.text}
          engraving={cfg.text && text.trim() ? text.trim() : ""} glass={glass} view={view === "back" ? "b" : "f"} />
      );
    }
    const swatch = cfg.groups.find((g) => g.type === "swatch" && g.options?.length);
    const colour = swatch ? (getOpt(swatch) || swatch.options[0]).color : product.colors?.[0] || "#2f5bff";
    return (
      view === "3d" ? (
        <div className="spin" style={{ display: "flex", transformStyle: "preserve-3d" }}>
          <ProductDrawing slug={slug} color={colour} />
        </div>
      ) : (
        <ProductImage src={product.img} slug={slug} color={colour} />
      )
    );
  };

  const summary = [
    ["View", cfg.views.find((v) => v.toLowerCase() === view) || view],
    ...cfg.groups.map((g) => [g.label, getOpt(g)?.name || (g.required ? "Not selected" : "None")]),
    ...(cfg.extras.length ? [["Extras", cfg.extras.filter((_, i) => extras[i]).map((e) => e.name).join(", ") || "None"]] : []),
    ...(cfg.text ? [[cfg.text.label, text.trim() || "None"]] : []),
    ...(cfg.length ? [["Length", `${length} cm`]] : []),
    ["Quantity", String(qty)],
    ["Image", image ? image.name : "None"],
    ["Total", money(total)],
  ];

  const others = products.filter((p) => p.slug !== slug);

  return (
    <>
      <Header />
      <main className="wrap smartpage">
        <div className="crumb">
          <Link to="/#demos">← All demos</Link> / {product.name} / Full options
        </div>

        <div className="steps-bar">
          <button className={step === 1 ? "on" : ""} onClick={() => setStep(1)}>1 · Configure</button>
          <span />
          <button className={step === 2 ? "on" : ""} onClick={goSummary}>2 · Summary &amp; enquiry</button>
        </div>

        {step === 1 && (
          <div className="dwrap">
            <div className="dstage">
              <div className="views">
                {cfg.views.map((v) => (
                  <button key={v} className={view === v.toLowerCase() ? "on" : ""} onClick={() => setView(v.toLowerCase())}>{v}</button>
                ))}
              </div>
              <div style={{ display: "flex", perspective: 800 }}>{renderPreview()}</div>
              {image && <img className="upthumb" src={image.url} alt="Uploaded" />}
            </div>

            <div className="dinfo">
              <p className="cat">Category: {cfg.category}</p>
              <h1>{cfg.name}</h1>
              <p className="d">{cfg.desc} Options marked * are required. Hover an option to see its extra price.</p>
              <div className="pricebar"><small>Price</small><b>{money(total)}</b></div>

              {cfg.groups.map((g) => (
                <div key={g.key}>
                  <div className="lab">{g.label}{g.required ? " *" : ""}</div>
                  {g.type === "swatch" ? (
                    <div className="swatches">
                      {g.options.map((o, i) => (
                        <button key={o.name + i} className={`swatch tipped${sel[g.key] === i ? " on" : ""}`}
                          style={{ background: o.color }} data-tip={tip(o.name, o.price)} aria-label={o.name}
                          onClick={() => pick(g, i)} />
                      ))}
                      <span className="swname">{getOpt(g) ? getOpt(g).name : "Choose one"}</span>
                    </div>
                  ) : g.type === "select" ? (
                    <select className="nameinput" value={sel[g.key] === null || sel[g.key] === undefined ? "" : sel[g.key]}
                      onChange={(e) => { const v = e.target.value; setSel({ ...sel, [g.key]: v === "" ? null : Number(v) }); setErrors({ ...errors, [g.key]: undefined }); }}>
                      <option value="">Choose…</option>
                      {g.options.map((o, i) => (
                        <option key={o.name + i} value={i}>{o.name}{o.price ? ` (+${money(o.price)})` : ""}</option>
                      ))}
                    </select>
                  ) : g.type === "radio" ? (
                    <div className="radios">
                      {g.options.map((o, i) => (
                        <label key={o.name + i} className="ck">
                          <input type="radio" name={g.key} checked={sel[g.key] === i}
                            onChange={() => { setSel({ ...sel, [g.key]: i }); setErrors({ ...errors, [g.key]: undefined }); }} />
                          {o.name}{o.price ? ` (+${money(o.price)})` : ""}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="chips">
                      {g.options.map((o, i) => (
                        <button key={o.name} className={`tipped${sel[g.key] === i ? " on" : ""}`} data-tip={tip(o.name, o.price)}
                          onClick={() => pick(g, i)}>{o.name}</button>
                      ))}
                    </div>
                  )}
                  {errors[g.key] && <p className="ferr">{errors[g.key]}</p>}
                </div>
              ))}

              {cfg.extras.length > 0 && (
                <>
                  <div className="lab">Extras</div>
                  <div className="chips">
                    {cfg.extras.map((e, i) => (
                      <button key={e.name} className={`tipped${extras[i] ? " on" : ""}`} data-tip={tip(e.name, e.price)} onClick={() => toggleExtra(i)}>{e.name}</button>
                    ))}
                  </div>
                </>
              )}

              {cfg.length && (
                <>
                  <div className="lab">Length: {length} cm <em className="price-tag">+{money(cfg.length.base)} ({money(cfg.length.perCm)}/cm)</em></div>
                  <input className="range" type="range" min="0" max={cfg.length.max} value={length} onChange={(e) => setLength(Number(e.target.value))} />
                  <div className="rangeLabels"><span>0 cm</span><span>{cfg.length.max} cm</span></div>
                </>
              )}

              {cfg.text && (
                <>
                  <div className="lab">{cfg.text.label} <em className="price-tag">+{money(cfg.text.price)}</em></div>
                  <input className="nameinput" type="text" maxLength={cfg.text.max} placeholder={cfg.text.placeholder}
                    value={text} onChange={(e) => setText(e.target.value)} />
                </>
              )}

              <div className="lab">Quantity</div>
              <div className="qty">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(99, qty + 1))}>+</button>
              </div>

              <div className="lab">Upload Image</div>
              <p className="hint">PNG, JPG, WEBP, SVG or GIF, max {MAX_IMAGE_MB} MB</p>
              <input className="nameinput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" onChange={onImage} />
              {imageError && <p className="ferr">{imageError}</p>}
              {image && <p className="hint">Uploaded: {image.name} · <button className="linkbtn" onClick={() => setImage(null)}>Remove</button></p>}

              <div className="stepnav">
                {product.shop?.enabled && (() => {
                  const out = product.shop.stock !== null && product.shop.stock !== undefined && product.shop.stock <= 0;
                  const selection = {
                    groups: Object.fromEntries(cfg.groups.map((g) => [g.key, sel[g.key] ?? null])),
                    extras: extras,
                    text: text,
                    length: length,
                  };
                  return (
                    <>
                      <button className="btn" disabled={out} style={{ border: 0, cursor: out ? "default" : "pointer", fontFamily: "inherit", opacity: out ? 0.5 : 1 }}
                        onClick={() => {
                          // Options are checked here, on the product page, before anything reaches the cart
                          if (requiredMissing()) { flash("Choose the required options (*) before adding to cart"); return; }
                          cart.add({
                            key: slug + JSON.stringify(selection),
                            slug, name: product.name, img: product.img, qty,
                            sel: selection, unitPrice: unitPrice(cfg, selection), summary: describeSel(cfg, selection),
                          });
                          setAdded(true);
                        }}>{out ? "Out of stock" : "Add to cart"}</button>
                      {added && <p className="added-note">Added to cart · <a href="/checkout">Go to checkout</a></p>}
                    </>
                  );
                })()}
                <button className="btn o" onClick={() => wish.toggle(slug)} aria-pressed={wish.has(slug)}>{wish.has(slug) ? "♥ Saved to wishlist" : "♡ Save to wishlist"}</button>
                <button className="btn" onClick={goSummary}>Continue to summary →</button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <section id="enquiry" className="cfg">
            <div className="stepnav top">
              <button className="back" onClick={() => setStep(1)}>← Back to Configuration</button>
            </div>
            <div className="hd rv"><h2>Configuration <span className="grad">Summary</span></h2></div>

            <div className="cfg-grid">
              <div className="cfg-left rv">
                {sent ? (
                  <div className="qsent">
                    <h3>Thank you!</h3>
                    <p>Your enquiry has been received. We'll be in touch soon.</p>
                    <button className="btn" onClick={() => setSent(false)}>Send another enquiry</button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate>
                    <div className="qgrid">
                      <Field label="Name *" error={errors.name}>
                        <input value={form.name} onChange={update("name")} placeholder="Your name" />
                      </Field>
                      <Field label="Email *" error={errors.email}>
                        <input type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" />
                      </Field>
                      <Field label="Phone">
                        <input type="tel" value={form.phone} onChange={update("phone")} placeholder="+91 00000 00000" />
                      </Field>
                      <Field label="Website">
                        <input value={form.website} onChange={update("website")} placeholder="https://" />
                      </Field>
                      <Field label="Message">
                        <textarea rows={4} value={form.message} onChange={update("message")} placeholder="Tell us about your requirements" />
                      </Field>
                    </div>
                    <label className="ck terms">
                      <input type="checkbox" checked={form.terms} onChange={update("terms")} /> I agree to the terms and conditions. *
                    </label>
                    {errors.terms && <p className="ferr">{errors.terms}</p>}
                    <button type="submit" className="btn qsubmit">Submit</button>
                  </form>
                )}
              </div>

              <div className="cfg-right rv">
                <h3 className="sumtitle">Summary</h3>
                <dl>
                  {summary.map(([k, v]) => (
                    <div key={k} className="sumrow"><dt>{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>

                <div className="resume">
                  <p>Resume your configuration anytime using this link:</p>
                  <div className="linkrow">
                    <input readOnly value={link} onFocus={(e) => e.target.select()} />
                    <button className="mini" onClick={shareConfig}>Copy Link</button>
                  </div>
                  <a className="mini" href={`mailto:?subject=${encodeURIComponent(cfg.name + " configuration")}&body=${encodeURIComponent(link)}`}>Mail to</a>
                </div>

                <div className="resume">
                  <p>Send configuration</p>
                  {mailSent ? (
                    <p className="ok">Configuration sent. Thank you!</p>
                  ) : (
                    <form onSubmit={sendConfig} className="mailform">
                      <input placeholder="Your name" value={mail.name} onChange={(e) => setMail({ ...mail, name: e.target.value })} />
                      <input type="email" placeholder="Your email" value={mail.email} onChange={(e) => setMail({ ...mail, email: e.target.value })} />
                      <button className="btn" type="submit">Send configuration</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="lab" style={{ marginTop: 40 }}>Other demos</div>
        <div className="rel-grid">
          {others.map((o) => (
            <Link key={o.slug} to={`/demo/${o.slug}`} className="rel-card">
              <div className="rel-img"><img src={o.img} alt={o.name} /></div>
              <div className="rel-body">
                <strong>{o.name}</strong>
                <span>From {money(unitPrice(o.config || {}, {}))}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}

      <div className="stickybar">
        <button className="mini" onClick={shareConfig}>Share Configuration</button>
        <button className="mini" onClick={() => window.print()}>Download PDF</button>
        <button className="mini" onClick={saveAndContinue}>Save and Continue</button>
        <button className="mini" onClick={reset}>Reset</button>
      </div>

      <Footer />
    </>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="qfield">
      <span>{label}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  );
}
