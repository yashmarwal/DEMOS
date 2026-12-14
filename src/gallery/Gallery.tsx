import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { SITE_META } from "@/sites/meta";
import type { SiteMeta } from "@/sites/meta";
import { SYSTEM_META } from "@/systems";
import { PHASELINE, telLink, waLink } from "@/lib/phaseline";
import { WhatsAppGlyph } from "@/components/Icon";
import { cx } from "@/lib/format";

/*
  The index Phaseline shares with a prospect. Kept quiet on purpose: the samples are the
  work, this page only lists them. `?for=Client Name` adds a "Prepared for" line.
*/

const GROUPS = ["All", ...Array.from(new Set(SITE_META.map((s) => s.group)))];

const OFFER: [string, string, string][] = [
  ["Web presence", "Catalogue and company websites that show products with specs, rates and MOQs, and turn visits into WhatsApp or form enquiries.", "Every sample website below"],
  ["Business systems", "Software for the daily work behind the website: enquiries, quotations, GST invoices, fees, bookings, job cards and dealer orders.", "Admin panel, order desk, gym, booking, production, dealer portal"],
  ["Custom software and AI", "Tools built around one business's own process, including a website assistant that answers from that business's own catalogue.", "QR ordering, catalogue assistant"],
];

/** Which drawn layout stands for each sample in the list. */
const LAYOUT: Record<string, "swatch" | "grid" | "split" | "table" | "band" | "dark" | "timetable"> = {
  textile: "swatch",
  garments: "grid",
  "export-house": "band",
  industrial: "table",
  distribution: "table",
  tiles: "grid",
  packaging: "split",
  chemicals: "table",
  agro: "band",
  logistics: "dark",
  fitness: "timetable",
};

