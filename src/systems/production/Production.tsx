import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { SystemBar, SystemFooter } from "../SystemChrome";
import { DAY, fmtDay, fmtTime, today0, useStored } from "../shared";
import { cx, num } from "@/lib/format";

const STAGES = ["Cutting", "Stitching", "Checking", "Finishing", "Packing", "Dispatched"] as const;
type Stage = (typeof STAGES)[number];
const LINES = ["Line A", "Line B", "Line C", "Cutting table", "Finishing"];
/** Working days a stage usually takes for an order of about 2,000 pieces. Used to flag risk. */
const DAYS_PER_STAGE: Record<Stage, number> = { Cutting: 1, Stitching: 4, Checking: 1, Finishing: 1, Packing: 1, Dispatched: 0 };

type Job = { id: string; po: string; buyer: string; style: string; qty: number; due: number; stage: Stage; done: number; line: string; hold?: string };
type Entry = { at: number; job: string; stage: Stage; pcs: number; line: string; rejects: number };
type State = { day: number; jobs: Job[]; log: Entry[] };

function seed(): State {
  const t = today0();
  const J = (id: string, po: string, buyer: string, style: string, qty: number, dueIn: number, stage: Stage, done: number, line: string, hold?: string): Job => ({ id, po, buyer, style, qty, due: t + dueIn * DAY, stage, done, line, hold });
  const jobs = [
    J("JC-2611", "PO 48817", "Sample Apparel GmbH", "NK-T01 Crew tee, 180 GSM", 4800, 9, "Stitching", 2950, "Line A"),
    J("JC-2612", "PO 48818", "Sample Apparel GmbH", "NK-P02 Pique polo", 2400, 6, "Stitching", 860, "Line B"),
    J("JC-2614", "PO 7731", "Sample Retail Ltd", "NK-H03 Hoodie, 320 GSM", 1200, 3, "Checking", 520, "Finishing"),
    J("JC-2615", "PO 7732", "Sample Retail Ltd", "NK-J04 Jogger", 1500, 14, "Cutting", 900, "Cutting table"),
    J("JC-2608", "PO 3390", "Sample Sports Co", "NK-T05 Dry-fit tee", 3600, 1, "Packing", 2100, "Finishing"),
    J("JC-2606", "PO 3388", "Sample Sports Co", "NK-S06 Track shorts", 2000, -1, "Finishing", 1640, "Finishing", "Waiting for drawcords from supplier"),
    J("JC-2617", "PO 1120", "Sample Kids Wear", "NK-K07 Kids tee, printed", 6000, 21, "Cutting", 0, "Cutting table"),
    J("JC-2604", "PO 3381", "Sample Sports Co", "NK-T05 Dry-fit tee", 3000, -3, "Dispatched", 3000, "Finishing"),
    J("JC-2613", "PO 2210", "Sample Basics", "NK-V08 Ribbed vest", 2800, 5, "Stitching", 2600, "Line C"),
    J("JC-2616", "PO 2211", "Sample Basics", "NK-L09 Long-sleeve tee", 2200, 12, "Cutting", 2200, "Cutting table"),
  ];
  const log: Entry[] = [];
  const now = Date.now();
  const add = (h: number, job: string, stage: Stage, pcs: number, line: string, rejects = 0) => {
    const at = t + h * 36e5;
    if (at < now) log.push({ at, job, stage, pcs, line, rejects });
  };
  for (let d = 5; d >= 1; d--) {
    const base = t - d * DAY;
    log.push({ at: base + 13 * 36e5, job: "JC-2611", stage: "Stitching", pcs: 520 + d * 17, line: "Line A", rejects: 6 }, { at: base + 13 * 36e5, job: "JC-2612", stage: "Stitching", pcs: 310 + d * 11, line: "Line B", rejects: 4 }, { at: base + 13 * 36e5, job: "JC-2613", stage: "Stitching", pcs: 430 - d * 9, line: "Line C", rejects: 3 });
  }
  add(10, "JC-2611", "Stitching", 260, "Line A", 2);
  add(10, "JC-2612", "Stitching", 140, "Line B", 1);
  add(11, "JC-2613", "Stitching", 210, "Line C", 4);
  add(11, "JC-2615", "Cutting", 450, "Cutting table");
  return { day: t, jobs, log: log.sort((a, b) => b.at - a.at) };
}

