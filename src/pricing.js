// Price rules shared by the website and the server, so the order total is always calculated the same way.
// sel = { groups: { [groupKey]: optionIndex | null }, extras: [true|false], text: "", length: number }

export function unitPrice(cfg = {}, sel = {}) {
  const groupsTotal = (cfg.groups || []).reduce((sum, g) => {
    const i = sel.groups?.[g.key];
    const o = i === undefined || i === null ? null : g.options[i];
    return sum + (o?.price || 0);
  }, 0);
  const extrasTotal = (cfg.extras || []).reduce((sum, e, i) => sum + (sel.extras?.[i] ? e.price : 0), 0);
  const textTotal = cfg.text && (sel.text || "").trim() ? cfg.text.price : 0;
  const lengthTotal = cfg.length ? cfg.length.base + (sel.length ?? cfg.length.default ?? 0) * cfg.length.perCm : 0;
  return (cfg.base || 0) + groupsTotal + extrasTotal + textTotal + lengthTotal;
}

// Short lines describing the choices, shown in the cart and on orders
export function describeSel(cfg = {}, sel = {}) {
  const lines = [];
  (cfg.groups || []).forEach((g) => {
    const i = sel.groups?.[g.key];
    if (i !== undefined && i !== null && g.options[i]) lines.push(`${g.label}: ${g.options[i].name}`);
  });
  (cfg.extras || []).forEach((e, i) => { if (sel.extras?.[i]) lines.push(e.name); });
  if (cfg.text && (sel.text || "").trim()) lines.push(`${cfg.text.label}: ${sel.text.trim()}`);
  if (cfg.length) lines.push(`Length: ${sel.length ?? cfg.length.default} cm`);
  return lines;
}

// Formats an amount with the store's currency settings (symbol, position, decimals, number style)
export function formatMoney(n, s = {}) {
  const dec = Number.isInteger(s.currencyDecimals) ? s.currencyDecimals : 0;
  const num = Number(n || 0).toLocaleString(s.currencyLocale || "en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const sym = s.currency ?? "₹";
  return s.currencyPosition === "after" ? `${num} ${sym}` : `${sym}${num}`;
}
