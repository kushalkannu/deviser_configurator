import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { useContent } from "./content.jsx";
import { useCart } from "./cart.jsx";
import { usePageSeo } from "./seo.js";
import { unitPrice, describeSel, formatMoney } from "./pricing.js";
import { useWishlist } from "./wishlist.jsx";

const money = (n, s) => formatMoney(n, s);

// Shipping and tax, using the store settings (the server works these out again when the order is placed)
export function orderTotals(subtotal, settings) {
  const shipping = subtotal === 0 || subtotal >= (settings.freeShippingAbove || 0) ? 0 : settings.shippingFee || 0;
  const tax = Math.round((subtotal * (settings.taxRate || 0)) / 100);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

function Shell({ children }) {
  useReveal();
  return (<><Header /><main className="shop-main">{children}</main><Footer /></>);
}

// ---------- Shop list ----------
export function ShopList() {
  const { products, settings } = useContent();
  const cart = useCart();
  const wish = useWishlist();
  usePageSeo(undefined, { title: "Shop", description: "Browse our products and buy online." }, settings);
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");
  const cat = params.get("cat") || "";
  const list = products.filter((p) => p.shop?.enabled);
  const categories = [...new Set(list.map((p) => p.shop.category).filter(Boolean))].sort();
  const shown = useMemo(() => {
    let out = list.filter((p) => (!cat || p.shop.category === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
    const price = (p) => unitPrice(p.config, {});
    if (sort === "price-asc") out = [...out].sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") out = [...out].sort((a, b) => price(b) - price(a));
    if (sort === "name") out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "featured") out = [...out].sort((a, b) => Number(!!b.shop.featured) - Number(!!a.shop.featured));
    return out;
  }, [list, cat, q, sort]);

  return (
    <Shell>
      <section className="shop-band shop-hero">
        <div className="shop-inner">
          <span className="shop-kicker">Shop</span>
          <h1>Shop our products</h1>
          <p>Choose your options, add to cart and check out in a few steps.</p>
        </div>
      </section>
      <section className="shop-band shop-soft">
        <div className="shop-inner">
          <div className="shop-tools">
            <div className="shop-cats">
              <button className={!cat ? "on" : ""} onClick={() => setParams({})}>All</button>
              {categories.map((c) => (
                <button key={c} className={cat === c ? "on" : ""} onClick={() => setParams({ cat: c })}>{c}</button>
              ))}
            </div>
            <div className="shop-filters">
              <input type="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>
          {shown.length === 0 && <p className="shop-empty">No products match your search.</p>}
          <div className="shop-grid">
            {shown.map((p) => {
              const out = p.shop.stock !== null && p.shop.stock !== undefined && p.shop.stock <= 0;
              const low = p.shop.stock !== null && p.shop.stock !== undefined && p.shop.stock > 0 && p.shop.stock <= 5;
              const simple = !(p.config.groups || []).length && !(p.config.extras || []).length && !p.config.text && !p.config.length;
              return (
                <article key={p.slug} className="shop-card">
                  <div className="shop-img-wrap">
                    <Link to={`/demo/${p.slug}`} className="shop-img"><img src={p.img} alt={p.name} /></Link>
                    <button className={`wish${wish.has(p.slug) ? " on" : ""}`} aria-pressed={wish.has(p.slug)} aria-label={wish.has(p.slug) ? "Remove from wishlist" : "Add to wishlist"} onClick={() => wish.toggle(p.slug)}>{wish.has(p.slug) ? "♥" : "♡"}</button>
                  </div>
                  <div className="shop-body">
                    <span className="shop-cat">{p.shop.category}</span>
                    <h3><Link to={`/demo/${p.slug}`}>{p.name}</Link></h3>
                    <p>{p.desc}</p>
                    <div className="shop-price">{money(unitPrice(p.config, {}), settings)}{!simple && <small> and up</small>}</div>
                    <div className="shop-stock">
                      {out ? <span className="bad">Out of stock</span> : low ? <span className="warn">Only {p.shop.stock} left</span> : <span className="good">In stock</span>}
                    </div>
                    {simple && !out ? (
                      <button className="btn sm" onClick={() => cart.add({ key: p.slug + "{}", slug: p.slug, name: p.name, img: p.img, qty: 1, sel: {}, unitPrice: unitPrice(p.config, {}), summary: [] })}>Add to cart</button>
                    ) : (
                      <Link className="btn sm o" to={`/demo/${p.slug}`}>{out ? "View product" : "Choose options"}</Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </Shell>
  );
}

// ---------- Checkout: cart, details and payment on one page ----------
export function CheckoutPage() {
  const { settings } = useContent();
  const cart = useCart();
  const navigate = useNavigate();
  usePageSeo({ index: false }, { title: "Checkout" }, settings);
  const [c, setC] = useState({ name: "", email: "", phone: "" });
  const [a, setA] = useState({ line: "", city: "", state: "", pincode: "", country: "IN" });
  const [payments, setPayments] = useState([]);
  const [payment, setPayment] = useState("");
  const [shippingId, setShippingId] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [notes, setNotes] = useState("");
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const cur = settings;

  useEffect(() => {
    fetch("/api/payment-methods").then((r) => r.json()).then((list) => {
      setPayments(list);
      setPayment((p) => p || (list[0]?.id || ""));
    });
  }, []);

  // Signed-in customers: fill in their details once
  useEffect(() => {
    const token = localStorage.getItem("deviser-account");
    if (!token) return;
    fetch("/api/account/me", { headers: { Authorization: "Bearer " + token } }).then((r) => (r.ok ? r.json() : null)).then((me) => {
      if (!me) return;
      setC((x) => ({ name: x.name || me.name, email: x.email || me.email, phone: x.phone || me.phone || "" }));
      setA((x) => ({ ...x, line: x.line || me.address?.line || "", city: x.city || me.address?.city || "", state: x.state || me.address?.state || "", pincode: x.pincode || me.address?.pincode || "", country: x.country || me.address?.country || "IN" }));
    });
  }, []);

  // Live totals from the server. They refresh when the items, quantities, address or coupon change.
  const itemsKey = JSON.stringify(cart.items.map((i) => [i.slug, i.qty, i.sel]));
  useEffect(() => {
    if (!cart.items.length) { setQuote(null); return; }
    const t = setTimeout(() => {
      fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart.items.map((i) => ({ slug: i.slug, qty: i.qty, sel: i.sel })), address: a, shippingId, coupon }),
      }).then(async (r) => {
        const data = await r.json();
        if (!r.ok) { setQuote(null); setQuoteError(data.error); return; }
        setQuoteError("");
        setQuote(data);
        if (!data.shipping) setShippingId("");
        else if (data.shipping.id !== shippingId) setShippingId(data.shipping.id);
      });
    }, 300);
    return () => clearTimeout(t);
  }, [itemsKey, a.line, a.city, a.state, a.pincode, a.country, shippingId, coupon]);

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!c.name.trim()) err.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(c.email)) err.email = "Please enter a valid email";
    if (!a.line.trim()) err.line = "Please enter your address";
    if (!a.city.trim()) err.city = "Please enter your city";
    if (!/^\d{4,10}$/.test(a.pincode.trim())) err.pincode = "Please enter your postcode";
    if (!payment) err.payment = "Please choose a payment method";
    setErrors(err);
    if (Object.keys(err).length || !cart.items.length) return;
    setBusy(true);
    setServerError("");
    try {
      const token = localStorage.getItem("deviser-account");
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
        body: JSON.stringify({
          customer: c, address: a, payment, shippingId, coupon, notes,
          items: cart.items.map((i) => ({ slug: i.slug, qty: i.qty, sel: i.sel })),
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Your order could not be placed.");
      cart.clear();
      navigate(`/order/${data.id}`);
    } catch (ex) {
      setServerError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (label, control, err) => (
    <label className="co-field"><span>{label}</span>{control}{err && <em>{err}</em>}</label>
  );
  const q = quote;
  const empty = cart.items.length === 0;

  return (
    <Shell>
      <section className="shop-band shop-hero"><div className="shop-inner"><span className="shop-kicker">Checkout</span><h1>Your order</h1></div></section>
      <section className="shop-band shop-soft">
        <div className="shop-inner">
          {empty ? (
            <div className="shop-empty-box">
              <p>Your cart is empty.</p>
              <Link className="btn" to="/shop">Continue shopping</Link>
            </div>
          ) : (
            <form className="cart-grid" onSubmit={submit} noValidate>
              <div className="co-card">
                <h3>Items</h3>
                <div className="co-items">
                  {cart.items.map((i) => (
                    <div className="co-item" key={i.key}>
                      <img src={i.img} alt="" />
                      <div className="co-item-info">
                        <strong>{i.name}</strong>
                        {(i.summary || []).map((s, n) => <small key={n}>{s}</small>)}
                        <button type="button" className="linkbtn" onClick={() => cart.remove(i.key)}>Remove</button>
                      </div>
                      <div className="qty">
                        <button type="button" onClick={() => cart.setQty(i.key, i.qty - 1)} aria-label="Decrease">−</button>
                        <span>{i.qty}</span>
                        <button type="button" onClick={() => cart.setQty(i.key, i.qty + 1)} aria-label="Increase">+</button>
                      </div>
                      <div className="co-item-price">{money(i.unitPrice * i.qty, cur)}</div>
                    </div>
                  ))}
                </div>

                <h3>Your details</h3>
                <div className="co-row">
                  {field("Full name *", <input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />, errors.name)}
                  {field("Email *", <input type="email" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} />, errors.email)}
                </div>
                {field("Phone", <input type="tel" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} />)}

                <h3>Delivery address</h3>
                {field("Address *", <input value={a.line} onChange={(e) => setA({ ...a, line: e.target.value })} />, errors.line)}
                <div className="co-row">
                  {field("City *", <input value={a.city} onChange={(e) => setA({ ...a, city: e.target.value })} />, errors.city)}
                  {field("State", <input value={a.state} onChange={(e) => setA({ ...a, state: e.target.value })} />)}
                </div>
                <div className="co-row">
                  {field("Postcode *", <input value={a.pincode} onChange={(e) => setA({ ...a, pincode: e.target.value })} />, errors.pincode)}
                  {field("Country code", <input value={a.country} maxLength={2} onChange={(e) => setA({ ...a, country: e.target.value.toUpperCase() })} />)}
                </div>

                <h3>Shipping</h3>
                {q && q.shippingOptions.length > 0 ? q.shippingOptions.map((o) => (
                  <label className="co-radio" key={o.id}>
                    <input type="radio" name="shipping" checked={shippingId === o.id} onChange={() => setShippingId(o.id)} />
                    <span>{o.label}</span>
                    <b style={{ marginLeft: "auto" }}>{o.cost === 0 ? "Free" : money(o.cost, cur)}</b>
                  </label>
                )) : <p className="sum-note">{a.line && a.city && a.pincode ? "We do not deliver to this address yet." : "Enter your delivery address to see shipping options."}</p>}

                <h3>Payment</h3>
                {payments.map((p) => (
                  <label className="co-radio" key={p.id}>
                    <input type="radio" name="payment" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                    <span><strong>{p.title}</strong>{p.description ? <small style={{ display: "block", color: "#596a82" }}>{p.description}</small> : null}</span>
                  </label>
                ))}
                {errors.payment && <em style={{ color: "#dc2626", fontSize: 12 }}>{errors.payment}</em>}
                {field("Order notes (optional)", <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />)}
              </div>

              <aside className="cart-summary">
                <h3>Order summary</h3>
                <div className="co-coupon">
                  <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setCoupon(couponInput.trim()); } }} />
                  <button type="button" className="btn" onClick={() => setCoupon(couponInput.trim())}>Apply</button>
                </div>
                {coupon && <p className="sum-note">Coupon <strong>{coupon}</strong> · <button type="button" className="linkbtn" onClick={() => { setCoupon(""); setCouponInput(""); }}>Remove</button></p>}
                {q && <>
                  <div className="sum-row"><span>Subtotal</span><span>{money(q.subtotal, cur)}</span></div>
                  {q.discount > 0 && <div className="sum-row"><span>Discount</span><span>−{money(q.discount, cur)}</span></div>}
                  <div className="sum-row"><span>Shipping</span><span>{!q.shipping ? "—" : q.shipping.cost === 0 ? "Free" : money(q.shipping.cost, cur)}</span></div>
                  {q.tax > 0 && <div className="sum-row"><span>Tax ({q.taxRate}%)</span><span>{money(q.tax, cur)}</span></div>}
                  <div className="sum-row total"><span>Total</span><span>{money(q.total, cur)}</span></div>
                </>}
                {quoteError && <p className="co-error">{quoteError}</p>}
                {serverError && <p className="co-error">{serverError}</p>}
                <button className="btn" type="submit" disabled={busy || !q || !q.shipping} style={{ width: "100%", marginTop: 14, border: 0, cursor: "pointer" }}>{busy ? "Placing order…" : "Place order"}</button>
                <Link className="sum-back" to="/shop">← Continue shopping</Link>
              </aside>
            </form>
          )}
        </div>
      </section>
    </Shell>
  );
}

