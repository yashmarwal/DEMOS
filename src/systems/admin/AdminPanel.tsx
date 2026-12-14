import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity as ActivityIcon,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Phone,
  Plus,
  Search,
  Settings,
  Shirt,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { SystemBar } from "../SystemChrome";
import { onInboxChange, readInbox, writeInbox } from "@/kit/inbox";
import type { InboxEntry, InboxStatus } from "@/kit/inbox";
import { textileStore, useTextile } from "@/sites/textile/store";
import { CATEGORIES, COLOURS, FABRICS } from "@/sites/textile/data";
import type { Design, Pattern, StockState, TextileContent } from "@/sites/textile/data";
import { Swatch } from "@/sites/textile/Swatch";
import { seedEnquiries, PERMISSIONS, ROLES, TEAM } from "./seed";
import type { Activity, Role } from "./seed";
import { cx, inr } from "@/lib/format";

/* ------------------------------------------------------------------ data hooks */

const SEEDED = "phaseline-demo-admin-seeded-v2";
const ACT = "phaseline-demo-activity-v2";
const AUTH = "pl-admin-auth";
const ME = "Rakesh Shah";

function ensureSeed() {
  try {
    if (localStorage.getItem(SEEDED)) return;
    const real = readInbox().filter((e) => !e.id.startsWith("s"));
    writeInbox([...real, ...seedEnquiries()].sort((a, b) => b.at.localeCompare(a.at)));
    localStorage.setItem(SEEDED, "1");
  } catch {
    /* storage blocked */
  }
}

let inboxCache: InboxEntry[] | null = null;
const inboxSnap = () => (inboxCache ??= readInbox());
const inboxSub = (fn: () => void) =>
  onInboxChange(() => {
    inboxCache = null;
    fn();
  });
function useInbox() {
  return useSyncExternalStore(inboxSub, inboxSnap, inboxSnap);
}
function updateEntry(id: string, patch: Partial<InboxEntry>) {
  writeInbox(readInbox().map((e) => (e.id === id ? { ...e, ...patch } : e)));
}

const seedActivity = (): Activity[] => {
  const t = Date.now();
  return [
    { at: new Date(t - 26 * 36e5).toISOString(), who: "Priya Desai", what: "Published 4 designs: KF-2141, KF-2138, KF-2136, KF-2133" },
    { at: new Date(t - 30 * 36e5).toISOString(), who: "Sameer Vora", what: "Marked Sunita Jain's enquiry as won" },
    { at: new Date(t - 50 * 36e5).toISOString(), who: "Rakesh Shah", what: "Changed rate of KF-2112 from ₹118 to ₹124" },
    { at: new Date(t - 74 * 36e5).toISOString(), who: "Priya Desai", what: "Edited the homepage announcement" },
  ];
};
let actCache: Activity[] | null = null;
const actSnap = () => {
  if (actCache) return actCache;
  try {
    const v = JSON.parse(localStorage.getItem(ACT) || "null");
    actCache = Array.isArray(v) ? v : seedActivity();
  } catch {
    actCache = seedActivity();
  }
  return actCache;
};
const actSub = (fn: () => void) => {
  window.addEventListener("pl-activity", fn);
  return () => window.removeEventListener("pl-activity", fn);
};
function log(what: string) {
  actCache = [{ at: new Date().toISOString(), who: ME, what }, ...actSnap()].slice(0, 100);
  try {
    localStorage.setItem(ACT, JSON.stringify(actCache));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("pl-activity"));
}
const useActivity = () => useSyncExternalStore(actSub, actSnap, actSnap);

/* ------------------------------------------------------------------ helpers */

const STATUS: Record<InboxStatus, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-[#e8effc] text-[#1d4ed8]" },
  replied: { label: "Replied", cls: "bg-[#fdf3e1] text-[#8a5a00]" },
  quoted: { label: "Quoted", cls: "bg-[#e3f3f3] text-[#0e6466]" },
  won: { label: "Won", cls: "bg-[#e6f4ea] text-[#1e6b35]" },
  lost: { label: "Lost", cls: "bg-[#efefef] text-[#5f6368]" },
};

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
const fmtDate = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const btn = "inline-flex h-9 items-center justify-center gap-1.5 rounded-[3px] px-3.5 text-[13px] font-medium transition-colors disabled:opacity-40";
const btnDark = cx(btn, "bg-[#1f2a3a] text-white hover:bg-[#2b3a50]");
const btnLine = cx(btn, "border border-[#d9dadd] bg-white hover:bg-[#f4f4f2]");
const input = "h-9 w-full rounded-[3px] border border-[#d9dadd] bg-white px-2.5 text-[13.5px] outline-none focus:border-[#1f2a3a] aria-[invalid]:border-[#c0392b]";

type Tab = "overview" | "enquiries" | "designs" | "homepage" | "team" | "activity" | "settings";

/* ------------------------------------------------------------------ root */

export default function AdminPanel() {
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH) === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    ensureSeed();
    inboxCache = null;
    window.dispatchEvent(new Event("phaseline-inbox"));
  }, []);

  return (
    <div className="min-h-dvh bg-[#f6f6f4] text-[#17191c]" style={{ fontFamily: "var(--f-body)" }}>
      <SystemBar title="Website admin panel" note="Sample back office for Kesar Fabrics. Changes here show on the sample website in this browser." waText="Hi Phaseline, I saw the admin panel demo and want one for my website." />
      {authed ? (
        <Shell
          onLogout={() => {
            try {
              sessionStorage.removeItem(AUTH);
            } catch {
              /* ignore */
            }
            setAuthed(false);
          }}
        />
      ) : (
        <Login
          onIn={() => {
            try {
              sessionStorage.setItem(AUTH, "1");
            } catch {
              /* ignore */
            }
            setAuthed(true);
          }}
        />
      )}
    </div>
  );
}

