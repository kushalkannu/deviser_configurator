// Website API, admin panel server, users and roles. Uses only built-in Node.js modules.
// Run:  npm run build   (after frontend changes)
//       npm start       -> site at http://localhost:4000, admin at http://localhost:4000/admin
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { defaultContent } from "../src/defaults.js";
import { unitPrice, describeSel, formatMoney } from "../src/pricing.js";
import { smtpSend } from "./mail.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, "server", "data");
const UPLOAD_DIR = path.join(ROOT, "server", "uploads");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const LEGACY_ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const DIST = path.join(ROOT, "dist");
const PUBLIC_DIR = path.join(ROOT, "public");
const BUILT_IN_DIR = path.join(PUBLIC_DIR, "products");
const ADMIN_UI = path.join(ROOT, "admin", "index.html");
const PORT = Number(process.env.PORT || 4000);
const SESSION_HOURS = 12;
const MAX_JSON = 5 * 1024 * 1024;
const MAX_IMPORT = 20 * 1024 * 1024;
const MAX_UPLOAD = 10 * 1024 * 1024;
const EMAIL = /^\S+@\S+\.\S+$/;
const USERNAME = /^[a-z0-9_.-]{3,32}$/;
const ROLES = ["administrator", "editor", "author", "customer"];
const IMAGE_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon", ".woff2": "font/woff2", ...IMAGE_TYPES };

// What each role may do
const CAN = {
  administrator: ["content", "posts", "media-upload", "media-delete", "enquiries", "shop", "orders-view", "customers", "settings", "users", "tools", "profile"],
  editor: ["content", "posts", "media-upload", "media-delete", "enquiries", "shop", "orders-view", "customers", "profile"],
  author: ["posts", "media-upload", "profile"],
  // Customer: looks after customers and orders; cannot change products, pages, settings or users
  customer: ["customers", "orders-view", "enquiries", "profile"],
};
const allowed = (role, perm) => (CAN[role] || []).includes(perm);

for (const dir of [DATA_DIR, UPLOAD_DIR, BACKUP_DIR]) fs.mkdirSync(dir, { recursive: true });

// ---------- Content ----------
let content = fs.existsSync(CONTENT_FILE) ? JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8")) : defaultContent();
function saveContent() {
  const tmp = CONTENT_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(content, null, 2));
  fs.renameSync(tmp, CONTENT_FILE);
}
const EDITABLE = Object.keys(defaultContent()).filter((k) => !["enquiries", "orders", "store", "trash", "customers"].includes(k));

// Brings older content files up to date. Each one-time step is recorded in content.migrations.
function migrate() {
  const defs = defaultContent();
  for (const key of Object.keys(defs)) if (content[key] === undefined) content[key] = defs[key];
  content.text = { ...defs.text, ...content.text };
  content.settings = { ...defs.settings, ...content.settings };
  const done = (flag) => (content.migrations = { ...(content.migrations || {}), [flag]: true });
  if (!content.migrations?.blogNav) {
    content.nav = content.nav || [];
    if (!content.nav.some((n) => n.href === "/blog")) {
      const faq = content.nav.findIndex((n) => n.href === "#faq");
      content.nav.splice(faq >= 0 ? faq + 1 : content.nav.length, 0, { label: "Blog", href: "/blog" });
    }
    done("blogNav");
  }
  if (!content.migrations?.samplePosts) {
    const have = new Set((content.posts || []).map((p) => p.id));
    content.posts = [...(content.posts || []), ...defs.posts.filter((p) => !have.has(p.id))];
    done("samplePosts");
  }
  if (!content.migrations?.homePages) {
    const havePages = new Set((content.pages || []).map((p) => p.id));
    content.pages = [...(content.pages || []), ...defs.pages.filter((p) => !havePages.has(p.id))];
    content.settings = { ...content.settings, homePageId: content.settings.homePageId || "landing", blogPageId: content.settings.blogPageId || "blog-page" };
    done("homePages");
  }
  // The About page gets the designed layout (keeps any text already written there)
  if (!content.migrations?.aboutPage) {
    const aboutDefault = defs.pages.find((p) => p.id === "about");
    content.pages = (content.pages || []).map((p) =>
      p.id === "about" ? { ...p, template: "about", about: p.about || aboutDefault?.about } : p);
    content.migrations = { ...(content.migrations || {}), aboutPage: true };
  }
  // Add "Services" to the menu once (before Blog)
  if (!content.migrations?.servicesNav) {
    content.nav = content.nav || [];
    if (!content.nav.some((n) => n.href === "/services")) {
      const blog = content.nav.findIndex((n) => n.href === "/blog");
      content.nav.splice(blog >= 0 ? blog : content.nav.length, 0, { label: "Services", href: "/services" });
    }
    content.migrations = { ...(content.migrations || {}), servicesNav: true };
  }
  // Add the new homepage and make it the homepage (once)
  if (!content.migrations?.designHome) {
    const haveDesign = (content.pages || []).some((p) => p.id === "design-home");
    if (!haveDesign) content.pages = [...(content.pages || []), ...defs.pages.filter((p) => p.id === "design-home")];
    content.settings = { ...content.settings, homePageId: "design-home" };
    content.migrations = { ...(content.migrations || {}), designHome: true };
  }
  // Remove the one-page section links from the menu, and add the Contact us page (once)
  if (!content.migrations?.navClean) {
    content.nav = (content.nav || []).filter((n) => !String(n.href).startsWith("#"));
    if (String(content.text.navCtaHref).startsWith("#")) content.text.navCtaHref = defs.text.navCtaHref;
    content.migrations = { ...(content.migrations || {}), navClean: true };
  }
  if (!content.migrations?.contactPage) {
    if (!(content.pages || []).some((p) => p.id === "contact-page")) content.pages = [...(content.pages || []), ...defs.pages.filter((p) => p.id === "contact-page")];
    content.migrations = { ...(content.migrations || {}), contactPage: true };
  }
  // Shop: add the test products and shop details, and the Shop link in the header (once)
  if (!content.migrations?.shopDemo) {
    content.products = (content.products || []).map((p) => (p.shop ? p : { ...p, shop: defs.products.find((d) => d.slug === p.slug)?.shop || { enabled: false } }));
    const haveProducts = new Set(content.products.map((p) => p.slug));
    content.products = [...content.products, ...defs.products.filter((d) => !haveProducts.has(d.slug))];
    content.headerMenu = content.headerMenu || [];
    if (!content.headerMenu.some((n) => n.href === "/shop")) {
      const sv = content.headerMenu.findIndex((n) => n.href === "/services");
      content.headerMenu.splice(sv >= 0 ? sv + 1 : content.headerMenu.length, 0, { label: "Shop", href: "/shop" });
    }
    content.migrations = { ...(content.migrations || {}), shopDemo: true };
  }
  // Store: copy the shipping, tax and payment settings from earlier versions into the store (once)
  if (!content.migrations?.storeV2) {
    const st = content.store || defs.store;
    const s0 = content.settings;
    const india = st.shippingZones.find((z) => z.id === "z-india");
    if (india && s0.shippingFee !== undefined) {
      india.methods = india.methods.map((m) => (m.type === "flat" ? { ...m, cost: s0.shippingFee } : m.type === "free" ? { ...m, minOrder: s0.freeShippingAbove ?? m.minOrder } : m));
    }
    if (s0.taxRate) st.taxRules = st.taxRules.map((t) => ({ ...t, rate: s0.taxRate, enabled: true }));
    st.payments = st.payments.map((p) => (p.id === "cod" ? { ...p, enabled: s0.paymentCod ?? p.enabled } : p.id === "bank" ? { ...p, enabled: s0.paymentBank ?? p.enabled, instructions: s0.bankDetails || p.instructions } : p));
    content.store = st;
    content.migrations = { ...(content.migrations || {}), storeV2: true };
  }
  // My Account opens the website's own account page (once)
  if (!content.migrations?.accountPage) {
    const acc = (list) => (list || []).map((n) => (String(n.href).includes("my-account") ? { label: n.label, href: "/account" } : n));
    content.headerMenu = acc(content.headerMenu);
    content.footerMenu = acc(content.footerMenu);
    content.migrations = { ...(content.migrations || {}), accountPage: true };
  }
  // Page addresses: /page/about becomes /about in the saved menus (once)
  if (!content.migrations?.pageUrls) {
    const fix = (list) => (list || []).map((n) => ({ ...n, href: String(n.href).startsWith("/page/") ? String(n.href).replace(/^\/page\//, "/") : n.href }));
    content.headerMenu = fix(content.headerMenu);
    content.footerMenu = fix(content.footerMenu);
    content.migrations = { ...(content.migrations || {}), pageUrls: true };
  }
  // Customers created before usernames existed get one from their email (once)
  // Checks every account on start-up (safe to repeat)
  if ((content.customers || []).some((c) => !c.username)) {
    content.customers = (content.customers || []).map((c) => {
      if (c.username) return c;
      const others = content.customers.filter((x) => x.username && x.id !== c.id).map((x) => x.username);
      const base = String(c.email || "customer").split("@")[0].toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 28) || "customer";
      let name = base.length >= 3 ? base : base + "user", n = 1;
      while (others.includes(name)) name = base.slice(0, 26) + (++n);
      return { ...c, username: name };
    });
  }
  // Posts saved before authors existed belong to the administrator
  content.posts = (content.posts || []).map((p) => (p.author ? p : { ...p, author: "admin" }));
  for (const p of content.products || []) {
    if (typeof p.img === "string" && p.img.startsWith("/products/") && p.img.endsWith(".jpg")) {
      const jpg = path.join(PUBLIC_DIR, p.img);
      if (!fs.existsSync(jpg) && fs.existsSync(jpg.replace(/\.jpg$/, ".svg"))) p.img = p.img.replace(/\.jpg$/, ".svg");
    }
  }
  saveContent();
}
migrate();

// ---------- Users and passwords ----------
function hashPassword(pw, salt = crypto.randomBytes(16).toString("hex")) {
  return { salt, hash: crypto.scryptSync(String(pw), salt, 64).toString("hex") };
}
function checkPassword(pw, rec) {
  if (!rec) return false;
  const h = crypto.scryptSync(String(pw || ""), rec.salt, 64);
  const ref = Buffer.from(rec.hash, "hex");
  return ref.length === h.length && crypto.timingSafeEqual(h, ref);
}
function loadUsers() {
  if (fs.existsSync(USERS_FILE)) return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  // First run, or an install from before users existed: the existing admin password becomes the administrator account
  let legacy = fs.existsSync(LEGACY_ADMIN_FILE) ? JSON.parse(fs.readFileSync(LEGACY_ADMIN_FILE, "utf8")) : null;
  if (!legacy) {
    const pw = process.env.ADMIN_PASSWORD || "admin123";
    legacy = hashPassword(pw);
    console.log(process.env.ADMIN_PASSWORD ? "Admin account created from ADMIN_PASSWORD." : "Admin account created with the default password 'admin123'. Change it in Settings.");
  }
  return [{ username: "admin", name: "Administrator", email: "", role: "administrator", salt: legacy.salt, hash: legacy.hash, created: new Date().toISOString() }];
}
let users = loadUsers();
function saveUsers() {
  const tmp = USERS_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(users, null, 2));
  fs.renameSync(tmp, USERS_FILE);
}
saveUsers();
const publicUser = (u) => ({ username: u.username, name: u.name, email: u.email, role: u.role, created: u.created });

// ---------- Sessions ----------
const sessions = new Map();
function newSession(username) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { username, expires: Date.now() + SESSION_HOURS * 3600e3 });
  return token;
}
function bearer(req) {
  const h = req.headers.authorization || "";
  return h.startsWith("Bearer ") ? h.slice(7) : "";
}
function session(req) {
  const token = bearer(req);
  const s = sessions.get(token);
  if (!s) return null;
  if (s.expires < Date.now()) { sessions.delete(token); return null; }
  const u = users.find((x) => x.username === s.username);
  if (!u) return null;
  return { token, username: u.username, name: u.name, role: u.role };
}

