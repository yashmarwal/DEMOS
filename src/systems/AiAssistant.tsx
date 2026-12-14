import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Send } from "lucide-react";
import { SystemBar, SystemFooter } from "./SystemChrome";
import { SITE_META } from "@/sites/meta";
import type { Catalog, CatalogItem, SiteMeta } from "@/sites/meta";
import { addToInbox, cleanMobile } from "@/kit/inbox";
import { cx } from "@/lib/format";

/**
 * A scripted catalogue assistant. It answers from a sample site's own catalogue data with
 * simple rules (keywords, product names, FAQ overlap). No AI service is called, so it is free
 * and works offline. The version Phaseline builds for a client uses an AI model on their data.
 */

/** Each sample's data file loads only when that business is picked. */
const CATALOGS: Record<string, () => Promise<Catalog>> = {
  textile: async () => {
    const [{ toCatalog }, { textileStore }] = await Promise.all([import("@/sites/textile/data"), import("@/sites/textile/store")]);
    return toCatalog(textileStore.get().designs);
  },
  garments: () => import("@/sites/garments/data").then((m) => m.toCatalog()),
  "export-house": () => import("@/sites/export-house/data").then((m) => m.toCatalog()),
  industrial: () => import("@/sites/industrial/data").then((m) => m.toCatalog()),
  distribution: () => import("@/sites/distribution/data").then((m) => m.toCatalog()),
  tiles: () => import("@/sites/tiles/data").then((m) => m.toCatalog()),
  packaging: () => import("@/sites/packaging/data").then((m) => m.toCatalog()),
  chemicals: () => import("@/sites/chemicals/data").then((m) => m.toCatalog()),
  agro: () => import("@/sites/agro/data").then((m) => m.toCatalog()),
  logistics: () => import("@/sites/logistics/data").then((m) => m.toCatalog()),
  fitness: () => import("@/sites/fitness/data").then((m) => m.toCatalog()),
};

type Msg = { id: number; from: "bot" | "user"; text: string; items?: string[]; chips?: string[]; lead?: boolean };

const STOP = new Set(
  "a an the is are am i me my we our you your of for to in on at and or with what which how much many do does can could please pls tell show give want need any some this that it be have has kya hai ka ki ke ko se me mein aur bhi chahiye".split(" "),
);
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9ऀ-ॿ\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w));

const has = (s: string, re: RegExp) => re.test(s.toLowerCase());
const PRICE = /(price|rate|cost|kitna|kitne|bhav|daam|quote|quotation|₹|rs\b|budget)/;
const MOQ = /(moq|minimum|min order|kam se kam|smallest|least)/;
const DELIVERY = /\b(deliver\w*|dispatch\w*|ship|shipping|shipment|lead time|kab tak|kab milega|how long|transport)\b/;
const CONTACT = /(call|talk|human|person|executive|sales team|whatsapp|contact|number|phone|baat)/;
const PLACE = /(address|location|where|kahan|kaha|godown|office|factory|visit|map)/;
const HOURS = /(timing|timings|open|hours|closed|sunday|kab khula)/;
const GST = /(gst|invoice|bill|tax|e-way|eway)/;
const SAMPLE = /(sample|swatch|trial|demo piece)/;
const BROWSE = /(show|what do you (have|sell|make|offer|do)|products|services|range|collection|items|options|kya milta|dikhao)/;
const GREET = /^(hi+|hello|hey|namaste|namaskar|good (morning|afternoon|evening)|hlo)\b/;

function score(p: CatalogItem, c: Catalog, q: string[]) {
  const cat = c.categories.find((x) => x.id === p.category)?.name ?? "";
  const hay = words(`${p.name} ${cat} ${p.summary} ${(p.tags ?? []).join(" ")} ${p.code}`);
  const name = words(`${p.name} ${p.code}`);
  let s = 0;
  for (const w of q) {
    if (name.includes(w)) s += 3;
    else if (hay.some((h) => h === w || (w.length > 3 && (h.startsWith(w) || w.startsWith(h))))) s += 1;
  }
  return s;
}

