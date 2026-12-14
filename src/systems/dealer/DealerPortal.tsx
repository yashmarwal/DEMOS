import "@fontsource-variable/outfit";
import "@fontsource-variable/jetbrains-mono";
import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { SystemBar, SystemFooter } from "../SystemChrome";
import { DAY, fmtDay, today0, useStored } from "../shared";
import { CATS, SKUS } from "@/sites/distribution/data";
import type { Sku } from "@/sites/distribution/data";
import { cx, inr } from "@/lib/format";

/* --------------------------------------------------------------- dealer terms */

const DEALER = { name: "Sharma Electric Stores", code: "D-1187", area: "Laxmi Nagar, Delhi", slab: "Gold", limit: 500000, days: 45 };
/** Discount off MRP by category for this dealer's slab. */
const DISC: Record<string, number> = { mcb: 38, wire: 32, switch: 42, light: 45, fan: 30, conduit: 35 };
const GST = 18;
const rate = (s: Sku) => Math.round(s.mrp * (1 - DISC[s.cat] / 100) * 100) / 100;

type Line = { code: string; qty: number };
type Order = { no: string; at: number; lines: Line[]; total: number; status: "Placed" | "Packed" | "Dispatched" | "Delivered" | "Awaiting credit approval" };
type Led = { at: number; ref: string; kind: "Invoice" | "Payment" | "Credit note"; amount: number };
type State = { seq: number; orders: Order[]; ledger: Led[] };

function seed(): State {
  const t = today0();
  const mk = (d: number, no: string, lines: Line[], status: Order["status"]): Order => ({ no, at: t - d * DAY + 11 * 36e5, lines, status, total: lines.reduce((a, l) => a + rate(SKUS.find((s) => s.code === l.code)!) * l.qty, 0) * (1 + GST / 100) });
  const orders = [
    mk(1, "SO-26-4471", [{ code: "WR-FR-1.5", qty: 20 }, { code: "WR-FR-2.5", qty: 10 }, { code: "MCB-SP-16C", qty: 48 }], "Dispatched"),
    mk(9, "SO-26-4302", [{ code: "LED-BL-9", qty: 200 }, { code: "LED-PN-15R", qty: 30 }, { code: "SW-1W-6A", qty: 160 }, { code: "SK-6A-3P", qty: 60 }], "Delivered"),
    mk(23, "SO-26-4011", [{ code: "FN-CL-1200S", qty: 12 }, { code: "FN-EX-150", qty: 10 }, { code: "CD-PVC-20", qty: 30 }], "Delivered"),
    mk(52, "SO-26-3608", [{ code: "WR-FR-1.0", qty: 30 }, { code: "DB-SPN-08", qty: 8 }, { code: "RCCB-DP-40", qty: 6 }], "Delivered"),
  ];
  const ledger: Led[] = [
    { at: t - 70 * DAY, ref: "Opening balance", kind: "Invoice", amount: 48250 },
    { at: orders[3].at + DAY, ref: "INV/26/3608", kind: "Invoice", amount: Math.round(orders[3].total) },
    { at: t - 40 * DAY, ref: "NEFT UTR 4122xxxx", kind: "Payment", amount: 60000 },
    { at: orders[2].at + DAY, ref: "INV/26/4011", kind: "Invoice", amount: Math.round(orders[2].total) },
    { at: t - 18 * DAY, ref: "CN/26/0212 damaged panel", kind: "Credit note", amount: 1840 },
    { at: orders[1].at + DAY, ref: "INV/26/4302", kind: "Invoice", amount: Math.round(orders[1].total) },
    { at: t - 6 * DAY, ref: "Cheque 004512", kind: "Payment", amount: 75000 },
    { at: orders[0].at + 6 * 36e5, ref: "INV/26/4471", kind: "Invoice", amount: Math.round(orders[0].total) },
  ];
  return { seq: 4480, orders, ledger };
}

