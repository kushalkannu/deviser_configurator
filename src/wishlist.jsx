import { createContext, useContext, useEffect, useState } from "react";

// The wishlist is kept in the browser (no account needed), like the cart
const WishCtx = createContext(null);
const KEY = "deviser-wishlist";

export function WishlistProvider({ children }) {
  const [slugs, setSlugs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(slugs)); }, [slugs]);
  const has = (slug) => slugs.includes(slug);
  const toggle = (slug) => setSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  const remove = (slug) => setSlugs((prev) => prev.filter((s) => s !== slug));
  return <WishCtx.Provider value={{ slugs, has, toggle, remove, count: slugs.length }}>{children}</WishCtx.Provider>;
}

export const useWishlist = () => useContext(WishCtx);
