import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Download, Plus, Quote, Search } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Pic } from "@/components/Art";
import { Icon, WhatsAppGlyph } from "@/components/Icon";
import { ClipHeadline, Counter, EASE, Reveal, revealProps } from "@/components/motion";
import { cx } from "@/lib/format";
import { scrollToEl } from "@/components/SmoothScroll";
import type { Cta, Product } from "@/sites/types";
import { splash } from "./Chrome";
import { useSite } from "./SiteContext";
import { btnClass } from "./theme";
import { copyOf } from "./copy";

/* ------------------------------------------------------------------ */
/* Building blocks */
/* ------------------------------------------------------------------ */

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10", className)}>{children}</div>;
}

export function SectionHead({ eyebrow, title, text, align = "left", action }: { eyebrow: string; title: string; text?: string; align?: "left" | "center"; action?: ReactNode }) {
  const { site } = useSite();
  return (
    <div className={cx("mb-10 flex flex-col gap-6 md:mb-14", align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}>
      <div className={cx(align === "center" && "flex flex-col items-center")}>
        <motion.div {...revealProps(12)} className="flex items-center gap-3">
          <span className="h-px w-8 bg-accent" />
          <span className="eyebrow text-accent">{eyebrow}</span>
        </motion.div>
        <motion.h2
          {...revealProps(20, 0.05)}
          className="balance mt-4 max-w-[22ch] font-display text-[clamp(30px,4.4vw,54px)] leading-[1.04] tracking-[-0.02em]"
          style={{ fontWeight: site.theme.displayWeight }}
        >
          {title}
        </motion.h2>
        {text && (
          <motion.p {...revealProps(16, 0.1)} className={cx("pretty mt-5 max-w-[60ch] text-[16.5px] leading-relaxed text-muted", align === "center" && "mx-auto")}>
            {text}
          </motion.p>
        )}
      </div>
      {action && <motion.div {...revealProps(12, 0.15)}>{action}</motion.div>}
    </div>
  );
}

/** Turns a config CTA into a button or link. */
export function CtaButton({ cta, variant, size = "lg" }: { cta: Cta; variant: "primary" | "accent" | "outline" | "light"; size?: "md" | "lg" }) {
  const { site, wa, setBasketOpen } = useSite();
  const cls = btnClass(site.theme, variant, size);
  const slug = site.slug;
  switch (cta.action) {
    case "products":
      return (
        <Link to="/demo/$slug/products" params={{ slug }} className={cx(cls, "group")}>
          {cta.label} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      );
    case "about":
      return (
        <Link to="/demo/$slug/about" params={{ slug }} className={cls}>
          {cta.label}
        </Link>
      );
    case "contact":
      return (
        <Link to="/demo/$slug/contact" params={{ slug }} className={cls}>
          {cta.label}
        </Link>
      );
    case "track":
    case "calculator":
    case "plans":
      return (
        <a
          href={`#${cta.action}`}
          onClick={(e) => {
            const el = document.getElementById(cta.action);
            if (el) {
              e.preventDefault();
              scrollToEl(el);
            }
          }}
          className={cx(cls, "group")}
        >
          {cta.label} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      );
    case "catalogue":
      return (
        <a href={wa(cta.message ?? `Hi ${site.name}, please send your latest catalogue PDF.`)} target="_blank" rel="noopener noreferrer" className={cls}>
          <Download size={16} /> {cta.label}
        </a>
      );
    case "whatsapp":
    default:
      return (
        <a href={wa(cta.message ?? `Hi ${site.name}, I'd like to enquire.`)} target="_blank" rel="noopener noreferrer" className={cls} onClick={() => setBasketOpen(false)}>
          <WhatsAppGlyph size={17} /> {cta.label}
        </a>
      );
  }
}

/* ------------------------------------------------------------------ */
/* Hero (three layouts) */
/* ------------------------------------------------------------------ */

export function Hero() {
  const { site } = useSite();
  const { hero, theme } = site;
  const [base] = useState(() => (splash.active ? 1.05 : 0.15));
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const picY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);

  const head = (light: boolean) => (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: base, duration: 0.5 }} className="flex items-center gap-3">
        <motion.span initial={{ width: 0 }} animate={{ width: 40 }} transition={{ delay: base, duration: 0.45 }} className="h-px bg-accent" />
        <span className={cx("eyebrow", light ? "text-accent" : "text-accent")}>{hero.eyebrow}</span>
      </motion.div>
      <ClipHeadline
        lines={hero.lines}
        emphasis={hero.emphasis}
        delay={base + 0.1}
        className={cx("mt-6 font-display leading-[0.98] tracking-[-0.025em]", theme.hero === "centered" ? "text-[clamp(44px,8.4vw,120px)]" : "text-[clamp(42px,6.6vw,96px)]")}
        style={{ fontWeight: theme.displayWeight }}
      />
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: base + 0.55, duration: 0.7, ease: EASE }}
        className={cx("pretty mt-7 max-w-[54ch] text-[17px] leading-relaxed md:text-[18.5px]", light ? "text-white/80" : "text-muted", theme.hero === "centered" && "mx-auto")}
      >
        {hero.lead}
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: base + 0.75, duration: 0.6, ease: EASE }}
        className={cx("mt-9 flex flex-col gap-3 sm:flex-row", theme.hero === "centered" && "sm:justify-center")}
      >
        <CtaButton cta={hero.primary} variant="accent" />
        <CtaButton cta={hero.secondary} variant={light ? "light" : "outline"} />
      </motion.div>
      <motion.ul
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: base + 1, duration: 0.8 }}
        className={cx("mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]", light ? "text-white/75" : "text-muted", theme.hero === "centered" && "justify-center")}
      >
        {hero.chips.map((c) => (
          <li key={c} className="inline-flex items-center gap-2">
            <Check size={15} className="text-accent" /> {c}
          </li>
        ))}
      </motion.ul>
    </>
  );

  if (theme.hero === "full") {
    return (
      <section ref={ref} className="relative isolate flex min-h-[calc(100svh-110px)] items-end overflow-hidden bg-primary text-white">
        <motion.div className="absolute inset-0 -z-10 scale-110" style={{ y: picY }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: base * 0.5 }}>
          <Pic picture={hero.picture} />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.55)_55%,rgba(0,0,0,0.88)_100%)]" />
        <Container className="pb-16 pt-28 md:pb-24">
          <div className="max-w-[920px]">{head(true)}</div>
        </Container>
      </section>
    );
  }

  if (theme.hero === "centered") {
    return (
      <section ref={ref} className="relative overflow-hidden">
        <Container className="pb-12 pt-16 text-center md:pt-24">
          <div className="mx-auto flex max-w-[1100px] flex-col items-center">{head(false)}</div>
        </Container>
        <Container>
          <motion.div
            initial={{ clipPath: "inset(18% 12% 0% 12% round 24px)", opacity: 0 }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", opacity: 1 }}
            transition={{ delay: base + 0.5, duration: 1.2, ease: EASE }}
            className="relative aspect-[16/8] overflow-hidden rounded-card md:aspect-[16/6]"
          >
            <motion.div className="absolute inset-0 scale-110" style={{ y: picY }}>
              <Pic picture={hero.picture} />
            </motion.div>
          </motion.div>
        </Container>
      </section>
    );
  }

  // split
  return (
    <section ref={ref} className="relative overflow-hidden">
      <Container className="grid items-center gap-10 py-12 md:py-16 lg:min-h-[calc(100svh-110px)] lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>{head(false)}</div>
        <motion.div
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ delay: base + 0.25, duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          className="relative aspect-[4/5] overflow-hidden rounded-card sm:aspect-[4/3] lg:aspect-[4/5]"
        >
          <motion.div className="absolute inset-0 scale-110" style={{ y: picY }}>
            <Pic picture={hero.picture} />
          </motion.div>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-card bg-bg/92 px-5 py-4 text-ink backdrop-blur-md">
            <div>
              <p className="text-[12px] uppercase tracking-[0.18em] text-muted">{site.nature.join(" · ")}</p>
              <p className="mt-1 font-display text-[20px]" style={{ fontWeight: 600 }}>
                {site.city}, {site.state}
              </p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-on-accent">
              <ArrowUpRight size={18} />
            </span>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Trust bar and stats */
/* ------------------------------------------------------------------ */

export function TrustBar() {
  const { site } = useSite();
  return (
    <section className="border-y border-line bg-surface">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-5 py-7 md:grid-cols-3 lg:grid-cols-6">
        {site.trust.map((t, i) => (
          <motion.div key={t.label} {...revealProps(10, i * 0.05)} className="flex items-center gap-3 text-[13.5px] font-medium">
            <Icon name={t.icon} size={22} className="shrink-0 text-accent" />
            <span>{t.label}</span>
          </motion.div>
        ))}
      </Container>
    </section>
  );
}

export function Stats() {
  const { site } = useSite();
  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line lg:grid-cols-4">
          {site.stats.map((s, i) => (
            <motion.div key={s.label} {...revealProps(16, i * 0.07)} className="bg-bg p-6 md:p-9">
              <p className="font-display text-[clamp(38px,5vw,64px)] leading-none tracking-tight text-ink" style={{ fontWeight: site.theme.displayWeight }}>
                <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
              </p>
              <p className="mt-3 text-[14px] text-muted">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Categories and products */
/* ------------------------------------------------------------------ */

export function Categories() {
  const { site } = useSite();
  return (
    <section className="py-16 md:py-24">
      <Container>
        <SectionHead
          eyebrow={`Our ${site.labels.products.toLowerCase()}`}
          title={copyOf(site).categoriesTitle}
          text={copyOf(site).categoriesText}
          action={
            <Link to="/demo/$slug/products" params={{ slug: site.slug }} className={btnClass(site.theme, "outline")}>
              View all {site.labels.products.toLowerCase()} <ArrowRight size={16} />
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {site.categories.map((c, i) => {
            const n = site.products.filter((p) => p.category === c.id).length;
            return (
              <motion.div key={c.id} {...revealProps(28, i * 0.08)}>
                <Link to="/demo/$slug/products" params={{ slug: site.slug }} search={{ cat: c.id }} className="focus-ring group block overflow-hidden rounded-card border border-line bg-surface">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <div className="absolute inset-0 transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.07]">
                      <Pic picture={c.picture} alt={c.name} />
                    </div>
                    <span className="absolute left-4 top-4 rounded-btn bg-bg/90 px-3 py-1 text-[12px] font-semibold text-ink">{n} {n === 1 ? "item" : "items"}</span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-[22px] leading-tight" style={{ fontWeight: Math.max(500, site.theme.displayWeight) }}>
                        {c.name}
                      </h3>
                      <ArrowUpRight size={20} className="shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                    </div>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted">{c.blurb}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { site, addToBasket } = useSite();
  const [added, setAdded] = useState(false);
  const cat = site.categories.find((c) => c.id === p.category);
  return (
    <motion.article {...revealProps(24, (index % 4) * 0.06)} className="group flex flex-col overflow-hidden rounded-card border border-line bg-bg transition-shadow duration-500 hover:shadow-[0_24px_50px_-28px_rgba(0,0,0,0.35)]">
      <Link to="/demo/$slug/products/$productId" params={{ slug: site.slug, productId: p.id }} className="focus-ring relative block aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.06]">
          <Pic picture={p.picture} alt={p.name} />
        </div>
        {p.tags?.[0] && <span className="absolute left-3 top-3 rounded-btn bg-accent px-3 py-1 text-[11.5px] font-semibold text-on-accent">{p.tags[0]}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-muted">{cat?.name}</p>
        <Link to="/demo/$slug/products/$productId" params={{ slug: site.slug, productId: p.id }} className="mt-2 font-display text-[21px] leading-snug hover:text-accent" style={{ fontWeight: Math.max(500, site.theme.displayWeight) }}>
          {p.name}
        </Link>
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-muted">{p.short}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[13px]">
          <div>
            <dt className="text-muted">{copyOf(site).moqLabel}</dt>
            <dd className="mt-0.5 font-semibold">{p.moq}</dd>
          </div>
          <div>
            <dt className="text-muted">{copyOf(site).priceLabel}</dt>
            <dd className="mt-0.5 font-semibold">{p.price ?? copyOf(site).priceFallback}</dd>
          </div>
        </dl>
        <div className="mt-5 flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              addToBasket(p);
              setAdded(true);
              setTimeout(() => setAdded(false), 1600);
            }}
            className={cx(btnClass(site.theme, "primary"), "flex-1 !px-3")}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={added ? "y" : "n"} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }} className="inline-flex items-center gap-2">
                {added ? <Check size={16} /> : <Plus size={16} />} {added ? "Added" : site.labels.addToList}
              </motion.span>
            </AnimatePresence>
          </button>
          <Link to="/demo/$slug/products/$productId" params={{ slug: site.slug, productId: p.id }} aria-label={`View ${p.name}`} className={cx(btnClass(site.theme, "outline"), "!px-4")}>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export function FeaturedProducts() {
  const { site } = useSite();
  const list = site.products.filter((p) => p.featured).slice(0, 8);
  const items = list.length ? list : site.products.slice(0, 4);
  return (
    <section className="bg-surface py-16 md:py-24">
      <Container>
        <SectionHead eyebrow={copyOf(site).featuredEyebrow} title={copyOf(site).featuredTitle} text={copyOf(site).featuredText} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Products grid with search and category filter (used on the products page). */
export function ProductBrowser({ initialCat }: { initialCat?: string }) {
  const { site } = useSite();
  const [cat, setCat] = useState<string>(initialCat && site.categories.some((c) => c.id === initialCat) ? initialCat : "all");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return site.products.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (!term || [p.name, p.sku, p.short, ...(p.tags ?? []), ...p.specs.map((s) => s[1])].join(" ").toLowerCase().includes(term)),
    );
  }, [site.products, cat, q]);

  return (
    <>
      <div className="sticky top-[72px] z-30 -mx-4 mb-8 border-b border-line bg-bg/92 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
            {[{ id: "all", name: "All" }, ...site.categories].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCat(c.id);
                  const u = new URL(window.location.href);
                  if (c.id === "all") u.searchParams.delete("cat");
                  else u.searchParams.set("cat", c.id);
                  window.history.replaceState(window.history.state, "", u);
                }}
                className={cx(
                  "focus-ring shrink-0 rounded-btn border px-4 py-2 text-[13.5px] font-medium transition-colors",
                  cat === c.id ? "border-primary bg-primary text-on-primary" : "border-line text-muted hover:border-ink hover:text-ink",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          <label className="flex h-11 items-center gap-2 rounded-btn border border-line px-4 lg:w-[320px]">
            <Search size={17} className="text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${site.labels.products.toLowerCase()}, code, spec`} className="w-full bg-transparent text-[14.5px] outline-none placeholder:text-muted" />
          </label>
        </div>
      </div>
      <p className="mb-6 text-[14px] text-muted">
        Showing {list.length} of {site.products.length} {site.labels.products.toLowerCase()}
      </p>
      {list.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="rounded-card border border-dashed border-line p-12 text-center">
          <p className="font-medium">Nothing matches "{q}"</p>
          <p className="mt-1 text-[14px] text-muted">Tell us what you need and we will source it for you.</p>
          <div className="mt-6 flex justify-center">
            <CtaButton cta={{ label: "Ask on WhatsApp", action: "whatsapp", message: `Hi ${site.name}, I'm looking for: ${q}` }} variant="primary" size="md" />
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Why us, process, infrastructure */
/* ------------------------------------------------------------------ */

export function Highlights() {
  const { site } = useSite();
  return (
    <section className="py-16 md:py-24">
      <Container>
        <SectionHead eyebrow={copyOf(site).highlightsEyebrow} title={copyOf(site).highlightsTitle} />
        <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {site.highlights.map((h, i) => (
            <motion.div key={h.title} {...revealProps(18, i * 0.06)} className="group bg-bg p-7 transition-colors duration-500 hover:bg-surface md:p-9">
              <span className="grid h-12 w-12 place-items-center rounded-card bg-accent/15 text-accent transition-transform duration-500 group-hover:-rotate-6">
                <Icon name={h.icon} size={22} />
              </span>
              <h3 className="mt-6 font-display text-[22px]" style={{ fontWeight: Math.max(500, site.theme.displayWeight) }}>
                {h.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{h.text}</p>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Process() {
  const { site } = useSite();
  return (
    <section className="bg-primary py-16 text-on-primary md:py-24">
      <Container>
        <div className="mb-12 max-w-3xl">
          <motion.div {...revealProps(12)} className="flex items-center gap-3">
            <span className="h-px w-8 bg-accent" />
            <span className="eyebrow text-accent">{copyOf(site).processEyebrow}</span>
          </motion.div>
          <ClipHeadline as="h2" inView lines={copyOf(site).processLines} emphasis={copyOf(site).processEmphasis} className="mt-4 font-display text-[clamp(32px,4.6vw,58px)] leading-[1.02] tracking-tight" style={{ fontWeight: site.theme.displayWeight }} />
        </div>
        <ol className="grid gap-px overflow-hidden rounded-card bg-white/12 md:grid-cols-2 lg:grid-cols-4">
          {site.process.map((s, i) => (
            <motion.li key={s.title} {...revealProps(22, i * 0.08)} className="bg-primary p-7 md:p-8">
              <span className="font-display text-[44px] leading-none text-accent" style={{ fontWeight: 300 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-[19px] font-semibold">{s.title}</h3>
              <p className="mt-3 text-[14.5px] leading-relaxed opacity-75">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function Infrastructure() {
  const { site } = useSite();
  const inf = site.infrastructure;
  if (!inf) return null;
  return (
    <section className="py-16 md:py-24">
      <Container className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative aspect-[4/3] overflow-hidden rounded-card lg:sticky lg:top-28">
          <Pic picture={inf.picture} />
        </Reveal>
        <div>
          <SectionHead eyebrow={inf.eyebrow} title={inf.title} text={inf.text} />
          <ul className="grid gap-3 sm:grid-cols-2">
            {inf.points.map((p, i) => (
              <motion.li key={p} {...revealProps(12, i * 0.05)} className="flex items-start gap-3 rounded-card border border-line p-4 text-[14.5px]">
                <Check size={18} className="mt-0.5 shrink-0 text-accent" /> {p}
              </motion.li>
            ))}
          </ul>
          {inf.table && (
            <Reveal className="mt-8 overflow-x-auto rounded-card border border-line">
              <table className="w-full min-w-[480px] text-left text-[14px]">
                <thead className="bg-surface">
                  <tr>
                    {inf.table.columns.map((c) => (
                      <th key={c} className="px-4 py-3 font-semibold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inf.table.rows.map((r, i) => (
                    <tr key={i} className="border-t border-line">
                      {r.map((cell, j) => (
                        <td key={j} className={cx("px-4 py-3", j === 0 ? "font-medium" : "text-muted")}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          )}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Optional tools: calculator, tracker, plans */
/* ------------------------------------------------------------------ */

export function CalculatorSection() {
  const { site, wa } = useSite();
  const calc = site.calculator;
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries((calc?.fields ?? []).map((f) => [f.key, f.value])));
  if (!calc) return null;
  const out = calc.compute(vals);
  const summary = [
    `Hi ${site.name}, I used the ${calc.title.toLowerCase()} on your website:`,
    ...calc.fields.map((f) => {
      const opt = f.options?.find((o) => o.value === vals[f.key]);
      return `${f.label}: ${opt ? opt.label : vals[f.key]}${f.unit && !opt ? " " + f.unit : ""}`;
    }),
    ...out.map((o) => `${o.label}: ${o.value}`),
    "Please confirm the final price.",
  ].join("\n");
  return (
    <section id="calculator" className="bg-surface py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <SectionHead eyebrow="Instant estimate" title={calc.title} text={calc.intro} />
        <Reveal className="rounded-card border border-line bg-bg p-6 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] md:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {calc.fields.map((f) => (
              <label key={f.key} className="grid gap-2 text-[13.5px] font-medium">
                {f.label}
                {f.options ? (
                  <select
                    value={vals[f.key]}
                    onChange={(e) => setVals((v) => ({ ...v, [f.key]: Number(e.target.value) }))}
                    className="h-12 rounded-btn border border-line bg-bg px-4 text-[15px] outline-none focus:border-ink"
                  >
                    {f.options.map((o) => (
                      <option key={o.label} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="flex h-12 items-center rounded-btn border border-line px-4 focus-within:border-ink">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={Number.isFinite(vals[f.key]) ? vals[f.key] : ""}
                      min={f.min}
                      max={f.max}
                      step={f.step ?? 1}
                      onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value === "" ? NaN : Number(e.target.value) }))}
                      className="w-full bg-transparent text-[15px] outline-none"
                    />
                    {f.unit && <span className="ml-2 shrink-0 text-muted">{f.unit}</span>}
                  </span>
                )}
              </label>
            ))}
          </div>
          <div className="mt-7 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            {out.map((o) => (
              <div key={o.label} className={cx("p-5", o.strong ? "bg-primary text-on-primary sm:col-span-2" : "bg-bg")}>
                <p className={cx("text-[13px]", o.strong ? "opacity-75" : "text-muted")}>{o.label}</p>
                <p className="mt-1 font-display text-[28px] leading-tight" style={{ fontWeight: 600 }}>
                  {o.value}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12.5px] text-muted">{calc.note}</p>
          <a href={wa(summary)} target="_blank" rel="noopener noreferrer" className={cx(btnClass(site.theme, "accent", "lg"), "mt-6 w-full")}>
            <WhatsAppGlyph /> {calc.cta}
          </a>
        </Reveal>
      </Container>
    </section>
  );
}

export function TrackerSection() {
  const { site } = useSite();
  const t = site.tracker;
  const [id, setId] = useState("");
  const [result, setResult] = useState<NonNullable<typeof t>["samples"][number] | null | "none">(null);
  if (!t) return null;
  const find = () => {
    const hit = t.samples.find((s) => s.id.toLowerCase() === id.trim().toLowerCase());
    setResult(hit ?? "none");
  };
  return (
    <section id="track" className="bg-surface py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <SectionHead eyebrow="Live tracking" title={t.title} text={t.intro} />
        <Reveal className="rounded-card border border-line bg-bg p-6 md:p-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              find();
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input value={id} onChange={(e) => setId(e.target.value)} placeholder={t.placeholder} className="h-12 flex-1 rounded-btn border border-line bg-transparent px-4 text-[15px] uppercase outline-none focus:border-ink" />
            <button type="submit" className={btnClass(site.theme, "primary")}>
              Track
            </button>
          </form>
          <p className="mt-3 text-[13px] text-muted">
            Try a sample number:{" "}
            {t.samples.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className="font-semibold text-ink underline underline-offset-4"
                onClick={() => {
                  setId(s.id);
                  setResult(s);
                }}
              >
                {s.id}
                {i < t.samples.length - 1 ? ", " : ""}
              </button>
            ))}
          </p>
          <AnimatePresence mode="wait">
            {result === "none" && (
              <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 rounded-card bg-surface p-4 text-[14px]">
                We could not find that number. Check it, or message us on WhatsApp.
              </motion.p>
            )}
            {result && result !== "none" && (
              <motion.div key={result.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{result.route}</p>
                  <span className="rounded-btn bg-accent/15 px-3 py-1 text-[12.5px] font-semibold text-accent">{result.status}</span>
                </div>
                <p className="mt-1 text-[13.5px] text-muted">Expected: {result.eta}</p>
                <ol className="mt-6 grid gap-4">
                  {t.steps.map((s, i) => (
                    <li key={s} className="flex items-center gap-3">
                      <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-bold", i <= result.step ? "bg-accent text-on-accent" : "border border-line text-muted")}>
                        {i < result.step ? <Check size={14} /> : i + 1}
                      </span>
                      <span className={cx("text-[14.5px]", i <= result.step ? "font-medium" : "text-muted")}>{s}</span>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      </Container>
    </section>
  );
}

export function Plans() {
  const { site, wa } = useSite();
  const p = site.plans;
  if (!p) return null;
  return (
    <section id="plans" className="py-16 md:py-24">
      <Container>
        <SectionHead eyebrow="Plans" title={p.title} text={p.intro} align="center" />
        <div className="grid gap-5 md:grid-cols-3">
          {p.items.map((plan, i) => (
            <motion.div
              key={plan.name}
              {...revealProps(24, i * 0.08)}
              className={cx("relative flex flex-col rounded-card border p-7 md:p-8", plan.featured ? "border-accent bg-primary text-on-primary" : "border-line bg-bg")}
            >
              {plan.featured && <span className="absolute -top-3 left-7 rounded-btn bg-accent px-3 py-1 text-[12px] font-bold text-on-accent">Most chosen</span>}
              <h3 className="font-display text-[24px]" style={{ fontWeight: 600 }}>
                {plan.name}
              </h3>
              <p className="mt-4">
                <span className="font-display text-[46px] leading-none" style={{ fontWeight: 600 }}>
                  {plan.price}
                </span>
                <span className="ml-2 text-[14px] opacity-70">{plan.period}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-[14.5px]">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check size={17} className="mt-0.5 shrink-0 text-accent" /> {f}
                  </li>
                ))}
              </ul>
              <a href={wa(`Hi ${site.name}, I'd like to join the ${plan.name} plan.`)} target="_blank" rel="noopener noreferrer" className={cx(btnClass(site.theme, plan.featured ? "accent" : "outline"), "mt-8 w-full")}>
                Join {plan.name}
              </a>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Markets, clients, certifications */
/* ------------------------------------------------------------------ */

export function Markets() {
  const { site } = useSite();
  const m = site.markets;
  if (!m) return null;
  return (
    <section className="py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <SectionHead eyebrow="Global reach" title={m.title} text={m.text} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {m.items.map((c, i) => (
            <motion.div key={c.name} {...revealProps(14, i * 0.04)} className="flex items-center gap-3 rounded-card border border-line px-4 py-4 text-[14.5px] font-medium">
              <span className="text-[22px] leading-none" aria-hidden>
                {c.flag}
              </span>
              {c.name}
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Clients() {
  const { site } = useSite();
  const c = site.clients;
  if (!c) return null;
  const row = [...c.names, ...c.names];
  return (
    <section className="overflow-hidden border-y border-line py-12">
      <Container>
        <p className="eyebrow mb-8 text-center text-muted">{c.title}</p>
      </Container>
      <div className="flex w-max animate-[marquee_42s_linear_infinite] gap-4 hover:[animation-play-state:paused]">
        {row.map((n, i) => (
          <span key={i} className="whitespace-nowrap rounded-btn border border-line px-6 py-3 font-display text-[19px] text-muted" style={{ fontWeight: 500 }}>
            {n}
          </span>
        ))}
      </div>
    </section>
  );
}

export function Certifications() {
  const { site } = useSite();
  return (
    <section className="py-16 md:py-24">
      <Container>
        <SectionHead eyebrow="Compliance and quality" title="Registered, certified and audit-ready" text="Documents are shared with every quotation on request. (Sample certificates shown. Your real ones go here.)" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.certifications.map((c, i) => (
            <motion.div key={c.name} {...revealProps(16, i * 0.05)} className="flex items-start gap-4 rounded-card border border-line bg-surface p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-accent font-display text-[13px] text-accent" style={{ fontWeight: 700 }}>
                {c.name
                  .replace(/[^A-Za-z0-9 ]/g, "")
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 3)}
              </span>
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{c.note}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials, FAQ, CTA band, factsheet */
/* ------------------------------------------------------------------ */

export function Testimonials() {
  const { site } = useSite();
  return (
    <section className="bg-surface py-16 md:py-24">
      <Container>
        <SectionHead eyebrow="What buyers say" title={copyOf(site).testimonialsTitle} text="Sample reviews. On your site, these come from your real buyers, with their permission." />
        <div className="grid gap-5 md:grid-cols-3">
          {site.testimonials.map((t, i) => (
            <motion.figure key={t.name} {...revealProps(22, i * 0.08)} className="flex flex-col rounded-card border border-line bg-bg p-7">
              <Quote size={28} className="text-accent" />
              <blockquote className="mt-5 flex-1 font-display text-[19px] leading-relaxed" style={{ fontWeight: 400 }}>
                {t.quote}
              </blockquote>
              <figcaption className="mt-6 border-t border-line pt-5">
                <p className="font-semibold">{t.name}</p>
                <p className="text-[13.5px] text-muted">
                  {t.role}, {t.city}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Faq() {
  const { site } = useSite();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <SectionHead eyebrow="Questions" title="Answers before you ask" text={`Still unsure? Message us and a person from ${site.shortName} replies, usually within the hour.`} />
        <div className="divide-y divide-line border-y border-line">
          {site.faq.map((f, i) => (
            <div key={f.q}>
              <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="focus-ring flex w-full items-center justify-between gap-6 py-5 text-left text-[16.5px] font-semibold">
                {f.q}
                <ChevronDown size={20} className={cx("shrink-0 text-muted transition-transform duration-300", open === i && "rotate-180 text-accent")} />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                    <p className="pb-6 pr-10 text-[15px] leading-relaxed text-muted">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function CtaBand() {
  const { site } = useSite();
  return (
    <section className="px-4 pb-16 sm:px-6 md:pb-24 lg:px-10">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-card bg-primary text-on-primary">
        <div className="absolute inset-0 opacity-25">
          <Pic picture={site.hero.picture} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--c-primary)_30%,transparent)]" />
        <div className="relative grid gap-8 p-8 md:p-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-accent">{site.catalogue.title}</p>
            <ClipHeadline as="h2" inView lines={copyOf(site).ctaLines} emphasis={copyOf(site).ctaEmphasis} className="mt-4 font-display text-[clamp(32px,4.6vw,60px)] leading-[1.02] tracking-tight" style={{ fontWeight: site.theme.displayWeight }} />
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed opacity-80">{site.catalogue.text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <CtaButton cta={{ label: "Get the catalogue", action: "catalogue" }} variant="accent" />
            <CtaButton cta={{ label: "Send an enquiry", action: "contact" }} variant="light" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Factsheet() {
  const { site } = useSite();
  return (
    <Reveal className="overflow-hidden rounded-card border border-line">
      <div className="bg-primary px-6 py-4 text-on-primary">
        <p className="eyebrow text-accent">Company factsheet</p>
      </div>
      <dl className="divide-y divide-line">
        {site.factsheet.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[1fr_1.3fr] gap-4 px-6 py-3.5 text-[14.5px]">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

export function PageHero({ eyebrow, lines, emphasis, text }: { eyebrow: string; lines: string[]; emphasis?: string; text?: string }) {
  const { site } = useSite();
  return (
    <section className="border-b border-line bg-surface">
      <Container className="py-14 md:py-20">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
          <span className="h-px w-8 bg-accent" />
          <span className="eyebrow text-accent">{eyebrow}</span>
        </motion.div>
        <ClipHeadline lines={lines} emphasis={emphasis} delay={0.05} className="mt-5 font-display text-[clamp(38px,6vw,80px)] leading-[1] tracking-[-0.02em]" style={{ fontWeight: site.theme.displayWeight }} />
        {text && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6 }} className="pretty mt-6 max-w-[62ch] text-[17px] leading-relaxed text-muted">
            {text}
          </motion.p>
        )}
      </Container>
    </section>
  );
}
