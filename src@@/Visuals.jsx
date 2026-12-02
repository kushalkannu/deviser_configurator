// Hero watch: front face and caseback, colours driven by props
export function Watch({ caseColor, strapColor, dialColor, dialText, engraving, glass, view }) {
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const r1 = i % 3 ? 44 : 41;
    const r2 = 47;
    ticks.push(
      <line
        key={i}
        x1={100 + Math.sin(a) * r1}
        y1={130 - Math.cos(a) * r1}
        x2={100 + Math.sin(a) * r2}
        y2={130 - Math.cos(a) * r2}
        strokeWidth={i % 3 ? 1 : 2}
        stroke={dialText}
      />
    );
  }
  const front = view !== "b";
  return (
    <svg viewBox="0 0 200 270" className="watch-svg">
      <g>
        <rect x="68" y="0" width="64" height="82" rx="10" fill={strapColor} />
        <line x1="76" y1="6" x2="76" y2="76" stroke="#fff" strokeDasharray="3 3" opacity=".35" />
        <line x1="124" y1="6" x2="124" y2="76" stroke="#fff" strokeDasharray="3 3" opacity=".35" />
      </g>
      <g>
        <rect x="68" y="178" width="64" height="92" rx="10" fill={strapColor} />
        <line x1="76" y1="184" x2="76" y2="264" stroke="#fff" strokeDasharray="3 3" opacity=".35" />
        <line x1="124" y1="184" x2="124" y2="264" stroke="#fff" strokeDasharray="3 3" opacity=".35" />
        <circle cx="100" cy="224" r="3" fill="#0003" />
        <circle cx="100" cy="238" r="3" fill="#0003" />
      </g>
      <rect x="160" y="122" width="12" height="16" rx="3" fill={caseColor} />
      <circle cx="100" cy="130" r="64" fill={caseColor} />
      <circle cx="100" cy="130" r="56" fill="#0002" />
      {front ? (
        <g>
          <circle cx="100" cy="130" r="51" fill={dialColor} />
          {ticks}
          <text x="100" y="98" textAnchor="middle" fontSize="7" letterSpacing="2" fill={dialText}>CHRONOS</text>
          <text x="100" y="168" textAnchor="middle" fontSize="8" fill={dialText}>{engraving}</text>
          <line className="hand-h" x1="100" y1="130" x2="100" y2="105" strokeWidth="3.5" strokeLinecap="round" stroke={dialText} />
          <line className="hand-m" x1="100" y1="130" x2="100" y2="92" strokeWidth="2.5" strokeLinecap="round" stroke={dialText} />
          <line className="hand-s" x1="100" y1="140" x2="100" y2="88" stroke="#ef4444" strokeWidth="1.2" />
          <circle cx="100" cy="130" r="3" fill="#ef4444" />
          {glass && <circle cx="100" cy="130" r="51" fill="#fff" opacity=".35" />}
        </g>
      ) : (
        <g>
          <circle cx="100" cy="130" r="48" fill="#0003" />
          <text x="100" y="104" textAnchor="middle" fontSize="7" fill="#fff" opacity=".7" letterSpacing="1.5">CASEBACK</text>
          <text x="100" y="134" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{engraving || "YOUR TEXT"}</text>
          <text x="100" y="160" textAnchor="middle" fontSize="6" fill="#fff" opacity=".6">WATER RESISTANT 50M</text>
        </g>
      )}
    </svg>
  );
}

import { useState } from "react";

