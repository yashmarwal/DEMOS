import "@fontsource-variable/manrope";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Minus, Plus, X } from "lucide-react";
import { SystemBar, SystemFooter } from "../SystemChrome";
import { useStored } from "../shared";
import { cx, inr } from "@/lib/format";

/* --------------------------------------------------------------- menu */

type Item = { id: string; name: string; cat: string; price: number; veg: boolean; note?: string; addon?: { name: string; price: number }; mins: number };
const CATS = ["Chai & coffee", "All-day breakfast", "Sandwiches", "Bowls", "Something sweet"];
const MENU: Item[] = [
  { id: "c1", name: "Masala chai", cat: "Chai & coffee", price: 60, veg: true, note: "Assam leaf, ginger, cardamom", mins: 4 },
  { id: "c2", name: "Cutting chai, pot for two", cat: "Chai & coffee", price: 90, veg: true, mins: 5 },
  { id: "c3", name: "South Indian filter coffee", cat: "Chai & coffee", price: 80, veg: true, note: "Chicory blend, served in a dabara", mins: 4 },
  { id: "c4", name: "Cold coffee", cat: "Chai & coffee", price: 160, veg: true, addon: { name: "Ice cream scoop", price: 50 }, mins: 4 },
  { id: "c5", name: "Lemon iced tea", cat: "Chai & coffee", price: 130, veg: true, mins: 3 },
  { id: "b1", name: "Bun maska", cat: "All-day breakfast", price: 70, veg: true, note: "Soft bun, Amul butter", mins: 4 },
  { id: "b2", name: "Masala omelette, two eggs", cat: "All-day breakfast", price: 150, veg: false, note: "With toast and chutney", addon: { name: "Add cheese", price: 30 }, mins: 8 },
  { id: "b3", name: "Poha", cat: "All-day breakfast", price: 110, veg: true, note: "Peanuts, sev, lemon", mins: 6 },
  { id: "b4", name: "Akuri on toast", cat: "All-day breakfast", price: 180, veg: false, note: "Parsi-style spiced scrambled eggs", mins: 9 },
  { id: "b5", name: "Aloo paratha", cat: "All-day breakfast", price: 140, veg: true, note: "With curd and pickle", addon: { name: "Extra white butter", price: 20 }, mins: 10 },
  { id: "s1", name: "Bombay veg sandwich", cat: "Sandwiches", price: 140, veg: true, note: "Grilled, green chutney", addon: { name: "Add cheese", price: 30 }, mins: 7 },
  { id: "s2", name: "Paneer tikka sandwich", cat: "Sandwiches", price: 190, veg: true, mins: 9 },
  { id: "s3", name: "Chicken tikka sandwich", cat: "Sandwiches", price: 220, veg: false, mins: 10 },
  { id: "s4", name: "Keema pav", cat: "Sandwiches", price: 240, veg: false, note: "Mutton keema, two pav", mins: 8 },
  { id: "w1", name: "Rajma chawal", cat: "Bowls", price: 210, veg: true, mins: 6 },
  { id: "w2", name: "Butter chicken rice bowl", cat: "Bowls", price: 290, veg: false, mins: 9 },
  { id: "w3", name: "Chole kulcha", cat: "Bowls", price: 190, veg: true, mins: 7 },
  { id: "w4", name: "Maggi, cafe style", cat: "Bowls", price: 120, veg: true, addon: { name: "Add egg", price: 30 }, mins: 6 },
  { id: "d1", name: "Gulab jamun, two", cat: "Something sweet", price: 90, veg: true, mins: 2 },
  { id: "d2", name: "Brownie with ice cream", cat: "Something sweet", price: 170, veg: true, note: "Contains egg", mins: 4 },
  { id: "d3", name: "Kulfi falooda", cat: "Something sweet", price: 160, veg: true, mins: 3 },
];
const byId = (id: string) => MENU.find((m) => m.id === id)!;

/* --------------------------------------------------------------- orders */

type Line = { item: string; qty: number; addon: boolean };
type OStatus = "new" | "preparing" | "ready" | "served";
type Order = { id: string; table: number; lines: Line[]; note?: string; at: number; status: OStatus; paid?: boolean; billRequested?: boolean };
type State = { created: number; seq: number; orders: Order[]; closed: { table: number; total: number; mode: string; at: number; bill: string }[] };