const outstanding = (l: Led[]) => l.reduce((a, e) => a + (e.kind === "Invoice" ? e.amount : -e.amount), 0);

const mono = { fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace' };
const G = "#0F5132";
const Y = "#F2B705";
type Tab = "order" | "prices" | "orders" | "ledger";

export default function DealerPortal() {
  const [s, set, reset] = useStored<State>("phaseline-demo-dealer-v1", seed);
  const [tab, setTab] = useState<Tab>("order");
  const [cart, setCart] = useState<Line[]>([]);
  const due = outstanding(s.ledger);
  const pending = s.orders.filter((o) => o.status === "Placed" || o.status === "Packed").reduce((a, o) => a + o.total, 0);
  const available = DEALER.limit - due - pending;

  const addLines = (lines: Line[]) =>
    setCart((c) => {
      const next = [...c];
      for (const l of lines) {
        const i = next.findIndex((x) => x.code === l.code);
        if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + l.qty };
        else next.push(l);
      }
      return next;
    });

  return (
    <div className="min-h-dvh bg-[#f3f4f1] text-[#121614]" style={{ fontFamily: '"Outfit Variable", system-ui, sans-serif' }}>
      <SystemBar title="Dealer ordering portal" note="Sample B2B portal for an electricals distributor. The dealer, prices and balances are placeholders." waText="Hi Phaseline, I saw the dealer portal demo and want one for my dealers." />
      <header style={{ background: G }} className="text-white">
        <div className="mx-auto flex max-w-[1300px] flex-wrap items-end justify-between gap-4 px-4 pt-5 sm:px-6">
          <div>
            <p className="text-[12px] text-white/60">Metro Electricals · dealer portal</p>
            <h1 className="text-[22px] font-semibold">{DEALER.name}</h1>
            <p className="text-[13px] text-white/70">
              {DEALER.code} · {DEALER.area} · {DEALER.slab} slab · {DEALER.days} days credit
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-6 pb-1 text-right">
            {[
              ["Credit limit", DEALER.limit],
              ["Outstanding", due],
              ["Available", available],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-[11.5px] text-white/60">{k}</dt>
                <dd className={cx("text-[17px] font-semibold tabular-nums", k === "Available" && (v as number) < 50000 && "text-[#ffd666]")} style={mono}>
                  {inr(v as number)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <nav className="mx-auto mt-3 flex max-w-[1300px] gap-1 overflow-x-auto px-4 sm:px-6">
          {(
            [
              ["order", `New order${cart.length ? ` (${cart.length})` : ""}`],
              ["prices", "My price list"],
              ["orders", "Orders"],
              ["ledger", "Ledger"],
            ] as const
          ).map(([id, l]) => (
            <button key={id} onClick={() => setTab(id)} className={cx("rounded-t-[6px] px-4 py-2.5 text-[13.5px] whitespace-nowrap", tab === id ? "bg-[#f3f4f1] font-semibold text-[#121614]" : "text-white/80 hover:text-white")}>
              {l}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1300px] px-4 py-6 sm:px-6">
        {tab === "order" && (
          <NewOrder
            cart={cart}
            setCart={setCart}
            addLines={addLines}
            available={available}
            onPlace={(total, needsApproval) => {
              const no = `SO-26-${s.seq + 1}`;
              set((p) => ({ ...p, seq: p.seq + 1, orders: [{ no, at: Date.now(), lines: cart, total, status: needsApproval ? "Awaiting credit approval" : "Placed" }, ...p.orders] }));
              setCart([]);
              setTab("orders");
            }}
          />
        )}
        {tab === "prices" && (
          <Prices
            onAdd={(code) => {
              addLines([{ code, qty: 1 }]);
            }}
            cart={cart}
          />
        )}
        {tab === "orders" && (
          <Orders
            orders={s.orders}
            reorder={(o) => {
              addLines(o.lines);
              setTab("order");
            }}
          />
        )}
        {tab === "ledger" && <Ledger ledger={s.ledger} />}
      </main>
      <SystemFooter>
        <button onClick={reset} className="underline underline-offset-2">
          Reset sample data
        </button>
      </SystemFooter>
    </div>
  );
}

/* --------------------------------------------------------------- new order */

function NewOrder({ cart, setCart, addLines, available, onPlace }: { cart: Line[]; setCart: (fn: (c: Line[]) => Line[]) => void; addLines: (l: Line[]) => void; available: number; onPlace: (total: number, approval: boolean) => void }) {
  const [paste, setPaste] = useState("");
  const [bad, setBad] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [confirm, setConfirm] = useState(false);
  const hits = q.trim().length > 1 ? SKUS.filter((s) => `${s.code} ${s.name}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];

  function parse() {
    const lines: Line[] = [];
    const wrong: string[] = [];
    for (const raw of paste.split(/\n|,|;/)) {
      const t = raw.trim();
      if (!t) continue;
      const m = t.match(/^([A-Za-z0-9.-]+)\s*[x×*: ]\s*(\d+)$/) ?? t.match(/^([A-Za-z0-9.-]+)\s+(\d+)$/);
      const sku = m && SKUS.find((s) => s.code.toLowerCase() === m[1].toLowerCase());
      if (m && sku && Number(m[2]) > 0) lines.push({ code: sku.code, qty: Number(m[2]) });
      else wrong.push(t);
    }
    addLines(lines);
    setBad(wrong);
    if (lines.length) setPaste(wrong.join("\n"));
  }

  const rows = cart.map((l) => ({ l, s: SKUS.find((x) => x.code === l.code)! }));
  const taxable = rows.reduce((a, r) => a + rate(r.s) * r.l.qty, 0);
  const tax = (taxable * GST) / 100;
  const total = taxable + tax;
  const over = total > available;

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <div className="space-y-5">
        <section className="rounded-[8px] border border-[#dfe2dc] bg-white p-4">
          <h2 className="text-[15px] font-semibold">Quick order by code</h2>
          <p className="text-[12.5px] text-[#5d665f]">One line per item: code and quantity. Paste straight from your own sheet.</p>
          <textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={6} placeholder={"WR-FR-1.5 20\nMCB-SP-16C x 24\nLED-BL-9 100"} className="mt-3 w-full rounded-[6px] border border-[#d4d8d1] p-3 text-[13px] outline-none focus:border-[#121614]" style={mono} />
          <button onClick={parse} disabled={!paste.trim()} className="mt-2 h-10 w-full rounded-[6px] text-[13.5px] font-semibold text-white disabled:opacity-40" style={{ background: G }}>
            Add to order
          </button>
          {bad.length > 0 && <p className="mt-2 text-[12.5px] text-[#b42318]">Not recognised, check the code: {bad.join(", ")}</p>}
        </section>
        <section className="rounded-[8px] border border-[#dfe2dc] bg-white p-4">
          <h2 className="text-[15px] font-semibold">Or search</h2>
          <label className="relative mt-2 block">
            <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-[#8a938c]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or code" className="h-10 w-full rounded-[6px] border border-[#d4d8d1] pr-3 pl-9 text-[13.5px] outline-none focus:border-[#121614]" />
          </label>
          <ul className="mt-2">
            {hits.map((s) => (
              <li key={s.code} className="flex items-center gap-2 border-b border-[#eef0ec] py-2 text-[13px] last:border-0">
                <span className="min-w-0 flex-1">
                  {s.name}
                  <span className="block text-[11.5px] text-[#5d665f]" style={mono}>
                    {s.code} · {inr(rate(s), 2)}
                  </span>
                </span>
                <button onClick={() => addLines([{ code: s.code, qty: 1 }])} className="h-8 rounded-[6px] border border-[#d4d8d1] px-3 text-[12.5px]">
                  Add
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="self-start rounded-[8px] border border-[#dfe2dc] bg-white">
        <h2 className="border-b border-[#eef0ec] px-4 py-3 text-[15px] font-semibold">Order</h2>
        {!rows.length ? (
          <p className="px-4 py-10 text-center text-[13.5px] text-[#5d665f]">No items yet. Paste codes on the left, or reorder from a past order.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-[13px]">
                <thead className="text-left text-[11.5px] text-[#5d665f]">
                  <tr>
                    {["Item", "MRP", "Your disc.", "Rate", "Qty", "Amount", ""].map((h) => (
                      <th key={h} className={cx("px-4 py-2 font-medium", h !== "Item" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ l, s }) => (
                    <tr key={l.code} className="border-t border-[#eef0ec]">
                      <td className="px-4 py-2">
                        {s.name}
                        <span className="block text-[11.5px] text-[#5d665f]" style={mono}>
                          {s.code} · {s.pack}
                          {s.stock !== "in" && <span className="text-[#9a6700]"> · {s.stock === "low" ? "low stock" : "on order, 7 to 10 days"}</span>}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right text-[#8a938c] line-through" style={mono}>
                        {inr(s.mrp)}
                      </td>
                      <td className="px-4 py-2 text-right" style={mono}>
                        {DISC[s.cat]}%
                      </td>
                      <td className="px-4 py-2 text-right" style={mono}>
                        {inr(rate(s), 2)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <input
                          type="number"
                          min={1}
                          value={l.qty}
                          onChange={(e) => {
                            const v = Math.max(1, Math.floor(Number(e.target.value) || 1));
                            setCart((c) => c.map((x) => (x.code === l.code ? { ...x, qty: v } : x)));
                          }}
                          aria-label={`Quantity of ${s.code}`}
                          className="h-8 w-20 rounded-[4px] border border-[#d4d8d1] px-2 text-right"
                          style={mono}
                        />
                      </td>
                      <td className="px-4 py-2 text-right" style={mono}>
                        {inr(rate(s) * l.qty, 2)}
                      </td>
                      <td className="px-2 py-2">
                        <button onClick={() => setCart((c) => c.filter((x) => x.code !== l.code))} aria-label={`Remove ${s.code}`} className="p-1.5 text-[#8a938c] hover:text-[#b42318]">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="ml-auto max-w-[320px] space-y-1 px-4 py-3 text-[13.5px]">
              {[
                ["Taxable value", taxable],
                ["CGST 9%", tax / 2],
                ["SGST 9%", tax / 2],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between">
                  <dt className="text-[#5d665f]">{k}</dt>
                  <dd style={mono}>{inr(v as number, 2)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#eef0ec] pt-2 text-[16px] font-semibold">
                <dt>Order total</dt>
                <dd style={mono}>{inr(total, 2)}</dd>
              </div>
            </dl>
            <div className="border-t border-[#eef0ec] px-4 py-3">
              {over ? (
                <div className="rounded-[6px] border border-[#f2c94c] bg-[#fff8db] p-3 text-[13px]">
                  <p className="font-semibold">This order is {inr(total - available)} over your available credit.</p>
                  <p className="mt-1 text-[#5d665f]">Clear part of your outstanding, reduce the order, or send it for approval. Your sales manager sees the request at once.</p>
                  <button onClick={() => onPlace(total, true)} className="mt-3 h-10 rounded-[6px] px-4 text-[13.5px] font-semibold" style={{ background: Y }}>
                    Send for credit approval
                  </button>
                </div>
              ) : confirm ? (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="mr-auto text-[13.5px]">
                    Place order for <strong style={mono}>{inr(total, 2)}</strong> on {DEALER.days} days credit?
                  </p>
                  <button onClick={() => setConfirm(false)} className="h-10 rounded-[6px] border border-[#d4d8d1] px-4 text-[13.5px]">
                    Back
                  </button>
                  <button onClick={() => onPlace(total, false)} className="h-10 rounded-[6px] px-5 text-[13.5px] font-semibold text-white" style={{ background: G }}>
                    Confirm order
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirm(true)} className="h-11 w-full rounded-[6px] text-[14px] font-semibold text-white" style={{ background: G }}>
                  Place order
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* --------------------------------------------------------------- price list */

function Prices({ onAdd, cart }: { onAdd: (code: string) => void; cart: Line[] }) {
  const [cat, setCat] = useState(CATS[0].id);
  const [q, setQ] = useState("");
  const list = SKUS.filter((s) => (q.trim() ? `${s.code} ${s.name}`.toLowerCase().includes(q.trim().toLowerCase()) : s.cat === cat));
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {CATS.map((c) => (
            <button key={c.id} onClick={() => (setCat(c.id), setQ(""))} className={cx("rounded-full border px-3 py-1.5 text-[13px] whitespace-nowrap", cat === c.id && !q ? "border-[#121614] bg-[#121614] text-white" : "border-[#d4d8d1] bg-white")}>
              {c.name} <span className="opacity-60">{DISC[c.id]}% off</span>
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all" className="ml-auto h-9 w-[220px] rounded-[6px] border border-[#d4d8d1] px-3 text-[13px]" />
      </div>
      <p className="mt-3 text-[12.5px] text-[#5d665f]">Rates are for the {DEALER.slab} slab, before 18% GST. Updated when the company revises prices; you see the change the same day.</p>
      <div className="mt-3 overflow-x-auto rounded-[8px] border border-[#dfe2dc] bg-white">
        <table className="w-full min-w-[680px] text-[13px]">
          <thead className="text-left text-[11.5px] text-[#5d665f]">
            <tr>
              {["Code", "Item", "Pack", "MRP", "Your rate", "Stock", ""].map((h) => (
                <th key={h} className="px-4 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.code} className="border-t border-[#eef0ec]">
                <td className="px-4 py-2" style={mono}>
                  {s.code}
                </td>
                <td className="px-4 py-2">
                  {s.name}
                  <span className="block text-[11.5px] text-[#5d665f]">{s.spec}</span>
                </td>
                <td className="px-4 py-2 text-[#5d665f]">{s.pack}</td>
                <td className="px-4 py-2 text-[#8a938c]" style={mono}>
                  {inr(s.mrp)}
                </td>
                <td className="px-4 py-2 font-semibold" style={mono}>
                  {inr(rate(s), 2)}
                </td>
                <td className={cx("px-4 py-2", s.stock === "in" ? "text-[#1e6b35]" : "text-[#9a6700]")}>{s.stock === "in" ? "In stock" : s.stock === "low" ? "Low" : "On order"}</td>
                <td className="px-4 py-2 text-right">
                  <button onClick={() => onAdd(s.code)} className="h-8 rounded-[6px] border border-[#d4d8d1] px-3 text-[12.5px]">
                    {cart.some((c) => c.code === s.code) ? "Add 1 more" : "Add"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* --------------------------------------------------------------- orders & ledger */

function Orders({ orders, reorder }: { orders: Order[]; reorder: (o: Order) => void }) {
  const [open, setOpen] = useState<string | null>(orders[0]?.no ?? null);
  const cls: Record<Order["status"], string> = { Placed: "bg-[#e8f0fe] text-[#1a4fb0]", Packed: "bg-[#e8f0fe] text-[#1a4fb0]", Dispatched: "bg-[#fff4d6] text-[#7a5200]", Delivered: "bg-[#e6f4ea] text-[#1e6b35]", "Awaiting credit approval": "bg-[#fde8e6] text-[#a1251b]" };
  return (
    <ul className="space-y-2">
      {orders.map((o) => (
        <li key={o.no} className="rounded-[8px] border border-[#dfe2dc] bg-white">
          <button onClick={() => setOpen(open === o.no ? null : o.no)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left">
            <span className="font-semibold" style={mono}>
              {o.no}
            </span>
            <span className="text-[13px] text-[#5d665f]">
              {fmtDay(o.at)} · {o.lines.length} items
            </span>
            <span className={cx("rounded-[4px] px-2 py-0.5 text-[12px] font-medium", cls[o.status])}>{o.status}</span>
            <span className="ml-auto font-semibold" style={mono}>
              {inr(o.total, 2)}
            </span>
          </button>
          {open === o.no && (
            <div className="border-t border-[#eef0ec] px-4 py-3">
              <ul className="text-[13px]">
                {o.lines.map((l) => {
                  const s = SKUS.find((x) => x.code === l.code)!;
                  return (
                    <li key={l.code} className="flex justify-between py-1">
                      <span>
                        {s.name} <span className="text-[#5d665f]" style={mono}>
                          {l.code}
                        </span>
                      </span>
                      <span style={mono}>× {l.qty}</span>
                    </li>
                  );
                })}
              </ul>
              {o.status === "Dispatched" && <p className="mt-2 text-[12.5px] text-[#5d665f]">Sent by our van, route East Delhi. Expected tomorrow before 1 PM.</p>}
              <button onClick={() => reorder(o)} className="mt-3 h-9 rounded-[6px] border border-[#121614] px-4 text-[13px]">
                Order these again
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Ledger({ ledger }: { ledger: Led[] }) {
  const rows = useMemo(() => {
    let bal = 0;
    return [...ledger]
      .sort((a, b) => a.at - b.at)
      .map((e) => {
        bal += e.kind === "Invoice" ? e.amount : -e.amount;
        return { ...e, bal };
      });
  }, [ledger]);
  const t = today0();
  const overdue = ledger.filter((e) => e.kind === "Invoice" && t - e.at > DEALER.days * DAY).reduce((a, e) => a + e.amount, 0);
  const paid = ledger.filter((e) => e.kind !== "Invoice").reduce((a, e) => a + e.amount, 0);
  const overdueLeft = Math.max(0, overdue - paid);
  function download() {
    const csv = [["Date", "Reference", "Type", "Debit", "Credit", "Balance"], ...rows.map((r) => [fmtDay(r.at), r.ref, r.kind, r.kind === "Invoice" ? r.amount : "", r.kind !== "Invoice" ? r.amount : "", r.bal.toFixed(2)])].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${DEALER.code}-statement.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {overdueLeft > 0 ? (
          <p className="rounded-[6px] bg-[#fde8e6] px-3 py-2 text-[13px] text-[#a1251b]">
            {inr(overdueLeft)} is past {DEALER.days} days. Pay by UPI or NEFT and share the UTR here.
          </p>
        ) : (
          <p className="rounded-[6px] bg-[#e6f4ea] px-3 py-2 text-[13px] text-[#1e6b35]">Nothing is past the {DEALER.days}-day credit period.</p>
        )}
        <button onClick={download} className="ml-auto h-9 rounded-[6px] border border-[#121614] px-4 text-[13px]">
          Download statement
        </button>
      </div>
      <div className="overflow-x-auto rounded-[8px] border border-[#dfe2dc] bg-white">
        <table className="w-full min-w-[640px] text-[13px]">
          <thead className="text-left text-[11.5px] text-[#5d665f]">
            <tr>
              {["Date", "Reference", "Type", "Debit", "Credit", "Balance"].map((h) => (
                <th key={h} className={cx("px-4 py-2.5 font-medium", ["Debit", "Credit", "Balance"].includes(h) && "text-right")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-[#eef0ec]">
                <td className="px-4 py-2">{fmtDay(r.at)}</td>
                <td className="px-4 py-2" style={mono}>
                  {r.ref}
                </td>
                <td className="px-4 py-2">{r.kind}</td>
                <td className="px-4 py-2 text-right" style={mono}>
                  {r.kind === "Invoice" ? inr(r.amount) : ""}
                </td>
                <td className="px-4 py-2 text-right text-[#1e6b35]" style={mono}>
                  {r.kind !== "Invoice" ? inr(r.amount) : ""}
                </td>
                <td className="px-4 py-2 text-right font-semibold" style={mono}>
                  {inr(r.bal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
