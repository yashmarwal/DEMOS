import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/jost";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { useBasket } from "@/kit/basket";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx } from "@/lib/format";
import { findMeta } from "../meta";
import { Block } from "./Block";
import { COLLECTIONS, FAQ, PRODUCTS } from "./data";
import type { Product } from "./data";

const META = findMeta("export-house")!;
const SLUG = "export-house";
const W = "mx-auto max-w-[1280px] px-5 sm:px-10";

export default function ExportSite({ path }: { path: string[] }) {
  const [page, item] = path;
  const pages: Record<string, string> = { collections: "Collections", atelier: "The atelier", buyers: "For buyers", contact: "Contact" };
  const title = page ? (item ? item.toUpperCase() : (pages[page] ?? "")) : "";
  return (
    <SiteFrame meta={META} page={title}>
      <Header />
      <main className="pb-14 md:pb-0">
        {!page && <Home />}
        {page === "collections" && !item && <Collections />}
        {page === "collections" && item && <ProductPage code={item} />}
        {page === "atelier" && <Atelier />}
        {page === "buyers" && <Buyers />}
        {page === "contact" && <Contact />}
        {page && !pages[page] && <Missing />}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const ProductArt = ({ p, className, density }: { p: Product; className?: string; density?: number }) => (
  <Block motif={p.motif} ground={p.ground} ink={p.ink} ink2={p.ink2} seed={p.seed} className={className} density={density} />
);

/* ------------------------------ chrome ------------------------------ */

function Header() {
  const { name } = useSite();
  const [open, setOpen] = useState(false);
  const nav = [
    ["collections", "Collections"],
    ["atelier", "The atelier"],
    ["buyers", "For buyers"],
    ["contact", "Contact"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95">
      <div className={cx(W, "grid h-[72px] grid-cols-[1fr_auto_1fr] items-center")}>
        <nav className="hidden gap-7 text-[13px] uppercase tracking-[0.14em] lg:flex">
          {nav.slice(0, 2).map(([to, l]) => (
            <SLink key={to} to={to} className="hover:text-accent">
              {l}
            </SLink>
          ))}
        </nav>
        <button onClick={() => setOpen((o) => !o)} className="justify-self-start text-[12px] uppercase tracking-[0.16em] lg:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
        <SLink to="" className="text-center">
          <span className="block font-display text-[26px] leading-none font-medium tracking-[0.02em]">{name}</span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.32em] text-muted">Hand block printed · Jaipur</span>
        </SLink>
        <nav className="hidden justify-end gap-7 text-[13px] uppercase tracking-[0.14em] lg:flex">
          {nav.slice(2).map(([to, l]) => (
            <SLink key={to} to={to} className="hover:text-accent">
              {l}
            </SLink>
          ))}
        </nav>
      </div>
      {open && (
        <nav className="fade-up border-t border-line px-5 py-2 lg:hidden">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} onClick={() => setOpen(false)} className="block py-3 font-display text-[24px]">
              {l}
            </SLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="bg-primary text-on-primary">
      <div className={cx(W, "grid gap-12 py-16 md:grid-cols-3")}>
        <div>
          <p className="font-display text-[30px] leading-tight">{name}</p>
          <p className="mt-4 max-w-[36ch] text-[14px] leading-relaxed text-on-primary/70">
            Manufacturer and exporter of hand block printed home textiles. IEC 1300000000 (sample). Member, Export Promotion Council for Handicrafts.
          </p>
        </div>
        <div className="text-[14px] leading-relaxed">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-on-primary/50">Atelier</p>
          <p>G-118, RIICO Industrial Area</p>
          <p>Sitapura, Jaipur 302022, India</p>
          <p className="mt-2 text-on-primary/60">Mon to Sat, 9:30 AM to 6:30 PM IST</p>
        </div>
        <div className="text-[14px] leading-relaxed">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-on-primary/50">Export desk</p>
          <a href={`mailto:${c.email}`} className="block hover:underline">
            {c.email}
          </a>
          <a href={c.tel} className="block hover:underline">
            {c.phone}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block hover:underline">
            WhatsApp
          </a>
        </div>
      </div>
      <div className={cx(W, "flex flex-wrap items-center justify-between gap-3 border-t border-on-primary/15 py-5 text-[12px] text-on-primary/50")}>
        <p>© 2026 {name}. Prices in US$, FOB.</p>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 bg-primary text-center text-[13px] uppercase tracking-[0.12em] text-on-primary md:hidden">
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="py-4">
        WhatsApp
      </a>
      <SLink to="contact" className="bg-accent py-4 text-on-accent">
        Request samples
      </SLink>
    </div>
  );
}

const Eyebrow = ({ children }: { children: ReactNode }) => <p className="text-[11px] uppercase tracking-[0.28em] text-accent">{children}</p>;

/* ------------------------------ home ------------------------------ */

function Home() {
  const lead = PRODUCTS.find((p) => p.code === "AHC-N112")!;
  return (
    <>
      <section className={cx(W, "grid gap-10 pt-14 pb-20 lg:grid-cols-12 lg:pt-20")}>
        <div className="lg:col-span-5 lg:pt-10">
          <Eyebrow>Spring Summer 2027 · Now sampling</Eyebrow>
          <h1 className="balance mt-6 font-display text-[50px] leading-[1.02] font-normal sm:text-[68px]">
            Printed by hand, <em className="text-accent">one block at a time.</em>
          </h1>
          <p className="pretty mt-6 max-w-[44ch] text-[16px] leading-[1.75] text-muted">
            We make table linen, cushions, quilts and throws for importers, department stores and lifestyle brands in Europe, the US and Australia.
            Forty printers, natural and pigment dyes, one atelier in Jaipur.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <SLink to="collections" className="bg-primary px-7 py-3.5 text-[13px] uppercase tracking-[0.16em] text-on-primary">
              View collections
            </SLink>
            <SLink to="buyers" className="border-b border-ink py-3.5 text-[13px] uppercase tracking-[0.16em]">
              Terms for buyers
            </SLink>
          </div>
        </div>
        <div className="relative lg:col-span-7">
          <ProductArt p={lead} className="aspect-[5/4] w-full" density={6} />
          <div className="absolute -bottom-6 left-6 bg-bg px-5 py-4 shadow-[0_1px_0_var(--c-line)] sm:left-auto sm:right-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{lead.code}</p>
            <p className="font-display text-[22px] italic">{lead.name}</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line">
        <div className={cx(W, "grid divide-line py-6 text-center text-[13px] sm:grid-cols-4 sm:divide-x")}>
          {["FOB ICD Jaipur or Mundra", "300 pcs per design", "75 to 90 days", "amfori BSCI audited"].map((t) => (
            <p key={t} className="py-2 uppercase tracking-[0.14em] text-muted">
              {t}
            </p>
          ))}
        </div>
      </section>

      {COLLECTIONS.map((col, i) => {
        const items = PRODUCTS.filter((p) => p.collection === col.id);
        return (
          <section key={col.id} className={cx("py-20", i % 2 === 1 && "bg-surface")}>
            <div className={cx(W, "grid gap-10 lg:grid-cols-12")}>
              <div className={cx("lg:col-span-4", i % 2 === 1 && "lg:order-2 lg:col-start-9")}>
                <Eyebrow>{col.season}</Eyebrow>
                <h2 className="mt-4 font-display text-[56px] leading-none italic">{col.name}</h2>
                <p className="mt-5 text-[15.5px] leading-[1.75] text-muted">{col.story}</p>
                <div className="mt-6 flex gap-2">
                  {col.palette.map((h) => (
                    <span key={h} className="h-6 w-6 rounded-full border border-line" style={{ background: h }} title={h} />
                  ))}
                </div>
                <SLink to="collections" search={{ c: col.id }} className="mt-8 inline-block border-b border-ink pb-1 text-[13px] uppercase tracking-[0.16em]">
                  {items.length} pieces in {col.name}
                </SLink>
              </div>
              <div className={cx("grid grid-cols-2 gap-5 lg:col-span-8", i % 2 === 1 && "lg:order-1")}>
                {items.slice(0, 4).map((p, k) => (
                  <SLink key={p.code} to={`collections/${p.code.toLowerCase()}`} className={cx("group block", k % 2 === 1 && "sm:translate-y-10")} data-reveal>
                    <ProductArt p={p} className="aspect-[4/5] w-full transition-opacity group-hover:opacity-90" />
                    <p className="mt-3 font-display text-[20px] leading-tight">{p.name}</p>
                    <p className="text-[12.5px] text-muted">
                      {p.code} · {p.size}
                    </p>
                  </SLink>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section className={cx(W, "grid gap-12 py-24 lg:grid-cols-2")}>
        <div className="aspect-[4/5]">
          <Photo slug={SLUG} name="printer" alt="A printer pressing a wooden block onto cloth" caption="Printing table, block number 4" plate="dots" />
        </div>
        <div className="self-center">
          <Eyebrow>The atelier</Eyebrow>
          <h2 className="mt-4 font-display text-[44px] leading-[1.05]">Forty printers, eighteen tables, one dye house.</h2>
          <p className="mt-6 text-[16px] leading-[1.75] text-muted">
            Blocks are carved from sheesham by two families in Pethapur. Printing, washing, drying in the sun and stitching all happen inside our compound, so a buyer
            visiting Jaipur sees every step of their order in one afternoon.
          </p>
          <SLink to="atelier" className="mt-8 inline-block border-b border-ink pb-1 text-[13px] uppercase tracking-[0.16em]">
            How an order is made
          </SLink>
        </div>
      </section>

      <section className="bg-primary text-on-primary">
        <div className={cx(W, "grid gap-10 py-20 lg:grid-cols-12")}>
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-on-primary/60">Visiting India?</p>
            <h2 className="mt-4 font-display text-[44px] leading-[1.05]">Book a day at the atelier.</h2>
            <p className="mt-5 text-[15.5px] leading-[1.75] text-on-primary/70">
              Buyers in Delhi for trade fairs usually come down for a day. We pick you up from Jaipur airport or station and you leave with strike-offs of your shortlisted
              designs.
            </p>
          </div>
          <dl className="grid gap-px self-end bg-on-primary/15 sm:grid-cols-3 lg:col-span-7">
            {[
              ["From Delhi", "4.5 hours by road, 1 hour by air"],
              ["During IHGF", "Visits every day of the fair week"],
              ["What to bring", "Mood boards, target prices, quantities"],
            ].map(([k, v]) => (
              <div key={k} className="bg-primary p-5">
                <dt className="text-[11px] uppercase tracking-[0.2em] text-on-primary/50">{k}</dt>
                <dd className="mt-2 font-display text-[20px] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="lg:col-span-12">
            <SLink to="contact" search={{ type: "visit" }} className="inline-block bg-accent px-7 py-3.5 text-[13px] uppercase tracking-[0.16em] text-on-accent">
              Plan a visit
            </SLink>
          </div>
        </div>
      </section>
    </>
  );
}

/* --------------------------- collections --------------------------- */

function Collections() {
  const urlC = useQueryParam("c");
  const [col, setCol] = useState("");
  useEffect(() => setCol(COLLECTIONS.some((c) => c.id === urlC) ? urlC : ""), [urlC]);
  const types = Array.from(new Set(PRODUCTS.map((p) => p.type)));
  const [type, setType] = useState("");
  const list = PRODUCTS.filter((p) => (!col || p.collection === col) && (!type || p.type === type));
  return (
    <div className={cx(W, "pt-14 pb-24")}>
      <Eyebrow>Collections</Eyebrow>
      <h1 className="mt-4 font-display text-[54px] leading-none">{col ? COLLECTIONS.find((c) => c.id === col)?.name : "All pieces"}</h1>
      <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-b border-line pb-4 text-[13px] uppercase tracking-[0.14em]">
        {[{ id: "", name: "All" }, ...COLLECTIONS].map((c) => (
          <button key={c.id} onClick={() => setCol(c.id)} aria-pressed={col === c.id} className={cx(col === c.id ? "text-accent" : "text-muted hover:text-ink")}>
            {c.name}
          </button>
        ))}
        <select value={type} onChange={(e) => setType(e.target.value)} className="ml-auto border-0 bg-transparent text-[13px] uppercase tracking-[0.14em]" aria-label="Product type">
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
        {list.map((p) => (
          <ProductCard key={p.code} p={p} />
        ))}
      </div>
      {list.length === 0 && <p className="py-16 text-center font-display text-[24px] italic text-muted">Nothing in this combination yet.</p>}
    </div>
  );
}

function ProductCard({ p }: { p: Product }) {
  const basket = useBasket(SLUG);
  return (
    <article>
      <SLink to={`collections/${p.code.toLowerCase()}`} className="group block">
        <ProductArt p={p} className="aspect-[4/5] w-full transition-opacity group-hover:opacity-90" />
      </SLink>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[21px] leading-tight">{p.name}</p>
          <p className="mt-1 text-[12.5px] text-muted">
            {p.code} · {p.size}
          </p>
        </div>
        <p className="text-[13px] whitespace-nowrap">US$ {p.fob.toFixed(2)}</p>
      </div>
      <button onClick={() => basket.toggle(p.code)} className={cx("mt-3 text-[12px] uppercase tracking-[0.14em]", basket.has(p.code) ? "text-accent" : "text-muted hover:text-ink")}>
        {basket.has(p.code) ? "✓ On sample list" : "+ Add to sample list"}
      </button>
    </article>
  );
}

function ProductPage({ code }: { code: string }) {
  const p = PRODUCTS.find((x) => x.code.toLowerCase() === code.toLowerCase());
  const basket = useBasket(SLUG);
  if (!p) return <Missing />;
  const col = COLLECTIONS.find((c) => c.id === p.collection)!;
  const more = PRODUCTS.filter((x) => x.collection === p.collection && x.code !== p.code).slice(0, 3);
  return (
    <div className={cx(W, "pt-10 pb-24")}>
      <p className="text-[12px] uppercase tracking-[0.16em] text-muted">
        <SLink to="collections" className="hover:text-ink">
          Collections
        </SLink>{" "}
        /{" "}
        <SLink to="collections" search={{ c: col.id }} className="hover:text-ink">
          {col.name}
        </SLink>
      </p>
      <div className="mt-8 grid gap-12 lg:grid-cols-12">
        <ProductArt p={p} className="aspect-[4/5] w-full lg:col-span-7" density={4} />
        <div className="lg:col-span-5">
          <Eyebrow>{p.code}</Eyebrow>
          <h1 className="mt-4 font-display text-[48px] leading-[1.02]">{p.name}</h1>
          <p className="mt-5 text-[15.5px] leading-[1.75] text-muted">{col.story}</p>
          <dl className="mt-8 divide-y divide-line border-y border-line text-[14.5px]">
            {[
              ["Size", p.size],
              ["Fabric", p.fabric],
              ["Technique", p.motif === "dabu" ? "Dabu mud resist, indigo dyed" : p.motif === "stripe" ? "Block printed stripe" : "Hand block print, 2 to 3 blocks"],
              ["MOQ", `${p.moq} pieces per colourway`],
              ["FOB price", `US$ ${p.fob.toFixed(2)} per piece`],
              ["Packing", "Individual polybag, 20 to 50 per export carton"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[120px_1fr] py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] text-muted">Hand printed: small variations in colour and alignment are part of the craft.</p>
          <button onClick={() => basket.toggle(p.code)} className={cx("mt-8 w-full py-4 text-[13px] uppercase tracking-[0.16em]", basket.has(p.code) ? "bg-accent text-on-accent" : "bg-primary text-on-primary")}>
            {basket.has(p.code) ? "On your sample list ✓" : "Add to sample list"}
          </button>
          {basket.count > 0 && (
            <SLink to="contact" className="mt-3 block text-center text-[13px] underline underline-offset-4">
              Request {basket.count} {basket.count === 1 ? "sample" : "samples"}
            </SLink>
          )}
        </div>
      </div>
      {more.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-[34px] italic">More from {col.name}</h2>
          <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3">
            {more.map((m) => (
              <ProductCard key={m.code} p={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ------------------------------ atelier ------------------------------ */

function Atelier() {
  return (
    <>
      <section className={cx(W, "pt-16 pb-16")}>
        <Eyebrow>The atelier</Eyebrow>
        <h1 className="balance mt-5 max-w-[18ch] font-display text-[56px] leading-[1.02]">Every order passes through nine pairs of hands.</h1>
      </section>
      <section className={cx(W, "pb-20")}>
        <ol className="border-t border-ink">
          {[
            ["Blocks carved", "A design is traced onto sheesham wood and carved by hand: one block for the outline, one or two for the fills. 10 to 15 days for a new design."],
            ["Fabric prepared", "Cotton is washed to remove starch, then soaked in harda for natural dyes so the colour takes."],
            ["Printed on the table", "Printers work along 18-foot padded tables, matching each block to the last by eye."],
            ["Dyed and fixed", "Indigo pieces go into the vat three times. Natural dyes are fixed by boiling; pigment prints are cured by heat."],
            ["Washed and sun-dried", "Washed in our tanks and dried in the open yard, which softens the cloth and brightens colours."],
            ["Cut, stitched, checked", "Stitched in our own unit, checked against the approved sample, measured, ironed and packed."],
          ].map(([t, b], i) => (
            <li key={t} className="grid gap-4 border-b border-line py-8 md:grid-cols-12" data-reveal>
              <span className="font-display text-[44px] leading-none italic text-accent md:col-span-2">{i + 1}</span>
              <h3 className="font-display text-[28px] leading-tight md:col-span-4">{t}</h3>
              <p className="text-[15.5px] leading-[1.75] text-muted md:col-span-6">{b}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-surface">
        <div className={cx(W, "grid gap-6 py-16 md:grid-cols-3")}>
          {[
            ["carving", "Block carving, Pethapur"],
            ["vat", "Indigo vat"],
            ["yard", "Drying yard"],
          ].map(([n, c]) => (
            <div key={n} className="aspect-[3/4]">
              <Photo slug={SLUG} name={n} alt={c} caption={c} plate="dots" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* ------------------------------ buyers ------------------------------ */

function Buyers() {
  return (
    <div className={cx(W, "pt-16 pb-24")}>
      <Eyebrow>For buyers</Eyebrow>
      <h1 className="mt-5 max-w-[20ch] font-display text-[54px] leading-[1.02]">Terms, timelines and paperwork.</h1>
      <div className="mt-14 grid gap-16 lg:grid-cols-2">
        <Ledger
          title="Commercial terms"
          rows={[
            ["Price basis", "FOB ICD Jaipur (Kanakpura) or FOB Mundra"],
            ["Payment", "30% advance by T/T, 70% against B/L copy"],
            ["Letters of credit", "At sight, for repeat buyers"],
            ["Currency", "US$, EUR or AUD"],
            ["Minimum", "300 pcs per design per colourway"],
            ["Mixed loads", "LCL accepted from US$ 8,000 per order"],
          ]}
        />
        <Ledger
          title="Timeline"
          rows={[
            ["New blocks", "10 to 15 days"],
            ["Strike-offs", "7 days after blocks"],
            ["Salesman samples", "15 to 20 days"],
            ["Bulk, pigment prints", "about 60 days"],
            ["Bulk, natural dye and indigo", "75 to 90 days"],
            ["Transit to Mundra", "3 to 4 days by rail"],
          ]}
        />
        <Ledger
          title="Compliance"
          rows={[
            ["Social audit", "amfori BSCI, rating B (2025)"],
            ["Dyes", "Azo-free, tested to EU REACH Annex XVII"],
            ["Testing", "SGS or Intertek, at buyer's choice"],
            ["Packaging", "FSC cartons on request, no single-use plastic options"],
            ["Registration", "IEC, RCMC with EPCH, GST registered"],
          ]}
        />
        <div>
          <h2 className="font-display text-[30px]">What fits in a container</h2>
          <p className="mt-2 text-[14px] text-muted">Approximate, packed in export cartons.</p>
          <table className="mt-6 w-full text-[14.5px]">
            <thead>
              <tr className="border-b border-ink text-left text-[11px] uppercase tracking-[0.16em] text-muted">
                <th className="py-3 font-normal">Product</th>
                <th className="py-3 text-right font-normal">20 ft</th>
                <th className="py-3 text-right font-normal">40 ft HC</th>
              </tr>
            </thead>
            <tbody className="tnum">
              {[
                ["Cushion covers 45 cm", "48,000", "1,10,000"],
                ["Napkins, set of 4", "30,000", "68,000"],
                ["Table runners", "26,000", "60,000"],
                ["Quilts, queen", "2,600", "6,000"],
              ].map(([a, b, c]) => (
                <tr key={a} className="border-b border-line">
                  <td className="py-3">{a}</td>
                  <td className="py-3 text-right">{b}</td>
                  <td className="py-3 text-right">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <section className="mt-24 grid gap-10 lg:grid-cols-12">
        <h2 className="font-display text-[38px] leading-tight lg:col-span-4">Questions buyers ask</h2>
        <div className="border-t border-ink lg:col-span-8">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex cursor-pointer justify-between gap-4 py-5 font-display text-[22px]">
                {f.q}
                <span className="text-accent group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 text-[15.5px] leading-[1.75] text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

function Ledger({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div>
      <h2 className="font-display text-[30px]">{title}</h2>
      <dl className="mt-6 divide-y divide-line border-y border-ink text-[14.5px]">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[180px_1fr]">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------ contact ------------------------------ */

function Contact() {
  const basket = useBasket(SLUG);
  const visit = useQueryParam("type") === "visit";
  const form = useEnquiry(visit ? "Atelier visit request" : "Sample request", {
    items: basket.items,
    extra: (v) => [v.country && `Country: ${v.country}`, v.buyerType && `Buyer type: ${v.buyerType}`, v.visitDate && `Visit date: ${v.visitDate}`].filter(Boolean).join("\n"),
  });
  const err = form.errors;
  const inp = "w-full border-0 border-b border-line bg-transparent py-3 text-[16px] outline-none focus:border-ink aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <div className={cx(W, "py-28 text-center")}>
        <Eyebrow>Thank you</Eyebrow>
        <h1 className="mx-auto mt-5 max-w-[20ch] font-display text-[48px] leading-[1.05]">Our export desk will write to you within one working day, IST.</h1>
        <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-10 inline-block bg-primary px-7 py-3.5 text-[13px] uppercase tracking-[0.16em] text-on-primary">
          Continue on WhatsApp
        </a>
      </div>
    );
  return (
    <div className={cx(W, "grid gap-14 pt-16 pb-24 lg:grid-cols-12")}>
      <div className="lg:col-span-5">
        <Eyebrow>{visit ? "Plan a visit" : "Samples and enquiries"}</Eyebrow>
        <h1 className="mt-5 font-display text-[50px] leading-[1.02]">{visit ? "Come and see the tables." : "Tell us what you are looking for."}</h1>
        <p className="mt-6 text-[15.5px] leading-[1.75] text-muted">
          We answer every enquiry from importers and retailers personally. Agents and buying houses are welcome; please mention the brand you are buying for.
        </p>
        {basket.count > 0 && (
          <div className="mt-8 border-t border-ink pt-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">On your sample list</p>
            <ul className="mt-3 space-y-2 text-[14.5px]">
              {basket.items.map((code) => {
                const p = PRODUCTS.find((x) => x.code === code);
                return (
                  <li key={code} className="flex justify-between gap-3">
                    <span>
                      {p?.name} <span className="text-muted">{code}</span>
                    </span>
                    <button type="button" onClick={() => basket.toggle(code)} className="text-[12px] text-muted underline">
                      remove
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      <form onSubmit={form.onSubmit} noValidate className="grid gap-7 sm:grid-cols-2 lg:col-span-7">
        <Fld label="Full name" error={err.name}>
          <input {...form.field("name")} autoComplete="name" className={inp} />
        </Fld>
        <Fld label="Company" optional>
          <input {...form.field("company")} autoComplete="organization" className={inp} />
        </Fld>
        <Fld label="Email" error={err.email} optional>
          <input {...form.field("email")} type="email" autoComplete="email" className={inp} />
        </Fld>
        <Fld label="Phone or WhatsApp (Indian mobile for this demo)" error={err.phone}>
          <input {...form.field("phone")} inputMode="tel" autoComplete="tel" className={inp} />
        </Fld>
        <Fld label="Country" optional>
          <input {...form.field("country")} autoComplete="country-name" className={inp} />
        </Fld>
        <Fld label="You are" optional>
          <select {...form.field("buyerType")} className={inp}>
            <option value="">Choose</option>
            <option>Importer or wholesaler</option>
            <option>Retail chain or department store</option>
            <option>Online brand</option>
            <option>Buying agent</option>
          </select>
        </Fld>
        {visit && (
          <Fld label="Preferred date" optional>
            <input {...form.field("visitDate")} type="date" className={inp} />
          </Fld>
        )}
        <div className="sm:col-span-2">
          <Fld label="Message" optional>
            <textarea {...form.field("message")} rows={4} placeholder="Products, quantities, target price, delivery window" className={inp} />
          </Fld>
        </div>
        <button className="bg-primary py-4 text-[13px] uppercase tracking-[0.16em] text-on-primary sm:col-span-2">{visit ? "Request a visit" : "Send enquiry"}</button>
      </form>
    </div>
  );
}

function Fld({ label, error, optional, children }: { label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-[0.18em] text-muted">
        {label}
        {optional && " · optional"}
      </span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}

function Missing() {
  return (
    <div className={cx(W, "py-28 text-center")}>
      <h1 className="font-display text-[44px] italic">This piece is not in our collections.</h1>
      <SLink to="collections" className="mt-6 inline-block border-b border-ink pb-1 text-[13px] uppercase tracking-[0.16em]">
        View collections
      </SLink>
    </div>
  );
}