function seed(): State {
  const now = Date.now();
  const m = 6e4;
  return {
    created: now,
    seq: 1042,
    closed: [],
    orders: [
      { id: "1037", table: 2, at: now - 34 * m, status: "served", lines: [{ item: "c1", qty: 2, addon: false }, { item: "b2", qty: 1, addon: true }, { item: "b1", qty: 2, addon: false }] },
      { id: "1039", table: 5, at: now - 16 * m, status: "preparing", lines: [{ item: "w2", qty: 1, addon: false }, { item: "s1", qty: 1, addon: true }, { item: "c5", qty: 2, addon: false }], note: "Less spicy please" },
      { id: "1040", table: 7, at: now - 9 * m, status: "preparing", lines: [{ item: "b5", qty: 2, addon: true }, { item: "c3", qty: 2, addon: false }] },
      { id: "1041", table: 9, at: now - 3 * m, status: "new", lines: [{ item: "c4", qty: 1, addon: true }, { item: "d2", qty: 1, addon: false }] },
      { id: "1042", table: 2, at: now - 6 * m, status: "ready", lines: [{ item: "d1", qty: 1, addon: false }, { item: "c1", qty: 1, addon: false }] },
      { id: "1038", table: 11, at: now - 41 * m, status: "served", billRequested: true, lines: [{ item: "w1", qty: 2, addon: false }, { item: "w3", qty: 1, addon: false }, { item: "c5", qty: 3, addon: false }] },
    ],
  };
}

const lineTotal = (l: Line) => {
  const it = byId(l.item);
  return l.qty * (it.price + (l.addon && it.addon ? it.addon.price : 0));
};
const mins = (t: number) => Math.max(0, Math.floor((Date.now() - t) / 6e4));

function Veg({ veg }: { veg: boolean }) {
  return (
    <span className={cx("inline-grid h-3.5 w-3.5 shrink-0 place-items-center border", veg ? "border-[#1e8e3e]" : "border-[#8b3a1b]")} aria-label={veg ? "Vegetarian" : "Non-vegetarian"} title={veg ? "Veg" : "Non-veg"}>
      {veg ? <span className="h-1.5 w-1.5 rounded-full bg-[#1e8e3e]" /> : <span className="h-0 w-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-[#8b3a1b]" />}
    </span>
  );
}

type View = "guest" | "kitchen" | "counter";

export default function QrOrdering() {
  const [s, set, reset] = useStored<State>("phaseline-demo-qr-v1", seed);
  useEffect(() => {
    if (Date.now() - s.created > 6 * 36e5) reset();
  }, [s.created, reset]);
  const initial = useMemo(() => {
    const v = new URLSearchParams(window.location.search).get("view");
    return v === "kitchen" || v === "counter" ? v : "guest";
  }, []);
  const [view, setView] = useState<View>(initial);
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-dvh bg-[#f5f2ec] text-[#1d1b18]" style={{ fontFamily: '"Manrope Variable", system-ui, sans-serif' }}>
      <SystemBar title="QR table ordering" note="Sample for a café. Open the kitchen screen in a second tab and orders arrive there live." waText="Hi Phaseline, I saw the QR ordering demo and want it for my restaurant." />
      <div className="sticky top-[52px] z-30 border-b border-[#e4dfd5] bg-white">
        <div className="mx-auto flex max-w-[1300px] items-center gap-1 px-4 py-2 sm:px-6">
          {(
            [
              ["guest", "Guest at table 4"],
              ["kitchen", "Kitchen screen"],
              ["counter", "Counter and billing"],
            ] as const
          ).map(([v, l]) => (
            <button key={v} onClick={() => setView(v)} className={cx("rounded-[6px] px-3 py-2 text-[13px]", view === v ? "bg-[#1d1b18] font-semibold text-white" : "text-[#6a655c] hover:bg-[#f5f2ec]")}>
              {l}
            </button>
          ))}
          <a href="?view=kitchen" target="_blank" rel="noopener" className="ml-auto hidden text-[12.5px] text-[#6a655c] underline underline-offset-2 sm:block">
            Open kitchen in a new tab
          </a>
        </div>
      </div>
      {view === "guest" && <Guest s={s} set={set} />}
      {view === "kitchen" && <Kitchen s={s} set={set} />}
      {view === "counter" && <Counter s={s} set={set} />}
      <SystemFooter>
        <button onClick={reset} className="underline underline-offset-2">
          Reset sample orders
        </button>
      </SystemFooter>
    </div>
  );
}

/* --------------------------------------------------------------- guest */

