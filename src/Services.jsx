import { Link, useParams } from "react-router-dom";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { useContent } from "./content.jsx";
import { usePageSeo } from "./seo.js";

function Shell({ children }) {
  useReveal();
  return (
    <>
      <Header />
      <main className="sv-main">{children}</main>
      <Footer />
    </>
  );
}

// A full-width band with a tinted background; its content is centred inside
function Band({ tone = "white", children }) {
  return (
    <section className={`sv-band sv-${tone}`}>
      <div className="sv-inner">{children}</div>
    </section>
  );
}

function ServicesCta() {
  const { text: t } = useContent();
  return (
    <Band tone="dark">
      <div className="sv-cta">
        <h2>Not sure which service you need?</h2>
        <p>Tell us about your business and goals. We will recommend the right mix of services and a clear plan.</p>
        <a className="btn" href={t.ctaPrimaryHref}>{t.ctaPrimary}</a>
      </div>
    </Band>
  );
}

export function ServicesList() {
  const { services, settings } = useContent();
  usePageSeo(undefined, { title: "Our services", description: "Web and app development, design, SEO, PPC and e-commerce marketing." }, settings);
  const list = services.filter((s) => s.status === "published");
  return (
    <Shell>
      <section className="sv-hero">
        <span className="sv-kicker">Services</span>
        <h1>Digital services that grow your business</h1>
        <p>From building your website and apps to bringing customers through search, ads and social media, we cover the full journey.</p>
      </section>
      <Band tone="soft">
        <div className="sv-grid">
          {list.map((s) => (
            <Link key={s.id} to={`/services/${s.slug}`} className="sv-card">
              <div className="sv-img"><img src={s.image} alt="" /></div>
              <div className="sv-body">
                <span className="sv-cat">{s.category}</span>
                <h3>{s.title}</h3>
                <p>{s.summary}</p>
                <span className="sv-more">Learn more →</span>
              </div>
            </Link>
          ))}
        </div>
      </Band>
      <ServicesCta />
    </Shell>
  );
}

export function ServiceDetail() {
  const { slug } = useParams();
  const { services, settings, text: t } = useContent();
  const s = services.find((x) => x.slug === slug && x.status === "published");
  usePageSeo(s?.seo, { title: s ? s.title + " | Services" : "Service not found", description: s?.summary }, settings);

  if (!s) {
    return (
      <Shell>
        <section className="sv-hero">
          <h1>Service not found</h1>
          <p><Link to="/services">← All services</Link></p>
        </section>
      </Shell>
    );
  }
  const related = services.filter((x) => x.status === "published" && x.slug !== s.slug).slice(0, 3);
  return (
    <Shell>
      <div className="sv-crumbs">
        <Link to="/">Home</Link><span>/</span><Link to="/services">Services</Link><span>/</span><span>{s.title}</span>
      </div>

      <section className="sv-detail-hero">
        <div>
          <span className="sv-cat">{s.category}</span>
          <h1>{s.title}</h1>
          <p>{s.summary}</p>
          <a className="btn" href={t.ctaPrimaryHref}>Request a quote</a>
        </div>
        <div className="sv-detail-img"><img src={s.image} alt="" /></div>
      </section>

      <Band tone="white">
        <span className="sv-kicker">Overview</span>
        <h2>What we do</h2>
        <p className="sv-lead">{s.overview}</p>
      </Band>

      {s.features?.length > 0 && (
        <Band tone="soft">
          <span className="sv-kicker">Features</span>
          <h2>What is included</h2>
          <ul className="sv-features">
            {s.features.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </Band>
      )}

      {s.process?.length > 0 && (
        <Band tone="white">
          <span className="sv-kicker">Process</span>
          <h2>How we work</h2>
          <ol className="sv-steps">
            {s.process.map((p, i) => (
              <li key={i}>
                <span className="sv-step-num">{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </Band>
      )}

      {s.faqs?.length > 0 && (
        <Band tone="soft">
          <span className="sv-kicker">FAQ</span>
          <h2>Common questions</h2>
          <div className="sv-faq">
            {s.faqs.map((f, i) => (
              <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </Band>
      )}

      {related.length > 0 && (
        <Band tone="white">
          <span className="sv-kicker">More services</span>
          <h2>You may also need</h2>
          <div className="sv-grid sv-grid-3">
            {related.map((x) => (
              <Link key={x.id} to={`/services/${x.slug}`} className="sv-card">
                <div className="sv-img"><img src={x.image} alt="" /></div>
                <div className="sv-body"><span className="sv-cat">{x.category}</span><h3>{x.title}</h3><p>{x.summary}</p></div>
              </Link>
            ))}
          </div>
        </Band>
      )}

      <ServicesCta />
    </Shell>
  );
}
