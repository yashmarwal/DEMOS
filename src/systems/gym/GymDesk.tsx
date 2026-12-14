import "@fontsource-variable/instrument-sans";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Search, X } from "lucide-react";
import { SystemBar, SystemFooter } from "../SystemChrome";
import { DAY, FIRST, LAST, fmtDay, fmtTime, pick, rng, today0, useStored } from "../shared";
import { cx, inr } from "@/lib/format";
import { cleanMobile } from "@/kit/inbox";

/* --------------------------------------------------------------- data */

type PlanId = "m8" | "unl" | "q" | "pt";
const PLANS: Record<PlanId, { name: string; price: number; days: number }> = {
  m8: { name: "8 classes / month", price: 6500, days: 30 },
  unl: { name: "Unlimited monthly", price: 9500, days: 30 },
  q: { name: "Unlimited quarterly", price: 25500, days: 90 },
  pt: { name: "PT, 12 sessions", price: 18000, days: 56 },
};
type Member = { id: string; name: string; phone: string; plan: PlanId; joined: number; expiry: number; frozen?: boolean };
type Payment = { id: string; member: string; amount: number; mode: "UPI" | "Cash" | "Card"; at: number; receipt: string };
type CheckIn = { member: string; at: number };
type Trial = { id: string; name: string; phone: string; cls: string; at: number; stage: "Booked" | "Came" | "Joined" | "Not joined"; source: string };
type State = { day: number; members: Member[]; payments: Payment[]; checkins: CheckIn[]; trials: Trial[]; seq: number; sent: { at: number; to: string; n: number; text: string }[] };

