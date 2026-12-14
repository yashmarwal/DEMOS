import { Link, useSearch } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Bot, Check, Copy, LayoutDashboard, Mail, Phone, Search, X } from "lucide-react";
import { SITES } from "@/sites/registry";
import type { SiteConfig } from "@/sites/types";
import { themeVars } from "@/sites/template/theme";
import { Pic } from "@/components/Art";
import { ClipHeadline, Counter, EASE, EASE_STAMP, Reveal, revealProps } from "@/components/motion";
import { WhatsAppGlyph } from "@/components/Icon";
import PhaselineCredit from "@/components/PhaselineCredit";
import { PHASELINE, telLink, waLink } from "@/lib/phaseline";
import { cx } from "@/lib/format";

/**
 * The landing page of the repo: "Phaseline Demos". Lists every sample website from the registry,
 * the two business-system demos, and what Phaseline builds. Add ?for=Client Name to the address
 * to show "Prepared for Client Name" and offer each demo with the client's own name.
 */

const SPLASH_KEY = "pl-splash:gallery";
let splashOn = false;

function GallerySplash() {
  const [show, setShow] = useState(() => {
    try {
      const first = !sessionStorage.getItem(SPLASH_KEY);
      splashOn = first;
      return first;
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      /* ignore */
    }
    const t = setTimeout(() => {
      splashOn = false;
      setShow(false);
    }, 1150);
    return () => clearTimeout(t);
  }, [show]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-pl-navy text-pl-cream"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.span initial={{ width: 0 }} animate={{ width: 64 }} transition={{ duration: 0.45, ease: "easeOut" }} className="mb-7 h-px bg-pl-gold" />
          <div className="overflow-hidden">
            <motion.p initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.15, duration: 0.6, ease: EASE_STAMP }} className="font-display text-[clamp(26px,5vw,46px)] tracking-[0.04em]">
              Phaseline <span className="italic text-pl-gold">Demos</span>
            </motion.p>
          </div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 0.45, duration: 0.5 }} className="eyebrow mt-4 text-pl-gold">
            Websites · Systems · AI
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const PILLARS = [
  {
    eyebrow: "01 · Web presence",
    title: "A website buyers trust at first look",
    text: "Custom design around your products, factory and credentials, with WhatsApp enquiries that reach your phone.",
    points: ["Catalogue with specs and minimum orders", "Enquiry list and WhatsApp quotes", "Calculators, trackers and plans", "Fast, mobile-first, Google ready"],
    href: "#websites",
  },
  {
    eyebrow: "02 · Business systems",
    title: "A system behind the website",
    text: "Admin panels that track every enquiry, quotation, invoice and stock item, so no lead gets lost in WhatsApp.",
    points: ["Enquiry pipeline with follow-ups", "GST quotations and invoices", "Stock and reorder alerts", "Customer records and dues"],
    href: "#systems",
  },
  {
    eyebrow: "03 · Custom software & AI",
    title: "Software made for how you work",
    text: "AI assistants trained on your catalogue, booking systems, portals and tools no off-the-shelf product covers.",
    points: ["Catalogue assistant for your website", "Hindi, English and Hinglish", "Booking and scheduling", "Integrations with Tally, sheets and CRMs"],
    href: "#systems",
  },
];

const INCLUDED = [
  ["WhatsApp on every page", "Buttons that open a chat with the product and quantity already written."],
  ["Enquiry list", "Buyers add several products and send one enquiry, like a quote basket."],
  ["Catalogue pages", "Categories, search, specs, minimum order, price range and lead time."],
  ["Trust in plain view", "Years in business, certifications, GST details, clients and factory."],
  ["Tools that sell", "Cost calculators, shipment tracking, membership plans where they fit."],
  ["Made for phones", "A bottom action bar, quick loading and large tap targets."],
  ["Ready for Google", "Page titles, descriptions and clean links for every product."],
  ["You own it", "Your domain, your code and your data, with no lock-in."],
];

