import { useEffect } from "react";

// Sets a <meta> tag in <head>, or removes it when the value is empty
function setMeta(attr, key, value) {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!value) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", value);
}

// Applies title, description, keywords, canonical link and robots tag for the current page
export function useSeo({ title, description, keywords, canonical, noindex }) {
  useEffect(() => {
    if (title) document.title = title;
    setMeta("name", "description", description || "");
    setMeta("name", "keywords", keywords || "");
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical || window.location.origin + window.location.pathname;
  }, [title, description, keywords, canonical, noindex]);
}

// Combines an item's own SEO fields with the site-wide setting and sensible fallbacks
export function usePageSeo(seo, fallback, settings) {
  const s = seo || {};
  useSeo({
    title: s.metaTitle || fallback.title || "",
    description: s.metaDescription || fallback.description || "",
    keywords: s.keywords || "",
    canonical: s.canonical || "",
    noindex: !!(settings?.discourageSearch || s.index === false),
  });
}
