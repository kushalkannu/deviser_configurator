import { createContext, useContext, useEffect, useState } from "react";
import { defaultContent } from "./defaults.js";

const ContentCtx = createContext(defaultContent());

// Loads site content from the server. Falls back to the built-in defaults if the server is unreachable.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => defaultContent());
  useEffect(() => {
    fetch("/api/content")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setContent({ ...defaultContent(), ...data }))
      .catch(() => {});
  }, []);
  return <ContentCtx.Provider value={content}>{children}</ContentCtx.Provider>;
}

export const useContent = () => useContext(ContentCtx);

// Sends an enquiry or configuration request to the server
export async function submitEnquiry(payload) {
  const r = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error("Could not send");
  return r.json();
}