function bestFaq(c: Catalog, q: string[]) {
  let best: { q: string; a: string } | null = null;
  let top = 0;
  for (const f of c.faq) {
    const fw = words(f.q);
    const s = q.filter((w) => fw.some((x) => x === w || (w.length > 3 && x.startsWith(w.slice(0, 4))))).length;
    if (s > top) {
      top = s;
      best = f;
    }
  }
  return top >= 2 || (top === 1 && q.length <= 2) ? best : null;
}

const faqFor = (c: Catalog, re: RegExp) => c.faq.find((f) => re.test(f.q + " " + f.a));

export function answer(c: Catalog, name: string, text: string): Omit<Msg, "id" | "from"> {
  const t = text.trim();
  const q = words(t);
  const many = c.itemLabel.many;
  const top3 = c.items.slice(0, 3);
  const priceOf = (p: CatalogItem) => p.price ?? "price on request, as it depends on quantity and specification";

  if (has(t, GREET) && q.length <= 3) {
    return {
      text: `Namaste. This is ${name}. I can show our ${many}, share prices and minimum orders, and pass your enquiry to the team. What do you need?`,
      chips: [c.categories[0]?.name, "Minimum order?", "Talk to the team"].filter(Boolean) as string[],
    };
  }

  const scored = c.items
    .map((p) => ({ p, s: score(p, c, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  const one = scored[0] && (scored.length === 1 || scored[0].s >= 3 || scored[0].s > scored[1].s) ? scored[0].p : null;

  if (one && has(t, PRICE)) return { text: `${one.name} (${one.code}): ${priceOf(one)}.${one.moq ? ` Minimum order: ${one.moq}.` : ""}`, items: [one.id], chips: ["Add to my enquiry", "Talk to the team"] };
  if (one && has(t, MOQ)) return { text: one.moq ? `Minimum for ${one.name} is ${one.moq}.` : `${one.name} has no fixed minimum. The team confirms it with the quote.`, items: [one.id] };

  if (has(t, CONTACT)) return { text: `Leave your name and number and the team will call or WhatsApp you back. Hours: ${c.hours}`, lead: true };
  if (has(t, PLACE)) return { text: `${c.address}. ${c.hours}`, chips: ["Talk to the team"] };
  if (has(t, HOURS)) return { text: `${c.hours} You can leave a message here any time.`, chips: ["Talk to the team"] };

  if (scored.length) {
    const list = scored.slice(0, 3).map((x) => x.p.id);
    return {
      text: list.length === 1 ? "This is the closest match." : `${scored.length > 3 ? "Several match. These are the closest three" : `${list.length} match`}.`,
      items: list,
      chips: [`Price of ${c.items.find((p) => p.id === list[0])?.name}`, "Talk to the team"],
    };
  }

  const cat = c.categories.find((x) => words(x.name).some((w) => q.includes(w)));
  if (cat) {
    const list = c.items.filter((p) => p.category === cat.id).slice(0, 3);
    if (list.length) return { text: cat.blurb ? `${cat.name}. ${cat.blurb}` : cat.name, items: list.map((p) => p.id) };
  }

  if (has(t, GST)) {
    const f = faqFor(c, /gst|invoice|tax/i);
    return { text: f ? f.a : "Every order is billed on a GST invoice. Rates shown are before GST unless marked otherwise." };
  }
  if (has(t, SAMPLE)) {
    const f = faqFor(c, /sample|swatch|trial/i);
    return f ? { text: f.a, chips: ["Talk to the team"] } : { text: "The team can arrange that. Leave your name and number and say what you need.", lead: true };
  }
  if (has(t, DELIVERY)) {
    const f = faqFor(c, /deliver|dispatch|ship|transport|lead time|courier/i);
    return { text: f ? f.a : `Tell me the ${c.itemLabel.one} and your city and I will check the timing.` };
  }
  if (has(t, MOQ)) {
    const f = faqFor(c, /minimum|moq/i);
    return { text: f ? f.a : `It depends on the ${c.itemLabel.one}. Tell me which one.` };
  }
  if (has(t, BROWSE)) {
    return { text: `We have ${c.categories.length} ranges: ${c.categories.map((x) => x.name).join(", ")}.`, items: top3.map((p) => p.id), chips: c.categories.slice(0, 3).map((x) => x.name) };
  }
  if (has(t, PRICE)) return { text: `Which ${c.itemLabel.one} do you need a price for? These are asked about most.`, items: top3.map((p) => p.id) };

  const f = bestFaq(c, q);
  if (f) return { text: f.a, chips: ["Talk to the team"] };
  return { text: `I don't have an answer for that. I can help with ${many}, prices, minimum orders, delivery and GST, or pass you to the team.`, chips: ["Minimum order?", "Talk to the team"] };
}

const TRY = ["Show me what you have", "What is the minimum order?", "Is GST included?", "How long is delivery?", "Where are you located?", "Talk to the team"];

export default function AiAssistant() {
  const initial = useMemo(() => {
    const s = new URLSearchParams(window.location.search).get("site");
    return s && CATALOGS[s] ? s : "textile";
  }, []);
  const [slug, setSlug] = useState(initial);
  const meta = SITE_META.find((s) => s.slug === slug) as SiteMeta;
  const [cat, setCat] = useState<Catalog | null>(null);
  const idRef = useRef(1);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [interest, setInterest] = useState<string[]>([]);
  const [leads, setLeads] = useState<{ name: string; phone: string; need: string; site: string; at: string }[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let live = true;
    setCat(null);
    window.clearTimeout(timer.current);
    setTyping(false);
    setInterest([]);
    CATALOGS[slug]().then((c) => {
      if (!live) return;
      setCat(c);
      setMsgs([{ id: idRef.current++, from: "bot", ...answer(c, meta.name, "hi") }]);
    });
    return () => {
      live = false;
    };
  }, [slug, meta.name]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);

  const nameOf = (id: string) => cat?.items.find((p) => p.id === id)?.name ?? id;

  function addInterest(id: string) {
    setInterest((l) => (l.includes(id) ? l : [...l, id]));
    setMsgs((m) => [
      ...m,
      { id: idRef.current++, from: "user", text: `Add ${nameOf(id)} to my enquiry` },
      { id: idRef.current++, from: "bot", text: `Added ${nameOf(id)}. Share your name and number and the team will send rates for everything on your list.`, lead: true },
    ]);
  }

  function ask(raw: string) {
    const q = raw.trim();
    if (!q || typing || !cat) return;
    setText("");
    if (q === "Add to my enquiry") {
      const last = [...msgs].reverse().find((m) => m.items?.length)?.items?.[0];
      if (last) return addInterest(last);
    }
    setMsgs((m) => [...m, { id: idRef.current++, from: "user", text: q }]);
    setTyping(true);
    const r = answer(cat, meta.name, q);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: idRef.current++, from: "bot", ...r }]);
    }, 450 + Math.min(700, r.text.length * 4));
  }

  function submitLead(l: { name: string; phone: string; need: string }) {
    addToInbox({ site: slug, siteName: meta.name, kind: "Website chat", name: l.name, phone: l.phone, message: l.need || undefined, items: interest.length ? interest.map((i) => cat?.items.find((p) => p.id === i)?.code ?? i) : undefined });
    setLeads((all) => [{ ...l, site: meta.name, at: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) }, ...all]);
    setMsgs((m) => [
      ...m,
      { id: idRef.current++, from: "user", text: `${l.name}, ${l.phone}` },
      { id: idRef.current++, from: "bot", text: `Thank you, ${l.name.split(" ")[0]}. The team will contact you on ${l.phone}.` },
    ]);
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };
  const lastBot = [...msgs].reverse().find((m) => m.from === "bot");
  const th = meta.theme;

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <SystemBar title="Catalogue assistant" note="Scripted demo of a website chat that answers buyers from the catalogue. No AI service is called." waText="Hi Phaseline, I saw the catalogue assistant demo and want one for my website." />

      <main className="mx-auto grid max-w-[1200px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:py-12">
        <section>
          <h1 className="font-display text-[clamp(30px,4.5vw,46px)] leading-[1.05]">A chat that answers from your own catalogue</h1>
          <p className="mt-3 max-w-[620px] text-[15px] text-muted">Buyers ask about rates, minimum orders and delivery at 11 PM. The assistant answers from your product data and FAQ, in English or simple Hinglish, and sends serious buyers to your enquiry inbox.</p>

          <label className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-muted">
            Try it as
            <select value={slug} onChange={(e) => setSlug(e.target.value)} className="rounded-[3px] border border-line bg-white px-3 py-2 text-[13.5px] text-ink">
              {SITE_META.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}, {s.trade.toLowerCase()}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-4 overflow-hidden rounded-[6px] border border-line bg-white">
            <header className="flex items-center gap-3 px-4 py-3" style={{ background: th.primary, color: th.onPrimary }}>
              <span className="grid h-9 w-9 place-items-center rounded-full text-[13px] font-semibold" style={{ background: th.accent, color: th.onAccent }}>
                {meta.name
                  .split(" ")
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-semibold">{meta.name}</p>
                <p className="text-[12px] opacity-75">Usually replies at once</p>
              </div>
            </header>

            <div ref={scroller} className="h-[min(540px,60dvh)] space-y-3.5 overflow-y-auto bg-[#f7f6f3] px-4 py-5" aria-live="polite">
              {!cat && <p className="text-[13px] text-muted">Loading the catalogue…</p>}
              {msgs.map((m) => (
                <div key={m.id} className={cx("fade-up flex flex-col gap-2", m.from === "user" ? "items-end" : "items-start")}>
                  <p className={cx("max-w-[85%] rounded-[10px] px-3.5 py-2.5 text-[14px] leading-relaxed", m.from === "bot" ? "rounded-tl-[2px] border border-line bg-white" : "rounded-tr-[2px] bg-[#1f2a3a] text-white")}>{m.text}</p>
                  {m.items && cat && (
                    <div className="grid w-full max-w-[85%] gap-2 sm:grid-cols-2">
                      {m.items.map((id) => {
                        const p = cat.items.find((x) => x.id === id);
                        if (!p) return null;
                        const added = interest.includes(id);
                        return (
                          <div key={id} className="rounded-[6px] border border-line bg-white p-3">
                            <p className="font-mono text-[11.5px] text-muted">{p.code}</p>
                            <p className="text-[13.5px] font-medium">{p.name}</p>
                            <p className="mt-0.5 line-clamp-2 text-[12px] text-muted">{p.price ?? p.summary}</p>
                            <div className="mt-2 flex gap-1.5">
                              <button onClick={() => ask(`Price of ${p.name}`)} className="rounded-[3px] border border-line px-2.5 py-1 text-[12px]">
                                Price
                              </button>
                              <button disabled={added} onClick={() => addInterest(id)} className="rounded-[3px] bg-[#1f2a3a] px-2.5 py-1 text-[12px] text-white disabled:bg-[#1e6b35]">
                                {added ? "Added" : "Enquire"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {m.chips && m === msgs[msgs.length - 1] && !typing && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.chips.map((c) => (
                        <button key={c} onClick={() => ask(c)} className="rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] hover:border-ink/40">
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {typing && (
                <p className="inline-flex gap-1 rounded-[10px] border border-line bg-white px-4 py-3" aria-label="Typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 rounded-full bg-muted" style={{ animation: `pl-dots 1s ${i * 0.15}s infinite` }} />
                  ))}
                </p>
              )}
              {lastBot?.lead && !typing && <LeadForm key={lastBot.id} need={interest.map(nameOf).join(", ")} onSubmit={submitLead} />}
            </div>

            <form onSubmit={onSubmit} className="flex gap-2 border-t border-line p-3">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about price, minimum order, delivery…" aria-label="Message" maxLength={200} className="min-w-0 flex-1 rounded-[4px] border border-line px-3 py-2.5 text-[14px] outline-none focus:border-ink" />
              <button aria-label="Send" disabled={!text.trim() || typing} className="grid w-11 place-items-center rounded-[4px] bg-[#1f2a3a] text-white disabled:opacity-40">
                <Send size={16} />
              </button>
            </form>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {TRY.map((t) => (
              <button key={t} onClick={() => ask(t)} className="rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] hover:border-ink/40">
                {t}
              </button>
            ))}
          </div>
        </section>

        <aside className="space-y-5 lg:pt-[150px]">
          <div className="rounded-[4px] border border-line bg-white p-5">
            <h2 className="text-[15px] font-semibold">Leads from the chat</h2>
            {leads.length === 0 ? (
              <p className="mt-2 text-[13.5px] text-muted">When a buyer leaves a number, it shows here and in the Admin Panel demo's enquiry inbox.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {leads.map((l, i) => (
                  <li key={i} className="py-2.5 text-[13px]">
                    <p className="font-medium">
                      {l.name} <span className="font-normal text-muted">· {l.at}</span>
                    </p>
                    <p className="text-muted">+91 {l.phone}</p>
                    {l.need && <p className="mt-1">{l.need}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-[4px] bg-pl-navy p-5 text-pl-cream">
            <h2 className="text-[15px] font-semibold">In a live build</h2>
            <ul className="mt-3 space-y-2 text-[13.5px] text-pl-cream/85">
              <li>Uses an AI model on your full catalogue, price lists and policies</li>
              <li>English, Hindi and Hinglish</li>
              <li>Each lead goes to WhatsApp and your inbox or CRM</li>
              <li>Hands over to a person when a buyer asks</li>
              <li>Runs on your website and WhatsApp Business</li>
            </ul>
          </div>
          <p className="text-[12px] text-muted">
            Add <code className="rounded bg-surface px-1">?site=chemicals</code> to the address to open it as another business.
          </p>
        </aside>
      </main>
      <SystemFooter />
    </div>
  );
}

function LeadForm({ need: initialNeed, onSubmit }: { need: string; onSubmit: (l: { name: string; phone: string; need: string }) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [need, setNeed] = useState(initialNeed);
  const [err, setErr] = useState("");
  const f = "rounded-[4px] border border-line px-3 py-2 text-[13.5px] outline-none focus:border-ink";
  return (
    <form
      className="fade-up max-w-[420px] space-y-2 rounded-[6px] border border-line bg-white p-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const m = cleanMobile(phone);
        if (name.trim().length < 2) return setErr("Please add your name.");
        if (!m) return setErr("Please add a 10-digit mobile number.");
        setErr("");
        onSubmit({ name: name.trim(), phone: m, need: need.trim() });
      }}
    >
      <p className="text-[13px] font-medium">Your details</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" className={f} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile" aria-label="Mobile" inputMode="tel" className={f} />
      </div>
      <input value={need} onChange={(e) => setNeed(e.target.value)} placeholder="What do you need?" aria-label="Requirement" className={cx(f, "w-full")} />
      {err && <p className="text-[12px] text-[#c0392b]">{err}</p>}
      <button className="w-full rounded-[4px] bg-[#1f2a3a] py-2.5 text-[13px] font-medium text-white">Send to the team</button>
    </form>
  );
}