function Thumb({ site }: { site: SiteMeta }) {
  const t = site.theme;
  const kind = LAYOUT[site.slug] ?? "split";
  const ink = t.ink;
  const bar = (x: number, y: number, w: number, o = 0.85, h = 3) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={0.5} fill={ink} opacity={o} />;
  return (
    <svg viewBox="0 0 240 150" className="block h-auto w-full" role="img" aria-label={`Layout sketch of the ${site.name} sample`}>
      <rect width="240" height="150" fill={t.bg} />
      <rect width="240" height="16" fill={kind === "dark" ? t.bg : t.surface} />
      {bar(10, 6.5, 34, 0.9)}
      {[150, 172, 194].map((x) => bar(x, 7, 16, 0.45, 2))}
      <rect x="216" y="4.5" width="16" height="7" fill={t.accent} />
      {kind === "swatch" && (
        <>
          {bar(10, 28, 90, 0.9, 6)}
          {bar(10, 38, 70, 0.9, 6)}
          {bar(10, 52, 80, 0.4, 2)}
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i}>
              <rect x={10 + (i % 5) * 45} y={66 + Math.floor(i / 5) * 40} width="40" height="28" fill={i % 3 === 0 ? t.accent : i % 3 === 1 ? t.surface : t.primary} opacity={i % 3 === 2 ? 0.8 : 1} />
              {bar(10 + (i % 5) * 45, 97 + Math.floor(i / 5) * 40, 22, 0.5, 2)}
            </g>
          ))}
        </>
      )}
      {kind === "grid" && (
        <>
          {bar(10, 26, 120, 0.95, 9)}
          {bar(10, 40, 60, 0.4, 2)}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <rect x={10 + (i % 4) * 56} y={52 + Math.floor(i / 4) * 48} width="52" height="34" fill={t.surface} />
              {bar(10 + (i % 4) * 56, 89 + Math.floor(i / 4) * 48, 30, 0.7, 2)}
            </g>
          ))}
          <rect x="10" y="49" width="40" height="1" fill={t.accent} />
        </>
      )}
      {kind === "split" && (
        <>
          {bar(10, 32, 96, 0.9, 7)}
          {bar(10, 44, 80, 0.9, 7)}
          {bar(10, 60, 90, 0.4, 2)}
          {bar(10, 65, 70, 0.4, 2)}
          <rect x="10" y="76" width="44" height="12" fill={t.primary} />
          <rect x="128" y="26" width="102" height="72" fill={t.surface} />
          <rect x="140" y="40" width="60" height="44" fill="none" stroke={t.accent} strokeWidth="1.5" />
          {[0, 1, 2].map((i) => bar(10 + i * 76, 112, 60, 0.6, 2))}
          {[0, 1, 2].map((i) => bar(10 + i * 76, 120, 44, 0.3, 2))}
        </>
      )}
      {kind === "table" && (
        <>
          {bar(10, 28, 110, 0.95, 7)}
          {bar(10, 40, 80, 0.4, 2)}
          <rect x="10" y="54" width="220" height="10" fill={t.primary} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x="10" y={64 + i * 12} width="220" height="0.6" fill={ink} opacity="0.2" />
              {bar(14, 69 + i * 12, 30, 0.75, 2)}
              {bar(70, 69 + i * 12, 60, 0.45, 2)}
              {bar(170, 69 + i * 12, 24, 0.45, 2)}
              {i === 1 && <rect x="206" y="67" width="20" height="6" fill={t.accent} />}
            </g>
          ))}
        </>
      )}
      {kind === "band" && (
        <>
          <rect x="0" y="16" width="240" height="66" fill={t.surface} />
          <rect x="0" y="16" width="240" height="66" fill={t.primary} opacity="0.12" />
          {bar(16, 40, 110, 0.95, 8)}
          {bar(16, 53, 80, 0.95, 8)}
          <rect x="16" y="66" width="30" height="1.5" fill={t.accent} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={10 + i * 56} y="94" width="52" height="32" fill={i % 2 ? t.surface : t.accent} opacity={i % 2 ? 1 : 0.85} />
              {bar(10 + i * 56, 132, 34, 0.6, 2)}
            </g>
          ))}
        </>
      )}
      {kind === "dark" && (
        <>
          {bar(10, 30, 130, 0.95, 10)}
          {bar(10, 45, 100, 0.95, 10)}
          <rect x="10" y="64" width="50" height="12" fill={t.primary} />
          <rect x="140" y="26" width="90" height="56" fill="none" stroke={t.primary} strokeWidth="1" opacity="0.6" />
          <path d="M150 70 L170 50 L190 62 L220 36" fill="none" stroke={t.primary} strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => bar(10 + i * 56, 100, 44, 0.5, 2))}
          {[0, 1, 2, 3].map((i) => bar(10 + i * 56, 108, 30, 0.3, 2))}
          <rect x="10" y="122" width="220" height="0.6" fill={ink} opacity="0.3" />
        </>
      )}
      {kind === "timetable" && (
        <>
          {bar(10, 28, 120, 0.95, 9)}
          {bar(10, 42, 70, 0.4, 2)}
          {[0, 1, 2, 3, 4, 5].map((d) => bar(36 + d * 33, 56, 16, 0.5, 2))}
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              {bar(10, 69 + r * 18, 16, 0.4, 2)}
              {[0, 1, 2, 3, 4, 5].map((d) => ((d + r) % 3 ? <rect key={d} x={34 + d * 33} y={64 + r * 18} width="30" height="13" fill={(d * r) % 4 === 1 ? t.accent : t.surface} /> : null))}
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

function CopyLink({ href, label = "Copy link" }: { href: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(href).catch(() => undefined);
        setOk(true);
        setTimeout(() => setOk(false), 1600);
      }}
      className="focus-ring inline-flex h-9 items-center gap-1.5 border border-[#1f2a3a]/20 px-3 text-[13px] hover:border-[#1f2a3a]"
    >
      {ok ? <Check size={14} /> : <Copy size={14} />} {ok ? "Copied" : label}
    </button>
  );
}

