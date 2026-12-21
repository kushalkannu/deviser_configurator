import { createContext, useContext, useEffect, useState } from "react";
import { useContent } from "./content.jsx";

// An item is only valid when every required option was chosen on the product page
const isComplete = (item, products) => {
  const p = products.find((x) => x.slug === item.slug);
  if (!p) return false;
  return (p.config?.groups || []).every((g) => !g.required || Number.isInteger(item.sel?.groups?.[g.key]));
};

// The cart is kept in the browser, so it survives page changes and reloads
const CartCtx = createContext(null);
const KEY = "deviser-cart";

export function CartProvider({ children }) {
  const { products } = useContent();
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);
  // Quietly drop items saved before their options were checked. The customer adds them again from the product page.
  useEffect(() => {
    if (!products.length) return;
    setItems((prev) => prev.filter((i) => isComplete(i, products)));
  }, [products]);

  // Adding the same product with the same choices increases its quantity
  const add = (item) => setItems((prev) => {
    const found = prev.find((p) => p.key === item.key);
    if (found) return prev.map((p) => (p.key === item.key ? { ...p, qty: Math.min(99, p.qty + item.qty) } : p));
    return [...prev, item];
  });
  const setQty = (key, qty) => setItems((prev) => prev.map((p) => (p.key === key ? { ...p, qty: Math.max(1, Math.min(99, qty)) } : p)));
  const remove = (key) => setItems((prev) => prev.filter((p) => p.key !== key));
  const clear = () => setItems([]);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return <CartCtx.Provider value={{ items, add, setQty, remove, clear, count }}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
