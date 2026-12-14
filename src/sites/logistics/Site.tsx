import "@fontsource-variable/big-shoulders-display";
import "@fontsource-variable/archivo-narrow";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx } from "@/lib/format";
import { findMeta } from "../meta";
import { FAQ, FLEET, LANES, SHIPMENTS } from "./data";
import type { Shipment } from "./data";

const META = findMeta("logistics")!;
const SLUG = "logistics";
const W = "mx-auto max-w-[1240px] px-5 sm:px-8";

export default function LogisticsSite({ path }: { path: string[] }) {
  const [page] = path;
  const pages: Record<string, string> = { track: "Track consignment", lanes: "Routes", fleet: "Fleet", rate: "Get a rate" };
  return (
    <SiteFrame meta={META} page={page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "track" && <Track />}
        {page === "lanes" && <Lanes />}
        {page === "fleet" && <Fleet />}
        {page === "rate" && <Rate />}
        {page && !pages[page] && (
          <div className={cx(W, "py-24")}>
            <Big>Wrong turn.</Big>
            <SLink to="" className="mt-6 inline-block text-accent underline">
              Back to home
            </SLink>
          </div>
        )}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const Big = ({ children, className }: { children: ReactNode; className?: string }) => (
  <h1 className={cx("font-display text-[52px] leading-[0.92] font-extrabold tracking-tight uppercase sm:text-[80px]", className)}>{children}</h1>
);
const Label = ({ children }: { children: ReactNode }) => <p className="text-[12px] font-semibold tracking-[0.16em] text-accent uppercase">{children}</p>;

/** Lane markings used as a divider. */
const Road = () => <div aria-hidden className="h-[6px] w-full" style={{ background: "repeating-linear-gradient(90deg, var(--c-accent) 0 38px, transparent 38px 64px)" }} />;

function Header() {
  const { name } = useSite();
  const [open, setOpen] = useState(false);
  const nav = [
    ["track", "Track"],
    ["lanes", "Routes"],
    ["fleet", "Fleet"],
    ["rate", "Get a rate"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95">
      <div className={cx(W, "flex h-16 items-center justify-between")}>
        <SLink to="" className="font-display text-[26px] leading-none font-extrabold tracking-tight uppercase">
          {name.split(" ")[0]} <span className="text-accent">{name.split(" ").slice(1).join(" ")}</span>
        </SLink>
        <nav className="hidden items-center gap-1 text-[15px] md:flex">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} className={cx("px-3 py-2", to === "rate" ? "bg-accent font-semibold text-on-accent" : "text-ink/80 hover:text-ink")}>
              {l}
            </SLink>
          ))}
        </nav>
        <button onClick={() => setOpen((o) => !o)} className="text-[14px] uppercase md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="border-t border-line md:hidden">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} onClick={() => setOpen(false)} className="block border-b border-line px-5 py-4 font-display text-[26px] font-bold uppercase">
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
    <footer className="border-t border-line bg-surface">
      <Road />
      <div className={cx(W, "grid gap-8 py-12 text-[14.5px] md:grid-cols-3")}>
        <div>
          <p className="font-display text-[28px] font-extrabold uppercase">{name}</p>
          <p className="mt-2 text-muted">Fleet owner and transport contractor. GSTIN 07AAAAA0000A1Z5 (sample).</p>
        </div>
        <div className="text-muted">
          <p className="text-ink">Main hub</p>
          <p>Block D, Plot 118, Sanjay Gandhi Transport Nagar</p>
          <p>Delhi 110042</p>
        </div>
        <div>
          <p>Booking desk, 8 AM to 10 PM</p>
          <a href={c.tel} className="block text-accent">
            {c.phone}
          </a>
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
          </a>
        </div>
      </div>
      <div className={cx(W, "border-t border-line py-4 text-[12px] text-muted")}>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-bg text-center text-[14px] font-semibold uppercase md:hidden">
      <a href={c.tel} className="py-4">
        Call
      </a>
      <SLink to="track" className="border-x border-line py-4">
        Track
      </SLink>
      <SLink to="rate" className="bg-accent py-4 text-on-accent">
        Rate
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  return (
    <>
      <section className={cx(W, "pt-14 pb-12 lg:pt-20")}>
        <Label>Delhi NCR · 140+ towns · own fleet of 62 trucks</Label>
        <Big className="mt-5 max-w-[14ch]">Your load leaves tonight.</Big>
        <p className="mt-6 max-w-[52ch] text-[18px] text-muted">
          Full and part truckload road freight from Delhi to every major city. Book by 5 PM, picked up the same evening, tracked by LR number until it's delivered.
        </p>
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <TrackBox />
          <div className="flex flex-col justify-between border border-line p-6">
            <div>
              <p className="font-display text-[30px] font-bold uppercase">Need a truck?</p>
              <p className="mt-2 text-muted">Tell us the route and load. Rate in 30 minutes during desk hours.</p>
            </div>
            <SLink to="rate" className="mt-6 self-start bg-accent px-6 py-3.5 font-semibold text-on-accent uppercase">
              Get a rate
            </SLink>
          </div>
        </div>
      </section>
      <Road />
      <section className={cx(W, "py-16")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[40px] font-extrabold uppercase">Busiest routes from Delhi</h2>
          <SLink to="lanes" className="text-accent underline underline-offset-4">
            All {LANES.length} routes
          </SLink>
        </div>
        <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {LANES.slice(0, 8).map((l) => (
            <div key={l.to} className="bg-bg p-5">
              <p className="text-[12px] text-muted uppercase">Delhi →</p>
              <p className="font-display text-[30px] leading-none font-bold uppercase">{l.to}</p>
              <p className="mt-3 text-[14px]">
                <span className="text-accent">{l.days} days</span> · {l.km} km
              </p>
              <p className="text-[13px] text-muted">{l.via}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="border-y border-line bg-surface">
        <div className={cx(W, "grid gap-10 py-16 lg:grid-cols-2")}>
          <div>
            <h2 className="font-display text-[40px] font-extrabold uppercase">FTL or PTL?</h2>
            <div className="mt-6 grid gap-px bg-line sm:grid-cols-2">
              {[
                ["Full truckload", "The whole truck is yours. Door to door, no transhipment. From 4 tonnes or when the cargo is fragile."],
                ["Part truckload", "Share a truck through our hubs. Charged by weight, minimum 100 kg. Good for 200 kg to 3 tonnes."],
              ].map(([t, b]) => (
                <div key={t} className="bg-surface p-5">
                  <p className="font-display text-[24px] font-bold text-accent uppercase">{t}</p>
                  <p className="mt-2 text-[15px] text-muted">{b}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-line">
              {FAQ.map((f) => (
                <details key={f.q} className="border-b border-line py-3.5">
                  <summary className="cursor-pointer text-[16px] font-semibold">{f.q}</summary>
                  <p className="mt-2 text-[15px] text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="grid grid-rows-2 gap-4">
            <Photo slug={SLUG} name="hub" alt="Loading bay at night" caption="Loading bay, Transport Nagar hub" plate="hatch" dark />
            <Photo slug={SLUG} name="fleet" alt="Trucks parked in a row" caption="Own fleet, 32 ft multi-axle" plate="hatch" dark />
          </div>
        </div>
      </section>
    </>
  );
}

function TrackBox({ initial = "" }: { initial?: string }) {
  const [lr, setLr] = useState(initial);
  const [shown, setShown] = useState<Shipment | null | "none">(null);
  useEffect(() => {
    if (initial) setShown(SHIPMENTS.find((s) => s.lr === initial.trim().toUpperCase()) ?? "none");
  }, [initial]);
  return (
    <div className="border border-accent p-6">
      <p className="font-display text-[30px] font-bold uppercase">Track your consignment</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShown(SHIPMENTS.find((s) => s.lr === lr.trim().toUpperCase()) ?? "none");
        }}
        className="mt-4 flex"
      >
        <input
          value={lr}
          onChange={(e) => setLr(e.target.value)}
          placeholder="LR number, e.g. HCM2611482"
          aria-label="LR number"
          className="min-w-0 flex-1 border border-line bg-surface px-4 py-3 font-mono text-[15px] uppercase outline-none placeholder:normal-case focus:border-accent"
        />
        <button className="bg-accent px-5 font-semibold text-on-accent uppercase">Track</button>
      </form>
      <p className="mt-2 text-[13px] text-muted">
        Try{" "}
        {SHIPMENTS.map((s, i) => (
          <span key={s.lr}>
            {i > 0 && " or "}
            <button type="button" onClick={() => (setLr(s.lr), setShown(s))} className="font-mono text-ink underline">
              {s.lr}
            </button>
          </span>
        ))}
      </p>
      {shown === "none" && <p className="mt-4 text-[15px]">No consignment with that LR number. Check the number on your copy of the LR, or call the desk.</p>}
      {shown && shown !== "none" && <Timeline s={shown} />}
    </div>
  );
}

function Timeline({ s }: { s: Shipment }) {
  const delivered = s.events.every((e) => e.done);
  return (
    <div className="fade-up mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
        <p className="font-mono text-[14px]">{s.lr}</p>
        <p className={cx("font-display text-[22px] font-bold uppercase", delivered ? "text-[#5BD08B]" : "text-accent")}>{delivered ? "Delivered" : `ETA ${s.eta}`}</p>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-[13.5px]">
        <div>
          <dt className="text-muted">From</dt>
          <dd>{s.from}</dd>
        </div>
        <div>
          <dt className="text-muted">To</dt>
          <dd>{s.to}</dd>
        </div>
        <div>
          <dt className="text-muted">Packages</dt>
          <dd>{s.pkgs}</dd>
        </div>
        <div>
          <dt className="text-muted">Vehicle</dt>
          <dd>{s.vehicle}</dd>
        </div>
      </dl>
      <ol className="mt-5">
        {s.events.map((e, i) => (
          <li key={i} className="relative grid grid-cols-[22px_1fr] gap-3 pb-4 last:pb-0">
            <span className={cx("mt-1 h-3 w-3 rounded-full border-2", e.done ? "border-accent bg-accent" : "border-muted bg-bg")} />
            {i < s.events.length - 1 && <span className={cx("absolute top-4 bottom-0 left-[5px] w-[2px]", e.done && s.events[i + 1].done ? "bg-accent" : "bg-line")} />}
            <div>
              <p className={cx("text-[15px]", !e.done && "text-muted")}>{e.note}</p>
              <p className="text-[13px] text-muted">
                {e.place} · {e.at}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------ pages ------------------------------ */

function Track() {
  const lr = useQueryParam("lr");
  return (
    <div className={cx(W, "max-w-[760px] py-14")}>
      <Big className="mb-8">Track</Big>
      <TrackBox initial={lr} />
      <p className="mt-6 text-[14px] text-muted">The LR number is printed on the top right of your consignment note. Updates come from the driver's app at every halt.</p>
    </div>
  );
}

function Lanes() {
  const [q, setQ] = useState("");
  const [svc, setSvc] = useState<"" | "ftl" | "ptl">("");
  const list = useMemo(() => LANES.filter((l) => (!q || `${l.to} ${l.state}`.toLowerCase().includes(q.toLowerCase())) && (!svc || l[svc])), [q, svc]);
  return (
    <div className={cx(W, "py-14")}>
      <Big>Routes</Big>
      <p className="mt-4 text-muted">From our Delhi hub. Transit days are door to door for FTL; add one day for PTL.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="City or state" aria-label="Filter routes" className="min-w-[220px] flex-1 border border-line bg-surface px-4 py-3 outline-none focus:border-accent" />
        {(["", "ftl", "ptl"] as const).map((v) => (
          <button key={v} onClick={() => setSvc(v)} aria-pressed={svc === v} className={cx("border px-4 py-3 text-[14px] uppercase", svc === v ? "border-accent bg-accent text-on-accent" : "border-line")}>
            {v || "All"}
          </button>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-[15px]">
          <thead>
            <tr className="border-b-2 border-accent text-left text-[12px] tracking-wider text-muted uppercase">
              <th className="py-2 pr-3">Delhi to</th>
              <th className="py-2 pr-3">Via</th>
              <th className="py-2 pr-3 text-right">Km</th>
              <th className="py-2 pr-3">Transit</th>
              <th className="py-2 pr-3">FTL</th>
              <th className="py-2">PTL</th>
            </tr>
          </thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.to} className="border-b border-line">
                <td className="py-3 pr-3">
                  <span className="font-display text-[22px] font-bold uppercase">{l.to}</span>
                  <span className="ml-2 text-[13px] text-muted">{l.state}</span>
                </td>
                <td className="py-3 pr-3 text-muted">{l.via}</td>
                <td className="tnum py-3 pr-3 text-right">{l.km}</td>
                <td className="py-3 pr-3 text-accent">{l.days} days</td>
                <td className="py-3 pr-3">{l.ftl ? "Yes" : "—"}</td>
                <td className="py-3">{l.ptl ? "Yes" : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="py-10 text-muted">Not a regular route. Ask the desk: we arrange trucks to any pin code.</p>}
      </div>
    </div>
  );
}

function Fleet() {
  return (
    <div className={cx(W, "py-14")}>
      <Big>Fleet</Big>
      <p className="mt-4 max-w-[60ch] text-muted">62 trucks of our own, all GPS fitted, plus about 300 attached vehicles from owners we have worked with for years.</p>
      <div className="mt-10 grid gap-px border border-line bg-line md:grid-cols-2">
        {FLEET.map(([t, cap, size, use]) => (
          <div key={t} className="grid grid-cols-[1fr_auto] gap-4 bg-bg p-5">
            <div>
              <p className="font-display text-[26px] font-bold uppercase">{t}</p>
              <p className="mt-1 text-[14.5px] text-muted">{use}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-[26px] font-bold text-accent">{cap}</p>
              <p className="text-[13px] text-muted">{size}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Rate() {
  const [step, setStep] = useState<1 | 2>(1);
  const form = useEnquiry("Freight rate request", {
    extra: (v) =>
      [
        `Route: ${v.from || "?"} to ${v.to || "?"}`,
        v.mode && `Mode: ${v.mode}`,
        v.vehicle && `Vehicle: ${v.vehicle}`,
        v.weight && `Weight: ${v.weight}`,
        v.goods && `Goods: ${v.goods}`,
        v.date && `Pickup date: ${v.date}`,
      ]
        .filter(Boolean)
        .join("\n"),
  });
  const v = form.values;
  const inp = "w-full border border-line bg-surface px-3 py-3 outline-none focus:border-accent aria-[invalid]:border-red-500";
  const canNext = (v.from ?? "").trim().length > 1 && (v.to ?? "").trim().length > 1;
  if (form.sent)
    return (
      <div className={cx(W, "py-20")}>
        <Big>Rate coming up.</Big>
        <p className="mt-4 text-muted">The booking desk calls back within 30 minutes between 8 AM and 10 PM.</p>
        <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block bg-accent px-6 py-3.5 font-semibold text-on-accent uppercase">
          Also send on WhatsApp
        </a>
      </div>
    );
  return (
    <div className={cx(W, "max-w-[760px] py-14")}>
      <Big>Get a rate</Big>
      <ol className="mt-6 flex gap-2 text-[13px] uppercase" aria-label="Steps">
        <li className={cx("border-b-2 pb-1", step === 1 ? "border-accent text-ink" : "border-line text-muted")}>1 · Load</li>
        <li className={cx("border-b-2 pb-1", step === 2 ? "border-accent text-ink" : "border-line text-muted")}>2 · Contact</li>
      </ol>
      <form
        onSubmit={(e) => {
          if (step === 1) {
            e.preventDefault();
            if (canNext) setStep(2);
          } else form.onSubmit(e);
        }}
        noValidate
        className="mt-6"
      >
        {step === 1 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <R label="Pickup city / area">
              <input {...form.field("from")} placeholder="e.g. Okhla, Delhi" className={inp} />
            </R>
            <R label="Delivery city">
              <input {...form.field("to")} list="lane-cities" placeholder="e.g. Ahmedabad" className={inp} />
              <datalist id="lane-cities">
                {LANES.map((l) => (
                  <option key={l.to} value={l.to} />
                ))}
              </datalist>
            </R>
            <R label="Service">
              <select {...form.field("mode")} className={inp}>
                <option value="">Not sure</option>
                <option>Full truckload</option>
                <option>Part truckload</option>
              </select>
            </R>
            <R label="Vehicle">
              <select {...form.field("vehicle")} className={inp}>
                <option value="">Any suitable</option>
                {FLEET.map(([t]) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </R>
            <R label="Approx. weight">
              <input {...form.field("weight")} placeholder="e.g. 2.5 tonnes" className={inp} />
            </R>
            <R label="Pickup date">
              <input {...form.field("date")} type="date" className={inp} />
            </R>
            <div className="sm:col-span-2">
              <R label="What are you sending?">
                <input {...form.field("goods")} placeholder="e.g. cartons of garments, steel pipes" className={inp} />
              </R>
            </div>
            <button type="button" disabled={!canNext} onClick={() => setStep(2)} className="bg-accent py-3.5 font-semibold text-on-accent uppercase disabled:opacity-40 sm:col-span-2">
              Next: your details
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <p className="border border-line p-3 text-[14px] sm:col-span-2">
              {v.from} → {v.to}
              {v.weight && ` · ${v.weight}`}{" "}
              <button type="button" onClick={() => setStep(1)} className="ml-2 text-accent underline">
                Edit
              </button>
            </p>
            <R label="Name" error={form.errors.name}>
              <input {...form.field("name")} className={inp} />
            </R>
            <R label="Mobile" error={form.errors.phone}>
              <input {...form.field("phone")} inputMode="tel" className={inp} />
            </R>
            <R label="Company">
              <input {...form.field("company")} className={inp} />
            </R>
            <R label="Email" error={form.errors.email}>
              <input {...form.field("email")} type="email" className={inp} />
            </R>
            <button className="bg-accent py-3.5 font-semibold text-on-accent uppercase sm:col-span-2">Send rate request</button>
          </div>
        )}
      </form>
    </div>
  );
}

function R({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12.5px] tracking-wider text-muted uppercase">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-400">{error}</span>}
    </label>
  );
}
