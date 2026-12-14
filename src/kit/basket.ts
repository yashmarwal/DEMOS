import { useCallback, useEffect, useState } from "react";

/** Enquiry list ("I'm interested in these") kept for the browser tab, per sample site. */
export function useBasket(slug: string) {
  const key = `pl-basket:${slug}`;
  const [items, setItems] = useState<string[]>(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(key) || "[]");
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(items));
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent("pl-basket", { detail: key }));
  }, [key, items]);
  useEffect(() => {
    const h = (e: Event) => {
      if ((e as CustomEvent).detail !== key) return;
      try {
        const v = JSON.parse(sessionStorage.getItem(key) || "[]");
        setItems((cur) => (JSON.stringify(cur) === JSON.stringify(v) ? cur : v));
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("pl-basket", h);
    return () => window.removeEventListener("pl-basket", h);
  }, [key]);
  const has = useCallback((id: string) => items.includes(id), [items]);
  const toggle = useCallback((id: string) => setItems((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])), []);
  const clear = useCallback(() => setItems([]), []);
  return { items, has, toggle, clear, count: items.length };
}
