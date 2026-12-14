import "@fontsource-variable/dm-sans";
import "@fontsource-variable/cormorant-garamond";
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, Copy } from "lucide-react";
import { SystemBar, SystemFooter } from "../SystemChrome";
import { DAY, FIRST, LAST, pick, rng, today0, useStored } from "../shared";
import { cx, inr } from "@/lib/format";
import { cleanMobile } from "@/kit/inbox";

/* --------------------------------------------------------------- clinic set-up */

const CLINIC = "Saanvi Dental & Skin Clinic";
const BRANCH = "Sector 21, Gurugram";
type Svc = { id: string; name: string; mins: number; fee: number; dept: "dental" | "skin"; note: string };
const SERVICES: Svc[] = [
  { id: "dc", name: "Dental check-up", mins: 20, fee: 500, dept: "dental", note: "Examination and X-ray if needed. Fee adjusted if you go ahead with treatment." },
  { id: "sp", name: "Scaling and polishing", mins: 40, fee: 1500, dept: "dental", note: "Cleaning of tartar and stains. Both jaws in one sitting." },
  { id: "fl", name: "Tooth-coloured filling", mins: 45, fee: 1800, dept: "dental", note: "Per tooth. Composite filling, done the same day." },
  { id: "rc", name: "Root canal consultation", mins: 30, fee: 800, dept: "dental", note: "Assessment and treatment plan with costs, before anything is started." },
  { id: "sc", name: "Skin consultation", mins: 20, fee: 900, dept: "skin", note: "Acne, pigmentation, hair fall and other concerns with the dermatologist." },
  { id: "cp", name: "Chemical peel", mins: 45, fee: 3500, dept: "skin", note: "Only after a consultation. Avoid sun for two days after." },
  { id: "lh", name: "Laser hair reduction, small area", mins: 30, fee: 2500, dept: "skin", note: "Upper lip, chin or underarms. Usually six to eight sessions." },
];
type Staff = { id: string; name: string; role: string; dept: Svc["dept"]; does: string[]; color: string };
const STAFF: Staff[] = [
  { id: "nk", name: "Dr. Neha Kapoor", role: "Dental surgeon, BDS MDS", dept: "dental", does: ["dc", "fl", "rc"], color: "#0E5E6F" },
  { id: "ar", name: "Dr. Arvind Rao", role: "Dental surgeon, BDS", dept: "dental", does: ["dc", "sp", "fl", "rc"], color: "#3F6C45" },
  { id: "pj", name: "Pooja Nair", role: "Dental hygienist", dept: "dental", does: ["sp"], color: "#8A5A2B" },
  { id: "sb", name: "Dr. Simran Bhatia", role: "Dermatologist, MD", dept: "skin", does: ["sc", "cp", "lh"], color: "#7A3E5C" },
];
/** Split shift, as most Indian clinics run. Minutes from midnight. Sunday closed. */
const SHIFTS: [number, number][] = [
  [10 * 60, 14 * 60],
  [17 * 60, 20 * 60 + 30],
];
const STEP = 15;
const STATUSES = ["Booked", "Arrived", "Done", "No-show", "Cancelled"] as const;
type Status = (typeof STATUSES)[number];
type Appt = { id: string; day: number; staff: string; svc: string; start: number; name: string; phone: string; status: Status; via: "Online" | "Phone" | "Walk-in" };
type Block = { id: string; day: number; staff: string; start: number; mins: number; reason: string };
type State = { seededFor: number; seq: number; appts: Appt[]; blocks: Block[] };

