import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/instrument-sans";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx, inr } from "@/lib/format";
import { findMeta } from "../meta";
import { CLASSES, COACHES, DAYS, FAQ, PLANS, SLOTS, classById } from "./data";
import type { Day } from "./data";

const META = findMeta("fitness")!;
const SLUG = "fitness";
const W = "mx-auto max-w-[1200px] px-5 sm:px-8";

export default function FitnessSite({ path }: { path: string[] }) {
  const [page] = path;
  const pages: Record<string, string> = { timetable: "Timetable", plans: "Plans", coaches: "Coaches", trial: "Book a free session" };
  return (
    <SiteFrame meta={META} page={page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "timetable" && <Timetable />}
        {page === "plans" && <Plans />}
        {page === "coaches" && <Coaches />}
        {page === "trial" && <Trial />}
        {page && !pages[page] && (
          <div className={cx(W, "py-24")}>
            <h1 className="font-display text-[48px]">This page skipped leg day.</h1>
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

const todayDay = (): Day => DAYS[(new Date().getDay() + 6) % 7];

function Header() {
  const { name } = useSite();
  const [open, setOpen] = useState(false);
  const nav = [
    ["timetable", "Timetable"],
    ["plans", "Plans"],
    ["coaches", "Coaches"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 bg-bg/95">
      <div className={cx(W, "flex h-16 items-center justify-between border-b border-line")}>
        <SLink to="" className="font-display text-[28px] leading-none">
          {name}
        </SLink>
        <nav className="hidden items-center gap-8 text-[14.5px] md:flex">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} className="hover:text-accent" activeProps={{ className: "text-accent" }}>
              {l}
            </SLink>
          ))}
          <SLink to="trial" className="rounded-full bg-ink px-5 py-2.5 text-bg">
            Free first session
          </SLink>
        </nav>
        <button onClick={() => setOpen((o) => !o)} className="text-[14px] md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className={cx(W, "border-b border-line pb-3 md:hidden")}>
          {[...nav, ["trial", "Free first session"] as const].map(([to, l]) => (
            <SLink key={to} to={to} onClick={() => setOpen(false)} className="block py-3 font-display text-[26px]">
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
          <p className="font-display text-[34px] leading-none">{name}</p>
          <p className="mt-3 text-[14px] text-on-primary/60">Small-group strength and conditioning.</p>
        </div>
        <div className="text-[14px] text-on-primary/80">
          <p>2nd floor, Sector 43, Golf Course Road</p>
          <p>Gurugram 122009</p>
          <p className="mt-3">Mon to Fri 6 AM to 9 PM</p>
          <p>Sat 7 AM to 1 PM · Sun 8 to 10 AM</p>
        </div>
        <div className="text-[14px]">
          <a href={c.tel} className="block">
            {c.phone}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block">
            WhatsApp the front desk
          </a>
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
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
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-line bg-bg text-center text-[14px] font-medium md:hidden">
      <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="py-4">
        WhatsApp
      </a>
      <SLink to="trial" className="bg-accent py-4 text-on-accent">
        Book free session
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  const today = todayDay();
  const todays = SLOTS.filter((s) => s.day === today).sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <section className={cx(W, "grid gap-10 pt-12 pb-16 lg:grid-cols-12 lg:pt-16")}>
        <div className="lg:col-span-7">
          <h1 className="font-display text-[56px] leading-[0.98] sm:text-[84px]">
            Get strong, <em className="text-accent">properly.</em>
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-muted">
            Coached classes of twelve or fewer, a written programme that progresses every week, and coaches who know your name and your squat. Your first session is free.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SLink to="trial" className="rounded-full bg-accent px-7 py-3.5 font-medium text-on-accent">
              Book a free session
            </SLink>
            <SLink to="timetable" className="rounded-full border border-ink px-7 py-3.5 font-medium">
              See the timetable
            </SLink>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/5]">
            <Photo slug={SLUG} name="floor" alt="Members training with barbells" caption="Strength Foundations, 6:30 AM" plate="plain" priority />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className={cx(W, "grid gap-10 py-14 lg:grid-cols-12")}>
          <div className="lg:col-span-4">
            <h2 className="font-display text-[40px] leading-none">Today, {today}</h2>
            <SLink to="timetable" className="mt-4 inline-block text-[14px] underline underline-offset-4">
              Full week
            </SLink>
          </div>
          <ul className="lg:col-span-8">
            {todays.length === 0 && <li className="py-3 text-muted">No classes today. Open gym is closed on this day.</li>}
            {todays.map((s) => (
              <SlotRow key={s.time} s={s} />
            ))}
          </ul>
        </div>
      </section>

      <section className={cx(W, "py-16")}>
        <h2 className="font-display text-[44px]">What we coach</h2>
        <div className="mt-8 grid gap-px border-y border-line bg-line md:grid-cols-2">
          {CLASSES.map((c) => (
            <div key={c.id} className="bg-bg py-6 md:pr-8 md:odd:pr-10 md:even:pl-10">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-[28px]">{c.name}</h3>
                <span className="text-[13px] whitespace-nowrap text-muted">
                  {c.mins} min · {c.level}
                </span>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{c.about}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-primary text-on-primary">
        <div className={cx(W, "grid gap-10 py-16 lg:grid-cols-3")}>
          <h2 className="font-display text-[44px] leading-none">How you start</h2>
          <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-2">
            {[
              ["Free session", "Try a class of your choice. Come 10 minutes early."],
              ["Assessment", "45 minutes with a coach: movement, strength baseline, goals."],
              ["Two intro sessions", "Learn the main lifts before joining the group."],
            ].map(([t, b], i) => (
              <li key={t}>
                <span className="font-display text-[40px] text-accent italic">{i + 1}</span>
                <h3 className="mt-1 text-[17px] font-medium">{t}</h3>
                <p className="mt-1 text-[14.5px] text-on-primary/70">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={cx(W, "grid gap-12 py-16 lg:grid-cols-2")}>
        <div>
          <h2 className="font-display text-[40px]">Plans</h2>
          <ul className="mt-6 border-t border-ink">
            {PLANS.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                <span className="text-[16px]">{p.name}</span>
                <span className="tnum font-display text-[26px]">
                  {inr(p.price)}
                  <span className="text-[14px] text-muted"> / {p.per}</span>
                </span>
              </li>
            ))}
          </ul>
          <SLink to="plans" className="mt-4 inline-block text-[14px] underline underline-offset-4">
            What each plan includes
          </SLink>
        </div>
        <div>
          <h2 className="font-display text-[40px]">Before you come</h2>
          <div className="mt-6 border-t border-ink">
            {FAQ.map((f) => (
              <details key={f.q} className="border-b border-line py-4">
                <summary className="cursor-pointer text-[16px] font-medium">{f.q}</summary>
                <p className="mt-2 text-[15px] text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function SlotRow({ s }: { s: (typeof SLOTS)[number] }) {
  const c = classById(s.cls);
  const full = s.spots === 0;
  return (
    <li className="grid grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-line py-3.5">
      <span className="tnum text-[15px] font-medium">{s.time}</span>
      <span>
        <span className="block text-[16px]">{c.name}</span>
        <span className="text-[13px] text-muted">
          with {s.coach} · {c.mins} min
        </span>
      </span>
      <span className="flex items-center gap-3">
        <span className={cx("hidden text-[13px] sm:inline", s.spots <= 2 ? "text-accent" : "text-muted")}>{full ? "Full" : `${s.spots} ${s.spots === 1 ? "spot" : "spots"} left`}</span>
        <SLink to="trial" search={{ day: s.day, time: s.time, cls: s.cls }} className={cx("rounded-full border px-4 py-2 text-[13.5px]", full ? "pointer-events-none border-line text-muted" : "border-ink hover:bg-ink hover:text-bg")}>
          {full ? "Waitlist" : "Try it"}
        </SLink>
      </span>
    </li>
  );
}

/* ------------------------------ timetable ------------------------------ */

function Timetable() {
  const [day, setDay] = useState<Day>(todayDay());
  const [cls, setCls] = useState("");
  const list = useMemo(() => SLOTS.filter((s) => s.day === day && (!cls || s.cls === cls)).sort((a, b) => a.time.localeCompare(b.time)), [day, cls]);
  return (
    <div className={cx(W, "py-12")}>
      <h1 className="font-display text-[56px] leading-none">Timetable</h1>
      <div className="mt-8 flex gap-1 overflow-x-auto" role="tablist">
        {DAYS.map((d) => (
          <button key={d} role="tab" aria-selected={day === d} onClick={() => setDay(d)} className={cx("min-w-[64px] rounded-full px-4 py-2.5 text-[14.5px]", day === d ? "bg-ink text-bg" : "hover:bg-surface")}>
            {d}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[{ id: "", name: "All classes" }, ...CLASSES].map((c) => (
          <button key={c.id} onClick={() => setCls(c.id)} aria-pressed={cls === c.id} className={cx("rounded-full border px-3.5 py-1.5 text-[13px]", cls === c.id ? "border-accent text-accent" : "border-line text-muted")}>
            {c.name}
          </button>
        ))}
      </div>
      <ul className="mt-6 border-t border-ink">
        {list.map((s) => (
          <SlotRow key={`${s.day}${s.time}`} s={s} />
        ))}
        {list.length === 0 && <li className="py-6 text-muted">No class of this type on {day}.</li>}
      </ul>
      <p className="mt-4 text-[13px] text-muted">Members book in the app. Spots shown are for this week.</p>
    </div>
  );
}

/* ------------------------------ plans ------------------------------ */

function Plans() {
  return (
    <div className={cx(W, "py-12")}>
      <h1 className="font-display text-[56px] leading-none">Plans</h1>
      <p className="mt-3 text-muted">Prices include GST. No joining fee; the assessment and intro sessions are included.</p>
      <div className="mt-10 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => (
          <div key={p.id} className={cx("flex flex-col bg-bg p-6", p.note && "bg-surface")}>
            {p.note && <p className="mb-2 text-[12.5px] text-accent">{p.note}</p>}
            <h2 className="font-display text-[28px] leading-tight">{p.name}</h2>
            <p className="tnum mt-3 font-display text-[40px] leading-none">{inr(p.price)}</p>
            <p className="text-[13px] text-muted">per {p.per}</p>
            <ul className="mt-5 flex-1 space-y-2 text-[14.5px]">
              {p.includes.map((i) => (
                <li key={i} className="border-t border-line pt-2">
                  {i}
                </li>
              ))}
            </ul>
            <SLink to="trial" search={{ plan: p.id }} className="mt-6 rounded-full border border-ink py-2.5 text-center text-[14px] hover:bg-ink hover:text-bg">
              Start with a free session
            </SLink>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ coaches ------------------------------ */

function Coaches() {
  return (
    <div className={cx(W, "py-12")}>
      <h1 className="font-display text-[56px] leading-none">Coaches</h1>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {COACHES.map((c) => (
          <article key={c.id} className="grid grid-cols-[140px_1fr] gap-5 sm:grid-cols-[180px_1fr]">
            <div className="aspect-[3/4]">
              <Photo slug={SLUG} name={`coach-${c.id}`} alt={`Coach ${c.name}`} caption={c.name} plate="plain" />
            </div>
            <div>
              <h2 className="font-display text-[34px] leading-none">{c.name}</h2>
              <p className="mt-1 text-[14px] text-accent">{c.role}</p>
              <p className="mt-3 text-[15px] leading-relaxed">{c.about}</p>
              <p className="mt-3 text-[13px] text-muted">{c.certs}</p>
              <p className="text-[13px] text-muted">{c.since}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ trial ------------------------------ */

function Trial() {
  const qDay = useQueryParam("day");
  const qTime = useQueryParam("time");
  const qCls = useQueryParam("cls");
  const qPlan = useQueryParam("plan");
  const [slotKey, setSlotKey] = useState("");
  useEffect(() => {
    const s = SLOTS.find((x) => x.day === qDay && x.time === qTime && x.cls === qCls);
    if (s) setSlotKey(`${s.day} ${s.time} ${s.cls}`);
  }, [qDay, qTime, qCls]);
  const slot = SLOTS.find((s) => `${s.day} ${s.time} ${s.cls}` === slotKey);
  const plan = PLANS.find((p) => p.id === qPlan);
  const form = useEnquiry("Free session booking", {
    extra: (v) =>
      [slot && `Class: ${classById(slot.cls).name}, ${slot.day} ${slot.time} with ${slot.coach}`, plan && `Interested in: ${plan.name}`, v.goal && `Goal: ${v.goal}`, v.injury && `Injuries: ${v.injury}`]
        .filter(Boolean)
        .join("\n"),
  });
  const inp = "w-full rounded-[2px] border border-line bg-bg px-3 py-3 outline-none focus:border-ink aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <div className={cx(W, "max-w-[720px] py-20")}>
        <h1 className="font-display text-[52px] leading-none">See you {slot ? `${slot.day} at ${slot.time}` : "soon"}.</h1>
        <p className="mt-4 text-muted">Wear trainers with a flat sole and bring water. The front desk will confirm on WhatsApp.</p>
        <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-full bg-accent px-7 py-3.5 text-on-accent">
          Open WhatsApp
        </a>
      </div>
    );
  return (
    <div className={cx(W, "grid gap-12 py-12 lg:grid-cols-12")}>
      <div className="lg:col-span-5">
        <h1 className="font-display text-[52px] leading-none">Your first session is on us.</h1>
        <p className="mt-4 text-muted">Pick a class, or leave it blank and the desk will suggest one based on your goal.</p>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5 lg:col-span-7">
        <Fx label="Class">
          <select value={slotKey} onChange={(e) => setSlotKey(e.target.value)} className={inp}>
            <option value="">Suggest one for me</option>
            {DAYS.map((d) => (
              <optgroup key={d} label={d}>
                {SLOTS.filter((s) => s.day === d && s.spots > 0)
                  .sort((a, b) => a.time.localeCompare(b.time))
                  .map((s) => (
                    <option key={s.time + s.cls} value={`${s.day} ${s.time} ${s.cls}`}>
                      {s.day} {s.time} · {classById(s.cls).name} · {s.coach}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Fx>
        <div className="grid gap-5 sm:grid-cols-2">
          <Fx label="Name" error={form.errors.name}>
            <input {...form.field("name")} autoComplete="name" className={inp} />
          </Fx>
          <Fx label="Mobile" error={form.errors.phone}>
            <input {...form.field("phone")} inputMode="tel" autoComplete="tel" className={inp} />
          </Fx>
        </div>
        <Fx label="Main goal">
          <select {...form.field("goal")} className={inp}>
            <option value="">Choose</option>
            <option>Get stronger</option>
            <option>Lose fat</option>
            <option>Train for an event</option>
            <option>Move without pain</option>
          </select>
        </Fx>
        <Fx label="Any injuries we should know about?">
          <input {...form.field("injury")} placeholder="Optional" className={inp} />
        </Fx>
        <button className="w-full rounded-full bg-ink py-4 text-bg">Book my free session</button>
      </form>
    </div>
  );
}

function Fx({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13.5px]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}