const STEPS = [
  ["Talk to us", "A short call about how you sell, who buys and how they ask for quotes."],
  ["See your sample", "We open the closest demo with your business name so you can picture it."],
  ["Build and review", "Your real products, photos and wording, reviewed with you page by page."],
  ["Go live", "Launch on your domain, with support as enquiries start coming in."],
];

function useClientName() {
  const search = useSearch({ strict: false }) as { for?: string };
  return search.for?.trim() || "";
}

export function Gallery() {
  const client = useClientName();
  const [group, setGroup] = useState("All");
  const [q, setQ] = useState("");
  const groups = useMemo(() => ["All", ...Array.from(new Set(SITES.map((s) => s.gallery.group ?? "More")))], []);
  const products = SITES.reduce((t, s) => t + s.products.length, 0);
  const list = SITES.filter((s) => {
    if (group !== "All" && (s.gallery.group ?? "More") !== group) return false;
    const n = q.trim().toLowerCase();
    if (!n) return true;
    return [s.gallery.label, s.gallery.summary, s.name, s.city, ...s.gallery.features, ...s.nature].join(" ").toLowerCase().includes(n);
  });
  const base = splashOn ? 1.15 : 0.15;

  useEffect(() => {
    document.title = client ? `Phaseline Demos · prepared for ${client}` : "Phaseline Demos · sample websites and systems for Indian B2B";
  }, [client]);

  return (
    <div className="min-h-svh bg-bg text-ink">
      <GallerySplash />

      {/* header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-5 py-3.5 sm:px-8">
          <Link to="/" className="focus-ring flex items-baseline gap-1.5 rounded">
            <span className="font-display text-[22px] leading-none">Phaseline</span>
            <span className="eyebrow text-pl-gold">Demos</span>
          </Link>
          <nav className="ml-auto hidden items-center gap-7 text-[13.5px] text-muted md:flex" aria-label="Sections">
            <a href="#websites" className="hover:text-ink">
              Websites
            </a>
            <a href="#systems" className="hover:text-ink">
              Systems & AI
            </a>
            <a href="#process" className="hover:text-ink">
              How we work
            </a>
          </nav>
          <a
            href={waLink(client ? `Hi Phaseline, this is ${client}. I saw your demos and would like to talk.` : "Hi Phaseline, I saw your demos and would like to talk about my business.")}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring ml-auto inline-flex items-center gap-2 rounded-full bg-pl-navy px-4 py-2.5 text-[13px] font-semibold text-pl-cream transition hover:bg-pl-navy/90 md:ml-0"
          >
            <WhatsAppGlyph size={15} /> Talk to us
          </a>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-[0.5]" aria-hidden>
          <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-pl-gold/15 blur-3xl" />
          <div className="absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-pl-navy/10 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-[1320px] px-5 pb-16 pt-14 sm:px-8 md:pb-24 md:pt-20">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: base, duration: 0.6 }} className="flex flex-wrap items-center gap-3">
            <span className="h-px w-10 bg-pl-gold" />
            <span className="eyebrow text-pl-gold">Sample work for Indian B2B businesses</span>
          </motion.div>
          {client && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: base + 0.1, duration: 0.5 }}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-pl-gold/50 bg-white px-4 py-1.5 text-[13px]"
            >
              Prepared for <strong className="font-semibold">{client}</strong>
            </motion.p>
          )}
          <ClipHeadline
            lines={["See what your business", "could look like online."]}
            emphasis="online."
            delay={base + 0.1}
            emClassName="italic text-pl-gold"
            className="mt-6 max-w-[980px] font-display text-[clamp(44px,8vw,104px)] font-light leading-[0.98] tracking-[-0.02em]"
          />
          <motion.p {...revealProps(16, base + 0.45)} className="mt-7 max-w-[640px] text-[17px] leading-relaxed text-muted pretty">
            {SITES.length} sample websites for the trades we work with most, plus two working business systems. Open any of them on your phone, tap around and send a test enquiry. Every button
            reaches Phaseline.
          </motion.p>
          <motion.div {...revealProps(16, base + 0.55)} className="mt-9 flex flex-wrap gap-3">
            <a href="#websites" className="focus-ring inline-flex items-center gap-2 rounded-full bg-pl-navy px-6 py-3.5 text-[14px] font-semibold text-pl-cream transition hover:bg-pl-navy/90">
              Browse the demos <ArrowUpRight size={16} />
            </a>
            <a href="#systems" className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 px-6 py-3.5 text-[14px] font-semibold transition hover:border-ink/40">
              Business systems & AI
            </a>
          </motion.div>
          <motion.dl {...revealProps(16, base + 0.65)} className="mt-14 grid max-w-[820px] grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-4">
            {[
              { v: SITES.length, l: "Sample websites" },
              { v: products, l: "Sample products" },
              { v: 2, l: "Working systems" },
              { v: 3, l: "Services in one team" },
            ].map((s) => (
              <div key={s.l}>
                <dt className="sr-only">{s.l}</dt>
                <dd className="font-display text-[40px] leading-none tabular-nums">
                  <Counter value={s.v} />
                </dd>
                <p className="mt-2 text-[12.5px] text-muted">{s.l}</p>
              </div>
            ))}
          </motion.dl>
        </div>
      </section>

      {/* pillars */}
      <section className="bg-pl-navy text-pl-cream">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28">
          <Reveal>
            <p className="eyebrow text-pl-gold">What Phaseline builds</p>
          </Reveal>
          <ClipHeadline as="h2" inView lines={["Website, enquiries and tools,", "built together."]} emphasis="built together." emClassName="italic text-pl-gold" className="mt-4 font-display text-[clamp(32px,5vw,60px)] font-light leading-[1.02]" />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[22px] bg-white/10 md:grid-cols-3">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.08} className="flex flex-col bg-pl-navy p-7 md:p-9">
                <p className="eyebrow text-pl-gold">{p.eyebrow}</p>
                <h3 className="mt-5 font-display text-[28px] leading-tight">{p.title}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-pl-cream/70">{p.text}</p>
                <ul className="mt-6 space-y-2.5 text-[14px]">
                  {p.points.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-pl-gold" /> {x}
                    </li>
                  ))}
                </ul>
                <a href={p.href} className="mt-auto pt-8 text-[13.5px] font-semibold text-pl-gold hover:underline">
                  See the demos →
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* websites */}
      <section id="websites" className="scroll-mt-20">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <Reveal>
                <p className="eyebrow text-pl-gold">Sample websites</p>
              </Reveal>
              <ClipHeadline as="h2" inView lines={["One for every kind", "of B2B business."]} emphasis="B2B business." emClassName="italic text-pl-gold" className="mt-4 font-display text-[clamp(32px,5vw,60px)] font-light leading-[1.02]" />
            </div>
            <Reveal className="max-w-[420px] text-[15px] text-muted">
              Each one is built for how that trade buys: catalogues and minimum orders for wholesalers, drawings and machine lists for manufacturers, FOB terms for exporters.
            </Reveal>
          </div>

          <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by industry">
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={group === g}
                  onClick={() => setGroup(g)}
                  className={cx(
                    "focus-ring shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition",
                    group === g ? "border-pl-navy bg-pl-navy text-pl-cream" : "border-line bg-white text-muted hover:text-ink",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
            <label className="relative w-full lg:w-[300px]">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search: tiles, export, gym..."
                aria-label="Search demos"
                className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-9 text-[14px] outline-none transition focus:border-pl-gold focus:ring-2 focus:ring-pl-gold/20"
              />
              {q && (
                <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
                  <X size={15} />
                </button>
              )}
            </label>
          </div>

          <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((s, i) => (
                <SiteCard key={s.slug} site={s} index={i} client={client} />
              ))}
            </AnimatePresence>
          </motion.div>
          {list.length === 0 && (
            <p className="mt-10 rounded-[18px] border border-dashed border-line p-10 text-center text-muted">
              No sample for “{q}” yet. Phaseline builds for any trade.{" "}
              <a className="font-semibold text-ink underline" href={waLink(`Hi Phaseline, do you have a sample for ${q}?`)} target="_blank" rel="noopener noreferrer">
                Ask us on WhatsApp
              </a>
              .
            </p>
          )}
        </div>
      </section>

      {/* systems */}
      <section id="systems" className="scroll-mt-20 bg-surface/70">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28">
          <Reveal>
            <p className="eyebrow text-pl-gold">Business systems & AI</p>
          </Reveal>
          <ClipHeadline as="h2" inView lines={["The part buyers never see,", "and your team uses daily."]} emphasis="uses daily." emClassName="italic text-pl-gold" className="mt-4 max-w-[900px] font-display text-[clamp(32px,5vw,60px)] font-light leading-[1.02]" />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <SystemCard
              to="/systems/order-desk"
              icon={<LayoutDashboard size={20} />}
              eyebrow="Business system"
              title="Order Desk"
              text="Enquiry pipeline with follow-ups, GST quotations and invoices with CGST, SGST or IGST worked out, stock with reorder alerts, and customer dues. Try it: everything is editable and stays in your browser."
              points={["Enquiries from WhatsApp, website and calls", "Quotation to tax invoice in one click", "Print or save as PDF", "Low-stock and follow-up alerts"]}
              preview={<DeskPreview />}
            />
            <SystemCard
              to="/systems/ai-assistant"
              icon={<Bot size={20} />}
              eyebrow="Custom software & AI"
              title="Catalogue assistant"
              text="A website chat that answers buyers about products, prices, minimum orders and delivery from the catalogue, in English or Hinglish, and collects their number for your team. This demo is scripted, the real one uses AI."
              points={["Answers from your own product data", "Works at 11 PM, when your team is offline", "Sends leads to WhatsApp and your CRM", "Try it as any of the sample businesses"]}
              preview={<ChatPreview />}
            />
          </div>
        </div>
      </section>

      {/* included */}
      <section>
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr]">
            <div>
              <Reveal>
                <p className="eyebrow text-pl-gold">In every website</p>
              </Reveal>
              <ClipHeadline as="h2" inView lines={["Built for how", "Indian buyers enquire."]} emphasis="enquire." emClassName="italic text-pl-gold" className="mt-4 font-display text-[clamp(32px,4.5vw,54px)] font-light leading-[1.02]" />
              <Reveal className="mt-5 max-w-[380px] text-[15px] text-muted">Most B2B buyers in India open your site on a phone, check if you are real, and message on WhatsApp. Every demo is designed around that.</Reveal>
            </div>
            <div className="grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2">
              {INCLUDED.map(([t, d], i) => (
                <Reveal key={t} delay={(i % 2) * 0.06} className="bg-bg p-6">
                  <p className="font-display text-[20px]">{t}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* process */}
      <section id="process" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28">
          <Reveal>
            <p className="eyebrow text-pl-gold">How we work</p>
          </Reveal>
          <ClipHeadline as="h2" inView lines={["From a sample", "to your own site."]} emphasis="your own site." emClassName="italic text-pl-gold" className="mt-4 font-display text-[clamp(32px,5vw,60px)] font-light leading-[1.02]" />
          <ol className="mt-12 grid gap-8 md:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <li className="list-none border-t border-ink/20 pt-5">
                  <span className="font-display text-[15px] italic text-pl-gold">0{i + 1}</span>
                  <p className="mt-3 font-display text-[24px] leading-tight">{t}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* cta */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-[1320px] overflow-hidden rounded-[28px] bg-pl-navy px-6 py-16 text-center text-pl-cream sm:px-12 md:py-24">
          <Reveal>
            <p className="eyebrow text-pl-gold">{client ? `For ${client}` : "Next step"}</p>
          </Reveal>
          <ClipHeadline as="h2" inView lines={["Like one of these?", "Let's build yours."]} emphasis="build yours." emClassName="italic text-pl-gold" className="mx-auto mt-4 max-w-[860px] font-display text-[clamp(36px,6vw,76px)] font-light leading-[1]" />
          <Reveal className="mx-auto mt-5 max-w-[520px] text-[15.5px] text-pl-cream/70">Speak directly with the people who build it. Tell us which demo felt closest and we will take it from there.</Reveal>
          <Reveal className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={waLink(client ? `Hi Phaseline, this is ${client}. I'd like to discuss a website like your demos.` : "Hi Phaseline, I'd like to discuss a website like your demos.")}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-wa px-6 py-3.5 text-[14px] font-semibold text-white transition hover:brightness-105"
            >
              <WhatsAppGlyph size={17} /> WhatsApp us
            </a>
            <a href={telLink(PHASELINE.phoneDisplay)} className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[14px] font-semibold transition hover:border-white/60">
              <Phone size={16} /> {PHASELINE.phoneDisplay}
            </a>
            <a href={`mailto:${PHASELINE.email}`} className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[14px] font-semibold transition hover:border-white/60">
              <Mail size={16} /> {PHASELINE.email}
            </a>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 px-5 py-8 text-[12.5px] text-muted sm:flex-row sm:px-8">
          <p>
            Phaseline Demos. All businesses, people and numbers in the samples are placeholders. © {new Date().getFullYear()} {PHASELINE.legalName}.
          </p>
          <div className="flex items-center gap-2">
            <span>Built by</span>
            <PhaselineCredit />
          </div>
        </div>
      </footer>
    </div>
  );
}

