import { Link, useParams, useSearch } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Clock, Mail, MapPin, Phone, Plus, Send, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Pic } from "@/components/Art";
import { WhatsAppGlyph } from "@/components/Icon";
import { ClipHeadline, Reveal, revealProps } from "@/components/motion";
import { cx } from "@/lib/format";
import type { Picture } from "@/sites/types";
import {
  Categories,
  Certifications,
  Clients,
  Container,
  CtaBand,
  CalculatorSection,
  Factsheet,
  Faq,
  FeaturedProducts,
  Hero,
  Highlights,
  Infrastructure,
  Markets,
  PageHero,
  Plans,
  Process,
  ProductBrowser,
  ProductCard,
  SectionHead,
  Stats,
  Testimonials,
  TrackerSection,
  TrustBar,
} from "./Sections";
import { useSite } from "./SiteContext";
import { btnClass } from "./theme";
import { copyOf } from "./copy";

function useTitle(part?: string) {
  const { site } = useSite();
  useEffect(() => {
    document.title = part ? `${part} · ${site.name}` : `${site.name} · ${site.tagline}`;
  }, [part, site.name, site.tagline]);
}

/* ------------------------------------------------------------------ */

export function HomePage() {
  useTitle();
  const { site } = useSite();
  return (
    <>
      <Hero />
      <TrustBar />
      <Stats />
      <Categories />
      <FeaturedProducts />
      {site.tracker && <TrackerSection />}
      <Highlights />
      {site.plans && <Plans />}
      <Process />
      <Infrastructure />
      {site.calculator && <CalculatorSection />}
      <Markets />
      <Clients />
      <Certifications />
      <Testimonials />
      <Faq />
      <CtaBand />
    </>
  );
}

/* ------------------------------------------------------------------ */

export function ProductsPage() {
  const { site } = useSite();
  useTitle(site.labels.products);
  const search = useSearch({ strict: false }) as { cat?: string };
  return (
    <>
      <PageHero
        eyebrow={`${site.products.length} ${site.labels.products.toLowerCase()} · ${site.categories.length} categories`}
        lines={[`Our ${site.labels.products.toLowerCase()}`]}
        emphasis={site.labels.products.toLowerCase()}
        text={`Add what you need to your ${site.labels.listName.toLowerCase()}, then send it in one WhatsApp message. We reply with today's rates, stock and dispatch date.`}
      />
      <Container className="pb-20 pt-2">
        <ProductBrowser key={search.cat ?? "all"} initialCat={search.cat} />
      </Container>
      <CtaBand />
    </>
  );
}

/* ------------------------------------------------------------------ */

/** Three variations of one picture, so the product gallery has something to flip through. */
function variants(p: Picture): Picture[] {
  if (p.src) return [p];
  const { a, b, c } = p.art;
  return [p, { ...p, art: { ...p.art, a: b, b: a } }, { ...p, art: { ...p.art, b: c ?? b, c: b } }];
}

