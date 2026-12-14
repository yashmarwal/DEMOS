import { AnimatePresence, motion } from "framer-motion";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ClipboardList, Mail, MapPin, Menu, Minus, Phone, Plus, Send, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import PhaselineCredit from "@/components/PhaselineCredit";
import { WhatsAppGlyph } from "@/components/Icon";
import { EASE, EASE_STAMP } from "@/components/motion";
import { cx } from "@/lib/format";
import { useSite } from "./SiteContext";
import { btnClass } from "./theme";

/* ------------------------------------------------------------------ */
/* Preloader: brand splash on the first visit to each sample this session */
/* ------------------------------------------------------------------ */

export const splash = { active: false };

export function Preloader() {
  const { site } = useSite();
  const key = `pl-splash:${site.slug}`;
  const [show, setShow] = useState(() => {
    try {
      const first = !sessionStorage.getItem(key);
      splash.active = first;
      return first;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    const t = setTimeout(() => {
      splash.active = false;
      setShow(false);
    }, 1100);
    return () => clearTimeout(t);
  }, [show, key]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-primary text-on-primary"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.span initial={{ width: 0 }} animate={{ width: 64 }} transition={{ duration: 0.45, ease: "easeOut" }} className="mb-7 h-px bg-accent" />
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: EASE_STAMP }}
              className="font-display text-center text-[clamp(22px,4vw,40px)] tracking-[0.18em] uppercase"
              style={{ fontWeight: 400 }}
            >
              {site.name}
            </motion.p>
          </div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} transition={{ delay: 0.45, duration: 0.5 }} className="eyebrow mt-4 text-accent">
            Est. {site.founded} · {site.city}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Sample bar: tells the viewer this is a sample, links back to the gallery */
/* ------------------------------------------------------------------ */