// ---------- Helpers ----------
function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error("File is too large."), { status: 413 })); req.destroy(); }
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
async function readJson(req, limit = MAX_JSON) {
  const buf = await readBody(req, limit);
  try { return JSON.parse(buf.toString("utf8") || "{}"); }
  catch { throw Object.assign(new Error("Invalid JSON."), { status: 400 }); }
}
function sendFile(res, file) {
  const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  fs.createReadStream(file).pipe(res);
}
function safeJoin(base, rel) {
  const full = path.resolve(base, "." + path.sep + rel);
  return full.startsWith(path.resolve(base) + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile() ? full : null;
}
// Returns the signed-in user if allowed to use this permission, otherwise sends an error and returns null
function need(req, res, perm) {
  const s = session(req);
  if (!s) { sendJson(res, 401, { error: "Please log in." }); return null; }
  if (perm && !allowed(s.role, perm)) { sendJson(res, 403, { error: "Your role does not allow this." }); return null; }
  return s;
}

// ---------- Media ----------
// Every image in the public folder (products, services and anything added later), plus uploads
function walkImages(dir, base = "") {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    if (f.startsWith(".")) continue;
    const full = path.join(dir, f);
    const rel = base ? base + "/" + f : f;
    const st = fs.statSync(full);
    if (st.isDirectory()) out.push(...walkImages(full, rel));
    else if (IMAGE_TYPES[path.extname(f).toLowerCase()]) out.push({ rel, full, st });
  }
  return out;
}
function listMedia() {
  const items = [];
  for (const f of walkImages(PUBLIC_DIR)) {
    items.push({ url: "/" + f.rel, name: path.basename(f.rel), size: f.st.size, date: f.st.mtime.toISOString(), source: "Built-in" });
  }
  for (const f of walkImages(UPLOAD_DIR)) {
    items.push({ url: "/uploads/" + f.rel, name: f.rel, size: f.st.size, date: f.st.mtime.toISOString(), source: "Uploaded" });
  }
  return items;
}
// Friendly places where a file is used
function usesOf(url) {
  const hits = [];
  const walk = (v, p) => {
    if (typeof v === "string") { if (v === url) hits.push(p); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, p ? `${p}.${k}` : k);
  };
  for (const [k, v] of Object.entries(content)) if (k !== "enquiries") walk(v, k);
  return hits.map((p) => {
    let m;
    if ((m = p.match(/^products\[(\d+)\]\.img$/))) return `Product: ${content.products[m[1]]?.name || "?"} (featured image)`;
    if ((m = p.match(/^pages\[(\d+)\]\.image$/))) return `Page: ${content.pages[m[1]]?.title || "?"} (featured image)`;
    if ((m = p.match(/^posts\[(\d+)\]\.image$/))) return `Post: ${content.posts[m[1]]?.title || "?"} (featured image)`;
    if ((m = p.match(/^services\[(\d+)\]\.image$/))) return `Service: ${content.services[m[1]]?.title || "?"} (image)`;
    if (p === "settings.logoUrl") return "Site logo";
    return p;
  });
}