function seed(): State {
  const r = rng(43);
  const t0 = today0();
  const members: Member[] = Array.from({ length: 46 }, (_, i) => {
    const plan = pick(r, ["unl", "unl", "unl", "m8", "m8", "q", "pt"] as PlanId[]);
    // spread expiries from 20 days ago to 80 days ahead so every list has entries
    const expiry = t0 + Math.round(-20 + r() * 100) * DAY;
    return { id: `IW-${1040 + i}`, name: `${pick(r, FIRST)} ${pick(r, LAST)}`, phone: `9${Math.floor(r() * 9e8 + 1e8)}`, plan, joined: expiry - PLANS[plan].days * DAY * (1 + Math.floor(r() * 4)), expiry, frozen: r() < 0.04 };
  });
  // a few due today so the front desk has something to do
  members[3].expiry = t0;
  members[11].expiry = t0;
  members[17].expiry = t0 + DAY;
  const checkins: CheckIn[] = [];
  for (let d = 6; d >= 0; d--) {
    const n = d === 0 ? 14 : 26 + Math.floor(r() * 10);
    for (let k = 0; k < n; k++) {
      const hour = pick(r, [6, 6, 7, 7, 7, 8, 9, 11, 17, 18, 18, 19, 19, 20]);
      const at = t0 - d * DAY + hour * 36e5 + Math.floor(r() * 60) * 6e4;
      if (at < Date.now()) checkins.push({ member: members[Math.floor(r() * members.length)].id, at });
    }
  }
  const payments: Payment[] = members
    .filter((m) => m.expiry > t0)
    .slice(0, 20)
    .map((m, i) => ({ id: `p${i}`, member: m.id, amount: PLANS[m.plan].price, mode: pick(r, ["UPI", "UPI", "UPI", "Card", "Cash"] as const), at: m.expiry - PLANS[m.plan].days * DAY + 10 * 36e5, receipt: `IW/26/${String(310 + i).padStart(4, "0")}` }))
    .sort((a, b) => b.at - a.at);
  const trials: Trial[] = [
    ["Rhea Kapoor", "Strength Foundations", 0, "Booked", "Website"],
    ["Tushar Malik", "Conditioning", 0, "Booked", "Instagram"],
    ["Ishaan Bedi", "Hyrox Prep", -1, "Came", "Referral"],
    ["Lata Menon", "Strong at 50+", -1, "Came", "Website"],
    ["Farhan Ali", "Strength Foundations", -2, "Joined", "Google"],
    ["Sanya Gill", "Mobility & Core", -3, "Not joined", "Instagram"],
    ["Dev Anand Rao", "Conditioning", -4, "Joined", "Walk-in"],
    ["Mitali Shah", "Strength Foundations", 1, "Booked", "Website"],
  ].map(([name, cls, d, stage, source], i) => ({ id: `t${i}`, name: name as string, phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`, cls: cls as string, at: t0 + (d as number) * DAY + (i % 2 ? 18.5 : 7) * 36e5, stage: stage as Trial["stage"], source: source as string }));
  return { day: t0, members, payments, checkins, trials, seq: 330, sent: [] };
}

const status = (m: Member) => {
  const d = Math.round((m.expiry - today0()) / DAY);
  if (m.frozen) return { k: "frozen", label: "Frozen", cls: "text-[#5f6368]" };
  if (d < 0) return { k: "overdue", label: `Overdue ${-d}d`, cls: "text-[#b42318]" };
  if (d === 0) return { k: "today", label: "Due today", cls: "text-[#b45309]" };
  if (d <= 7) return { k: "soon", label: `Due in ${d}d`, cls: "text-[#b45309]" };
  return { k: "active", label: "Active", cls: "text-[#1e6b35]" };
};

/* --------------------------------------------------------------- ui bits */

const ink = "#18181b";
const ember = "#C2410C";
const btn = "inline-flex h-10 items-center justify-center gap-1.5 rounded-[6px] px-4 text-[13.5px] font-medium disabled:opacity-40";
const field = "h-10 w-full rounded-[6px] border border-[#dcdad5] bg-white px-3 text-[14px] outline-none focus:border-[#18181b]";
type Tab = "today" | "members" | "fees" | "trials" | "attendance" | "broadcast";

export default function GymDesk() {
  const [s, set, reset] = useStored<State>("phaseline-demo-gym-v1", seed);
  useEffect(() => {
    if (s.day !== today0()) reset();
  }, [s.day, reset]);
  const [tab, setTab] = useState<Tab>("today");
  const [open, setOpen] = useState<string | null>(null);
  const [pay, setPay] = useState<string | null>(null);
  const member = s.members.find((m) => m.id === open) ?? null;

  const tabs: [Tab, string, number?][] = [
    ["today", "Front desk"],
    ["members", "Members", s.members.length],
    ["fees", "Fees", s.members.filter((m) => ["overdue", "today", "soon"].includes(status(m).k)).length],
    ["trials", "Trials", s.trials.filter((t) => t.stage === "Booked" || t.stage === "Came").length],
    ["attendance", "Attendance"],
    ["broadcast", "Broadcast"],
  ];

  return (
    <div className="min-h-dvh bg-[#f4f1ea] text-[#18181b]" style={{ fontFamily: '"Instrument Sans Variable", system-ui, sans-serif' }}>
      <SystemBar title="Gym management" note="Sample front-desk software for Ironwood Studio. Members, fees and check-ins are placeholders." waText="Hi Phaseline, I saw the gym management demo and want this for my gym." />
      <header className="border-b border-[#e2ded5] bg-white">
        <div className="mx-auto flex max-w-[1300px] items-center gap-6 px-4 sm:px-6">
          <p className="py-3 text-[15px] font-semibold whitespace-nowrap">
            Ironwood <span className="font-normal text-[#6b6760]">Front desk</span>
          </p>
          <nav className="no-scrollbar -mb-px flex overflow-x-auto">
            {tabs.map(([id, label, n]) => (
              <button key={id} onClick={() => setTab(id)} className={cx("border-b-2 px-3 py-3.5 text-[13.5px] whitespace-nowrap", tab === id ? "border-[#C2410C] font-semibold" : "border-transparent text-[#6b6760] hover:text-[#18181b]")}>
                {label}
                {n ? <span className="ml-1.5 text-[12px] text-[#9a958c]">{n}</span> : null}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1300px] px-4 py-6 sm:px-6">
        {tab === "today" && <Today s={s} set={set} openMember={setOpen} pay={setPay} />}
        {tab === "members" && <Members s={s} openMember={setOpen} set={set} />}
        {tab === "fees" && <Fees s={s} pay={setPay} openMember={setOpen} />}
        {tab === "trials" && <Trials s={s} set={set} />}
        {tab === "attendance" && <Attendance s={s} />}
        {tab === "broadcast" && <Broadcast s={s} set={set} />}
      </main>
      {member && <MemberSheet m={member} s={s} onClose={() => setOpen(null)} onPay={() => setPay(member.id)} set={set} />}
      {pay && <PayModal m={s.members.find((m) => m.id === pay)!} seq={s.seq} onClose={() => setPay(null)} onDone={(p) => {
        set((st) => ({
          ...st,
          seq: st.seq + 1,
          payments: [p, ...st.payments],
          members: st.members.map((m) => (m.id === p.member ? { ...m, frozen: false, expiry: Math.max(m.expiry, today0()) + PLANS[m.plan].days * DAY } : m)),
        }));
      }} />}
      <SystemFooter>
        <button onClick={reset} className="underline underline-offset-2">
          Reset sample data
        </button>
      </SystemFooter>
    </div>
  );
}

const Panel = ({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={cx("rounded-[8px] border border-[#e2ded5] bg-white", className)}>
    <div className="flex items-center justify-between border-b border-[#efece5] px-4 py-3">
      <h2 className="text-[14px] font-semibold">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

/* --------------------------------------------------------------- today */

function Today({ s, set, openMember, pay }: { s: State; set: (fn: (p: State) => State) => void; openMember: (id: string) => void; pay: (id: string) => void }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string; id?: string } | null>(null);
  const t0 = today0();
  const todays = s.checkins.filter((c) => c.at >= t0).sort((a, b) => b.at - a.at);
  const due = s.members.filter((m) => ["overdue", "today"].includes(status(m).k)).sort((a, b) => a.expiry - b.expiry);
  const trialsToday = s.trials.filter((t) => t.at >= t0 && t.at < t0 + DAY);
  const collected = s.payments.filter((p) => p.at >= t0).reduce((a, p) => a + p.amount, 0);

  function checkIn(e: FormEvent) {
    e.preventDefault();
    const q = code.trim().toUpperCase();
    if (!q) return;
    const digits = q.replace(/\D/g, "");
    const m = s.members.find((x) => x.id === q || x.id === `IW-${q}` || (digits.length >= 4 && x.phone.endsWith(digits)));
    if (!m) return setMsg({ ok: false, text: `No member with code or number "${code.trim()}".` });
    const st = status(m);
    if (st.k === "overdue") return setMsg({ ok: false, text: `${m.name}: membership ended ${fmtDay(m.expiry)}. Collect the renewal before entry.`, id: m.id });
    if (st.k === "frozen") return setMsg({ ok: false, text: `${m.name}: membership is frozen. Unfreeze from their profile first.`, id: m.id });
    if (todays.some((c) => c.member === m.id)) return setMsg({ ok: true, text: `${m.name} already checked in today at ${fmtTime(todays.find((c) => c.member === m.id)!.at)}.` });
    set((p) => ({ ...p, checkins: [...p.checkins, { member: m.id, at: Date.now() }] }));
    setMsg({ ok: true, text: `${m.name} checked in. ${st.k === "today" ? "Membership ends today, remind them at the desk." : `${PLANS[m.plan].name}, valid till ${fmtDay(m.expiry)}.`}` });
    setCode("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <section className="rounded-[8px] bg-[#18181b] p-5 text-white">
          <h2 className="text-[15px] font-semibold">Check in</h2>
          <p className="text-[13px] text-white/60">Member code, or the last 4 digits of their mobile. A real build also scans the QR on the member's phone.</p>
          <form onSubmit={checkIn} className="mt-3 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="IW-1043 or 4512" aria-label="Member code or mobile" className="h-12 flex-1 rounded-[6px] bg-white px-4 font-mono text-[16px] text-[#18181b] outline-none" autoFocus />
            <button className={cx(btn, "h-12 px-6")} style={{ background: ember }}>
              Check in
            </button>
          </form>
          {msg && (
            <p className={cx("mt-3 rounded-[6px] px-3 py-2 text-[13.5px]", msg.ok ? "bg-white/10" : "bg-[#7f1d1d]")}>
              {msg.text}
              {msg.id && !msg.ok && (
                <button onClick={() => (status(s.members.find((m) => m.id === msg.id)!).k === "overdue" ? pay(msg.id!) : openMember(msg.id!))} className="ml-2 underline underline-offset-2">
                  {status(s.members.find((m) => m.id === msg.id)!).k === "overdue" ? "Collect fee" : "Open profile"}
                </button>
              )}
            </p>
          )}
          <p className="mt-3 text-[12px] text-white/50">Try {s.members[0].id}, or {s.members[3].id} who is due today.</p>
        </section>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-[#e2ded5] bg-[#e2ded5] sm:grid-cols-4">
          {[
            ["In today", todays.length],
            ["Fees to collect", due.length],
            ["Collected today", inr(collected)],
            ["Trials today", trialsToday.length],
          ].map(([l, v]) => (
            <div key={l} className="bg-white p-4">
              <p className="text-[12.5px] text-[#6b6760]">{l}</p>
              <p className="mt-1 text-[24px] font-semibold tabular-nums">{v}</p>
            </div>
          ))}
        </div>

        <Panel title="Collect at the desk" aside={<span className="text-[12px] text-[#6b6760]">overdue and due today</span>}>
          <ul>
            {due.map((m) => (
              <li key={m.id} className="flex items-center gap-3 border-b border-[#f2efe9] px-4 py-2.5 text-[13.5px] last:border-0">
                <button onClick={() => openMember(m.id)} className="min-w-0 flex-1 text-left">
                  <span className="font-medium">{m.name}</span> <span className="font-mono text-[12px] text-[#9a958c]">{m.id}</span>
                  <span className="block text-[12.5px] text-[#6b6760]">{PLANS[m.plan].name}</span>
                </button>
                <span className={cx("text-[12.5px]", status(m).cls)}>{status(m).label}</span>
                <button onClick={() => pay(m.id)} className={cx(btn, "h-8 border border-[#dcdad5] px-3 text-[12.5px]")}>
                  Collect {inr(PLANS[m.plan].price)}
                </button>
              </li>
            ))}
            {!due.length && <li className="px-4 py-6 text-[13px] text-[#6b6760]">Nothing to collect today.</li>}
          </ul>
        </Panel>
      </div>
      <div className="space-y-5">
        <Panel title="Checked in today">
          <ul className="max-h-[360px] overflow-y-auto">
            {todays.map((c, i) => {
              const m = s.members.find((x) => x.id === c.member);
              return (
                <li key={i} className="flex justify-between border-b border-[#f2efe9] px-4 py-2 text-[13px] last:border-0">
                  <button onClick={() => m && openMember(m.id)} className="truncate text-left">
                    {m?.name}
                  </button>
                  <span className="text-[#6b6760] tabular-nums">{fmtTime(c.at)}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Trials today">
          <ul>
            {trialsToday.map((t) => (
              <li key={t.id} className="border-b border-[#f2efe9] px-4 py-2.5 text-[13px] last:border-0">
                <span className="font-medium">{t.name}</span> <span className="text-[#6b6760]">· {fmtTime(t.at)}</span>
                <span className="block text-[12.5px] text-[#6b6760]">
                  {t.cls}, from {t.source}
                </span>
              </li>
            ))}
            {!trialsToday.length && <li className="px-4 py-5 text-[13px] text-[#6b6760]">No trials booked today.</li>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- members */

function Members({ s, openMember, set }: { s: State; openMember: (id: string) => void; set: (fn: (p: State) => State) => void }) {
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState<PlanId | "">("");
  const [st, setSt] = useState("");
  const [adding, setAdding] = useState(false);
  const list = s.members.filter((m) => (!q.trim() || `${m.name} ${m.id} ${m.phone}`.toLowerCase().includes(q.trim().toLowerCase())) && (!plan || m.plan === plan) && (!st || status(m).k === st || (st === "due" && ["today", "soon"].includes(status(m).k))));
  const lastVisit = (id: string) => s.checkins.filter((c) => c.member === id).reduce((a, c) => Math.max(a, c.at), 0);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-[#9a958c]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, code or mobile" className={cx(field, "pl-9")} />
        </label>
        <select value={plan} onChange={(e) => setPlan(e.target.value as PlanId | "")} className={cx(field, "w-auto")}>
          <option value="">All plans</option>
          {(Object.keys(PLANS) as PlanId[]).map((p) => (
            <option key={p} value={p}>
              {PLANS[p].name}
            </option>
          ))}
        </select>
        <select value={st} onChange={(e) => setSt(e.target.value)} className={cx(field, "w-auto")}>
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="due">Due this week</option>
          <option value="overdue">Overdue</option>
          <option value="frozen">Frozen</option>
        </select>
        <button onClick={() => setAdding(true)} className={cx(btn, "text-white")} style={{ background: ink }}>
          Add member
        </button>
      </div>
      <div className="mt-3 overflow-x-auto rounded-[8px] border border-[#e2ded5] bg-white">
        <table className="w-full min-w-[720px] text-[13.5px]">
          <thead className="text-left text-[12px] text-[#6b6760]">
            <tr className="border-b border-[#efece5]">
              {["Member", "Plan", "Valid till", "Status", "Last visit", "Visits, 7 days"].map((h) => (
                <th key={h} className="px-4 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((m) => {
              const lv = lastVisit(m.id);
              const v7 = s.checkins.filter((c) => c.member === m.id && c.at > Date.now() - 7 * DAY).length;
              return (
                <tr key={m.id} onClick={() => openMember(m.id)} className="cursor-pointer border-b border-[#f2efe9] last:border-0 hover:bg-[#faf9f6]">
                  <td className="px-4 py-2.5">
                    <span className="font-medium">{m.name}</span>
                    <span className="block font-mono text-[12px] text-[#9a958c]">{m.id}</span>
                  </td>
                  <td className="px-4 py-2.5">{PLANS[m.plan].name}</td>
                  <td className="px-4 py-2.5 tabular-nums">{fmtDay(m.expiry)}</td>
                  <td className={cx("px-4 py-2.5", status(m).cls)}>{status(m).label}</td>
                  <td className="px-4 py-2.5 text-[#6b6760]">{lv ? fmtDay(lv) : "Not in 7 days"}</td>
                  <td className="px-4 py-2.5 tabular-nums">{v7}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <p className="px-4 py-8 text-center text-[13px] text-[#6b6760]">No members match.</p>}
      </div>
      {adding && (
        <AddMember
          onClose={() => setAdding(false)}
          onAdd={(m) => {
            set((p) => ({ ...p, members: [m, ...p.members] }));
            setAdding(false);
            openMember(m.id);
          }}
          nextId={`IW-${1040 + s.members.length + 1}`}
        />
      )}
    </>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/35" onClick={onClose} aria-label="Close" />
      <div className="sheet-in relative max-h-[90dvh] w-full max-w-[520px] overflow-y-auto rounded-t-[12px] bg-white p-5 sm:rounded-[10px]">
        <div className="mb-4 flex items-start justify-between">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="p-1">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function AddMember({ onClose, onAdd, nextId }: { onClose: () => void; onAdd: (m: Member) => void; nextId: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState<PlanId>("unl");
  const [err, setErr] = useState("");
  return (
    <Sheet title="Add member" onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const p = cleanMobile(phone);
          if (name.trim().length < 2) return setErr("Add the member's name.");
          if (!p) return setErr("Add a 10-digit mobile number.");
          // starts unpaid: expiry today, so the desk collects the first fee
          onAdd({ id: nextId, name: name.trim(), phone: p, plan, joined: Date.now(), expiry: today0() });
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={field} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile" inputMode="tel" className={field} />
        <select value={plan} onChange={(e) => setPlan(e.target.value as PlanId)} className={field}>
          {(Object.keys(PLANS) as PlanId[]).map((p) => (
            <option key={p} value={p}>
              {PLANS[p].name}, {inr(PLANS[p].price)}
            </option>
          ))}
        </select>
        {err && <p className="text-[13px] text-[#b42318]">{err}</p>}
        <p className="text-[12.5px] text-[#6b6760]">Member code {nextId}. Collect the first fee from their profile to start the membership.</p>
        <button className={cx(btn, "w-full text-white")} style={{ background: ink }}>
          Add member
        </button>
      </form>
    </Sheet>
  );
}

function MemberSheet({ m, s, onClose, onPay, set }: { m: Member; s: State; onClose: () => void; onPay: () => void; set: (fn: (p: State) => State) => void }) {
  const pays = s.payments.filter((p) => p.member === m.id);
  const visits = s.checkins.filter((c) => c.member === m.id).sort((a, b) => b.at - a.at);
  const st = status(m);
  const remind = `Hi ${m.name.split(" ")[0]}, your Ironwood ${PLANS[m.plan].name} membership ${st.k === "overdue" ? `ended on ${fmtDay(m.expiry)}` : `ends on ${fmtDay(m.expiry)}`}. Renew for ${inr(PLANS[m.plan].price)} at the desk or reply here for a UPI link.`;
  return (
    <Sheet title={m.name} onClose={onClose}>
      <dl className="grid grid-cols-[120px_1fr] gap-y-1.5 text-[13.5px]">
        <dt className="text-[#6b6760]">Code</dt>
        <dd className="font-mono">{m.id}</dd>
        <dt className="text-[#6b6760]">Mobile</dt>
        <dd>+91 {m.phone}</dd>
        <dt className="text-[#6b6760]">Plan</dt>
        <dd>{PLANS[m.plan].name}</dd>
        <dt className="text-[#6b6760]">Valid till</dt>
        <dd>
          {fmtDay(m.expiry)} <span className={st.cls}>· {st.label}</span>
        </dd>
        <dt className="text-[#6b6760]">Visits</dt>
        <dd>{visits.length} in the last 7 days</dd>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={onPay} className={cx(btn, "text-white")} style={{ background: ember }}>
          Record payment
        </button>
        <a href={`https://wa.me/91${m.phone}?text=${encodeURIComponent(remind)}`} target="_blank" rel="noopener noreferrer" className={cx(btn, "border border-[#dcdad5]")}>
          WhatsApp reminder
        </a>
        <button onClick={() => set((p) => ({ ...p, members: p.members.map((x) => (x.id === m.id ? { ...x, frozen: !x.frozen } : x)) }))} className={cx(btn, "border border-[#dcdad5]")}>
          {m.frozen ? "Unfreeze" : "Freeze"}
        </button>
      </div>
      <p className="mt-3 rounded-[6px] bg-[#f4f1ea] p-3 text-[12.5px] text-[#4a4741]">{remind}</p>
      <h3 className="mt-5 text-[13px] font-semibold">Payments</h3>
      <ul className="mt-1 text-[13px]">
        {pays.map((p) => (
          <li key={p.id} className="flex justify-between border-b border-[#f2efe9] py-2">
            <span>
              {fmtDay(p.at)} · {p.mode} <span className="font-mono text-[11.5px] text-[#9a958c]">{p.receipt}</span>
            </span>
            <span className="tabular-nums">{inr(p.amount)}</span>
          </li>
        ))}
        {!pays.length && <li className="py-2 text-[#6b6760]">No payments recorded in this demo.</li>}
      </ul>
    </Sheet>
  );
}

function PayModal({ m, seq, onClose, onDone }: { m: Member; seq: number; onClose: () => void; onDone: (p: Payment) => void }) {
  const [mode, setMode] = useState<Payment["mode"]>("UPI");
  const [amount, setAmount] = useState(PLANS[m.plan].price);
  const [done, setDone] = useState<Payment | null>(null);
  const [fixedExpiry, setFixedExpiry] = useState(0);
  const newExpiry = fixedExpiry || Math.max(m.expiry, today0()) + PLANS[m.plan].days * DAY;
  if (done)
    return (
      <Sheet title="Payment recorded" onClose={onClose}>
        <div className="rounded-[6px] border border-dashed border-[#cfcac0] p-4 font-mono text-[13px]">
          <p className="text-center font-semibold">IRONWOOD STUDIO</p>
          <p className="text-center text-[11.5px] text-[#6b6760]">Sector 43, Gurugram · GSTIN 06ABCDE1234F1Z2 (sample)</p>
          <div className="mt-3 space-y-1">
            <p>Receipt {done.receipt}</p>
            <p>{new Date(done.at).toLocaleString("en-IN")}</p>
            <p>
              {m.name} ({m.id})
            </p>
            <p>{PLANS[m.plan].name}</p>
            <p>Valid till {fmtDay(newExpiry)}</p>
            <p className="border-t border-dashed border-[#cfcac0] pt-1">
              Paid {inr(done.amount)} by {done.mode} (incl. 18% GST {inr(done.amount - done.amount / 1.18)})
            </p>
          </div>
        </div>
        <a href={`https://wa.me/91${m.phone}?text=${encodeURIComponent(`Thank you ${m.name.split(" ")[0]}. Received ${inr(done.amount)} for ${PLANS[m.plan].name}, valid till ${fmtDay(newExpiry)}. Receipt ${done.receipt}.`)}`} target="_blank" rel="noopener noreferrer" className={cx(btn, "mt-4 w-full text-white")} style={{ background: ink }}>
          Send receipt on WhatsApp
        </a>
      </Sheet>
    );
  return (
    <Sheet title={`Collect from ${m.name}`} onClose={onClose}>
      <p className="text-[13.5px] text-[#6b6760]">
        {PLANS[m.plan].name}. Renews to {fmtDay(newExpiry)}.
      </p>
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!(amount > 0)) return;
          const p: Payment = { id: `p${Date.now()}`, member: m.id, amount, mode, at: Date.now(), receipt: `IW/26/${String(seq + 1).padStart(4, "0")}` };
          setFixedExpiry(newExpiry);
          onDone(p);
          setDone(p);
        }}
      >
        <div className="grid grid-cols-3 gap-2">
          {(["UPI", "Cash", "Card"] as const).map((x) => (
            <button type="button" key={x} onClick={() => setMode(x)} aria-pressed={mode === x} className={cx("h-11 rounded-[6px] border text-[14px]", mode === x ? "border-[#18181b] bg-[#18181b] text-white" : "border-[#dcdad5]")}>
              {x}
            </button>
          ))}
        </div>
        <label className="block text-[13px] text-[#6b6760]">
          Amount (₹, incl. GST)
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className={cx(field, "mt-1 text-[#18181b]")} />
        </label>
        <button className={cx(btn, "w-full text-white")} style={{ background: ember }}>
          Record {inr(amount || 0)}
        </button>
      </form>
    </Sheet>
  );
}

