import "@fontsource-variable/outfit";
import "@fontsource-variable/jetbrains-mono";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { useBasket } from "@/kit/basket";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx, inr } from "@/lib/format";
import { findMeta } from "../meta";
import { CATS, FAQ, SKUS, ZONES } from "./data";
import type { Stock } from "./data";

const META = findMeta("distribution")!;
const SLUG = "distribution";
const W = "mx-auto max-w-[1200px] px-4 sm:px-6";

export default function DistributionSite({ path }: { path: string[] }) {
  const [page] = path;
  const pages: Record<string, string> = { products: "Products", dealers: "For dealers", list: "Your order list" };
  return (
    <SiteFrame meta={META} page={page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "products" && <Products />}
        {page === "dealers" && <Dealers />}
        {page === "list" && <OrderList />}
        {page && !pages[page] && (
          <div className={cx(W, "py-20")}>
            <h1 className="text-[28px] font-semibold">Page not found</h1>
            <SLink to="products" className="mt-4 inline-block text-primary underline">
              Search products
            </SLink>
          </div>
        )}
      </main>
      <Footer />
      <ListBar />
    </SiteFrame>
  );
}

const STOCK: Record<Stock, [string, string]> = {
  in: ["In stock", "bg-primary"],
  low: ["Low stock", "bg-accent"],
  order: ["On order", "bg-muted"],
};

function StockTag({ s }: { s: Stock }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12.5px] whitespace-nowrap">
      <span className={cx("h-2 w-2 rounded-full", STOCK[s][1])} />
      {STOCK[s][0]}
    </span>
  );
}

