import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PHASELINE, telLink, waLink } from "@/lib/phaseline";
import type { Product, SiteConfig } from "@/sites/types";

export type BasketItem = { id: string; name: string; sku: string; qty: number };

type Ctx = {
  site: SiteConfig;
  /** WhatsApp link with the message already typed */
  wa: (text: string) => string;
  tel: string;
  phone: string;
  email: string;
  basket: BasketItem[];
  addToBasket: (p: Product, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeFromBasket: (id: string) => void;
  clearBasket: () => void;
  basketOpen: boolean;
  setBasketOpen: (v: boolean) => void;
  clean: boolean;
};

const SiteCtx = createContext<Ctx | null>(null);

export function useSite() {
  const c = useContext(SiteCtx);
  if (!c) throw new Error("useSite must be used inside a sample site");
  return c;
}

/** Reads ?name= (show the client's own business name) and ?clean=1 (hide the sample bar). Kept for the session. */
function useOverrides(slug: string) {
  return useMemo(() => {
    if (typeof window === "undefined") return { name: undefined as string | undefined, clean: false };
    const q = new URLSearchParams(window.location.search);
    const key = `pl-demo:${slug}`;
    let saved: { name?: string; clean?: boolean } = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(key) || "{}");
    } catch {
      saved = {};
    }
    const name = q.get("name")?.trim().slice(0, 60) || saved.name;
    const clean = q.has("clean") ? q.get("clean") !== "0" : !!saved.clean;
    try {
      sessionStorage.setItem(key, JSON.stringify({ name, clean }));
    } catch {
      /* private mode */
    }
    return { name, clean };
  }, [slug]);
}

export function SiteProvider({ config, children }: { config: SiteConfig; children: ReactNode }) {
  const o = useOverrides(config.slug);
  const site = useMemo<SiteConfig>(() => {
    if (!o.name) return config;
    // Swap the business name everywhere it is shown, so a prospect sees their own name on the sample.
    return {
      ...config,
      name: o.name,
      shortName: o.name,
      monogram: o.name
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };
  }, [config, o.name]);

  const number = config.contact.whatsapp ?? PHASELINE.whatsapp;
  const phone = config.contact.phoneDisplay ?? PHASELINE.phoneDisplay;
  const email = config.contact.email ?? PHASELINE.email;

  const storeKey = `pl-basket:${config.slug}`;
  const [basket, setBasket] = useState<BasketItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storeKey) || "[]") as BasketItem[];
    } catch {
      return [];
    }
  });
  const [basketOpen, setBasketOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify(basket));
    } catch {
      /* storage full or blocked */
    }
  }, [basket, storeKey]);

  const addToBasket = useCallback((p: Product, qty = 1) => {
    setBasket((b) => {
      const hit = b.find((i) => i.id === p.id);
      if (hit) return b.map((i) => (i.id === p.id ? { ...i, qty: i.qty + qty } : i));
      return [...b, { id: p.id, name: p.name, sku: p.sku, qty }];
    });
  }, []);
  const setQty = useCallback((id: string, qty: number) => setBasket((b) => b.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i))), []);
  const removeFromBasket = useCallback((id: string) => setBasket((b) => b.filter((i) => i.id !== id)), []);
  const clearBasket = useCallback(() => setBasket([]), []);

  const value: Ctx = {
    site,
    wa: (text: string) => waLink(text, number),
    tel: telLink(phone),
    phone,
    email,
    basket,
    addToBasket,
    setQty,
    removeFromBasket,
    clearBasket,
    basketOpen,
    setBasketOpen,
    clean: o.clean,
  };
  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}