const TABLE = 4;
const STEPS: OStatus[] = ["new", "preparing", "ready", "served"];
const STEP_LABEL: Record<OStatus, string> = { new: "Sent to kitchen", preparing: "Being made", ready: "On its way", served: "Served" };

function Guest({ s, set }: { s: State; set: (fn: (p: State) => State) => void }) {
  const [cart, setCart] = useState<Line[]>([]);
  const [vegOnly, setVegOnly] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [note, setNote] = useState("");
  const [active, setActive] = useState(CATS[0]);
  const mine = s.orders.filter((o) => o.table === TABLE && !o.paid).sort((a, b) => b.at - a.at);
  const count = cart.reduce((a, l) => a + l.qty, 0);
  const total = cart.reduce((a, l) => a + lineTotal(l), 0);

  const qtyOf = (id: string) => cart.filter((l) => l.item === id).reduce((a, l) => a + l.qty, 0);
  const add = (id: string, addon = false) =>
    setCart((c) => {
      const i = c.findIndex((l) => l.item === id && l.addon === addon);
      if (i < 0) return [...c, { item: id, qty: 1, addon }];
      return c.map((l, j) => (j === i ? { ...l, qty: l.qty + 1 } : l));
    });
  const dec = (id: string, addon?: boolean) =>
    setCart((c) => {
      const i = c.findIndex((l) => l.item === id && (addon === undefined || l.addon === addon));
      if (i < 0) return c;
      return c.map((l, j) => (j === i ? { ...l, qty: l.qty - 1 } : l)).filter((l) => l.qty > 0);
    });

  function place() {
    if (!cart.length) return;
    set((p) => ({ ...p, seq: p.seq + 1, orders: [...p.orders, { id: String(p.seq + 1), table: TABLE, lines: cart, note: note.trim() || undefined, at: Date.now(), status: "new" }] }));
    setCart([]);
    setNote("");
    setSheet(false);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mx-auto max-w-[460px] bg-white pb-28 sm:my-6 sm:rounded-[14px] sm:border sm:border-[#e4dfd5]">
      <header className="px-5 pt-6 pb-3">
        <p className="text-[12px] text-[#6a655c]">Table {TABLE} · Sector 29 outlet</p>
        <h1 className="text-[26px] font-bold tracking-tight">Chai & Crumb</h1>
        <p className="text-[13px] text-[#6a655c]">Order here, pay at the counter when you leave. Prices include GST.</p>
      </header>

      {mine.length > 0 && (
        <section className="mx-5 mb-3 rounded-[10px] border border-[#e4dfd5] p-3">
          <h2 className="text-[13px] font-semibold">Your orders</h2>
          {mine.map((o) => (
            <div key={o.id} className="mt-2">
              <p className="text-[12.5px] text-[#6a655c]">
                #{o.id} · {o.lines.map((l) => `${l.qty} ${byId(l.item).name}`).join(", ")}
              </p>
              <ol className="mt-1.5 grid grid-cols-4 gap-1" aria-label={`Order ${o.id} status`}>
                {STEPS.map((st, i) => (
                  <li key={st} className="text-[11px]">
                    <div className={cx("h-1 rounded-full", i <= STEPS.indexOf(o.status) ? "bg-[#1e8e3e]" : "bg-[#ece8df]")} />
                    <span className={cx("mt-1 block", o.status === st ? "font-semibold" : "text-[#9b958a]")}>{STEP_LABEL[st]}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <button
            onClick={() => set((p) => ({ ...p, orders: p.orders.map((o) => (o.table === TABLE && !o.paid ? { ...o, billRequested: true } : o)) }))}
            disabled={mine.some((o) => o.billRequested)}
            className="mt-3 text-[12.5px] underline underline-offset-2 disabled:no-underline disabled:opacity-60"
          >
            {mine.some((o) => o.billRequested) ? "Bill requested. Pay at the counter." : "Ask for the bill"}
          </button>
        </section>
      )}

      <div className="sticky top-[105px] z-20 border-y border-[#efebe3] bg-white">
        <div className="no-scrollbar flex gap-1 overflow-x-auto px-4 py-2">
          {CATS.map((c) => (
            <a
              key={c}
              href={`#cat-${c}`}
              onClick={(e) => {
                e.preventDefault();
                setActive(c);
                document.getElementById(`cat-${c}`)?.scrollIntoView({ block: "start" });
              }}
              className={cx("rounded-full px-3 py-1.5 text-[12.5px] whitespace-nowrap", active === c ? "bg-[#1d1b18] text-white" : "bg-[#f5f2ec]")}
            >
              {c}
            </a>
          ))}
        </div>
        <label className="flex items-center gap-2 px-5 pb-2 text-[12.5px]">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} /> Veg only
        </label>
      </div>

      {CATS.map((c) => {
        const items = MENU.filter((m) => m.cat === c && (!vegOnly || m.veg));
        if (!items.length) return null;
        return (
          <section key={c} id={`cat-${c}`} className="scroll-mt-[200px] px-5 pt-5">
            <h2 className="text-[15px] font-bold">{c}</h2>
            <ul>
              {items.map((it) => {
                const q = qtyOf(it.id);
                return (
                  <li key={it.id} className="flex gap-3 border-b border-[#f2efe8] py-3.5 last:border-0">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-[14.5px] font-semibold">
                        <Veg veg={it.veg} /> {it.name}
                      </p>
                      <p className="mt-0.5 text-[13.5px]">{inr(it.price)}</p>
                      {it.note && <p className="mt-0.5 text-[12.5px] text-[#6a655c]">{it.note}</p>}
                      {it.addon && q > 0 && (
                        <button onClick={() => add(it.id, true)} className="mt-1 text-[12px] text-[#1e6b35] underline underline-offset-2">
                          + {it.addon.name}, {inr(it.addon.price)}
                        </button>
                      )}
                    </div>
                    {q === 0 ? (
                      <button onClick={() => add(it.id)} className="h-9 self-center rounded-[8px] border border-[#1d1b18] px-5 text-[13px] font-semibold">
                        Add
                      </button>
                    ) : (
                      <div className="flex h-9 items-center self-center rounded-[8px] bg-[#1d1b18] text-white">
                        <button onClick={() => dec(it.id)} className="grid h-9 w-9 place-items-center" aria-label={`One less ${it.name}`}>
                          <Minus size={14} />
                        </button>
                        <span className="w-5 text-center text-[13px] font-semibold tabular-nums">{q}</span>
                        <button onClick={() => add(it.id)} className="grid h-9 w-9 place-items-center" aria-label={`One more ${it.name}`}>
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:static sm:p-5">
          <button onClick={() => setSheet(true)} className="mx-auto flex w-full max-w-[436px] items-center justify-between rounded-[10px] bg-[#1e6b35] px-5 py-4 text-white">
            <span className="text-[13.5px]">
              {count} item{count > 1 ? "s" : ""} · {inr(total)}
            </span>
            <span className="text-[14px] font-semibold">Review order</span>
          </button>
        </div>
      )}

      {sheet && (
        <Modal onClose={() => setSheet(false)} title={`Table ${TABLE}, your order`}>
          <ul>
            {cart.map((l, i) => {
              const it = byId(l.item);
              return (
                <li key={i} className="flex items-center gap-3 border-b border-[#f2efe8] py-2.5 text-[14px]">
                  <Veg veg={it.veg} />
                  <span className="min-w-0 flex-1">
                    {it.name}
                    {l.addon && it.addon && <span className="block text-[12px] text-[#6a655c]">with {it.addon.name.toLowerCase()}</span>}
                  </span>
                  <span className="flex items-center gap-2">
                    <button onClick={() => dec(l.item, l.addon)} aria-label="One less" className="grid h-7 w-7 place-items-center rounded-[6px] border border-[#e4dfd5]">
                      <Minus size={12} />
                    </button>
                    <span className="w-4 text-center tabular-nums">{l.qty}</span>
                    <button onClick={() => add(l.item, l.addon)} aria-label="One more" className="grid h-7 w-7 place-items-center rounded-[6px] border border-[#e4dfd5]">
                      <Plus size={12} />
                    </button>
                  </span>
                  <span className="w-16 text-right tabular-nums">{inr(lineTotal(l))}</span>
                </li>
              );
            })}
          </ul>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Note for the kitchen, like less spicy or no onion" className="mt-3 w-full rounded-[8px] border border-[#e4dfd5] p-3 text-[13.5px] outline-none focus:border-[#1d1b18]" />
          <div className="mt-3 flex justify-between text-[15px] font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{inr(total)}</span>
          </div>
          <button onClick={place} className="mt-4 w-full rounded-[10px] bg-[#1e6b35] py-4 text-[15px] font-semibold text-white">
            Send to kitchen
          </button>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Close" />
      <div className="sheet-in relative max-h-[88dvh] w-full max-w-[460px] overflow-y-auto rounded-t-[14px] bg-white p-5 sm:rounded-[14px]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[17px] font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="p-1">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- kitchen */

function Kitchen({ s, set }: { s: State; set: (fn: (p: State) => State) => void }) {
  const cols: [OStatus, string, OStatus | null, string][] = [
    ["new", "New", "preparing", "Start"],
    ["preparing", "Preparing", "ready", "Ready"],
    ["ready", "Ready to serve", "served", "Served"],
  ];
  const move = (id: string, to: OStatus) => set((p) => ({ ...p, orders: p.orders.map((o) => (o.id === id ? { ...o, status: to } : o)) }));
  return (
    <div className="min-h-[70dvh] bg-[#141311] px-4 py-5 text-white sm:px-6">
      <div className="mx-auto grid max-w-[1300px] gap-4 md:grid-cols-3">
        {cols.map(([st, label, next, action]) => {
          const list = s.orders.filter((o) => o.status === st && !o.paid).sort((a, b) => a.at - b.at);
          return (
            <section key={st}>
              <h2 className="mb-2 flex items-baseline justify-between text-[13px] tracking-wide text-white/60 uppercase">
                {label} <span className="tabular-nums">{list.length}</span>
              </h2>
              <ul className="space-y-3">
                {list.map((o) => {
                  const m = mins(o.at);
                  const target = Math.max(...o.lines.map((l) => byId(l.item).mins)) + 4;
                  const late = st !== "ready" && m > target;
                  return (
                    <li key={o.id} className={cx("rounded-[8px] border bg-[#1f1d1a] p-3.5", late ? "border-[#ef4444]" : "border-white/10")}>
                      <div className="flex items-baseline justify-between">
                        <p className="text-[20px] font-bold">Table {o.table}</p>
                        <p className={cx("text-[13px] tabular-nums", late ? "font-semibold text-[#f87171]" : "text-white/60")}>
                          {m} min{late ? `, over ${target}` : ""}
                        </p>
                      </div>
                      <p className="text-[11.5px] text-white/40">KOT #{o.id}</p>
                      <ul className="mt-2 space-y-1 text-[15px]">
                        {o.lines.map((l, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="w-6 font-bold tabular-nums">{l.qty}×</span>
                            <span>
                              {byId(l.item).name}
                              {l.addon && byId(l.item).addon && <span className="block text-[12.5px] text-[#fbbf24]">+ {byId(l.item).addon!.name}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {o.note && <p className="mt-2 rounded-[4px] bg-[#fbbf24]/15 px-2 py-1 text-[13px] text-[#fcd34d]">{o.note}</p>}
                      {next && (
                        <button onClick={() => move(o.id, next)} className="mt-3 h-11 w-full rounded-[6px] bg-white text-[14px] font-semibold text-[#141311]">
                          {action}
                        </button>
                      )}
                    </li>
                  );
                })}
                {!list.length && <li className="rounded-[8px] border border-dashed border-white/15 p-4 text-[13px] text-white/40">Nothing here.</li>}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="mx-auto mt-6 max-w-[1300px] text-[12.5px] text-white/40">A ticket turns red when it takes longer than its slowest dish plus 4 minutes. In a live build the screen also prints a KOT on the kitchen printer.</p>
    </div>
  );
}

/* --------------------------------------------------------------- counter */

function Counter({ s, set }: { s: State; set: (fn: (p: State) => State) => void }) {
  const [table, setTable] = useState<number | null>(null);
  const [mode, setMode] = useState("UPI");
  const open = s.orders.filter((o) => !o.paid);
  const tables = Array.from({ length: 12 }, (_, i) => i + 1);
  const tState = (t: number) => {
    const os = open.filter((o) => o.table === t);
    if (!os.length) return { label: "Free", cls: "bg-white text-[#9b958a]" };
    if (os.some((o) => o.billRequested)) return { label: "Bill asked", cls: "bg-[#fef3c7] text-[#92400e] border-[#f59e0b]" };
    if (os.some((o) => o.status !== "served")) return { label: "Food on the way", cls: "bg-[#eef6ff] text-[#1e40af]" };
    return { label: "Eating", cls: "bg-[#ecfdf3] text-[#1e6b35]" };
  };
  const tOrders = table ? open.filter((o) => o.table === table) : [];
  const lines = tOrders.flatMap((o) => o.lines);
  const gross = lines.reduce((a, l) => a + lineTotal(l), 0);
  const taxable = gross / 1.05;
  const gst = gross - taxable;
  const billNo = `CC/26/${String(812 + s.closed.length).padStart(4, "0")}`;
  const today = s.closed.reduce((a, c) => a + c.total, 0);

  return (
    <div className="mx-auto grid max-w-[1300px] gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_420px]">
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[15px] font-bold">Tables</h2>
          <p className="text-[12.5px] text-[#6a655c]">Closed this session: {s.closed.length} bills, {inr(today)}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {tables.map((t) => {
            const st = tState(t);
            const amt = open.filter((o) => o.table === t).reduce((a, o) => a + o.lines.reduce((b, l) => b + lineTotal(l), 0), 0);
            return (
              <button key={t} onClick={() => setTable(t)} className={cx("rounded-[8px] border p-3 text-left", st.cls, table === t ? "ring-2 ring-[#1d1b18]" : "border-[#e4dfd5]")}>
                <p className="text-[18px] font-bold text-[#1d1b18]">T{t}</p>
                <p className="text-[12px]">{st.label}</p>
                {amt > 0 && <p className="mt-1 text-[13px] font-semibold text-[#1d1b18] tabular-nums">{inr(amt)}</p>}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-[12.5px] text-[#6a655c]">Each table has its own QR code. Guests order from their phone; the counter only closes the bill.</p>
      </section>

      <section className="print-area self-start rounded-[10px] border border-[#e4dfd5] bg-white p-5">
        {!table ? (
          <p className="text-[13.5px] text-[#6a655c]">Pick a table to see its bill. Table 11 has asked for the bill.</p>
        ) : !tOrders.length ? (
          <p className="text-[13.5px] text-[#6a655c]">Table {table} has no open orders.</p>
        ) : (
          <>
            <div className="text-center">
              <p className="text-[16px] font-bold">Chai & Crumb</p>
              <p className="text-[11.5px] text-[#6a655c]">SCO 14, Sector 29, Gurugram · GSTIN 06ABCDE1234F1Z2 (sample)</p>
              <p className="mt-2 text-[12px]">
                Bill {billNo} · Table {table} · {new Date().toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
              </p>
            </div>
            <table className="mt-4 w-full text-[13px]">
              <thead className="border-y border-dashed border-[#cfc9bc] text-[12px] text-[#6a655c]">
                <tr>
                  <th className="py-1.5 text-left font-medium">Item</th>
                  <th className="py-1.5 text-right font-medium">Qty</th>
                  <th className="py-1.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td className="py-1">
                      {byId(l.item).name}
                      {l.addon && byId(l.item).addon && <span className="text-[#6a655c]"> + {byId(l.item).addon!.name.toLowerCase()}</span>}
                    </td>
                    <td className="py-1 text-right tabular-nums">{l.qty}</td>
                    <td className="py-1 text-right tabular-nums">{inr(lineTotal(l), 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-3 space-y-1 border-t border-dashed border-[#cfc9bc] pt-2 text-[13px]">
              {[
                ["Taxable value", taxable],
                ["CGST 2.5%", gst / 2],
                ["SGST 2.5%", gst / 2],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between">
                  <dt className="text-[#6a655c]">{k}</dt>
                  <dd className="tabular-nums">{inr(v as number, 2)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-dashed border-[#cfc9bc] pt-2 text-[16px] font-bold">
                <dt>Total</dt>
                <dd className="tabular-nums">{inr(Math.round(gross))}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[11.5px] text-[#6a655c]">Restaurant service at 5% GST without input tax credit. Menu prices include GST.</p>
            <div className="no-print mt-4 grid grid-cols-3 gap-2">
              {["UPI", "Card", "Cash"].map((m) => (
                <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={cx("h-10 rounded-[6px] border text-[13px]", mode === m ? "border-[#1d1b18] bg-[#1d1b18] text-white" : "border-[#e4dfd5]")}>
                  {m}
                </button>
              ))}
            </div>
            <div className="no-print mt-3 flex gap-2">
              <button onClick={() => window.print()} className="h-11 flex-1 rounded-[6px] border border-[#e4dfd5] text-[13.5px]">
                Print
              </button>
              <button
                onClick={() => {
                  set((p) => ({ ...p, orders: p.orders.map((o) => (o.table === table && !o.paid ? { ...o, paid: true } : o)), closed: [{ table, total: Math.round(gross), mode, at: Date.now(), bill: billNo }, ...p.closed] }));
                  setTable(null);
                }}
                className="h-11 flex-[2] rounded-[6px] bg-[#1e6b35] text-[14px] font-semibold text-white"
              >
                Paid by {mode}, close table
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