export function SampleBar() {
  const { clean } = useSite();
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem("pl-samplebar") === "0";
    } catch {
      return false;
    }
  });
  if (clean || hidden) return null;
  return (
    <div className="relative z-[60] bg-[#11151d] text-[#e9e4d8]">
      <div className="mx-auto flex h-9 max-w-[1400px] items-center justify-between gap-3 px-4 text-[12px] sm:px-6">
        <Link to="/" className="focus-ring inline-flex items-center gap-1.5 opacity-80 hover:opacity-100">
          <ArrowLeft size={14} /> All demos
        </Link>
        <p className="truncate text-center opacity-80">
          <span className="hidden sm:inline">You are viewing a </span>sample website by <span className="font-semibold text-[#d9b77e]">Phaseline</span>
        </p>
        <button
          type="button"
          aria-label="Hide this bar"
          onClick={() => {
            setHidden(true);
            try {
              sessionStorage.setItem("pl-samplebar", "0");
            } catch {
              /* ignore */
            }
          }}
          className="focus-ring rounded p-1 opacity-70 hover:opacity-100"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Announcement marquee */
/* ------------------------------------------------------------------ */

export function Announcement() {
  const { site } = useSite();
  const items = [...site.announcement, ...site.announcement];
  return (
    <div className="overflow-hidden border-b border-line bg-surface text-ink">
      <div className="flex w-max animate-[marquee_38s_linear_infinite] gap-12 py-2.5 text-[12.5px] tracking-wide text-muted hover:[animation-play-state:paused]">
        {items.map((t, i) => (
          <span key={i} className="inline-flex items-center gap-3 whitespace-nowrap">
            <span className="h-1 w-1 rounded-full bg-accent" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header */
/* ------------------------------------------------------------------ */

export function Logo({ light = false }: { light?: boolean }) {
  const { site } = useSite();
  return (
    <span className="inline-flex items-center gap-3">
      <span
        className={cx(
          "grid h-10 w-10 shrink-0 place-items-center rounded-card font-display text-[17px]",
          light ? "bg-white/10 text-white ring-1 ring-white/30" : "bg-primary text-on-primary",
        )}
        style={{ fontWeight: 600 }}
      >
        {site.monogram}
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[19px] tracking-tight" style={{ fontWeight: 600 }}>
          {site.shortName}
        </span>
        <span className={cx("mt-1 text-[10.5px] uppercase tracking-[0.2em]", light ? "text-white/60" : "text-muted")}>
          {site.city} · Since {site.founded}
        </span>
      </span>
    </span>
  );
}

export function Header() {
  const { site, basket, setBasketOpen, wa } = useSite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const slug = site.slug;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { to: "/demo/$slug" as const, label: "Home", match: (p: string) => p === `/demo/${slug}` || p === `/demo/${slug}/` },
    { to: "/demo/$slug/products" as const, label: site.labels.products, match: (p: string) => p.startsWith(`/demo/${slug}/products`) },
    { to: "/demo/$slug/about" as const, label: "About", match: (p: string) => p.startsWith(`/demo/${slug}/about`) },
    { to: "/demo/$slug/contact" as const, label: "Contact", match: (p: string) => p.startsWith(`/demo/${slug}/contact`) },
  ];
  const count = basket.length;

  return (
    <header
      className={cx(
        "sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled ? "bg-bg/90 shadow-[0_1px_0_var(--c-line)] backdrop-blur-md" : "bg-bg",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link to="/demo/$slug" params={{ slug }} className="focus-ring rounded-card" aria-label={`${site.name} home`}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              params={{ slug }}
              className={cx(
                "focus-ring relative rounded-btn px-4 py-2 text-[14.5px] font-medium transition-colors",
                l.match(pathname) ? "text-ink" : "text-muted hover:text-ink",
              )}
            >
              {l.label}
              {l.match(pathname) && <motion.span layoutId={`nav-${slug}`} className="absolute inset-x-4 -bottom-0.5 h-[2px] bg-accent" />}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBasketOpen(true)}
            className="focus-ring relative grid h-11 w-11 place-items-center rounded-btn border border-line text-ink transition-colors hover:border-ink"
            aria-label={`Open ${site.labels.listName} (${count} ${count === 1 ? "item" : "items"})`}
          >
            <ClipboardList size={19} strokeWidth={1.7} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-on-accent">{count}</span>
            )}
          </button>
          <Link to="/demo/$slug/contact" params={{ slug }} className={cx(btnClass(site.theme, "primary"), "hidden sm:inline-flex")}>
            {site.labels.primaryCta}
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="focus-ring grid h-11 w-11 place-items-center rounded-btn text-ink lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] bg-primary text-on-primary lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <div className="flex h-[72px] items-center justify-between px-4 sm:px-6">
              <Logo light />
              <button type="button" onClick={() => setOpen(false)} className="focus-ring grid h-11 w-11 place-items-center rounded-btn" aria-label="Close menu">
                <X size={24} />
              </button>
            </div>
            <nav aria-label="Mobile" className="px-6 pt-8">
              {links.map((l, i) => (
                <div key={l.label} className="overflow-hidden border-b border-white/15">
                  <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: EASE_STAMP }}>
                    <Link to={l.to} params={{ slug }} className="flex items-center justify-between py-5 font-display text-[34px]" style={{ fontWeight: site.theme.displayWeight }}>
                      {l.label}
                      <ArrowRight size={22} className="opacity-60" />
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>
            <div className="absolute inset-x-6 bottom-8 grid gap-3">
              <a href={wa(`Hi ${site.name}, I'd like to know more about your ${site.labels.products.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer" className={btnClass(site.theme, "accent", "lg")}>
                <WhatsAppGlyph /> WhatsApp us
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Footer */
/* ------------------------------------------------------------------ */

export function Footer() {
  const { site, wa, phone, tel, email } = useSite();
  const slug = site.slug;
  const legal = site.factsheet.filter(([k]) => /GSTIN|IEC|Udyam|CIN/i.test(k));
  return (
    <footer className="bg-primary text-on-primary">
      <div className="mx-auto max-w-[1400px] px-4 pb-28 pt-16 sm:px-6 md:pb-12 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-[14.5px] leading-relaxed opacity-75">{site.tagline}</p>
            <a href={wa(`Hi ${site.name}, I have an enquiry.`)} target="_blank" rel="noopener noreferrer" className={cx(btnClass(site.theme, "accent"), "mt-6")}>
              <WhatsAppGlyph /> Chat on WhatsApp
            </a>
          </div>
          <div>
            <p className="eyebrow text-accent">Explore</p>
            <ul className="mt-5 space-y-3 text-[14.5px] opacity-85">
              <li><Link to="/demo/$slug" params={{ slug }} className="hover:text-accent">Home</Link></li>
              <li><Link to="/demo/$slug/products" params={{ slug }} className="hover:text-accent">{site.labels.products}</Link></li>
              <li><Link to="/demo/$slug/about" params={{ slug }} className="hover:text-accent">About us</Link></li>
              <li><Link to="/demo/$slug/contact" params={{ slug }} className="hover:text-accent">Contact</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow text-accent">{site.labels.products}</p>
            <ul className="mt-5 space-y-3 text-[14.5px] opacity-85">
              {site.categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link to="/demo/$slug/products" params={{ slug }} search={{ cat: c.id }} className="hover:text-accent">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-accent">Reach us</p>
            <ul className="mt-5 space-y-4 text-[14.5px] opacity-85">
              <li className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-accent" />{site.contact.address}</li>
              <li><a href={tel} className="flex gap-3 hover:text-accent"><Phone size={17} className="mt-0.5 shrink-0 text-accent" />{phone}</a></li>
              <li><a href={`mailto:${email}`} className="flex gap-3 break-all hover:text-accent"><Mail size={17} className="mt-0.5 shrink-0 text-accent" />{email}</a></li>
              <li className="opacity-80">{site.contact.hours}</li>
            </ul>
          </div>
        </div>

        {legal.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/15 pt-6 text-[12.5px] opacity-70">
            {legal.map(([k, v]) => (
              <span key={k}>
                {k}: <span className="font-medium">{v}</span>
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-5 border-t border-white/15 pt-6 text-[12.5px] md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl opacity-60">
            © {new Date().getFullYear()} {site.name}. This is a sample website. The business name, numbers and certificates are placeholders. Calls and WhatsApp messages from this sample reach Phaseline.
          </p>
          <PhaselineCredit />
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile action bar (always on phones) */
/* ------------------------------------------------------------------ */

export function MobileActionBar() {
  const { site, wa, tel, basket, setBasketOpen } = useSite();
  return (
    <nav aria-label="Quick contact" className="fixed inset-x-3 bottom-3 z-[70] flex items-center gap-2 rounded-card border border-white/10 bg-[#0f1319]/95 p-2 text-white shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl md:hidden" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
      <a href={tel} aria-label="Call" className="grid h-[50px] w-[54px] shrink-0 place-items-center rounded-[calc(var(--r-card)*0.6)] bg-white/8 text-[9px] font-bold uppercase tracking-wider">
        <Phone size={17} />
        Call
      </a>
      <a href={wa(`Hi ${site.name}, I'd like to enquire about your ${site.labels.products.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-[50px] w-[54px] shrink-0 place-items-center rounded-[calc(var(--r-card)*0.6)] bg-wa/15 text-[8.5px] font-bold uppercase tracking-wider text-wa">
        <WhatsAppGlyph size={18} />
        WhatsApp
      </a>
      <button type="button" onClick={() => setBasketOpen(true)} className="relative grid h-[50px] w-[54px] shrink-0 place-items-center rounded-[calc(var(--r-card)*0.6)] bg-white/8 text-[9px] font-bold uppercase tracking-wider" aria-label={`Open ${site.labels.listName}`}>
        <ClipboardList size={17} />
        List
        {basket.length > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] text-on-accent">{basket.length}</span>}
      </button>
      <Link to="/demo/$slug/contact" params={{ slug: site.slug }} className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-[calc(var(--r-card)*0.6)] bg-accent text-[13px] font-bold text-on-accent">
        <Send size={16} /> Enquire
      </Link>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Sticky quote bar (desktop, appears after the hero, steps aside near the footer) */
/* ------------------------------------------------------------------ */

export function StickyQuote() {
  const { site, wa } = useSite();
  const [visible, setVisible] = useState(false);
  const [i, setI] = useState(0);
  const lines = [`Need ${site.labels.products.toLowerCase()} in bulk?`, "Get today's price on WhatsApp", `Dispatch from ${site.city}`];

  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      const nearEnd = y + window.innerHeight > document.documentElement.scrollHeight - 520;
      setVisible(y > window.innerHeight * 0.85 && !nearEnd);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!visible) return;
    const t = setInterval(() => setI((n) => (n + 1) % lines.length), 3200);
    return () => clearInterval(t);
  }, [visible, lines.length]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed bottom-6 left-1/2 z-[65] hidden -translate-x-1/2 md:block"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <div className="flex items-center gap-2 rounded-btn border border-white/10 bg-[#0f1319]/92 py-2 pl-6 pr-2 text-white shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl">
            <div className="relative h-5 w-[250px] overflow-hidden text-[14px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={i} className="absolute inset-0 truncate" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.35 }}>
                  {lines[i]}
                </motion.span>
              </AnimatePresence>
            </div>
            <a href={wa(`Hi ${site.name}, please share your latest price list.`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-btn bg-wa px-5 text-[13.5px] font-semibold text-[#0b2915]">
              <WhatsAppGlyph size={17} /> WhatsApp
            </a>
            <Link to="/demo/$slug/contact" params={{ slug: site.slug }} className="inline-flex h-11 items-center gap-2 rounded-btn bg-accent px-5 text-[13.5px] font-semibold text-on-accent">
              Send enquiry <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Enquiry list drawer: buyers collect items, then send one WhatsApp message */
/* ------------------------------------------------------------------ */

export function EnquiryDrawer() {
  const { site, basket, setQty, removeFromBasket, clearBasket, basketOpen, setBasketOpen, wa } = useSite();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!basketOpen) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setBasketOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [basketOpen, setBasketOpen]);

  const message = [
    `Hi ${site.name}, I'd like a quotation for:`,
    ...basket.map((b, n) => `${n + 1}. ${b.name} (${b.sku}) · Qty: ${b.qty}`),
    note ? `Note: ${note}` : "",
    name || city ? `From: ${[name, city].filter(Boolean).join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <AnimatePresence>
      {basketOpen && (
        <>
          <motion.div key="shade" className="fixed inset-0 z-[90] bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBasketOpen(false)} />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={site.labels.listName}
            className="fixed inset-y-0 right-0 z-[91] flex w-full max-w-[440px] flex-col bg-bg text-ink shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: EASE }}
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <p className="eyebrow text-accent">Bulk enquiry</p>
                <h2 className="mt-1 font-display text-[26px]" style={{ fontWeight: site.theme.displayWeight }}>
                  {site.labels.listName}
                </h2>
              </div>
              <button type="button" onClick={() => setBasketOpen(false)} className="focus-ring grid h-10 w-10 place-items-center rounded-btn hover:bg-ink/5" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {basket.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <ClipboardList size={36} className="mx-auto text-muted" strokeWidth={1.3} />
                    <p className="mt-4 font-medium">Your list is empty</p>
                    <p className="mx-auto mt-1 max-w-[260px] text-[14px] text-muted">Add {site.labels.products.toLowerCase()} to this list, then send one enquiry for all of them.</p>
                    <Link to="/demo/$slug/products" params={{ slug: site.slug }} onClick={() => setBasketOpen(false)} className={cx(btnClass(site.theme, "primary"), "mt-6")}>
                      Browse {site.labels.products.toLowerCase()}
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-3">
                  {basket.map((b) => (
                    <li key={b.id} className="flex items-center gap-3 rounded-card border border-line p-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{b.name}</p>
                        <p className="text-[12.5px] text-muted">{b.sku}</p>
                      </div>
                      <div className="flex items-center rounded-btn border border-line">
                        <button type="button" onClick={() => setQty(b.id, b.qty - 1)} className="grid h-9 w-9 place-items-center" aria-label="Less">
                          <Minus size={14} />
                        </button>
                        <input
                          value={b.qty}
                          onChange={(e) => setQty(b.id, Number(e.target.value.replace(/\D/g, "")) || 1)}
                          inputMode="numeric"
                          aria-label={`Quantity for ${b.name}`}
                          className="w-12 bg-transparent text-center text-[14px] outline-none"
                        />
                        <button type="button" onClick={() => setQty(b.id, b.qty + 1)} className="grid h-9 w-9 place-items-center" aria-label="More">
                          <Plus size={14} />
                        </button>
                      </div>
                      <button type="button" onClick={() => removeFromBasket(b.id)} className="grid h-9 w-9 place-items-center rounded-btn text-muted hover:text-ink" aria-label={`Remove ${b.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {basket.length > 0 && (
                <div className="mt-6 grid gap-3">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name / firm" className="h-12 rounded-btn border border-line bg-transparent px-4 text-[14.5px] outline-none focus:border-ink" />
                  <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="h-12 rounded-btn border border-line bg-transparent px-4 text-[14.5px] outline-none focus:border-ink" />
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Colours, sizes, delivery date (optional)" rows={3} className="rounded-card border border-line bg-transparent px-4 py-3 text-[14.5px] outline-none focus:border-ink" />
                </div>
              )}
            </div>
            {basket.length > 0 && (
              <div className="border-t border-line px-6 py-5">
                <a href={wa(message)} target="_blank" rel="noopener noreferrer" className="flex h-[54px] w-full items-center justify-center gap-2.5 rounded-btn bg-wa text-[15px] font-semibold text-[#0b2915]">
                  <WhatsAppGlyph /> Send list on WhatsApp
                </a>
                <button type="button" onClick={clearBasket} className="mt-3 w-full text-center text-[13px] text-muted underline-offset-4 hover:underline">
                  Clear list
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