// ---------- Tools: site health ----------
function folderInfo(dir) {
  if (!fs.existsSync(dir)) return { count: 0, bytes: 0 };
  let count = 0, bytes = 0;
  for (const f of fs.readdirSync(dir)) {
    if (f.startsWith(".")) continue;
    const st = fs.statSync(path.join(dir, f));
    if (st.isFile()) { count++; bytes += st.size; }
  }
  return { count, bytes };
}
function writable(dir) {
  try { fs.accessSync(dir, fs.constants.W_OK); return true; } catch { return false; }
}
function siteHealth() {
  const published = (list) => (list || []).filter((x) => x.status === "published").length;
  const disk = (() => {
    try { const s = fs.statfsSync(ROOT); return { freeBytes: s.bavail * s.bsize, totalBytes: s.blocks * s.bsize }; }
    catch { return null; }
  })();
  const contentStat = fs.existsSync(CONTENT_FILE) ? fs.statSync(CONTENT_FILE) : null;
  const indexStat = fs.existsSync(path.join(DIST, "index.html")) ? fs.statSync(path.join(DIST, "index.html")) : null;
  const addresses = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === "IPv4" && !i.internal).map((i) => i.address);
  const defaultPassword = (() => {
    const admin = users.find((u) => u.role === "administrator");
    return !!admin && checkPassword("admin123", admin);
  })();
  return {
    server: {
      node: process.version,
      platform: `${os.type()} ${os.release()} (${os.arch()})`,
      port: PORT,
      uptimeMinutes: Math.round(process.uptime() / 60),
      processId: process.pid,
      projectFolder: ROOT,
      environment: process.env.NODE_ENV || "not set",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      memoryUsedMb: Math.round(process.memoryUsage().rss / 1048576),
    },
    machine: {
      hostname: os.hostname(),
      cpuCores: os.cpus().length,
      memoryTotalMb: Math.round(os.totalmem() / 1048576),
      memoryFreeMb: Math.round(os.freemem() / 1048576),
      load: os.loadavg().map((n) => n.toFixed(2)),
      diskFreeGb: disk ? (disk.freeBytes / 1073741824).toFixed(1) : "unknown",
      diskTotalGb: disk ? (disk.totalBytes / 1073741824).toFixed(1) : "unknown",
      addresses,
    },
    files: {
      dataFolderWritable: writable(DATA_DIR),
      uploadsFolderWritable: writable(UPLOAD_DIR),
      contentFileKb: contentStat ? Math.round(contentStat.size / 1024) : 0,
      contentSavedAt: contentStat ? contentStat.mtime.toISOString() : "never",
      uploads: folderInfo(UPLOAD_DIR),
      backups: folderInfo(BACKUP_DIR),
      builtInImages: folderInfo(BUILT_IN_DIR),
    },
    site: {
      built: !!indexStat,
      builtAt: indexStat ? indexStat.mtime.toISOString() : "not built (run npm run build)",
      discourageSearch: !!content.settings.discourageSearch,
      homePageId: content.settings.homePageId || "built-in",
      blogPageId: content.settings.blogPageId || "/blog",
    },
    content: {
      products: (content.products || []).length,
      pagesPublished: published(content.pages),
      pagesDraft: (content.pages || []).length - published(content.pages),
      postsPublished: published(content.posts),
      postsDraft: (content.posts || []).length - published(content.posts),
      optionSets: (content.optionSets || []).length,
      enquiries: (content.enquiries || []).length,
      users: users.length,
    },
    security: {
      defaultAdminPassword: defaultPassword,
      signedInSessions: [...sessions.values()].filter((s) => s.expires > Date.now()).length,
      sessionHours: SESSION_HOURS,
      adminCount: users.filter((u) => u.role === "administrator").length,
    },
  };
}

// ---------- Customer accounts (My Account on the website) ----------
// A customer account for an admin team member, created the first time they sign in on the website
function customerForTeamUser(u) {
  const email = (u.email || `${u.username}@team.local`).toLowerCase();
  const existing = (content.customers || []).find((c) => c.username === u.username || c.email === email);
  if (existing) return existing;
  // No password is copied: team members always sign in with the password set in the admin
  const c = { id: crypto.randomUUID(), username: uniqueUsername(u.username), name: u.name || u.username, email, phone: "", address: {}, created: new Date().toISOString(), teamUser: u.username };
  content.customers = [...(content.customers || []), c];
  saveContent();
  return c;
}
function uniqueUsername(base) {
  const clean = String(base || "customer").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 28) || "customer";
  let name = clean.length >= 3 ? clean : clean + "user";
  let n = 1;
  while ((content.customers || []).some((c) => c.username === name)) name = clean.slice(0, 26) + (++n);
  return name;
}
const customerSessions = new Map();
function custSession(req) {
  const token = bearer(req);
  const s = customerSessions.get(token);
  if (!s) return null;
  if (s.expires < Date.now()) { customerSessions.delete(token); return null; }
  const c = (content.customers || []).find((x) => x.id === s.id);
  return c ? { token, ...c } : null;
}
const publicCustomer = (c) => ({ id: c.id, username: c.username || "", name: c.name, email: c.email, phone: c.phone || "", address: c.address || {}, created: c.created });
function startCustomerSession(id) {
  const token = crypto.randomBytes(32).toString("hex");
  customerSessions.set(token, { id, expires: Date.now() + 30 * 24 * 3600e3 });
  return token;
}
function needCustomer(req, res) {
  const c = custSession(req);
  if (!c) { sendJson(res, 401, { error: "Please sign in to see your account." }); return null; }
  return c;
}
function orderSummary(o) {
  return { id: o.id, number: o.number, date: o.date, status: o.status, total: o.total, currency: o.currency, items: o.items.map((i) => ({ name: i.name, qty: i.qty, lineTotal: i.lineTotal, summary: i.summary })) };
}

// Things that go to the Trash when they are deleted, and the field that identifies each one
const TRASHABLE = { pages: "id", posts: "id", services: "id", products: "slug" };
const trashAllowed = (role, type) => (type === "posts" ? allowed(role, "posts") : allowed(role, "content"));
function moveRemovedToTrash(key, previous) {
  const idf = TRASHABLE[key];
  const now = new Date().toISOString();
  const current = content[key] || [];
  for (const old of previous) {
    if (!current.some((n) => n[idf] === old[idf])) {
      content.trash = [{ id: crypto.randomUUID(), type: key, deletedAt: now, item: old }, ...(content.trash || [])];
    }
  }
}

// Page addresses that the site already uses for other things
const RESERVED_SLUGS = ["admin", "api", "uploads", "products", "services", "blog", "shop", "cart", "checkout", "wishlist", "order", "demo", "page", "smart-configurator", "robots.txt"];
function validatePageSlugs(pages) {
  const saved = new Map((content.pages || []).map((p) => [p.id, p.slug]));
  const seen = new Set();
  for (const p of pages) {
    const slug = String(p.slug || "");
    // Only a new or changed address is checked, so saving or deleting other pages always works
    if (saved.get(p.id) !== slug) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw httpError(400, `The address for "${p.title}" can only use lowercase letters, numbers and dashes.`);
      if (RESERVED_SLUGS.includes(slug)) throw httpError(400, `"${slug}" is used by the website. Choose another address for "${p.title}".`);
    }
    if (seen.has(slug)) throw httpError(400, `Two pages use the address "${slug}". Each page needs its own.`);
    seen.add(slug);
  }
}