function risk(j: Job) {
  const t = today0();
  if (j.stage === "Dispatched") return { k: "done", label: "Dispatched", cls: "text-[#5f6368]" };
  const daysLeft = Math.round((j.due - t) / DAY);
  const i = STAGES.indexOf(j.stage);
  const remaining = STAGES.slice(i, 5).reduce((a, s) => a + DAYS_PER_STAGE[s], 0) * (1 - (j.done / j.qty) * 0.5);
  if (daysLeft < 0) return { k: "late", label: `Late ${-daysLeft}d`, cls: "text-white bg-[#b42318]" };
  if (j.hold) return { k: "hold", label: "On hold", cls: "text-[#7a2e0e] bg-[#fde7d9]" };
  if (remaining > daysLeft) return { k: "risk", label: "At risk", cls: "text-[#7a4a00] bg-[#fff1c2]" };
  return { k: "ok", label: `${daysLeft}d to ship`, cls: "text-[#2f5f3a]" };
}

const mono = { fontFamily: '"IBM Plex Mono", ui-monospace, monospace' };
type Tab = "board" | "output" | "buyers";

export default function Production() {
  const [s, set, reset] = useStored<State>("phaseline-demo-production-v1", seed);
  useEffect(() => {
    if (s.day !== today0()) reset();
  }, [s.day, reset]);
  const [tab, setTab] = useState<Tab>("board");
  const [sel, setSel] = useState<string | null>(null);
  const job = s.jobs.find((j) => j.id === sel) ?? null;
  const flagged = s.jobs.filter((j) => ["late", "risk", "hold"].includes(risk(j).k));

  return (
    <div className="min-h-dvh bg-[#eef0f2] text-[#14171a]" style={{ fontFamily: '"IBM Plex Sans Variable", system-ui, sans-serif' }}>
      <SystemBar title="Production tracker" note="Sample for a knitwear unit. Job cards, daily output and late orders. Orders and buyers are placeholders." waText="Hi Phaseline, I saw the production tracker demo and want one for my factory." />
      <header className="border-b border-[#d5d9de] bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 px-4 sm:px-6">
          <p className="py-3 text-[14px] font-semibold">
            Northline Knitwear <span className="font-normal text-[#5b6470]">· Unit 2, Tiruppur</span>
          </p>
          <nav className="-mb-px flex">
            {(
              [
                ["board", "Job board"],
                ["output", "Daily output"],
                ["buyers", "Buyer status"],
              ] as const
            ).map(([id, l]) => (
              <button key={id} onClick={() => setTab(id)} className={cx("border-b-2 px-3 py-3 text-[13.5px]", tab === id ? "border-[#14171a] font-semibold" : "border-transparent text-[#5b6470]")}>
                {l}
              </button>
            ))}
          </nav>
          <p className="ml-auto py-2 text-[12.5px] text-[#5b6470]">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
      </header>

      {flagged.length > 0 && (
        <div className="border-b border-[#f0d58a] bg-[#fff8e1]">
          <div className="mx-auto flex max-w-[1400px] flex-wrap gap-x-5 gap-y-1 px-4 py-2 text-[13px] sm:px-6">
            <span className="font-semibold">Needs attention</span>
            {flagged.map((j) => (
              <button key={j.id} onClick={() => setSel(j.id)} className="underline-offset-2 hover:underline">
                <span style={mono}>{j.id}</span> {risk(j).label.toLowerCase()}
                {j.hold ? `: ${j.hold.toLowerCase()}` : ""}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6">
        {tab === "board" && <Board s={s} open={setSel} />}
        {tab === "output" && <Output s={s} set={set} />}
        {tab === "buyers" && <Buyers s={s} open={setSel} />}
      </main>
      {job && <JobPanel j={job} s={s} set={set} onClose={() => setSel(null)} />}
      <SystemFooter>
        <button onClick={reset} className="underline underline-offset-2">
          Reset sample data
        </button>
      </SystemFooter>
    </div>
  );
}

function Bar({ done, qty }: { done: number; qty: number }) {
  return (
    <div className="h-1.5 bg-[#e3e6ea]">
      <div className="h-full bg-[#14171a]" style={{ width: `${Math.min(100, (done / qty) * 100)}%` }} />
    </div>
  );
}

function Board({ s, open }: { s: State; open: (id: string) => void }) {
  return (
    <div className="no-scrollbar grid auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-3 xl:auto-cols-fr">
      {STAGES.map((st) => {
        const jobs = s.jobs.filter((j) => j.stage === st).sort((a, b) => a.due - b.due);
        return (
          <section key={st} className="min-w-0">
            <h2 className="mb-2 flex items-baseline justify-between border-b-2 border-[#14171a] pb-1.5 text-[12.5px] font-semibold tracking-wide uppercase">
              {st}
              <span style={mono} className="text-[12px] font-normal text-[#5b6470]">
                {num(jobs.reduce((a, j) => a + j.qty, 0))} pcs
              </span>
            </h2>
            <ul className="space-y-2">
              {jobs.map((j) => {
                const r = risk(j);
                return (
                  <li key={j.id}>
                    <button onClick={() => open(j.id)} className={cx("w-full border bg-white p-3 text-left hover:border-[#14171a]", r.k === "late" ? "border-[#b42318]" : "border-[#d5d9de]")}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span style={mono} className="text-[12.5px] font-medium">
                          {j.id}
                        </span>
                        <span className={cx("px-1.5 text-[11.5px]", r.cls)}>{r.label}</span>
                      </div>
                      <p className="mt-1 text-[13.5px] leading-snug font-medium">{j.style}</p>
                      <p className="text-[12px] text-[#5b6470]">
                        {j.buyer} · {j.po}
                      </p>
                      <div className="mt-2.5">
                        <Bar done={j.done} qty={j.qty} />
                        <p className="mt-1 flex justify-between text-[11.5px] text-[#5b6470]" style={mono}>
                          <span>
                            {num(j.done)}/{num(j.qty)}
                          </span>
                          <span>ship {fmtDay(j.due)}</span>
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
              {!jobs.length && <li className="border border-dashed border-[#c9ced4] p-3 text-[12.5px] text-[#8a929c]">No jobs</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function JobPanel({ j, s, set, onClose }: { j: Job; s: State; set: (fn: (p: State) => State) => void; onClose: () => void }) {
  const [hold, setHold] = useState(j.hold ?? "");
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const i = STAGES.indexOf(j.stage);
  const entries = s.log.filter((e) => e.job === j.id);
  const upd = (patch: Partial<Job>) => set((p) => ({ ...p, jobs: p.jobs.map((x) => (x.id === j.id ? { ...x, ...patch } : x)) }));
  const r = risk(j);
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={j.id}>
      <button className="absolute inset-0 bg-black/30" onClick={onClose} aria-label="Close" />
      <div className="slide-in relative h-full w-full max-w-[480px] overflow-y-auto bg-white p-5">
        <div className="flex items-start justify-between">
          <div>
            <p style={mono} className="text-[13px] text-[#5b6470]">
              {j.id} · {j.po}
            </p>
            <h2 className="text-[19px] font-semibold">{j.style}</h2>
            <p className="text-[13px] text-[#5b6470]">{j.buyer}</p>
          </div>
          <button onClick={onClose} className="px-2 text-[20px]" aria-label="Close">
            ×
          </button>
        </div>
        <ol className="mt-5 grid grid-cols-6 gap-1 text-[10.5px]">
          {STAGES.map((st, k) => (
            <li key={st}>
              <div className={cx("h-1.5", k < i ? "bg-[#14171a]" : k === i ? "bg-[#6b7785]" : "bg-[#e3e6ea]")} />
              <span className={cx("mt-1 block", k === i ? "font-semibold" : "text-[#8a929c]")}>{st}</span>
            </li>
          ))}
        </ol>
        <dl className="mt-5 grid grid-cols-2 gap-px border border-[#e3e6ea] bg-[#e3e6ea] text-[13px]">
          {[
            ["Order qty", `${num(j.qty)} pcs`],
            [`Done at ${j.stage.toLowerCase()}`, `${num(j.done)} pcs`],
            ["Ship date", fmtDay(j.due)],
            ["Status", r.label],
            ["Line", j.line],
            ["Rejects logged", String(entries.reduce((a, e) => a + e.rejects, 0))],
          ].map(([k, v]) => (
            <div key={k} className="bg-white p-2.5">
              <dt className="text-[11.5px] text-[#5b6470]">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        {j.stage !== "Dispatched" && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => upd({ stage: STAGES[i + 1], done: STAGES[i + 1] === "Dispatched" ? j.qty : 0, hold: undefined })} disabled={j.done < j.qty * 0.98} className="h-10 bg-[#14171a] px-4 text-[13px] font-medium text-white disabled:opacity-35">
              Move to {STAGES[i + 1].toLowerCase()}
            </button>
            {j.done < j.qty * 0.98 && <p className="self-center text-[12px] text-[#5b6470]">Opens when {j.stage.toLowerCase()} is at 98% or more.</p>}
          </div>
        )}
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            upd({ hold: hold.trim() || undefined });
          }}
        >
          <label className="text-[12.5px] text-[#5b6470]">
            Hold reason, if the job is stuck
            <div className="mt-1 flex gap-2">
              <input value={hold} onChange={(e) => setHold(e.target.value)} placeholder="Waiting for trims, fabric shade issue…" className="h-9 flex-1 border border-[#c9ced4] px-2.5 text-[13px] text-[#14171a] outline-none focus:border-[#14171a]" />
              <button className="h-9 border border-[#14171a] px-3 text-[13px] text-[#14171a]">Save</button>
            </div>
          </label>
        </form>
        <h3 className="mt-6 text-[13px] font-semibold">Output entries</h3>
        <table className="mt-1 w-full text-[12.5px]">
          <tbody>
            {entries.slice(0, 12).map((e, k) => (
              <tr key={k} className="border-b border-[#eef0f2]">
                <td className="py-1.5 text-[#5b6470]">
                  {fmtDay(e.at)} {fmtTime(e.at)}
                </td>
                <td className="py-1.5">{e.stage}</td>
                <td className="py-1.5">{e.line}</td>
                <td className="py-1.5 text-right" style={mono}>
                  +{e.pcs}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!entries.length && <p className="text-[12.5px] text-[#8a929c]">No output logged yet.</p>}
      </div>
    </div>
  );
}

function Output({ s, set }: { s: State; set: (fn: (p: State) => State) => void }) {
  const active = s.jobs.filter((j) => j.stage !== "Dispatched");
  const [job, setJob] = useState(active[0]?.id ?? "");
  const [pcs, setPcs] = useState("");
  const [rej, setRej] = useState("");
  const [line, setLine] = useState(active[0]?.line ?? LINES[0]);
  const [err, setErr] = useState("");
  const t0 = today0();
  const todayLog = s.log.filter((e) => e.at >= t0);
  const perLine = LINES.map((l) => [l, todayLog.filter((e) => e.line === l).reduce((a, e) => a + e.pcs, 0)] as const);
  const max = Math.max(1, ...perLine.map(([, v]) => v));
  const days = Array.from({ length: 6 }, (_, i) => t0 - (5 - i) * DAY);
  const daily = days.map((d) => s.log.filter((e) => e.at >= d && e.at < d + DAY && e.stage === "Stitching").reduce((a, e) => a + e.pcs, 0));
  const dmax = Math.max(1, ...daily);
  const j = s.jobs.find((x) => x.id === job);

  function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(pcs);
    const r = Number(rej || 0);
    if (!j) return setErr("Pick a job card.");
    if (!Number.isInteger(n) || n <= 0) return setErr("Enter the pieces finished as a whole number.");
    if (j.done + n > j.qty * 1.03) return setErr(`That takes ${j.id} past its order qty of ${num(j.qty)}. Check the count.`);
    if (r < 0 || r > n) return setErr("Rejects can't be more than the pieces entered.");
    set((p) => ({ ...p, log: [{ at: Date.now(), job: j.id, stage: j.stage, pcs: n, line, rejects: r }, ...p.log], jobs: p.jobs.map((x) => (x.id === j.id ? { ...x, done: Math.min(x.qty, x.done + n) } : x)) }));
    setPcs("");
    setRej("");
    setErr("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <form onSubmit={submit} className="self-start border border-[#d5d9de] bg-white p-4">
        <h2 className="text-[14px] font-semibold">Log output</h2>
        <p className="text-[12.5px] text-[#5b6470]">Supervisors enter this from a phone every two hours.</p>
        <label className="mt-4 block text-[12.5px] text-[#5b6470]">
          Job card
          <select
            value={job}
            onChange={(e) => {
              setJob(e.target.value);
              setLine(s.jobs.find((x) => x.id === e.target.value)?.line ?? LINES[0]);
            }}
            className="mt-1 h-10 w-full border border-[#c9ced4] bg-white px-2 text-[13.5px] text-[#14171a]"
          >
            {active.map((x) => (
              <option key={x.id} value={x.id}>
                {x.id} · {x.stage} · {x.style}
              </option>
            ))}
          </select>
        </label>
        {j && (
          <div className="mt-2">
            <Bar done={j.done} qty={j.qty} />
            <p className="mt-1 text-[11.5px] text-[#5b6470]" style={mono}>
              {j.stage}: {num(j.done)} of {num(j.qty)}
            </p>
          </div>
        )}
        <label className="mt-3 block text-[12.5px] text-[#5b6470]">
          Line
          <select value={line} onChange={(e) => setLine(e.target.value)} className="mt-1 h-10 w-full border border-[#c9ced4] bg-white px-2 text-[13.5px] text-[#14171a]">
            {LINES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-[12.5px] text-[#5b6470]">
            Pieces done
            <input value={pcs} onChange={(e) => setPcs(e.target.value)} inputMode="numeric" className="mt-1 h-10 w-full border border-[#c9ced4] px-2 text-[15px] text-[#14171a]" style={mono} />
          </label>
          <label className="text-[12.5px] text-[#5b6470]">
            Rejects
            <input value={rej} onChange={(e) => setRej(e.target.value)} inputMode="numeric" className="mt-1 h-10 w-full border border-[#c9ced4] px-2 text-[15px] text-[#14171a]" style={mono} />
          </label>
        </div>
        {err && <p className="mt-2 text-[12.5px] text-[#b42318]">{err}</p>}
        <button className="mt-4 h-10 w-full bg-[#14171a] text-[13.5px] font-medium text-white">Save entry</button>
      </form>

      <div className="space-y-5">
        <section className="border border-[#d5d9de] bg-white p-4">
          <h2 className="text-[14px] font-semibold">Today by line</h2>
          <ul className="mt-3 space-y-2">
            {perLine.map(([l, v]) => (
              <li key={l} className="grid grid-cols-[110px_1fr_70px] items-center gap-3 text-[13px]">
                <span>{l}</span>
                <div className="h-5 bg-[#eef0f2]">
                  <div className="h-full bg-[#14171a]" style={{ width: `${(v / max) * 100}%` }} />
                </div>
                <span className="text-right" style={mono}>
                  {num(v)}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="border border-[#d5d9de] bg-white p-4">
          <h2 className="text-[14px] font-semibold">Stitching output, last 6 days</h2>
          <div className="mt-3 flex h-36 items-end gap-3">
            {daily.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[11.5px]" style={mono}>
                  {num(v)}
                </span>
                <div className={cx("w-full", i === 5 ? "bg-[#6b7785]" : "bg-[#14171a]")} style={{ height: `${(v / dmax) * 100}px` }} />
                <span className="text-[11.5px] text-[#5b6470]">{i === 5 ? "Today" : new Date(days[i]).toLocaleDateString("en-IN", { weekday: "short" })}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="border border-[#d5d9de] bg-white">
          <h2 className="border-b border-[#e3e6ea] px-4 py-3 text-[14px] font-semibold">Today's entries</h2>
          <table className="w-full text-[13px]">
            <tbody>
              {todayLog.map((e, i) => (
                <tr key={i} className="border-b border-[#eef0f2] last:border-0">
                  <td className="px-4 py-2 text-[#5b6470]">{fmtTime(e.at)}</td>
                  <td className="px-4 py-2" style={mono}>
                    {e.job}
                  </td>
                  <td className="px-4 py-2">{e.stage}</td>
                  <td className="px-4 py-2">{e.line}</td>
                  <td className="px-4 py-2 text-right" style={mono}>
                    +{e.pcs}
                    {e.rejects ? <span className="text-[#b42318]"> / {e.rejects} rej</span> : null}
                  </td>
                </tr>
              ))}
              {!todayLog.length && (
                <tr>
                  <td className="px-4 py-4 text-[#8a929c]">Nothing logged yet today.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function Buyers({ s, open }: { s: State; open: (id: string) => void }) {
  const buyers = Array.from(new Set(s.jobs.map((j) => j.buyer)));
  return (
    <div className="space-y-5">
      <p className="text-[13.5px] text-[#5b6470]">This is the page merchandisers share with buyers, so nobody has to call the floor to ask where an order is.</p>
      {buyers.map((b) => (
        <section key={b} className="border border-[#d5d9de] bg-white">
          <h2 className="border-b border-[#e3e6ea] px-4 py-3 text-[14px] font-semibold">{b}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[13px]">
              <thead className="text-left text-[11.5px] text-[#5b6470]">
                <tr>
                  {["PO", "Style", "Qty", "Stage", "Progress", "Ship date", ""].map((h) => (
                    <th key={h} className="px-4 py-2 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.jobs
                  .filter((j) => j.buyer === b)
                  .map((j) => {
                    const r = risk(j);
                    const pct = Math.round(((STAGES.indexOf(j.stage) + j.done / j.qty) / 5) * 100);
                    return (
                      <tr key={j.id} onClick={() => open(j.id)} className="cursor-pointer border-t border-[#eef0f2] hover:bg-[#f7f8f9]">
                        <td className="px-4 py-2" style={mono}>
                          {j.po}
                        </td>
                        <td className="px-4 py-2">{j.style}</td>
                        <td className="px-4 py-2" style={mono}>
                          {num(j.qty)}
                        </td>
                        <td className="px-4 py-2">{j.stage}</td>
                        <td className="w-40 px-4 py-2">
                          <Bar done={Math.min(100, pct)} qty={100} />
                        </td>
                        <td className="px-4 py-2">{fmtDay(j.due)}</td>
                        <td className="px-4 py-2">
                          <span className={cx("px-1.5 text-[11.5px]", r.cls)}>{r.label}</span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
