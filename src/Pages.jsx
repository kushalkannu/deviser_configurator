import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { useContent } from "./content.jsx";
import { usePageSeo } from "./seo.js";
import { ContactView } from "./Contact.jsx";

// Shared frame: header, content, footer
function Frame({ children, wide }) {
  useReveal();
  return (
    <>
      <Header />
      <main className={`wrap article${wide ? " wide" : ""}`}>{children}</main>
      <Footer />
    </>
  );
}

// Blank lines separate paragraphs
function Paragraphs({ text }) {
  return (text || "").split(/\n\s*\n/).filter((p) => p.trim()).map((p, i) => <p key={i}>{p.trim()}</p>);
}

export function PageView({ page: forced, slug: forcedSlug } = {}) {
  const params = useParams();
  const { pages, settings } = useContent();
  const slug = forcedSlug || params.slug;
  const page = forced || pages.find((p) => p.slug === slug && p.status === "published");
  usePageSeo(page?.seo, { title: page?.title, description: page?.excerpt }, settings);
  if (page && page.template === "landing") return <Navigate to="/smart-configurator" replace />;
  if (page && page.template === "design") return <Navigate to="/" replace />;
  if (page && page.template === "contact") return <ContactView page={page} />;
  if (page && (page.template === "blog" || page.id === settings.blogPageId)) return <BlogList />;
  if (page && (page.template === "about" || (page.slug === "about" && page.about))) return <AboutView page={page} />;
  if (!page) {
    return (
      <Frame>
        <h1>Page not found</h1>
        <p><Link to="/">Back to home</Link></p>
      </Frame>
    );
  }
  return (
    <Frame>
      <section className="pg-band">
        <div className="pg-inner">
          <span className="pg-kicker">Page</span>
          <h1>{page.title}</h1>
        </div>
      </section>
      <div className="pg-inner">
        <article className="pg-card">
          {page.image && <img className="article-img" src={page.image} alt="" />}
          <div className="article-body"><Paragraphs text={page.content} /></div>
        </article>
      </div>
    </Frame>
  );
}

