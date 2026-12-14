import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/jetbrains-mono";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { useBasket } from "@/kit/basket";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx } from "@/lib/format";
import { findMeta } from "../meta";
import { CATS, CHEMS, FAQ } from "./data";
import type { Chem } from "./data";

const META = findMeta("chemicals")!;
const SLUG = "chemicals";
const W = "mx-auto max-w-[1180px] px-5 sm:px-8";

export default function ChemicalsSite({ path }: { path: string[] }) {
  const [page, item] = path;
  const pages: Record<string, string> = { products: "Product index", quality: "Quality and documents", enquiry: "Enquiry" };
  return (
    <SiteFrame meta={META} page={item ? item.toUpperCase() : page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "products" && !item && <Products />}
        {page === "products" && item && <Product code={item} />}
        {page === "quality" && <Quality />}
        {page === "enquiry" && <Enquiry />}
        {page && !pages[page] && <Missing />}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const Code = ({ children }: { children: ReactNode }) => <span className="font-mono text-[12.5px]">{children}</span>;

const GHS_LABEL = { corrosive: "Corrosive", irritant: "Irritant", environment: "Hazardous to aquatic life", oxidiser: "Oxidiser", none: "Not classified" } as const;
function Ghs({ k }: { k: Chem["ghs"][number] }) {
  if (k === "none") return <span className="text-[12.5px] text-muted">Not classified under GHS</span>;
  const glyph = { corrosive: "M-7 4 h14 M-4 -2 l2 4 M3 -3 l1 5", irritant: "M0 -7 V3 M0 6 v0.5", environment: "M-7 5 h14 M-5 1 q3 -6 7 -3 M2 -6 l2 4", oxidiser: "M-6 6 h12 M0 4 c-6 -4 -2 -8 0 -12 c2 4 6 8 0 12" }[k];
  return (
    <span className="inline-flex items-center gap-2 text-[12.5px]">
      <svg viewBox="-14 -14 28 28" className="h-7 w-7" aria-hidden>
        <rect x="-9.5" y="-9.5" width="19" height="19" transform="rotate(45)" fill="#fff" stroke="#C8102E" strokeWidth="2" />
        <path d={glyph} stroke="#111" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
      {GHS_LABEL[k]}
    </span>
  );
}

function Header() {
  const { name } = useSite();
  const basket = useBasket(SLUG);
  const nav = [
    ["products", "Products"],
    ["quality", "Quality"],
    ["enquiry", "Enquiry"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className={cx(W, "flex h-[60px] items-center justify-between gap-4")}>
        <SLink to="" className="flex items-baseline gap-2">
          <span className="text-[18px] font-bold tracking-tight">{name}</span>
          <Code>Vapi · since 1998</Code>
        </SLink>
        <nav className="flex items-center gap-1 text-[15px]">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} className={cx("px-3 py-2", to === "enquiry" ? "bg-accent text-on-accent" : "hidden hover:text-accent sm:block")}>
              {l}
              {to === "enquiry" && basket.count > 0 && ` (${basket.count})`}
            </SLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="mt-12 bg-primary text-on-primary">
      <div className={cx(W, "grid gap-8 py-12 text-[14px] md:grid-cols-4")}>
        <div className="md:col-span-2">
          <p className="text-[18px] font-bold">{name}</p>
          <p className="mt-2 max-w-[50ch] text-on-primary/70">Manufacturer of dye intermediates, textile auxiliaries and water treatment chemicals. ISO 9001 and ISO 14001. Zero liquid discharge plant.</p>
        </div>
        <div className="text-on-primary/80">
          <p>Plot 702/3, Phase II, GIDC</p>
          <p>Vapi 396195, Gujarat</p>
          <Code>GSTIN 24AAAAA0000A1Z5 (sample)</Code>
        </div>
        <div>
          <a href={c.tel} className="block">
            {c.phone}
          </a>
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
          </a>
          <p className="mt-2 text-on-primary/60">Emergency line on every SDS</p>
        </div>
      </div>
      <div className={cx(W, "border-t border-on-primary/15 py-4 text-[12px]")}>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-bg text-center text-[14px] font-semibold md:hidden">
      <a href={c.tel} className="py-4">
        Call
      </a>
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="border-x border-line py-4">
        WhatsApp
      </a>
      <SLink to="enquiry" className="bg-accent py-4 text-on-accent">
        Ask for COA
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  return (
    <>
      <section className={cx(W, "grid gap-12 pt-14 pb-12 lg:grid-cols-12")}>
        <div className="lg:col-span-7">
          <Code>Dye intermediates · Textile auxiliaries · Water treatment</Code>
          <h1 className="balance mt-4 text-[38px] leading-[1.08] font-bold tracking-tight sm:text-[50px]">Specialty chemicals with a COA on every batch.</h1>
          <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-muted">
            We make 40 products at our Vapi plant and supply dye makers, process houses and ETP operators in India and six export markets. Search by name or CAS number,
            then ask for the TDS, SDS or a sample.
          </p>
          <ProductSearch />
        </div>
        <div className="lg:col-span-5">
          <div className="border border-ink">
            <div className="flex items-center justify-between border-b border-ink bg-surface px-4 py-2">
              <Code>Certificate of analysis</Code>
              <Code>Batch 26-1142</Code>
            </div>
            <table className="w-full text-[14px]">
              <tbody>
                {[
                  ["Product", "HEDP 60%"],
                  ["Assay", "60.8%"],
                  ["Phosphorous acid", "1.1%"],
                  ["Chloride", "0.04%"],
                  ["Iron", "9 ppm"],
                  ["Result", "Conforms"],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-line last:border-0">
                    <td className="px-4 py-2.5 text-muted">{k}</td>
                    <td className={cx("px-4 py-2.5 text-right font-mono", v === "Conforms" && "font-semibold text-accent")}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[12.5px] text-muted">A typical COA. Every dispatch carries one for its batch.</p>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className={cx(W, "grid gap-px py-0 md:grid-cols-3")}>
          {CATS.map((c) => (
            <SLink key={c.id} to="products" search={{ cat: c.id }} className="group block py-8 md:px-6 md:first:pl-0">
              <h2 className="text-[20px] font-bold group-hover:text-accent">{c.name}</h2>
              <p className="mt-2 text-[15px] text-muted">{c.blurb}</p>
              <Code>{CHEMS.filter((x) => x.cat === c.id).length} products →</Code>
            </SLink>
          ))}
        </div>
      </section>

      <section className={cx(W, "grid gap-12 py-14 lg:grid-cols-2")}>
        <div>
          <h2 className="text-[26px] font-bold tracking-tight">Plant and lab</h2>
          <dl className="mt-5 text-[15px]">
            {[
              ["Reactor capacity", "Glass-lined and SS reactors, 2 to 10 KL"],
              ["Output", "about 900 tonnes a month across products"],
              ["Lab", "HPLC, GC, UV-Vis, Karl Fischer, titrators"],
              ["Effluent", "Zero liquid discharge with MEE and ATFD"],
              ["Storage", "Bonded warehouse 4,000 sq m, separate acid store"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[160px_1fr] gap-3 border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["reactors", "Reactor floor"],
            ["lab", "QC lab"],
          ].map(([n, c]) => (
            <div key={n} className="aspect-[3/4]">
              <Photo slug={SLUG} name={n} alt={c} caption={c} plate="plain" />
            </div>
          ))}
        </div>
      </section>

      <section className={cx(W, "pb-8")}>
        <h2 className="text-[26px] font-bold tracking-tight">Purchase and EHS questions</h2>
        <div className="mt-5 grid gap-px border border-line bg-line md:grid-cols-2">
          {FAQ.map((f) => (
            <div key={f.q} className="bg-bg p-5">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-1.5 text-[15px] text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function ProductSearch() {
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return CHEMS.filter((c) => `${c.name} ${c.cas} ${c.code}`.toLowerCase().includes(s)).slice(0, 5);
  }, [q]);
  return (
    <div className="relative mt-8 max-w-[560px]">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Name or CAS number, e.g. 7705-08-0"
        aria-label="Search products by name or CAS number"
        className="w-full border border-ink bg-bg px-4 py-3.5 font-mono text-[15px] outline-none focus:border-accent"
      />
      {hits.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-20 border border-t-0 border-ink bg-bg">
          {hits.map((c) => (
            <li key={c.code}>
              <SLink to={`products/${c.code.toLowerCase()}`} className="flex justify-between gap-4 px-4 py-3 hover:bg-surface">
                <span>{c.name}</span>
                <Code>CAS {c.cas}</Code>
              </SLink>
            </li>
          ))}
        </ul>
      )}
      {q.trim().length >= 2 && hits.length === 0 && <p className="mt-2 text-[14px] text-muted">Not in this index. Ask us: we make more products to order.</p>}
    </div>
  );
}

/* ------------------------------ products ------------------------------ */

function Products() {
  const urlCat = useQueryParam("cat");
  const [cat, setCat] = useState("");
  useEffect(() => setCat(CATS.some((c) => c.id === urlCat) ? urlCat : ""), [urlCat]);
  const list = CHEMS.filter((c) => !cat || c.cat === cat);
  const basket = useBasket(SLUG);
  return (
    <div className={cx(W, "py-10")}>
      <h1 className="text-[34px] font-bold tracking-tight">Product index</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {[{ id: "", name: "All" }, ...CATS].map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={cx("border px-3 py-1.5 text-[14px]", cat === c.id ? "border-accent bg-accent text-on-accent" : "border-line hover:border-ink")}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[820px] text-[14.5px]">
          <thead>
            <tr className="border-b-2 border-ink text-left text-[12px] font-semibold text-muted uppercase">
              <th className="py-2 pr-3">Code</th>
              <th className="py-2 pr-3">Product</th>
              <th className="py-2 pr-3">CAS</th>
              <th className="py-2 pr-3">Assay</th>
              <th className="py-2 pr-3">HS code</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.code} className="border-b border-line hover:bg-surface">
                <td className="py-3 pr-3">
                  <Code>{c.code}</Code>
                </td>
                <td className="py-3 pr-3">
                  <SLink to={`products/${c.code.toLowerCase()}`} className="font-semibold hover:text-accent">
                    {c.name}
                  </SLink>
                  <p className="text-[13px] text-muted">{c.form}</p>
                </td>
                <td className="py-3 pr-3">
                  <Code>{c.cas}</Code>
                </td>
                <td className="py-3 pr-3">{c.assay}</td>
                <td className="py-3 pr-3">
                  <Code>{c.hs}</Code>
                </td>
                <td className="py-3 text-right">
                  <button onClick={() => basket.toggle(c.code)} className={cx("min-h-[34px] border px-3 text-[13px]", basket.has(c.code) ? "border-accent bg-accent text-on-accent" : "border-ink")}>
                    {basket.has(c.code) ? "Added" : "Enquire"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Product({ code }: { code: string }) {
  const c = CHEMS.find((x) => x.code.toLowerCase() === code.toLowerCase());
  const basket = useBasket(SLUG);
  if (!c) return <Missing />;
  const cat = CATS.find((k) => k.id === c.cat)!;
  return (
    <div className={cx(W, "py-10")}>
      <SLink to="products" search={{ cat: c.cat }} className="text-[14px] text-muted hover:text-ink">
        ← {cat.name}
      </SLink>
      <div className="mt-5 border border-ink">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink bg-surface px-5 py-3">
          <Code>Technical data sheet · {c.code}</Code>
          <Code>Rev. 04 / 2026</Code>
        </div>
        <div className="grid gap-8 p-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-[34px] leading-tight font-bold tracking-tight">{c.name}</h1>
            <p className="mt-2 text-[16px] text-muted">{c.uses}</p>
            <h2 className="mt-8 text-[13px] font-semibold text-muted uppercase">Specification</h2>
            <table className="mt-2 w-full text-[15px]">
              <tbody>
                {[["CAS number", c.cas], ["Appearance", c.form], ["Assay", c.assay], ...c.props, ["HS code", c.hs]].map(([k, v]) => (
                  <tr key={k} className="border-b border-line">
                    <td className="py-2.5 pr-4 text-muted">{k}</td>
                    <td className="py-2.5 font-mono text-[14px]">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-6 lg:col-span-5">
            <div>
              <h2 className="text-[13px] font-semibold text-muted uppercase">Packing</h2>
              <ul className="mt-2 space-y-1.5 text-[15px]">
                {c.packing.map((p) => (
                  <li key={p} className="border-l-2 border-accent pl-3">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-muted uppercase">Hazard</h2>
              <div className="mt-2 flex flex-wrap gap-4">
                {c.ghs.map((g) => (
                  <Ghs key={g} k={g} />
                ))}
              </div>
              <p className="mt-2 text-[13px] text-muted">Store in a cool, dry, ventilated area away from incompatible materials. Full details in the SDS.</p>
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-muted uppercase">Documents</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {["TDS", "SDS", "COA (latest batch)", "Sample"].map((d) => (
                  <SLink key={d} to="enquiry" search={{ p: c.code, doc: d }} className="border border-ink px-3 py-2 text-[14px] hover:bg-ink hover:text-bg">
                    Request {d}
                  </SLink>
                ))}
              </div>
            </div>
            <button onClick={() => basket.toggle(c.code)} className={cx("w-full py-3.5 font-semibold", basket.has(c.code) ? "bg-ink text-bg" : "bg-accent text-on-accent")}>
              {basket.has(c.code) ? "On your enquiry ✓" : "Add to enquiry"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ quality ------------------------------ */

function Quality() {
  return (
    <div className={cx(W, "py-10")}>
      <h1 className="max-w-[24ch] text-[38px] leading-tight font-bold tracking-tight">Every batch tested, every result on paper.</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <ol className="border-t border-ink">
          {[
            ["Raw material check", "Incoming lots tested against our spec before release to the plant."],
            ["In-process", "Reaction end-point checked by HPLC or titration before the batch is unloaded."],
            ["Final QC", "Full specification tested; retained sample kept for 2 years."],
            ["Release", "COA signed by QC head, printed with batch number and expiry."],
          ].map(([t, b], i) => (
            <li key={t} className="grid grid-cols-[48px_1fr] border-b border-line py-4">
              <Code>{String(i + 1).padStart(2, "0")}</Code>
              <div>
                <h2 className="font-semibold">{t}</h2>
                <p className="text-[15px] text-muted">{b}</p>
              </div>
            </li>
          ))}
        </ol>
        <div>
          <h2 className="text-[20px] font-bold">Certifications and registrations</h2>
          <ul className="mt-4 space-y-2 text-[15px]">
            {["ISO 9001:2015, quality", "ISO 14001:2015, environment", "REACH pre-registration for EU exports", "GPCB consent to operate, ZLD", "ZDHC MRSL conformant auxiliaries (selected)"].map((x) => (
              <li key={x} className="border-b border-line pb-2">
                {x}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-muted">Certificate copies available on request.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ enquiry ------------------------------ */

function Enquiry() {
  const basket = useBasket(SLUG);
  const p = useQueryParam("p");
  const doc = useQueryParam("doc");
  const items = Array.from(new Set([...basket.items, ...(p ? [p] : [])]));
  const form = useEnquiry(doc ? `${doc} request` : "Product enquiry", {
    items,
    extra: (v) => [doc && `Document: ${doc}`, v.qty && `Quantity: ${v.qty}`, v.use && `Application: ${v.use}`].filter(Boolean).join("\n"),
  });
  const inp = "w-full border border-line bg-bg px-3 py-2.5 outline-none focus:border-accent aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <div className={cx(W, "py-20")}>
        <h1 className="text-[32px] font-bold">Received. Documents go out the same working day.</h1>
        <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block bg-accent px-6 py-3 font-semibold text-on-accent">
          Continue on WhatsApp
        </a>
      </div>
    );
  return (
    <div className={cx(W, "grid gap-12 py-10 lg:grid-cols-12")}>
      <div className="lg:col-span-5">
        <h1 className="text-[34px] font-bold tracking-tight">{doc ? `Request ${doc}` : "Enquiry"}</h1>
        <p className="mt-2 text-muted">TDS and SDS are emailed the same working day. Samples ship within 3 days.</p>
        <ul className="mt-6 border-t border-ink">
          {items.length === 0 && <li className="py-3 text-[14.5px] text-muted">No products added. You can still write what you need below.</li>}
          {items.map((code) => {
            const c = CHEMS.find((x) => x.code === code);
            return (
              <li key={code} className="flex justify-between gap-3 border-b border-line py-3 text-[15px]">
                <span>
                  {c?.name ?? code} <Code>{code}</Code>
                </span>
                {basket.has(code) && (
                  <button onClick={() => basket.toggle(code)} className="text-[13px] text-muted underline">
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        <Fl label="Name" error={form.errors.name}>
          <input {...form.field("name")} className={inp} />
        </Fl>
        <Fl label="Company">
          <input {...form.field("company")} className={inp} />
        </Fl>
        <Fl label="Mobile" error={form.errors.phone}>
          <input {...form.field("phone")} inputMode="tel" className={inp} />
        </Fl>
        <Fl label="Work email" error={form.errors.email}>
          <input {...form.field("email")} type="email" className={inp} />
        </Fl>
        <Fl label="Monthly quantity">
          <input {...form.field("qty")} placeholder="e.g. 2 tonnes" className={inp} />
        </Fl>
        <Fl label="Application">
          <input {...form.field("use")} placeholder="e.g. cotton knit dyeing" className={inp} />
        </Fl>
        <div className="sm:col-span-2">
          <Fl label="Message">
            <textarea {...form.field("message")} rows={3} className={inp} />
          </Fl>
        </div>
        <button className="bg-accent py-3.5 font-semibold text-on-accent sm:col-span-2">Send</button>
      </form>
    </div>
  );
}

function Fl({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}

function Missing() {
  return (
    <div className={cx(W, "py-24")}>
      <h1 className="text-[30px] font-bold">Not in the product index.</h1>
      <SLink to="products" className="mt-4 inline-block underline">
        See all products
      </SLink>
    </div>
  );
}
