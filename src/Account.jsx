import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { useContent } from "./content.jsx";
import { usePageSeo } from "./seo.js";
import { formatMoney } from "./pricing.js";

// Customer sign-in is kept in the browser until the customer signs out
export const ACCOUNT_KEY = "deviser-account";
export const accountToken = () => localStorage.getItem(ACCOUNT_KEY) || "";

async function accountFetch(path, options = {}) {
  const r = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(accountToken() ? { Authorization: "Bearer " + accountToken() } : {}), ...(options.headers || {}) },
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong."), { status: r.status });
  return data;
}

function Shell({ children }) {
  useReveal();
  return (<><Header /><main className="shop-main">{children}</main><Footer /></>);
}

// Sign in, create an account, or ask for a password reset
function AuthForms({ onSignedIn }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      if (mode === "forgot") {
        await accountFetch("/api/account/forgot", { method: "POST", body: JSON.stringify({ email: form.email }) });
        setNotice("If an account exists for that email, we have sent a link to reset the password. Check your inbox.");
        return;
      }
      const data = await accountFetch(mode === "login" ? "/api/account/login" : "/api/account/register", {
        method: "POST",
        body: JSON.stringify(mode === "login" ? { login: form.email, password: form.password } : form),
      });
      localStorage.setItem(ACCOUNT_KEY, data.token);
      onSignedIn(data.customer);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const go = (m) => () => { setMode(m); setError(""); setNotice(""); };
  return (
    <div className="ac-auth">
      {mode !== "forgot" && (
        <div className="ac-tabs">
          <button className={mode === "login" ? "on" : ""} onClick={go("login")}>Sign in</button>
          <button className={mode === "register" ? "on" : ""} onClick={go("register")}>Create account</button>
        </div>
      )}
      {mode === "forgot" && <h3 className="ac-h3">Reset your password</h3>}
      <form onSubmit={submit} noValidate>
        {mode === "register" && <label className="co-field"><span>Full name *</span><input value={form.name} onChange={set("name")} /></label>}
        {mode === "login"
          ? <label className="co-field"><span>Email or username *</span><input type="text" autoComplete="username" value={form.email} onChange={set("email")} /></label>
          : <label className="co-field"><span>Email *</span><input type="email" value={form.email} onChange={set("email")} /></label>}
        {mode === "register" && <label className="co-field"><span>Username</span><input value={form.username} onChange={set("username")} placeholder="Optional. Letters, numbers, dots, dashes" /></label>}
        {mode === "register" && <label className="co-field"><span>Phone</span><input type="tel" value={form.phone} onChange={set("phone")} /></label>}
        {mode !== "forgot" && <label className="co-field"><span>Password *</span><input type="password" value={form.password} onChange={set("password")} placeholder={mode === "register" ? "At least 8 characters" : ""} /></label>}
        {notice && <p className="added-note">{notice}</p>}
        {error && <p className="co-error">{error}</p>}
        <button className="btn" type="submit" disabled={busy} style={{ width: "100%", border: 0, cursor: "pointer" }}>
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}
        </button>
      </form>
      {mode === "login" && <p className="sum-note" style={{ textAlign: "center", marginTop: 14 }}><button className="linkbtn" onClick={go("forgot")}>Forgot your password?</button></p>}
      {mode === "forgot" && <p className="sum-note" style={{ textAlign: "center", marginTop: 14 }}><button className="linkbtn" onClick={go("login")}>← Back to sign in</button></p>}
    </div>
  );
}

// Choose a new password from the link in the email
function ResetForm({ token, onDone }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (pw.length < 8) return setError("Password must be at least 8 characters.");
    if (pw !== pw2) return setError("The two passwords do not match.");
    setBusy(true);
    try {
      const data = await accountFetch("/api/account/reset", { method: "POST", body: JSON.stringify({ token, password: pw }) });
      localStorage.setItem(ACCOUNT_KEY, data.token);
      onDone(data.customer);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="ac-auth">
      <h3 className="ac-h3">Choose a new password</h3>
      <form onSubmit={submit} noValidate>
        <label className="co-field"><span>New password</span><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <label className="co-field"><span>Repeat new password</span><input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
        {error && <p className="co-error">{error}</p>}
        <button className="btn" type="submit" disabled={busy} style={{ width: "100%", border: 0, cursor: "pointer" }}>{busy ? "Please wait…" : "Save new password"}</button>
      </form>
    </div>
  );
}