function SiteCard({ site, index, client }: { site: SiteConfig; index: number; client: string }) {
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    const url = `${window.location.origin}/demo/${site.slug}${client ? `?name=${encodeURIComponent(client)}` : ""}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link", url);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.07, ease: EASE }}
      className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-shadow hover:shadow-[0_30px_70px_-40px_rgba(31,42,58,0.5)]"
    >
      <Link to="/demo/$slug" params={{ slug: site.slug }} className="focus-ring block" aria-label={`Open the ${site.gallery.label} demo`}>
        <MiniSite site={site} />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-pl-gold">{site.gallery.group ?? "Sample"}</p>
          <p className="text-[12px] text-muted">{site.city}</p>
        </div>
        <h3 className="mt-2 font-display text-[26px] leading-tight">{site.gallery.label}</h3>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">{site.gallery.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {site.gallery.features.map((f) => (
            <li key={f} className="rounded-full bg-surface px-2.5 py-1 text-[12px]">
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center gap-2 pt-6">
          <Link
            to="/demo/$slug"
            params={{ slug: site.slug }}
            className="focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-pl-navy px-4 py-3 text-[13.5px] font-semibold text-pl-cream transition hover:bg-pl-navy/90"
          >
            Open demo <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            onClick={copyLink}
            aria-label={`Copy link to the ${site.gallery.label} demo`}
            title={client ? `Copy link with ${client}'s name` : "Copy link"}
            className="focus-ring grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-ink/30"
          >
            {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
          </button>
        </div>
        {client && (
          <a href={`/demo/${site.slug}?name=${encodeURIComponent(client)}`} className="mt-3 text-center text-[12.5px] font-medium text-pl-gold hover:underline">
            See it with {client}'s name
          </a>
        )}
      </div>
    </motion.article>
  );
}

