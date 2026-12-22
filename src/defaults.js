// Default content for the whole site. The admin panel saves changes to server/data/content.json.
// This file is used to create that file the first time, and as a fallback if the server is unreachable.
import { CONFIG, PRODUCTS, FEATURES, COMPARE, PRO_FEATURES, PLANS, FAQS, NAV } from "./data.js";
import { CONFIGS } from "./configs.js";

export const TEXT = {
  navCta: "Get Pro",
  navCtaHref: "https://technodeviser.com/contact-us",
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
  homePageId: "design-home",
  currency: "₹",
  currencyCode: "INR",
  currencyPosition: "before",
  currencyDecimals: 0,
  currencyLocale: "en-IN",
  shippingFee: 99,
  freeShippingAbove: 1999,
  taxRate: 0,
  paymentCod: true,
  paymentBank: true,
  bankDetails: "Bank: Example Bank\nAccount name: Techno Deviser\nAccount number: 0000 0000 0000\nIFSC: EXMP0000000\nPlease use your order number as the payment reference.",
  officeHours: "Monday to Friday, 9:00 to 18:00",
  headerCtaLabel: "Start a project ↗",
  headerCtaHref: "https://technodeviser.com/contact-us",
  footerNavTitle: "Navigation",
  footerContactTitle: "Contact us",
  footerCtaTitle: "Get started",
  footerCtaText: "Try the configurator on the demo pages, or buy the Pro version for your store.",
  footerCtaLabel: "Buy Pro Version",
  footerCtaHref: "https://technodeviser.com/contact-us",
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
  { id: "contact-page", title: "Contact us", slug: "contact", status: "published", template: "contact", image: "", content: "Have a question about our products or services? Send us a message and our team will reply within one business day.\n\nYou can also reach us by phone or email using the details on this page." },
  { id: "design-home", title: "Homepage", slug: "home", status: "published", template: "design", image: "", content: "" },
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


// Services (managed in the admin panel). Placeholder images until real photos are added.
export const SERVICES = [
  {
    "id": "service-01",
    "title": "Web Development",
    "slug": "web-development",
    "status": "published",
    "category": "Development",
    "summary": "Fast, secure and scalable websites built for growth.",
    "overview": "We design and build websites that load quickly, rank well and turn visitors into customers. Every project is built on modern, maintainable code and tested on phones, tablets and desktops before launch.",
    "image": "/services/web-development.svg",
    "features": [
      "Custom website design and development",
      "Responsive layouts for every screen size",
      "Fast loading and performance optimisation",
      "Secure hosting setup and SSL certificates",
      "Content management training for your team",
      "Ongoing support and updates"
    ],
    "process": [
      {
        "title": "Discovery",
        "text": "We learn your goals, audience and content needs."
      },
      {
        "title": "Design",
        "text": "We create wireframes and visual designs for your approval."
      },
      {
        "title": "Build",
        "text": "We develop, test and prepare the website for launch."
      },
      {
        "title": "Launch",
        "text": "We publish the site and monitor it through the first weeks."
      }
    ],
    "faqs": [
      {
        "q": "How long does a website take?",
        "a": "Most business websites take four to eight weeks, depending on content and features."
      },
      {
        "q": "Can I update the website myself?",
        "a": "Yes. We set up an easy content management system and train your team to use it."
      }
    ]
  },
  {
    "id": "service-02",
    "title": "App Development",
    "slug": "app-development",
    "status": "published",
    "category": "Mobile",
    "summary": "iOS and Android apps that people enjoy using every day.",
    "overview": "We build native and cross-platform mobile apps, from simple tools to full commerce and booking platforms. We focus on speed, security and a polished experience on every device.",
    "image": "/services/app-development.svg",
    "features": [
      "iOS and Android app development",
      "Cross-platform apps from one codebase",
      "Push notifications and in-app payments",
      "Backend, database and API development",
      "App Store and Google Play publishing",
      "Maintenance and feature updates"
    ],
    "process": [
      {
        "title": "Idea",
        "text": "We define the users, the core features and the success measures."
      },
      {
        "title": "Prototype",
        "text": "We build clickable prototypes so you can test the flow early."
      },
      {
        "title": "Develop",
        "text": "We build, test and refine the app in short, reviewed stages."
      },
      {
        "title": "Release",
        "text": "We submit the app to the stores and support the first launch."
      }
    ],
    "faqs": [
      {
        "q": "How much does an app cost?",
        "a": "Cost depends on features. We provide a fixed estimate after the discovery stage."
      },
      {
        "q": "Do you publish to the app stores?",
        "a": "Yes. We handle the submission, review and approval process."
      }
    ]
  },
  {
    "id": "service-03",
    "title": "UI & UX Design",
    "slug": "ui-ux-design",
    "status": "published",
    "category": "Design",
    "summary": "Interfaces that are easy to understand and a pleasure to use.",
    "overview": "Good design makes people stay, understand and act. We research how your customers think, design clear journeys and test them with real people before development begins.",
    "image": "/services/ui-ux-design.svg",
    "features": [
      "User research and personas",
      "Wireframes and interactive prototypes",
      "Visual design systems and style guides",
      "Usability testing with real users",
      "Accessibility checks",
      "Design handover for developers"
    ],
    "process": [
      {
        "title": "Research",
        "text": "We speak with users and review your current analytics."
      },
      {
        "title": "Wireframe",
        "text": "We map the journeys and layouts on paper and screen."
      },
      {
        "title": "Design",
        "text": "We create the visual design and interactive prototype."
      },
      {
        "title": "Test",
        "text": "We test with users and refine before handover."
      }
    ],
    "faqs": [
      {
        "q": "Do you design for web and mobile?",
        "a": "Yes. We design responsive websites and native-style mobile interfaces."
      },
      {
        "q": "Will the designs match our brand?",
        "a": "Yes. We work from your brand guidelines or create a simple style guide for you."
      }
    ]
  },
  {
    "id": "service-04",
    "title": "WordPress & WooCommerce",
    "slug": "wordpress-woocommerce",
    "status": "published",
    "category": "Platforms",
    "summary": "Flexible WordPress sites and online stores that are simple to manage.",
    "overview": "WordPress and WooCommerce power a large share of the web. We set up, customise and secure these platforms, including product configurators, custom fields and payment and shipping setup.",
    "image": "/services/wordpress-woocommerce.svg",
    "features": [
      "WordPress theme design and customisation",
      "WooCommerce store setup and configuration",
      "Product configurators and custom product fields",
      "Payment, tax and shipping setup",
      "Plugin selection and security hardening",
      "Migration from other platforms"
    ],
    "process": [
      {
        "title": "Plan",
        "text": "We agree the store structure, products and payment options."
      },
      {
        "title": "Build",
        "text": "We set up the theme, products and checkout."
      },
      {
        "title": "Test",
        "text": "We test orders, payments and emails end to end."
      },
      {
        "title": "Launch",
        "text": "We go live and train your team to manage the store."
      }
    ],
    "faqs": [
      {
        "q": "Can you move my existing store?",
        "a": "Yes. We migrate products, customers and orders from most platforms."
      },
      {
        "q": "Do you offer ongoing maintenance?",
        "a": "Yes. We keep WordPress, plugins and security updated under a monthly plan."
      }
    ]
  },
  {
    "id": "service-05",
    "title": "Search Engine Optimisation (SEO)",
    "slug": "seo",
    "status": "published",
    "category": "Marketing",
    "summary": "Get found by the customers who are searching for what you sell.",
    "overview": "SEO brings steady, qualified traffic from Google without paying for every click. We improve your site's structure, content and technical health, and track the results month by month.",
    "image": "/services/seo.svg",
    "features": [
      "Keyword research and search intent analysis",
      "On-page optimisation of titles and content",
      "Technical SEO audits and fixes",
      "Local SEO and Google Business Profile",
      "Quality link building",
      "Monthly reporting and recommendations"
    ],
    "process": [
      {
        "title": "Audit",
        "text": "We review your site's technical health, content and rankings."
      },
      {
        "title": "Strategy",
        "text": "We choose the keywords and pages that matter most."
      },
      {
        "title": "Optimise",
        "text": "We improve pages, content and technical issues."
      },
      {
        "title": "Measure",
        "text": "We report progress and adjust the plan each month."
      }
    ],
    "faqs": [
      {
        "q": "How long until SEO works?",
        "a": "Most sites see meaningful movement in three to six months, depending on competition."
      },
      {
        "q": "Do you guarantee first place on Google?",
        "a": "No honest agency can. We focus on measurable improvements in traffic and enquiries."
      }
    ]
  },
  {
    "id": "service-06",
    "title": "Pay-Per-Click (PPC) Advertising",
    "slug": "ppc-advertising",
    "status": "published",
    "category": "Marketing",
    "summary": "Targeted ads on Google and social media that deliver measurable results.",
    "overview": "PPC puts your offer in front of people the moment they are looking for it. We plan, launch and manage campaigns that focus your budget on the clicks most likely to become customers.",
    "image": "/services/ppc-advertising.svg",
    "features": [
      "Google Ads search and shopping campaigns",
      "Paid social advertising on Meta and LinkedIn",
      "Campaign setup and conversion tracking",
      "Landing page design and optimisation",
      "Budget management and bid strategy",
      "Clear reporting on cost and return"
    ],
    "process": [
      {
        "title": "Goals",
        "text": "We set the targets, audiences and budget together."
      },
      {
        "title": "Setup",
        "text": "We build campaigns, ads and tracking."
      },
      {
        "title": "Launch",
        "text": "We start the campaigns and watch performance closely."
      },
      {
        "title": "Optimise",
        "text": "We refine keywords, ads and bids every week."
      }
    ],
    "faqs": [
      {
        "q": "How much should I spend?",
        "a": "We recommend a starting budget based on your goals, then adjust it using real results."
      },
      {
        "q": "Will I see results immediately?",
        "a": "Ads start working as soon as they go live, and performance improves as we optimise."
      }
    ]
  },
  {
    "id": "service-07",
    "title": "E-commerce Marketing",
    "slug": "ecommerce-marketing",
    "status": "published",
    "category": "Marketing",
    "summary": "Turn store visitors into repeat buyers with proven e-commerce marketing.",
    "overview": "Traffic is only part of selling online. We improve how shoppers find products, how they buy, and how often they come back, using data from your store to guide every change.",
    "image": "/services/ecommerce-marketing.svg",
    "features": [
      "Product feed optimisation for Google and Meta",
      "Email and SMS campaigns",
      "Abandoned cart recovery",
      "Conversion rate optimisation",
      "Customer retention programmes",
      "Sales analytics dashboards"
    ],
    "process": [
      {
        "title": "Audit",
        "text": "We review your store's funnel, products and analytics."
      },
      {
        "title": "Plan",
        "text": "We prioritise the changes with the biggest impact."
      },
      {
        "title": "Run",
        "text": "We launch campaigns, tests and improvements."
      },
      {
        "title": "Improve",
        "text": "We measure results and keep refining."
      }
    ],
    "faqs": [
      {
        "q": "Which platforms do you work with?",
        "a": "We work with WooCommerce, Shopify and most major e-commerce platforms."
      },
      {
        "q": "Do you run email marketing too?",
        "a": "Yes. We set up automated flows such as welcome, abandoned cart and post-purchase emails."
      }
    ]
  },
  {
    "id": "service-08",
    "title": "Social Media Marketing",
    "slug": "social-media-marketing",
    "status": "published",
    "category": "Marketing",
    "summary": "Build a community and a brand that people trust.",
    "overview": "We plan, create and manage social content that fits each platform and speaks to your customers. Our focus is steady growth, real conversations and content that makes people act.",
    "image": "/services/social-media-marketing.svg",
    "features": [
      "Channel strategy and content planning",
      "Content calendars and graphic design",
      "Community management and replies",
      "Influencer outreach and partnerships",
      "Monthly performance reports",
      "Paid social campaigns"
    ],
    "process": [
      {
        "title": "Strategy",
        "text": "We choose the platforms and goals that matter for your business."
      },
      {
        "title": "Create",
        "text": "We plan and design the content calendar."
      },
      {
        "title": "Publish",
        "text": "We schedule posts and manage conversations."
      },
      {
        "title": "Review",
        "text": "We report results and adjust the plan."
      }
    ],
    "faqs": [
      {
        "q": "Which platforms should we use?",
        "a": "It depends on your customers. We recommend the two or three channels that will bring the best return."
      },
      {
        "q": "Can you manage our existing accounts?",
        "a": "Yes. We can work with your current accounts and give your team access."
      }
    ]
  },
  {
    "id": "service-09",
    "title": "Content Marketing",
    "slug": "content-marketing",
    "status": "published",
    "category": "Marketing",
    "summary": "Articles, guides and videos that attract and educate your audience.",
    "overview": "Helpful content earns trust and search traffic over time. We create articles, guides and videos that answer your customers' questions and move them towards buying from you.",
    "image": "/services/content-marketing.svg",
    "features": [
      "Content strategy and topic planning",
      "Blog writing and editing",
      "Video scripts and production",
      "Lead magnets such as guides and ebooks",
      "Content distribution and promotion",
      "Performance tracking"
    ],
    "process": [
      {
        "title": "Research",
        "text": "We study your customers' questions and search demand."
      },
      {
        "title": "Plan",
        "text": "We agree the topics, formats and publishing schedule."
      },
      {
        "title": "Create",
        "text": "We write, design and produce the content."
      },
      {
        "title": "Promote",
        "text": "We share the content and track what works."
      }
    ],
    "faqs": [
      {
        "q": "How often should we publish?",
        "a": "We usually recommend two to four quality pieces each month, rather than many thin ones."
      },
      {
        "q": "Do you write in our brand voice?",
        "a": "Yes. We learn your tone from existing material and check every piece before publishing."
      }
    ]
  }
];

// Homepage design (the new homepage layout). Edited in Pages > Homepage (new design).
export const HOME_DESIGN = {
  "brand": "nexora.",
  "navLinks": [
    {
      "label": "Expertise",
      "href": "#services"
    },
    {
      "label": "Our work",
      "href": "#work"
    },
    {
      "label": "Approach",
      "href": "#process"
    },
    {
      "label": "Contact",
      "href": "#contact"
    }
  ],
  "ctaNav": "Start a project ↗",
  "eyebrow": "Independent digital engineering studio",
  "heroLine1": "Build beyond",
  "heroLine2": "the",
  "heroAccent": "expected.",
  "heroLead": "We design and engineer digital products that solve complex challenges, unlock new possibilities and move businesses forward.",
  "heroCta": "Let's build something ↗",
  "heroLink": "Explore our work ↓",
  "tag1Title": "Intelligent systems",
  "tag1Sub": "AI & automation",
  "tag2Title": "System operational",
  "tag2Sub": "Cloud-native architecture",
  "tag3Title": "Built to scale",
  "tag3Sub": "Engineering without limits",
  "foot1": "Strategy / Design / Engineering",
  "foot2": "Scroll to explore ↓",
  "techTitle": "Built with modern technologies",
  "tech": [
    "⚛ React",
    "Next.js",
    "Node.js",
    "Python",
    "aws",
    "TypeScript"
  ],
  "servicesEyebrow": "01 / What we do",
  "servicesLine1": "Complex problems.",
  "servicesLine2": "Elegant solutions.",
  "servicesLead": "From the first line of code to enterprise-scale platforms, we bring the right expertise to every stage.",
  "services": [
    {
      "num": "01 / ENGINEERING",
      "title": "Custom software development",
      "text": "Scalable web platforms, SaaS products and enterprise applications built around your business.",
      "tone": "",
      "big": true,
      "art": false
    },
    {
      "num": "02 / INTELLIGENCE",
      "title": "AI & automation",
      "text": "Intelligent workflows and AI-powered experiences.",
      "tone": "lav",
      "big": false,
      "art": true
    },
    {
      "num": "03 / EXPERIENCE",
      "title": "Product design & apps",
      "text": "Human-centered interfaces and seamless mobile experiences.",
      "tone": "",
      "big": false,
      "art": true
    },
    {
      "num": "04 / INFRASTRUCTURE",
      "title": "Cloud & DevOps",
      "text": "Reliable infrastructure and continuous delivery.",
      "tone": "",
      "big": false,
      "art": false
    },
    {
      "num": "05 / EVOLUTION",
      "title": "Digital transformation",
      "text": "Modernize legacy systems and connect business operations.",
      "tone": "lav",
      "big": false,
      "art": false
    }
  ],
  "editorLines": [
    "export async function buildProduct() {",
    "  const idea = await discover();",
    "  const product = engineer(idea);",
    "  return product.scale();",
    "}"
  ],
  "workEyebrow": "02 / Product concepts",
  "workTitle": "Ideas made tangible.",
  "workLead": "Explore concept projects demonstrating our approach to digital products and experiences.",
  "projects": [
    {
      "name": "Orbit Analytics",
      "meta": "SaaS platform · Concept project"
    },
    {
      "name": "Flow Finance",
      "meta": "Mobile experience · Concept project"
    }
  ],
  "processEyebrow": "03 / How we work",
  "processLine1": "Clarity at",
  "processLine2": "every step.",
  "processLead": "A collaborative process designed to turn uncertainty into measurable progress.",
  "steps": [
    {
      "title": "Discover & define",
      "text": "Understand your goals, users and technical constraints. Establish a roadmap with clear priorities."
    },
    {
      "title": "Design & prototype",
      "text": "Translate ideas into interactive experiences and validate the product direction."
    },
    {
      "title": "Develop & test",
      "text": "Build in iterative releases with code reviews, quality assurance and continuous feedback."
    },
    {
      "title": "Launch & evolve",
      "text": "Deploy, monitor and improve your product as business needs grow."
    }
  ],
  "contactEyebrow": "04 / Let's collaborate",
  "contactLine1": "What will we",
  "contactLine2": "build together?",
  "contactCta": "Start a conversation ↗",
  "contactEmail": "hello@example.com",
  "footerTag": "Digital engineering. Human impact.",
  "footerCopy": "© 2026 Nexora · Demo website"
};

// Header and footer menus (managed in Pages > Header & Footer)
export const HEADER_MENU = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Shop", href: "/shop" },
  { label: "Deviser smart product configurator", href: "/smart-configurator" },
  { label: "Blog", href: "/blog" },
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
  { label: "Documentation", href: "https://technodeviser.com/documentation", external: true },
  { label: "My Account", href: "/account" },
];
export const FOOTER_MENU = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Deviser smart product configurator", href: "/smart-configurator" },
  { label: "Blog", href: "/blog" },
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
];

