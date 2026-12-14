import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx } from "@/lib/format";
import { findMeta } from "../meta";
import { Drawing } from "./Drawing";
import { FAMILIES, FAQ, INSTRUMENTS, MACHINES } from "./data";

const META = findMeta("industrial")!;
const SLUG = "industrial";
const W = "mx-auto max-w-[1240px] px-5 sm:px-8";

export default function IndustrialSite({ path }: { path: string[] }) {
  const [page] = path;
  const pages: Record<string, string> = { capabilities: "Capabilities", quality: "Quality", rfq: "Request a quote" };
  return (
    <SiteFrame meta={META} page={page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-14 md:pb-0">
        {!page && <Home />}
        {page === "capabilities" && <Capabilities />}
        {page === "quality" && <Quality />}
        {page === "rfq" && <Rfq />}
        {page && !pages[page] && <Missing />}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const Mono = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cx("font-mono text-[11px] uppercase tracking-[0.08em]", className)}>{children}</span>
);

/** Section header styled like a drawing's title block. */
function Sheet({ no, title, note, children }: { no: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section className={cx(W, "py-16")}>
      <div className="grid border border-ink sm:grid-cols-[90px_1fr_auto]">
        <div className="border-b border-ink px-4 py-3 sm:border-r sm:border-b-0">
          <Mono className="text-muted">Sheet</Mono>
          <p className="font-mono text-[20px]">{no}</p>
        </div>
        <h2 className="px-4 py-3 text-[26px] font-semibold tracking-tight sm:self-center">{title}</h2>
        {note && <Mono className="border-t border-ink px-4 py-3 text-muted sm:self-stretch sm:border-t-0 sm:border-l sm:py-5">{note}</Mono>}
      </div>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Header() {
  const { name } = useSite();
  const [open, setOpen] = useState(false);
  const nav = [
    ["capabilities", "Capabilities"],
    ["quality", "Quality"],
    ["rfq", "Request a quote"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-bg">
      <div className={cx(W, "flex h-16 items-center justify-between gap-6")}>
        <SLink to="" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center bg-ink font-mono text-[13px] text-bg">VP</span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold">{name}</span>
            <Mono className="text-muted">Machined to drawing · Rajkot</Mono>
          </span>
        </SLink>
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map(([to, l]) => (
            <SLink
              key={to}
              to={to}
              className={cx("px-3 py-2 text-[14px]", to === "rfq" ? "bg-accent text-on-accent" : "hover:bg-surface")}
              activeProps={{ className: to === "rfq" ? "" : "underline underline-offset-[6px]" }}
            >
              {l}
            </SLink>
          ))}
        </nav>
        <button onClick={() => setOpen((o) => !o)} className="font-mono text-[12px] uppercase md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="border-t border-ink md:hidden">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} onClick={() => setOpen(false)} className="block border-b border-line px-5 py-4 text-[16px]">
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
    <footer className="border-t border-ink bg-primary text-on-primary">
      <div className={cx(W, "grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4")}>
        <div className="lg:col-span-2">
          <p className="text-[18px] font-semibold">{name}</p>
          <p className="mt-3 max-w-[46ch] text-[14px] text-on-primary/70">
            Precision turned and machined components made to customer drawings. ISO 9001:2015. GSTIN 24AAAAA0000A1Z5 (sample).
          </p>
        </div>
        <div className="text-[14px] leading-relaxed">
          <Mono className="text-on-primary/50">Works</Mono>
          <p className="mt-2">Plot 4412, Road M, Aji GIDC Phase IV</p>
          <p>Rajkot 360003, Gujarat</p>
        </div>
        <div className="text-[14px] leading-relaxed">
          <Mono className="text-on-primary/50">Sales and RFQ</Mono>
          <a href={c.tel} className="mt-2 block hover:underline">
            {c.phone}
          </a>
          <a href={`mailto:${c.email}`} className="block hover:underline">
            {c.email}
          </a>
        </div>
      </div>
      <div className={cx(W, "flex flex-wrap justify-between gap-3 border-t border-on-primary/20 py-5 text-[12px] text-on-primary/50")}>
        <Mono>Rev. C · 2026</Mono>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-ink bg-bg text-center text-[13px] font-medium md:hidden">
      <a href={c.tel} className="py-4">
        Call
      </a>
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="border-x border-ink py-4">
        WhatsApp
      </a>
      <SLink to="rfq" className="bg-accent py-4 text-on-accent">
        Send drawing
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  return (
    <>
      <section className="border-b border-ink" style={{ background: "linear-gradient(var(--c-line) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(90deg, var(--c-line) 1px, transparent 1px) 0 0 / 28px 28px" }}>
        <div className={cx(W, "grid gap-10 py-14 lg:grid-cols-12 lg:py-20")}>
          <div className="lg:col-span-6">
            <Mono className="text-accent">Contract machining · since 2004</Mono>
            <h1 className="balance mt-5 text-[40px] leading-[1.05] font-semibold tracking-tight sm:text-[54px]">
              Turned and machined parts, made to your drawing.
            </h1>
            <p className="pretty mt-6 max-w-[52ch] text-[17px] leading-relaxed text-muted">
              Shafts, flanges, bushes, valve bodies and hydraulic blocks for pump, valve and tractor OEMs. You send the drawing, we send samples with a
              dimensional report in 10 to 15 working days.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SLink to="rfq" className="bg-accent px-6 py-3.5 text-[15px] font-medium text-on-accent">
                Send a drawing for quote
              </SLink>
              <SLink to="capabilities" className="border border-ink bg-bg px-6 py-3.5 text-[15px] font-medium">
                Machines and tolerances
              </SLink>
            </div>
          </div>
          <div className="border border-ink bg-bg lg:col-span-6">
            <Drawing kind="shaft" className="w-full p-4 text-ink" sheet="DRG 2210-14 · Rev B" />
            <div className="grid grid-cols-3 border-t border-ink text-[12px]">
              {[
                ["Part", "Pump shaft"],
                ["Material", "EN19, H&T"],
                ["Scale", "1 : 1"],
              ].map(([k, v], i) => (
                <div key={k} className={cx("px-3 py-2", i < 2 && "border-r border-ink")}>
                  <Mono className="text-muted">{k}</Mono>
                  <p className="font-mono text-[13px]">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-ink">
        <dl className={cx(W, "grid grid-cols-2 lg:grid-cols-4")}>
          {[
            ["Tightest tolerance", "±0.005 mm, ground"],
            ["Turning range", "Ø4 to Ø300 mm"],
            ["Batch sizes", "20 to 50,000"],
            ["First samples", "10 to 15 working days"],
          ].map(([k, v], i) => (
            <div key={k} className={cx("py-6 pr-4", i > 0 && "lg:border-l lg:border-ink lg:pl-6", i % 2 === 1 && "border-l border-ink pl-4 lg:pl-6")}>
              <dt>
                <Mono className="text-muted">{k}</Mono>
              </dt>
              <dd className="mt-1 text-[20px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Sheet no="01" title="Part families we make" note="All to customer drawing">
        <div className="grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
          {FAMILIES.map((f) => (
            <article key={f.id} className="bg-bg" data-reveal>
              <Drawing kind={f.kind} className="w-full border-b border-line p-3 text-ink" />
              <div className="p-5">
                <h3 className="text-[18px] font-semibold">{f.name}</h3>
                <p className="mt-1 text-[14px] text-muted">For {f.for.toLowerCase()}</p>
                <dl className="mt-4 space-y-1.5 text-[13.5px]">
                  <div className="flex justify-between gap-3 border-b border-line pb-1.5">
                    <dt className="text-muted">Material</dt>
                    <dd className="text-right">{f.material}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-line pb-1.5">
                    <dt className="text-muted">Size</dt>
                    <dd className="text-right">{f.size}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Tolerance</dt>
                    <dd className="text-right font-mono text-[12.5px]">{f.tolerance}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </Sheet>

      <Sheet no="02" title="From drawing to dispatch" note="Typical first order">
        <ol className="grid border border-ink sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Day 0", "Drawing received", "We reply with questions on tolerances or material within one working day."],
            ["Day 2", "Quote", "Price per piece, tooling cost if any, and the lead time for samples."],
            ["Day 3 to 15", "Samples", "Five to ten samples with a full dimensional report from the CMM."],
            ["Approval", "PPAP or FAI", "For auto customers we submit PPAP level 3 before bulk."],
            ["Weekly", "Schedule supply", "Bulk to your monthly schedule, packed in returnable bins."],
          ].map(([d, t, b], i) => (
            <li key={t} className={cx("p-5", i > 0 && "border-t border-ink sm:border-t-0 lg:border-l", i % 2 === 1 && "sm:border-l")}>
              <Mono className="text-accent">{d}</Mono>
              <h3 className="mt-2 text-[17px] font-semibold">{t}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{b}</p>
            </li>
          ))}
        </ol>
      </Sheet>

      <section className="border-y border-ink bg-surface">
        <div className={cx(W, "grid gap-8 py-14 lg:grid-cols-3")}>
          {[
            ["shopfloor", "Turning bay, 8 CNC lathes"],
            ["cmm", "Inspection room with CMM"],
            ["dispatch", "Packed lots ready for dispatch"],
          ].map(([n, c]) => (
            <figure key={n}>
              <div className="aspect-[4/3] border border-ink">
                <Photo slug={SLUG} name={n} alt={c} caption={c} plate="grid" />
              </div>
              <figcaption className="mt-2 text-[13px] text-muted">{c}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Sheet no="03" title="Questions purchase teams ask">
        <div className="border-t border-ink">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex cursor-pointer items-start justify-between gap-4 py-4 text-[17px] font-medium">
                {f.q}
                <span className="font-mono text-accent group-open:hidden">+</span>
                <span className="hidden font-mono text-accent group-open:inline">−</span>
              </summary>
              <p className="max-w-[70ch] pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Sheet>

      <section className="bg-accent text-on-accent">
        <div className={cx(W, "flex flex-wrap items-center justify-between gap-6 py-12")}>
          <div>
            <h2 className="text-[30px] font-semibold tracking-tight">Have a drawing on your desk?</h2>
            <p className="mt-2 text-[16px] opacity-85">Send it with the quantity. You get a priced reply within two working days.</p>
          </div>
          <SLink to="rfq" className="bg-ink px-6 py-3.5 text-[15px] font-medium text-bg">
            Request a quote
          </SLink>
        </div>
      </section>
    </>
  );
}

/* --------------------------- capabilities --------------------------- */

function Capabilities() {
  return (
    <>
      <section className={cx(W, "pt-14")}>
        <Mono className="text-accent">Capabilities</Mono>
        <h1 className="mt-3 text-[42px] font-semibold tracking-tight">What we can hold, and on which machine.</h1>
      </section>
      <Sheet no="04" title="Machine list" note="As on 1 Dec 2026">
        <div className="overflow-x-auto border border-ink">
          <table className="w-full min-w-[680px] text-[14.5px]">
            <thead className="bg-surface text-left">
              <tr>
                {["Process", "Make / model", "Qty", "Range"].map((h) => (
                  <th key={h} className="border-b border-ink px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.08em]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MACHINES.map(([p, m, q, r]) => (
                <tr key={p} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium">{p}</td>
                  <td className="px-4 py-3">{m}</td>
                  <td className="px-4 py-3 font-mono">{q}</td>
                  <td className="px-4 py-3 text-muted">{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sheet>
      <Sheet no="05" title="Tolerance matrix" note="Achievable in production, not one-offs">
        <div className="overflow-x-auto border border-ink">
          <table className="w-full min-w-[620px] text-[14.5px]">
            <thead className="bg-surface text-left">
              <tr>
                {["Feature", "Turned", "Ground", "Milled"].map((h) => (
                  <th key={h} className="border-b border-ink px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.08em]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono text-[13.5px]">
              {[
                ["Diameter", "±0.01", "±0.005", "—"],
                ["Length", "±0.02", "±0.01", "±0.02"],
                ["Bore position", "—", "—", "±0.015"],
                ["Roundness", "0.008", "0.003", "—"],
                ["Surface finish Ra", "0.8 µm", "0.2 µm", "1.6 µm"],
              ].map((r) => (
                <tr key={r[0]} className="border-b border-line last:border-0">
                  {r.map((c, i) => (
                    <td key={i} className={cx("px-4 py-3", i === 0 && "font-sans text-[14.5px] font-medium")}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sheet>
      <Sheet no="06" title="Processes by part family">
        <div className="grid gap-px border border-ink bg-ink md:grid-cols-2">
          {FAMILIES.map((f) => (
            <div key={f.id} className="grid grid-cols-[110px_1fr] gap-4 bg-bg p-4">
              <Drawing kind={f.kind} className="w-full text-ink" />
              <div>
                <h3 className="font-semibold">{f.name}</h3>
                <p className="mt-1 text-[13.5px] text-muted">Batch {f.batch}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {f.ops.map((o) => (
                    <li key={o} className="border border-line px-2 py-0.5 text-[12.5px]">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Sheet>
    </>
  );
}

/* ------------------------------ quality ------------------------------ */

function Quality() {
  return (
    <>
      <section className={cx(W, "pt-14")}>
        <Mono className="text-accent">Quality</Mono>
        <h1 className="mt-3 max-w-[22ch] text-[42px] font-semibold tracking-tight">Every lot leaves with its inspection report.</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] text-muted">
          First piece, in-process and final inspection are recorded against the drawing number and lot. Reports are emailed with the invoice.
        </p>
      </section>
      <Sheet no="07" title="Inspection room">
        <dl className="grid border border-ink sm:grid-cols-2">
          {INSTRUMENTS.map(([k, v], i) => (
            <div key={k} className={cx("p-5", i > 0 && "border-t border-ink", i === 1 && "sm:border-t-0", i % 2 === 1 && "sm:border-l")}>
              <dt>
                <Mono className="text-muted">{k}</Mono>
              </dt>
              <dd className="mt-1 text-[16px]">{v}</dd>
            </div>
          ))}
        </dl>
      </Sheet>
      <Sheet no="08" title="Checks on every order">
        <ol className="border-t border-ink">
          {[
            ["Incoming material", "Bar and castings checked against the supplier's test certificate; spectro test for SS grades."],
            ["First piece", "First part off each setup measured in full before the batch runs."],
            ["In process", "Operators check critical dimensions every 25 pieces and log them on the route card."],
            ["Final", "Sampling to AQL 1.0, or 100% on safety-critical features."],
            ["Dispatch", "Lot number etched or tagged; report, MTC and invoice travel together."],
          ].map(([t, b], i) => (
            <li key={t} className="grid gap-2 border-b border-line py-5 sm:grid-cols-[60px_220px_1fr]">
              <span className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-semibold">{t}</h3>
              <p className="text-[15px] text-muted">{b}</p>
            </li>
          ))}
        </ol>
      </Sheet>
    </>
  );
}

/* ------------------------------ RFQ ------------------------------ */

function Rfq() {
  const fam = useQueryParam("part");
  const form = useEnquiry("Request for quote", {
    extra: (v) =>
      [v.drawing && `Drawing no: ${v.drawing}`, v.material && `Material: ${v.material}`, v.qty && `Annual qty: ${v.qty}`, v.batch && `Batch: ${v.batch}`, v.family && `Part type: ${v.family}`]
        .filter(Boolean)
        .join("\n"),
  });
  const setField = form.set;
  useEffect(() => {
    const f = FAMILIES.find((x) => x.id === fam);
    if (f) setField("family", f.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fam]);
  const e = form.errors;
  const inp = "w-full border border-ink bg-bg px-3 py-2.5 text-[15px] outline-none focus:border-accent aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <section className={cx(W, "py-24")}>
        <div className="max-w-[640px] border border-ink p-8">
          <Mono className="text-accent">RFQ received</Mono>
          <h1 className="mt-3 text-[32px] font-semibold">Thank you. A priced reply follows within two working days.</h1>
          <p className="mt-4 text-[15px] text-muted">Please send the drawing PDF and STEP file on WhatsApp or email so our engineer can start.</p>
          <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block bg-accent px-6 py-3 font-medium text-on-accent">
            Send drawing on WhatsApp
          </a>
        </div>
      </section>
    );
  return (
    <section className={cx(W, "grid gap-12 py-14 lg:grid-cols-12")}>
      <div className="lg:col-span-4">
        <Mono className="text-accent">Request a quote</Mono>
        <h1 className="mt-3 text-[38px] leading-tight font-semibold tracking-tight">Tell us about the part.</h1>
        <p className="mt-4 text-[15.5px] text-muted">The more of this you fill, the faster and tighter the quote. You can send the drawing itself on WhatsApp after this.</p>
        <ul className="mt-8 space-y-2 border-t border-ink pt-4 text-[14.5px]">
          <li>Drawing with tolerances and revision</li>
          <li>Material grade and any heat treatment</li>
          <li>Annual quantity and batch size</li>
          <li>Finish: plating, blackening, painting</li>
        </ul>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="grid gap-5 border border-ink p-6 sm:grid-cols-2 lg:col-span-8">
        <F label="Your name" error={e.name}>
          <input {...form.field("name")} autoComplete="name" className={inp} />
        </F>
        <F label="Company">
          <input {...form.field("company")} autoComplete="organization" className={inp} />
        </F>
        <F label="Mobile" error={e.phone}>
          <input {...form.field("phone")} inputMode="tel" autoComplete="tel" className={inp} />
        </F>
        <F label="Email" error={e.email}>
          <input {...form.field("email")} type="email" autoComplete="email" className={inp} />
        </F>
        <F label="Part type">
          <select {...form.field("family")} className={inp}>
            <option value="">Choose</option>
            {FAMILIES.map((f) => (
              <option key={f.id}>{f.name}</option>
            ))}
            <option>Other</option>
          </select>
        </F>
        <F label="Drawing no. and revision">
          <input {...form.field("drawing")} placeholder="e.g. 2210-14 Rev B" className={inp} />
        </F>
        <F label="Material">
          <input {...form.field("material")} placeholder="e.g. EN8, SS 304" className={inp} />
        </F>
        <div className="grid grid-cols-2 gap-3">
          <F label="Annual qty">
            <input {...form.field("qty")} inputMode="numeric" className={inp} />
          </F>
          <F label="Batch">
            <input {...form.field("batch")} inputMode="numeric" className={inp} />
          </F>
        </div>
        <div className="sm:col-span-2">
          <F label="Notes">
            <textarea {...form.field("message")} rows={3} placeholder="Critical dimensions, finish, target price" className={inp} />
          </F>
        </div>
        <button className="bg-accent py-3.5 text-[15px] font-medium text-on-accent sm:col-span-2">Send RFQ</button>
      </form>
    </section>
  );
}

function F({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <Mono className="mb-1.5 block text-muted">{label}</Mono>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}

function Missing() {
  return (
    <section className={cx(W, "py-24")}>
      <Mono className="text-accent">Error · page not found</Mono>
      <h1 className="mt-3 text-[34px] font-semibold">This sheet is not in the set.</h1>
      <SLink to="" className="mt-6 inline-block border border-ink px-5 py-3">
        Back to home
      </SLink>
    </section>
  );
}