/** A small live preview of the sample's home page, drawn with its own colours and fonts. */
function MiniSite({ site }: { site: SiteConfig }) {
  const t = site.theme;
  return (
    <div style={themeVars(t)} className="relative aspect-[16/11] overflow-hidden bg-bg text-ink">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-ink/20" />
        <span className="h-2 w-2 rounded-full bg-ink/20" />
        <span className="h-2 w-2 rounded-full bg-ink/20" />
        <span className="ml-2 truncate rounded-full bg-bg px-3 py-0.5 text-[10px] text-muted">{site.shortName.toLowerCase().replace(/[^a-z]+/g, "")}.in</span>
      </div>
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="flex items-center gap-1.5">
          <span className="grid h-5 w-5 place-items-center rounded-[5px] bg-primary text-[8px] font-bold text-on-primary">{site.monogram}</span>
          <span className="font-display text-[11px] font-semibold">{site.shortName}</span>
        </span>
        <span className="rounded-btn bg-accent px-2.5 py-1 text-[9px] font-semibold text-on-accent">{site.labels.primaryCta}</span>
      </div>
      <div className="grid h-[calc(100%-74px)] grid-cols-[1.1fr_1fr] gap-3 px-4 pb-4">
        <div className="flex flex-col justify-center">
          <p className="eyebrow !text-[7px] !tracking-[0.2em] text-accent">{site.hero.eyebrow}</p>
          <p className="mt-1.5 font-display text-[clamp(15px,1.6vw,19px)] leading-[1.05]" style={{ fontWeight: Math.min(t.displayWeight, 700) }}>
            {site.hero.lines.join(" ")}
          </p>
          <div className="mt-2.5 flex gap-1.5">
            <span className="rounded-btn bg-primary px-2 py-1 text-[8px] font-semibold text-on-primary">{site.hero.primary.label}</span>
            <span className="rounded-btn border border-line px-2 py-1 text-[8px]">{site.hero.secondary.label}</span>
          </div>
        </div>
        <div className="overflow-hidden rounded-card transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]">
          <Pic picture={site.hero.picture} alt="" />
        </div>
      </div>
    </div>
  );
}

