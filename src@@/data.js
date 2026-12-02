export const CONFIG = {
  case: [
    { name: "Silver", color: "#cfd6e4", price: 0 },
    { name: "Gold", color: "#e0b84f", price: 120 },
    { name: "Black", color: "#2a2f3a", price: 30 },
    { name: "Rose", color: "#e8a08f", price: 90 },
  ],
  strap: [
    { name: "Black", color: "#1b1f2a", price: 0 },
    { name: "Brown", color: "#7a4b2a", price: 20 },
    { name: "Blue", color: "#2f5bff", price: 15 },
    { name: "Green", color: "#1f7a5a", price: 25 },
  ],
  dial: [
    { name: "Navy", color: "#12235e", price: 0, text: "#fff" },
    { name: "White", color: "#f4f6fb", price: 0, text: "#12235e" },
    { name: "Green", color: "#14503a", price: 20, text: "#fff" },
    { name: "Black", color: "#0e0f14", price: 10, text: "#fff" },
  ],
};

export const PRODUCTS = [
  {
    slug: "watch",
    name: "Smart Watch",
    desc: "Case, strap and dial options. Switch between Front and Back views or 3D rotation.",
    img: "/products/watch.svg",
    opts: ["Silver case", "Black strap", "Navy dial", "Sapphire glass"],
    colors: ["#2f5bff", "#1b1f2a", "#e0b84f", "#7c3aed"],
  },
  {
    slug: "laptop",
    name: "Laptop",
    desc: "Body colour, keyboard and engraving options.",
    img: "/products/laptop.svg",
    opts: ["14-inch", "16-inch", "Backlit keyboard", "Engraving"],
    colors: ["#8e97b5", "#2f5bff", "#10b981", "#111827"],
  },
  {
    slug: "running-shoes",
    name: "Running Shoes",
    desc: "Upper colour and sole options.",
    img: "/products/running-shoes.svg",
    opts: ["Size 9", "Size 10"],
    colors: ["#ef4444", "#2f5bff", "#f59e0b", "#10b981"],
  },
  {
    slug: "lounge-chair",
    name: "Lounge Chair",
    desc: "Fabric colour and leg finish options.",
    img: "/products/lounge-chair.svg",
    opts: ["Fabric", "Leather", "Oak legs", "Walnut legs"],
    colors: ["#7c3aed", "#c08457", "#2f5bff", "#64748b"],
  },
  {
    slug: "headphones",
    name: "Wireless Headphones",
    desc: "Ear cup colour, headband and cushion options, with engraving or a carry case.",
    img: "/products/headphones.svg",
    opts: ["Standard band", "Padded band"],
    colors: ["#111827", "#f5f5f4", "#2f5bff", "#e11d48"],
  },
  {
    slug: "bicycle",
    name: "City Bicycle",
    desc: "Frame colour, frame size and gear options, with a frame name or lights kit.",
    img: "/products/bicycle.svg",
    opts: ["Frame S", "Frame M", "Frame L"],
    colors: ["#2f5bff", "#10b981", "#ef4444", "#111827"],
  },
  {
    slug: "sunglasses",
    name: "Sunglasses",
    desc: "Frame colour and lens options, with engraved temple text or a UV case.",
    img: "/products/sunglasses.svg",
    opts: ["Standard fit", "Large fit"],
    colors: ["#111827", "#8b5a2b", "#94a3b8", "#f59e0b"],
  },
  {
    slug: "backpack",
    name: "Travel Backpack",
    desc: "Body colour, capacity and zip finish, with a name tag or laptop sleeve.",
    img: "/products/backpack.svg",
    opts: ["20 litre", "30 litre"],
    colors: ["#1f2937", "#2f5bff", "#10b981", "#ef4444"],
  },
];

export const FEATURES = {
  Visuals: [
    ["🖼️", "Multi-Angle 2D", "Front, back and custom viewing angles for each product."],
    ["🧊", "Interactive 3D", "Google model-viewer with GLB and GLTF models."],
    ["♾️", "Unlimited mappings", "The free 20-mapping limit per product is removed."],
    ["🪗", "Accordion layout", "Expandable, collapsible option groups for long lists."],
    ["🪜", "Multi-step flow", "Step-by-step customization with progress and navigation."],
    ["🎞️", "Rich layouts", "Works with Default, Reverse, Equal Split and Popup / Slide."],
  ],
  Inputs: [
    ["☑️", "Multiple selection", "Checkbox options let shoppers pick several choices per group."],
    ["📝", "Notes input", "Collect special instructions and personalized notes."],
    ["📏", "Range slider", "Numeric values with limits, units and per-unit pricing."],
    ["🔤", "Custom text", "Names, initials and engraving text."],
    ["📤", "Image upload", "Logos, artwork and reference images from customers."],
    ["📦", "Stock control", "Per-option stock, auto reduce, restore and out-of-stock disable."],
  ],
  Commerce: [
    ["🛒", "WooCommerce", "Direct product linking and dynamic cart pricing."],
    ["🧾", "Order details", "Configuration snapshots saved with every order."],
    ["📩", "Lead forms", "Contact Form 7, WPForms and custom AJAX forms with HTML emails."],
    ["❤️", "Wishlist", "Customers save and revisit customized configurations."],
    ["📄", "PDF spec sheet", "Download a specification sheet right in the browser."],
    ["🔗", "Share & save", "WhatsApp, Facebook, LinkedIn, Reddit, links and save-for-later."],
  ],
  Workflow: [
    ["🧩", "Page builders", "Elementor, WPBakery, Avada, Divi and Gutenberg blocks."],
    ["⚡", "Demo templates", "Import ready-made product templates in one click."],
    ["💾", "Saved templates", "Turn any configuration into a reusable blueprint."],
    ["📑", "Duplication", "Clone products with groups, options, pricing and mappings."],
    ["🔄", "ZIP export / import", "Move products between WordPress sites."],
    ["📊", "Analytics", "Views, interactions, cart activity, revenue and wishlist saves."],
  ],
};