const svcOf = (id: string) => SERVICES.find((s) => s.id === id)!;
const staffOf = (id: string) => STAFF.find((s) => s.id === id)!;
const hm = (m: number) => {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const dayLabel = (t: number) => new Date(t).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const isSunday = (t: number) => new Date(t).getDay() === 0;
const overlaps = (a: number, am: number, b: number, bm: number) => a < b + bm && b < a + am;

function busy(st: State, day: number, staff: string, start: number, mins: number, ignore?: string) {
  return (
    st.appts.some((a) => a.id !== ignore && a.day === day && a.staff === staff && a.status !== "Cancelled" && overlaps(start, mins, a.start, svcOf(a.svc).mins)) ||
    st.blocks.some((b) => b.day === day && b.staff === staff && overlaps(start, mins, b.start, b.mins))
  );
}

/** Free start times for a staff member on a day, for a service of `mins` length. */
function freeSlots(st: State, day: number, staff: string, mins: number) {
  if (isSunday(day)) return [];
  const now = new Date();
  const cutoff = day === today0() ? now.getHours() * 60 + now.getMinutes() + 30 : -1;
  const out: number[] = [];
  for (const [a, b] of SHIFTS) for (let t = a; t + mins <= b; t += STEP) if (t > cutoff && !busy(st, day, staff, t, mins)) out.push(t);
  return out;
}

function seed(): State {
  const r = rng(Math.floor(today0() / DAY));
  const t0 = today0();
  const st: State = { seededFor: t0, seq: 2600, appts: [], blocks: [] };
  st.blocks.push({ id: "b1", day: t0, staff: "sb", start: 12 * 60, mins: 60, reason: "Laser machine service visit" });
  st.blocks.push({ id: "b2", day: t0 + 2 * DAY, staff: "nk", start: 17 * 60, mins: 90, reason: "Dental conference" });
  for (let d = -1; d < 7; d++) {
    const day = t0 + d * DAY;
    if (isSunday(day)) continue;
    for (const s of STAFF) {
      const n = 3 + Math.floor(r() * (d <= 1 ? 6 : 3));
      for (let i = 0; i < n; i++) {
        const svc = pick(r, s.does);
        const mins = svcOf(svc).mins;
        const shift = pick(r, SHIFTS);
        const start = shift[0] + Math.floor(r() * ((shift[1] - mins - shift[0]) / STEP)) * STEP;
        if (busy(st, day, s.id, start, mins)) continue;
        const past = day < t0 || (day === t0 && start + mins < new Date().getHours() * 60);
        const status: Status = past ? (r() < 0.1 ? "No-show" : "Done") : "Booked";
        st.seq += 1;
        st.appts.push({ id: `SD-${st.seq}`, day, staff: s.id, svc, start, name: `${pick(r, FIRST)} ${pick(r, LAST)}`, phone: `9${Math.floor(r() * 9e8 + 1e8)}`, status, via: pick(r, ["Online", "Online", "Phone", "Walk-in"] as const) });
      }
    }
  }
  return st;
}

const reminder = (a: Appt) => `Hi ${a.name.split(" ")[0]}, a reminder of your ${svcOf(a.svc).name.toLowerCase()} with ${staffOf(a.staff).name} at ${CLINIC} on ${dayLabel(a.day)} at ${hm(a.start)}. Reply 1 to confirm or 2 to reschedule. Address: ${BRANCH}.`;

const T = "#0E5E6F";
const serif = { fontFamily: '"Cormorant Garamond Variable", Georgia, serif' };

export default function Booking() {
  const [st, set, reset] = useStored<State>("phaseline-demo-booking-v1", seed);
  const [view, setView] = useState<"book" | "desk">(() => (new URLSearchParams(location.search).get("view") === "desk" ? "desk" : "book"));
  useEffect(() => {
    if (st.seededFor !== today0()) reset();
  }, [st.seededFor, reset]);
  return (
    <div className="min-h-dvh bg-[#F4EFE8] text-[#1d2a2c]" style={{ fontFamily: '"DM Sans Variable", system-ui, sans-serif' }}>
      <SystemBar title="Booking and appointments" note="Sample for a clinic. The same system works for salons, consultants and showroom visits." waText="Hi Phaseline, I saw the booking system demo and want one for my business." />
      <div className="mx-auto flex max-w-[1300px] items-center gap-2 px-4 pt-5 sm:px-6">
        {(
          [
            ["book", "Patient booking"],
            ["desk", "Front desk calendar"],
          ] as const
        ).map(([id, l]) => (
          <button key={id} onClick={() => setView(id)} className={cx("h-10 rounded-full px-5 text-[14px]", view === id ? "text-white" : "border border-[#d6cfc4] bg-white")} style={view === id ? { background: T } : undefined}>
            {l}
          </button>
        ))}
      </div>
      {view === "book" ? <Book st={st} set={set} /> : <Desk st={st} set={set} />}
      <SystemFooter>
        <button onClick={reset} className="underline underline-offset-2">
          Reset sample data
        </button>
      </SystemFooter>
    </div>
  );
}

type Setter = (fn: (p: State) => State) => void;

/* --------------------------------------------------------------- patient flow */

function Book({ st, set }: { st: State; set: Setter }) {
  const [svc, setSvc] = useState<string | null>(null);
  const [staff, setStaff] = useState<string | null>(null); // "any" or id
  const [day, setDay] = useState<number | null>(null);
  const [slot, setSlot] = useState<{ start: number; staff: string } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Appt | null>(null);
  const step = !svc ? 1 : !staff ? 2 : !slot ? 3 : 4;
  const s = svc ? svcOf(svc) : null;
  const days = useMemo(() => Array.from({ length: 10 }, (_, i) => today0() + i * DAY).filter((d) => !isSunday(d)), []);

  const slotsFor = (d: number) => {
    if (!s || !staff) return [] as { start: number; staff: string }[];
    const ids = staff === "any" ? STAFF.filter((x) => x.does.includes(s.id)).map((x) => x.id) : [staff];
    const map = new Map<number, string>();
    for (const id of ids) for (const t of freeSlots(st, d, id, s.mins)) if (!map.has(t)) map.set(t, id);
    return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([start, staff]) => ({ start, staff }));
  };
  const activeDay = day ?? days.find((d) => slotsFor(d).length) ?? days[0];
  const slots = slotsFor(activeDay);

  function confirm() {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Enter the patient's name.";
    const m = cleanMobile(phone);
    if (!m) e.phone = "Enter a 10-digit mobile number.";
    setErr(e);
    if (Object.keys(e).length || !slot || !s) return;
    if (busy(st, activeDay, slot.staff, slot.start, s.mins)) {
      setErr({ slot: "Someone just took this slot. Pick another time." });
      setSlot(null);
      return;
    }
    const a: Appt = { id: `SD-${st.seq + 1}`, day: activeDay, staff: slot.staff, svc: s.id, start: slot.start, name: name.trim(), phone: m!, status: "Booked", via: "Online" };
    set((p) => ({ ...p, seq: p.seq + 1, appts: [...p.appts, a] }));
    setDone(a);
  }

  function restart() {
    setSvc(null);
    setStaff(null);
    setDay(null);
    setSlot(null);
    setName("");
    setPhone("");
    setErr({});
    setDone(null);
  }

  if (done)
    return (
      <main className="mx-auto max-w-[560px] px-4 py-10">
        <div className="rounded-[14px] border border-[#e3dcd1] bg-white p-6">
          <span className="grid h-10 w-10 place-items-center rounded-full text-white" style={{ background: T }}>
            <Check size={20} />
          </span>
          <h2 className="mt-4 text-[32px] leading-tight font-semibold" style={serif}>
            You're booked, {done.name.split(" ")[0]}.
          </h2>
          <dl className="mt-4 grid grid-cols-[120px_1fr] gap-y-2 text-[14.5px]">
            <dt className="text-[#6b7577]">Booking no.</dt>
            <dd className="font-medium">{done.id}</dd>
            <dt className="text-[#6b7577]">Treatment</dt>
            <dd>{svcOf(done.svc).name}</dd>
            <dt className="text-[#6b7577]">With</dt>
            <dd>{staffOf(done.staff).name}</dd>
            <dt className="text-[#6b7577]">When</dt>
            <dd>
              {dayLabel(done.day)}, {hm(done.start)}
            </dd>
            <dt className="text-[#6b7577]">Fee</dt>
            <dd>{inr(svcOf(done.svc).fee)}, paid at the clinic</dd>
          </dl>
          <p className="mt-4 rounded-[8px] bg-[#F4EFE8] p-3 text-[13.5px] text-[#4a5557]">A confirmation goes to +91 {done.phone} on WhatsApp, and a reminder the evening before. Please come ten minutes early on your first visit.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={restart} className="h-11 rounded-full border border-[#d6cfc4] px-5 text-[14px]">
              Book another
            </button>
            <p className="self-center text-[13px] text-[#6b7577]">It is on the front desk calendar now.</p>
          </div>
        </div>
      </main>
    );

  return (
    <main className="mx-auto grid max-w-[1100px] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_300px]">
      <div>
        <p className="text-[13px] text-[#6b7577]">
          {CLINIC} · {BRANCH}
        </p>
        <h1 className="mt-1 text-[40px] leading-[1.05] font-semibold" style={serif}>
          Book a visit
        </h1>
        <ol className="mt-4 flex gap-4 text-[13px]">
          {["Treatment", "Doctor", "Date and time", "Your details"].map((l, i) => (
            <li key={l} className={cx(i + 1 === step ? "font-semibold" : "text-[#8b9496]", i + 1 < step && "text-[#1d2a2c]")}>
              {i + 1}. {l}
            </li>
          ))}
        </ol>

        {step > 1 && (
          <button onClick={() => (step === 2 ? setSvc(null) : step === 3 ? (setStaff(null), setDay(null)) : setSlot(null))} className="mt-5 inline-flex items-center gap-1 text-[13.5px] underline-offset-2 hover:underline">
            <ChevronLeft size={15} /> Back
          </button>
        )}

        {step === 1 && (
          <div className="mt-6 space-y-6">
            {(["dental", "skin"] as const).map((dept) => (
              <section key={dept}>
                <h2 className="text-[22px] font-semibold" style={serif}>
                  {dept === "dental" ? "Dental" : "Skin and hair"}
                </h2>
                <ul className="mt-2 divide-y divide-[#e3dcd1] rounded-[12px] border border-[#e3dcd1] bg-white">
                  {SERVICES.filter((x) => x.dept === dept).map((x) => (
                    <li key={x.id}>
                      <button onClick={() => setSvc(x.id)} className="flex w-full items-start gap-4 px-4 py-3.5 text-left hover:bg-[#faf7f2]">
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-medium">{x.name}</span>
                          <span className="block text-[13px] text-[#6b7577]">{x.note}</span>
                        </span>
                        <span className="shrink-0 text-right text-[13.5px]">
                          {inr(x.fee)}
                          <span className="block text-[12px] text-[#8b9496]">{x.mins} min</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {step === 2 && s && (
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {[{ id: "any", name: "First available", role: "Whoever is free soonest for this treatment", color: "#6b7577" }, ...STAFF.filter((x) => x.does.includes(s.id))].map((x) => (
              <li key={x.id}>
                <button onClick={() => setStaff(x.id)} className="flex w-full items-center gap-3 rounded-[12px] border border-[#e3dcd1] bg-white p-4 text-left hover:border-[#1d2a2c]">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[14px] font-semibold text-white" style={{ background: x.color }}>
                    {x.id === "any" ? "∗" : x.name.replace("Dr. ", "").split(" ").map((w) => w[0]).join("")}
                  </span>
                  <span>
                    <span className="block text-[15px] font-medium">{x.name}</span>
                    <span className="block text-[13px] text-[#6b7577]">{x.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === 3 && s && (
          <div className="mt-5">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {days.map((d) => {
                const n = slotsFor(d).length;
                return (
                  <button key={d} disabled={!n} onClick={() => setDay(d)} className={cx("min-w-[78px] rounded-[10px] border px-3 py-2 text-center text-[13px] disabled:opacity-40", d === activeDay ? "border-transparent text-white" : "border-[#e3dcd1] bg-white")} style={d === activeDay ? { background: T } : undefined}>
                    <span className="block">{new Date(d).toLocaleDateString("en-IN", { weekday: "short" })}</span>
                    <span className="block text-[18px] font-semibold">{new Date(d).getDate()}</span>
                    <span className="block text-[11px] opacity-80">{n ? `${n} free` : "Full"}</span>
                  </button>
                );
              })}
            </div>
            {err.slot && <p className="mt-3 text-[13.5px] text-[#b42318]">{err.slot}</p>}
            {[
              ["Morning", 0, 14 * 60],
              ["Evening", 14 * 60, 24 * 60],
            ].map(([label, a, b]) => {
              const list = slots.filter((x) => x.start >= (a as number) && x.start < (b as number));
              return (
                <section key={label as string} className="mt-5">
                  <h3 className="text-[13px] font-medium text-[#6b7577]">{label}</h3>
                  {list.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {list.map((x) => (
                        <button key={x.start} onClick={() => setSlot(x)} className="h-10 min-w-[92px] rounded-full border border-[#d6cfc4] bg-white px-3 text-[13.5px] hover:border-[#1d2a2c]">
                          {hm(x.start)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[13.5px] text-[#8b9496]">No free times.</p>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {step === 4 && s && slot && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
            className="mt-5 max-w-[440px] space-y-4"
            noValidate
          >
            <label className="block text-[13.5px]">
              Patient's name
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="mt-1 h-11 w-full rounded-[8px] border border-[#d6cfc4] bg-white px-3 text-[15px] outline-none focus:border-[#1d2a2c]" />
              {err.name && <span className="mt-1 block text-[12.5px] text-[#b42318]">{err.name}</span>}
            </label>
            <label className="block text-[13.5px]">
              Mobile (WhatsApp)
              <div className="mt-1 flex h-11 items-center rounded-[8px] border border-[#d6cfc4] bg-white focus-within:border-[#1d2a2c]">
                <span className="pl-3 text-[15px] text-[#6b7577]">+91</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" autoComplete="tel-national" className="h-full w-full bg-transparent px-2 text-[15px] outline-none" />
              </div>
              {err.phone && <span className="mt-1 block text-[12.5px] text-[#b42318]">{err.phone}</span>}
            </label>
            <button className="h-12 w-full rounded-full text-[15px] font-semibold text-white" style={{ background: T }}>
              Confirm booking for {hm(slot.start)}
            </button>
            <p className="text-[12.5px] text-[#6b7577]">No payment now. Cancel or move it any time with a WhatsApp message.</p>
          </form>
        )}
      </div>

      <aside className="self-start rounded-[12px] border border-[#e3dcd1] bg-white p-4 text-[14px] lg:sticky lg:top-20">
        <h2 className="text-[20px] font-semibold" style={serif}>
          Your visit
        </h2>
        <dl className="mt-2 space-y-2">
          <div>
            <dt className="text-[12px] text-[#8b9496]">Treatment</dt>
            <dd>{s ? `${s.name}, ${s.mins} min, ${inr(s.fee)}` : "Not chosen"}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-[#8b9496]">Doctor</dt>
            <dd>{slot ? staffOf(slot.staff).name : staff === "any" ? "First available" : staff ? staffOf(staff).name : "Not chosen"}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-[#8b9496]">Time</dt>
            <dd>{slot ? `${dayLabel(activeDay)}, ${hm(slot.start)}` : "Not chosen"}</dd>
          </div>
        </dl>
        <p className="mt-4 border-t border-[#efe9df] pt-3 text-[12.5px] text-[#6b7577]">Open Monday to Saturday, 10 AM to 2 PM and 5 PM to 8:30 PM. Closed Sunday.</p>
      </aside>
    </main>
  );
}

/* --------------------------------------------------------------- front desk */

const ROW = 20; // px per 15 minutes
const DAY_START = SHIFTS[0][0];
const DAY_END = SHIFTS[1][1];

function Desk({ st, set }: { st: State; set: Setter }) {
  const days = useMemo(() => Array.from({ length: 8 }, (_, i) => today0() + (i - 1) * DAY), []);
  const [day, setDay] = useState(today0());
  const [open, setOpen] = useState<string | null>(null);
  const [blocking, setBlocking] = useState(false);
  const list = st.appts.filter((a) => a.day === day);
  const live = list.filter((a) => a.status !== "Cancelled");
  const sel = st.appts.find((a) => a.id === open) ?? null;
  const tomorrow = st.appts.filter((a) => a.day === today0() + DAY && a.status === "Booked").sort((a, b) => a.start - b.start);
  const rows = (DAY_END - DAY_START) / STEP;
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();

  return (
    <main className="mx-auto max-w-[1300px] px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {days.map((d) => (
            <button key={d} onClick={() => setDay(d)} className={cx("h-9 rounded-[8px] px-3 text-[13px] whitespace-nowrap", d === day ? "text-white" : "border border-[#d6cfc4] bg-white", isSunday(d) && "opacity-50")} style={d === day ? { background: T } : undefined}>
              {d === today0() ? "Today" : dayLabel(d)}
            </button>
          ))}
        </div>
        <button onClick={() => setBlocking(true)} className="ml-auto h-9 rounded-[8px] border border-[#1d2a2c] px-4 text-[13px]">
          Block time
        </button>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-[#e3dcd1] bg-[#e3dcd1] sm:grid-cols-4">
        {[
          ["Appointments", live.length],
          ["Arrived or done", live.filter((a) => a.status === "Arrived" || a.status === "Done").length],
          ["No-shows", list.filter((a) => a.status === "No-show").length],
          ["Expected fees", inr(live.filter((a) => a.status !== "No-show").reduce((x, a) => x + svcOf(a.svc).fee, 0))],
        ].map(([k, v]) => (
          <div key={k as string} className="bg-white px-4 py-3">
            <dt className="text-[12px] text-[#6b7577]">{k}</dt>
            <dd className="text-[22px] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      {isSunday(day) ? (
        <p className="mt-6 rounded-[10px] border border-[#e3dcd1] bg-white p-8 text-center text-[14px] text-[#6b7577]">The clinic is closed on Sundays.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-[10px] border border-[#e3dcd1] bg-white">
          <div className="grid min-w-[820px]" style={{ gridTemplateColumns: `64px repeat(${STAFF.length}, 1fr)` }}>
            <div className="border-b border-[#efe9df]" />
            {STAFF.map((s) => (
              <div key={s.id} className="border-b border-l border-[#efe9df] px-3 py-2 text-[13px]">
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
                <span className="font-medium">{s.name}</span>
                <span className="block text-[11.5px] text-[#8b9496]">{s.role}</span>
              </div>
            ))}
            <div className="relative" style={{ height: rows * ROW }}>
              {Array.from({ length: rows }, (_, i) => DAY_START + i * STEP)
                .filter((m) => m % 60 === 0)
                .map((m) => (
                  <span key={m} className="absolute right-2 -translate-y-1/2 text-[11px] text-[#8b9496]" style={{ top: ((m - DAY_START) / STEP) * ROW }}>
                    {hm(m).replace(":00", "")}
                  </span>
                ))}
            </div>
            {STAFF.map((s) => (
              <div key={s.id} className="relative border-l border-[#efe9df]" style={{ height: rows * ROW, backgroundImage: `repeating-linear-gradient(to bottom, #f3efe8 0 1px, transparent 1px ${ROW * 4}px)` }}>
                <div className="absolute inset-x-0 bg-[repeating-linear-gradient(45deg,#f6f2ec_0_6px,#efe9df_6px_7px)]" style={{ top: ((SHIFTS[0][1] - DAY_START) / STEP) * ROW, height: ((SHIFTS[1][0] - SHIFTS[0][1]) / STEP) * ROW }}>
                  <span className="block p-2 text-[11.5px] text-[#8b9496]">Break</span>
                </div>
                {day === today0() && nowMin > DAY_START && nowMin < DAY_END && <div className="absolute inset-x-0 z-10 h-px bg-[#c0392b]" style={{ top: ((nowMin - DAY_START) / STEP) * ROW }} />}
                {st.blocks
                  .filter((b) => b.day === day && b.staff === s.id)
                  .map((b) => (
                    <div key={b.id} className="absolute inset-x-1 rounded-[6px] border border-dashed border-[#a39a8c] bg-[#f6f2ec] p-1.5 text-[11.5px] text-[#6b7577]" style={{ top: ((b.start - DAY_START) / STEP) * ROW, height: (b.mins / STEP) * ROW - 2 }}>
                      Blocked: {b.reason}
                      <button onClick={() => set((p) => ({ ...p, blocks: p.blocks.filter((x) => x.id !== b.id) }))} className="ml-1 underline">
                        remove
                      </button>
                    </div>
                  ))}
                {list
                  .filter((a) => a.staff === s.id && a.status !== "Cancelled")
                  .map((a) => {
                    const v = svcOf(a.svc);
                    return (
                      <button
                        key={a.id}
                        onClick={() => setOpen(a.id)}
                        className={cx("absolute inset-x-1 overflow-hidden rounded-[6px] px-2 py-1 text-left text-[11.5px] leading-tight", a.status === "No-show" && "opacity-50", a.id === open && "ring-2 ring-[#1d2a2c]")}
                        style={{ top: ((a.start - DAY_START) / STEP) * ROW + 1, height: (v.mins / STEP) * ROW - 2, background: `${s.color}1f`, borderLeft: `3px solid ${s.color}` }}
                      >
                        <span className="font-semibold">{a.name}</span> · {hm(a.start)}
                        <span className="block truncate text-[#4a5557]">
                          {v.name}
                          {a.status !== "Booked" && ` · ${a.status}`}
                        </span>
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="mt-6 rounded-[10px] border border-[#e3dcd1] bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#efe9df] px-4 py-3">
          <h2 className="text-[20px] font-semibold" style={serif}>
            Reminders for tomorrow
          </h2>
          <span className="text-[13px] text-[#6b7577]">{tomorrow.length} patients. The message is ready; your WhatsApp Business account sends it.</span>
        </div>
        <ul className="divide-y divide-[#efe9df]">
          {tomorrow.slice(0, 8).map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-4 py-2.5 text-[13.5px]">
              <span className="w-[80px] shrink-0 text-[#6b7577]">{hm(a.start)}</span>
              <span className="min-w-0 flex-1 truncate">
                {a.name} · {svcOf(a.svc).name}
              </span>
              <CopyBtn text={reminder(a)} />
            </li>
          ))}
          {!tomorrow.length && <li className="px-4 py-4 text-[13.5px] text-[#6b7577]">Nothing booked for tomorrow yet.</li>}
        </ul>
      </section>

      {sel && <ApptPanel a={sel} st={st} set={set} onClose={() => setOpen(null)} />}
      {blocking && <BlockForm st={st} set={set} day={day} onClose={() => setBlocking(false)} />}
    </main>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => undefined);
        setOk(true);
        setTimeout(() => setOk(false), 1600);
      }}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[#d6cfc4] px-3 text-[12.5px]"
    >
      {ok ? <Check size={13} /> : <Copy size={13} />} {ok ? "Copied" : "Copy reminder"}
    </button>
  );
}

function ApptPanel({ a, st, set, onClose }: { a: Appt; st: State; set: Setter; onClose: () => void }) {
  const v = svcOf(a.svc);
  const [move, setMove] = useState(false);
  const free = move ? freeSlots({ ...st, appts: st.appts.filter((x) => x.id !== a.id) }, a.day, a.staff, v.mins) : [];
  const patch = (p: Partial<Appt>) => set((s) => ({ ...s, appts: s.appts.map((x) => (x.id === a.id ? { ...x, ...p } : x)) }));
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="slide-in h-full w-full max-w-[400px] overflow-y-auto bg-white p-5" role="dialog" aria-label={`Appointment ${a.id}`}>
        <button onClick={onClose} className="text-[13px] underline">
          Close
        </button>
        <h2 className="mt-3 text-[26px] leading-tight font-semibold" style={serif}>
          {a.name}
        </h2>
        <p className="text-[13px] text-[#6b7577]">
          {a.id} · booked {a.via.toLowerCase()} · +91 {a.phone}
        </p>
        <dl className="mt-4 space-y-2 text-[14px]">
          <div>
            <dt className="text-[12px] text-[#8b9496]">Treatment</dt>
            <dd>
              {v.name}, {v.mins} min, {inr(v.fee)}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] text-[#8b9496]">With</dt>
            <dd>{staffOf(a.staff).name}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-[#8b9496]">When</dt>
            <dd>
              {dayLabel(a.day)}, {hm(a.start)}
            </dd>
          </div>
        </dl>
        <p className="mt-5 text-[12px] text-[#8b9496]">Status</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => patch({ status: s })} className={cx("h-8 rounded-full border px-3 text-[12.5px]", a.status === s ? "border-transparent text-white" : "border-[#d6cfc4]")} style={a.status === s ? { background: T } : undefined}>
              {s}
            </button>
          ))}
        </div>
        <div className="mt-5">
          <button onClick={() => setMove((m) => !m)} className="h-9 rounded-full border border-[#1d2a2c] px-4 text-[13px]">
            {move ? "Keep this time" : "Move to another time"}
          </button>
          {move && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {free.length ? (
                free.map((t) => (
                  <button key={t} onClick={() => (patch({ start: t }), setMove(false))} className="h-8 rounded-full border border-[#d6cfc4] px-3 text-[12.5px] hover:border-[#1d2a2c]">
                    {hm(t)}
                  </button>
                ))
              ) : (
                <p className="text-[13px] text-[#6b7577]">No other free time with this doctor on this day.</p>
              )}
            </div>
          )}
        </div>
        <div className="mt-6 rounded-[8px] bg-[#F4EFE8] p-3">
          <p className="text-[12px] text-[#6b7577]">Reminder message</p>
          <p className="mt-1 text-[13.5px]">{reminder(a)}</p>
          <div className="mt-2">
            <CopyBtn text={reminder(a)} />
          </div>
        </div>
      </aside>
    </div>
  );
}

function BlockForm({ st, set, day, onClose }: { st: State; set: Setter; day: number; onClose: () => void }) {
  const [staff, setStaff] = useState(STAFF[0].id);
  const [start, setStart] = useState(SHIFTS[1][0]);
  const [mins, setMins] = useState(60);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const times: number[] = [];
  for (const [a, b] of SHIFTS) for (let t = a; t < b; t += STEP) times.push(t);
  const clash = st.appts.filter((a) => a.day === day && a.staff === staff && a.status === "Booked" && overlaps(start, mins, a.start, svcOf(a.svc).mins));
  function save() {
    if (reason.trim().length < 3) return setErr("Add a short reason, for example 'Lunch meeting'.");
    if (!SHIFTS.some(([a, b]) => start >= a && start + mins <= b)) return setErr("The block must sit inside one shift.");
    set((p) => ({ ...p, blocks: [...p.blocks, { id: `b${Date.now()}`, day, staff, start, mins, reason: reason.trim() }] }));
    onClose();
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Block time" className="w-full max-w-[420px] rounded-[12px] bg-white p-5">
        <h2 className="text-[24px] font-semibold" style={serif}>
          Block time on {dayLabel(day)}
        </h2>
        <div className="mt-3 space-y-3 text-[13.5px]">
          <label className="block">
            Who
            <select value={staff} onChange={(e) => setStaff(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-[#d6cfc4] bg-white px-2">
              {STAFF.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              From
              <select value={start} onChange={(e) => setStart(Number(e.target.value))} className="mt-1 h-10 w-full rounded-[8px] border border-[#d6cfc4] bg-white px-2">
                {times.map((t) => (
                  <option key={t} value={t}>
                    {hm(t)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              For
              <select value={mins} onChange={(e) => setMins(Number(e.target.value))} className="mt-1 h-10 w-full rounded-[8px] border border-[#d6cfc4] bg-white px-2">
                {[15, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m < 60 ? `${m} min` : `${m / 60} hr`}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            Reason
            <input value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-[#d6cfc4] px-3" />
          </label>
          {clash.length > 0 && <p className="rounded-[8px] bg-[#fff4d6] p-2.5 text-[13px]">{clash.length === 1 ? `${clash[0].name} is booked in this time.` : `${clash.length} patients are booked in this time.`} Move them first, or they stay on the calendar.</p>}
          {err && <p className="text-[13px] text-[#b42318]">{err}</p>}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="h-10 rounded-full border border-[#d6cfc4] px-4 text-[13.5px]">
            Cancel
          </button>
          <button onClick={save} className="h-10 rounded-full px-5 text-[13.5px] font-semibold text-white" style={{ background: T }}>
            Block time
          </button>
        </div>
      </div>
    </div>
  );
}