function Login({ onIn }: { onIn: () => void }) {
  const [email, setEmail] = useState("rakesh@kesar-sample.in");
  const [pw, setPw] = useState("demo1234");
  const [err, setErr] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    if (email.trim().toLowerCase() !== "rakesh@kesar-sample.in" || pw !== "demo1234") {
      setErr("That email and password don't match. For the demo use the details shown below.");
      return;
    }
    onIn();
  }
  return (
    <div className="flex min-h-[calc(100dvh-52px)] items-center justify-center px-4 py-12">
      <form onSubmit={submit} className="w-full max-w-[380px] rounded-[4px] border border-[#e2e2df] bg-white p-7">
        <p className="text-[12px] tracking-[0.14em] text-[#60646c] uppercase">Kesar Fabrics</p>
        <h1 className="mt-1 text-[22px] font-semibold">Sign in to admin</h1>
        <label className="mt-6 block text-[13px]">
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} className={cx(input, "mt-1")} autoComplete="username" />
        </label>
        <label className="mt-4 block text-[13px]">
          Password
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} className={cx(input, "mt-1")} autoComplete="current-password" />
        </label>
        {err && <p className="mt-3 text-[13px] text-[#c0392b]">{err}</p>}
        <button className={cx(btnDark, "mt-6 w-full")}>Sign in</button>
        <p className="mt-4 rounded-[3px] bg-[#f6f6f4] p-3 text-[12.5px] text-[#60646c]">
          Demo login is filled in: rakesh@kesar-sample.in and demo1234. In a real build each staff member has their own login, and a forgotten password is reset by OTP on email.
        </p>
      </form>
    </div>
  );
}

