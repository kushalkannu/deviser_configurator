// Default content for the whole site. The admin panel saves changes to server/data/content.json.
// This file is used to create that file the first time, and as a fallback if the server is unreachable.
import { CONFIG, PRODUCTS, FEATURES, COMPARE, PRO_FEATURES, PLANS, FAQS, NAV } from "./data.js";
import { CONFIGS } from "./configs.js";

export const TEXT = {
  navCta: "Get Pro",
  navCtaHref: "#get",
  heroTag: "✨ WordPress & WooCommerce plugin",
  heroTitle: "Deviser Smart Product Configurator",
  heroTitleAccent: "Pro",
  heroLead: "Powerful products configuration made simple. Let customers build their perfect product with live visuals, instant pricing, uploads and one-click WooCommerce checkout.",
  heroPrimary: "Get Pro Version",
  heroPrimaryHref: "#pricing",
  heroSecondary: "Try Free Version",
  heroSecondaryHref: "https://wordpress.org/plugins/deviser-smart-product-configurator/",
  heroTrust: ["✔ 2D & 3D", "✔ Page-builder ready", "✔ Live pricing"],
  heroDemoTitle: "⌚ Chronos Classic · Configurator",
  heroChip1: "⚡ Price updates live",
  heroChip2: "🎨 Try it yourself",
  explain2dTitle: "2D configurator",
  explain2dText: "Pre-made angle images (Front, Back). Fast to load and easy to set up.",
  explain3dTitle: "3D configurator",
  explain3dText: "Rotate and inspect a real GLB model from any direction.",
  marquee: ["Elementor", "WooCommerce", "Divi", "WPBakery", "Avada", "Gutenberg", "Contact Form 7", "WPForms"],
  howTitle: "How it",
  howTitleAccent: "works",
  howLead: "Go from product idea to a sellable configurator in four steps, no coding needed.",
  howSteps: [
    { title: "1. Build product", text: "Create categories, parent groups, subgroups and options, or import a demo template in one click." },
    { title: "2. Map visuals", text: "Upload 2D angles or a 3D GLB/GLTF model and link each option combination to an image." },
    { title: "3. Publish", text: "Embed with a shortcode, Elementor, Divi, WPBakery, Avada or a Gutenberg block." },
    { title: "4. Sell & learn", text: "Send the exact configuration to the WooCommerce cart and track views, clicks and revenue." },
  ],
  demosTitle: "Product",
  demosTitleAccent: "Demo",
  demosLead: "Pick any product and switch between 2D and 3D to see how each one looks to your customers.",
  demosTip: "Tip: 2D works for any catalog. 3D gives shoppers a full view of premium products.",
  viewDemo: "View demo →",
  featuresTitle: "Pro",
  featuresTitleAccent: "Features",
  featuresLead: "Everything in the free version plus the advanced tools below. Pick a category to explore.",
  useTitle: "Built for every",
  useTitleAccent: "customizable product",
  useLead: "If customers choose options, colours, sizes or text, the configurator fits.",
  useCases: [
    { icon: "🪑", name: "Furniture" },
    { icon: "⌚", name: "Watches" },
    { icon: "💻", name: "Laptops" },
    { icon: "👟", name: "Shoes" },
    { icon: "🚗", name: "Automotive" },
    { icon: "💍", name: "Jewellery" },
  ],
  analyticsTitle: "Know what customers",
  analyticsTitleAccent: "love",
  analyticsLead: "The built-in analytics dashboard shows how shoppers use each configurator, so you can promote the options that sell.",
  analyticsBullets: [
    "Configurator views and option interactions",
    "Add-to-cart activity and purchased units",
    "Product revenue and wishlist saves",
    "Popular options and purchase/view ratio by date",
  ],
  analyticsMetrics: [
    { value: "12.4k", label: "Views" },
    { value: "3.1k", label: "Add to cart" },
    { value: "$48k", label: "Revenue" },
  ],
  analyticsBars: ["35", "52", "44", "68", "60", "82", "95"],
  analyticsCaption: "Sample data · last 7 days",
  pricingTitle: "Simple",
  pricingTitleAccent: "pricing",
  pricingLead: "Billed yearly. Choose the number of websites you need.",
  proIncludedTitle: "Included in every paid plan",
  compareTitle: "Free vs",
  compareTitleAccent: "Pro",
  compareTitleEnd: "comparison",
  compareLead: "A full look at what each version includes.",
  faqTitle: "Frequently asked",
  faqTitleAccent: "questions",
  ctaTitle: "Ready to",
  ctaTitleAccent: "upgrade",
  ctaTitleEnd: "your store?",
  ctaLead: "Give customers a configurator they will love. Start with the free plugin anytime and upgrade when ready.",
  ctaPrimary: "Buy Pro Version",
  ctaPrimaryHref: "https://technodeviser.com/contact-us",
  ctaSecondary: "Download Free",
  ctaSecondaryHref: "https://wordpress.org/plugins/deviser-smart-product-configurator/",
};

