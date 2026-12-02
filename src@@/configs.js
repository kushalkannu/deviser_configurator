// Options, prices and preview settings for each product demo.
// All names and prices are placeholders. Edit them here.
// Option prices are added to the base price. A group with required:true must be chosen before continuing.
export const CONFIGS = {
  watch: {
    name: "Smart Watch",
    category: "Demo Cat",
    desc: "Choose the case, strap and dial, then add engraving, extras and a length.",
    preview: "watch",
    views: ["Front", "Back"],
    base: 0,
    length: { base: 100, perCm: 10, max: 100, default: 10 },
    groups: [
      { key: "case", label: "Case", required: true, type: "chips", options: [
        { name: "Black case", price: 0, color: "#2a2f3a" },
        { name: "Gold case", price: 120, color: "#e0b84f" },
      ] },
      { key: "strap", label: "Strap", required: true, type: "swatch", options: [
        { name: "Blue strap", price: 15, color: "#2f5bff" },
        { name: "Green strap", price: 25, color: "#10b981" },
      ] },
      { key: "dial", label: "Dial", required: false, type: "chips", options: [
        { name: "Navy dial", price: 0, bg: "#12235e", text: "#fff" },
        { name: "White dial", price: 10, bg: "#f4f6fb", text: "#12235e" },
        { name: "Green dial", price: 20, bg: "#14503a", text: "#fff" },
      ] },
    ],
    text: { label: "Person Name", placeholder: "Name to engrave", price: 15, max: 12 },
    extras: [{ name: "Sapphire glass", price: 40 }],
  },
  laptop: {
    name: "Laptop",
    category: "Demo Cat",
    desc: "Choose the body colour, screen size and keyboard, then add an engraving or extras.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 899,
    groups: [
      { key: "body", label: "Body colour", required: true, type: "swatch", options: [
        { name: "Silver", price: 0, color: "#8e97b5" },
        { name: "Blue", price: 20, color: "#2f5bff" },
        { name: "Emerald", price: 20, color: "#10b981" },
        { name: "Graphite", price: 0, color: "#111827" },
      ] },
      { key: "size", label: "Screen size", required: true, type: "chips", options: [
        { name: "14-inch", price: 0 },
        { name: "16-inch", price: 200 },
      ] },
      { key: "keyboard", label: "Keyboard", required: false, type: "chips", options: [
        { name: "Standard", price: 0 },
        { name: "Backlit", price: 40 },
      ] },
    ],
    text: { label: "Engraving on lid", placeholder: "Text to engrave", price: 25, max: 16 },
    extras: [{ name: "Extended warranty", price: 99 }],
  },
  "running-shoes": {
    name: "Running Shoes",
    category: "Demo Cat",
    desc: "Choose your size and upper colour, then pick lace colour and add a name print.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 129,
    groups: [
      { key: "size", label: "Size", required: true, type: "chips", options: [
        { name: "Size 9", price: 0 },
        { name: "Size 10", price: 0 },
      ] },
      { key: "upper", label: "Upper colour", required: true, type: "swatch", options: [
        { name: "Red", price: 0, color: "#ef4444" },
        { name: "Blue", price: 5, color: "#2f5bff" },
        { name: "Amber", price: 5, color: "#f59e0b" },
        { name: "Green", price: 10, color: "#10b981" },
      ] },
      { key: "lace", label: "Lace colour", required: false, type: "swatch", options: [
        { name: "Red", price: 0, color: "#ef4444" },
        { name: "Blue", price: 0, color: "#2f5bff" },
        { name: "Amber", price: 0, color: "#f59e0b" },
        { name: "Green", price: 0, color: "#10b981" },
      ] },
    ],
    text: { label: "Name print", placeholder: "Name to print", price: 15, max: 12 },
    extras: [],
  },
  "lounge-chair": {
    name: "Lounge Chair",
    category: "Demo Cat",
    desc: "Choose the upholstery, leg finish and colour, then add a removable cushion.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 499,
    groups: [
      { key: "fabric", label: "Upholstery", required: true, type: "chips", options: [
        { name: "Fabric", price: 0 },
        { name: "Leather", price: 300 },
      ] },
      { key: "legs", label: "Leg finish", required: true, type: "chips", options: [
        { name: "Oak legs", price: 0 },
        { name: "Walnut legs", price: 80 },
      ] },
      { key: "colour", label: "Colour", required: true, type: "swatch", options: [
        { name: "Purple", price: 0, color: "#7c3aed" },
        { name: "Tan", price: 0, color: "#c08457" },
        { name: "Blue", price: 20, color: "#2f5bff" },
        { name: "Grey", price: 20, color: "#64748b" },
      ] },
    ],
    text: null,
    extras: [{ name: "Removable cushion", price: 60 }],
  },
  headphones: {
    name: "Wireless Headphones",
    category: "Demo Cat",
    desc: "Choose the ear cup colour and headband, then add a cushion finish.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 199,
    groups: [
      { key: "cups", label: "Ear cup colour", required: true, type: "swatch", options: [
        { name: "Black", price: 0, color: "#111827" },
        { name: "White", price: 0, color: "#f5f5f4" },
        { name: "Blue", price: 15, color: "#2f5bff" },
        { name: "Rose", price: 15, color: "#e11d48" },
      ] },
      { key: "band", label: "Headband", required: true, type: "chips", options: [
        { name: "Standard band", price: 0 },
        { name: "Padded band", price: 30 },
      ] },
      { key: "cushion", label: "Cushion", required: false, type: "chips", options: [
        { name: "Memory foam", price: 0 },
        { name: "Velour", price: 10 },
      ] },
    ],
    text: { label: "Name engraving", placeholder: "Name to engrave", price: 20, max: 12 },
    extras: [{ name: "Carry case", price: 45 }],
  },
  bicycle: {
    name: "City Bicycle",
    category: "Demo Cat",
    desc: "Choose the frame colour, size and gears, then add a lights kit.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 349,
    groups: [
      { key: "frame", label: "Frame colour", required: true, type: "swatch", options: [
        { name: "Blue", price: 0, color: "#2f5bff" },
        { name: "Green", price: 0, color: "#10b981" },
        { name: "Red", price: 20, color: "#ef4444" },
        { name: "Black", price: 30, color: "#111827" },
      ] },
      { key: "size", label: "Frame size", required: true, type: "chips", options: [
        { name: "Small", price: 0 },
        { name: "Medium", price: 0 },
        { name: "Large", price: 20 },
      ] },
      { key: "gears", label: "Gears", required: false, type: "chips", options: [
        { name: "Single speed", price: 0 },
        { name: "7-speed", price: 120 },
      ] },
    ],
    text: { label: "Frame name", placeholder: "Name to print on frame", price: 30, max: 10 },
    extras: [{ name: "Lights and bell kit", price: 35 }],
  },
  sunglasses: {
    name: "Sunglasses",
    category: "Demo Cat",
    desc: "Choose the frame colour and lens type, then add a UV case.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 129,
    groups: [
      { key: "frame", label: "Frame colour", required: true, type: "swatch", options: [
        { name: "Black", price: 0, color: "#111827" },
        { name: "Tortoise", price: 10, color: "#8b5a2b" },
        { name: "Silver", price: 15, color: "#94a3b8" },
        { name: "Amber", price: 20, color: "#f59e0b" },
      ] },
      { key: "lens", label: "Lens type", required: true, type: "chips", options: [
        { name: "Grey", price: 0 },
        { name: "Polarised", price: 40 },
        { name: "Mirror", price: 30 },
      ] },
    ],
    text: { label: "Temple engraving", placeholder: "Text to engrave", price: 15, max: 10 },
    extras: [{ name: "UV protection case", price: 10 }],
  },
  backpack: {
    name: "Travel Backpack",
    category: "Demo Cat",
    desc: "Choose the body colour and capacity, then add a laptop sleeve.",
    preview: "drawing",
    views: ["2D", "3D"],
    base: 149,
    groups: [
      { key: "body", label: "Body colour", required: true, type: "swatch", options: [
        { name: "Charcoal", price: 0, color: "#1f2937" },
        { name: "Blue", price: 10, color: "#2f5bff" },
        { name: "Green", price: 10, color: "#10b981" },
        { name: "Red", price: 15, color: "#ef4444" },
      ] },
      { key: "capacity", label: "Capacity", required: true, type: "chips", options: [
        { name: "20 litre", price: 0 },
        { name: "30 litre", price: 30 },
      ] },
      { key: "zip", label: "Zip finish", required: false, type: "chips", options: [
        { name: "Standard", price: 0 },
        { name: "Waterproof", price: 25 },
      ] },
    ],
    text: { label: "Name tag", placeholder: "Name for the tag", price: 10, max: 14 },
    extras: [{ name: "Laptop sleeve", price: 40 }],
  },
};