// Shows a product photo, or the drawing if the photo is missing
export function ProductImage({ src, slug, color, className = "pimg" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <ProductDrawing slug={slug} color={color} />;
  return <img src={src} alt={slug} className={className} onError={() => setFailed(true)} />;
}

// Simple product drawings used for the demo cards and product pages
export function ProductDrawing({ slug, color }) {
  if (slug === "watch") {
    return (
      <svg viewBox="0 0 200 220" className="product-svg">
        <rect x="72" y="0" width="56" height="70" rx="10" fill={color} opacity=".55" />
        <rect x="72" y="150" width="56" height="70" rx="10" fill={color} opacity=".55" />
        <circle cx="100" cy="110" r="54" fill={color} />
        <circle cx="100" cy="110" r="44" fill="#fff" />
        <line x1="100" y1="110" x2="100" y2="80" stroke="#0b1437" strokeWidth="3" strokeLinecap="round" />
        <line x1="100" y1="110" x2="124" y2="110" stroke="#0b1437" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (slug === "laptop") {
    return (
      <svg viewBox="0 0 200 180" className="product-svg">
        <rect x="36" y="20" width="128" height="92" rx="8" fill={color} />
        <rect x="46" y="30" width="108" height="72" rx="3" fill="#0b1437" />
        <rect x="56" y="42" width="60" height="6" rx="3" fill="#7da2ff" opacity=".6" />
        <rect x="56" y="54" width="88" height="4" rx="2" fill="#fff" opacity=".3" />
        <rect x="56" y="64" width="72" height="4" rx="2" fill="#fff" opacity=".3" />
        <path d="M14 118h172l-10 22H24z" fill={color} />
        <rect x="88" y="122" width="24" height="5" rx="2" fill="#0003" />
      </svg>
    );
  }
  if (slug === "running-shoes") {
    return (
      <svg viewBox="0 0 220 160" className="product-svg">
        <path d="M30 92 Q34 46 70 44 L98 58 Q128 66 140 84 L186 92 Q196 100 188 112 L30 118 Z" fill={color} />
        <rect x="26" y="112" width="166" height="18" rx="9" fill="#fff" stroke="#e3e8fb" />
        <path d="M70 60 L90 72 M80 54 L98 66" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      </svg>
    );
  }
  if (slug === "headphones") {
    return (
      <svg viewBox="0 0 200 200" className="product-svg">
        <path d="M40 120 Q40 28 100 28 Q160 28 160 120" fill="none" stroke="#1f2937" strokeWidth="12" strokeLinecap="round" />
        <rect x="26" y="108" width="36" height="62" rx="14" fill={color} />
        <rect x="138" y="108" width="36" height="62" rx="14" fill={color} />
      </svg>
    );
  }
  if (slug === "bicycle") {
    return (
      <svg viewBox="0 0 220 160" className="product-svg">
        <circle cx="50" cy="110" r="36" fill="none" stroke="#1f2937" strokeWidth="6" />
        <circle cx="170" cy="110" r="36" fill="none" stroke="#1f2937" strokeWidth="6" />
        <path d="M50 110 L95 60 L150 110 M95 60 L120 110 L50 110" fill="none" stroke={color} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M95 60 L115 38 L128 38" fill="none" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
        <path d="M84 52 L104 52" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }
  if (slug === "sunglasses") {
    return (
      <svg viewBox="0 0 220 120" className="product-svg">
        <rect x="20" y="30" width="74" height="50" rx="22" fill={color} />
        <rect x="126" y="30" width="74" height="50" rx="22" fill={color} />
        <rect x="32" y="40" width="50" height="30" rx="14" fill="#1e293b" opacity=".85" />
        <rect x="138" y="40" width="50" height="30" rx="14" fill="#1e293b" opacity=".85" />
        <rect x="94" y="42" width="32" height="8" rx="4" fill={color} />
        <path d="M20 42 L6 36 M200 42 L214 36" stroke={color} strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }
  if (slug === "backpack") {
    return (
      <svg viewBox="0 0 180 220" className="product-svg">
        <path d="M70 40 Q90 8 110 40" fill="none" stroke="#1f2937" strokeWidth="6" strokeLinecap="round" />
        <rect x="36" y="36" width="108" height="170" rx="26" fill={color} />
        <rect x="52" y="120" width="76" height="66" rx="14" fill="#0b1437" opacity=".25" />
        <path d="M90 40 L90 120" stroke="#0b1437" strokeWidth="2" opacity=".3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" className="product-svg">
      <rect x="48" y="30" width="104" height="82" rx="22" fill={color} />
      <rect x="30" y="100" width="140" height="44" rx="18" fill={color} />
      <rect x="44" y="144" width="12" height="36" rx="4" fill="#3b2f2a" />
      <rect x="144" y="144" width="12" height="36" rx="4" fill="#3b2f2a" />
    </svg>
  );
}