// ---------- Shop: shipping, tax, coupons, quotes ----------
const httpError = (status, message) => Object.assign(new Error(message), { status });
// Keeps only valid choices for a product, so nothing unexpected reaches the price calculation
function sanitizeSel(cfg, raw) {
  const r = raw || {};
  const groups = {};
  for (const g of cfg.groups || []) {
    const i = r.groups?.[g.key];
    if (Number.isInteger(i) && i >= 0 && i < g.options.length) groups[g.key] = i;
    else if (g.required) throw httpError(400, `Please choose ${g.label}`);
    else groups[g.key] = null;
  }
  const extras = (cfg.extras || []).map((_, i) => r.extras?.[i] === true);
  const text = cfg.text ? String(r.text || "").trim().slice(0, cfg.text.max || 30) : "";
  let length;
  if (cfg.length) {
    const n = Number(r.length);
    length = Number.isFinite(n) && n >= 0 && n <= (cfg.length.max || 1000) ? n : cfg.length.default;
  }
  return { groups, extras, text, length };
}
const storeData = () => content.store;
// A zone or tax rule applies when the country, state and postcode prefix all match (empty list = any)
function ruleMatches(rule, addr) {
  const country = String(addr.country || "IN").toUpperCase();
  const countries = (rule.countries || []).map((c) => c.toUpperCase());
  if (!countries.includes("*") && !countries.includes(country)) return false;
  if ((rule.states || []).length && !rule.states.map((s) => s.toLowerCase()).includes(String(addr.state || "").toLowerCase())) return false;
  if ((rule.postcodes || []).length && !rule.postcodes.some((pc) => String(addr.pincode || "").startsWith(pc))) return false;
  return true;
}
function shippingOptions(addr, subtotal) {
  const zone = (storeData().shippingZones || []).find((z) => z.enabled !== false && ruleMatches(z, addr));
  if (!zone) return [];
  return (zone.methods || [])
    .filter((m) => m.enabled !== false && (m.type !== "free" || subtotal >= (m.minOrder || 0)))
    .map((m) => ({ id: m.id, label: m.label, type: m.type, cost: m.type === "free" ? 0 : Number(m.cost) || 0 }));
}
function taxRateFor(addr) {
  const rule = (storeData().taxRules || []).find((t) => t.enabled !== false && ruleMatches(t, addr));
  return rule ? Number(rule.rate) || 0 : 0;
}
function couponFor(code, subtotal) {
  if (!String(code || "").trim()) return null;
  const c = (storeData().coupons || []).find((x) => x.enabled !== false && x.code.toUpperCase() === String(code).trim().toUpperCase());
  if (!c) throw httpError(400, "That coupon code is not valid.");
  if (c.expires && new Date(c.expires) < new Date(new Date().toDateString())) throw httpError(400, "That coupon has expired.");
  if (c.usageLimit && (c.used || 0) >= c.usageLimit) throw httpError(400, "That coupon has been used up.");
  if (subtotal < (c.minOrder || 0)) throw httpError(400, `This coupon needs an order of at least ${c.minOrder}.`);
  return c;
}
// Checks the cart against the products, then works out the totals (same rules for the quote and the order)
function computeQuote({ items, address, shippingId, couponCode }) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length || list.length > 50) throw httpError(400, "Your cart is empty.");
  const lines = [];
  const need = {};
  for (const it of list) {
    const product = (content.products || []).find((x) => x.slug === it.slug && x.shop?.enabled);
    if (!product) throw httpError(400, "One of the products in your cart is no longer available.");
    const qty = Math.floor(Number(it.qty));
    if (!(qty >= 1 && qty <= 99)) throw httpError(400, "Quantities must be between 1 and 99.");
    const sel = sanitizeSel(product.config || {}, it.sel);
    const unit = unitPrice(product.config || {}, sel);
    need[product.slug] = (need[product.slug] || 0) + qty;
    if (product.shop.stock !== null && product.shop.stock !== undefined && need[product.slug] > product.shop.stock) {
      throw httpError(409, `Sorry, there is not enough stock of ${product.name}.`);
    }
    lines.push({ slug: product.slug, name: product.name, qty, unitPrice: unit, lineTotal: unit * qty, summary: describeSel(product.config || {}, sel) });
  }
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const coupon = couponFor(couponCode, subtotal);
  const discount = !coupon ? 0 : coupon.type === "percent" ? Math.round((subtotal * coupon.amount) / 100) : Math.min(Number(coupon.amount) || 0, subtotal);
  const addr = address || {};
  const options = shippingOptions(addr, subtotal);
  const shipping = options.find((o) => o.id === shippingId) || options[0] || null;
  const taxable = Math.max(0, subtotal - discount);
  const taxRate = taxRateFor(addr);
  const tax = Math.round((taxable * taxRate) / 100);
  const shippingCost = shipping ? shipping.cost : 0;
  return {
    lines, need, subtotal, discount, coupon, couponCode: coupon ? coupon.code : "",
    shippingOptions: options, shipping, taxRate, tax,
    total: taxable + shippingCost + tax, currency: content.settings.currency,
  };
}

// ---------- Email ----------
const fillTemplate = (text, vars) => String(text || "").replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
function orderVars(order) {
  const money = (n) => formatMoney(n, content.settings);
  const a = order.address || {};
  const pay = (storeData().payments || []).find((p) => p.id === order.payment);
  return {
    order_number: order.number,
    customer_name: order.customer.name,
    customer_email: order.customer.email,
    status: order.status,
    total: money(order.total),
    subtotal: money(order.subtotal),
    shipping: order.shipping === 0 ? "Free" : money(order.shipping || 0),
    payment: order.paymentTitle || (pay ? pay.title : order.payment),
    payment_instructions: order.paymentInstructions || "",
    items: order.items.map((i) => `- ${i.name} × ${i.qty}: ${money(i.lineTotal)}${i.summary?.length ? " (" + i.summary.join(", ") + ")" : ""}`).join("\n"),
    address: [a.line, a.city, a.state, a.pincode, a.country].filter(Boolean).join(", "),
    store_name: content.settings.brandName,
  };
}
function logEmail(entry) {
  storeData().emailLog = [entry, ...(storeData().emailLog || [])].slice(0, 200);
  saveContent();
}
// Sends one email. Never throws: the result is written to the email log.
async function deliver(to, subject, text) {
  const smtp = storeData().smtp || {};
  const from = storeData().emails?.fromEmail;
  const base = { date: new Date().toISOString(), to, subject };
  if (!to) return { ok: false, error: "No recipient address" };
  if (!smtp.host || !from) {
    logEmail({ ...base, status: "skipped", error: "Email server (SMTP) is not set up yet" });
    return { ok: false, error: "The email server (SMTP) is not set up yet. Fill in the details under Store > Email server." };
  }
  try {
    await smtpSend(smtp, { fromName: storeData().emails.fromName, from, to, subject, text });
    logEmail({ ...base, status: "sent" });
    return { ok: true };
  } catch (err) {
    logEmail({ ...base, status: "failed", error: err.message });
    return { ok: false, error: err.message };
  }
}
// Sends a customer or admin email from a template, if the template is switched on
function sendTemplate(key, order, to) {
  const t = (storeData().emails?.templates || {})[key];
  if (!t || !t.enabled || !to) return;
  const vars = orderVars(order);
  return deliver(to, fillTemplate(t.subject, vars), fillTemplate(t.body, vars));
}