function SystemCard({ to, icon, eyebrow, title, text, points, preview }: { to: "/systems/order-desk" | "/systems/ai-assistant"; icon: ReactNode; eyebrow: string; title: string; text: string; points: string[]; preview: ReactNode }) {
  return (
    <Reveal className="flex flex-col overflow-hidden rounded-[24px] border border-line bg-white">
      <Link to={to} className="focus-ring block bg-pl-navy p-6 sm:p-8" aria-label={`Open ${title}`}>
        {preview}
      </Link>
      <div className="flex flex-1 flex-col p-7">
        <p className="eyebrow flex items-center gap-2 text-pl-gold">
          {icon} {eyebrow}
        </p>
        <h3 className="mt-3 font-display text-[32px] leading-tight">{title}</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{text}</p>
        <ul className="mt-5 grid gap-2 text-[14px] sm:grid-cols-2">
          {points.map((p) => (
            <li key={p} className="flex gap-2">
              <Check size={16} className="mt-0.5 shrink-0 text-pl-gold" /> {p}
            </li>
          ))}
        </ul>
        <Link to={to} className="focus-ring mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-pl-navy px-5 py-3 text-[13.5px] font-semibold text-pl-cream transition hover:bg-pl-navy/90">
          Open {title} <ArrowUpRight size={15} />
        </Link>
      </div>
    </Reveal>
  );
}

