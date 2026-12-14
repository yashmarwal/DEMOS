import { useEffect, useMemo, useReducer, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Boxes,
  FileText,
  LayoutDashboard,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
  Inbox,
  CheckCircle2,
} from "lucide-react";
import { SystemBar, SystemFooter } from "./SystemChrome";
import {
  MONTHLY_SALES,
  SELLER,
  SOURCES,
  STAGES,
  STATES,
  daysFromToday,
  monthLabels,
  seed,
  totals,
} from "./orderDeskData";
import type { Customer, DeskState, Doc, DocKind, Enquiry, Line, Source, Stage } from "./orderDeskData";
import { amountInWords, cx, inr, num } from "@/lib/format";
import { WhatsAppGlyph } from "@/components/Icon";

/* ------------------------------------------------------------------ state */

const KEY = "phaseline-order-desk-v1";

type Action =
  | { type: "moveEnquiry"; id: string; stage: Stage }
  | { type: "addEnquiry"; enquiry: Enquiry }
  | { type: "saveDoc"; doc: Doc }
  | { type: "docStatus"; id: string; status: Doc["status"] }
  | { type: "stock"; itemId: string; delta: number }
  | { type: "addCustomer"; customer: Customer }
  | { type: "reset" };

function reducer(s: DeskState, a: Action): DeskState {
  switch (a.type) {
    case "moveEnquiry":
      return { ...s, enquiries: s.enquiries.map((e) => (e.id === a.id ? { ...e, stage: a.stage } : e)) };
    case "addEnquiry":
      return { ...s, enquiries: [a.enquiry, ...s.enquiries] };
    case "saveDoc": {
      const exists = s.docs.some((d) => d.id === a.doc.id);
      let next: DeskState = { ...s, docs: exists ? s.docs.map((d) => (d.id === a.doc.id ? a.doc : d)) : [a.doc, ...s.docs] };
      if (!exists) next.seq = s.seq + 1;
      // A new tax invoice takes the goods out of stock.
      if (!exists && a.doc.kind === "Tax invoice") {
        next = {
          ...next,
          items: next.items.map((it) => {
            const used = a.doc.lines.filter((l) => l.itemId === it.id).reduce((t, l) => t + l.qty, 0);
            return used ? { ...it, stock: Math.max(0, it.stock - used) } : it;
          }),
        };
      }
      // Linked enquiry moves forward on its own.
      if (a.doc.enquiryId) {
        const stage: Stage = a.doc.kind === "Tax invoice" ? "Won" : "Quoted";
        next = {
          ...next,
          enquiries: next.enquiries.map((e) =>
            e.id === a.doc.enquiryId && e.stage !== "Won" && e.stage !== "Lost" ? { ...e, stage: e.stage === "Negotiation" && stage === "Quoted" ? e.stage : stage } : e,
          ),
        };
      }
      return next;
    }
    case "docStatus":
      return { ...s, docs: s.docs.map((d) => (d.id === a.id ? { ...d, status: a.status } : d)) };
    case "stock":
      return { ...s, items: s.items.map((it) => (it.id === a.itemId ? { ...it, stock: Math.max(0, it.stock + a.delta) } : it)) };
    case "addCustomer":
      return { ...s, customers: [...s.customers, a.customer] };
    case "reset":
      return seed();
  }
}

function load(): DeskState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as DeskState;
      if (Array.isArray(s.customers) && Array.isArray(s.items) && Array.isArray(s.enquiries) && Array.isArray(s.docs)) return s;
    }
  } catch {
    /* fall back to sample data */
  }
  return seed();
}

const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => daysFromToday(0);
const fmtDate = (d: string) => {
  const t = new Date(d + "T00:00:00");
  return Number.isNaN(t.getTime()) ? d : t.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const shortDate = (d: string) => {
  const t = new Date(d + "T00:00:00");
  return Number.isNaN(t.getTime()) ? d : t.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};
const lakh = (n: number) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : `₹${(n / 1e5).toFixed(1)} L`);
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/* ------------------------------------------------------------------ small UI */

const input =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[14px] text-ink outline-none transition focus:border-pl-gold focus:ring-2 focus:ring-pl-gold/25";
const btn = "focus-ring inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition";
const btnDark = cx(btn, "bg-pl-navy text-pl-cream hover:bg-pl-navy/90");
const btnGold = cx(btn, "bg-pl-gold text-pl-navy hover:brightness-105");
const btnLine = cx(btn, "border border-line bg-white text-ink hover:border-ink/30");

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-[18px] border border-line bg-white p-5", className)}>{children}</div>;
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-medium text-muted">{label}</span>
      {children}
      {hint}
    </label>
  );
}

const STAGE_TONE: Record<Stage, string> = {
  New: "bg-sky-50 text-sky-800 border-sky-200",
  Quoted: "bg-amber-50 text-amber-800 border-amber-200",
  Negotiation: "bg-violet-50 text-violet-800 border-violet-200",
  Won: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Lost: "bg-stone-100 text-stone-600 border-stone-200",
};

function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium", className)}>{children}</span>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <motion.div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-pl-navy/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-lenis-prevent
        className="max-h-[92svh] w-full max-w-[560px] overflow-y-auto rounded-t-[22px] bg-bg p-6 shadow-2xl sm:rounded-[22px]"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-[24px] leading-tight">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="focus-ring grid h-9 w-9 place-items-center rounded-full hover:bg-surface">
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ page */