// Orders list and a single order
function Orders({ money, orderId }) {
  const [orders, setOrders] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (orderId) {
      accountFetch("/api/account/orders/" + encodeURIComponent(orderId)).then(setDetail).catch((e) => setError(e.message));
    } else {
      accountFetch("/api/account/orders").then(setOrders).catch((e) => setError(e.message));
    }
  }, [orderId]);
  if (error) return <p className="co-error">{error}</p>;
  if (orderId) {
    if (!detail) return <p>Loading…</p>;
    return (
      <div>
        <p><Link to="/account">← All orders</Link></p>
        <h2 className="ac-h2">Order {detail.number}</h2>
        <p className="sum-note">Placed {new Date(detail.date).toLocaleString("en-GB")} · Status: <strong>{detail.status}</strong></p>
        <div className="ac-card">
          {detail.items.map((i, n) => (
            <div className="sum-line" key={n}><span>{i.name} × {i.qty}{i.summary?.length ? <small style={{ display: "block", color: "#596a82" }}>{i.summary.join(" · ")}</small> : null}</span><span>{money(i.lineTotal)}</span></div>
          ))}
          <div className="sum-row"><span>Subtotal</span><span>{money(detail.subtotal)}</span></div>
          {detail.discount > 0 && <div className="sum-row"><span>Discount{detail.couponCode ? " (" + detail.couponCode + ")" : ""}</span><span>−{money(detail.discount)}</span></div>}
          <div className="sum-row"><span>Shipping{detail.shippingLabel ? " · " + detail.shippingLabel : ""}</span><span>{detail.shipping === 0 ? "Free" : money(detail.shipping)}</span></div>
          {detail.tax > 0 && <div className="sum-row"><span>Tax</span><span>{money(detail.tax)}</span></div>}
          <div className="sum-row total"><span>Total</span><span>{money(detail.total)}</span></div>
        </div>
        <div className="ac-card" style={{ marginTop: 14 }}>
          <p><strong>Delivery address:</strong> {[detail.address.line, detail.address.city, detail.address.state, detail.address.pincode, detail.address.country].filter(Boolean).join(", ")}</p>
          <p><strong>Payment:</strong> {detail.payment}</p>
          {detail.notes && <p><strong>Your notes:</strong> {detail.notes}</p>}
        </div>
      </div>
    );
  }
  if (!orders) return <p>Loading…</p>;
  if (orders.length === 0) return <div className="shop-empty-box"><p>You have not placed any orders yet.</p><Link className="btn" to="/shop">Browse the shop</Link></div>;
  return (
    <table className="ac-table">
      <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th>Total</th><th></th></tr></thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td><strong>{o.number}</strong></td>
            <td>{new Date(o.date).toLocaleDateString("en-GB")}</td>
            <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
            <td>{o.status}</td>
            <td>{money(o.total)}</td>
            <td><Link to={"/account/orders/" + o.id}>View</Link></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Profile and address
function Profile({ customer, onSaved }) {
  const [f, setF] = useState({ name: customer.name || "", phone: customer.phone || "", address: { line: "", city: "", state: "", pincode: "", country: "IN", ...(customer.address || {}) } });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const addr = (k) => (e) => setF({ ...f, address: { ...f.address, [k]: e.target.value } });
  const save = async (e) => {
    e.preventDefault(); setMsg(""); setErr("");
    try {
      const updated = await accountFetch("/api/account/me", { method: "PUT", body: JSON.stringify(f) });
      setMsg("Your details are saved.");
      onSaved(updated);
    } catch (ex) { setErr(ex.message); }
  };
  return (
    <form onSubmit={save} className="ac-form" noValidate>
      <label className="co-field"><span>Full name</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="co-field"><span>Phone</span><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      <h3 className="ac-h3">Delivery address</h3>
      <label className="co-field"><span>Address</span><input value={f.address.line} onChange={addr("line")} /></label>
      <div className="co-row">
        <label className="co-field"><span>City</span><input value={f.address.city} onChange={addr("city")} /></label>
        <label className="co-field"><span>State</span><input value={f.address.state} onChange={addr("state")} /></label>
      </div>
      <div className="co-row">
        <label className="co-field"><span>Postcode</span><input value={f.address.pincode} onChange={addr("pincode")} /></label>
        <label className="co-field"><span>Country code</span><input value={f.address.country} maxLength={2} onChange={(e) => setF({ ...f, address: { ...f.address, country: e.target.value.toUpperCase() } })} /></label>
      </div>
      {msg && <p className="added-note">{msg}</p>}
      {err && <p className="co-error">{err}</p>}
      <button className="btn" type="submit" style={{ border: 0, cursor: "pointer" }}>Save details</button>
    </form>
  );
}

// Change password
function Password() {
  const [f, setF] = useState({ current: "", next: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const save = async (e) => {
    e.preventDefault(); setMsg(""); setErr("");
    try {
      await accountFetch("/api/account/password", { method: "POST", body: JSON.stringify(f) });
      setF({ current: "", next: "" });
      setMsg("Password changed.");
    } catch (ex) { setErr(ex.message); }
  };
  return (
    <form onSubmit={save} className="ac-form" noValidate>
      <label className="co-field"><span>Current password</span><input type="password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></label>
      <label className="co-field"><span>New password</span><input type="password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} placeholder="At least 8 characters" /></label>
      {msg && <p className="added-note">{msg}</p>}
      {err && <p className="co-error">{err}</p>}
      <button className="btn" type="submit" style={{ border: 0, cursor: "pointer" }}>Change password</button>
    </form>
  );
}

export function AccountPage() {
  const { orderId, resetToken } = useParams();
  const { settings } = useContent();
  const navigate = useNavigate();
  const money = (n) => formatMoney(n, settings);
  const [customer, setCustomer] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("orders");
  usePageSeo({ index: false }, { title: "My account" }, settings);

  useEffect(() => {
    if (!accountToken()) { setChecking(false); return; }
    accountFetch("/api/account/me")
      .then(setCustomer)
      .catch(() => { localStorage.removeItem(ACCOUNT_KEY); })
      .finally(() => setChecking(false));
  }, []);

  const signOut = async () => {
    try { await accountFetch("/api/account/logout", { method: "POST" }); } catch {}
    localStorage.removeItem(ACCOUNT_KEY);
    setCustomer(null);
    navigate("/account");
  };

  return (
    <Shell>
      <section className="shop-band shop-hero"><div className="shop-inner"><span className="shop-kicker">My account</span><h1>{customer ? "Hello, " + customer.name.split(" ")[0] : "Sign in"}</h1><p>{customer ? "Your orders and details." : "Sign in to see your orders, or create an account to get started."}</p></div></section>
      <section className="shop-band shop-soft">
        <div className="shop-inner">
          {resetToken ? <div className="ac-auth-wrap"><ResetForm token={resetToken} onDone={(c) => { setCustomer(c); navigate("/account"); }} /></div> : checking ? <p>Loading…</p> : !customer ? (
            <div className="ac-auth-wrap"><AuthForms onSignedIn={(c) => { setCustomer(c); navigate("/account"); }} /></div>
          ) : (
            <>
              <p className="ac-who">Signed in as <strong>{customer.name}</strong> ({customer.email}) · <button className="linkbtn" onClick={signOut}>Not you? Sign out</button></p>
            <div className="ac-layout">
              <aside className="ac-nav">
                <button className={tab === "orders" ? "on" : ""} onClick={() => { setTab("orders"); navigate("/account"); }}>Orders</button>
                <button className={tab === "profile" ? "on" : ""} onClick={() => { setTab("profile"); navigate("/account"); }}>Profile & address</button>
                <button className={tab === "password" ? "on" : ""} onClick={() => { setTab("password"); navigate("/account"); }}>Change password</button>
                <button onClick={signOut}>Sign out</button>
              </aside>
              <div className="ac-content">
                {tab === "orders" && <Orders money={money} orderId={orderId} />}
                {tab === "profile" && <Profile customer={customer} onSaved={setCustomer} />}
                {tab === "password" && <Password />}
              </div>
            </div>
            </>
          )}
        </div>
      </section>
    </Shell>
  );
}