export default function Gallery() {
  const forWhom = useMemo(() => (new URLSearchParams(location.search).get("for") ?? "").trim().slice(0, 60), []);
  const [group, setGroup] = useState("All");
  const [linkSlug, setLinkSlug] = useState(SITE_META[0].slug);
  const [clientName, setClientName] = useState("");
  const [hideBar, setHideBar] = useState(true);

  useEffect(() => {
    document.title = forWhom ? `Samples for ${forWhom} · Phaseline` : "Sample websites and systems · Phaseline";
  }, [forWhom]);

  const sites = group === "All" ? SITE_META : SITE_META.filter((s) => s.group === group);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const params = new URLSearchParams();
  if (clientName.trim()) params.set("name", clientName.trim());
  if (hideBar) params.set("clean", "1");
  const clientLink = `${origin}/demo/${linkSlug}${params.toString() ? `?${params}` : ""}`;

  return (
    <div className="min-h-svh bg-[#fcf9f3] text-[#1f2a3a]">
      <header className="border-b border-[#1f2a3a]/10">
        <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-5 py-4 sm:px-8">
          <a href={PHASELINE.website} target="_blank" rel="noopener noreferrer" className="focus-ring font-display text-[22px] font-semibold tracking-tight">
            Phaseline
          </a>
          <span className="hidden text-[13px] text-[#1f2a3a]/60 sm:inline">Sample work</span>
          <a href={waLink(forWhom ? `Hi Phaseline, this is ${forWhom}. I looked at the samples.` : "Hi Phaseline, I looked at your samples.")} target="_blank" rel="noopener noreferrer" className="focus-ring ml-auto inline-flex h-10 items-center gap-2 bg-[#1f2a3a] px-4 text-[13.5px] font-medium text-[#f5efe3]">
            <WhatsAppGlyph className="h-4 w-4" /> WhatsApp us
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <section className="grid gap-8 border-b border-[#1f2a3a]/10 py-14 md:grid-cols-[1.4fr_1fr] md:py-20">
          <div>
            {forWhom && <p className="mb-5 inline-block border-l-2 border-pl-gold pl-3 text-[14px]">Prepared for {forWhom}</p>}
            <h1 className="font-display text-[38px] leading-[1.08] tracking-tight sm:text-[52px]">Sample websites and business software for Indian B2B companies.</h1>
          </div>
          <div className="self-end text-[15.5px] leading-relaxed text-[#1f2a3a]/80">
            <p>Each sample is a working build, not a picture. Open one on your phone, look through the products, send an enquiry, then open the admin panel and find it there.</p>
            <p className="mt-4">Names, numbers and people in the samples are placeholders. Your version uses your products, photos and process.</p>
          </div>
        </section>

        <section className="border-b border-[#1f2a3a]/10 py-10" aria-labelledby="offer">
          <h2 id="offer" className="eyebrow text-[#1f2a3a]/60">
            What Phaseline builds
          </h2>
          <dl className="mt-5 divide-y divide-[#1f2a3a]/10 border-y border-[#1f2a3a]/10">
            {OFFER.map(([k, v, where]) => (
              <div key={k} className="grid gap-1 py-4 md:grid-cols-[220px_1fr_280px] md:gap-6">
                <dt className="font-display text-[20px]">{k}</dt>
                <dd className="text-[14.5px] text-[#1f2a3a]/80">{v}</dd>
                <dd className="text-[13px] text-[#1f2a3a]/55">See: {where}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="py-12" aria-labelledby="sites">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="sites" className="font-display text-[32px] leading-tight">
                Websites by trade
              </h2>
              <p className="mt-1 text-[14px] text-[#1f2a3a]/65">{SITE_META.length} samples. Each has its own layout, type and colour, the way the trade itself presents.</p>
            </div>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Filter by group">
              {GROUPS.map((g) => (
                <button key={g} role="tab" aria-selected={group === g} onClick={() => setGroup(g)} className={cx("focus-ring h-9 shrink-0 border px-3.5 text-[13px] whitespace-nowrap", group === g ? "border-[#1f2a3a] bg-[#1f2a3a] text-[#f5efe3]" : "border-[#1f2a3a]/20 hover:border-[#1f2a3a]")}>
                  {g}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((s) => (
              <li key={s.slug} className="flex flex-col">
                <Link to="/demo/$slug" params={{ slug: s.slug }} className="focus-ring block border border-[#1f2a3a]/10" aria-label={`Open the ${s.name} sample`}>
                  <Thumb site={s} />
                </Link>
                <p className="mt-4 text-[12.5px] text-[#1f2a3a]/55">
                  {s.trade} · {s.city}
                </p>
                <h3 className="mt-1 font-display text-[22px] leading-snug">
                  <Link to="/demo/$slug" params={{ slug: s.slug }} className="focus-ring hover:underline hover:underline-offset-4">
                    {s.name}
                  </Link>
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#1f2a3a]/80">{s.summary}</p>
                <ul className="mt-3 space-y-1 text-[13px] text-[#1f2a3a]/70">
                  {s.features.map((f) => (
                    <li key={f} className="border-l border-[#1f2a3a]/20 pl-2.5">
                      {f}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[12.5px] text-[#1f2a3a]/55 italic">{s.design}</p>
                <div className="mt-auto flex gap-2 pt-4">
                  <Link to="/demo/$slug" params={{ slug: s.slug }} className="focus-ring inline-flex h-9 items-center bg-[#1f2a3a] px-4 text-[13px] font-medium text-[#f5efe3]">
                    Open sample
                  </Link>
                  <CopyLink href={`${origin}/demo/${s.slug}`} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-[#1f2a3a]/10 py-12" aria-labelledby="systems">
          <h2 id="systems" className="font-display text-[32px] leading-tight">
            Business systems
          </h2>
          <p className="mt-1 max-w-[640px] text-[14px] text-[#1f2a3a]/65">Software for the work behind the website. Each one runs in the browser with sample data, and keeps what you change until you reset it.</p>
          <ul className="mt-6 divide-y divide-[#1f2a3a]/10 border-y border-[#1f2a3a]/10">
            {SYSTEM_META.map((m) => (
              <li key={m.slug} className="grid gap-3 py-6 md:grid-cols-[260px_1fr_auto] md:gap-8">
                <div>
                  <h3 className="font-display text-[21px] leading-snug">{m.title}</h3>
                  <p className="mt-1 text-[12.5px] text-[#1f2a3a]/55">For {m.for.charAt(0).toLowerCase() + m.for.slice(1)}</p>
                </div>
                <div className="text-[14px] text-[#1f2a3a]/80">
                  <p>{m.summary}</p>
                  <p className="mt-2 text-[13px] text-[#1f2a3a]/60">{m.features.join(" · ")}</p>
                  <p className="mt-2 text-[13px] text-[#1f2a3a]/60">Replaces: {m.replaces.charAt(0).toLowerCase() + m.replaces.slice(1)}</p>
                </div>
                <div className="flex gap-2 self-start">
                  <Link to="/systems/$system" params={{ system: m.slug }} className="focus-ring inline-flex h-9 items-center bg-[#1f2a3a] px-4 text-[13px] font-medium whitespace-nowrap text-[#f5efe3]">
                    Open system
                  </Link>
                  <CopyLink href={`${origin}/systems/${m.slug}`} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-[#1f2a3a]/10 py-12" aria-labelledby="connected">
          <h2 id="connected" className="font-display text-[28px] leading-tight">
            Try these together
          </h2>
          <ol className="mt-5 grid gap-6 text-[14px] text-[#1f2a3a]/80 md:grid-cols-3">
            <li className="border-t border-[#1f2a3a] pt-3">
              <span className="font-medium text-[#1f2a3a]">Enquiry to inbox.</span> Send an enquiry from the Kesar Fabrics sample, then open the admin panel. It is first in the enquiries list.
            </li>
            <li className="border-t border-[#1f2a3a] pt-3">
              <span className="font-medium text-[#1f2a3a]">Admin to website.</span> In the admin panel, edit a fabric's rate or hide it. Reload the fabric sample and the change is there.
            </li>
            <li className="border-t border-[#1f2a3a] pt-3">
              <span className="font-medium text-[#1f2a3a]">Table to kitchen.</span> Open QR ordering in two tabs, one as the guest and one as the kitchen. Place an order and watch it arrive.
            </li>
          </ol>
        </section>

        <section className="border-t border-[#1f2a3a]/10 py-12" aria-labelledby="prepare">
          <h2 id="prepare" className="font-display text-[28px] leading-tight">
            Send a sample with the client's name on it
          </h2>
          <p className="mt-1 max-w-[640px] text-[14px] text-[#1f2a3a]/65">The sample shows their business name in the header and footer. Hiding the sample bar makes it look like their own site.</p>
          <div className="mt-5 grid max-w-[880px] gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="text-[13px]">
              Sample
              <select value={linkSlug} onChange={(e) => setLinkSlug(e.target.value)} className="focus-ring mt-1 h-10 w-full border border-[#1f2a3a]/25 bg-white px-2 text-[14px]">
                {SITE_META.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.trade} ({s.name})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[13px]">
              Client's business name
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} maxLength={50} placeholder="e.g. Shree Ganesh Textiles" className="focus-ring mt-1 h-10 w-full border border-[#1f2a3a]/25 bg-white px-3 text-[14px]" />
            </label>
            <label className="flex h-10 items-center gap-2 text-[13px]">
              <input type="checkbox" checked={hideBar} onChange={(e) => setHideBar(e.target.checked)} className="h-4 w-4" /> Hide sample bar
            </label>
          </div>
          <div className="mt-3 flex max-w-[880px] flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate border border-[#1f2a3a]/15 bg-white px-3 py-2 text-[12.5px]">{clientLink}</code>
            <CopyLink href={clientLink} />
            <a href={clientLink} target="_blank" rel="noopener noreferrer" className="focus-ring inline-flex h-9 items-center border border-[#1f2a3a]/20 px-3 text-[13px] hover:border-[#1f2a3a]">
              Preview
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-[#1f2a3a] text-[#f5efe3]">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="font-display text-[28px] leading-tight">Want one of these for your business?</p>
            <p className="mt-2 max-w-[460px] text-[14.5px] text-[#f5efe3]/75">Tell us your trade and what you sell. We reply with what we would build, the time it takes and the cost, on the same day.</p>
          </div>
          <dl className="space-y-3 text-[14.5px]">
            <div>
              <dt className="text-[12px] text-[#f5efe3]/55">WhatsApp</dt>
              <dd>
                <a className="focus-ring hover:underline" href={waLink("Hi Phaseline, I looked at your samples and want to discuss.")} target="_blank" rel="noopener noreferrer">
                  {PHASELINE.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#f5efe3]/55">Call</dt>
              <dd>
                <a className="focus-ring hover:underline" href={telLink(PHASELINE.phoneDisplay)}>
                  {PHASELINE.phoneDisplay}
                </a>{" "}
                <span className="text-[#f5efe3]/55">· {PHASELINE.hours}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#f5efe3]/55">Email</dt>
              <dd>
                <a className="focus-ring hover:underline" href={`mailto:${PHASELINE.email}`}>
                  {PHASELINE.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
        <p className="border-t border-white/10 px-5 py-4 text-center text-[12px] text-[#f5efe3]/50">
          {PHASELINE.legalName} · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