// Branding, logo, footer and contact details (managed in Settings)
export const SETTINGS = {
  logoUrl: "",
  brandName: "Techno",
  brandAccent: "Deviser",
  footerText: "© 2026 Techno Deviser. All rights reserved.",
  footerUrl: "https://technodeviser.com/",
  contactEmail: "info@technodeviser.com",
  contactPhone: "+91 8699449777",
  homeTitle: "Deviser Smart Product Configurator Pro – Powerful Products Configuration Made Simple",
  homeDescription: "Let customers build their perfect product with live 2D and 3D visuals, instant pricing and WooCommerce checkout.",
  discourageSearch: false,
  homePageId: "landing",
  blogPageId: "blog-page",
  footerAbout: "Configurator software for product businesses. Let customers design their own products and send their choices straight to you.",
  address: "Techno Deviser\n123 Business Park, Tech Street\nLudhiana, Punjab 141003, India",
  social: {
    facebook: "https://facebook.com/technodeviser",
    instagram: "https://instagram.com/technodeviser",
    linkedin: "https://linkedin.com/company/technodeviser",
    twitter: "",
    youtube: "",
    whatsapp: "https://wa.me/918699449777",
  },
};

export const STATS = [
  { value: "24", label: "Pro features" },
  { value: "2D + 3D", label: "Image & GLB / GLTF models" },
  { value: "5", label: "Page builders supported" },
  { value: "∞", label: "Image combination mappings" },
];


// Reusable option sets, pages and posts (managed in the admin panel)
export const OPTION_SETS = [
  { id: "colours-standard", name: "Standard colours", type: "swatch", options: [
    { name: "Black", price: 0, color: "#111827" },
    { name: "Blue", price: 0, color: "#2f5bff" },
    { name: "Green", price: 0, color: "#10b981" },
    { name: "Red", price: 0, color: "#ef4444" },
  ] },
  { id: "sizes-standard", name: "Standard sizes", type: "chips", options: [
    { name: "Small", price: 0 },
    { name: "Medium", price: 0 },
    { name: "Large", price: 10 },
  ] },
];