// Shop details for each product (test values; edit in the admin under Products > Shop)
const SHOP = {
  watch: { enabled: true, category: "Smart devices", sku: "CHR-001", stock: 25, featured: true },
  laptop: { enabled: true, category: "Electronics", sku: "LAP-014", stock: 8, featured: true },
  "running-shoes": { enabled: true, category: "Footwear", sku: "RUN-220", stock: 40, featured: false },
  "lounge-chair": { enabled: true, category: "Furniture", sku: "CHR-500", stock: 5, featured: false },
  headphones: { enabled: true, category: "Audio", sku: "AUD-310", stock: 0, featured: true },
  bicycle: { enabled: true, category: "Mobility", sku: "BIC-101", stock: 12, featured: false },
  sunglasses: { enabled: true, category: "Accessories", sku: "SUN-077", stock: null, featured: false },
  backpack: { enabled: true, category: "Accessories", sku: "BAG-150", stock: 30, featured: false },
  "charging-dock": { enabled: true, category: "Electronics", sku: "DOC-900", stock: 15, featured: true },
  "desk-mat": { enabled: true, category: "Accessories", sku: "MAT-420", stock: null, featured: false },
  "phone-stand": { enabled: true, category: "Accessories", sku: "STD-050", stock: 60, featured: false },
  "water-bottle": { enabled: true, category: "Lifestyle", sku: "BTL-024", stock: 3, featured: true },
};

