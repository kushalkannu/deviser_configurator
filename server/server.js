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
const ROLES = ["administrator", "editor", "author"];
const IMAGE_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon", ".woff2": "font/woff2", ...IMAGE_TYPES };

// What each role may do
const CAN = {
  administrator: ["content", "posts", "media-upload", "media-delete", "enquiries", "settings", "users", "tools", "profile"],
  editor: ["content", "posts", "media-upload", "media-delete", "enquiries", "profile"],
  author: ["posts", "media-upload", "profile"],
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
const EDITABLE = Object.keys(defaultContent()).filter((k) => k !== "enquiries");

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

// ---------- API ----------
async function api(req, res, url) {
  const p = url.pathname;
  const m = req.method;

  // Public
  if (p === "/api/content" && m === "GET") {
    const { enquiries, ...pub } = content;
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
    return sendJson(res, 200, body);
  }

  let match = p.match(/^\/api\/admin\/content\/([A-Za-z]+)$/);
  if (match && m === "PUT") {
    const key = match[1];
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
      content[key] = body.value;
    }
    saveContent();
    return sendJson(res, 200, { ok: true });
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
  if (p === "/" || p === "/services" || p === "/blog" || p === "/smart-configurator" || p === "/demo/smart-watch") return true;
  let m;
  if ((m = p.match(/^\/services\/([^/]+)$/))) return (content.services || []).some((s) => s.slug === m[1] && s.status === "published");
  if ((m = p.match(/^\/blog\/([^/]+)$/))) return (content.posts || []).some((x) => x.slug === m[1] && x.status === "published");
  if ((m = p.match(/^\/page\/([^/]+)$/))) return (content.pages || []).some((x) => x.slug === m[1] && x.status === "published");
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