function Header() {
  const { name } = useSite();
  const c = useContact();
  const basket = useBasket(SLUG);
  return (
    <header className="sticky top-0 z-40 bg-primary text-on-primary">
      <div className="bg-[#0b3d26] text-[12.5px]">
        <div className={cx(W, "flex h-8 items-center justify-between gap-4")}>
          <span className="truncate">Counter open Mon to Sat, 10 AM to 7:30 PM · Same-day delivery in Old Delhi</span>
          <a href={c.tel} className="hidden font-mono sm:inline">
            {c.phone}
          </a>
        </div>
      </div>
      <div className={cx(W, "flex h-14 items-center gap-6")}>
        <SLink to="" className="flex items-center gap-2 text-[18px] font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-[2px] bg-accent text-[14px] font-bold text-on-accent">M</span>
          {name}
        </SLink>
        <nav className="ml-auto flex items-center gap-1 text-[14.5px]">
          <SLink to="products" className="hidden rounded-[2px] px-3 py-2 hover:bg-white/10 sm:block">
            Products
          </SLink>
          <SLink to="dealers" className="hidden rounded-[2px] px-3 py-2 hover:bg-white/10 sm:block">
            For dealers
          </SLink>
          <SLink to="list" className="rounded-[2px] bg-accent px-3 py-2 font-medium text-on-accent">
            Order list{basket.count > 0 && ` (${basket.count})`}
          </SLink>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="mt-10 border-t border-line bg-surface">
      <div className={cx(W, "grid gap-8 py-10 text-[14px] sm:grid-cols-3")}>
        <div>
          <p className="font-semibold">{name}</p>
          <p className="mt-2 text-muted">Shop 27, Bhagirath Palace, Chandni Chowk, Delhi 110006</p>
          <p className="mt-1 font-mono text-[12px] text-muted">GSTIN 07AAAAA0000A1Z5 (sample)</p>
        </div>
        <div>
          <p className="font-semibold">Order desk</p>
          <a href={c.tel} className="mt-2 block">
            {c.phone}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block">
            WhatsApp orders
          </a>
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
          </a>
        </div>
        <div>
          <p className="font-semibold">Categories</p>
          <ul className="mt-2 space-y-1 text-muted">
            {CATS.map((k) => (
              <li key={k.id}>
                <SLink to="products" search={{ cat: k.id }} className="hover:text-ink">
                  {k.name}
                </SLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={cx(W, "border-t border-line py-4")}>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function ListBar() {
  const basket = useBasket(SLUG);
  const c = useContact();
  if (basket.count === 0)
    return (
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-line bg-bg text-center text-[14px] font-medium md:hidden">
        <a href={c.tel} className="py-4">
          Call counter
        </a>
        <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="bg-wa py-4 text-white">
          WhatsApp order
        </a>
      </div>
    );
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg md:bottom-5 md:left-auto md:right-5 md:border">
      <SLink to="list" className="flex items-center justify-between gap-6 px-5 py-3.5 text-[14.5px]">
        <span>
          <b>{basket.count}</b> {basket.count === 1 ? "item" : "items"} on your list
        </span>
        <span className="rounded-[2px] bg-primary px-4 py-2 font-medium text-on-primary">Get rates</span>
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  const [q, setQ] = useState("");
  const { base } = useSite();
  const navigate = useNavigate();
  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className={cx(W, "py-10 sm:py-14")}>
          <h1 className="max-w-[24ch] text-[32px] leading-tight font-semibold tracking-tight sm:text-[42px]">
            Switchgear, wires, lighting and fans. Billed, in stock, delivered across Delhi.
          </h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: `${base}/products` as "/", search: (q.trim() ? { q: q.trim() } : {}) as never });
            }}
            className="mt-7 flex max-w-[680px] rounded-[2px] border-2 border-primary bg-bg"
          >
            <Search className="ml-4 h-5 w-5 self-center text-muted" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search 1.5 sq mm wire, 32 A MCB, 22 W panel…"
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[16px] outline-none"
            />
            <button className="bg-primary px-5 py-3.5 font-medium text-on-primary">Search</button>
          </form>
          <p className="mt-3 text-[13.5px] text-muted">
            {SKUS.length} lines listed here. The counter stocks over 3,000; call if you don't find it.
          </p>
        </div>
      </section>

      <section className={cx(W, "py-10")}>
        <h2 className="text-[20px] font-semibold">Browse by category</h2>
        <div className="mt-4 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3">
          {CATS.map((k) => {
            const n = SKUS.filter((x) => x.cat === k.id).length;
            return (
              <SLink key={k.id} to="products" search={{ cat: k.id }} className="group bg-bg p-5 hover:bg-surface">
                <p className="text-[16px] font-medium group-hover:text-primary">{k.name}</p>
                <p className="mt-1 font-mono text-[12px] text-muted">{n} lines</p>
              </SLink>
            );
          })}
        </div>
      </section>

      <section className={cx(W, "grid gap-10 pb-12 lg:grid-cols-2")}>
        <div>
          <h2 className="text-[20px] font-semibold">Delivery from our godown</h2>
          <table className="mt-4 w-full text-[14px]">
            <tbody>
              {ZONES.map(([z, t, how]) => (
                <tr key={z} className="border-b border-line">
                  <td className="py-3 pr-3">{z}</td>
                  <td className="py-3 pr-3 font-medium whitespace-nowrap">{t}</td>
                  <td className="hidden py-3 text-muted sm:table-cell">{how}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-l-4 border-accent bg-surface p-6">
          <h2 className="text-[20px] font-semibold">Electrical shop or contractor?</h2>
          <p className="mt-2 text-[15px] text-muted">
            Register as a dealer for the trade price list, credit after three months and priority delivery on Monday and Thursday routes.
          </p>
          <SLink to="dealers" className="mt-5 inline-block rounded-[2px] bg-primary px-5 py-3 font-medium text-on-primary">
            Dealer terms
          </SLink>
        </div>
      </section>

      <section className={cx(W, "pb-14")}>
        <h2 className="text-[20px] font-semibold">Before you order</h2>
        <div className="mt-4 grid gap-px border border-line bg-line md:grid-cols-2">
          {FAQ.map((f) => (
            <div key={f.q} className="bg-bg p-5">
              <h3 className="font-medium">{f.q}</h3>
              <p className="mt-1.5 text-[14.5px] text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* ------------------------------ products ------------------------------ */

function Products() {
  const urlQ = useQueryParam("q");
  const urlCat = useQueryParam("cat");
  const [q, setQ] = useState(urlQ);
  const [cat, setCat] = useState(urlCat);
  const [stockOnly, setStockOnly] = useState(false);
  useEffect(() => setQ(urlQ), [urlQ]);
  useEffect(() => setCat(CATS.some((c) => c.id === urlCat) ? urlCat : ""), [urlCat]);
  const dq = useDeferredValue(q);
  const basket = useBasket(SLUG);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  const list = useMemo(() => {
    const words = dq.toLowerCase().replace(/sq\s*mm/g, "").split(/\s+/).filter(Boolean);
    return SKUS.filter((k) => {
      if (cat && k.cat !== cat) return false;
      if (stockOnly && k.stock === "order") return false;
      const hay = `${k.code} ${k.name} ${k.spec}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [dq, cat, stockOnly]);

  return (
    <div className={cx(W, "py-8")}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-[28px] font-semibold tracking-tight">Products</h1>
        <p className="text-[13.5px] text-muted">
          MRP shown. Dealer rates on request. Press <kbd className="rounded-[2px] border border-line px-1.5 font-mono text-[12px]">/</kbd> to search.
        </p>
      </div>
      <div className="sticky top-[88px] z-30 -mx-4 mt-4 border-y border-line bg-bg px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <label className="flex min-w-[240px] flex-1 items-center rounded-[2px] border border-ink/30 focus-within:border-primary">
            <Search className="ml-3 h-4 w-4 text-muted" aria-hidden />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Code, size or name" aria-label="Search" className="min-w-0 flex-1 bg-transparent px-2 py-2.5 outline-none" />
          </label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category" className="rounded-[2px] border border-ink/30 bg-bg px-3 py-2.5">
            <option value="">All categories</option>
            {CATS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={stockOnly} onChange={(e) => setStockOnly(e.target.checked)} className="h-4 w-4 accent-[var(--c-primary)]" />
            Ready stock only
          </label>
        </div>
      </div>
      <p className="mt-4 text-[13px] text-muted" aria-live="polite">
        {list.length} {list.length === 1 ? "line" : "lines"}
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[760px] text-[14px]">
          <thead>
            <tr className="border-b-2 border-ink text-left text-[12px] uppercase tracking-wide text-muted">
              <th className="py-2 pr-3 font-medium">Code</th>
              <th className="py-2 pr-3 font-medium">Item</th>
              <th className="py-2 pr-3 font-medium">Pack</th>
              <th className="py-2 pr-3 text-right font-medium">MRP</th>
              <th className="py-2 pr-3 font-medium">Stock</th>
              <th className="py-2 font-medium" />
            </tr>
          </thead>
          <tbody>
            {list.map((k) => (
              <tr key={k.code} className="border-b border-line hover:bg-surface">
                <td className="py-3 pr-3 font-mono text-[12.5px]">{k.code}</td>
                <td className="py-3 pr-3">
                  <p className="font-medium">{k.name}</p>
                  <p className="text-[13px] text-muted">{k.spec}</p>
                </td>
                <td className="py-3 pr-3 text-muted">{k.pack}</td>
                <td className="tnum py-3 pr-3 text-right">{inr(k.mrp)}</td>
                <td className="py-3 pr-3">
                  <StockTag s={k.stock} />
                </td>
                <td className="py-3 text-right">
                  <button
                    onClick={() => basket.toggle(k.code)}
                    className={cx("min-h-[36px] rounded-[2px] px-3 text-[13px] font-medium", basket.has(k.code) ? "bg-primary text-on-primary" : "border border-primary text-primary")}
                  >
                    {basket.has(k.code) ? "Added ✓" : "Add"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && (
          <div className="border border-dashed border-line p-10 text-center">
            <p className="font-medium">Nothing matches "{q}".</p>
            <p className="mt-1 text-[14px] text-muted">The counter carries much more than this list. Send the item on WhatsApp and we'll check.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ order list ------------------------------ */

function OrderList() {
  const basket = useBasket(SLUG);
  const [qty, setQty] = useState<Record<string, string>>({});
  const lines = basket.items.map((code) => SKUS.find((k) => k.code === code)).filter((x): x is NonNullable<typeof x> => !!x);
  const form = useEnquiry("Rate request", {
    items: lines.map((l) => `${l.code} × ${qty[l.code] || "1"} (${l.pack.toLowerCase()})`),
    extra: (v) => [v.buyer && `Buyer: ${v.buyer}`, v.area && `Delivery area: ${v.area}`].filter(Boolean).join("\n"),
  });
  const inp = "w-full rounded-[2px] border border-ink/30 bg-bg px-3 py-2.5 outline-none focus:border-primary aria-[invalid]:border-red-700";
  if (form.sent)
    return (
      <div className={cx(W, "py-16")}>
        <div className="max-w-[560px] border-l-4 border-primary bg-surface p-6">
          <h1 className="text-[24px] font-semibold">Rate request sent.</h1>
          <p className="mt-2 text-muted">The order desk replies with rates and stock within two working hours.</p>
          <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-[2px] bg-wa px-5 py-3 font-medium text-white">
            Also send on WhatsApp
          </a>
          <button
            onClick={() => {
              basket.clear();
              form.reset();
            }}
            className="ml-3 text-[14px] underline"
          >
            Start a new list
          </button>
        </div>
      </div>
    );
  return (
    <div className={cx(W, "grid gap-10 py-8 lg:grid-cols-12")}>
      <div className="lg:col-span-7">
        <h1 className="text-[28px] font-semibold tracking-tight">Your order list</h1>
        {lines.length === 0 ? (
          <div className="mt-6 border border-dashed border-line p-10 text-center">
            <p>Your list is empty.</p>
            <SLink to="products" className="mt-3 inline-block text-primary underline">
              Add items from products
            </SLink>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {lines.map((l) => (
              <li key={l.code} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{l.name}</p>
                  <p className="font-mono text-[12px] text-muted">
                    {l.code} · {l.pack}
                  </p>
                </div>
                <label className="text-[12px] text-muted">
                  Packs
                  <input
                    value={qty[l.code] ?? "1"}
                    onChange={(e) => setQty((s) => ({ ...s, [l.code]: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                    inputMode="numeric"
                    aria-label={`Packs of ${l.name}`}
                    className="ml-2 w-16 rounded-[2px] border border-ink/30 px-2 py-1.5 text-center text-[14px] text-ink"
                  />
                </label>
                <button onClick={() => basket.toggle(l.code)} className="text-[13px] text-muted underline">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={form.onSubmit} noValidate className="space-y-4 lg:col-span-5">
        <h2 className="text-[18px] font-semibold">Get rates for this list</h2>
        <Field label="Name" error={form.errors.name}>
          <input {...form.field("name")} autoComplete="name" className={inp} />
        </Field>
        <Field label="Mobile" error={form.errors.phone}>
          <input {...form.field("phone")} inputMode="tel" autoComplete="tel" className={inp} />
        </Field>
        <Field label="Shop or company">
          <input {...form.field("company")} autoComplete="organization" className={inp} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="You are">
            <select {...form.field("buyer")} className={inp}>
              <option value="">Choose</option>
              <option>Retailer</option>
              <option>Contractor</option>
              <option>Builder</option>
              <option>End user</option>
            </select>
          </Field>
          <Field label="Delivery area">
            <input {...form.field("area")} placeholder="e.g. Karol Bagh" className={inp} />
          </Field>
        </div>
        <button disabled={lines.length === 0} className="w-full rounded-[2px] bg-primary py-3.5 font-medium text-on-primary disabled:opacity-40">
          Send rate request
        </button>
      </form>
    </div>
  );
}

/* ------------------------------ dealers ------------------------------ */

function Dealers() {
  const form = useEnquiry("Dealer registration", {
    extra: (v) => [v.gstin && `GSTIN: ${v.gstin}`, v.monthly && `Monthly purchase: ${v.monthly}`].filter(Boolean).join("\n"),
  });
  const inp = "w-full rounded-[2px] border border-ink/30 bg-bg px-3 py-2.5 outline-none focus:border-primary aria-[invalid]:border-red-700";
  return (
    <div className={cx(W, "py-10")}>
      <h1 className="text-[32px] font-semibold tracking-tight">Dealer terms</h1>
      <p className="mt-2 max-w-[60ch] text-muted">For electrical shops, panel builders and contractors buying every month.</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <table className="w-full text-[14.5px]">
            <tbody>
              {[
                ["Trade discount", "Slab-wise on MRP, by category and monthly volume"],
                ["First 3 months", "Cash or advance by UPI or NEFT"],
                ["After 3 months", "15 to 30 days credit against PDC, limit set on purchase history"],
                ["Minimum order", "₹5,000 per bill for delivery"],
                ["Returns", "Unopened boxes within 7 days with bill"],
                ["Schemes", "Company schemes passed on in full, credited quarterly"],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-line">
                  <th className="w-[38%] py-3 pr-4 text-left align-top font-medium">{k}</th>
                  <td className="py-3 text-muted">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2 className="mt-10 text-[20px] font-semibold">Delivery routes</h2>
          <ul className="mt-3 grid gap-2 text-[14.5px] sm:grid-cols-2">
            {["Mon and Thu: West Delhi, Gurugram", "Tue and Fri: East Delhi, Noida, Ghaziabad", "Wed and Sat: North Delhi, Sonipat", "Daily: Old Delhi and Central"].map((r) => (
              <li key={r} className="border-l-2 border-accent pl-3">
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          {form.sent ? (
            <div className="border-l-4 border-primary bg-surface p-6">
              <h2 className="text-[20px] font-semibold">Registration received.</h2>
              <p className="mt-2 text-muted">Our sales person will call you, and the price list follows on WhatsApp.</p>
              <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-[2px] bg-wa px-5 py-3 font-medium text-white">
                Open WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={form.onSubmit} noValidate className="space-y-4 border border-line p-6">
              <h2 className="text-[18px] font-semibold">Ask for the dealer price list</h2>
              <Field label="Name" error={form.errors.name}>
                <input {...form.field("name")} className={inp} />
              </Field>
              <Field label="Mobile" error={form.errors.phone}>
                <input {...form.field("phone")} inputMode="tel" className={inp} />
              </Field>
              <Field label="Shop name">
                <input {...form.field("company")} className={inp} />
              </Field>
              <Field label="City / market">
                <input {...form.field("city")} className={inp} />
              </Field>
              <Field label="GSTIN (optional)">
                <input {...form.field("gstin")} className={cx(inp, "font-mono uppercase")} />
              </Field>
              <Field label="Monthly purchase">
                <select {...form.field("monthly")} className={inp}>
                  <option value="">Choose</option>
                  <option>Under ₹1 lakh</option>
                  <option>₹1 to 5 lakh</option>
                  <option>Over ₹5 lakh</option>
                </select>
              </Field>
              <button className="w-full rounded-[2px] bg-primary py-3.5 font-medium text-on-primary">Request price list</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}