// ---------- API ----------
async function api(req, res, url) {
  const p = url.pathname;
  const m = req.method;

  // Public
  if (p === "/api/content" && m === "GET") {
    const { enquiries, orders, store, trash, customers, ...pub } = content;
    return sendJson(res, 200, pub);
  }
  if (p === "/api/enquiries" && m === "POST") {
    const body = await readJson(req);
    if (!body.name || !EMAIL.test(body.email || "")) return sendJson(res, 400, { error: "Name and a valid email are required" });
    const entry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      type: String(body.type || "enquiry").slice(0, 40),
      name: String(body.name).slice(0, 200),
      email: String(body.email).slice(0, 200),
      product: String(body.product || "").slice(0, 200),
      details: JSON.stringify(body).slice(0, 5000),
    };
    content.enquiries = [entry, ...(content.enquiries || [])].slice(0, 1000);
    saveContent();
    return sendJson(res, 201, { ok: true });
  }

  // Customer accounts
  if (p === "/api/account/register" && m === "POST") {
    const body = await readJson(req);
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    if (!name) return sendJson(res, 400, { error: "Please enter your name." });
    if (!EMAIL.test(email)) return sendJson(res, 400, { error: "Please enter a valid email." });
    if (!body.password || String(body.password).length < 8) return sendJson(res, 400, { error: "Password must be at least 8 characters." });
    if ((content.customers || []).some((c) => c.email === email)) return sendJson(res, 409, { error: "An account with this email already exists. Sign in instead." });
    let username = String(body.username || "").trim().toLowerCase();
    if (username && !USERNAME.test(username)) return sendJson(res, 400, { error: "Username: 3–32 letters, numbers, dots, dashes or underscores." });
    if (!username) username = uniqueUsername(email.split("@")[0]);
    if ((content.customers || []).some((c) => c.username === username)) return sendJson(res, 409, { error: "That username is already taken. Please choose another." });
    const customer = { id: crypto.randomUUID(), username, name: name.slice(0, 120), email, phone: String(body.phone || "").slice(0, 40), address: {}, created: new Date().toISOString(), ...hashPassword(body.password) };
    content.customers = [...(content.customers || []), customer];
    // Earlier orders placed with the same email now show in the new account
    for (const o of content.orders || []) if (!o.customerId && String(o.customer?.email || "").toLowerCase() === email) o.customerId = customer.id;
    saveContent();
    return sendJson(res, 201, { token: startCustomerSession(customer.id), customer: publicCustomer(customer) });
  }
  if (p === "/api/account/login" && m === "POST") {
    const body = await readJson(req);
    const login = String(body.login || body.email || body.username || "").trim().toLowerCase();
    const c = (content.customers || []).find((x) => x.email === login || x.username === login);
    // Admin team accounts can also sign in here, with the same username or email and password
    const team = users.find((u) => u.username === login || (u.email && u.email.toLowerCase() === login));
    if (c && !c.teamUser && checkPassword(body.password, c)) return sendJson(res, 200, { token: startCustomerSession(c.id), customer: publicCustomer(c) });
    if (team && checkPassword(body.password, team)) {
      const linked = customerForTeamUser(team);
      return sendJson(res, 200, { token: startCustomerSession(linked.id), customer: publicCustomer(linked) });
    }
    if (!c && !team) return sendJson(res, 401, { error: "No account found for that email or username." });
    return sendJson(res, 401, { error: "Wrong password. Check it and try again, or use Forgot your password." });
  }
  if (p === "/api/account/logout" && m === "POST") {
    customerSessions.delete(bearer(req));
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/account/me" && m === "GET") {
    const c = needCustomer(req, res); if (!c) return;
    return sendJson(res, 200, publicCustomer(c));
  }
  if (p === "/api/account/me" && m === "PUT") {
    const c = needCustomer(req, res); if (!c) return;
    const body = await readJson(req);
    const target = content.customers.find((x) => x.id === c.id);
    if (body.name !== undefined) target.name = String(body.name).trim().slice(0, 120) || target.name;
    if (body.phone !== undefined) target.phone = String(body.phone).slice(0, 40);
    if (body.address !== undefined) {
      const a = body.address || {};
      target.address = { line: String(a.line || "").slice(0, 200), city: String(a.city || "").slice(0, 100), state: String(a.state || "").slice(0, 100), pincode: String(a.pincode || "").slice(0, 10), country: String(a.country || "IN").slice(0, 2).toUpperCase() };
    }
    saveContent();
    return sendJson(res, 200, publicCustomer(target));
  }
  if (p === "/api/account/password" && m === "POST") {
    const c = needCustomer(req, res); if (!c) return;
    const body = await readJson(req);
    const target = content.customers.find((x) => x.id === c.id);
    if (target.teamUser) return sendJson(res, 400, { error: "Admin team accounts change their password in the admin panel." });
    if (!checkPassword(body.current, target)) return sendJson(res, 401, { error: "Your current password is wrong." });
    if (!body.next || String(body.next).length < 8) return sendJson(res, 400, { error: "New password must be at least 8 characters." });
    Object.assign(target, hashPassword(body.next));
    saveContent();
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/account/orders" && m === "GET") {
    const c = needCustomer(req, res); if (!c) return;
    return sendJson(res, 200, (content.orders || []).filter((o) => o.customerId === c.id).map(orderSummary));
  }
  let am = p.match(/^\/api\/account\/orders\/([\w-]+)$/);
  if (am && m === "GET") {
    const c = needCustomer(req, res); if (!c) return;
    const o = (content.orders || []).find((x) => x.id === am[1] && x.customerId === c.id);
    if (!o) return sendJson(res, 404, { error: "Order not found." });
    return sendJson(res, 200, { ...orderSummary(o), subtotal: o.subtotal, discount: o.discount || 0, couponCode: o.couponCode || "", shipping: o.shipping, shippingLabel: o.shippingLabel || "", tax: o.tax, address: o.address, payment: o.paymentTitle || o.payment, notes: o.notes || "", items: o.items });
  }

  // Forgotten password: email a reset link (always answers the same way, so it cannot show who has an account)
  if (p === "/api/account/forgot" && m === "POST") {
    const body = await readJson(req);
    const email = String(body.email || "").trim().toLowerCase();
    const c = (content.customers || []).find((x) => x.email === email && !x.teamUser);
    if (c) {
      const token = crypto.randomBytes(24).toString("hex");
      c.reset = { token, expires: Date.now() + 60 * 60e3 };
      saveContent();
      const base = `${req.headers["x-forwarded-proto"] || "http"}://${req.headers.host}`;
      deliver(c.email, "Reset your password",
        `Hi ${c.name},\n\nTo choose a new password, open this link within one hour:\n${base}/account/reset/${token}\n\nIf you did not ask for this, you can ignore this email.\n\n${content.settings.brandName}`);
    }
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/account/reset" && m === "POST") {
    const body = await readJson(req);
    const c = (content.customers || []).find((x) => !x.teamUser && x.reset && x.reset.token === String(body.token || "") && x.reset.expires > Date.now());
    if (!c) return sendJson(res, 400, { error: "This reset link has expired or is not valid. Please request a new one." });
    if (!body.password || String(body.password).length < 8) return sendJson(res, 400, { error: "Password must be at least 8 characters." });
    Object.assign(c, hashPassword(body.password));
    delete c.reset;
    saveContent();
    return sendJson(res, 200, { token: startCustomerSession(c.id), customer: publicCustomer(c) });
  }

  if (p === "/api/payment-methods" && m === "GET") {
    return sendJson(res, 200, (storeData().payments || []).filter((x) => x.enabled).map((x) => ({ id: x.id, title: x.title, description: x.description })));
  }
  if (p === "/api/checkout/quote" && m === "POST") {
    const body = await readJson(req);
    try {
      const q = computeQuote({ items: body.items, address: body.address, shippingId: body.shippingId, couponCode: body.coupon });
      return sendJson(res, 200, {
        lines: q.lines.map((l) => ({ name: l.name, qty: l.qty, lineTotal: l.lineTotal, summary: l.summary })),
        subtotal: q.subtotal, discount: q.discount, coupon: q.couponCode,
        shippingOptions: q.shippingOptions, shipping: q.shipping, taxRate: q.taxRate, tax: q.tax, total: q.total, currency: q.currency,
      });
    } catch (err) {
      return sendJson(res, err.status || 400, { error: err.message });
    }
  }
  if (p === "/api/orders" && m === "POST") {
    const body = await readJson(req);
    const cust = body.customer || {};
    const addr = body.address || {};
    if (!String(cust.name || "").trim()) return sendJson(res, 400, { error: "Please enter your name." });
    if (!EMAIL.test(cust.email || "")) return sendJson(res, 400, { error: "Please enter a valid email." });
    if (!String(addr.line || "").trim() || !String(addr.city || "").trim() || !/^\d{4,10}$/.test(String(addr.pincode || "").trim())) {
      return sendJson(res, 400, { error: "Please complete your delivery address." });
    }
    const pay = (storeData().payments || []).find((x) => x.id === body.payment && x.enabled);
    if (!pay) return sendJson(res, 400, { error: "Please choose a payment method." });
    let q;
    try {
      q = computeQuote({ items: body.items, address: addr, shippingId: body.shippingId, couponCode: body.coupon });
    } catch (err) {
      return sendJson(res, err.status || 400, { error: err.message });
    }
    if (!q.shipping) return sendJson(res, 400, { error: "We do not deliver to this address yet." });
    // Take the stock now, so two customers cannot buy the last item
    for (const [slug, n] of Object.entries(q.need)) {
      const p2 = content.products.find((x) => x.slug === slug);
      if (p2.shop.stock !== null && p2.shop.stock !== undefined) p2.shop.stock -= n;
    }
    if (q.coupon) q.coupon.used = (q.coupon.used || 0) + 1;
    const number = "TD-" + (1000 + (content.orders || []).length + 1);
    const order = {
      id: crypto.randomUUID(), number, date: new Date().toISOString(), status: "pending",
      customerId: custSession(req)?.id || null,
      customer: { name: String(cust.name).trim().slice(0, 120), email: String(cust.email).trim().slice(0, 200), phone: String(cust.phone || "").slice(0, 40) },
      address: { line: String(addr.line).slice(0, 200), city: String(addr.city).slice(0, 100), state: String(addr.state || "").slice(0, 100), pincode: String(addr.pincode).trim(), country: String(addr.country || "IN").slice(0, 100) },
      payment: pay.id, paymentTitle: pay.title, paymentInstructions: pay.instructions || "",
      shippingLabel: q.shipping.label, shipping: q.shipping.cost, shippingMethod: q.shipping.id,
      couponCode: q.couponCode, discount: q.discount, taxRate: q.taxRate,
      notes: String(body.notes || "").slice(0, 500), adminNotes: [],
      items: q.lines, subtotal: q.subtotal, tax: q.tax, total: q.total, currency: q.currency,
    };
    content.orders = [order, ...(content.orders || [])];
    saveContent();
    sendTemplate("received", order, order.customer.email);
    sendTemplate("adminNew", order, storeData().emails?.adminEmail);
    return sendJson(res, 201, { id: order.id, number: order.number, total: order.total });
  }
  let om = p.match(/^\/api\/orders\/([\w-]+)$/);
  if (om && m === "GET") {
    const o = (content.orders || []).find((x) => x.id === om[1]);
    if (!o) return sendJson(res, 404, { error: "Order not found." });
    return sendJson(res, 200, {
      number: o.number, date: o.date, status: o.status, payment: o.payment, paymentTitle: o.paymentTitle, paymentInstructions: o.paymentInstructions, currency: o.currency,
      shippingLabel: o.shippingLabel, discount: o.discount || 0, couponCode: o.couponCode || "",
      items: o.items.map((i) => ({ name: i.name, qty: i.qty, lineTotal: i.lineTotal, summary: i.summary })),
      subtotal: o.subtotal, shipping: o.shipping, tax: o.tax, total: o.total,
    });
  }

  // Sign in and out
  if (p === "/api/admin/login" && m === "POST") {
    const body = await readJson(req);
    const username = String(body.username || "admin").trim().toLowerCase();
    const user = users.find((u) => u.username === username);
    if (!checkPassword(body.password, user)) return sendJson(res, 401, { error: "Wrong username or password." });
    const token = newSession(user.username);
    return sendJson(res, 200, { token, user: publicUser(user) });
  }
  if (p === "/api/admin/logout" && m === "POST") {
    sessions.delete(bearer(req));
    return sendJson(res, 200, { ok: true });
  }

  // Signed in from here on
  const me = need(req, res, null);
  if (!me) return;

  if (p === "/api/admin/me" && m === "GET") {
    return sendJson(res, 200, { ...publicUser(users.find((u) => u.username === me.username)), permissions: CAN[me.role] });
  }

  if (p === "/api/admin/content" && m === "GET") {
    const body = { ...content };
    if (!allowed(me.role, "enquiries")) delete body.enquiries;
    if (!allowed(me.role, "shop") && !allowed(me.role, "orders-view")) delete body.orders;
    delete body.store;
    delete body.trash;
    delete body.customers;
    return sendJson(res, 200, body);
  }

  let match = p.match(/^\/api\/admin\/content\/([A-Za-z]+)$/);
  if (match && m === "PUT") {
    const key = match[1];
    const previous = Array.isArray(content[key]) ? content[key] : null;
    if (!EDITABLE.includes(key)) return sendJson(res, 404, { error: "Unknown section" });
    const perm = key === "settings" ? "settings" : key === "posts" ? "posts" : "content";
    if (!need(req, res, perm)) return;
    const body = await readJson(req, MAX_IMPORT);
    if (body.value === undefined) return sendJson(res, 400, { error: "Missing value" });
    if (key === "posts") {
      if (!Array.isArray(body.value)) return sendJson(res, 400, { error: "Posts must be a list." });
      if (me.role === "author") {
        // Authors can change only their own posts and add new ones
        const others = content.posts.filter((p) => p.author !== me.username);
        const mine = body.value
          .filter((p) => !content.posts.some((e) => e.id === p.id && e.author !== me.username))
          .map((p) => ({ ...p, author: me.username }));
        content.posts = [...others, ...mine];
      } else {
        content.posts = body.value.map((p) => ({ ...p, author: p.author || me.username }));
      }
    } else {
      if (key === "pages") {
        try {
          validatePageSlugs(body.value);
          for (const pg of body.value) {
            const embed = pg.contact?.mapEmbed || "";
            if (embed && !/^https:\/\/(www\.google\.com\/maps|maps\.google\.com)\//.test(embed)) {
              throw httpError(400, `The map link for "${pg.title}" must be a Google Maps link (it starts with https://www.google.com/maps).`);
            }
          }
        } catch (err) { return sendJson(res, err.status || 400, { error: err.message }); }
      }
      content[key] = body.value;
    }
    if (TRASHABLE[key] && previous) moveRemovedToTrash(key, previous);
    saveContent();
    return sendJson(res, 200, { ok: true });
  }

  om = p.match(/^\/api\/admin\/orders\/([\w-]+)$/);
  if (om && m === "PUT") {
    if (!need(req, res, "shop")) return;
    const body = await readJson(req);
    const order = (content.orders || []).find((x) => x.id === om[1]);
    if (!order) return sendJson(res, 404, { error: "Order not found." });
    if (body.status !== undefined) {
      const statuses = ["pending", "processing", "shipped", "delivered", "cancelled", "refunded"];
      if (!statuses.includes(body.status)) return sendJson(res, 400, { error: "Unknown status." });
      // Cancelling gives the stock back; reinstating the order takes it again
      const wasCancelled = order.status === "cancelled";
      const nowCancelled = body.status === "cancelled";
      if (wasCancelled !== nowCancelled) {
        for (const it of order.items) {
          const p2 = content.products.find((x) => x.slug === it.slug);
          if (p2 && p2.shop.stock !== null && p2.shop.stock !== undefined) p2.shop.stock += nowCancelled ? it.qty : -it.qty;
        }
      }
      const changed = order.status !== body.status;
      order.status = body.status;
      if (changed) sendTemplate(body.status, order, order.customer.email);
    }
    if (body.adminNote && String(body.adminNote).trim()) {
      order.adminNotes = [{ date: new Date().toISOString(), text: String(body.adminNote).trim().slice(0, 1000) }, ...(order.adminNotes || [])];
    }
    if (body.resend) sendTemplate(order.status === "pending" ? "received" : order.status, order, order.customer.email);
    saveContent();
    return sendJson(res, 200, { ok: true });
  }

  // Customers (admin)
  if (p === "/api/admin/customers" && m === "GET") {
    if (!need(req, res, "customers")) return;
    const orders = content.orders || [];
    return sendJson(res, 200, (content.customers || []).map((c) => {
      const mine = orders.filter((o) => o.customerId === c.id);
      const spent = mine.filter((o) => o.status !== "cancelled" && o.status !== "refunded").reduce((s, o) => s + o.total, 0);
      return { id: c.id, username: c.username || "", name: c.name, email: c.email, phone: c.phone || "", created: c.created, orders: mine.length, spent };
    }));
  }
  let cm = p.match(/^\/api\/admin\/customers\/([\w-]+)$/);
  if (cm && m === "DELETE") {
    if (!need(req, res, "shop")) return;
    if (!(content.customers || []).some((c) => c.id === cm[1])) return sendJson(res, 404, { error: "Customer not found." });
    content.customers = content.customers.filter((c) => c.id !== cm[1]);
    // Their orders stay for the records, but are no longer linked to an account
    for (const o of content.orders || []) if (o.customerId === cm[1]) o.customerId = null;
    saveContent();
    return sendJson(res, 200, { ok: true });
  }

  // Trash: list, restore, delete permanently, empty
  if (p === "/api/admin/trash" && m === "GET") {
    return sendJson(res, 200, (content.trash || []).filter((t) => trashAllowed(me.role, t.type)).map((t) => ({
      id: t.id, type: t.type, deletedAt: t.deletedAt,
      title: t.item.title || t.item.name || "(no title)", address: t.item.slug || "",
    })));
  }
  if (p === "/api/admin/trash/empty" && m === "POST") {
    const body = await readJson(req);
    if (!trashAllowed(me.role, body.type)) return sendJson(res, 403, { error: "Your role does not allow this." });
    content.trash = (content.trash || []).filter((t) => t.type !== body.type);
    saveContent();
    return sendJson(res, 200, { ok: true });
  }
  let tm = p.match(/^\/api\/admin\/trash\/([\w-]+)(\/restore)?$/);
  if (tm && m === "POST" && tm[2]) {
    const entry = (content.trash || []).find((t) => t.id === tm[1]);
    if (!entry) return sendJson(res, 404, { error: "This item is no longer in the trash." });
    if (!trashAllowed(me.role, entry.type)) return sendJson(res, 403, { error: "Your role does not allow this." });
    const idf = TRASHABLE[entry.type];
    if ((content[entry.type] || []).some((x) => x[idf] === entry.item[idf])) {
      return sendJson(res, 409, { error: "Another item already uses this name or address. Rename or delete that item first." });
    }
    if (entry.type === "pages") {
      try { validatePageSlugs([...content.pages, entry.item]); } catch (err) { return sendJson(res, err.status || 400, { error: err.message }); }
    }
    content[entry.type] = [...(content[entry.type] || []), entry.item];
    content.trash = content.trash.filter((t) => t.id !== entry.id);
    saveContent();
    return sendJson(res, 200, { ok: true });
  }
  if (tm && m === "DELETE" && !tm[2]) {
    const entry = (content.trash || []).find((t) => t.id === tm[1]);
    if (!entry) return sendJson(res, 404, { error: "This item is no longer in the trash." });
    if (!trashAllowed(me.role, entry.type)) return sendJson(res, 403, { error: "Your role does not allow this." });
    content.trash = content.trash.filter((t) => t.id !== entry.id);
    saveContent();
    return sendJson(res, 200, { ok: true });
  }

  // Store settings (shipping, tax, payments, coupons, emails, SMTP)
  if (p === "/api/admin/store" && m === "GET") {
    if (!need(req, res, "shop")) return;
    const smtp = storeData().smtp || {};
    const cs = content.settings;
    const currency = { currency: cs.currency, currencyCode: cs.currencyCode, currencyPosition: cs.currencyPosition, currencyDecimals: cs.currencyDecimals, currencyLocale: cs.currencyLocale };
    return sendJson(res, 200, { ...storeData(), smtp: { ...smtp, pass: smtp.pass ? "••••••" : "" }, currency });
  }
  if (p === "/api/admin/store" && m === "PUT") {
    if (!need(req, res, "settings")) return;
    const body = await readJson(req, MAX_IMPORT);
    if (body.currency) {
      const c = body.currency;
      const symbol = String(c.currency ?? "").slice(0, 8);
      const position = c.currencyPosition === "after" ? "after" : "before";
      const decimals = c.currencyDecimals === 2 ? 2 : 0;
      const locale = String(c.currencyLocale || "en-IN").slice(0, 20);
      content.settings = { ...content.settings, currency: symbol, currencyCode: String(c.currencyCode || "INR").slice(0, 6), currencyPosition: position, currencyDecimals: decimals, currencyLocale: locale };
    }
    const keys = ["shippingZones", "taxRules", "payments", "coupons", "emails", "smtp"];
    for (const k of keys) {
      if (body[k] === undefined) continue;
      if (k === "smtp") {
        const next = { ...body.smtp };
        if (next.pass === "••••••") next.pass = storeData().smtp.pass;
        next.port = Number(next.port) || 587;
        storeData().smtp = { ...storeData().smtp, ...next };
      } else if (k === "coupons") {
        // keep how many times each coupon has been used
        storeData().coupons = (body.coupons || []).map((c) => ({ ...c, used: (storeData().coupons || []).find((o) => o.id === c.id)?.used || 0 }));
      } else if (k === "emails") {
        // merge, so a partial update never removes the email templates
        const cur = storeData().emails || {};
        storeData().emails = { ...cur, ...body.emails, templates: { ...(cur.templates || {}), ...((body.emails || {}).templates || {}) } };
      } else {
        storeData()[k] = body[k];
      }
    }
    saveContent();
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/admin/email/test" && m === "POST") {
    if (!need(req, res, "settings")) return;
    const body = await readJson(req);
    const result = await deliver(String(body.to || "").trim(), "Test email from " + content.settings.brandName, "This is a test email. If you can read it, your email settings work.");
    return sendJson(res, 200, result || { ok: true });
  }

  match = p.match(/^\/api\/admin\/enquiries\/([\w-]+)$/);
  if (match && m === "DELETE") {
    if (!need(req, res, "enquiries")) return;
    content.enquiries = (content.enquiries || []).filter((e) => e.id !== match[1]);
    saveContent();
    return sendJson(res, 200, { ok: true });
  }

  // Media
  if (p === "/api/admin/media" && m === "GET") {
    return sendJson(res, 200, { items: listMedia().map((i) => ({ ...i, uses: usesOf(i.url) })) });
  }
  if (p === "/api/admin/media" && m === "DELETE") {
    if (!need(req, res, "media-delete")) return;
    const target = url.searchParams.get("url") || "";
    if (!target.startsWith("/uploads/")) return sendJson(res, 400, { error: "Only uploaded files can be deleted." });
    const file = path.join(UPLOAD_DIR, path.basename(target));
    if (!fs.existsSync(file)) return sendJson(res, 404, { error: "File not found." });
    if (usesOf(target).length) return sendJson(res, 409, { error: "This file is used on the website. Replace it before deleting." });
    fs.unlinkSync(file);
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/admin/upload" && m === "POST") {
    if (!need(req, res, "media-upload")) return;
    const name = url.searchParams.get("name") || "image.jpg";
    const ext = path.extname(name).toLowerCase();
    if (!IMAGE_TYPES[ext]) return sendJson(res, 400, { error: "Use JPG, PNG, WEBP, GIF or SVG" });
    const body = await readBody(req, MAX_UPLOAD);
    const safe = name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/^-+/, "");
    const file = `${Date.now()}-${safe}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, file), body);
    return sendJson(res, 201, { url: `/uploads/${file}` });
  }

  // Own password
  if (p === "/api/admin/password" && m === "POST") {
    const body = await readJson(req);
    const user = users.find((u) => u.username === me.username);
    if (!checkPassword(body.current, user)) return sendJson(res, 401, { error: "Current password is wrong" });
    if (!body.next || body.next.length < 8) return sendJson(res, 400, { error: "New password must be at least 8 characters" });
    Object.assign(user, hashPassword(body.next));
    saveUsers();
    return sendJson(res, 200, { ok: true });
  }

  // Users (administrators)
  if (p === "/api/admin/users" && m === "GET") {
    if (!need(req, res, "users")) return;
    return sendJson(res, 200, { users: users.map(publicUser) });
  }
  if (p === "/api/admin/users" && m === "POST") {
    if (!need(req, res, "users")) return;
    const body = await readJson(req);
    const username = String(body.username || "").trim().toLowerCase();
    if (!USERNAME.test(username)) return sendJson(res, 400, { error: "Username: 3–32 letters, numbers, dots, dashes or underscores." });
    if (users.some((u) => u.username === username)) return sendJson(res, 400, { error: "That username is already taken." });
    if (!EMAIL.test(body.email || "")) return sendJson(res, 400, { error: "Enter a valid email address." });
    if (!ROLES.includes(body.role)) return sendJson(res, 400, { error: "Choose a role." });
    if (!body.password || body.password.length < 8) return sendJson(res, 400, { error: "Password must be at least 8 characters." });
    const user = { username, name: String(body.name || username).slice(0, 100), email: body.email, role: body.role, created: new Date().toISOString(), ...hashPassword(body.password) };
    users.push(user);
    saveUsers();
    return sendJson(res, 201, { user: publicUser(user) });
  }
  match = p.match(/^\/api\/admin\/users\/([a-z0-9_.-]+)$/);
  if (match && (m === "PUT" || m === "DELETE")) {
    if (!need(req, res, "users")) return;
    const user = users.find((u) => u.username === match[1]);
    if (!user) return sendJson(res, 404, { error: "User not found." });
    const admins = users.filter((u) => u.role === "administrator").length;
    if (m === "DELETE") {
      if (user.username === me.username) return sendJson(res, 400, { error: "You can’t delete your own account." });
      if (user.role === "administrator" && admins <= 1) return sendJson(res, 400, { error: "At least one administrator is needed." });
      users = users.filter((u) => u.username !== user.username);
      saveUsers();
      return sendJson(res, 200, { ok: true });
    }
    const body = await readJson(req);
    if (body.role !== undefined) {
      if (!ROLES.includes(body.role)) return sendJson(res, 400, { error: "Choose a role." });
      if (user.role === "administrator" && body.role !== "administrator" && admins <= 1) return sendJson(res, 400, { error: "At least one administrator is needed." });
      user.role = body.role;
    }
    if (body.name !== undefined) user.name = String(body.name).slice(0, 100);
    if (body.email !== undefined) {
      if (!EMAIL.test(body.email)) return sendJson(res, 400, { error: "Enter a valid email address." });
      user.email = body.email;
    }
    if (body.password) {
      if (body.password.length < 8) return sendJson(res, 400, { error: "Password must be at least 8 characters." });
      Object.assign(user, hashPassword(body.password));
    }
    saveUsers();
    return sendJson(res, 200, { user: publicUser(user) });
  }

  // Tools (administrators)
  if (p === "/api/admin/tools/health" && m === "GET") {
    if (!need(req, res, "tools")) return;
    return sendJson(res, 200, siteHealth());
  }
  if (p === "/api/admin/tools/export" && m === "GET") {
    if (!need(req, res, "tools")) return;
    const { enquiries, ...rest } = content;
    res.writeHead(200, { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="site-content-${new Date().toISOString().slice(0, 10)}.json"` });
    return res.end(JSON.stringify(rest, null, 2));
  }
  if (p === "/api/admin/tools/import" && m === "POST") {
    if (!need(req, res, "tools")) return;
    const body = await readJson(req, MAX_IMPORT);
    const incoming = body.content;
    if (!incoming || typeof incoming !== "object" || !incoming.text || !incoming.settings) return sendJson(res, 400, { error: "This file is not a site export." });
    // Keep a backup of the current content first
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    fs.writeFileSync(path.join(BACKUP_DIR, `content-${stamp}.json`), JSON.stringify(content, null, 2));
    content = { ...defaultContent(), ...incoming, enquiries: content.enquiries || [] };
    migrate();
    return sendJson(res, 200, { ok: true, backup: `content-${stamp}.json` });
  }

  return sendJson(res, 404, { error: "Not found" });
}

