import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, Plus, Send, Sparkles, UserRound } from "lucide-react";
import { SystemBar, SystemFooter } from "./SystemChrome";
import { SITES } from "@/sites/registry";
import type { Product, SiteConfig } from "@/sites/types";
import { copyOf } from "@/sites/template/copy";
import { Pic } from "@/components/Art";
import { cx } from "@/lib/format";

/**
 * A scripted catalogue assistant. It answers from the sample site's own data with simple rules
 * (keywords, product names, FAQ overlap). No AI service is called, so it is free and works offline.
 * The real version Phaseline builds uses an AI model on the client's catalogue.
 */

type Msg = {
  id: number;
  from: "bot" | "user";
  text: string;
  products?: string[];
  chips?: string[];
  lead?: boolean;
};

type Lead = { name: string; phone: string; city: string; need: string; site: string; at: string };

const STOP = new Set(
  "a an the is are am i me my we our you your of for to in on at and or with what which how much many do does can could please pls tell show give want need any some this that it be have has kya hai ka ki ke ko se me mein aur bhi chahiye".split(
    " ",
  ),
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
const CATALOGUE = /(catalog|catalogue|brochure|pdf|price list|full list)/;
const SAMPLE = /(sample|swatch|trial|demo piece)/;
const BROWSE = /(show|what do you (have|sell|make|offer|do)|products|services|programs|range|collection|items|options|kya milta|dikhao)/;
const GREET = /^(hi+|hello|hey|namaste|namaskar|good (morning|afternoon|evening)|hlo)\b/;

function scoreProduct(p: Product, site: SiteConfig, q: string[]) {
  const cat = site.categories.find((c) => c.id === p.category)?.name ?? "";
  const hay = words(`${p.name} ${cat} ${p.short} ${(p.tags ?? []).join(" ")} ${p.sku}`);
  const name = words(p.name);
  let s = 0;
  for (const w of q) {
    if (name.includes(w)) s += 3;
    else if (hay.some((h) => h === w || (w.length > 3 && (h.startsWith(w) || w.startsWith(h))))) s += 1;
  }
  return s;
}

function bestFaq(site: SiteConfig, q: string[]) {
  let best: { q: string; a: string } | null = null;
  let top = 0;
  for (const f of site.faq) {
    const fw = words(f.q);
    const s = q.filter((w) => fw.some((x) => x === w || (w.length > 3 && x.startsWith(w.slice(0, 4))))).length;
    if (s > top) {
      top = s;
      best = f;
    }
  }
  return top >= 2 || (top === 1 && q.length <= 2) ? best : null;
}

export function answer(site: SiteConfig, text: string): Omit<Msg, "id" | "from"> {
  const copy = copyOf(site);
  const t = text.trim();
  const q = words(t);
  const unitWord = site.labels.products.toLowerCase();
  const featured = site.products.filter((p) => p.featured).slice(0, 3);
  const top3 = featured.length ? featured : site.products.slice(0, 3);

  if (has(t, GREET) && q.length <= 3) {
    return {
      text: `Namaste! I'm the ${site.shortName} assistant. I can show ${unitWord}, share prices and minimum orders, and connect you with our team. What are you looking for?`,
      chips: [site.categories[0]?.name, `Price of ${top3[0]?.name}`, "Minimum order?", "Talk to the team"].filter(Boolean) as string[],
    };
  }

  // Product match first, because "price of cotton cambric" should answer about that product.
  const scored = site.products
    .map((p) => ({ p, s: scoreProduct(p, site, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  const one = scored[0] && (scored.length === 1 || scored[0].s >= 3 || scored[0].s > scored[1].s) ? scored[0].p : null;

  if (one && has(t, PRICE)) {
    return {
      text: `${one.name}: ${one.price ?? copy.priceFallback}. ${copy.moqLabel}: ${one.moq}. ${copy.leadLabel}: ${one.leadTime}. ${copy.priceNote}.`,
      products: [one.id],
      chips: ["Add to my enquiry", "Talk to the team"],
    };
  }
  if (one && has(t, MOQ)) {
    return { text: `${copy.moqLabel} for ${one.name} is ${one.moq}.`, products: [one.id], chips: [`Price of ${one.name}`, "Talk to the team"] };
  }
  if (one && has(t, DELIVERY)) {
    return { text: `${one.name}: ${one.leadTime}. ${copy.terms.find(([k]) => /dispatch|delivery|shipping/i.test(k))?.[1] ?? ""}`.trim(), products: [one.id] };
  }

  if (has(t, CONTACT)) {
    return {
      text: `Happy to connect you. Leave your name and number here and the team will call or WhatsApp you back (${site.contact.hours}).`,
      lead: true,
    };
  }
  if (has(t, PLACE)) {
    return { text: `We are at ${site.contact.address}. ${site.contact.hours}.`, chips: ["Talk to the team"] };
  }
  if (has(t, HOURS)) {
    return { text: `${site.contact.hours}. You can also leave a message here any time.`, chips: ["Talk to the team"] };
  }
  if (has(t, CATALOGUE)) {
    return { text: `${site.catalogue.text} Leave your number and we will send it on WhatsApp.`, lead: true };
  }

  if (scored.length) {
    const list = scored.slice(0, 3).map((x) => x.p.id);
    return {
      text: list.length === 1 ? "Here is what I found." : `I found ${scored.length > 3 ? "a few options. Here are the closest three" : `${list.length} options`}.`,
      products: list,
      chips: [`Price of ${site.products.find((p) => p.id === list[0])?.name}`, "Talk to the team"],
    };
  }

  const cat = site.categories.find((c) => words(c.name).some((w) => q.includes(w)));
  if (cat) {
    const list = site.products.filter((p) => p.category === cat.id).slice(0, 3);
    if (list.length) return { text: `${cat.name}: ${cat.blurb}`, products: list.map((p) => p.id) };
  }

  if (has(t, GST)) {
    const f = bestFaq(site, ["gst", ...q]);
    return { text: f && /gst|tax|invoice/i.test(f.q + f.a) ? f.a : `Every order comes with a GST invoice. ${copy.priceNote}.` };
  }
  if (has(t, SAMPLE)) {
    const f = site.faq.find((x) => /sample|swatch|trial/i.test(x.q));
    if (f) return { text: f.a, chips: ["Talk to the team"] };
    return { text: `The team can arrange that. Leave your name and number and tell them what you need.`, lead: true };
  }
  if (has(t, BROWSE)) {
    return {
      text: `We have ${site.categories.length} ranges: ${site.categories.map((c) => c.name).join(", ")}. These are the most asked about.`,
      products: top3.map((p) => p.id),
      chips: site.categories.slice(0, 3).map((c) => c.name),
    };
  }
  if (has(t, PRICE)) {
    return { text: `Which ${site.labels.product.toLowerCase()} do you need a price for? These are popular right now.`, products: top3.map((p) => p.id) };
  }
  if (has(t, MOQ)) {
    const f = site.faq.find((x) => /minimum|moq/i.test(x.q));
    return { text: f ? f.a : `It depends on the ${site.labels.product.toLowerCase()}. Tell me which one and I will share its minimum.` };
  }
  if (has(t, DELIVERY)) {
    const f = site.faq.find((x) => /\b(deliver\w*|dispatch\w*|ship|shipping|shipment|transport|lead time|courier)\b|send the goods/i.test(x.q));
    if (f) return { text: f.a };
    const term = copy.terms.find(([k]) => /dispatch|delivery|shipping/i.test(k));
    return { text: term ? `${term[1]} Tell me the ${site.labels.product.toLowerCase()} and city for exact timing.` : `Tell me the ${site.labels.product.toLowerCase()} and your city, and I will share the timing.` };
  }

  const f = bestFaq(site, q);
  if (f) return { text: f.a, chips: ["Talk to the team"] };

  return {
    text: `I'm not sure about that one yet. I can help with ${unitWord}, prices, minimum orders, delivery and GST, or connect you with the team.`,
    chips: [site.categories[0]?.name, "Minimum order?", "Talk to the team"].filter(Boolean) as string[],
  };
}

const TRY = ["Show me what you have", "Price list", "What is the minimum order?", "Is GST included?", "Where are you located?", "Talk to the team"];

export function AiAssistant() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const [slug, setSlug] = useState(() => {
    const s = params.get("site");
    return s && SITES.some((x) => x.slug === s) ? s : SITES[0].slug;
  });
  const base = SITES.find((s) => s.slug === slug) ?? SITES[0];
  const nameOverride = params.get("name")?.trim().slice(0, 60);
  const site: SiteConfig = useMemo(() => (nameOverride ? { ...base, name: nameOverride, shortName: nameOverride } : base), [base, nameOverride]);

  const idRef = useRef(1);
  const greet = (s: SiteConfig): Msg => ({ id: idRef.current++, from: "bot", ...answer(s, "hi") });
  const [msgs, setMsgs] = useState<Msg[]>(() => [greet(site)]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [interest, setInterest] = useState<string[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // New business picked: start a fresh conversation.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    window.clearTimeout(timer.current);
    setTyping(false);
    setInterest([]);
    setMsgs([greet(site)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (typeof el.scrollTo === "function") el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    else el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);

  const productName = (id: string) => site.products.find((p) => p.id === id)?.name ?? id;

  const ask = (raw: string) => {
    const q = raw.trim();
    if (!q || typing) return;
    setText("");
    if (q === "Add to my enquiry") {
      const last = [...msgs].reverse().find((m) => m.products?.length);
      const pid = last?.products?.[0];
      if (pid) {
        addInterest(pid);
        return;
      }
    }
    setMsgs((m) => [...m, { id: idRef.current++, from: "user", text: q }]);
    setTyping(true);
    const reply = answer(site, q);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: idRef.current++, from: "bot", ...reply }]);
    }, 550 + Math.min(900, reply.text.length * 6));
  };

  const addInterest = (pid: string) => {
    setInterest((list) => (list.includes(pid) ? list : [...list, pid]));
    setMsgs((m) => [
      ...m,
      { id: idRef.current++, from: "user", text: `Add ${productName(pid)} to my enquiry` },
      { id: idRef.current++, from: "bot", text: `Added ${productName(pid)}. Share your name and number and the team will send prices for everything on your list.`, lead: true },
    ]);
  };

  const submitLead = (l: Omit<Lead, "site" | "at">) => {
    setLeads((all) => [{ ...l, site: site.name, at: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) }, ...all]);
    setMsgs((m) => [
      ...m,
      { id: idRef.current++, from: "user", text: `${l.name}, ${l.phone}` },
      {
        id: idRef.current++,
        from: "bot",
        text: `Thank you, ${l.name.split(" ")[0]}. The ${site.shortName} team will reach you on ${l.phone} shortly. In the live version this lead goes straight to the team's WhatsApp and CRM.`,
      },
    ]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };

  const lastLead = [...msgs].reverse().find((m) => m.from === "bot");
  const showLeadForm = !!lastLead?.lead;

  return (
    <div className="min-h-svh bg-bg text-ink">
      <SystemBar
        title="Catalogue assistant · sample"
        note="A scripted demo of a website chat that answers buyers from your catalogue. No AI service is called."
        waText="Hi Phaseline, I saw the catalogue assistant demo. I'd like an AI assistant for my website."
      />

      <main className="mx-auto grid max-w-[1240px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:py-12">
        <section>
          <p className="eyebrow text-pl-gold">Custom software & AI</p>
          <h1 className="mt-2 font-display text-[clamp(30px,4.5vw,48px)] leading-[1.05]">An assistant that knows your catalogue</h1>
          <p className="mt-3 max-w-[620px] text-[15px] text-muted">
            Buyers ask about prices, minimum orders and delivery at 11 PM. The assistant answers from your own product data, in English or Hinglish, and passes serious buyers to your team.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label htmlFor="biz" className="text-[13px] font-medium text-muted">
              Try it as
            </label>
            <select id="biz" value={slug} onChange={(e) => setSlug(e.target.value)} className="rounded-full border border-line bg-white px-4 py-2 text-[13.5px] outline-none focus:border-pl-gold">
              {SITES.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.gallery.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_30px_80px_-40px_rgba(31,42,58,0.45)]">
            <header className="flex items-center gap-3 px-5 py-4" style={{ background: site.theme.primary, color: site.theme.onPrimary }}>
              <span className="grid h-10 w-10 place-items-center rounded-full text-[14px] font-bold" style={{ background: site.theme.accent, color: site.theme.onAccent }}>
                {site.monogram}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{site.name}</p>
                <p className="flex items-center gap-1.5 text-[12px] opacity-75">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Assistant · replies instantly
                </p>
              </div>
              <span className="hidden rounded-full border border-current/30 px-2.5 py-1 text-[11px] opacity-80 sm:inline">Scripted demo</span>
            </header>

            <div ref={scroller} data-lenis-prevent className="h-[min(560px,62svh)] space-y-4 overflow-y-auto bg-surface/40 px-4 py-5 sm:px-5" aria-live="polite">
              {msgs.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={cx("flex gap-2.5", m.from === "user" && "flex-row-reverse")}
                >
                  <span className={cx("mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full", m.from === "bot" ? "bg-pl-navy text-pl-cream" : "bg-pl-gold/25 text-pl-navy")}>
                    {m.from === "bot" ? <Bot size={14} /> : <UserRound size={14} />}
                  </span>
                  <div className={cx("max-w-[85%] space-y-2.5", m.from === "user" && "items-end text-right")}>
                    <p
                      className={cx(
                        "inline-block rounded-2xl px-4 py-2.5 text-left text-[14px] leading-relaxed",
                        m.from === "bot" ? "rounded-tl-md bg-white text-ink shadow-sm" : "rounded-tr-md bg-pl-navy text-pl-cream",
                      )}
                    >
                      {m.text}
                    </p>
                    {m.products && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {m.products.map((pid) => {
                          const p = site.products.find((x) => x.id === pid);
                          if (!p) return null;
                          const added = interest.includes(p.id);
                          return (
                            <div key={pid} className="flex gap-3 rounded-2xl border border-line bg-white p-2.5 text-left">
                              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                                <Pic picture={p.picture} alt={p.name} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-semibold">{p.name}</p>
                                <p className="truncate text-[12px] text-muted">{p.price ?? copyOf(site).priceFallback}</p>
                                <div className="mt-1.5 flex gap-1.5">
                                  <button type="button" onClick={() => ask(`Price of ${p.name}`)} className="focus-ring rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium hover:border-ink/30">
                                    Price
                                  </button>
                                  <button
                                    type="button"
                                    disabled={added}
                                    onClick={() => addInterest(p.id)}
                                    className="focus-ring inline-flex items-center gap-1 rounded-full bg-pl-navy px-2.5 py-1 text-[11.5px] font-medium text-pl-cream disabled:bg-emerald-700"
                                  >
                                    {added ? <Check size={12} /> : <Plus size={12} />} {added ? "Added" : "Enquire"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {m.chips && m === msgs[msgs.length - 1] && !typing && (
                      <div className="flex flex-wrap gap-1.5">
                        {m.chips.map((c) => (
                          <button key={c} type="button" onClick={() => ask(c)} className="focus-ring rounded-full border border-pl-gold/50 bg-white px-3 py-1.5 text-[12.5px] text-pl-navy transition hover:bg-pl-gold/15">
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              <AnimatePresence>
                {typing && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-pl-navy text-pl-cream">
                      <Bot size={14} />
                    </span>
                    <span className="flex gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm" aria-label="Typing">
                      {[0, 1, 2].map((i) => (
                        <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-muted" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
                      ))}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              {showLeadForm && !typing && <LeadForm key={lastLead?.id} interest={interest.map(productName)} onSubmit={submitLead} />}
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line bg-white p-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask about price, minimum order, delivery..."
                aria-label="Message"
                maxLength={200}
                className="min-w-0 flex-1 rounded-full bg-surface/70 px-4 py-3 text-[14px] outline-none focus:ring-2 focus:ring-pl-gold/30"
              />
              <button type="submit" aria-label="Send" disabled={!text.trim() || typing} className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-pl-navy text-pl-cream disabled:opacity-40">
                <Send size={17} />
              </button>
            </form>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="py-1.5 text-[12.5px] text-muted">Try:</span>
            {TRY.map((t) => (
              <button key={t} type="button" onClick={() => ask(t)} className="focus-ring rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] hover:border-pl-gold">
                {t}
              </button>
            ))}
          </div>
        </section>

        <aside className="space-y-5 lg:pt-[178px]">
          <div className="rounded-[20px] border border-line bg-white p-5">
            <h2 className="flex items-center gap-2 font-display text-[20px]">
              <Sparkles size={18} className="text-pl-gold" /> Leads your team sees
            </h2>
            {leads.length === 0 ? (
              <p className="mt-2 text-[13.5px] text-muted">When a buyer leaves their number in the chat, it shows here with what they asked about.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                <AnimatePresence initial={false}>
                  {leads.map((l, i) => (
                    <motion.li key={l.phone + l.at + i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden rounded-2xl bg-surface/70 p-3.5 text-[13px]">
                      <p className="font-semibold">
                        {l.name} <span className="font-normal text-muted">· {l.at}</span>
                      </p>
                      <p className="text-muted">
                        {l.phone}
                        {l.city && ` · ${l.city}`}
                      </p>
                      <p className="mt-1.5">{l.need || "General enquiry"}</p>
                      <p className="mt-1 text-[11.5px] text-muted">via {l.site} website chat</p>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
          <div className="rounded-[20px] bg-pl-navy p-5 text-pl-cream">
            <h2 className="font-display text-[20px]">In the live version</h2>
            <ul className="mt-3 space-y-2.5 text-[13.5px] text-pl-cream/85">
              {[
                "Trained on your full catalogue, price lists and policies",
                "Understands English, Hindi and Hinglish",
                "Sends each lead to WhatsApp and your CRM or Order Desk",
                "Hands the chat to a person when a buyer asks",
                "Works on your website and on WhatsApp Business",
              ].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-pl-gold" /> {x}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[12px] text-muted">
            This demo answers with fixed rules from the sample data. Nothing you type leaves this page. Add <code className="rounded bg-surface px-1">?site=export-house</code> to the address to open it as another
            business.
          </p>
        </aside>
      </main>

      <SystemFooter />
    </div>
  );
}

function LeadForm({ interest, onSubmit }: { interest: string[]; onSubmit: (l: Omit<Lead, "site" | "at">) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [need, setNeed] = useState(interest.join(", "));
  const [err, setErr] = useState("");
  const digits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="ml-9 max-w-[420px] space-y-2.5 rounded-2xl border border-pl-gold/40 bg-white p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return setErr("Please add your name.");
        if (!/^[6-9]\d{9}$/.test(digits)) return setErr("Please add a 10-digit mobile number.");
        setErr("");
        onSubmit({ name: name.trim(), phone: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`, city: city.trim(), need: need.trim() });
      }}
    >
      <p className="text-[13px] font-semibold">Share your details</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className="rounded-xl border border-line px-3 py-2 text-[13.5px] outline-none focus:border-pl-gold" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number" aria-label="Mobile number" inputMode="tel" className="rounded-xl border border-line px-3 py-2 text-[13.5px] outline-none focus:border-pl-gold" />
      </div>
      <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City (optional)" aria-label="City" className="w-full rounded-xl border border-line px-3 py-2 text-[13.5px] outline-none focus:border-pl-gold" />
      <input value={need} onChange={(e) => setNeed(e.target.value)} placeholder="What do you need?" aria-label="Requirement" className="w-full rounded-xl border border-line px-3 py-2 text-[13.5px] outline-none focus:border-pl-gold" />
      {err && <p className="text-[12px] text-red-600">{err}</p>}
      <button type="submit" className="focus-ring w-full rounded-full bg-pl-navy py-2.5 text-[13px] font-semibold text-pl-cream">
        Send to the team
      </button>
    </motion.form>
  );
}