/* --------------------------------------------------------------- fees */

function Fees({ s, pay, openMember }: { s: State; pay: (id: string) => void; openMember: (id: string) => void }) {
  const t0 = today0();
  const groups: [string, Member[]][] = [
    ["Overdue", s.members.filter((m) => status(m).k === "overdue").sort((a, b) => a.expiry - b.expiry)],
    ["Due today", s.members.filter((m) => status(m).k === "today")],
    ["Due in the next 7 days", s.members.filter((m) => status(m).k === "soon").sort((a, b) => a.expiry - b.expiry)],
  ];
  const month = s.payments.filter((p) => p.at > t0 - 30 * DAY);
  const byMode = (["UPI", "Card", "Cash"] as const).map((k) => [k, month.filter((p) => p.mode === k).reduce((a, p) => a + p.amount, 0)] as const);
  const total = month.reduce((a, p) => a + p.amount, 0);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        {groups.map(([title, list]) => (
          <Panel key={title} title={`${title} · ${list.length}`} aside={<span className="text-[12.5px] text-[#6b6760] tabular-nums">{inr(list.reduce((a, m) => a + PLANS[m.plan].price, 0))}</span>}>
            <ul>
              {list.map((m) => (
                <li key={m.id} className="flex items-center gap-3 border-b border-[#f2efe9] px-4 py-2.5 text-[13.5px] last:border-0">
                  <button onClick={() => openMember(m.id)} className="min-w-0 flex-1 text-left">
                    {m.name} <span className="text-[12.5px] text-[#6b6760]">· {PLANS[m.plan].name} · {fmtDay(m.expiry)}</span>
                  </button>
                  <a href={`https://wa.me/91${m.phone}?text=${encodeURIComponent(`Hi ${m.name.split(" ")[0]}, your Ironwood membership ${title === "Overdue" ? "ended" : "ends"} on ${fmtDay(m.expiry)}. Renew for ${inr(PLANS[m.plan].price)} at the desk or reply for a UPI link.`)}`} target="_blank" rel="noopener noreferrer" className="text-[12.5px] underline underline-offset-2">
                    Remind
                  </a>
                  <button onClick={() => pay(m.id)} className={cx(btn, "h-8 border border-[#dcdad5] px-3 text-[12.5px]")}>
                    Collect
                  </button>
                </li>
              ))}
              {!list.length && <li className="px-4 py-5 text-[13px] text-[#6b6760]">None.</li>}
            </ul>
          </Panel>
        ))}
      </div>
      <Panel title="Collected, last 30 days" className="self-start">
        <div className="p-4">
          <p className="text-[28px] font-semibold tabular-nums">{inr(total)}</p>
          <ul className="mt-3 space-y-2 text-[13px]">
            {byMode.map(([k, v]) => (
              <li key={k}>
                <div className="flex justify-between">
                  <span>{k}</span>
                  <span className="tabular-nums">{inr(v)}</span>
                </div>
                <div className="mt-1 h-1.5 bg-[#f2efe9]">
                  <div className="h-full" style={{ width: `${total ? (v / total) * 100 : 0}%`, background: ember }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12.5px] text-[#6b6760]">A live build sends reminders on WhatsApp automatically 3 days before and on the due date, and takes UPI through a payment link.</p>
        </div>
      </Panel>
    </div>
  );
}

/* --------------------------------------------------------------- trials */

function Trials({ s, set }: { s: State; set: (fn: (p: State) => State) => void }) {
  const cols: Trial["stage"][] = ["Booked", "Came", "Joined", "Not joined"];
  const move = (id: string, stage: Trial["stage"]) => set((p) => ({ ...p, trials: p.trials.map((t) => (t.id === id ? { ...t, stage } : t)) }));
  const joined = s.trials.filter((t) => t.stage === "Joined").length;
  const decided = s.trials.filter((t) => t.stage === "Joined" || t.stage === "Not joined").length;
  return (
    <>
      <p className="mb-4 text-[13.5px] text-[#6b6760]">
        Free sessions booked from the website land here. {decided ? `${joined} of ${decided} who came and decided have joined.` : ""}
      </p>
      <div className="grid gap-4 md:grid-cols-4">
        {cols.map((c) => (
          <section key={c} className="rounded-[8px] bg-[#ebe7de] p-2">
            <h2 className="px-2 py-1.5 text-[13px] font-semibold">
              {c} <span className="font-normal text-[#6b6760]">{s.trials.filter((t) => t.stage === c).length}</span>
            </h2>
            <ul className="space-y-2">
              {s.trials
                .filter((t) => t.stage === c)
                .map((t) => (
                  <li key={t.id} className="rounded-[6px] bg-white p-3 text-[13px]">
                    <p className="font-medium">{t.name}</p>
                    <p className="text-[12.5px] text-[#6b6760]">
                      {t.cls} · {fmtDay(t.at)} {fmtTime(t.at)}
                    </p>
                    <p className="text-[12px] text-[#9a958c]">from {t.source}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {cols
                        .filter((x) => x !== c)
                        .map((x) => (
                          <button key={x} onClick={() => move(t.id, x)} className="rounded-[4px] border border-[#e2ded5] px-2 py-0.5 text-[11.5px] hover:border-[#18181b]">
                            {x}
                          </button>
                        ))}
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

/* --------------------------------------------------------------- attendance */

function Attendance({ s }: { s: State }) {
  const t0 = today0();
  const hours = Array.from({ length: 16 }, (_, i) => i + 6);
  const days = Array.from({ length: 7 }, (_, i) => t0 - (6 - i) * DAY);
  const grid = days.map((d) => hours.map((h) => s.checkins.filter((c) => c.at >= d + h * 36e5 && c.at < d + (h + 1) * 36e5).length));
  const max = Math.max(1, ...grid.flat());
  const perDay = days.map((d) => s.checkins.filter((c) => c.at >= d && c.at < d + DAY).length);
  const absent = s.members.filter((m) => status(m).k !== "overdue" && !m.frozen && !s.checkins.some((c) => c.member === m.id && c.at > Date.now() - 7 * DAY));
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="When members come in" aside={<span className="text-[12px] text-[#6b6760]">check-ins per hour, last 7 days</span>} className="lg:col-span-2">
        <div className="overflow-x-auto p-4">
          <table className="text-[11.5px]">
            <thead>
              <tr>
                <th />
                {hours.map((h) => (
                  <th key={h} className="w-9 pb-1 font-normal text-[#9a958c]">
                    {h > 12 ? h - 12 : h}
                    {h >= 12 ? "p" : "a"}
                  </th>
                ))}
                <th className="pl-3 text-right font-normal text-[#9a958c]">Total</th>
              </tr>
            </thead>
            <tbody>
              {grid.map((row, i) => (
                <tr key={i}>
                  <td className="pr-3 whitespace-nowrap text-[#6b6760]">{i === 6 ? "Today" : new Date(days[i]).toLocaleDateString("en-IN", { weekday: "short" })}</td>
                  {row.map((n, j) => (
                    <td key={j} className="p-0.5">
                      <div title={`${n} check-ins`} className="h-7 w-8 rounded-[3px]" style={{ background: n ? `rgba(194,65,12,${0.12 + (n / max) * 0.88})` : "#f2efe9" }} />
                    </td>
                  ))}
                  <td className="pl-3 text-right tabular-nums">{perDay[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[12.5px] text-[#6b6760]">Mornings from 6 to 8 and evenings from 6 to 8 are the busy hours. Staff the floor and schedule classes around them.</p>
        </div>
      </Panel>
      <Panel title={`Not seen in 7 days · ${absent.length}`}>
        <ul className="max-h-[420px] overflow-y-auto">
          {absent.map((m) => (
            <li key={m.id} className="flex items-center justify-between border-b border-[#f2efe9] px-4 py-2 text-[13px] last:border-0">
              <span>{m.name}</span>
              <a href={`https://wa.me/91${m.phone}?text=${encodeURIComponent(`Hi ${m.name.split(" ")[0]}, we've missed you at Ironwood this week. Want us to book you into a class?`)}`} target="_blank" rel="noopener noreferrer" className="text-[12.5px] underline underline-offset-2">
                Message
              </a>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* --------------------------------------------------------------- broadcast */

const AUDIENCES = [
  { id: "all", label: "All active members", f: (m: Member) => status(m).k !== "overdue" && !m.frozen },
  { id: "due", label: "Fees due this week", f: (m: Member) => ["today", "soon"].includes(status(m).k) },
  { id: "overdue", label: "Overdue", f: (m: Member) => status(m).k === "overdue" },
  { id: "pt", label: "Personal training clients", f: (m: Member) => m.plan === "pt" },
] as const;
const TEMPLATES = [
  "Hi {name}, the studio is closed on Sunday for floor maintenance. Saturday classes run as usual.",
  "Hi {name}, our Hyrox simulation is on the 28th at 7 AM. Reply YES to book a slot.",
  "Hi {name}, bring a friend this week and their first session is free.",
];

function Broadcast({ s, set }: { s: State; set: (fn: (p: State) => State) => void }) {
  const [aud, setAud] = useState<(typeof AUDIENCES)[number]["id"]>("all");
  const [text, setText] = useState(TEMPLATES[0]);
  const [ok, setOk] = useState(false);
  const recipients = useMemo(() => s.members.filter(AUDIENCES.find((a) => a.id === aud)!.f), [s.members, aud]);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="New message" className="lg:col-span-2">
        <form
          className="space-y-4 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim() || !recipients.length) return;
            set((p) => ({ ...p, sent: [{ at: Date.now(), to: AUDIENCES.find((a) => a.id === aud)!.label, n: recipients.length, text: text.trim() }, ...p.sent] }));
            setOk(true);
            setTimeout(() => setOk(false), 3000);
          }}
        >
          <fieldset>
            <legend className="text-[13px] text-[#6b6760]">Send to</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {AUDIENCES.map((a) => (
                <button type="button" key={a.id} onClick={() => setAud(a.id)} aria-pressed={aud === a.id} className={cx("rounded-[6px] border px-3 py-2 text-[13px]", aud === a.id ? "border-[#18181b] bg-[#18181b] text-white" : "border-[#dcdad5] bg-white")}>
                  {a.label} <span className="opacity-60">{s.members.filter(a.f).length}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-[13px] text-[#6b6760]">
            Message. {"{name}"} becomes each member's first name.
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className={cx(field, "mt-1 h-auto py-2 text-[#18181b]")} />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map((t, i) => (
              <button type="button" key={i} onClick={() => setText(t)} className="rounded-[4px] border border-[#dcdad5] px-2.5 py-1 text-[12px]">
                Template {i + 1}
              </button>
            ))}
          </div>
          <button className={cx(btn, "text-white")} style={{ background: ember }} disabled={!recipients.length}>
            Queue for {recipients.length} members
          </button>
          {ok && <p className="text-[13px] text-[#1e6b35]">Queued. In a live build these go out through the WhatsApp Business API, one by one, with opt-outs respected. Nothing is sent from this demo.</p>}
        </form>
      </Panel>
      <div className="space-y-5">
        <Panel title="Preview">
          <p className="m-4 rounded-[8px] rounded-tl-[2px] bg-[#e7f6e9] p-3 text-[13.5px]">{text.replace("{name}", recipients[0]?.name.split(" ")[0] ?? "Aarav")}</p>
        </Panel>
        <Panel title="Sent earlier">
          <ul>
            {s.sent.map((x, i) => (
              <li key={i} className="border-b border-[#f2efe9] px-4 py-2.5 text-[12.5px] last:border-0">
                <span className="font-medium">
                  {x.to}, {x.n}
                </span>{" "}
                <span className="text-[#6b6760]">· {fmtTime(x.at)}</span>
                <span className="block truncate text-[#6b6760]">{x.text}</span>
              </li>
            ))}
            {!s.sent.length && <li className="px-4 py-4 text-[13px] text-[#6b6760]">Nothing queued yet.</li>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