// Addresses the website knows about. Anything else gets the 404 page with a 404 status.
function isKnownPath(raw) {
  const p = raw.replace(/\/+$/, "") || "/";
  if (["/", "/services", "/blog", "/smart-configurator", "/demo/smart-watch", "/shop", "/cart", "/checkout", "/wishlist", "/contact"].includes(p)) return true;
  const pageExists = (slug) => (content.pages || []).some((x) => x.slug === slug && x.status === "published");
  let m;
  if ((m = p.match(/^\/services\/([^/]+)$/))) return (content.services || []).some((s) => s.slug === m[1] && s.status === "published");
  if ((m = p.match(/^\/blog\/([^/]+)$/))) return (content.posts || []).some((x) => x.slug === m[1] && x.status === "published");
  if ((m = p.match(/^\/page\/([^/]+)$/))) return pageExists(m[1]);
  if ((m = p.match(/^\/order\/([\w-]+)$/))) return true;
  if ((m = p.match(/^\/([^/]+)$/))) return pageExists(m[1]);
  if ((m = p.match(/^\/demo\/([^/]+)$/))) return (content.products || []).some((x) => x.slug === m[1]);
  return false;
}

// ---------- Website and files ----------
async function handle(req, res) {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname;
  const blocked = !!content.settings?.discourageSearch;

  if (p.startsWith("/api/")) return api(req, res, url);

  if (p === "/robots.txt") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end(blocked ? "User-agent: *\nDisallow: /\n" : "User-agent: *\nAllow: /\n");
  }
  if (blocked) res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (p.startsWith("/uploads/")) {
    const file = safeJoin(UPLOAD_DIR, decodeURIComponent(p.slice("/uploads/".length)));
    if (!file) { res.writeHead(404); return res.end("Not found"); }
    return sendFile(res, file);
  }

  if (p === "/admin" || p.startsWith("/admin/")) {
    if (fs.existsSync(ADMIN_UI)) return sendFile(res, ADMIN_UI);
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end(`Admin page file not found at:\n${ADMIN_UI}`);
  }

  // Built site, then the public folder
  if (p !== "/") {
    const file = safeJoin(DIST, p.slice(1)) || safeJoin(PUBLIC_DIR, p.slice(1));
    if (file) return sendFile(res, file);
  }
  const index = path.join(DIST, "index.html");
  if (fs.existsSync(index)) {
    if (!isKnownPath(p)) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      return fs.createReadStream(index).pipe(res);
    }
    return sendFile(res, index);
  }
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("The site has not been built yet. Run: npm run build\nThe admin panel is at /admin");
}

http
  .createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (err.status) return sendJson(res, err.status, { error: err.message });
      console.error(err);
      if (!res.headersSent) sendJson(res, 500, { error: "Server error" });
    });
  })
  .listen(PORT, () => {
    console.log(`Site and API:  http://localhost:${PORT}`);
    console.log(`Admin panel:   http://localhost:${PORT}/admin`);
  });
