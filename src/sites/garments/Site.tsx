import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx, num } from "@/lib/format";
import { findMeta } from "../meta";
import { Flat } from "./Flats";
import { FAQ, STYLE_CATS, STYLES } from "./data";
import type { Style } from "./data";

const META = findMeta("garments")!;
const SLUG = "garments";
const wide = { fontStretch: "125%" } as const;
const W = "mx-auto max-w-[1320px] px-5 sm:px-8";

export default function GarmentsSite({ path }: { path: string[] }) {
  const [page, item] = path;
  const known = ["styles", "factory", "start"];
  const title = page === "styles" ? (item ? item.toUpperCase() : "Styles") : page === "factory" ? "Factory" : page === "start" ? "Start a project" : "";
  return (
    <SiteFrame meta={META} page={title}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "styles" && !item && <Styles />}
        {page === "styles" && item && <StylePage code={item} />}
        {page === "factory" && <Factory />}
        {page === "start" && <Start />}
        {page && !known.includes(page) && <Missing />}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

/* ------------------------------ chrome ------------------------------ */

function Wordmark() {
  const { name } = useSite();
  const [first, ...rest] = name.split(" ");
  return (
    <span className="flex items-baseline gap-2 uppercase">
      <span className="text-[19px] font-[800] leading-none tracking-[-0.01em]" style={wide}>
        {first}
      </span>
      <span className="text-[11px] font-medium tracking-[0.2em] text-muted">{rest.join(" ")}</span>
    </span>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const nav = [
    ["styles", "Styles"],
    ["factory", "Factory"],
    ["", "Process", "process"],
    ["", "Compliance", "compliance"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-bg">
      <div className={cx(W, "flex h-16 items-center gap-8")}>
        <SLink to="">
          <Wordmark />
        </SLink>
        <nav className="hidden items-center gap-6 text-[14px] font-medium md:flex">
          {nav.map(([to, label, hash]) => (
            <SLink key={label} to={to} hash={hash} className="hover:text-accent">
              {label}
            </SLink>
          ))}
        </nav>
        <SLink to="start" className="ml-auto hidden bg-accent px-5 py-2.5 text-[13.5px] font-semibold text-on-accent md:block">
          Request costing
        </SLink>
        <button onClick={() => setOpen((o) => !o)} className="ml-auto text-[13px] font-semibold uppercase tracking-[0.1em] md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="fade-up border-t border-line md:hidden">
          {[...nav, ["start", "Request costing"] as const].map(([to, label, hash]) => (
            <SLink key={label} to={to} hash={hash} onClick={() => setOpen(false)} className="block border-b border-line px-5 py-3.5 text-[17px] font-semibold">
              {label}
            </SLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function SectionHead({ n, title, aside }: { n: string; title: string; aside?: ReactNode }) {
  return (
    <div className="grid gap-4 border-t border-ink pt-5 md:grid-cols-12">
      <p className="font-mono text-[12px] text-muted md:col-span-2">{n}</p>
      <h2 className="text-[30px] font-[750] leading-[1.02] tracking-[-0.02em] md:col-span-6 md:text-[40px]" style={wide}>
        {title}
      </h2>
      {aside && <div className="text-[15px] leading-relaxed text-muted md:col-span-4">{aside}</div>}
    </div>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="bg-ink text-bg">
      <div className={cx(W, "grid gap-10 py-14 md:grid-cols-12")}>
        <div className="md:col-span-5">
          <p className="text-[40px] font-[800] uppercase leading-none tracking-[-0.02em]" style={wide}>
            Made in
            <br />
            Tiruppur.
          </p>
          <p className="mt-5 max-w-[40ch] text-[14px] text-bg/60">{name}. Knit garment manufacturer and exporter. GSTIN 33AAJFN0000B1Z9 (sample).</p>
        </div>
        <div className="space-y-1.5 text-[14px] md:col-span-3">
          <p className="mb-3 font-mono text-[11px] text-bg/50">ADDRESS</p>
          <p>SF 112, Kangeyam Road</p>
          <p>Tiruppur 641604, Tamil Nadu</p>
          <p className="text-bg/60">Mon to Sat, 9 AM to 6:30 PM</p>
        </div>
        <div className="space-y-1.5 text-[14px] md:col-span-4">
          <p className="mb-3 font-mono text-[11px] text-bg/50">NEW BUSINESS</p>
          <a href={`mailto:${c.email}`} className="block hover:underline">
            {c.email}
          </a>
          <a href={c.tel} className="block hover:underline">
            {c.phone}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block hover:underline">
            WhatsApp the merchandising team
          </a>
        </div>
      </div>
      <div className={cx(W, "flex flex-wrap items-center justify-between gap-3 border-t border-bg/15 py-5 text-[12px] text-bg/50")}>
        <p>© 2026 {name}</p>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-ink bg-bg text-center text-[14px] font-semibold md:hidden">
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="py-3.5">
        WhatsApp
      </a>
      <SLink to="start" className="bg-accent py-3.5 text-on-accent">
        Request costing
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  return (
    <>
      <section className={cx(W, "grid gap-10 pt-12 pb-16 md:grid-cols-12 md:pt-20")}>
        <div className="md:col-span-8">
          <p className="font-mono text-[12px] text-muted">KNIT GARMENTS · PRIVATE LABEL · FROM 300 PCS</p>
          <h1 className="mt-6 text-[48px] font-[800] leading-[0.95] tracking-[-0.035em] sm:text-[76px] lg:text-[96px]" style={wide}>
            Knitwear for brands that sell online.
          </h1>
          <p className="pretty mt-8 max-w-[56ch] text-[17px] leading-relaxed text-muted">
            Full-package production in Tiruppur: fabric knitted, dyed and printed inside the cluster, sewn on our six lines and packed to your
            marketplace or warehouse spec. You send a tech pack or a reference garment. We send a costed sample.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <SLink to="start" className="bg-accent px-6 py-4 text-[15px] font-semibold text-on-accent">
              Request costing
            </SLink>
            <SLink to="styles" className="border border-ink px-6 py-4 text-[15px] font-semibold">
              See the style library
            </SLink>
          </div>
        </div>
        <aside className="self-end border border-ink md:col-span-4">
          <p className="border-b border-ink bg-ink px-4 py-2 font-mono text-[11px] text-bg">FACTORY TICKET</p>
          <dl className="divide-y divide-line font-mono text-[13px]">
            {[
              ["MOQ", "300 pcs / style / colour"],
              ["Size split", "Allowed, S to 3XL"],
              ["Proto sample", "7 to 12 days"],
              ["Bulk", "30 to 45 days after PP"],
              ["Capacity", "1,20,000 pcs / month"],
              ["Payment", "50% advance, 50% pre-dispatch"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] px-4 py-2.5">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section className={cx(W, "pb-20")}>
        <SectionHead n="01" title="Style library" aside="Base blocks we have already graded and costed. Start from one and change the fit, fabric, trims and print." />
        <div className="mt-8 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-5">
          {STYLES.slice(0, 10).map((s) => (
            <StyleTile key={s.code} s={s} />
          ))}
        </div>
      </section>

      <section className={cx(W, "pb-20")}>
        <SectionHead n="02" title="Three ways to work with us" />
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-[14.5px]">
            <thead>
              <tr className="border-b border-ink font-mono text-[11.5px] text-muted">
                <th className="w-[18%] py-3 pr-4 font-normal">MODEL</th>
                <th className="py-3 pr-4 font-normal">YOU SEND</th>
                <th className="py-3 pr-4 font-normal">WE DO</th>
                <th className="w-[13%] py-3 pr-4 font-normal">MINIMUM</th>
                <th className="w-[13%] py-3 font-normal">LEAD TIME</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Full package", "Tech pack or reference garment, artwork, labels", "Fabric, dyeing, print, sewing, QC, packing, dispatch", "300 pcs", "40 to 45 days"],
                ["Cut, make, trim", "Your fabric and trims, delivered to us", "Cutting, sewing, finishing, checking, packing", "500 pcs", "20 to 25 days"],
                ["Ready blocks", "Choice of style, colour and your labels", "Our graded blocks in stock fabrics, with your branding", "200 pcs", "15 to 20 days"],
              ].map(([m, ...rest]) => (
                <tr key={m} className="border-b border-line align-top">
                  <td className="py-4 pr-4 font-semibold">{m}</td>
                  {rest.map((v, i) => (
                    <td key={i} className={cx("py-4 pr-4", i >= 2 && "font-mono text-[13px]")}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="process" className="bg-surface py-20">
        <div className={W}>
          <SectionHead n="03" title="Tech pack to dispatch" aside="A typical full-package order for 1,000 pieces in two colours. Days count from the purchase order." />
          <ol className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["D0", "Tech pack review", "We check measurements, fabric and print, and send a cost sheet."],
              ["D7", "Proto sample", "Made in available fabric to check fit and construction."],
              ["D14", "Lab dips and strike-offs", "Fabric shade and print approved on swatches."],
              ["D18", "Pre-production sample", "In bulk fabric and trims, with your labels. You approve size set."],
              ["D20", "Fabric in bulk", "Knitting, dyeing and compacting at our partner units."],
              ["D30", "Cutting and sewing", "Six lines, inline checks every two hours."],
              ["D40", "Final inspection", "AQL 2.5 by our QC team, or your third-party inspector."],
              ["D42", "Packed and dispatched", "Polybag, barcode, carton marking to your marketplace spec."],
            ].map(([d, t, b]) => (
              <li key={t} className="bg-surface p-6" data-reveal>
                <p className="font-mono text-[13px] text-accent">{d}</p>
                <p className="mt-6 text-[18px] font-[700] leading-tight" style={wide}>
                  {t}
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={cx(W, "grid gap-10 py-20 md:grid-cols-12")}>
        <div className="md:col-span-12">
          <SectionHead n="04" title="Inside the unit" />
        </div>
        <div className="aspect-[4/3] md:col-span-6">
          <Photo slug={SLUG} name="floor" alt="Sewing lines on the factory floor" caption="Sewing floor, line 3" plate="grid" />
        </div>
        <div className="md:col-span-6">
          <table className="w-full text-[14.5px]">
            <tbody className="font-mono text-[13px]">
              {[
                ["Sewing", "6 lines, 210 machines"],
                ["Cutting", "Straight knife and band knife, 2 tables"],
                ["Printing", "Screen, puff, DTF, partner unit next door"],
                ["Embroidery", "12-head machine, 2 units"],
                ["Finishing", "Steam ironing, thread sucking, metal detector"],
                ["Inspection", "Measurement table, light box, AQL sampling"],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-line">
                  <th className="w-36 py-3 text-left font-normal text-muted">{k}</th>
                  <td className="py-3">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <SLink to="factory" className="mt-6 inline-block text-[14px] font-semibold underline decoration-accent decoration-2 underline-offset-4">
            Full factory details
          </SLink>
        </div>
      </section>

      <section id="compliance" className="border-t border-ink">
        <div className={cx(W, "grid gap-10 py-20 md:grid-cols-12")}>
          <div className="md:col-span-5">
            <p className="font-mono text-[12px] text-muted">05</p>
            <h2 className="mt-4 text-[36px] font-[750] leading-[1.02] tracking-[-0.02em]" style={wide}>
              Paperwork your buyers will ask for
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">Copies are shared on request after an NDA. Dates are of the latest audit.</p>
          </div>
          <ul className="divide-y divide-line border-y border-line md:col-span-7">
            {[
              ["GOTS scope certificate", "Organic cotton styles", "Valid to Mar 2027"],
              ["SEDEX SMETA 4-pillar", "Social and ethical audit", "Audited Aug 2025"],
              ["OEKO-TEX Standard 100", "Fabrics from certified mills", "On request"],
              ["ZDHC MRSL", "Chemicals at dyeing partners", "Declared"],
              ["Factory licence and ESI/PF", "All workers on payroll", "Current"],
            ].map(([a, b, c]) => (
              <li key={a} className="grid gap-1 py-4 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center sm:gap-6">
                <span className="font-semibold">{a}</span>
                <span className="text-[14px] text-muted">{b}</span>
                <span className="font-mono text-[12.5px]">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface">
        <div className={cx(W, "grid gap-10 py-20 md:grid-cols-12")}>
          <h2 className="text-[32px] font-[750] leading-[1.02] tracking-[-0.02em] md:col-span-4" style={wide}>
            Questions from first-time brands
          </h2>
          <div className="border-t border-ink md:col-span-8">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-[16px] font-semibold">
                  {f.q}
                  <span className="font-mono text-accent group-open:hidden">+</span>
                  <span className="hidden font-mono text-accent group-open:inline">−</span>
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-accent text-on-accent">
        <div className={cx(W, "flex flex-col gap-6 py-16 md:flex-row md:items-end")}>
          <p className="text-[38px] font-[800] leading-[0.98] tracking-[-0.03em] md:text-[56px]" style={wide}>
            Send a tech pack.
            <br />
            Get a cost sheet in 48 hours.
          </p>
          <SLink to="start" className="bg-on-accent px-7 py-4 text-[15px] font-semibold text-accent md:ml-auto">
            Request costing
          </SLink>
        </div>
      </section>
    </>
  );
}

function StyleTile({ s }: { s: Style }) {
  return (
    <SLink to={`styles/${s.code.toLowerCase()}`} className="group block border-r border-b border-line p-4 transition-colors hover:bg-surface">
      <div className="flex justify-between font-mono text-[11.5px] text-muted">
        <span>{s.code}</span>
        <span>{s.gsm} GSM</span>
      </div>
      <Flat kind={s.kind} className="mx-auto my-3 aspect-square w-full max-w-[180px] text-ink transition-colors group-hover:text-accent" />
      <p className="text-[15px] font-semibold">{s.name}</p>
      <p className="font-mono text-[12px] text-muted">
        from ₹{s.price[0]} · MOQ {s.moq}
      </p>
    </SLink>
  );
}

/* ----------------------------- styles ----------------------------- */

function Styles() {
  const urlCat = useQueryParam("cat");
  const [cat, setCat] = useState("");
  useEffect(() => setCat(STYLE_CATS.some((c) => c.id === urlCat) ? urlCat : ""), [urlCat]);
  const list = useMemo(() => STYLES.filter((s) => !cat || s.category === cat), [cat]);
  return (
    <div className={cx(W, "pt-12 pb-20")}>
      <p className="font-mono text-[12px] text-muted">STYLE LIBRARY</p>
      <h1 className="mt-4 text-[44px] font-[800] leading-none tracking-[-0.03em] sm:text-[64px]" style={wide}>
        {num(STYLES.length)} base blocks
      </h1>
      <p className="mt-4 max-w-[60ch] text-[16px] text-muted">
        Prices are per piece ex-factory for plain garments at minimum quantity, before GST. Print, embroidery and special trims are costed on your sheet.
      </p>
      <div className="mt-8 flex flex-wrap gap-2 border-b border-ink pb-5">
        {[{ id: "", name: "All" }, ...STYLE_CATS].map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            aria-pressed={cat === c.id}
            className={cx("border px-4 py-2 text-[13.5px] font-semibold", cat === c.id ? "border-ink bg-ink text-bg" : "border-line hover:border-ink")}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-0 overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead className="font-mono text-[11.5px] text-muted">
            <tr className="border-b border-line">
              <th className="py-3 pr-3 font-normal">FLAT</th>
              <th className="py-3 pr-3 font-normal">CODE</th>
              <th className="py-3 pr-3 font-normal">STYLE</th>
              <th className="py-3 pr-3 font-normal">FABRIC</th>
              <th className="py-3 pr-3 font-normal">GSM</th>
              <th className="py-3 pr-3 font-normal">MOQ</th>
              <th className="py-3 font-normal">₹ / PC</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.code} className="group border-b border-line">
                <td className="py-2 pr-3">
                  <SLink to={`styles/${s.code.toLowerCase()}`} aria-label={s.name}>
                    <Flat kind={s.kind} className="h-16 w-16 text-ink group-hover:text-accent" />
                  </SLink>
                </td>
                <td className="py-2 pr-3 font-mono text-[13px]">{s.code}</td>
                <td className="py-2 pr-3 font-semibold">
                  <SLink to={`styles/${s.code.toLowerCase()}`} className="hover:text-accent">
                    {s.name}
                  </SLink>
                </td>
                <td className="py-2 pr-3 text-muted">{s.fabric}</td>
                <td className="py-2 pr-3 font-mono text-[13px]">{s.gsm}</td>
                <td className="py-2 pr-3 font-mono text-[13px]">{s.moq}</td>
                <td className="py-2 font-mono text-[13px]">
                  {s.price[0]} to {s.price[1]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StylePage({ code }: { code: string }) {
  const s = STYLES.find((x) => x.code.toLowerCase() === code.toLowerCase());
  if (!s) return <Missing />;
  const others = STYLES.filter((x) => x.category === s.category && x.code !== s.code).slice(0, 4);
  return (
    <div className={cx(W, "pt-10 pb-20")}>
      <p className="font-mono text-[12px] text-muted">
        <SLink to="styles" className="hover:text-ink">
          STYLE LIBRARY
        </SLink>{" "}
        / {s.code}
      </p>
      <div className="mt-6 grid gap-10 md:grid-cols-12">
        <div className="border border-line md:col-span-6">
          <div className="flex justify-between border-b border-line px-4 py-2 font-mono text-[11.5px] text-muted">
            <span>FRONT VIEW</span>
            <span>NOT TO SCALE</span>
          </div>
          <Flat kind={s.kind} className="mx-auto aspect-square w-full max-w-[460px] p-6 text-ink" />
        </div>
        <div className="md:col-span-6">
          <h1 className="text-[44px] font-[800] leading-none tracking-[-0.03em]" style={wide}>
            {s.name}
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">{s.notes}</p>
          <dl className="mt-8 divide-y divide-line border-y border-ink font-mono text-[13.5px]">
            {[
              ["Code", s.code],
              ["Fabric", s.fabric],
              ["GSM", s.gsm],
              ["Fits", s.fits.join(" / ")],
              ["MOQ", `${s.moq} pcs per colour, sizes split`],
              ["Proto sample", s.sampling],
              ["Ex-factory", `₹${s.price[0]} to ₹${s.price[1]} per piece, plain`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[130px_1fr] py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <SLink to="start" search={{ style: s.code }} className="mt-8 inline-block bg-accent px-6 py-4 text-[15px] font-semibold text-on-accent">
            Cost this style
          </SLink>
        </div>
      </div>
      {others.length > 0 && (
        <section className="mt-20">
          <SectionHead n="→" title="Related blocks" />
          <div className="mt-6 grid grid-cols-2 border-l border-t border-line sm:grid-cols-4">
            {others.map((o) => (
              <StyleTile key={o.code} s={o} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ----------------------------- factory ----------------------------- */

function Factory() {
  return (
    <div className="pb-20">
      <section className={cx(W, "pt-12 pb-14")}>
        <p className="font-mono text-[12px] text-muted">FACTORY</p>
        <h1 className="mt-4 max-w-[16ch] text-[44px] font-[800] leading-[0.98] tracking-[-0.03em] sm:text-[64px]" style={wide}>
          One unit, six lines, 340 people.
        </h1>
      </section>
      <div className={cx(W, "grid gap-6 md:grid-cols-3")}>
        {[
          ["cutting", "Cutting room"],
          ["sewing", "Sewing line"],
          ["packing", "Packing and dispatch"],
        ].map(([n, c]) => (
          <div key={n} className="aspect-[4/5]">
            <Photo slug={SLUG} name={n} alt={c} caption={c} plate="grid" />
          </div>
        ))}
      </div>
      <section className={cx(W, "mt-20")}>
        <SectionHead n="A" title="Monthly capacity by product" aside="Pieces per month at a normal mix. We book no more than 80% of it so urgent repeats can fit." />
        <div className="mt-8 space-y-4">
          {[
            ["T-shirts and tanks", 70000],
            ["Polos", 18000],
            ["Sweatshirts and hoodies", 16000],
            ["Joggers and shorts", 22000],
            ["Women's knits", 9000],
          ].map(([label, n]) => (
            <div key={label} className="grid items-center gap-3 sm:grid-cols-[220px_1fr_110px]">
              <span className="text-[15px] font-semibold">{label}</span>
              <div className="h-3 bg-surface">
                <div className="h-full bg-ink" style={{ width: `${((n as number) / 70000) * 100}%` }} />
              </div>
              <span className="font-mono text-[13px] sm:text-right">{num(n as number)} pcs</span>
            </div>
          ))}
        </div>
      </section>
      <section className={cx(W, "mt-20")}>
        <SectionHead n="B" title="Quality checks on every order" />
        <ol className="mt-8 grid gap-px border border-line bg-line md:grid-cols-4">
          {[
            ["Fabric", "GSM, shrinkage after wash, shade against approved lab dip, 10% of rolls."],
            ["Cutting", "First ply measured against pattern, numbering by bundle."],
            ["Inline", "Roving checkers every two hours on each line, defects logged by operator."],
            ["Final", "AQL 2.5 general level II, measurements on 5 pcs per size."],
          ].map(([t, b], i) => (
            <li key={t} className="bg-bg p-6">
              <p className="font-mono text-[12px] text-accent">0{i + 1}</p>
              <p className="mt-4 text-[18px] font-[700]" style={wide}>
                {t}
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{b}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ------------------------------ start ------------------------------ */

const SIZES = ["S", "M", "L", "XL", "XXL"];

function Start() {
  const preStyle = useQueryParam("style");
  const [split, setSplit] = useState<Record<string, string>>({ S: "", M: "", L: "", XL: "", XXL: "" });
  const total = SIZES.reduce((a, k) => a + (parseInt(split[k] || "0", 10) || 0), 0);
  const form = useEnquiry("Costing request", {
    extra: (v) =>
      [
        v.style && `Style: ${v.style}`,
        v.fabric && `Fabric: ${v.fabric}`,
        v.decoration && `Decoration: ${v.decoration}`,
        total ? `Size split: ${SIZES.map((k) => `${k} ${split[k] || 0}`).join(", ")} = ${total} pcs` : "",
        v.target && `Target price: ₹${v.target}/pc`,
        v.launch && `Launch: ${v.launch}`,
      ]
        .filter(Boolean)
        .join("\n"),
  });
  useEffect(() => {
    if (preStyle) form.set("style", preStyle.toUpperCase());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preStyle]);
  const err = form.errors;
  const inp = "w-full border-b border-ink bg-transparent py-2.5 text-[16px] outline-none focus:border-accent aria-[invalid]:border-red-600";
  if (form.sent) {
    return (
      <div className={cx(W, "py-24")}>
        <p className="font-mono text-[12px] text-accent">RECEIVED</p>
        <h1 className="mt-4 max-w-[18ch] text-[44px] font-[800] leading-[0.98] tracking-[-0.03em]" style={wide}>
          Our merchandiser will call you within one working day.
        </h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="bg-accent px-6 py-4 text-[15px] font-semibold text-on-accent">
            Share the tech pack on WhatsApp
          </a>
          <SLink to="styles" onClick={form.reset} className="border border-ink px-6 py-4 text-[15px] font-semibold">
            Back to styles
          </SLink>
        </div>
      </div>
    );
  }
  return (
    <div className={cx(W, "grid gap-12 pt-12 pb-20 md:grid-cols-12")}>
      <div className="md:col-span-4">
        <p className="font-mono text-[12px] text-muted">START A PROJECT</p>
        <h1 className="mt-4 text-[44px] font-[800] leading-[0.98] tracking-[-0.03em]" style={wide}>
          Request costing
        </h1>
        <p className="mt-5 text-[15.5px] leading-relaxed text-muted">The more you tell us, the closer the first cost sheet. Rough numbers are fine.</p>
        <ul className="mt-8 space-y-3 border-t border-ink pt-5 text-[14px]">
          <li>→ Cost sheet in 48 working hours</li>
          <li>→ Proto sample in 7 to 12 days</li>
          <li>→ NDA signed before you share designs</li>
        </ul>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="space-y-8 md:col-span-8">
        <fieldset className="grid gap-6 sm:grid-cols-2">
          <legend className="mb-4 font-mono text-[12px] text-muted">01 · YOU</legend>
          <L label="Name" error={err.name}>
            <input {...form.field("name")} autoComplete="name" className={inp} />
          </L>
          <L label="Brand" optional>
            <input {...form.field("company")} autoComplete="organization" className={inp} />
          </L>
          <L label="Mobile" error={err.phone}>
            <input {...form.field("phone")} inputMode="tel" autoComplete="tel" className={inp} />
          </L>
          <L label="Email" error={err.email} optional>
            <input {...form.field("email")} type="email" autoComplete="email" className={inp} />
          </L>
        </fieldset>
        <fieldset className="grid gap-6 sm:grid-cols-2">
          <legend className="mb-4 font-mono text-[12px] text-muted">02 · THE GARMENT</legend>
          <L label="Style">
            <select {...form.field("style")} className={inp}>
              <option value="">Choose a base block or “own design”</option>
              {STYLES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} · {s.name}
                </option>
              ))}
              <option value="Own design">Own design (tech pack)</option>
            </select>
          </L>
          <L label="Fabric" optional>
            <input {...form.field("fabric")} placeholder="e.g. 240 GSM cotton French terry" className={inp} />
          </L>
          <L label="Print or embroidery" optional>
            <select {...form.field("decoration")} className={inp}>
              <option value="">None</option>
              <option>Screen print, 1 to 2 colours</option>
              <option>Screen print, 3+ colours</option>
              <option>Puff print</option>
              <option>DTF</option>
              <option>Embroidery</option>
            </select>
          </L>
          <L label="Target price per piece (₹)" optional>
            <input {...form.field("target")} inputMode="numeric" className={inp} />
          </L>
        </fieldset>
        <fieldset>
          <legend className="mb-4 font-mono text-[12px] text-muted">03 · QUANTITY BY SIZE</legend>
          <div className="grid grid-cols-5 border border-line">
            {SIZES.map((k) => (
              <label key={k} className="border-r border-line p-3 last:border-r-0">
                <span className="font-mono text-[12px] text-muted">{k}</span>
                <input
                  value={split[k]}
                  onChange={(e) => setSplit((s) => ({ ...s, [k]: e.target.value.replace(/\D/g, "").slice(0, 5) }))}
                  inputMode="numeric"
                  aria-label={`Quantity size ${k}`}
                  className="mt-1 w-full bg-transparent font-mono text-[18px] outline-none"
                  placeholder="0"
                />
              </label>
            ))}
          </div>
          <p className={cx("mt-3 font-mono text-[13px]", total > 0 && total < 300 ? "text-red-700" : "text-muted")}>
            Total {num(total)} pcs{total > 0 && total < 300 ? " · below our 300 pc minimum, we will suggest options" : ""}
          </p>
        </fieldset>
        <fieldset className="grid gap-6 sm:grid-cols-2">
          <legend className="mb-4 font-mono text-[12px] text-muted">04 · TIMING</legend>
          <L label="Launch month" optional>
            <input {...form.field("launch")} type="month" className={inp} />
          </L>
          <L label="Notes or a link to your tech pack" optional>
            <input {...form.field("message")} className={inp} />
          </L>
        </fieldset>
        <button className="w-full bg-accent py-4 text-[16px] font-semibold text-on-accent sm:w-auto sm:px-10">Send for costing</button>
      </form>
    </div>
  );
}

function L({ label, error, optional, children }: { label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[13px] font-semibold">
        {label} {optional && <span className="font-normal text-muted">optional</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}

function Missing() {
  return (
    <div className={cx(W, "py-24")}>
      <h1 className="text-[44px] font-[800] tracking-[-0.03em]" style={wide}>
        Not found.
      </h1>
      <SLink to="styles" className="mt-4 inline-block underline underline-offset-4">
        Go to the style library
      </SLink>
    </div>
  );
}