function DeskPreview() {
  const cols = [
    { t: "New", n: 2, c: "bg-sky-300" },
    { t: "Quoted", n: 2, c: "bg-amber-300" },
    { t: "Talks", n: 1, c: "bg-violet-300" },
    { t: "Won", n: 2, c: "bg-emerald-300" },
  ];
  return (
    <div className="rounded-2xl bg-white/[0.06] p-4 text-pl-cream">
      <div className="grid grid-cols-3 gap-2">
        {["Open enquiries 4", "Billed ₹2.4 L", "Low stock 3"].map((k) => (
          <div key={k} className="rounded-xl bg-white/[0.08] px-3 py-2.5 text-[11px] text-pl-cream/80">
            {k}
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {cols.map((c) => (
          <div key={c.t} className="rounded-xl bg-white/[0.05] p-2">
            <p className="text-[10px] text-pl-cream/70">{c.t}</p>
            {Array.from({ length: c.n }).map((_, i) => (
              <div key={i} className="mt-1.5 rounded-lg bg-white/[0.1] p-1.5">
                <span className={cx("block h-1.5 w-8 rounded-full", c.c)} />
                <span className="mt-1 block h-1 w-12 rounded-full bg-white/25" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatPreview() {
  return (
    <div className="space-y-2.5 rounded-2xl bg-white/[0.06] p-4 text-[12.5px]">
      <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-tr-md bg-pl-gold px-3.5 py-2 text-pl-navy">rayon print ka rate kya hai?</p>
      <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2 text-pl-navy">Rayon floral print: ₹68 to ₹82 per metre. Minimum 120 metres per design, ready stock.</p>
      <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-tr-md bg-pl-gold px-3.5 py-2 text-pl-navy">Talk to the team</p>
      <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2 text-pl-navy">Leave your name and number and the team will call you back.</p>
    </div>
  );
}
