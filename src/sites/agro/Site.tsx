import "@fontsource/dm-serif-display/400.css";
import "@fontsource/dm-serif-display/400-italic.css";
import "@fontsource-variable/dm-sans";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx } from "@/lib/format";
import { findMeta } from "../meta";
import { Seeds } from "./Seeds";
import { FAQ, MONTHS, PRODUCTS } from "./data";

const META = findMeta("agro")!;
const SLUG = "agro";
const W = "mx-auto max-w-[1200px] px-5 sm:px-8";

export default function AgroSite({ path }: { path: string[] }) {
  const [page, item] = path;
  const pages: Record<string, string> = { products: "Products", quality: "Quality and shipping", sample: "Request a sample" };
  const prod = item ? PRODUCTS.find((p) => p.id === item) : undefined;
  return (
    <SiteFrame meta={META} page={prod ? prod.name : page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "products" && !item && <Products />}
        {page === "products" && item && <ProductPage id={item} />}
        {page === "quality" && <Quality />}
        {page === "sample" && <Sample />}
        {page && !pages[page] && <Missing />}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const Kicker = ({ children }: { children: ReactNode }) => <p className="text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">{children}</p>;

function Header() {
  const { name } = useSite();
  const [open, setOpen] = useState(false);
  const nav = [
    ["products", "Products"],
    ["quality", "Quality & shipping"],
    ["sample", "Request a sample"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className={cx(W, "flex h-16 items-center justify-between")}>
        <SLink to="" className="font-display text-[23px]">
          {name}
        </SLink>
        <nav className="hidden items-center gap-7 text-[14.5px] md:flex">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} className={to === "sample" ? "bg-primary px-4 py-2 text-on-primary" : "hover:text-accent"}>
              {l}
            </SLink>
          ))}
        </nav>
        <button onClick={() => setOpen((o) => !o)} className="text-[14px] md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="border-t border-line md:hidden">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} onClick={() => setOpen(false)} className="block border-b border-line px-5 py-4 font-display text-[20px]">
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
      <div className={cx(W, "grid gap-10 py-14 md:grid-cols-3")}>
        <div>
          <p className="font-display text-[26px]">{name}</p>
          <p className="mt-3 text-[14px] text-on-primary/70">Spice and seed exporter. APEDA and Spices Board registered. FSSAI licensed. IEC 0000000000 (sample).</p>
        </div>
        <div className="text-[14px] text-on-primary/80">
          <p>Plot 31, near APMC Market Yard</p>
          <p>Unjha 384170, Gujarat, India</p>
          <p className="mt-2">Mon to Sat, 9 AM to 7 PM IST</p>
        </div>
        <div className="text-[14px]">
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
          </a>
          <a href={c.tel} className="block">
            {c.phone}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block">
            WhatsApp
          </a>
        </div>
      </div>
      <div className={cx(W, "border-t border-on-primary/15 py-5 text-[12px] text-on-primary/60")}>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-line bg-bg text-center text-[14px] font-semibold md:hidden">
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="py-4">
        WhatsApp
      </a>
      <SLink to="sample" className="bg-accent py-4 text-on-accent">
        Request a sample
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  return (
    <>
      <section className={cx(W, "grid gap-10 pt-12 pb-16 lg:grid-cols-12 lg:pt-16")}>
        <div className="lg:col-span-6 lg:pt-6">
          <Kicker>From Unjha, Asia's largest cumin market</Kicker>
          <h1 className="mt-5 font-display text-[46px] leading-[1.04] sm:text-[62px]">
            Cumin, fennel and psyllium, <em className="text-accent">cleaned to your spec.</em>
          </h1>
          <p className="mt-6 max-w-[48ch] text-[16.5px] leading-relaxed text-muted">
            We buy at the Unjha mandi during harvest, clean and sort in our own plant, and ship to importers and spice grinders in the Gulf, Europe and South-East Asia.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SLink to="products" className="bg-primary px-6 py-3.5 font-medium text-on-primary">
              Products and grades
            </SLink>
            <SLink to="sample" className="border border-ink px-6 py-3.5 font-medium">
              Request a sample
            </SLink>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-6">
          {(["cumin", "fennel", "coriander", "turmeric"] as const).map((k, i) => (
            <SLink key={k} to={`products/${k}`} className={cx("group relative block", i === 0 && "row-span-2")}>
              <Seeds kind={k} className={cx("w-full", i === 0 ? "h-full min-h-[320px]" : "aspect-[4/3]")} />
              <span className="absolute bottom-2 left-2 bg-bg px-2.5 py-1 text-[13px] font-medium group-hover:text-accent">{PRODUCTS.find((p) => p.id === k)?.name}</span>
            </SLink>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className={cx(W, "py-14")}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Kicker>Crop calendar</Kicker>
              <h2 className="mt-2 font-display text-[34px]">When new crop arrives</h2>
            </div>
            <p className="max-w-[44ch] text-[14.5px] text-muted">Book during arrivals for the best price and fresh crop. We hold stock in cold storage through the year.</p>
          </div>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[720px] text-[13.5px]">
              <thead>
                <tr>
                  <th className="w-[180px] pb-2 text-left font-medium text-muted" />
                  {MONTHS.map((m) => (
                    <th key={m} className="pb-2 text-center font-medium text-muted">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PRODUCTS.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="py-2.5 pr-3 font-medium">{p.name}</td>
                    {MONTHS.map((m, i) => (
                      <td key={m} className="px-0.5 py-2.5">
                        <div className={cx("h-5", p.harvest.includes(i + 1) ? "bg-accent" : "bg-bg")} title={p.harvest.includes(i + 1) ? `${p.name}: arrivals in ${m}` : undefined} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={cx(W, "grid gap-12 py-16 lg:grid-cols-12")}>
        <div className="lg:col-span-5">
          <Kicker>How an order moves</Kicker>
          <h2 className="mt-2 font-display text-[34px]">From mandi to container in three weeks</h2>
        </div>
        <ol className="lg:col-span-7">
          {[
            ["Sample and spec", "You approve a pre-shipment sample against your specification and target price."],
            ["Buying", "We buy lots at the mandi that match, and lab test before they enter the plant."],
            ["Cleaning and sorting", "Destoner, gravity separator, colour sorter, then hand picking for Europe grades."],
            ["Testing", "Our lab for moisture, purity and oil; NABL lab for pesticides and micro when needed."],
            ["Stuffing", "Container stuffed in front of a surveyor if you appoint one. Photos at every stage."],
          ].map(([t, b], i) => (
            <li key={t} className="grid grid-cols-[52px_1fr] border-t border-line py-5" data-reveal>
              <span className="font-display text-[28px] text-accent">{i + 1}</span>
              <div>
                <h3 className="text-[17px] font-semibold">{t}</h3>
                <p className="mt-1 text-[15px] text-muted">{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={cx(W, "grid gap-4 pb-16 md:grid-cols-3")}>
        {[
          ["mandi", "Morning auction, Unjha APMC"],
          ["sortex", "Colour sorter line"],
          ["stuffing", "Container stuffing"],
        ].map(([n, c]) => (
          <div key={n} className="aspect-[4/3]">
            <Photo slug={SLUG} name={n} alt={c} caption={c} plate="dots" />
          </div>
        ))}
      </section>
    </>
  );
}

/* ------------------------------ products ------------------------------ */

function Products() {
  return (
    <div className={cx(W, "py-12")}>
      <Kicker>Products</Kicker>
      <h1 className="mt-2 font-display text-[46px]">Seed spices and psyllium</h1>
      <div className="mt-10 space-y-px border-y border-line bg-line">
        {PRODUCTS.map((p) => (
          <SLink key={p.id} to={`products/${p.id}`} className="group grid gap-6 bg-bg py-6 sm:grid-cols-[180px_1fr_auto] sm:items-center">
            <Seeds kind={p.id} className="aspect-[4/3] w-full sm:w-[180px]" />
            <div>
              <h2 className="font-display text-[28px] group-hover:text-accent">{p.name}</h2>
              <p className="text-[14px] text-muted italic">{p.botanical}</p>
              <p className="mt-2 text-[14.5px]">{p.grades.map((g) => g.name).join(" · ")}</p>
            </div>
            <p className="text-[13.5px] text-muted">HS {p.hs}</p>
          </SLink>
        ))}
      </div>
    </div>
  );
}

function ProductPage({ id }: { id: string }) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return <Missing />;
  return (
    <div className={cx(W, "py-10")}>
      <SLink to="products" className="text-[14px] text-muted hover:text-ink">
        ← All products
      </SLink>
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Seeds kind={p.id} className="aspect-square w-full" />
          <p className="mt-2 text-[12.5px] text-muted">Drawn to scale on a sorting tray. Photos of current crop are sent with every sample.</p>
        </div>
        <div className="lg:col-span-7">
          <h1 className="font-display text-[48px] leading-none">{p.name}</h1>
          <p className="mt-2 text-muted italic">
            {p.botanical} · HS {p.hs}
          </p>
          <h2 className="mt-8 text-[13px] font-semibold tracking-wide text-muted uppercase">Grades</h2>
          <table className="mt-2 w-full text-[15px]">
            <tbody>
              {p.grades.map((g) => (
                <tr key={g.name} className="border-b border-line">
                  <td className="py-3 pr-3 font-semibold">{g.name}</td>
                  <td className="py-3 pr-3 whitespace-nowrap">{g.purity}</td>
                  <td className="py-3 text-muted">{g.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2 className="mt-8 text-[13px] font-semibold tracking-wide text-muted uppercase">Specification</h2>
          <dl className="mt-2 grid grid-cols-2 gap-px border border-line bg-line text-[14.5px]">
            {p.spec.map(([k, v]) => (
              <div key={k} className="bg-bg p-3">
                <dt className="text-[12.5px] text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <dl className="mt-6 space-y-2 text-[14.5px]">
            <div className="flex gap-3">
              <dt className="w-[120px] shrink-0 text-muted">Origin</dt>
              <dd>{p.origin}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-[120px] shrink-0 text-muted">New crop</dt>
              <dd>{p.harvest.map((m) => MONTHS[m - 1]).join(", ")}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-[120px] shrink-0 text-muted">Packing</dt>
              <dd>{p.packing.join(" · ")}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-[120px] shrink-0 text-muted">Container</dt>
              <dd>{p.fcl}</dd>
            </div>
          </dl>
          <SLink to="sample" search={{ p: p.id }} className="mt-8 inline-block bg-accent px-6 py-3.5 font-medium text-on-accent">
            Request a {p.name.toLowerCase()} sample
          </SLink>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ quality ------------------------------ */

function Quality() {
  return (
    <div className={cx(W, "py-12")}>
      <Kicker>Quality and shipping</Kicker>
      <h1 className="mt-2 max-w-[22ch] font-display text-[44px] leading-tight">What we test, and what travels with your container.</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-[26px]">Documents per shipment</h2>
          <ul className="mt-4 border-t border-line text-[15px]">
            {["Commercial invoice and packing list", "Certificate of origin (Form A, GSP or preferential as needed)", "Phytosanitary certificate", "Our lab analysis report", "Fumigation or steam sterilisation certificate", "Third-party pesticide and micro report on request", "Health certificate for EU buyers"].map((d) => (
              <li key={d} className="border-b border-line py-3">
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-[26px]">Shipping terms</h2>
          <dl className="mt-4 border-t border-line text-[15px]">
            {[
              ["Ports", "Mundra or Pipavav, ICD Ahmedabad"],
              ["Incoterms", "FOB, CFR, CIF"],
              ["Payment", "CAD through bank, 30/70 T/T, or LC at sight"],
              ["Lead time", "15 to 21 days after confirmation"],
              ["Minimum", "2 tonnes LCL for trials, then FCL"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[130px_1fr] border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 border-t border-line pt-4">
            {FAQ.map((f) => (
              <details key={f.q} className="border-b border-line py-3">
                <summary className="cursor-pointer font-medium">{f.q}</summary>
                <p className="mt-2 text-[14.5px] text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ sample ------------------------------ */

function Sample() {
  const pre = useQueryParam("p");
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => {
    if (PRODUCTS.some((p) => p.id === pre)) setPicked((s) => (s.includes(pre) ? s : [...s, pre]));
  }, [pre]);
  const form = useEnquiry("Sample request", {
    items: picked.map((id) => PRODUCTS.find((p) => p.id === id)?.name ?? id),
    extra: (v) => [v.country && `Country: ${v.country}`, v.qty && `Expected volume: ${v.qty}`, v.port && `Destination port: ${v.port}`].filter(Boolean).join("\n"),
  });
  const inp = "w-full border border-line bg-bg px-3 py-2.5 outline-none focus:border-ink aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <div className={cx(W, "py-20")}>
        <h1 className="font-display text-[40px]">Thank you. Samples leave Unjha within 3 working days.</h1>
        <p className="mt-3 text-muted">You will get the courier tracking number and our lab report by email.</p>
        <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block bg-primary px-6 py-3 text-on-primary">
          Continue on WhatsApp
        </a>
      </div>
    );
  return (
    <div className={cx(W, "grid gap-12 py-12 lg:grid-cols-12")}>
      <div className="lg:col-span-5">
        <Kicker>Request a sample</Kicker>
        <h1 className="mt-2 font-display text-[42px] leading-tight">Try the crop before you book.</h1>
        <p className="mt-4 text-muted">250 g per grade, sent by courier with our lab report. Free for importers; courier charged at cost for traders.</p>
        <fieldset className="mt-8">
          <legend className="text-[13px] font-semibold">Products</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PRODUCTS.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-2 border border-line px-3 py-2.5 text-[14.5px] has-[:checked]:border-ink">
                <input type="checkbox" checked={picked.includes(p.id)} onChange={() => setPicked((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]))} className="accent-[var(--c-accent)]" />
                {p.name}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        <F label="Name" error={form.errors.name}>
          <input {...form.field("name")} className={inp} />
        </F>
        <F label="Company">
          <input {...form.field("company")} className={inp} />
        </F>
        <F label="Email" error={form.errors.email}>
          <input {...form.field("email")} type="email" className={inp} />
        </F>
        <F label="Phone or WhatsApp (Indian mobile for this demo)" error={form.errors.phone}>
          <input {...form.field("phone")} inputMode="tel" className={inp} />
        </F>
        <F label="Country">
          <input {...form.field("country")} className={inp} />
        </F>
        <F label="Destination port">
          <input {...form.field("port")} className={inp} />
        </F>
        <F label="Expected volume">
          <select {...form.field("qty")} className={inp}>
            <option value="">Choose</option>
            <option>Trial, under 5 tonnes</option>
            <option>1 to 2 containers a year</option>
            <option>Monthly containers</option>
          </select>
        </F>
        <F label="Address for the sample">
          <input {...form.field("city")} className={inp} />
        </F>
        <div className="sm:col-span-2">
          <F label="Specification or notes">
            <textarea {...form.field("message")} rows={3} placeholder="Purity, moisture, packing, certifications you need" className={inp} />
          </F>
        </div>
        <button className="bg-primary py-3.5 font-medium text-on-primary sm:col-span-2">Request samples</button>
      </form>
    </div>
  );
}

function F({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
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
      <h1 className="font-display text-[36px]">We don't trade that product.</h1>
      <SLink to="products" className="mt-4 inline-block underline">
        See our products
      </SLink>
    </div>
  );
}