export function ProductPage() {
  const { site, addToBasket, wa, setBasketOpen } = useSite();
  const params = useParams({ strict: false }) as { productId?: string };
  const p = site.products.find((x) => x.id === params.productId);
  useTitle(p?.name ?? "Not found");
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!p) {
    return (
      <Container className="py-32 text-center">
        <p className="eyebrow text-accent">Not found</p>
        <h1 className="mt-4 font-display text-[44px]">We could not find that item</h1>
        <Link to="/demo/$slug/products" params={{ slug: site.slug }} className={cx(btnClass(site.theme, "primary", "lg"), "mt-8")}>
          See all {site.labels.products.toLowerCase()}
        </Link>
      </Container>
    );
  }

  const cat = site.categories.find((c) => c.id === p.category);
  const copy = copyOf(site);
  const pics = variants(p.picture);
  const related = site.products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const more = related.length ? related : site.products.filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <>
      <Container className="pb-16 pt-8 md:pt-12">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-[13.5px] text-muted" aria-label="Breadcrumb">
          <Link to="/demo/$slug" params={{ slug: site.slug }} className="hover:text-ink">
            Home
          </Link>
          <span>/</span>
          <Link to="/demo/$slug/products" params={{ slug: site.slug }} className="hover:text-ink">
            {site.labels.products}
          </Link>
          {cat && (
            <>
              <span>/</span>
              <Link to="/demo/$slug/products" params={{ slug: site.slug }} search={{ cat: cat.id }} className="hover:text-ink">
                {cat.name}
              </Link>
            </>
          )}
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={img} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0">
                  <Pic picture={pics[img]} alt={p.name} />
                </motion.div>
              </AnimatePresence>
              {p.tags?.length ? (
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-btn bg-bg/90 px-3 py-1 text-[12px] font-semibold text-ink">
                      {t}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            {pics.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {pics.map((pic, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImg(i)}
                    aria-label={`Show view ${i + 1}`}
                    className={cx("focus-ring relative aspect-[4/3] overflow-hidden rounded-card border-2 transition", i === img ? "border-accent" : "border-transparent opacity-70 hover:opacity-100")}
                  >
                    <Pic picture={pic} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="eyebrow text-accent">
              {cat?.name} · Code {p.sku}
            </p>
            <ClipHeadline lines={[p.name]} delay={0.05} className="mt-4 font-display text-[clamp(34px,4.4vw,58px)] leading-[1.02] tracking-tight" style={{ fontWeight: site.theme.displayWeight }} />
            <motion.p {...revealProps(10, 0.2)} className="mt-5 text-[17px] leading-relaxed text-muted">
              {p.description}
            </motion.p>

            <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line">
              <div className="bg-surface p-5">
                <p className="text-[12.5px] text-muted">{copy.priceLabel}</p>
                <p className="mt-1 text-[18px] font-semibold">{p.price ?? copy.priceFallback}</p>
                <p className="mt-1 text-[12px] text-muted">{copy.priceNote}</p>
              </div>
              <div className="bg-surface p-5">
                <p className="text-[12.5px] text-muted">{copy.moqLabel}</p>
                <p className="mt-1 text-[18px] font-semibold">{p.moq}</p>
              </div>
              <div className="col-span-2 flex items-center gap-3 bg-surface p-5">
                <Truck size={20} className="shrink-0 text-accent" />
                <p className="text-[14.5px]">
                  <span className="font-semibold">{copy.leadLabel}:</span> {p.leadTime}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-[52px] items-center rounded-btn border border-line">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full px-4 text-[18px]" aria-label="Less">
                  −
                </button>
                <span className="w-10 text-center font-semibold tabular-nums">{qty}</span>
                <button type="button" onClick={() => setQty((q) => q + 1)} className="h-full px-4 text-[18px]" aria-label="More">
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToBasket(p, qty);
                  setAdded(true);
                  setTimeout(() => {
                    setAdded(false);
                    setBasketOpen(true);
                  }, 650);
                }}
                className={cx(btnClass(site.theme, "primary", "lg"), "flex-1")}
              >
                {added ? <Check size={18} /> : <Plus size={18} />} {added ? "Added" : site.labels.addToList}
              </button>
            </div>
            <a
              href={wa(`Hi ${site.name}, I'm interested in ${p.name} (code ${p.sku}). Quantity: ${qty} × ${p.moq}. Please share price and details.`)}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(btnClass(site.theme, "accent", "lg"), "mt-3 w-full")}
            >
              <WhatsAppGlyph /> Get price on WhatsApp
            </a>
            <p className="mt-3 text-[12.5px] text-muted">Quantity is counted in units of the {copy.moqLabel.toLowerCase()}.</p>

            <Reveal className="mt-10">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted">Specifications</h2>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {p.specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[1fr_1.4fr] gap-4 py-3 text-[14.5px]">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal className="mt-8 grid gap-3 sm:grid-cols-2">
              {copy.terms.map(([k, v]) => (
                <div key={k} className="rounded-card border border-line p-4">
                  <p className="text-[13px] font-semibold">{k}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{v}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </Container>

      <section className="border-t border-line bg-surface py-16 md:py-20">
        <Container>
          <SectionHead eyebrow="You may also need" title={related.length ? `More in ${cat?.name ?? "this range"}` : "Buyers also look at"} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {more.map((x, i) => (
              <ProductCard key={x.id} p={x} index={i} />
            ))}
          </div>
          <div className="mt-10">
            <Link to="/demo/$slug/products" params={{ slug: site.slug }} className={btnClass(site.theme, "outline")}>
              <ArrowLeft size={16} /> Back to all {site.labels.products.toLowerCase()}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function AboutPage() {
  const { site } = useSite();
  useTitle("About");
  const a = site.about;
  const years = new Date().getFullYear() - site.founded;
  return (
    <>
      <PageHero eyebrow={`Since ${site.founded} · ${years}+ years`} lines={[a.title]} text={a.intro} />
      <section className="py-16 md:py-24">
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-card lg:sticky lg:top-28 lg:self-start">
            <Pic picture={a.picture} />
          </Reveal>
          <div>
            <div className="space-y-5 text-[17px] leading-relaxed">
              {a.story.map((s, i) => (
                <motion.p key={i} {...revealProps(14, i * 0.05)} className={i === 0 ? "font-display text-[24px] leading-snug" : "text-muted"}>
                  {s}
                </motion.p>
              ))}
            </div>
            <h2 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.18em] text-muted">Milestones</h2>
            <ol className="relative mt-6 border-l border-line pl-8">
              {a.milestones.map((m, i) => (
                <motion.li key={m.year} {...revealProps(14, i * 0.05)} className="relative pb-8 last:pb-0">
                  <span className="absolute -left-[39px] top-1 h-3.5 w-3.5 rounded-full border-2 border-accent bg-bg" />
                  <p className="font-display text-[26px] leading-none text-accent" style={{ fontWeight: 600 }}>
                    {m.year}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.text}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </Container>
      </section>
      <section className="bg-surface py-16 md:py-24">
        <Container>
          <SectionHead eyebrow="What we stand by" title="How we work with every buyer" />
          <div className="grid gap-5 md:grid-cols-3">
            {a.values.map((v, i) => (
              <motion.div key={v.title} {...revealProps(18, i * 0.07)} className="rounded-card border border-line bg-bg p-7">
                <p className="font-display text-[40px] leading-none text-accent" style={{ fontWeight: 300 }}>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-5 text-[19px] font-semibold">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.text}</p>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>
      <section className="py-16 md:py-24">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <SectionHead eyebrow="The people" title="Who you will deal with" text="Sample names. Your real team, with photos, goes here." />
            <div className="grid gap-4 sm:grid-cols-2">
              {a.team.map((t, i) => (
                <motion.div key={t.name} {...revealProps(14, i * 0.05)} className="flex items-center gap-4 rounded-card border border-line p-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary font-display text-[18px] text-on-primary">
                    {t.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-[13.5px] text-muted">{t.role}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <Factsheet />
        </Container>
      </section>
      <Infrastructure />
      <Certifications />
      <CtaBand />
    </>
  );
}

/* ------------------------------------------------------------------ */

export function EnquiryForm() {
  const { site, wa, basket } = useSite();
  const [f, setF] = useState({ name: "", company: "", city: "", phone: "", need: site.categories[0]?.name ?? "", qty: "", note: "" });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return setErr("Please add your name.");
    if (!/^[0-9+\s-]{10,15}$/.test(f.phone.trim())) return setErr("Please add a 10 digit mobile number.");
    setErr(null);
    const lines = [
      `New enquiry for ${site.name}`,
      `Name: ${f.name}`,
      f.company && `Company: ${f.company}`,
      f.city && `City: ${f.city}`,
      `Mobile: ${f.phone}`,
      `Interested in: ${f.need}`,
      f.qty && `Quantity: ${f.qty}`,
      basket.length ? `${site.labels.listName}: ${basket.map((b) => `${b.name} (${b.sku}) × ${b.qty}`).join(", ")}` : "",
      f.note && `Note: ${f.note}`,
    ].filter(Boolean);
    window.open(wa(lines.join("\n")), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const input = "h-12 w-full rounded-btn border border-line bg-bg px-4 text-[15px] outline-none transition-colors focus:border-ink";

  return (
    <div className="relative overflow-hidden rounded-card border border-line bg-surface p-6 md:p-8">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="ok" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="py-6 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-on-accent">
              <Check size={28} />
            </span>
            <h3 className="mt-6 font-display text-[30px]" style={{ fontWeight: 600 }}>
              Enquiry ready on WhatsApp
            </h3>
            <p className="mx-auto mt-3 max-w-[44ch] text-[15px] leading-relaxed text-muted">
              Press send in WhatsApp and the team replies with rates and stock. On a live site, this enquiry also lands in your order desk.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/systems/order-desk" className={btnClass(site.theme, "primary")}>
                See the order desk <ArrowRight size={16} />
              </Link>
              <button type="button" onClick={() => setSent(false)} className={btnClass(site.theme, "outline")}>
                Send another
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <h3 className="font-display text-[28px]" style={{ fontWeight: 600 }}>
                Send an enquiry
              </h3>
              <p className="mt-1 text-[14px] text-muted">Takes 30 seconds. We reply on WhatsApp, usually within the hour.</p>
            </div>
            <label className="grid gap-1.5 text-[13px] font-medium">
              Your name *
              <input className={input} value={f.name} onChange={set("name")} autoComplete="name" />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium">
              Mobile (WhatsApp) *
              <input className={input} value={f.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="98xxxxxxxx" />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium">
              Company / shop
              <input className={input} value={f.company} onChange={set("company")} autoComplete="organization" />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium">
              City
              <input className={input} value={f.city} onChange={set("city")} autoComplete="address-level2" />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium">
              Interested in
              <select className={input} value={f.need} onChange={set("need")}>
                {site.categories.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
                <option>Something else</option>
              </select>
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium">
              Approx. quantity
              <input className={input} value={f.qty} onChange={set("qty")} placeholder="e.g. 500 pieces" />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium sm:col-span-2">
              Anything else
              <textarea className={cx(input, "h-28 py-3")} value={f.note} onChange={set("note")} placeholder="Colours, sizes, delivery city, target price..." />
            </label>
            {basket.length > 0 && (
              <p className="rounded-btn bg-accent/12 px-4 py-3 text-[13.5px] sm:col-span-2">
                Your {site.labels.listName.toLowerCase()} ({basket.length} {basket.length === 1 ? "item" : "items"}) will be added to this enquiry.
              </p>
            )}
            {err && <p className="text-[13.5px] font-medium text-red-600 sm:col-span-2">{err}</p>}
            <button type="submit" className={cx(btnClass(site.theme, "primary", "lg"), "sm:col-span-2")}>
              <Send size={17} /> Send enquiry on WhatsApp
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ContactPage() {
  const { site, wa, tel, phone, email } = useSite();
  useTitle("Contact");
  const c = site.contact;
  return (
    <>
      <PageHero eyebrow="Contact" lines={["Talk to a person,", "not a form"]} emphasis="not a form" text={`Message us on WhatsApp, call, or send the enquiry below. ${c.hours}.`} />
      <section className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="space-y-4">
            {[
              { icon: <WhatsAppGlyph size={20} />, k: "WhatsApp", v: phone, href: wa(`Hi ${site.name}, I have an enquiry.`) },
              { icon: <Phone size={20} />, k: "Call", v: phone, href: tel },
              { icon: <Mail size={20} />, k: "Email", v: email, href: `mailto:${email}` },
              { icon: <MapPin size={20} />, k: "Visit", v: c.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery)}` },
              { icon: <Clock size={20} />, k: "Hours", v: c.hours },
            ].map((r, i) => {
              const inner = (
                <>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">{r.icon}</span>
                  <span>
                    <span className="block text-[12.5px] uppercase tracking-[0.16em] text-muted">{r.k}</span>
                    <span className="mt-1 block text-[16px] font-medium">{r.v}</span>
                  </span>
                </>
              );
              return (
                <motion.div key={r.k} {...revealProps(12, i * 0.05)}>
                  {r.href ? (
                    <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="focus-ring flex items-center gap-4 rounded-card border border-line p-4 transition-colors hover:border-ink">
                      {inner}
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 rounded-card border border-line p-4">{inner}</div>
                  )}
                </motion.div>
              );
            })}
            <div className="grid gap-3 pt-4 sm:grid-cols-2">
              {c.departments.map((d) => (
                <div key={d.name} className="rounded-card bg-surface p-4">
                  <p className="text-[14px] font-semibold">{d.name}</p>
                  <p className="mt-1 text-[13.5px] text-muted">{d.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <EnquiryForm />
        </Container>
      </section>
      <Container className="pb-16 md:pb-24">
        <Reveal className="overflow-hidden rounded-card border border-line">
          <iframe
            title={`Map to ${site.name}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&output=embed`}
            className="block h-[380px] w-full grayscale-[30%]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </Reveal>
        <p className="mt-3 text-[12.5px] text-muted">Sample address. The map shows the general area only.</p>
      </Container>
      <Faq />
    </>
  );
}
