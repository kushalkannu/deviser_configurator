import { Link } from "react-router-dom";
import { Header, Footer, useReveal } from "./Layout.jsx";
import { useContent } from "./content.jsx";
import { usePageSeo } from "./seo.js";

const POPULAR = [
  { label: "Our services", text: "Web, app, design and marketing services.", href: "/services" },
  { label: "Smart configurator", text: "Try the product configurator for your store.", href: "/smart-configurator" },
  { label: "Blog", text: "Guides and news about configurators and selling online.", href: "/blog" },
  { label: "About us", text: "Who we are and how we work.", href: "/about" },
  { label: "Contact us", text: "Send us a message or call our team.", href: "/contact" },
  { label: "Product demos", text: "See the configurator working on real products.", href: "/demo/watch" },
];

// Shown for any address that does not exist. The server also sends a 404 status for these addresses.
export function NotFound() {
  useReveal();
  const { settings } = useContent();
  usePageSeo({ index: false }, { title: "Page not found", description: "The page you are looking for could not be found." }, settings);
  return (
    <>
      <Header />
      <main className="nf-main">
        <section className="nf-band nf-hero">
          <div className="nf-inner">
            <span className="nf-code">404</span>
            <h1>Page not found</h1>
            <p>The link may be broken, or the page may have moved. Try one of the pages below, or go back to the home page.</p>
            <div className="nf-actions">
              <Link className="btn" to="/">Back to home</Link>
            </div>
          </div>
        </section>
        <section className="nf-band nf-soft">
          <div className="nf-inner">
            <span className="nf-kicker">Popular pages</span>
            <h2 className="nf-h2">Where would you like to go?</h2>
            <div className="nf-grid">
              {POPULAR.map((p) => (
                <Link key={p.href} to={p.href} className="nf-card">
                  <h3>{p.label}</h3>
                  <p>{p.text}</p>
                  <span>Open →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