// [label, free, pro] — true = included, false = not included, string = limit text
export const COMPARE = [
  ["Configurator core"],
  ["Single-angle 2D image configurator", true, true],
  ["Multi-angle 2D (Front, Back, custom)", false, true],
  ["Interactive 3D (GLB / GLTF)", false, true],
  ["Image combination mappings", "Up to 20 / product", "Unlimited"],
  ["Frontend layouts", "4 layouts", "5 + Accordion"],
  ["Option types: Button, Radio, Dropdown, Swatches, Image Cards", true, true],
  ["Multi-step configuration with progress", false, true],
  ["Options & inputs"],
  ["Real-time price & option-based pricing", true, true],
  ["Default selections, summary & reset", true, true],
  ["Checkbox multiple selection", false, true],
  ["Text / notes input", false, true],
  ["Dynamic range slider with units", false, true],
  ["Custom text input (names, engraving)", false, true],
  ["Custom image upload", false, true],
  ["Option stock management", false, true],
  ["Integrations"],
  ["Shortcode embedding", true, true],
  ["Elementor, WPBakery, Avada, Divi & Gutenberg blocks", false, true],
  ["WooCommerce integration", false, true],
  ["Built-in inquiry form", true, true],
  ["Contact Form 7, WPForms & AJAX forms", false, true],
  ["Customer experience"],
  ["Customer wishlist", false, true],
  ["PDF specification download", false, true],
  ["Shareable design links", false, true],
  ["Save & continue later", false, true],
  ["Admin tools"],
  ["Global typography, styling & custom currency", true, true],
  ["Product duplication", false, true],
  ["Demo templates & saved templates", false, true],
  ["ZIP export & import", false, true],
  ["Analytics dashboard & advanced reporting", false, true],
];

export const PRO_FEATURES = [
  "Multi-angle 2D & interactive 3D",
  "Unlimited image mappings",
  "Accordion, multi-step & all layouts",
  "Checkbox, notes, slider & uploads",
  "Option stock management",
  "WooCommerce & page builder integrations",
  "Wishlist, PDF spec & sharing",
  "Contact Form 7, WPForms & AJAX forms",
  "Analytics dashboard & reporting",
  "ZIP export, import & duplication",
  "Demo & saved templates",
];

// price: original (struck) and final; null for Free/Custom
export const PLANS = [
  { name: "Free", sub: "Try it on your site", now: "$0", suffix: "forever", off: null, btn: "Download Free", href: "https://wordpress.org/plugins/deviser-smart-product-configurator/", outline: true, external: true },
  { name: "1 Website", sub: "For a single store", was: "$100", now: "$85", suffix: "/ year", off: "15% off", btn: "Buy 1 Website", href: "https://technodeviser.com/contact-us" },
  { name: "3 Websites", sub: "For small teams", was: "$300", now: "$180", suffix: "/ year", off: "40% off", btn: "Buy 3 Websites", href: "https://technodeviser.com/contact-us", hot: true },
  { name: "10 Websites", sub: "For growing agencies", was: "$1000", now: "$335", suffix: "/ year", off: "66.5% off", btn: "Buy 10 Websites", href: "https://technodeviser.com/contact-us" },
  { name: "Unlimited", sub: "For large agencies", now: "Custom", suffix: "tailored pricing", off: null, btn: "Contact us", href: "https://technodeviser.com/contact-us", outline: true, custom: true },
];

export const FAQS = [
  ["Do I need the free plugin first?", "Yes. Pro is an add-on that extends the free Deviser Smart Product Configurator, which is available on WordPress.org."],
  ["Does it work with WooCommerce?", "Yes. Link products directly, get dynamic cart pricing, configuration snapshots and full details in each order."],
  ["Which page builders are supported?", "Elementor, WPBakery, Avada (Fusion Builder), Divi Builder and Gutenberg blocks, plus a shortcode for anything else."],
  ["What is the difference between 2D and 3D?", "2D shows pre-made angle images that switch when options change. 3D loads a GLB or GLTF model that customers can rotate and inspect from any direction."],
  ["Can I move products between websites?", "Yes. Export a product or full configuration as a ZIP and import it on another WordPress site, or save it as a reusable template."],
];

export const NAV = [
  { label: "How it works", href: "#how" },
  { label: "Product Demo", href: "#demos" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
  { label: "Blog", href: "/blog" },
  { label: "Documentation", href: "https://technodeviser.com/documentation", external: true },
  { label: "My Account", href: "https://technodeviser.com/my-account", external: true },
];