export const PAGES = [
  { id: "landing", title: "Deviser smart product configurator", slug: "deviser-smart-product-configurator", status: "published", template: "landing", image: "", content: "" },
  { id: "blog-page", title: "Blog", slug: "blog", status: "published", template: "blog", image: "", content: "" },
  { id: "about", title: "About us", slug: "about", status: "published", template: "about", image: "", content: "", about: {"heroTitle": "We help product businesses sell smarter", "heroLead": "Techno Deviser builds configurators, pricing tools and WordPress solutions for companies that sell customisable products. We make it simple for customers to design what they want, and for you to receive the order.", "stats": [{"value": "120+", "label": "Businesses served"}, {"value": "8", "label": "Years of experience"}, {"value": "15", "label": "Countries reached"}, {"value": "4.9", "label": "Average client rating"}], "missionTitle": "Our mission", "missionText": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. We believe every customer deserves a clear, accurate way to design a product, and every business deserves tools that make selling it straightforward. Replace this text with your own mission statement.", "values": [{"title": "Customers first", "text": "We design every feature around the person choosing the product."}, {"title": "Clear pricing", "text": "Prices and options are shown up front, with no surprises at checkout."}, {"title": "Built to last", "text": "Our tools are tested, documented and supported for the long term."}, {"title": "Keep it simple", "text": "Powerful features should be easy to set up and easy to change."}], "milestones": [{"year": "2018", "text": "Techno Deviser was founded to help small businesses sell online."}, {"year": "2020", "text": "We released our first WordPress plugin for product configurators."}, {"year": "2023", "text": "3D configurators and multi-step customisation were added."}, {"year": "2026", "text": "The Pro version launched with analytics, PDF specs and WooCommerce integration."}], "teamTitle": "The people behind it", "team": [{"name": "Team Member One", "role": "Founder and CEO"}, {"name": "Team Member Two", "role": "Lead Developer"}, {"name": "Team Member Three", "role": "Design Lead"}], "ctaTitle": "Want to work with us?", "ctaText": "Tell us about your products and we will show you how a configurator can work for your store.", "ctaLabel": "Contact us", "ctaHref": "https://technodeviser.com/contact-us"} },
];

export const POSTS = [
  {
    "id": "welcome",
    "title": "Welcome to our product configurator",
    "slug": "welcome-to-our-configurator",
    "status": "published",
    "image": "",
    "excerpt": "Introducing the new way to customise products on our website.",
    "tags": "news",
    "date": "2026-12-01",
    "content": "Welcome! We have built a configurator that lets customers design their own products, see the price change live and send their choices to us.\n\nBrowse the product demos to try it, and read the articles here for tips on making the most of it."
  },
  {
    "id": "post-01",
    "title": "How 2D and 3D configurators lift conversions",
    "slug": "how-2d-and-3d-configurators-lift-conversions",
    "status": "published",
    "image": "",
    "excerpt": "2D images are quick to set up. 3D views let shoppers inspect a product from every side. Here is how to choose the right one for each product.",
    "tags": "guides",
    "date": "2026-11-30",
    "content": "2D images are quick to set up. 3D views let shoppers inspect a product from every side. Here is how to choose the right one for each product.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-02",
    "title": "Setting up option groups in a clear order",
    "slug": "setting-up-option-groups-in-a-clear-order",
    "status": "published",
    "image": "",
    "excerpt": "Customers scan options from top to bottom. Put the most important choice first and keep related options together.",
    "tags": "guides",
    "date": "2026-11-28",
    "content": "Customers scan options from top to bottom. Put the most important choice first and keep related options together.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-03",
    "title": "Using colour circles for faster choices",
    "slug": "using-colour-circles-for-faster-choices",
    "status": "published",
    "image": "",
    "excerpt": "Colour circles show the choice at a glance. Use real colours, keep labels short and show the extra price on hover.",
    "tags": "design",
    "date": "2026-11-26",
    "content": "Colour circles show the choice at a glance. Use real colours, keep labels short and show the extra price on hover.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-04",
    "title": "Five ways to reduce cart abandonment",
    "slug": "five-ways-to-reduce-cart-abandonment",
    "status": "published",
    "image": "",
    "excerpt": "Live pricing, clear summaries and shareable links all help shoppers finish. Small changes often make the biggest difference.",
    "tags": "tips",
    "date": "2026-11-24",
    "content": "Live pricing, clear summaries and shareable links all help shoppers finish. Small changes often make the biggest difference.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-05",
    "title": "Shareable configuration links explained",
    "slug": "shareable-configuration-links-explained",
    "status": "published",
    "image": "",
    "excerpt": "Customers can save their design and send it to a colleague. Learn how the link works and how to keep it accurate.",
    "tags": "news",
    "date": "2026-11-22",
    "content": "Customers can save their design and send it to a colleague. Learn how the link works and how to keep it accurate.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-06",
    "title": "What to ask in a product quote request",
    "slug": "what-to-ask-in-a-product-quote-request",
    "status": "published",
    "image": "",
    "excerpt": "A good quote form asks for the configuration, quantity and deadline. Our enquiry form captures all of these automatically.",
    "tags": "tips",
    "date": "2026-11-20",
    "content": "A good quote form asks for the configuration, quantity and deadline. Our enquiry form captures all of these automatically.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-07",
    "title": "Reading analytics: which options sell",
    "slug": "reading-analytics-which-options-sell",
    "status": "published",
    "image": "",
    "excerpt": "Track views, add-to-cart and revenue for each option. Use the numbers to decide which options to promote or remove.",
    "tags": "analytics",
    "date": "2026-11-18",
    "content": "Track views, add-to-cart and revenue for each option. Use the numbers to decide which options to promote or remove.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-08",
    "title": "Multi-step configurators for complex products",
    "slug": "multi-step-configurators-for-complex-products",
    "status": "published",
    "image": "",
    "excerpt": "Split a long configuration into steps. Progress indicators help customers know how far they have to go.",
    "tags": "guides",
    "date": "2026-11-16",
    "content": "Split a long configuration into steps. Progress indicators help customers know how far they have to go.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-09",
    "title": "Designing accessible product configurators",
    "slug": "designing-accessible-product-configurators",
    "status": "published",
    "image": "",
    "excerpt": "Use clear labels, keyboard navigation and high contrast. An accessible configurator works better for everyone.",
    "tags": "design",
    "date": "2026-11-14",
    "content": "Use clear labels, keyboard navigation and high contrast. An accessible configurator works better for everyone.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-10",
    "title": "Extras versus options: when to use each",
    "slug": "extras-versus-options-when-to-use-each",
    "status": "published",
    "image": "",
    "excerpt": "Options change the product itself. Extras are optional add-ons. Keeping them separate makes pricing easier to understand.",
    "tags": "tips",
    "date": "2026-11-12",
    "content": "Options change the product itself. Extras are optional add-ons. Keeping them separate makes pricing easier to understand.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-11",
    "title": "Moving products between WordPress sites",
    "slug": "moving-products-between-wordpress-sites",
    "status": "published",
    "image": "",
    "excerpt": "Export a product with its options and images as a ZIP file, then import it on another site in a few clicks.",
    "tags": "woocommerce",
    "date": "2026-11-10",
    "content": "Export a product with its options and images as a ZIP file, then import it on another site in a few clicks.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  },
  {
    "id": "post-12",
    "title": "Launching a new product configurator",
    "slug": "launching-a-new-product-configurator",
    "status": "published",
    "image": "",
    "excerpt": "A step-by-step look at planning, building and testing a new configurator before it goes live.",
    "tags": "news",
    "date": "2026-11-08",
    "content": "A step-by-step look at planning, building and testing a new configurator before it goes live.\n\nIn this article we look at the practical steps behind this topic, with simple examples you can apply to your own catalogue.\n\nStart with one product, measure what happens, and then apply the same approach to the rest of your range."
  }
];

// Everything the site shows, as one object. Admin edits this.
export function defaultContent() {
  return structuredClone({
    settings: SETTINGS,
    text: TEXT,
    nav: NAV,
    stats: STATS,
    heroConfig: CONFIG,
    products: PRODUCTS.map((p) => ({ ...p, config: CONFIGS[p.slug] || {} })),
    plans: PLANS,
    compare: COMPARE,
    features: FEATURES,
    proFeatures: PRO_FEATURES,
    faqs: FAQS.map(([q, a]) => ({ q, a })),
    optionSets: OPTION_SETS,
    pages: PAGES,
    posts: POSTS,
    enquiries: [],
  });
}