// Designed About page layout. Content comes from the page's "about" fields (edited in the admin).
export function AboutView({ page }) {
  const a = page.about || {};
  const stats = a.stats || [];
  const values = a.values || [];
  const milestones = a.milestones || [];
  const team = a.team || [];
  const initials = (n) => (n || "").split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
  return (
    <Frame wide>
      <section className="ab-band ab-hero-band">
        <div className="ab-inner">
          <span className="ab-kicker">About us</span>
          <h1>{a.heroTitle}</h1>
          <p>{a.heroLead}</p>
        </div>
      </section>

      {stats.length > 0 && (
        <section className="ab-band ab-soft">
          <div className="ab-inner ab-stats">
            {stats.map((s, i) => (
              <div className="ab-stat" key={i}><b>{s.value}</b><span>{s.label}</span></div>
            ))}
          </div>
        </section>
      )}

      <section className="ab-band ab-white">
        <div className="ab-inner ab-split">
          <div className="ab-mission">
            <span className="ab-kicker">Why we exist</span>
            <h2>{a.missionTitle}</h2>
            <p>{a.missionText}</p>
          </div>
          <div className="ab-values">
            {values.map((v, i) => (
              <div className="ab-card" key={i}>
                <span className="ab-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {milestones.length > 0 && (
        <section className="ab-band ab-soft">
          <div className="ab-inner">
            <span className="ab-kicker">Our journey</span>
            <h2 className="ab-h2">How we got here</h2>
            <ol className="ab-timeline">
              {milestones.map((m, i) => (
                <li key={i}>
                  <span className="ab-year">{m.year}</span>
                  <p>{m.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {team.length > 0 && (
        <section className="ab-band ab-white">
          <div className="ab-inner">
            <span className="ab-kicker">Team</span>
            <h2 className="ab-h2">{a.teamTitle}</h2>
            <div className="ab-team">
              {team.map((t, i) => (
                <div className="ab-member" key={i}>
                  <div className="ab-avatar">{t.image ? <img src={t.image} alt={t.name} /> : initials(t.name)}</div>
                  <h3>{t.name}</h3>
                  <p>{t.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="ab-band ab-dark">
        <div className="ab-inner">
          <div className="ab-cta">
            <h2>{a.ctaTitle}</h2>
            <p>{a.ctaText}</p>
            <a className="btn" href={a.ctaHref || "/"}>{a.ctaLabel || "Contact us"}</a>
          </div>
        </div>
      </section>
    </Frame>
  );
}

const POSTS_PER_PAGE = 6;

const tagsOf = (p) => (p.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
const readTime = (text) => Math.max(1, Math.round((text || "").split(/\s+/).filter(Boolean).length / 200));
const formatDate = (d) => {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00");
  return isNaN(dt) ? d : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const initials = (t) => (t || "").split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();

function PostThumb({ post, className }) {
  return (
    <Link to={`/blog/${post.slug}`} className={className}>
      {post.image ? <img src={post.image} alt="" /> : <span>{initials(post.title)}</span>}
    </Link>
  );
}

function PostCard({ post }) {
  const tag = tagsOf(post)[0];
  return (
    <article className="bl-card">
      <PostThumb post={post} className="bl-img" />
      <div className="bl-body">
        {tag && <span className="bl-tag">{tag}</span>}
        <h3 className="bl-title"><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
        <p className="bl-excerpt">{post.excerpt}</p>
        <div className="bl-meta">
          <span>{formatDate(post.date)}</span><span>·</span><span>{readTime(post.content)} min read</span>
        </div>
      </div>
    </article>
  );
}

export function BlogList() {
  const { posts, settings } = useContent();
  usePageSeo(undefined, { title: "Blog", description: "Latest news, guides and updates." }, settings);
  const [params] = useSearchParams();
  const tag = params.get("tag") || "";
  const all = posts
    .filter((p) => p.status === "published")
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const allTags = [...new Set(all.flatMap(tagsOf))].sort();
  const filtered = tag ? all.filter((p) => tagsOf(p).includes(tag)) : all;

  // Newest post is the featured article (page 1 only). The rest fill the grid, 6 per page.
  const featured = !tag && filtered.length ? filtered[0] : null;
  const rest = featured ? filtered.slice(1) : filtered;
  const pages = Math.max(1, Math.ceil(rest.length / POSTS_PER_PAGE));
  const current = Math.min(Math.max(1, Number(params.get("page")) || 1), pages);
  const shown = rest.slice((current - 1) * POSTS_PER_PAGE, current * POSTS_PER_PAGE);
  const showFeatured = featured && current === 1;

  const pageHref = (n) => {
    const q = new URLSearchParams();
    if (tag) q.set("tag", tag);
    if (n > 1) q.set("page", String(n));
    const s = q.toString();
    return "/blog" + (s ? "?" + s : "");
  };

  return (
    <Frame wide>
      <header className="bl-hero">
        <span className="bl-kicker">Blog</span>
        <h1>Insights, guides and news</h1>
        <p>Practical articles on product configurators, pricing and selling online.</p>
      </header>

      {allTags.length > 0 && (
        <nav className="bl-tags" aria-label="Filter by topic">
          <Link to="/blog" className={!tag ? "on" : ""}>All topics</Link>
          {allTags.map((t) => (
            <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className={tag === t ? "on" : ""}>{t}</Link>
          ))}
        </nav>
      )}

      {filtered.length === 0 && <p>No posts yet. Check back soon.</p>}

      {showFeatured && (
        <section className="bl-feature">
          <PostThumb post={featured} className="bl-feature-img" />
          <div className="bl-feature-body">
            <span className="bl-badge">Latest</span>
            {tagsOf(featured)[0] && <span className="bl-tag">{tagsOf(featured)[0]}</span>}
            <h2><Link to={`/blog/${featured.slug}`}>{featured.title}</Link></h2>
            <p className="bl-excerpt">{featured.excerpt}</p>
            <div className="bl-meta">
              <span>{formatDate(featured.date)}</span><span>·</span><span>{readTime(featured.content)} min read</span>
            </div>
            <Link className="bl-btn" to={`/blog/${featured.slug}`}>Read article →</Link>
          </div>
        </section>
      )}

      {shown.length > 0 && (
        <div className="bl-grid">
          {shown.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      )}

      {pages > 1 && (
        <nav className="bl-pager" aria-label="Pages">
          {current > 1
            ? <Link to={pageHref(current - 1)} rel="prev">← Previous</Link>
            : <span className="bl-dis">← Previous</span>}
          {Array.from({ length: pages }, (_, i) => (
            <Link key={i} to={pageHref(i + 1)} className={i + 1 === current ? "on" : ""} aria-current={i + 1 === current ? "page" : undefined}>{i + 1}</Link>
          ))}
          {current < pages
            ? <Link to={pageHref(current + 1)} rel="next">Next →</Link>
            : <span className="bl-dis">Next →</span>}
        </nav>
      )}
    </Frame>
  );
}

export function PostView() {
  const { slug } = useParams();
  const { posts } = useContent();
  const post = posts.find((p) => p.slug === slug && p.status === "published");
  const { settings } = useContent();
  usePageSeo(post?.seo, { title: post?.title, description: post?.excerpt }, settings);
  if (!post) {
    return (
      <Frame>
        <h1>Post not found</h1>
        <p><Link to="/blog">Back to the blog</Link></p>
      </Frame>
    );
  }
  return (
    <Frame>
      <article>
        <p className="muted">{post.date}</p>
        <h1>{post.title}</h1>
        {post.image && <img className="article-img" src={post.image} alt="" />}
        <div className="article-body"><Paragraphs text={post.content} /></div>
        <p><Link to="/blog">← Back to the blog</Link></p>
      </article>
    </Frame>
  );
}