// Old cart address: send visitors to the single checkout page
export function CartRedirect() {
  return <Navigate to="/checkout" replace />;
}

// ---------- Order confirmation ----------
export function OrderPage() {
  const { id } = useParams();
  const { settings } = useContent();
  const [order, setOrder] = useState(null);
  const [missing, setMissing] = useState(false);
  usePageSeo({ index: false }, { title: "Order confirmation" }, settings);
  useEffect(() => {
    fetch("/api/orders/" + encodeURIComponent(id))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setOrder)
      .catch(() => setMissing(true));
  }, [id]);
  const cur = settings;
  return (
    <Shell>
      <section className="shop-band shop-hero"><div className="shop-inner"><span className="shop-kicker">Order</span><h1>{order ? "Thank you for your order" : "Order"}</h1></div></section>
      <section className="shop-band shop-soft">
        <div className="shop-inner">
          {missing && <div className="shop-empty-box"><p>We could not find this order.</p><Link className="btn" to="/shop">Back to the shop</Link></div>}
          {order && (
            <div className="cart-grid">
              <div className="co-card">
                <h3>Order {order.number}</h3>
                <p className="sum-note">Placed on {new Date(order.date).toLocaleString("en-GB")} · Status: <strong>{order.status}</strong></p>
                <p><strong>Payment:</strong> {order.paymentTitle}</p>
                {order.paymentInstructions && <pre className="co-bank">{order.paymentInstructions}</pre>}
                <p><strong>Shipping:</strong> {order.shippingLabel || "—"}</p>
                <Link className="btn o" to="/shop">Continue shopping</Link>
              </div>
              <aside className="cart-summary">
                <h3>Items</h3>
                {order.items.map((i, n) => (
                  <div className="sum-line" key={n}><span>{i.name} × {i.qty}</span><span>{money(i.lineTotal, cur)}</span></div>
                ))}
                <div className="sum-row"><span>Subtotal</span><span>{money(order.subtotal, cur)}</span></div>
                {order.discount > 0 && <div className="sum-row"><span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span><span>−{money(order.discount, cur)}</span></div>}
                <div className="sum-row"><span>Shipping</span><span>{order.shipping === 0 ? "Free" : money(order.shipping, cur)}</span></div>
                {order.tax > 0 && <div className="sum-row"><span>Tax</span><span>{money(order.tax, cur)}</span></div>}
                <div className="sum-row total"><span>Total</span><span>{money(order.total, cur)}</span></div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </Shell>
  );
}

// ---------- Wishlist ----------
export function WishlistPage() {
  const { products, settings } = useContent();
  const wish = useWishlist();
  const cart = useCart();
  usePageSeo({ index: false }, { title: "Your wishlist" }, settings);
  const items = wish.slugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean);
  const cur = settings;
  return (
    <Shell>
      <section className="shop-band shop-hero"><div className="shop-inner"><span className="shop-kicker">Wishlist</span><h1>Saved products</h1><p>Products you saved while browsing. Your wishlist is kept on this device.</p></div></section>
      <section className="shop-band shop-soft">
        <div className="shop-inner">
          {items.length === 0 ? (
            <div className="shop-empty-box"><p>Your wishlist is empty.</p><Link className="btn" to="/shop">Browse the shop</Link></div>
          ) : (
            <div className="shop-grid">
              {items.map((p) => {
                const out = p.shop?.enabled && p.shop.stock !== null && p.shop.stock !== undefined && p.shop.stock <= 0;
                const simple = p.shop?.enabled && !(p.config.groups || []).length && !(p.config.extras || []).length && !p.config.text && !p.config.length;
                return (
                  <article key={p.slug} className="shop-card">
                    <div className="shop-img-wrap">
                      <Link to={`/demo/${p.slug}`} className="shop-img"><img src={p.img} alt={p.name} /></Link>
                      <button className="wish on" aria-label="Remove from wishlist" onClick={() => wish.remove(p.slug)}>♥</button>
                    </div>
                    <div className="shop-body">
                      {p.shop?.category && <span className="shop-cat">{p.shop.category}</span>}
                      <h3><Link to={`/demo/${p.slug}`}>{p.name}</Link></h3>
                      <p>{p.desc}</p>
                      <div className="shop-price">{money(unitPrice(p.config, {}), cur)}</div>
                      {simple && !out ? (
                        <button className="btn sm" onClick={() => cart.add({ key: p.slug + "{}", slug: p.slug, name: p.name, img: p.img, qty: 1, sel: {}, unitPrice: unitPrice(p.config, {}), summary: [] })}>Add to cart</button>
                      ) : (
                        <Link className="btn sm o" to={`/demo/${p.slug}`}>{out ? "Out of stock" : "Choose options"}</Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </Shell>
  );
}