// Store settings: shipping, tax, payments, coupons, emails (managed in Store in the admin)
export const STORE = {
  "shippingZones": [
    {
      "id": "z-india",
      "name": "India",
      "countries": [
        "IN"
      ],
      "states": [],
      "postcodes": [],
      "enabled": true,
      "methods": [
        {
          "id": "m-flat",
          "type": "flat",
          "label": "Standard delivery",
          "cost": 99,
          "minOrder": 0,
          "enabled": true
        },
        {
          "id": "m-free",
          "type": "free",
          "label": "Free shipping",
          "cost": 0,
          "minOrder": 1999,
          "enabled": true
        },
        {
          "id": "m-pickup",
          "type": "pickup",
          "label": "Local pickup",
          "cost": 0,
          "minOrder": 0,
          "enabled": false
        }
      ]
    },
    {
      "id": "z-world",
      "name": "Rest of the world",
      "countries": [
        "*"
      ],
      "states": [],
      "postcodes": [],
      "enabled": true,
      "methods": [
        {
          "id": "m-intl",
          "type": "flat",
          "label": "International shipping",
          "cost": 1499,
          "minOrder": 0,
          "enabled": true
        }
      ]
    }
  ],
  "taxRules": [
    {
      "id": "t-gst",
      "name": "GST 18%",
      "countries": [
        "IN"
      ],
      "states": [],
      "postcodes": [],
      "rate": 18,
      "enabled": false
    }
  ],
  "payments": [
    {
      "id": "cod",
      "title": "Cash on delivery",
      "description": "Pay in cash when your order arrives.",
      "enabled": true,
      "instructions": ""
    },
    {
      "id": "bank",
      "title": "Bank transfer",
      "description": "Pay by bank transfer before shipping.",
      "enabled": true,
      "instructions": "Bank: Example Bank\nAccount name: Techno Deviser\nAccount number: 0000 0000 0000\nIFSC: EXMP0000000\nPlease use your order number as the payment reference."
    },
    {
      "id": "cheque",
      "title": "Cheque",
      "description": "Send a cheque to our office.",
      "enabled": false,
      "instructions": "Make cheques payable to Techno Deviser."
    }
  ],
  "coupons": [
    {
      "id": "c-welcome",
      "code": "WELCOME10",
      "type": "percent",
      "amount": 10,
      "minOrder": 0,
      "expires": "",
      "usageLimit": null,
      "used": 0,
      "enabled": true
    }
  ],
  "emails": {
    "fromName": "Techno Deviser",
    "fromEmail": "",
    "adminEmail": "",
    "templates": {
      "adminNew": {
        "enabled": true,
        "subject": "New order {order_number} from {customer_name}",
        "body": "A new order was placed.\n\nOrder: {order_number}\nCustomer: {customer_name} ({customer_email})\nPayment: {payment}\nShipping: {shipping}\nTotal: {total}\n\nItems:\n{items}\n\nDelivery address:\n{address}"
      },
      "received": {
        "enabled": true,
        "subject": "We received your order {order_number}",
        "body": "Hi {customer_name},\n\nThank you for your order {order_number}. We will email you when it ships.\n\nItems:\n{items}\n\nShipping: {shipping}\nTotal: {total}\nPayment: {payment}\n\n{payment_instructions}\n\n{store_name}"
      },
      "processing": {
        "enabled": true,
        "subject": "Your order {order_number} is being prepared",
        "body": "Hi {customer_name},\n\nWe are now preparing your order {order_number}.\n\n{store_name}"
      },
      "shipped": {
        "enabled": true,
        "subject": "Your order {order_number} has shipped",
        "body": "Hi {customer_name},\n\nYour order {order_number} is on its way.\n\n{store_name}"
      },
      "delivered": {
        "enabled": true,
        "subject": "Your order {order_number} was delivered",
        "body": "Hi {customer_name},\n\nWe hope you enjoy your order {order_number}. Thank you for shopping with us.\n\n{store_name}"
      },
      "cancelled": {
        "enabled": true,
        "subject": "Your order {order_number} was cancelled",
        "body": "Hi {customer_name},\n\nYour order {order_number} has been cancelled. Reply to this email if you have questions.\n\n{store_name}"
      },
      "refunded": {
        "enabled": true,
        "subject": "Refund for order {order_number}",
        "body": "Hi {customer_name},\n\nWe have refunded {total} for order {order_number}.\n\n{store_name}"
      }
    }
  },
  "smtp": {
    "host": "",
    "port": 587,
    "secure": "starttls",
    "user": "",
    "pass": ""
  },
  "emailLog": []
};

// Everything the site shows, as one object. Admin edits this.
export function defaultContent() {
  return structuredClone({
    settings: SETTINGS,
    text: TEXT,
    nav: NAV,
    stats: STATS,
    heroConfig: CONFIG,
    products: PRODUCTS.map((p) => ({ ...p, config: CONFIGS[p.slug] || {}, shop: SHOP[p.slug] || { enabled: false } })),
    plans: PLANS,
    compare: COMPARE,
    features: FEATURES,
    proFeatures: PRO_FEATURES,
    faqs: FAQS.map(([q, a]) => ({ q, a })),
    services: SERVICES,
    homeDesign: HOME_DESIGN,
    headerMenu: HEADER_MENU,
    footerMenu: FOOTER_MENU,
    optionSets: OPTION_SETS,
    pages: PAGES,
    posts: POSTS,
    orders: [],
    customers: [],
    trash: [],
    store: STORE,
    enquiries: [],
  });
}