function Shell({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const inbox = useInbox();
  const { designs } = useTextile();
  const newCount = inbox.filter((e) => e.status === "new").length;
  const [focusId, setFocusId] = useState<string | null>(null);
  const nav: { id: Tab; label: string; icon: ReactNode; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={16} /> },
    { id: "enquiries", label: "Enquiries", icon: <Inbox size={16} />, badge: newCount },
    { id: "designs", label: "Designs", icon: <Shirt size={16} /> },
    { id: "homepage", label: "Homepage", icon: <FileText size={16} /> },
    { id: "team", label: "Team & roles", icon: <Users size={16} /> },
    { id: "activity", label: "Activity log", icon: <ActivityIcon size={16} /> },
    { id: "settings", label: "Settings", icon: <Settings size={16} /> },
  ];
  const go = (t: Tab, id?: string) => {
    setTab(t);
    setFocusId(id ?? null);
    window.scrollTo(0, 0);
  };
  return (
    <div className="mx-auto flex max-w-[1400px] flex-col md:flex-row">
      <aside className="border-b border-[#e2e2df] bg-white md:sticky md:top-[52px] md:h-[calc(100dvh-52px)] md:w-[220px] md:shrink-0 md:border-r md:border-b-0">
        <div className="hidden px-5 pt-5 pb-4 md:block">
          <p className="text-[15px] font-semibold">Kesar Fabrics</p>
          <p className="text-[12px] text-[#60646c]">Website admin</p>
        </div>
        <nav className="no-scrollbar flex overflow-x-auto px-2 py-2 md:block md:py-0">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={cx(
                "flex shrink-0 items-center gap-2.5 rounded-[3px] px-3 py-2 text-left text-[13.5px] whitespace-nowrap md:w-full",
                tab === n.id ? "bg-[#f0efeb] font-medium" : "text-[#3c4047] hover:bg-[#f6f6f4]",
              )}
              aria-current={tab === n.id ? "page" : undefined}
            >
              <span className="text-[#60646c]">{n.icon}</span>
              {n.label}
              {!!n.badge && <span className="ml-auto rounded-full bg-[#1d4ed8] px-1.5 text-[11px] leading-[18px] font-semibold text-white">{n.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="hidden border-t border-[#e2e2df] px-5 py-4 md:absolute md:inset-x-0 md:bottom-0 md:block">
          <p className="text-[13px] font-medium">{ME}</p>
          <p className="text-[12px] text-[#60646c]">Owner</p>
          <div className="mt-3 flex gap-3 text-[12.5px]">
            <Link to="/demo/$slug" params={{ slug: "textile" }} target="_blank" className="inline-flex items-center gap-1 underline underline-offset-2">
              Website <ExternalLink size={12} />
            </Link>
            <button onClick={onLogout} className="inline-flex items-center gap-1 text-[#60646c] hover:text-[#17191c]">
              <LogOut size={12} /> Sign out
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
        {tab === "overview" && <Overview inbox={inbox} designs={designs} go={go} />}
        {tab === "enquiries" && <Enquiries inbox={inbox} focusId={focusId} />}
        {tab === "designs" && <Designs designs={designs} />}
        {tab === "homepage" && <Homepage />}
        {tab === "team" && <Team />}
        {tab === "activity" && <ActivityLog />}
        {tab === "settings" && <SettingsTab />}
      </main>
    </div>
  );
}

function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[22px] font-semibold">{title}</h1>
        {sub && <p className="mt-0.5 text-[13.5px] text-[#60646c]">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

const Card = ({ children, className }: { children: ReactNode; className?: string }) => <section className={cx("rounded-[4px] border border-[#e2e2df] bg-white", className)}>{children}</section>;

/* ------------------------------------------------------------------ overview */

function Overview({ inbox, designs, go }: { inbox: InboxEntry[]; designs: Design[]; go: (t: Tab, id?: string) => void }) {
  const now = Date.now();
  const week = inbox.filter((e) => now - +new Date(e.at) < 7 * 864e5);
  const prevWeek = inbox.filter((e) => {
    const a = now - +new Date(e.at);
    return a >= 7 * 864e5 && a < 14 * 864e5;
  });
  const month = inbox.filter((e) => now - +new Date(e.at) < 30 * 864e5);
  const won = month.filter((e) => e.status === "won").length;
  const closed = month.filter((e) => e.status === "won" || e.status === "lost").length;
  const waiting = inbox.filter((e) => e.status === "new").sort((a, b) => a.at.localeCompare(b.at));
  const live = designs.filter((d) => d.live).length;
  const activity = useActivity();

  const days = 21;
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(now - (days - 1 - i) * 864e5);
    const key = d.toDateString();
    return { d, n: inbox.filter((e) => new Date(e.at).toDateString() === key).length };
  });
  const max = Math.max(4, ...series.map((s) => s.n));

  const bySite = Object.entries(
    month.reduce<Record<string, number>>((m, e) => {
      m[e.siteName] = (m[e.siteName] ?? 0) + 1;
      return m;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHead title="Overview" sub={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} />
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-[#e2e2df] bg-[#e2e2df] lg:grid-cols-4">
        {[
          ["Waiting for a reply", String(waiting.length), waiting.length ? `oldest ${ago(waiting[0].at)}` : "all answered"],
          ["Enquiries, last 7 days", String(week.length), `${prevWeek.length} the week before`],
          ["Won, last 30 days", String(won), closed ? `${Math.round((won / closed) * 100)}% of closed enquiries` : "none closed yet"],
          ["Designs on the website", String(live), `${designs.length - live} in draft`],
        ].map(([l, v, s]) => (
          <div key={l} className="bg-white p-4">
            <p className="text-[12.5px] text-[#60646c]">{l}</p>
            <p className="tnum mt-1 text-[28px] leading-none font-semibold">{v}</p>
            <p className="mt-1.5 text-[12px] text-[#60646c]">{s}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="p-4 xl:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[14px] font-semibold">Enquiries per day</h2>
            <span className="text-[12px] text-[#60646c]">last 3 weeks, all websites</span>
          </div>
          <svg viewBox={`0 0 ${days * 30} 170`} className="mt-4 w-full" role="img" aria-label="Bar chart of enquiries per day">
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1="0" x2={days * 30} y1={140 - f * 120} y2={140 - f * 120} stroke="#ececea" />
                <text x="0" y={136 - f * 120} fontSize="10" fill="#8a8e96">
                  {Math.round(f * max)}
                </text>
              </g>
            ))}
            {series.map((s, i) => {
              const h = (s.n / max) * 120;
              const today = i === days - 1;
              return (
                <g key={i}>
                  <title>{`${s.d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}: ${s.n}`}</title>
                  <rect x={i * 30 + 8} y={140 - h} width="16" height={Math.max(h, s.n ? 2 : 0)} fill={today ? "#b08d57" : "#1f2a3a"} rx="1" />
                  {(i % 7 === 0 || today) && (
                    <text x={i * 30 + 16} y="158" fontSize="10" textAnchor="middle" fill="#8a8e96">
                      {today ? "Today" : s.d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </Card>
        <Card className="p-4">
          <h2 className="text-[14px] font-semibold">Where they came from</h2>
          <p className="text-[12px] text-[#60646c]">last 30 days</p>
          <ul className="mt-3 space-y-2.5">
            {bySite.slice(0, 7).map(([name, n]) => (
              <li key={name} className="text-[13px]">
                <div className="flex justify-between">
                  <span className="truncate">{name}</span>
                  <span className="tnum text-[#60646c]">{n}</span>
                </div>
                <div className="mt-1 h-1.5 bg-[#f0efeb]">
                  <div className="h-full bg-[#1f2a3a]" style={{ width: `${(n / bySite[0][1]) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-[#ececea] px-4 py-3">
            <h2 className="text-[14px] font-semibold">Needs a reply</h2>
            <button onClick={() => go("enquiries")} className="text-[12.5px] underline underline-offset-2">
              All enquiries
            </button>
          </div>
          <ul>
            {waiting.slice(0, 6).map((e) => (
              <li key={e.id}>
                <button onClick={() => go("enquiries", e.id)} className="flex w-full items-center gap-3 border-b border-[#f0efeb] px-4 py-3 text-left hover:bg-[#fafaf8]">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium">
                      {e.name}
                      {e.company && <span className="font-normal text-[#60646c]"> · {e.company}</span>}
                    </span>
                    <span className="block truncate text-[12.5px] text-[#60646c]">
                      {e.kind} on {e.siteName}
                    </span>
                  </span>
                  <span className="text-[12px] whitespace-nowrap text-[#60646c]">{ago(e.at)}</span>
                  <ChevronRight size={14} className="text-[#a0a3a9]" />
                </button>
              </li>
            ))}
            {!waiting.length && <li className="px-4 py-6 text-[13px] text-[#60646c]">Every enquiry has a reply.</li>}
          </ul>
        </Card>
        <Card>
          <div className="flex items-center justify-between border-b border-[#ececea] px-4 py-3">
            <h2 className="text-[14px] font-semibold">Recent changes</h2>
            <button onClick={() => go("activity")} className="text-[12.5px] underline underline-offset-2">
              Activity log
            </button>
          </div>
          <ActivityList items={activity.slice(0, 6)} />
        </Card>
      </div>
    </>
  );
}

function ActivityList({ items }: { items: Activity[] }) {
  return (
    <ul>
      {items.map((a, i) => (
        <li key={i} className="flex gap-3 border-b border-[#f0efeb] px-4 py-3 text-[13px] last:border-0">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b08d57]" />
          <span className="min-w-0 flex-1">
            <span className="font-medium">{a.who}</span> <span className="text-[#3c4047]">{a.what.charAt(0).toLowerCase() + a.what.slice(1)}</span>
          </span>
          <span className="text-[12px] whitespace-nowrap text-[#60646c]">{ago(a.at)}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ enquiries */

function Enquiries({ inbox, focusId }: { inbox: InboxEntry[]; focusId: string | null }) {
  const [status, setStatus] = useState<InboxStatus | "all">("all");
  const [site, setSite] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(focusId);
  useEffect(() => setOpen(focusId), [focusId]);

  const sites = useMemo(() => Array.from(new Set(inbox.map((e) => e.siteName))).sort(), [inbox]);
  const base = inbox.filter((e) => (site === "all" || e.siteName === site) && (!q.trim() || [e.name, e.company, e.city, e.phone, e.message, ...(e.items ?? [])].join(" ").toLowerCase().includes(q.trim().toLowerCase())));
  const list = base.filter((e) => status === "all" || e.status === status);
  const current = inbox.find((e) => e.id === open) ?? null;

  function exportCsv() {
    const rows = [["Received", "Name", "Company", "Phone", "City", "Website", "Type", "Status", "Owner", "Message"], ...list.map((e) => [fmtDate(e.at), e.name, e.company ?? "", e.phone, e.city ?? "", e.siteName, e.kind, STATUS[e.status].label, e.owner ?? "", (e.message ?? "").replace(/\n/g, " ")])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    log(`Exported ${list.length} enquiries to Excel`);
  }

  return (
    <>
      <PageHead title="Enquiries" sub="Every form on the sample websites lands here. Send one from a sample site and it appears at the top.">
        <button onClick={exportCsv} className={btnLine}>
          <Download size={14} /> Export
        </button>
      </PageHead>
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-[#e2e2df]">
        {(["all", "new", "replied", "quoted", "won", "lost"] as const).map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={cx("-mb-px border-b-2 px-3 py-2 text-[13px] whitespace-nowrap", status === s ? "border-[#1f2a3a] font-medium" : "border-transparent text-[#60646c] hover:text-[#17191c]")}>
            {s === "all" ? "All" : STATUS[s].label} <span className="tnum text-[#8a8e96]">{s === "all" ? base.length : base.filter((e) => e.status === s).length}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1">
          <Search size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-[#8a8e96]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, firm, city, phone or design code" className={cx(input, "pl-8")} />
        </label>
        <select value={site} onChange={(e) => setSite(e.target.value)} className={cx(input, "w-auto")}>
          <option value="all">All websites</option>
          {sites.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <Card className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[760px] text-[13px]">
          <thead className="bg-[#fafaf8] text-left text-[12px] text-[#60646c]">
            <tr>
              {["Received", "From", "City", "Website", "Type", "Owner", "Status"].map((h) => (
                <th key={h} className="px-3 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.id} onClick={() => setOpen(e.id)} className={cx("cursor-pointer border-t border-[#f0efeb] hover:bg-[#fafaf8]", open === e.id && "bg-[#f6f5f1]")}>
                <td className="px-3 py-2.5 whitespace-nowrap text-[#60646c]">{ago(e.at)}</td>
                <td className="px-3 py-2.5">
                  <span className={cx(e.status === "new" && "font-semibold")}>{e.name}</span>
                  {e.company && <span className="block text-[12px] text-[#60646c]">{e.company}</span>}
                </td>
                <td className="px-3 py-2.5">{e.city}</td>
                <td className="px-3 py-2.5">{e.siteName}</td>
                <td className="px-3 py-2.5">{e.kind}</td>
                <td className="px-3 py-2.5">{e.owner ?? <span className="text-[#a0a3a9]">Unassigned</span>}</td>
                <td className="px-3 py-2.5">
                  <span className={cx("rounded-[3px] px-2 py-0.5 text-[12px] font-medium", STATUS[e.status].cls)}>{STATUS[e.status].label}</span>
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-[#60646c]">
                  No enquiries match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      {current && <EnquiryDrawer e={current} onClose={() => setOpen(null)} />}
    </>
  );
}

function Drawer({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    const k = (ev: KeyboardEvent) => ev.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/25" onClick={onClose} aria-label="Close" />
      <div className="slide-in relative flex h-full w-full max-w-[520px] flex-col bg-white">
        <div className="flex items-center justify-between border-b border-[#ececea] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-[3px] p-1.5 hover:bg-[#f4f4f2]" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-[#ececea] px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

function EnquiryDrawer({ e, onClose }: { e: InboxEntry; onClose: () => void }) {
  const [note, setNote] = useState("");
  const waText = `Namaste ${e.name.split(" ")[0]} ji, thank you for your ${e.kind.toLowerCase()} on ${e.siteName}.${e.items?.length ? ` About ${e.items.join(", ")}: ` : " "}`;
  const setStatus = (s: InboxStatus) => {
    updateEntry(e.id, { status: s, owner: e.owner ?? "Rakesh" });
    log(`Marked ${e.name}'s enquiry as ${STATUS[s].label.toLowerCase()}`);
  };
  return (
    <Drawer
      title={e.name}
      onClose={onClose}
      footer={
        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/91${e.phone}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => e.status === "new" && setStatus("replied")}
            className={cx(btn, "bg-[#1f7a4d] text-white hover:bg-[#19653f]")}
          >
            Reply on WhatsApp
          </a>
          <a href={`tel:+91${e.phone}`} className={btnLine}>
            <Phone size={14} /> Call
          </a>
        </div>
      }
    >
      <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-[13.5px]">
        {[
          ["Firm", e.company],
          ["Mobile", `+91 ${e.phone.slice(0, 5)} ${e.phone.slice(5)}`],
          ["Email", e.email],
          ["City", e.city],
          ["Website", e.siteName],
          ["Type", e.kind],
          ["Received", fmtDate(e.at)],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-[#60646c]">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
      {e.items?.length ? (
        <div className="mt-4">
          <p className="text-[12px] text-[#60646c]">Asked about</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {e.items.map((i) => (
              <span key={i} className="rounded-[3px] border border-[#e2e2df] px-2 py-0.5 font-mono text-[12px]">
                {i}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      {e.message && <p className="mt-4 rounded-[3px] bg-[#f6f6f4] p-3 text-[13.5px] whitespace-pre-line">{e.message}</p>}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="text-[12.5px] text-[#60646c]">
          Status
          <select value={e.status} onChange={(ev) => setStatus(ev.target.value as InboxStatus)} className={cx(input, "mt-1 text-[#17191c]")}>
            {(Object.keys(STATUS) as InboxStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS[s].label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[12.5px] text-[#60646c]">
          Owner
          <select
            value={e.owner ?? ""}
            onChange={(ev) => {
              updateEntry(e.id, { owner: ev.target.value || undefined });
              log(`Assigned ${e.name}'s enquiry to ${ev.target.value || "nobody"}`);
            }}
            className={cx(input, "mt-1 text-[#17191c]")}
          >
            <option value="">Unassigned</option>
            {["Rakesh", "Priya", "Sameer", "Kiran"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>

      <h3 className="mt-6 text-[13px] font-semibold">Notes</h3>
      <ul className="mt-2 space-y-2">
        {(e.notes ?? []).map((n, i) => (
          <li key={i} className="border-l-2 border-[#b08d57] pl-3 text-[13px]">
            {n.text}
            <span className="block text-[11.5px] text-[#8a8e96]">{fmtDate(n.at)}</span>
          </li>
        ))}
        {!e.notes?.length && <li className="text-[13px] text-[#8a8e96]">No notes yet. Add what was promised, like a rate or a follow-up date.</li>}
      </ul>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!note.trim()) return;
          updateEntry(e.id, { notes: [...(e.notes ?? []), { at: new Date().toISOString(), text: note.trim() }] });
          log(`Added a note on ${e.name}'s enquiry`);
          setNote("");
        }}
      >
        <input value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Quoted ₹118, follow up Friday" className={input} />
        <button className={btnDark} disabled={!note.trim()}>
          Add
        </button>
      </form>
    </Drawer>
  );
}

/* ------------------------------------------------------------------ designs */

const EMPTY_DESIGN = (): Design => ({
  id: `kf-${Date.now().toString(36)}`,
  code: "",
  name: "",
  category: "prints",
  fabric: "Georgette",
  width: '44"',
  gsm: 60,
  rate: 0,
  colours: [],
  pattern: { kind: "buta", c: ["#6E1E2A", "#E2B85C", "#EDE6D6"] },
  stock: "In stock",
  live: false,
  isNew: true,
  updated: new Date().toISOString().slice(0, 10),
});

function Designs({ designs }: { designs: Design[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [state, setState] = useState<"all" | "live" | "draft">("all");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<Design | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirm, setConfirm] = useState<null | { ids: string[] }>(null);

  const list = designs.filter(
    (d) =>
      (cat === "all" || d.category === cat) &&
      (state === "all" || (state === "live" ? d.live : !d.live)) &&
      (!q.trim() || `${d.code} ${d.name} ${d.fabric} ${d.colours.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase())),
  );
  const allSel = list.length > 0 && list.every((d) => sel.has(d.id));
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  function bulk(live: boolean) {
    const ids = [...sel];
    textileStore.setDesigns(designs.map((d) => (sel.has(d.id) ? { ...d, live, updated: new Date().toISOString().slice(0, 10) } : d)));
    log(`${live ? "Published" : "Hid"} ${ids.length} design${ids.length > 1 ? "s" : ""}: ${designs.filter((d) => sel.has(d.id)).map((d) => d.code).slice(0, 4).join(", ")}${ids.length > 4 ? "…" : ""}`);
    setSel(new Set());
  }
  function remove(ids: string[]) {
    const codes = designs.filter((d) => ids.includes(d.id)).map((d) => d.code);
    textileStore.setDesigns(designs.filter((d) => !ids.includes(d.id)));
    log(`Deleted ${codes.join(", ")}`);
    setSel(new Set());
    setConfirm(null);
    setEdit(null);
  }
  function toggleLive(d: Design) {
    textileStore.setDesigns(designs.map((x) => (x.id === d.id ? { ...x, live: !x.live } : x)));
    log(`${d.live ? "Hid" : "Published"} ${d.code}`);
  }

  return (
    <>
      <PageHead title="Designs" sub={`${designs.length} designs, ${designs.filter((d) => d.live).length} on the website. Draft designs stay hidden until published.`}>
        <Link to="/demo/$slug/$" params={{ slug: "textile", _splat: "catalogue" }} target="_blank" className={btnLine}>
          View catalogue <ExternalLink size={13} />
        </Link>
        <button
          onClick={() => {
            setIsNew(true);
            setEdit(EMPTY_DESIGN());
          }}
          className={btnDark}
        >
          <Plus size={14} /> Add design
        </button>
      </PageHead>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-[200px] flex-1">
          <Search size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-[#8a8e96]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, name, fabric or colour" className={cx(input, "pl-8")} />
        </label>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className={cx(input, "w-auto")}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={state} onChange={(e) => setState(e.target.value as typeof state)} className={cx(input, "w-auto")}>
          <option value="all">Live and draft</option>
          <option value="live">Live only</option>
          <option value="draft">Draft only</option>
        </select>
      </div>
      {sel.size > 0 && (
        <div className="sheet-in mt-3 flex flex-wrap items-center gap-2 rounded-[4px] bg-[#1f2a3a] px-4 py-2.5 text-[13px] text-white">
          <span className="mr-auto">{sel.size} selected</span>
          <button onClick={() => bulk(true)} className={cx(btn, "h-8 bg-white text-[#17191c]")}>
            Publish
          </button>
          <button onClick={() => bulk(false)} className={cx(btn, "h-8 border border-white/30")}>
            Hide
          </button>
          <button onClick={() => setConfirm({ ids: [...sel] })} className={cx(btn, "h-8 border border-white/30")}>
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
      <Card className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[820px] text-[13px]">
          <thead className="bg-[#fafaf8] text-left text-[12px] text-[#60646c]">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? new Set() : new Set(list.map((d) => d.id)))} aria-label="Select all" />
              </th>
              {["Design", "Category", "Fabric", "Rate / m", "Stock", "On website", "Updated", ""].map((h) => (
                <th key={h} className="px-3 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id} className="border-t border-[#f0efeb] hover:bg-[#fafaf8]">
                <td className="px-3 py-2">
                  <input type="checkbox" checked={sel.has(d.id)} onChange={() => toggle(d.id)} aria-label={`Select ${d.code}`} />
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-3">
                    <Swatch p={d.pattern} className="h-10 w-10 shrink-0 rounded-[2px]" scale={0.6} />
                    <span>
                      <span className="block font-mono text-[12px] text-[#60646c]">{d.code}</span>
                      <span className="font-medium">{d.name}</span>
                      {d.isNew && <span className="ml-1.5 text-[11px] text-[#b08d57]">New</span>}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2">{CATEGORIES.find((c) => c.id === d.category)?.name.split(" ")[0]}</td>
                <td className="px-3 py-2">
                  {d.fabric}
                  <span className="block text-[12px] text-[#60646c]">
                    {d.width}, {d.gsm} GSM
                  </span>
                </td>
                <td className="tnum px-3 py-2">{inr(d.rate)}</td>
                <td className="px-3 py-2">
                  <span className={cx(d.stock === "Low stock" && "text-[#8a5a00]", d.stock === "On order" && "text-[#60646c]")}>{d.stock}</span>
                </td>
                <td className="px-3 py-2">
                  <button role="switch" aria-checked={d.live} onClick={() => toggleLive(d)} className="flex items-center gap-2" aria-label={`${d.code} on website`}>
                    <span className={cx("relative h-5 w-9 rounded-full transition-colors", d.live ? "bg-[#1f7a4d]" : "bg-[#d0d1d4]")}>
                      <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all", d.live ? "left-[18px]" : "left-0.5")} />
                    </span>
                    <span className="text-[12px]">{d.live ? "Live" : "Draft"}</span>
                  </button>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-[#60646c]">{new Date(d.updated).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => {
                      setIsNew(false);
                      setEdit(d);
                    }}
                    className="text-[12.5px] underline underline-offset-2"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan={9} className="px-3 py-10 text-center text-[#60646c]">
                  No designs match. Clear the search or change the filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      {edit && (
        <DesignEditor
          key={edit.id}
          d={edit}
          isNew={isNew}
          designs={designs}
          onClose={() => setEdit(null)}
          onDelete={() => setConfirm({ ids: [edit.id] })}
          onSave={(nd) => {
            const prev = designs.find((x) => x.id === nd.id);
            textileStore.setDesigns(isNew ? [nd, ...designs] : designs.map((x) => (x.id === nd.id ? nd : x)));
            if (isNew) log(`Added ${nd.code} ${nd.name}${nd.live ? " and published it" : " as a draft"}`);
            else if (prev && prev.rate !== nd.rate) log(`Changed rate of ${nd.code} from ₹${prev.rate} to ₹${nd.rate}`);
            else log(`Edited ${nd.code}`);
            setEdit(null);
          }}
        />
      )}
      {confirm && (
        <Confirm
          title={`Delete ${confirm.ids.length === 1 ? designs.find((d) => d.id === confirm.ids[0])?.code : `${confirm.ids.length} designs`}?`}
          body="They come off the website at once. Hiding them keeps the record, deleting does not."
          action="Delete"
          onCancel={() => setConfirm(null)}
          onOk={() => remove(confirm.ids)}
        />
      )}
    </>
  );
}

function Confirm({ title, body, action, onOk, onCancel }: { title: string; body: string; action: string; onOk: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/30" onClick={onCancel} aria-label="Cancel" />
      <div className="sheet-in relative w-full max-w-[400px] rounded-[4px] bg-white p-5">
        <h2 className="text-[16px] font-semibold">{title}</h2>
        <p className="mt-2 text-[13.5px] text-[#60646c]">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className={btnLine} autoFocus>
            Cancel
          </button>
          <button onClick={onOk} className={cx(btn, "bg-[#b42318] text-white hover:bg-[#9a1d14]")}>
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}

function L({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-[12.5px] text-[#60646c]">
      {label}
      <div className="mt-1 text-[#17191c]">{children}</div>
      {error && <span className="mt-1 block text-[12px] text-[#c0392b]">{error}</span>}
    </label>
  );
}

const PATTERNS: Pattern["kind"][] = ["buta", "dot", "chevron", "ikat", "leaf", "stripe", "check", "jaal", "solid"];

function DesignEditor({ d, isNew, designs, onClose, onSave, onDelete }: { d: Design; isNew: boolean; designs: Design[]; onClose: () => void; onSave: (d: Design) => void; onDelete: () => void }) {
  const [f, setF] = useState<Design>(d);
  const [err, setErr] = useState<Record<string, string>>({});
  const set = <K extends keyof Design>(k: K, v: Design[K]) => setF((s) => ({ ...s, [k]: v }));
  const c1 = f.pattern.c[0];
  const c2 = f.pattern.c[1] ?? "#E2B85C";
  const setPattern = (kind: Pattern["kind"], a = c1, b = c2) => set("pattern", (kind === "solid" ? { kind, c: [a] } : { kind, c: [a, b, "#EDE6D6"] }) as Pattern);

  function save(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    const code = f.code.trim().toUpperCase();
    if (!/^KF-\d{3,5}$/.test(code)) er.code = "Use the format KF- and 3 to 5 digits, like KF-2150.";
    else if (designs.some((x) => x.code === code && x.id !== f.id)) er.code = `${code} is already used by another design.`;
    if (f.name.trim().length < 3) er.name = "Give the design a name buyers will recognise.";
    if (!(f.rate > 0 && f.rate <= 5000)) er.rate = "Rate per metre between ₹1 and ₹5,000.";
    if (!(f.gsm >= 20 && f.gsm <= 400)) er.gsm = "GSM between 20 and 400.";
    if (!f.colours.length) er.colours = "Pick at least one colour so the colour filter finds it.";
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ ...f, code, name: f.name.trim(), updated: new Date().toISOString().slice(0, 10) });
  }


  return (
    <Drawer
      title={isNew ? "Add design" : `Edit ${d.code}`}
      onClose={onClose}
      footer={
        <div className="flex items-center gap-2">
          {!isNew && (
            <button type="button" onClick={onDelete} className={cx(btn, "mr-auto text-[#b42318] hover:bg-[#fdf0ef]")}>
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button type="button" onClick={onClose} className={cx(btnLine, isNew && "ml-auto")}>
            Cancel
          </button>
          <button form="design-form" className={btnDark}>
            <Check size={14} /> Save
          </button>
        </div>
      }
    >
      <form id="design-form" onSubmit={save} noValidate className="space-y-4">
        <div className="flex gap-4">
          <Swatch p={f.pattern} className="h-24 w-24 shrink-0 rounded-[2px] border border-[#e2e2df]" />
          <div className="grid flex-1 grid-cols-2 gap-3">
            <L label="Code" error={err.code}>
              <input value={f.code} onChange={(e) => set("code", e.target.value)} placeholder="KF-2150" className={cx(input, "font-mono")} aria-invalid={err.code ? true : undefined} />
            </L>
            <L label="Rate per metre (₹)" error={err.rate}>
              <input type="number" inputMode="decimal" value={f.rate || ""} onChange={(e) => set("rate", Number(e.target.value))} className={input} aria-invalid={err.rate ? true : undefined} />
            </L>
            <div className="col-span-2">
              <L label="Name" error={err.name}>
                <input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Kairi buta print" className={input} aria-invalid={err.name ? true : undefined} />
              </L>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <L label="Category">
            <select value={f.category} onChange={(e) => set("category", e.target.value)} className={input}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </L>
          <L label="Fabric">
            <select value={f.fabric} onChange={(e) => set("fabric", e.target.value)} className={input}>
              {FABRICS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </L>
          <L label="Width">
            <select value={f.width} onChange={(e) => set("width", e.target.value)} className={input}>
              {['44"', '58"', '60"'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </L>
          <L label="GSM" error={err.gsm}>
            <input type="number" value={f.gsm || ""} onChange={(e) => set("gsm", Number(e.target.value))} className={input} aria-invalid={err.gsm ? true : undefined} />
          </L>
          <L label="Stock">
            <select value={f.stock} onChange={(e) => set("stock", e.target.value as StockState)} className={input}>
              {(["In stock", "Low stock", "On order"] as StockState[]).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </L>
          <L label="Swatch pattern">
            <select value={f.pattern.kind} onChange={(e) => setPattern(e.target.value as Pattern["kind"])} className={input}>
              {PATTERNS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </L>
        </div>
        <div className="flex gap-4 text-[12.5px] text-[#60646c]">
          <label className="flex items-center gap-2">
            Ground
            <input type="color" value={c1} onChange={(e) => setPattern(f.pattern.kind, e.target.value, c2)} className="h-8 w-10 cursor-pointer border border-[#d9dadd]" />
          </label>
          {f.pattern.kind !== "solid" && (
            <label className="flex items-center gap-2">
              Motif
              <input type="color" value={c2} onChange={(e) => setPattern(f.pattern.kind, c1, e.target.value)} className="h-8 w-10 cursor-pointer border border-[#d9dadd]" />
            </label>
          )}
          <span className="self-center">A real build uploads photos here instead.</span>
        </div>
        <fieldset>
          <legend className="text-[12.5px] text-[#60646c]">Colours buyers can filter by</legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {COLOURS.map((c) => {
              const on = f.colours.includes(c.name);
              return (
                <button
                  type="button"
                  key={c.name}
                  aria-pressed={on}
                  onClick={() => set("colours", on ? f.colours.filter((x) => x !== c.name) : [...f.colours, c.name])}
                  className={cx("flex items-center gap-1.5 rounded-[3px] border px-2 py-1 text-[12.5px]", on ? "border-[#1f2a3a] bg-[#f0efeb]" : "border-[#e2e2df]")}
                >
                  <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: c.hex }} />
                  {c.name}
                </button>
              );
            })}
          </div>
          {err.colours && <span className="mt-1 block text-[12px] text-[#c0392b]">{err.colours}</span>}
        </fieldset>
        <div className="space-y-2 border-t border-[#ececea] pt-4 text-[13.5px]">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={f.live} onChange={(e) => set("live", e.target.checked)} /> Show on the website
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!f.isNew} onChange={(e) => set("isNew", e.target.checked)} /> Mark as new arrival
          </label>
        </div>
      </form>
    </Drawer>
  );
}

/* ------------------------------------------------------------------ homepage */

function Homepage() {
  const { content } = useTextile();
  const [f, setF] = useState<TextileContent>(content);
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(f) !== JSON.stringify(content);
  const limits: Record<keyof TextileContent, number> = { announcement: 90, heroTitle: 80, heroText: 260 };
  const over = (Object.keys(limits) as (keyof TextileContent)[]).some((k) => f[k].length > limits[k] || !f[k].trim());
  const fields: [keyof TextileContent, string, boolean][] = [
    ["announcement", "Announcement strip", false],
    ["heroTitle", "Main heading", false],
    ["heroText", "Text under the heading", true],
  ];
  return (
    <>
      <PageHead title="Homepage" sub="Change the words at the top of the website. No developer needed, and the change is live as soon as you save.">
        <Link to="/demo/$slug" params={{ slug: "textile" }} target="_blank" className={btnLine}>
          Open website <ExternalLink size={13} />
        </Link>
      </PageHead>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="space-y-4 p-5">
          {fields.map(([k, label, long]) => (
            <label key={k} className="block text-[12.5px] text-[#60646c]">
              <span className="flex justify-between">
                {label}
                <span className={cx("tnum", f[k].length > limits[k] && "text-[#c0392b]")}>
                  {f[k].length}/{limits[k]}
                </span>
              </span>
              {long ? (
                <textarea value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} rows={4} className={cx(input, "mt-1 h-auto py-2 text-[#17191c]")} />
              ) : (
                <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={cx(input, "mt-1 text-[#17191c]")} />
              )}
            </label>
          ))}
          <div className="flex items-center gap-2 pt-1">
            <button
              disabled={!dirty || over}
              onClick={() => {
                textileStore.setContent(f);
                log("Edited the homepage text");
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
              }}
              className={btnDark}
            >
              Save and publish
            </button>
            <button disabled={!dirty} onClick={() => setF(content)} className={btnLine}>
              Discard
            </button>
            {saved && <span className="text-[13px] text-[#1e6b35]">Saved. The website shows it now.</span>}
          </div>
        </Card>
        <Card className="overflow-hidden">
          <p className="border-b border-[#ececea] px-4 py-2 text-[12px] text-[#60646c]">Preview</p>
          <div style={{ background: "#FAF7F1", color: "#1C1A17" }}>
            <p className="px-5 py-2 text-[12px] text-white" style={{ background: "#9E2A2B" }}>
              {f.announcement || "…"}
            </p>
            <div className="px-5 py-8">
              <p className="text-[30px] leading-[1.08]" style={{ fontFamily: "Newsreader Variable, Georgia, serif" }}>
                {f.heroTitle || "…"}
              </p>
              <p className="mt-3 text-[14px] leading-relaxed opacity-70">{f.heroText || "…"}</p>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ team */

function Team() {
  const [people, setPeople] = useState<{ id: string; name: string; email: string; role: Role; last: string }[]>(() => TEAM.map((t) => ({ ...t, role: t.role as Role })));
  const [form, setForm] = useState({ name: "", email: "", role: "Sales" as Role });
  const [err, setErr] = useState("");
  function invite(e: FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email.trim())) {
      setErr("Add a name and a full email address.");
      return;
    }
    if (people.some((p) => p.email === form.email.trim().toLowerCase())) {
      setErr("That email is already on the team.");
      return;
    }
    setPeople([...people, { id: `u${Date.now()}`, name: form.name.trim(), email: form.email.trim().toLowerCase(), role: form.role, last: "Invite sent" }]);
    log(`Invited ${form.name.trim()} as ${form.role}`);
    setForm({ name: "", email: "", role: "Sales" });
    setErr("");
  }
  return (
    <>
      <PageHead title="Team & roles" sub="Each person signs in with their own login. What they can do depends on their role." />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-[13px]">
          <thead className="bg-[#fafaf8] text-left text-[12px] text-[#60646c]">
            <tr>
              {["Name", "Email", "Role", "Last signed in"].map((h) => (
                <th key={h} className="px-3 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id} className="border-t border-[#f0efeb]">
                <td className="px-3 py-2.5 font-medium">{p.name}</td>
                <td className="px-3 py-2.5 text-[#60646c]">{p.email}</td>
                <td className="px-3 py-2.5">
                  {p.role === "Owner" ? (
                    "Owner"
                  ) : (
                    <select
                      value={p.role}
                      onChange={(e) => {
                        setPeople(people.map((x) => (x.id === p.id ? { ...x, role: e.target.value as Role } : x)));
                        log(`Changed ${p.name}'s role to ${e.target.value}`);
                      }}
                      className={cx(input, "h-8 w-auto")}
                      aria-label={`Role for ${p.name}`}
                    >
                      {ROLES.filter((r) => r !== "Owner").map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="px-3 py-2.5 text-[#60646c]">{p.last}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <form onSubmit={invite} className="mt-3 flex flex-wrap items-start gap-2">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className={cx(input, "w-[180px]")} />
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className={cx(input, "w-[240px]")} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className={cx(input, "w-auto")}>
          <option>Manager</option>
          <option>Sales</option>
        </select>
        <button className={btnDark}>
          <Plus size={14} /> Invite
        </button>
        {err && <p className="w-full text-[12.5px] text-[#c0392b]">{err}</p>}
      </form>

      <h2 className="mt-8 mb-3 text-[15px] font-semibold">What each role can do</h2>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-[13px]">
          <thead className="bg-[#fafaf8] text-[12px] text-[#60646c]">
            <tr>
              <th className="px-3 py-2.5 text-left font-medium">Permission</th>
              {ROLES.map((r) => (
                <th key={r} className="w-24 px-3 py-2.5 font-medium">
                  {r}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((p) => (
              <tr key={p.what} className="border-t border-[#f0efeb]">
                <td className="px-3 py-2.5">{p.what}</td>
                {ROLES.map((r) => (
                  <td key={r} className="px-3 py-2.5 text-center">
                    {p.roles.includes(r) ? <Check size={15} className="inline text-[#1e6b35]" aria-label="Yes" /> : <span className="text-[#c4c6ca]" aria-label="No">–</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ activity & settings */

function ActivityLog() {
  const items = useActivity();
  return (
    <>
      <PageHead title="Activity log" sub="Who changed what, and when. Useful when a rate or a design changes and nobody remembers why." />
      <Card>
        <ActivityList items={items} />
      </Card>
    </>
  );
}

function SettingsTab() {
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <>
      <PageHead title="Settings" />
      <Card className="max-w-[640px] p-5">
        <h2 className="text-[14px] font-semibold">Business details</h2>
        <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-2 text-[13.5px]">
          {[
            ["Business name", "Kesar Fabrics"],
            ["GSTIN", "24ABCDE1234F1Z5 (sample)"],
            ["Enquiry alerts to", "WhatsApp +91 98XXX XXX10 and owner email"],
            ["Website", "kesarfabrics.in (sample)"],
            ["Backups", "Daily, kept for 30 days"],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-[#60646c]">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card className="mt-5 max-w-[640px] p-5">
        <h2 className="text-[14px] font-semibold">Reset the demo</h2>
        <p className="mt-1 text-[13.5px] text-[#60646c]">Puts back the sample designs, homepage text, enquiries and activity, so the next person you show it to sees it fresh. Only affects this browser.</p>
        <button onClick={() => setConfirm(true)} className={cx(btnLine, "mt-3")}>
          Reset demo data
        </button>
        {done && <p className="mt-2 text-[13px] text-[#1e6b35]">Demo data is back to the start.</p>}
      </Card>
      {confirm && (
        <Confirm
          title="Reset all demo data?"
          body="Designs, homepage text, enquiries and the activity log go back to the sample data."
          action="Reset"
          onCancel={() => setConfirm(false)}
          onOk={() => {
            textileStore.reset();
            try {
              localStorage.removeItem(SEEDED);
              localStorage.removeItem(ACT);
            } catch {
              /* ignore */
            }
            writeInbox([]);
            ensureSeed();
            actCache = null;
            window.dispatchEvent(new Event("pl-activity"));
            setConfirm(false);
            setDone(true);
          }}
        />
      )}
    </>
  );
}