type Tab = "dashboard" | "enquiries" | "docs" | "stock" | "customers";
const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={17} /> },
  { id: "enquiries", label: "Enquiries", icon: <Inbox size={17} /> },
  { id: "docs", label: "Quotes & invoices", icon: <FileText size={17} /> },
  { id: "stock", label: "Stock", icon: <Boxes size={17} /> },
  { id: "customers", label: "Customers", icon: <Users size={17} /> },
];

export function OrderDesk() {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [editing, setEditing] = useState<Doc | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const business = useMemo(() => {
    const n = new URLSearchParams(window.location.search).get("name");
    return n && n.trim() ? n.trim().slice(0, 60) : SELLER.name;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: the demo still works for this visit */
    }
  }, [state]);

  const go = (t: Tab) => {
    setTab(t);
    setEditing(null);
    window.scrollTo({ top: 0 });
  };

  const newDoc = (kind: DocKind, from?: Partial<Doc>): Doc => ({
    id: uid(),
    number: `STC/${kind === "Quotation" ? "Q" : "INV"}/${String(state.seq).padStart(4, "0")}`,
    kind,
    date: today(),
    customerId: state.customers[0]?.id ?? "",
    lines: [],
    status: "Draft",
    ...from,
  });

  const quoteFromEnquiry = (e: Enquiry) => {
    const it = state.items.find((i) => i.id === e.itemId);
    setEditing(newDoc("Quotation", { customerId: e.customerId, enquiryId: e.id, lines: it ? [{ itemId: it.id, qty: e.qty, rate: it.rate }] : [] }));
    setTab("docs");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-svh bg-bg text-ink">
      <SystemBar
        title="Order Desk · sample business system"
        note="Enquiries, GST quotations and invoices, stock and customers in one place. Changes stay in this browser."
        waText="Hi Phaseline, I saw the Order Desk demo. I'd like a system like this for my business."
      />

      <div className="no-print border-b border-line bg-white/70">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-pl-navy font-display text-[17px] text-pl-cream">
              {business
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
                .toUpperCase()}
            </span>
            <div>
              <p className="font-display text-[20px] leading-tight">{business}</p>
              <p className="text-[12px] text-muted">Order Desk · sample data · {fmtDate(today())}</p>
            </div>
          </div>
          <button type="button" className={cx(btnLine, "py-2 text-[12.5px]")} onClick={() => setConfirmReset(true)}>
            <RotateCcw size={14} /> Reset sample data
          </button>
        </div>
        <nav className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-3 no-scrollbar sm:px-5" aria-label="Order Desk sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => go(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={cx(
                "focus-ring relative inline-flex shrink-0 items-center gap-2 px-3 py-3 text-[13.5px] font-medium transition",
                tab === t.id ? "text-ink" : "text-muted hover:text-ink",
              )}
            >
              {t.icon} {t.label}
              {tab === t.id && <motion.span layoutId="desk-tab" className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-pl-gold" />}
            </button>
          ))}
        </nav>
      </div>

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div key={tab + (editing ? "-edit" : "")} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            {tab === "dashboard" && <Dashboard state={state} go={go} />}
            {tab === "enquiries" && <Enquiries state={state} dispatch={dispatch} onQuote={quoteFromEnquiry} />}
            {tab === "docs" &&
              (editing ? (
                <DocEditor
                  key={editing.id}
                  initial={editing}
                  state={state}
                  business={business}
                  onSave={(d) => {
                    dispatch({ type: "saveDoc", doc: d });
                    setEditing(d);
                  }}
                  onClose={() => setEditing(null)}
                  onConvert={(d) => setEditing(newDoc("Tax invoice", { customerId: d.customerId, lines: d.lines.map((l) => ({ ...l })), enquiryId: d.enquiryId }))}
                  onStatus={(id, status) => {
                    dispatch({ type: "docStatus", id, status });
                    setEditing((e) => (e && e.id === id ? { ...e, status } : e));
                  }}
                />
              ) : (
                <DocList state={state} onOpen={(d) => setEditing(d)} onNew={(k) => setEditing(newDoc(k))} />
              ))}
            {tab === "stock" && <Stock state={state} dispatch={dispatch} />}
            {tab === "customers" && <Customers state={state} dispatch={dispatch} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <SystemFooter>
        <p className="font-display text-[18px] text-ink">Want this with your products, GST details and team logins?</p>
        <p className="mt-1">Phaseline builds it on your data, with WhatsApp alerts, Tally export and staff roles.</p>
      </SystemFooter>

      <AnimatePresence>
        {confirmReset && (
          <Modal title="Reset sample data?" onClose={() => setConfirmReset(false)}>
            <p className="text-[14.5px] text-muted">This puts back the original sample enquiries, documents, stock and customers. Anything you added in this browser is removed.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className={btnLine} onClick={() => setConfirmReset(false)}>
                Keep my changes
              </button>
              <button
                type="button"
                className={btnDark}
                onClick={() => {
                  dispatch({ type: "reset" });
                  setEditing(null);
                  setConfirmReset(false);
                }}
              >
                Reset
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ dashboard */

function docTotal(d: Doc, s: DeskState) {
  const c = s.customers.find((x) => x.id === d.customerId);
  return totals(d.lines, s.items, c?.state ?? SELLER.state).total;
}

function Dashboard({ state, go }: { state: DeskState; go: (t: Tab) => void }) {
  const open = state.enquiries.filter((e) => e.stage === "New" || e.stage === "Quoted" || e.stage === "Negotiation");
  const pipeline = open.reduce((t, e) => t + e.value, 0);
  const month = today().slice(0, 7);
  const billed = state.docs.filter((d) => d.kind === "Tax invoice" && d.date.startsWith(month)).reduce((t, d) => t + docTotal(d, state), 0);
  const unpaid = state.docs.filter((d) => d.kind === "Tax invoice" && d.status !== "Paid").reduce((t, d) => t + docTotal(d, state), 0);
  const low = state.items.filter((i) => i.stock < i.reorder);
  const due = open.filter((e) => e.followUp <= today()).sort((a, b) => a.followUp.localeCompare(b.followUp));
  const won = state.enquiries.filter((e) => e.stage === "Won").length;
  const lost = state.enquiries.filter((e) => e.stage === "Lost").length;
  const winRate = won + lost ? Math.round((won / (won + lost)) * 100) : 0;
  const cust = (id: string) => state.customers.find((c) => c.id === id);
  const item = (id: string) => state.items.find((i) => i.id === id);

  const kpis = [
    { label: "Open enquiries", value: String(open.length), sub: `${lakh(pipeline)} in the pipeline`, tab: "enquiries" as Tab },
    { label: "Billed this month", value: inr(billed), sub: `${inr(unpaid)} still to collect`, tab: "docs" as Tab },
    { label: "Win rate", value: `${winRate}%`, sub: `${won} won, ${lost} lost`, tab: "enquiries" as Tab },
    { label: "Low stock", value: String(low.length), sub: low.length ? "items below reorder level" : "all items above reorder level", tab: "stock" as Tab },
  ];

  const bySource = SOURCES.map((s) => ({ s, n: state.enquiries.filter((e) => e.source === s).length }));
  const maxSource = Math.max(1, ...bySource.map((b) => b.n));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-pl-gold">Good day</p>
        <h1 className="mt-1 font-display text-[clamp(28px,4vw,40px)] leading-tight">
          {due.length ? `${due.length} follow-up${due.length > 1 ? "s" : ""} due today` : "No follow-ups due today"}
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k, i) => (
          <motion.button
            type="button"
            key={k.label}
            onClick={() => go(k.tab)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="focus-ring rounded-[18px] border border-line bg-white p-4 text-left transition hover:border-pl-gold/60 sm:p-5"
          >
            <p className="text-[12px] font-medium text-muted">{k.label}</p>
            <p className="mt-2 font-display text-[clamp(22px,3vw,32px)] leading-none tabular-nums">{k.value}</p>
            <p className="mt-2 text-[12px] text-muted">{k.sub}</p>
          </motion.button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[20px]">Sales, last six months</h2>
            <span className="text-[12px] text-muted">sample figures</span>
          </div>
          <SalesChart />
        </Card>
        <Card>
          <h2 className="font-display text-[20px]">Where enquiries come from</h2>
          <ul className="mt-4 space-y-3">
            {bySource.map((b) => (
              <li key={b.s}>
                <div className="flex justify-between text-[13px]">
                  <span>{b.s}</span>
                  <span className="tabular-nums text-muted">{b.n}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                  <motion.div className="h-full rounded-full bg-pl-gold" initial={{ width: 0 }} animate={{ width: `${(b.n / maxSource) * 100}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[20px]">Follow-ups due</h2>
            <button type="button" className="text-[13px] font-medium text-pl-gold hover:underline" onClick={() => go("enquiries")}>
              All enquiries
            </button>
          </div>
          {due.length === 0 ? (
            <p className="mt-4 text-[14px] text-muted">Nothing due. New follow-ups show here on their date.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {due.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">{cust(e.customerId)?.name}</p>
                    <p className="truncate text-[12.5px] text-muted">
                      {item(e.itemId)?.name} · {num(e.qty)} {item(e.itemId)?.unit} · {e.followUp < today() ? <span className="text-red-600">overdue since {shortDate(e.followUp)}</span> : "today"}
                    </p>
                  </div>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Hi ${cust(e.customerId)?.contact.split(" ")[0] ?? ""}, following up on your enquiry for ${item(e.itemId)?.name}. Shall I share the latest price?`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full bg-wa px-3 py-1.5 text-[12px] font-semibold text-white"
                  >
                    <WhatsAppGlyph size={14} /> Follow up
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[20px]">Low stock</h2>
            <button type="button" className="text-[13px] font-medium text-pl-gold hover:underline" onClick={() => go("stock")}>
              Stock
            </button>
          </div>
          {low.length === 0 ? (
            <p className="mt-4 text-[14px] text-muted">Every item is above its reorder level.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {low.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  <AlertTriangle size={17} className="shrink-0 text-amber-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">{i.name}</p>
                    <p className="text-[12.5px] text-muted">
                      {num(i.stock)} {i.unit} left, reorder at {num(i.reorder)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function SalesChart() {
  const labels = monthLabels(6);
  const max = Math.max(...MONTHLY_SALES) * 1.15;
  const W = 600;
  const H = 240;
  const pad = { l: 8, r: 8, t: 26, b: 28 };
  const bw = (W - pad.l - pad.r) / MONTHLY_SALES.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 h-auto w-full" role="img" aria-label="Monthly sales bar chart">
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1={pad.l} x2={W - pad.r} y1={pad.t + (H - pad.t - pad.b) * g} y2={pad.t + (H - pad.t - pad.b) * g} stroke="currentColor" strokeOpacity={0.08} />
      ))}
      {MONTHLY_SALES.map((v, i) => {
        const h = ((H - pad.t - pad.b) * v) / max;
        const x = pad.l + i * bw + bw * 0.2;
        const y = H - pad.b - h;
        const last = i === MONTHLY_SALES.length - 1;
        return (
          <g key={i}>
            <motion.rect
              x={x}
              width={bw * 0.6}
              rx={8}
              fill={last ? "#b08d57" : "#1f2a3a"}
              fillOpacity={last ? 1 : 0.85}
              initial={{ y: H - pad.b, height: 0 }}
              animate={{ y, height: h }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <title>{`${labels[i]}: ${inr(v)}`}</title>
            </motion.rect>
            <text x={x + bw * 0.3} y={y - 8} textAnchor="middle" fontSize="12" fill="currentColor" fillOpacity={0.7}>
              {lakh(v)}
            </text>
            <text x={x + bw * 0.3} y={H - 8} textAnchor="middle" fontSize="12" fill="currentColor" fillOpacity={0.55}>
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ enquiries */

function Enquiries({ state, dispatch, onQuote }: { state: DeskState; dispatch: (a: Action) => void; onQuote: (e: Enquiry) => void }) {
  const [adding, setAdding] = useState(false);
  const cust = (id: string) => state.customers.find((c) => c.id === id);
  const item = (id: string) => state.items.find((i) => i.id === id);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(26px,3.5vw,36px)] leading-tight">Enquiries</h1>
          <p className="text-[13.5px] text-muted">Every lead from WhatsApp, the website, calls and fairs, with a follow-up date.</p>
        </div>
        <button type="button" className={btnDark} onClick={() => setAdding(true)}>
          <Plus size={16} /> New enquiry
        </button>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-lenis-prevent>
        <div className="grid min-w-[1100px] grid-cols-5 gap-3">
          {STAGES.map((stage, si) => {
            const list = state.enquiries.filter((e) => e.stage === stage);
            const value = list.reduce((t, e) => t + e.value, 0);
            return (
              <section key={stage} className="flex flex-col rounded-[18px] bg-surface/70 p-2.5" aria-label={stage}>
                <header className="flex items-center justify-between px-1.5 pb-2.5 pt-1">
                  <Pill className={STAGE_TONE[stage]}>
                    {stage} · {list.length}
                  </Pill>
                  <span className="text-[11.5px] tabular-nums text-muted">{lakh(value)}</span>
                </header>
                <div className="flex flex-1 flex-col gap-2.5">
                  <AnimatePresence initial={false}>
                    {list.map((e) => (
                      <motion.article
                        layout
                        key={e.id}
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-2xl border border-line bg-white p-3.5"
                      >
                        <p className="text-[13.5px] font-semibold leading-snug">{cust(e.customerId)?.name ?? "Unknown customer"}</p>
                        <p className="mt-0.5 text-[12px] text-muted">
                          {cust(e.customerId)?.city} · {e.source} · {shortDate(e.date)}
                        </p>
                        <p className="mt-2.5 text-[13px]">
                          {item(e.itemId)?.name}
                          <br />
                          <span className="tabular-nums text-muted">
                            {num(e.qty)} {item(e.itemId)?.unit} · {inr(e.value)}
                          </span>
                        </p>
                        {e.note && <p className="mt-2 rounded-lg bg-surface px-2.5 py-1.5 text-[12px] text-muted">{e.note}</p>}
                        {stage !== "Won" && stage !== "Lost" && (
                          <p className={cx("mt-2 text-[11.5px]", e.followUp < today() ? "text-red-600" : "text-muted")}>
                            Follow up {e.followUp === today() ? "today" : shortDate(e.followUp)}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move back to ${STAGES[si - 1] ?? ""}`}
                            disabled={si === 0}
                            onClick={() => dispatch({ type: "moveEnquiry", id: e.id, stage: STAGES[si - 1] })}
                            className="focus-ring grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:text-ink disabled:opacity-30"
                          >
                            <ArrowLeft size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move to ${STAGES[si + 1] ?? ""}`}
                            disabled={si === STAGES.length - 1}
                            onClick={() => dispatch({ type: "moveEnquiry", id: e.id, stage: STAGES[si + 1] })}
                            className="focus-ring grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:text-ink disabled:opacity-30"
                          >
                            <ArrowRight size={14} />
                          </button>
                          {(stage === "New" || stage === "Negotiation") && (
                            <button type="button" onClick={() => onQuote(e)} className="focus-ring ml-auto rounded-full bg-pl-navy px-3 py-1.5 text-[12px] font-semibold text-pl-cream">
                              Make quote
                            </button>
                          )}
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                  {list.length === 0 && <p className="px-2 py-6 text-center text-[12.5px] text-muted">Nothing here</p>}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {adding && (
          <Modal title="New enquiry" onClose={() => setAdding(false)}>
            <EnquiryForm
              state={state}
              onSubmit={(e) => {
                dispatch({ type: "addEnquiry", enquiry: e });
                setAdding(false);
              }}
            />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function EnquiryForm({ state, onSubmit }: { state: DeskState; onSubmit: (e: Enquiry) => void }) {
  const [customerId, setCustomerId] = useState(state.customers[0]?.id ?? "");
  const [source, setSource] = useState<Source>("WhatsApp");
  const [itemId, setItemId] = useState(state.items[0]?.id ?? "");
  const [qty, setQty] = useState("1000");
  const [followUp, setFollowUp] = useState(daysFromToday(1));
  const [note, setNote] = useState("");
  const it = state.items.find((i) => i.id === itemId);
  const q = Math.max(0, Number(qty) || 0);
  return (
    <form
      className="space-y-4"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!customerId || !it || q <= 0) return;
        onSubmit({ id: uid(), date: today(), customerId, source, itemId, qty: q, value: Math.round(q * it.rate), stage: "New", followUp, note: note.trim() });
      }}
    >
      <Field label="Customer">
        <select className={input} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          {state.customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}, {c.city}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Came from">
          <select className={input} value={source} onChange={(e) => setSource(e.target.value as Source)}>
            {SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Follow up on">
          <input type="date" className={input} value={followUp} onChange={(e) => setFollowUp(e.target.value)} required />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <Field label="Product">
          <select className={input} value={itemId} onChange={(e) => setItemId(e.target.value)}>
            {state.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={`Quantity (${it?.unit ?? ""})`}>
          <input type="number" min={1} inputMode="numeric" className={input} value={qty} onChange={(e) => setQty(e.target.value)} required />
        </Field>
      </div>
      <Field label="Note">
        <input className={input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Colours, delivery date, price asked..." />
      </Field>
      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-[13px] text-muted">Approx. value {it ? inr(q * it.rate) : "-"}</p>
        <button type="submit" className={btnDark}>
          Add enquiry
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ documents */

function DocList({ state, onOpen, onNew }: { state: DeskState; onOpen: (d: Doc) => void; onNew: (k: DocKind) => void }) {
  const [filter, setFilter] = useState<"All" | DocKind>("All");
  const list = state.docs.filter((d) => filter === "All" || d.kind === filter);
  const cust = (id: string) => state.customers.find((c) => c.id === id);
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(26px,3.5vw,36px)] leading-tight">Quotes & invoices</h1>
          <p className="text-[13.5px] text-muted">GST is worked out for you: CGST and SGST inside {SELLER.state}, IGST for other states.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={btnLine} onClick={() => onNew("Quotation")}>
            <Plus size={16} /> Quotation
          </button>
          <button type="button" className={btnDark} onClick={() => onNew("Tax invoice")}>
            <Plus size={16} /> Tax invoice
          </button>
        </div>
      </div>
      <div className="mb-4 flex gap-2">
        {(["All", "Quotation", "Tax invoice"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cx("focus-ring rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition", filter === f ? "border-pl-navy bg-pl-navy text-pl-cream" : "border-line bg-white text-muted hover:text-ink")}
          >
            {f === "All" ? "All" : f === "Quotation" ? "Quotations" : "Invoices"}
          </button>
        ))}
      </div>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="bg-surface/70 text-[12px] text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Number</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((d) => (
                <tr key={d.id} className="transition hover:bg-surface/40">
                  <td className="px-5 py-3.5">
                    <p className="font-medium">{d.number}</p>
                    <p className="text-[12px] text-muted">{d.kind}</p>
                  </td>
                  <td className="px-5 py-3.5">{cust(d.customerId)?.name}</td>
                  <td className="px-5 py-3.5 text-muted">{fmtDate(d.date)}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{inr(docTotal(d, state))}</td>
                  <td className="px-5 py-3.5">
                    <Pill
                      className={
                        d.status === "Paid" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : d.status === "Sent" ? "border-sky-200 bg-sky-50 text-sky-800" : "border-stone-200 bg-stone-100 text-stone-600"
                      }
                    >
                      {d.status}
                    </Pill>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button type="button" className="focus-ring rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium hover:border-ink/30" onClick={() => onOpen(d)}>
                      Open
                    </button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-muted">
                    Nothing yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function DocEditor({
  initial,
  state,
  business,
  onSave,
  onClose,
  onConvert,
  onStatus,
}: {
  initial: Doc;
  state: DeskState;
  business: string;
  onSave: (d: Doc) => void;
  onClose: () => void;
  onConvert: (d: Doc) => void;
  onStatus: (id: string, s: Doc["status"]) => void;
}) {
  const [doc, setDoc] = useState<Doc>(initial);
  const [savedFlash, setSavedFlash] = useState(false);
  const saved = state.docs.some((d) => d.id === doc.id);
  const stored = state.docs.find((d) => d.id === doc.id);
  const dirty = !stored || JSON.stringify({ ...stored, status: 0 }) !== JSON.stringify({ ...doc, status: 0 });
  const customer = state.customers.find((c) => c.id === doc.customerId);
  const t = totals(doc.lines, state.items, customer?.state ?? SELLER.state);
  const isInvoice = doc.kind === "Tax invoice";

  const setLine = (i: number, patch: Partial<Line>) => setDoc((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  const addLine = () => {
    const used = new Set(doc.lines.map((l) => l.itemId));
    const it = state.items.find((x) => !used.has(x.id)) ?? state.items[0];
    if (it) setDoc((d) => ({ ...d, lines: [...d.lines, { itemId: it.id, qty: it.unit === "m" ? 500 : 10, rate: it.rate }] }));
  };

  const save = () => {
    const clean = { ...doc, lines: doc.lines.filter((l) => l.qty > 0), status: doc.status === "Draft" ? ("Sent" as const) : doc.status };
    setDoc(clean);
    onSave(clean);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  };

  const shareText = [
    `${doc.kind} ${doc.number} from ${business}`,
    ...doc.lines.map((l) => {
      const it = state.items.find((x) => x.id === l.itemId);
      return `• ${it?.name}: ${num(l.qty)} ${it?.unit} × ${inr(l.rate, 2)}`;
    }),
    `Total with GST: ${inr(t.total)}`,
  ].join("\n");

  return (
    <div>
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="focus-ring inline-flex items-center gap-2 rounded-full px-2 py-1 text-[13.5px] text-muted hover:text-ink" onClick={onClose}>
          <ArrowLeft size={15} /> All documents
        </button>
        <div className="flex flex-wrap gap-2">
          {saved && !isInvoice && (
            <button type="button" className={btnLine} onClick={() => onConvert(doc)}>
              Convert to tax invoice
            </button>
          )}
          {saved && isInvoice && doc.status !== "Paid" && (
            <button
              type="button"
              className={btnLine}
              onClick={() => {
                setDoc((d) => ({ ...d, status: "Paid" }));
                onStatus(doc.id, "Paid");
              }}
            >
              <CheckCircle2 size={16} /> Mark paid
            </button>
          )}
          <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" className={cx(btn, "bg-wa text-white hover:brightness-105")}>
            <WhatsAppGlyph size={16} /> Share
          </a>
          <button type="button" className={btnLine} onClick={() => window.print()} disabled={doc.lines.length === 0}>
            <Printer size={16} /> Print or PDF
          </button>
          <button type="button" className={btnGold} onClick={save} disabled={!customer || doc.lines.length === 0 || (saved && !dirty)}>
            {savedFlash ? "Saved" : saved ? (dirty ? "Save changes" : "Saved") : `Save ${isInvoice ? "invoice" : "quotation"}`}
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[440px_1fr]">
        <Card className="no-print h-fit space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Document">
              <input className={cx(input, "bg-surface/60")} value={`${doc.kind} · ${doc.number}`} readOnly />
            </Field>
            <Field label="Date">
              <input type="date" className={input} value={doc.date} onChange={(e) => setDoc({ ...doc, date: e.target.value })} />
            </Field>
          </div>
          <Field
            label="Customer"
            hint={customer && <span className="mt-1.5 block text-[12px] text-muted">{customer.state === SELLER.state ? "Same state: CGST + SGST" : `Other state (${customer.state}): IGST`}</span>}
          >
            <select className={input} value={doc.customerId} onChange={(e) => setDoc({ ...doc, customerId: e.target.value })}>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.city}
                </option>
              ))}
            </select>
          </Field>
          <div>
            <p className="mb-2 text-[12px] font-medium text-muted">Items</p>
            <div className="space-y-3">
              {doc.lines.map((l, i) => {
                const it = state.items.find((x) => x.id === l.itemId);
                return (
                  <div key={i} className="rounded-2xl border border-line p-3">
                    <div className="flex gap-2">
                      <select
                        aria-label="Product"
                        className={cx(input, "py-2")}
                        value={l.itemId}
                        onChange={(e) => {
                          const n = state.items.find((x) => x.id === e.target.value);
                          setLine(i, { itemId: e.target.value, rate: n?.rate ?? l.rate });
                        }}
                      >
                        {state.items.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label="Remove item"
                        className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-red-600"
                        onClick={() => setDoc((d) => ({ ...d, lines: d.lines.filter((_, j) => j !== i) }))}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <Field label={`Qty (${it?.unit ?? ""})`}>
                        <input type="number" min={0} className={cx(input, "py-2")} value={l.qty} onChange={(e) => setLine(i, { qty: Math.max(0, Number(e.target.value) || 0) })} />
                      </Field>
                      <Field label="Rate (₹)">
                        <input type="number" min={0} step="0.01" className={cx(input, "py-2")} value={l.rate} onChange={(e) => setLine(i, { rate: Math.max(0, Number(e.target.value) || 0) })} />
                      </Field>
                      <Field label={`GST ${it?.gst ?? 0}%`}>
                        <input className={cx(input, "bg-surface/60 py-2 tabular-nums")} value={num(l.qty * l.rate)} readOnly aria-label="Amount" />
                      </Field>
                    </div>
                    {isInvoice && it && l.qty > it.stock && <p className="mt-2 text-[12px] text-amber-700">Only {num(it.stock)} {it.unit} in stock.</p>}
                  </div>
                );
              })}
            </div>
            <button type="button" className={cx(btnLine, "mt-3 w-full")} onClick={addLine}>
              <Plus size={16} /> Add item
            </button>
          </div>
          {isInvoice && !saved && <p className="text-[12px] text-muted">Saving a tax invoice takes these quantities out of stock.</p>}
        </Card>

        <DocPreview doc={doc} state={state} business={business} />
      </div>
    </div>
  );
}

function DocPreview({ doc, state, business }: { doc: Doc; state: DeskState; business: string }) {
  const customer = state.customers.find((c) => c.id === doc.customerId);
  const t = totals(doc.lines, state.items, customer?.state ?? SELLER.state);
  const half = (n: number) => n / 2;
  return (
    <div className="print-area overflow-x-auto rounded-[18px] border border-line bg-white p-5 text-[12.5px] text-[#161c28] shadow-sm sm:p-8" data-lenis-prevent>
      <div className="min-w-[620px]">
        <div className="flex items-start justify-between gap-6 border-b border-[#161c28]/15 pb-5">
          <div>
            <p className="font-display text-[24px] leading-tight">{business}</p>
            <p className="mt-1 max-w-[320px] text-[#5d6270]">{SELLER.address}</p>
            <p className="text-[#5d6270]">
              GSTIN {SELLER.gstin} · State code {SELLER.stateCode}
            </p>
            <p className="text-[#5d6270]">
              {SELLER.phone} · {SELLER.email}
            </p>
          </div>
          <div className="text-right">
            <p className="eyebrow text-[#b08d57]">{doc.kind === "Tax invoice" ? "Tax invoice" : "Quotation"}</p>
            <p className="mt-1 text-[16px] font-semibold">{doc.number}</p>
            <p className="text-[#5d6270]">Date {fmtDate(doc.date)}</p>
            {doc.kind === "Quotation" && <p className="text-[#5d6270]">Valid for 7 days</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 py-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#5d6270]">Bill to</p>
            <p className="mt-1 text-[14px] font-semibold">{customer?.name ?? "Choose a customer"}</p>
            {customer && (
              <>
                <p className="text-[#5d6270]">
                  {customer.contact} · {customer.city}, {customer.state}
                </p>
                <p className="text-[#5d6270]">GSTIN {customer.gstin || "unregistered"}</p>
              </>
            )}
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#5d6270]">Place of supply</p>
            <p className="mt-1 text-[14px] font-semibold">{customer?.state ?? "-"}</p>
            <p className="text-[#5d6270]">{t.intra ? "Intra-state: CGST + SGST" : "Inter-state: IGST"}</p>
          </div>
        </div>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-[#161c28]/15 text-[11px] uppercase tracking-[0.08em] text-[#5d6270]">
              <th className="py-2 pr-2 font-medium">#</th>
              <th className="py-2 pr-2 font-medium">Item</th>
              <th className="py-2 pr-2 font-medium">HSN</th>
              <th className="py-2 pr-2 text-right font-medium">Qty</th>
              <th className="py-2 pr-2 text-right font-medium">Rate</th>
              <th className="py-2 pr-2 text-right font-medium">GST</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((l, i) => {
              const it = state.items.find((x) => x.id === l.itemId);
              return (
                <tr key={i} className="border-b border-[#161c28]/8">
                  <td className="py-2.5 pr-2 text-[#5d6270]">{i + 1}</td>
                  <td className="py-2.5 pr-2">
                    {it?.name}
                    <span className="block text-[11px] text-[#5d6270]">{it?.sku}</span>
                  </td>
                  <td className="py-2.5 pr-2">{it?.hsn}</td>
                  <td className="py-2.5 pr-2 text-right tabular-nums">
                    {num(l.qty)} {it?.unit}
                  </td>
                  <td className="py-2.5 pr-2 text-right tabular-nums">{inr(l.rate, 2)}</td>
                  <td className="py-2.5 pr-2 text-right">{it?.gst}%</td>
                  <td className="py-2.5 text-right tabular-nums">{inr(l.qty * l.rate, 2)}</td>
                </tr>
              );
            })}
            {doc.lines.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#5d6270]">
                  Add an item to start.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="mt-5 grid grid-cols-[1fr_280px] gap-8">
          <div className="space-y-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#5d6270]">Amount in words</p>
              <p className="mt-1 font-medium">{amountInWords(t.total)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#5d6270]">Bank details</p>
              <p className="mt-1 text-[#5d6270]">{SELLER.bank}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#5d6270]">Terms</p>
              <p className="mt-1 text-[#5d6270]">
                {doc.kind === "Quotation"
                  ? "Prices are ex-godown Surat. Freight extra. Dispatch within 3 working days of advance."
                  : "Goods once dispatched will not be taken back without prior approval. Interest at 18% a year after the due date. Subject to Surat jurisdiction."}
              </p>
            </div>
          </div>
          <div className="space-y-1.5 tabular-nums">
            <Row label="Taxable value" value={inr(t.taxable, 2)} />
            {t.byRate.map((r) =>
              t.intra ? (
                <div key={r.rate}>
                  <Row label={`CGST ${r.rate / 2}%`} value={inr(half(r.tax), 2)} />
                  <Row label={`SGST ${r.rate / 2}%`} value={inr(half(r.tax), 2)} />
                </div>
              ) : (
                <Row key={r.rate} label={`IGST ${r.rate}%`} value={inr(r.tax, 2)} />
              ),
            )}
            <Row label="Round off" value={`${t.roundOff >= 0 ? "+" : "-"}${inr(Math.abs(t.roundOff), 2)}`} />
            <div className="mt-2 flex justify-between border-t border-[#161c28]/20 pt-2.5 text-[16px] font-semibold">
              <span>Total</span>
              <span>{inr(t.total, 2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-end justify-between border-t border-[#161c28]/10 pt-4 text-[11px] text-[#5d6270]">
          <p>Sample document made with the Phaseline Order Desk demo. Not a real invoice.</p>
          <p className="text-right">
            For {business}
            <br />
            <span className="mt-6 inline-block">Authorised signatory</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#5d6270]">{label}</span>
      <span>{value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ stock */

function Stock({ state, dispatch }: { state: DeskState; dispatch: (a: Action) => void }) {
  const [q, setQ] = useState("");
  const list = state.items.filter((i) => (i.name + i.sku + i.hsn).toLowerCase().includes(q.trim().toLowerCase()));
  const value = state.items.reduce((t, i) => t + i.stock * i.rate, 0);
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(26px,3.5vw,36px)] leading-tight">Stock</h1>
          <p className="text-[13.5px] text-muted">
            {state.items.length} items worth {inr(value)} at selling price. Red rows are below their reorder level.
          </p>
        </div>
        <label className="relative w-full max-w-[280px]">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className={cx(input, "pl-9")} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, code or HSN" aria-label="Search stock" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((i) => {
          const low = i.stock < i.reorder;
          const step = i.unit === "m" ? 100 : 10;
          const pct = Math.min(100, (i.stock / Math.max(i.reorder * 2.5, 1)) * 100);
          return (
            <Card key={i.id} className={cx(low && "border-red-200 bg-red-50/40")}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold leading-snug">{i.name}</p>
                  <p className="text-[12px] text-muted">
                    {i.sku} · HSN {i.hsn} · GST {i.gst}%
                  </p>
                </div>
                {low && <Pill className="border-red-200 bg-white text-red-700">Low</Pill>}
              </div>
              <p className="mt-4 font-display text-[28px] leading-none tabular-nums">
                {num(i.stock)} <span className="font-body text-[13px] text-muted">{i.unit}</span>
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
                <motion.div className={cx("h-full rounded-full", low ? "bg-red-500" : "bg-pl-navy")} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} />
              </div>
              <p className="mt-2 text-[12px] text-muted">
                Reorder at {num(i.reorder)} · {inr(i.rate)} per {i.unit}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Remove ${step} ${i.unit}`}
                  className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-line bg-white hover:border-ink/30"
                  onClick={() => dispatch({ type: "stock", itemId: i.id, delta: -step })}
                >
                  <Minus size={15} />
                </button>
                <span className="flex-1 text-center text-[12px] text-muted">
                  {step} {i.unit}
                </span>
                <button
                  type="button"
                  aria-label={`Add ${step} ${i.unit}`}
                  className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-line bg-white hover:border-ink/30"
                  onClick={() => dispatch({ type: "stock", itemId: i.id, delta: step })}
                >
                  <Plus size={15} />
                </button>
              </div>
            </Card>
          );
        })}
        {list.length === 0 && <p className="col-span-full py-10 text-center text-muted">No item matches “{q}”.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ customers */

function Customers({ state, dispatch }: { state: DeskState; dispatch: (a: Action) => void }) {
  const [adding, setAdding] = useState(false);
  const billed = (id: string) => state.docs.filter((d) => d.customerId === id && d.kind === "Tax invoice").reduce((t, d) => t + docTotal(d, state), 0);
  const due = (id: string) => state.docs.filter((d) => d.customerId === id && d.kind === "Tax invoice" && d.status !== "Paid").reduce((t, d) => t + docTotal(d, state), 0);
  const openEnq = (id: string) => state.enquiries.filter((e) => e.customerId === id && e.stage !== "Won" && e.stage !== "Lost").length;
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(26px,3.5vw,36px)] leading-tight">Customers</h1>
          <p className="text-[13.5px] text-muted">GST details, what they have bought and what is still to collect.</p>
        </div>
        <button type="button" className={btnDark} onClick={() => setAdding(true)}>
          <Plus size={16} /> Add customer
        </button>
      </div>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[780px] text-left text-[13.5px]">
            <thead className="bg-surface/70 text-[12px] text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">GSTIN</th>
                <th className="px-5 py-3 text-right font-medium">Billed</th>
                <th className="px-5 py-3 text-right font-medium">To collect</th>
                <th className="px-5 py-3 text-right font-medium">Open enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.customers.map((c) => (
                <tr key={c.id} className="transition hover:bg-surface/40">
                  <td className="px-5 py-3.5">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-[12px] text-muted">
                      {c.contact} · {c.phone}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-muted">
                    {c.city}, {c.state}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[12.5px]">{c.gstin || "Unregistered"}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{inr(billed(c.id))}</td>
                  <td className={cx("px-5 py-3.5 text-right tabular-nums", due(c.id) > 0 && "font-semibold text-amber-700")}>{inr(due(c.id))}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{openEnq(c.id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <AnimatePresence>
        {adding && (
          <Modal title="Add customer" onClose={() => setAdding(false)}>
            <CustomerForm
              onSubmit={(c) => {
                dispatch({ type: "addCustomer", customer: c });
                setAdding(false);
              }}
            />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function CustomerForm({ onSubmit }: { onSubmit: (c: Customer) => void }) {
  const [f, setF] = useState({ name: "", contact: "", city: "", state: SELLER.state, gstin: "", phone: "" });
  const gst = f.gstin.trim().toUpperCase();
  const gstBad = gst.length > 0 && !GSTIN_RE.test(gst);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!f.name.trim() || gstBad) return;
        onSubmit({ id: uid(), ...f, name: f.name.trim(), contact: f.contact.trim(), city: f.city.trim(), gstin: gst, phone: f.phone.trim() });
      }}
    >
      <Field label="Business name">
        <input className={input} value={f.name} onChange={set("name")} required placeholder="Sample Traders" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact person">
          <input className={input} value={f.contact} onChange={set("contact")} />
        </Field>
        <Field label="Phone">
          <input className={input} value={f.phone} onChange={set("phone")} inputMode="tel" />
        </Field>
        <Field label="City">
          <input className={input} value={f.city} onChange={set("city")} />
        </Field>
        <Field label="State">
          <select className={input} value={f.state} onChange={set("state")}>
            {STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="GSTIN (optional)" hint={gstBad && <span className="mt-1.5 block text-[12px] text-red-600">A GSTIN has 15 characters, like 24ABCDE1234F1Z5.</span>}>
        <input className={cx(input, "font-mono uppercase")} value={f.gstin} onChange={set("gstin")} maxLength={15} />
      </Field>
      <div className="flex justify-end pt-1">
        <button type="submit" className={btnDark} disabled={gstBad}>
          Add customer
        </button>
      </div>
    </form>
  );
}

