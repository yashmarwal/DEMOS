import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx, inr, num } from "@/lib/format";
import { findMeta } from "../meta";
import { Dieline } from "./Dieline";
import { BOARDS, FAQ, PRINT, STYLES } from "./data";

const META = findMeta("packaging")!;
const SLUG = "packaging";
const W = "mx-auto max-w-[1240px] px-5 sm:px-8";
const kraft: CSSProperties = {
  backgroundColor: "var(--c-surface)",
  backgroundImage: "repeating-linear-gradient(90deg, rgba(30,25,18,0.035) 0 2px, transparent 2px 7px)",
};

export default function PackagingSite({ path }: { path: string[] }) {
  const [page] = path;
  const pages: Record<string, string> = { boxes: "Box styles", calculator: "Box calculator", quote: "Get a quote" };
  return (
    <SiteFrame meta={META} page={page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "boxes" && <Boxes />}
        {page === "calculator" && <Calculator />}
        {page === "quote" && <Quote />}
        {page && !pages[page] && (
          <div className={cx(W, "py-24")}>
            <H1>Page not found</H1>
            <SLink to="" className="mt-4 inline-block underline">
              Home
            </SLink>
          </div>
        )}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const H1 = ({ children }: { children: ReactNode }) => <h1 className="font-display text-[46px] leading-[0.95] font-bold tracking-tight uppercase sm:text-[64px]">{children}</h1>;
const H2 = ({ children }: { children: ReactNode }) => <h2 className="font-display text-[34px] leading-none font-bold uppercase">{children}</h2>;
const Stamp = ({ children }: { children: ReactNode }) => (
  <span className="inline-block -rotate-2 border-2 border-accent px-2 py-0.5 font-display text-[14px] font-bold tracking-wider text-accent uppercase">{children}</span>
);

function Header() {
  const { name } = useSite();
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-bg">
      <div className={cx(W, "flex h-16 items-center justify-between gap-4")}>
        <SLink to="" className="font-display text-[26px] leading-none font-bold tracking-tight uppercase">
          {name}
        </SLink>
        <nav className="flex items-center gap-1 font-display text-[17px] font-semibold uppercase">
          <SLink to="boxes" className="hidden px-3 py-2 hover:text-accent sm:block">
            Box styles
          </SLink>
          <SLink to="calculator" className="hidden px-3 py-2 hover:text-accent sm:block">
            Calculator
          </SLink>
          <SLink to="quote" className="bg-accent px-4 py-2 text-on-accent">
            Get a quote
          </SLink>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="border-t-2 border-ink" style={kraft}>
      <div className={cx(W, "grid gap-8 py-12 md:grid-cols-3")}>
        <div>
          <p className="font-display text-[28px] font-bold uppercase">{name}</p>
          <p className="mt-2 text-[14px] text-muted">Corrugated boxes, mailers and inserts. GSTIN 09AAAAA0000A1Z5 (sample).</p>
        </div>
        <div className="text-[14px]">
          <p className="font-semibold">Factory</p>
          <p className="text-muted">C-63, Phase II, Noida 201305</p>
          <p className="text-muted">Mon to Sat, 9 AM to 6 PM</p>
        </div>
        <div className="text-[14px]">
          <p className="font-semibold">Sales</p>
          <a href={c.tel} className="block">
            {c.phone}
          </a>
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
          </a>
        </div>
      </div>
      <div className={cx(W, "border-t border-line py-4 text-[12px]")}>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t-2 border-ink bg-bg text-center font-display text-[16px] font-semibold uppercase md:hidden">
      <a href={c.tel} className="py-3.5">
        Call
      </a>
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="border-x-2 border-ink py-3.5">
        WhatsApp
      </a>
      <SLink to="quote" className="bg-accent py-3.5 text-on-accent">
        Quote
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  return (
    <>
      <section className="border-b-2 border-ink" style={kraft}>
        <div className={cx(W, "grid gap-10 py-14 lg:grid-cols-12 lg:py-20")}>
          <div className="lg:col-span-6">
            <Stamp>Plain in 5 days · printed in 12</Stamp>
            <div className="mt-6">
              <H1>Corrugated boxes made to your size, not the nearest stock size.</H1>
            </div>
            <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-muted">
              3, 5 and 7 ply cartons, e-commerce mailers and partitions for brands and factories in Delhi NCR. Every lot tested for bursting strength before it leaves.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SLink to="calculator" className="bg-ink px-6 py-3.5 font-display text-[18px] font-semibold text-bg uppercase">
                Size my box
              </SLink>
              <SLink to="quote" className="border-2 border-ink px-6 py-3 font-display text-[18px] font-semibold uppercase">
                Get a quote
              </SLink>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            <div className="border-2 border-ink bg-bg p-4">
              <Dieline style="rsc" className="w-full text-ink" />
              <div className="mt-2 flex flex-wrap justify-between gap-2 border-t border-line pt-3 text-[13px]">
                <span>
                  <b>FEFCO 0201</b> · regular slotted carton
                </span>
                <span className="text-muted">— cut · - - crease</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={cx(W, "py-16")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <H2>Box styles we make</H2>
          <SLink to="boxes" className="font-display text-[17px] font-semibold uppercase underline underline-offset-4">
            All styles and board grades
          </SLink>
        </div>
        <div className="mt-8 grid gap-px border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
          {STYLES.map((s) => (
            <article key={s.id} className="bg-bg p-5" data-reveal>
              <Dieline style={s.id} className="h-[150px] w-full text-ink" />
              <p className="mt-3 text-[12px] font-semibold tracking-wider text-accent uppercase">{s.code}</p>
              <h3 className="font-display text-[24px] leading-tight font-bold uppercase">{s.name}</h3>
              <p className="mt-1 text-[14.5px] text-muted">{s.use}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y-2 border-ink bg-ink text-bg">
        <div className={cx(W, "grid gap-10 py-14 lg:grid-cols-3")}>
          <div>
            <H2>Which ply do you need?</H2>
            <p className="mt-4 text-[15px] text-bg/70">Pick by what goes inside and how it travels. Courier parcels get thrown; a truck load gets stacked.</p>
          </div>
          <div className="grid gap-px bg-bg/20 sm:grid-cols-3 lg:col-span-2">
            {BOARDS.map((b) => (
              <div key={b.ply} className="bg-ink p-5">
                <p className="font-display text-[48px] leading-none font-bold">{b.ply} ply</p>
                <p className="mt-2 text-[14px]">{b.load}</p>
                <p className="mt-3 text-[13px] text-bg/60">
                  BS {b.bs}
                  <br />
                  {b.flute} flute
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={cx(W, "grid gap-10 py-16 lg:grid-cols-2")}>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["corrugator", "5 ply corrugation line"],
            ["flexo", "2 colour flexo printer-slotter"],
          ].map(([n, c]) => (
            <div key={n} className="aspect-[3/4] border-2 border-ink">
              <Photo slug={SLUG} name={n} alt={c} caption={c} plate="hatch" />
            </div>
          ))}
        </div>
        <div>
          <H2>Questions buyers ask</H2>
          <div className="mt-6 border-t-2 border-ink">
            {FAQ.map((f) => (
              <details key={f.q} className="border-b border-line py-4">
                <summary className="cursor-pointer text-[16.5px] font-semibold">{f.q}</summary>
                <p className="mt-2 text-[15px] text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------ boxes ------------------------------ */

function Boxes() {
  return (
    <div className={cx(W, "py-12")}>
      <H1>Box styles and board grades</H1>
      <div className="mt-10 space-y-px border-2 border-ink bg-ink">
        {STYLES.map((s) => (
          <article key={s.id} className="grid gap-6 bg-bg p-5 md:grid-cols-[260px_1fr_auto] md:items-center">
            <Dieline style={s.id} className="w-full text-ink" />
            <div>
              <p className="text-[12px] font-semibold tracking-wider text-accent uppercase">{s.code}</p>
              <h2 className="font-display text-[28px] font-bold uppercase">{s.name}</h2>
              <p className="mt-1 text-[15px]">{s.detail}</p>
              <p className="mt-1 text-[14px] text-muted">For {s.use.toLowerCase()}. Minimum {s.moq}.</p>
            </div>
            <SLink to="quote" search={{ style: s.id }} className="justify-self-start border-2 border-ink px-5 py-2.5 font-display text-[17px] font-semibold uppercase hover:bg-ink hover:text-bg">
              Quote this
            </SLink>
          </article>
        ))}
      </div>
      <h2 className="mt-16 font-display text-[34px] font-bold uppercase">Board grades</h2>
      <div className="mt-6 overflow-x-auto border-2 border-ink">
        <table className="w-full min-w-[760px] text-[14.5px]">
          <thead className="bg-surface text-left">
            <tr>
              {["Ply", "Flute", "Paper GSM (outer to inner)", "Bursting factor", "Bursting strength", "Edge crush", "Typical load"].map((h) => (
                <th key={h} className="border-b-2 border-ink px-3 py-2.5 text-[12px] font-semibold uppercase">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tnum">
            {BOARDS.map((b) => (
              <tr key={b.ply} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-display text-[20px] font-bold">{b.ply}</td>
                <td className="px-3 py-3">{b.flute}</td>
                <td className="px-3 py-3">{b.gsm}</td>
                <td className="px-3 py-3">{b.bf}</td>
                <td className="px-3 py-3">{b.bs}</td>
                <td className="px-3 py-3">{b.ect}</td>
                <td className="px-3 py-3">{b.load}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------ calculator ------------------------------ */

const GRAMMAGE: Record<number, number> = { 3: 385, 5: 770, 7: 1180 };
const PAPER_RATE = 42; // ₹ per kg board, sample figure

function Calculator() {
  const [l, setL] = useState("300");
  const [w, setW] = useState("200");
  const [h, setH] = useState("150");
  const [ply, setPly] = useState<3 | 5 | 7>(5);
  const [qty, setQty] = useState("2000");
  const L = +l || 0;
  const Wd = +w || 0;
  const Hh = +h || 0;
  const allowance = ply === 3 ? 6 : ply === 5 ? 10 : 14;
  const sheetL = 2 * (L + Wd) + 35 + allowance * 4;
  const sheetW = Hh + Wd + allowance * 2;
  const area = (sheetL * sheetW) / 1e6;
  const weight = area * GRAMMAGE[ply];
  const per = (weight / 1000) * PAPER_RATE * 1.35;
  const q = +qty || 0;
  const inp = "w-full border-2 border-ink bg-bg px-3 py-2.5 text-[18px] tnum outline-none focus:border-accent";
  return (
    <div className={cx(W, "grid gap-12 py-12 lg:grid-cols-12")}>
      <div className="lg:col-span-5">
        <H1>Box calculator</H1>
        <p className="mt-4 text-muted">Inner dimensions of a regular slotted carton. We work out the board size and weight.</p>
        <div className="mt-8 grid grid-cols-3 gap-3">
          {[
            ["Length", l, setL],
            ["Width", w, setW],
            ["Height", h, setH],
          ].map(([lab, v, set]) => (
            <label key={lab as string}>
              <span className="mb-1 block text-[13px] font-semibold uppercase">{lab as string} mm</span>
              <input value={v as string} onChange={(e) => (set as (s: string) => void)(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" className={inp} />
            </label>
          ))}
        </div>
        <fieldset className="mt-5">
          <legend className="mb-1 text-[13px] font-semibold uppercase">Ply</legend>
          <div className="flex gap-2">
            {([3, 5, 7] as const).map((p) => (
              <button key={p} onClick={() => setPly(p)} aria-pressed={ply === p} className={cx("border-2 px-5 py-2 font-display text-[20px] font-bold", ply === p ? "border-ink bg-ink text-bg" : "border-ink")}>
                {p} ply
              </button>
            ))}
          </div>
        </fieldset>
        <label className="mt-5 block">
          <span className="mb-1 block text-[13px] font-semibold uppercase">Quantity</span>
          <input value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" className={inp} />
        </label>
      </div>
      <div className="lg:col-span-7">
        <div className="border-2 border-ink">
          <div className="p-5" style={kraft}>
            <Dieline style="rsc" className="w-full text-ink" />
          </div>
          <dl className="grid grid-cols-2 border-t-2 border-ink sm:grid-cols-4">
            {[
              ["Board sheet", `${num(sheetL)} × ${num(sheetW)} mm`],
              ["Board area", `${area.toFixed(3)} m²`],
              ["Box weight", `${Math.round(weight)} g`],
              ["Order weight", `${num(Math.round((weight * q) / 1000))} kg`],
            ].map(([k, v], i) => (
              <div key={k} className={cx("p-4", i > 0 && "border-l border-line", i === 2 && "max-sm:border-l-0 max-sm:border-t")}>
                <dt className="text-[12px] font-semibold text-muted uppercase">{k}</dt>
                <dd className="tnum mt-1 font-display text-[22px] font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink bg-ink p-5 text-bg">
            <div>
              <p className="text-[12px] tracking-wide text-bg/60 uppercase">Indicative, plain box</p>
              <p className="tnum font-display text-[34px] font-bold">
                {inr(Math.round(per * 100) / 100)} <span className="text-[18px] font-semibold">per box</span>
              </p>
              <p className="text-[13px] text-bg/60">At a sample paper rate of ₹{PAPER_RATE}/kg. Final price on quote.</p>
            </div>
            <SLink to="quote" search={{ size: `${L}x${Wd}x${Hh}`, ply: String(ply), qty: String(q) }} className="bg-accent px-5 py-3 font-display text-[18px] font-semibold text-on-accent uppercase">
              Get exact quote
            </SLink>
          </div>
        </div>
        {L > 0 && Hh > 0 && L * Wd * Hh > 0 && ply === 3 && L + Wd + Hh > 1100 && (
          <p className="mt-3 border-l-4 border-accent pl-3 text-[14px]">For a box this large, 5 ply is the safer choice.</p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ quote ------------------------------ */

function Quote() {
  const style = useQueryParam("style");
  const size = useQueryParam("size");
  const plyQ = useQueryParam("ply");
  const qtyQ = useQueryParam("qty");
  const form = useEnquiry("Box quote request", {
    extra: (v) =>
      [
        v.style && `Style: ${v.style}`,
        v.size && `Inner size (mm): ${v.size}`,
        v.ply && `Ply: ${v.ply}`,
        v.qty && `Quantity: ${v.qty}`,
        v.print && `Print: ${v.print}`,
        v.pin && `Delivery pin: ${v.pin}`,
      ]
        .filter(Boolean)
        .join("\n"),
  });
  const set = form.set;
  useEffect(() => {
    const st = STYLES.find((s) => s.id === style);
    if (st) set("style", st.name);
    if (size) set("size", size.replace(/x/g, " × "));
    if (plyQ) set("ply", `${plyQ} ply`);
    if (qtyQ) set("qty", qtyQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style, size, plyQ, qtyQ]);
  const inp = "w-full border-2 border-ink bg-bg px-3 py-2.5 outline-none focus:border-accent aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <div className={cx(W, "py-20")}>
        <Stamp>Received</Stamp>
        <div className="mt-4">
          <H1>Quote coming within 24 hours.</H1>
        </div>
        <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block bg-wa px-6 py-3 font-semibold text-white">
          Send artwork on WhatsApp
        </a>
      </div>
    );
  return (
    <div className={cx(W, "grid gap-12 py-12 lg:grid-cols-12")}>
      <div className="lg:col-span-4">
        <H1>Get a quote</H1>
        <p className="mt-4 text-muted">Reply within 24 hours with price per box, plate and die cost, and delivery date.</p>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="grid gap-4 border-2 border-ink p-6 sm:grid-cols-2 lg:col-span-8" style={kraft}>
        <Q label="Name" error={form.errors.name}>
          <input {...form.field("name")} className={inp} />
        </Q>
        <Q label="Mobile" error={form.errors.phone}>
          <input {...form.field("phone")} inputMode="tel" className={inp} />
        </Q>
        <Q label="Company">
          <input {...form.field("company")} className={inp} />
        </Q>
        <Q label="Email" error={form.errors.email}>
          <input {...form.field("email")} type="email" className={inp} />
        </Q>
        <Q label="Box style">
          <select {...form.field("style")} className={inp}>
            <option value="">Choose</option>
            {STYLES.map((s) => (
              <option key={s.id}>{s.name}</option>
            ))}
          </select>
        </Q>
        <Q label="Inner size L × W × H (mm)">
          <input {...form.field("size")} placeholder="300 × 200 × 150" className={inp} />
        </Q>
        <Q label="Ply">
          <select {...form.field("ply")} className={inp}>
            <option value="">Not sure</option>
            <option>3 ply</option>
            <option>5 ply</option>
            <option>7 ply</option>
          </select>
        </Q>
        <Q label="Quantity">
          <input {...form.field("qty")} inputMode="numeric" className={inp} />
        </Q>
        <Q label="Printing">
          <select {...form.field("print")} className={inp}>
            {PRINT.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Q>
        <Q label="Delivery pin code">
          <input {...form.field("pin")} inputMode="numeric" maxLength={6} className={inp} />
        </Q>
        <div className="sm:col-span-2">
          <Q label="What goes in the box">
            <textarea {...form.field("message")} rows={2} placeholder="e.g. 12 glass jars, 9 kg, sent by courier" className={inp} />
          </Q>
        </div>
        <button className="bg-accent py-3.5 font-display text-[20px] font-semibold text-on-accent uppercase sm:col-span-2">Send for quote</button>
      </form>
    </div>
  );
}

function Q({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12.5px] font-semibold uppercase">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}
