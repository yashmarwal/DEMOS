import "@fontsource-variable/newsreader";
import "@fontsource-variable/public-sans";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { Photo } from "@/kit/photo";
import { useBasket } from "@/kit/basket";
import { useEnquiry } from "@/kit/enquiry";
import { WhatsAppGlyph } from "@/components/Icon";
import PhaselineCredit from "@/components/PhaselineCredit";
import { findMeta } from "../meta";
import { CATEGORIES, COLOURS, FABRICS, FAQ } from "./data";
import type { Design } from "./data";
import { useTextile } from "./store";
import { Swatch } from "./Swatch";
import { cx, inr } from "@/lib/format";

const META = findMeta("textile")!;
const SLUG = "textile";

export default function TextileSite({ path }: { path: string[] }) {
  const [page, item] = path;
  const title =
    page === "catalogue" ? (item ? item.toUpperCase() : "Catalogue") : page === "about" ? "About" : page === "enquiry" ? "Enquiry" : "";
  return (
    <SiteFrame meta={META} page={title}>
      <Header />
      <main>
        {!page && <Home />}
        {page === "catalogue" && !item && <Catalogue />}
        {page === "catalogue" && item && <DesignPage code={item} />}
        {page === "about" && <About />}
        {page === "enquiry" && <Enquiry />}
        {page && !["catalogue", "about", "enquiry"].includes(page) && <Missing />}
      </main>
      <Footer />
      <BasketBar />
    </SiteFrame>
  );
}

/* ------------------------------ chrome ------------------------------ */

function Header() {
  const { name } = useSite();
  const { content } = useTextile();
  const c = useContact();
  const [open, setOpen] = useState(false);
  const nav = [
    ["catalogue", "Catalogue"],
    ["", "How to order", "order"],
    ["about", "About"],
    ["enquiry", "Enquiry"],
  ] as const;
  return (
    <>
      <div className="border-b border-line bg-surface">
        <p className="mx-auto max-w-[1240px] px-5 py-2 text-[12.5px] text-muted">{content.announcement}</p>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-5 py-4">
          <SLink to="" className="flex items-baseline gap-2">
            <span className="font-display text-[24px] font-medium leading-none tracking-tight">{name}</span>
            <span className="hidden text-[11px] uppercase tracking-[0.18em] text-muted md:inline">Surat · since 1994</span>
          </SLink>
          <nav className="ml-auto hidden items-center gap-7 text-[14px] md:flex">
            {nav.map(([to, label, hash]) => (
              <SLink key={label} to={to} hash={hash} className="text-ink/80 hover:text-ink" activeProps={{ className: "text-ink underline decoration-accent underline-offset-[6px]" }} activeOptions={{ exact: true }}>
                {label}
              </SLink>
            ))}
          </nav>
          <a href={c.tel} className="hidden text-[14px] tnum lg:block">
            {c.phone}
          </a>
          <SLink to="enquiry" className="hidden bg-primary px-4 py-2.5 text-[13.5px] font-medium text-on-primary md:block">
            Ask for rates
          </SLink>
          <button className="ml-auto border border-line px-3 py-2 text-[13px] md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
        {open && (
          <nav className="fade-up border-t border-line px-5 pb-4 md:hidden">
            {nav.map(([to, label, hash]) => (
              <SLink key={label} to={to} hash={hash} onClick={() => setOpen(false)} className="block border-b border-line py-3 text-[16px]">
                {label}
              </SLink>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="bg-primary pb-24 text-on-primary md:pb-0">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-[28px] leading-tight">{name}</p>
          <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-on-primary/70">
            Wholesale fabrics and dress materials from Ring Road, Surat. GSTIN 24AAKFK0000A1Z2 (sample).
          </p>
        </div>
        <FooterCol title="Catalogue">
          {CATEGORIES.map((cat) => (
            <SLink key={cat.id} to={`catalogue`} search={{ cat: cat.id }} className="block hover:underline">
              {cat.name}
            </SLink>
          ))}
        </FooterCol>
        <FooterCol title="Warehouse">
          <p>Shop 214, Kesar Textile Market</p>
          <p>Ring Road, Surat 395002</p>
          <p className="text-on-primary/60">Mon to Sat, 10 AM to 7:30 PM</p>
        </FooterCol>
        <FooterCol title="Talk to us">
          <a href={c.tel} className="block tnum hover:underline">
            {c.phone}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block hover:underline">
            WhatsApp
          </a>
          <a href={`mailto:${c.email}`} className="block hover:underline">
            {c.email}
          </a>
        </FooterCol>
      </div>
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 border-t border-on-primary/15 px-5 py-5 text-[12.5px] text-on-primary/60">
        <p>© 2026 {name}. Rates exclude GST.</p>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5 text-[14px]">
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-on-primary/50">{title}</p>
      {children}
    </div>
  );
}

/** Bottom bar: on phones it is Call / WhatsApp / Enquiry; when designs are picked it shows the list. */
function BasketBar() {
  const basket = useBasket(SLUG);
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg md:inset-x-auto md:right-5 md:bottom-5 md:border md:shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
      {basket.count > 0 ? (
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="text-[14px]">
            <b className="tnum">{basket.count}</b> {basket.count === 1 ? "design" : "designs"} picked
          </span>
          <button onClick={basket.clear} className="text-[13px] text-muted underline underline-offset-2">
            Clear
          </button>
          <SLink to="enquiry" className="ml-auto bg-accent px-4 py-2.5 text-[13.5px] font-medium text-on-accent md:ml-4">
            Send enquiry
          </SLink>
        </div>
      ) : (
        <div className="grid grid-cols-3 text-center text-[13.5px] md:hidden">
          <a href={c.tel} className="py-3.5">
            Call
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="border-x border-line py-3.5">
            WhatsApp
          </a>
          <SLink to="enquiry" className="bg-primary py-3.5 text-on-primary">
            Enquiry
          </SLink>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  const { designs, content } = useTextile();
  const live = designs.filter((x) => x.live);
  const fresh = [...live].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 9);
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] gap-10 px-5 pt-12 pb-16 md:grid-cols-[1.05fr_1fr] md:pt-20">
        <div className="flex flex-col">
          <p className="text-[12px] uppercase tracking-[0.18em] text-accent">Wholesale only · GST invoice on every order</p>
          <h1 className="balance mt-5 font-display text-[40px] leading-[1.06] font-normal tracking-[-0.01em] sm:text-[54px]">{content.heroTitle}</h1>
          <p className="pretty mt-6 max-w-[52ch] text-[16.5px] leading-relaxed text-muted">{content.heroText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SLink to="catalogue" className="bg-primary px-6 py-3.5 text-[14.5px] font-medium text-on-primary">
              Open the catalogue
            </SLink>
            <SLink to="enquiry" className="border border-ink px-6 py-3.5 text-[14.5px] font-medium">
              Ask for a swatch card
            </SLink>
          </div>
          <dl className="mt-auto grid grid-cols-2 gap-x-8 border-t border-line pt-6 text-[13.5px] sm:grid-cols-4 md:mt-14">
            {[
              ["Minimum", "1 than per design"],
              ["Dispatch", "Within 48 hours"],
              ["Live designs", `${live.length} on this site`],
              ["Payment", "Advance or 30 days*"],
            ].map(([k, v]) => (
              <div key={k} className="py-2">
                <dt className="text-muted">{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <SwatchBook designs={fresh} />
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1240px] px-5 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[32px] leading-tight">Shop by base</h2>
            <SLink to="catalogue" className="text-[14px] underline underline-offset-4">
              All {live.length} designs
            </SLink>
          </div>
          <div className="mt-8 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const inCat = live.filter((x) => x.category === cat.id);
              return (
                <SLink key={cat.id} to="catalogue" search={{ cat: cat.id }} className="group bg-surface p-6 transition-colors hover:bg-bg" data-reveal>
                  <div className="flex -space-x-3">
                    {inCat.slice(0, 4).map((x) => (
                      <Swatch key={x.id} p={x.pattern} className="h-12 w-12 rounded-full ring-2 ring-surface group-hover:ring-bg" />
                    ))}
                  </div>
                  <p className="mt-5 font-display text-[21px]">{cat.name}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{cat.blurb}</p>
                  <p className="mt-4 text-[13px]">
                    {inCat.length} designs <span className="text-accent">→</span>
                  </p>
                </SLink>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-16">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="font-display text-[32px] leading-tight">Bases we keep in stock</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Rates are per metre for one-than lots, before 5% GST. Ask on WhatsApp for 10 than and above.
            </p>
          </div>
          <div className="overflow-x-auto" data-reveal>
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-ink text-[12px] uppercase tracking-[0.12em] text-muted">
                  <th className="py-3 pr-4 font-medium">Base</th>
                  <th className="py-3 pr-4 font-medium">Width</th>
                  <th className="py-3 pr-4 font-medium">Weight</th>
                  <th className="py-3 pr-4 font-medium">Rate from</th>
                  <th className="py-3 font-medium">Mostly used for</th>
                </tr>
              </thead>
              <tbody className="tnum">
                {[
                  ["Georgette", '44"', "60 to 92 GSM", 54, "Sarees, dupattas, kurtis"],
                  ["Rayon", '58"', "105 to 120 GSM", 72, "Kurtis, co-ord sets, nightwear"],
                  ["Crepe", '44"', "78 GSM", 128, "Western tops, dresses"],
                  ["Cotton cambric", '58"', "98 to 125 GSM", 62, "Kurtas, shirts, kidswear"],
                  ["Chanderi", '44"', "70 to 74 GSM", 212, "Festive kurtas, dupattas"],
                  ["Satin", '44"', "88 to 150 GSM", 68, "Linings, blouses, lehengas"],
                ].map(([b, w, g, r, use]) => (
                  <tr key={b as string} className="border-b border-line">
                    <td className="py-3.5 pr-4 font-medium">{b}</td>
                    <td className="py-3.5 pr-4">{w}</td>
                    <td className="py-3.5 pr-4">{g}</td>
                    <td className="py-3.5 pr-4">{inr(r as number)}/m</td>
                    <td className="py-3.5 text-muted">{use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="order" className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="font-display text-[32px] leading-tight">How an order works</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">Most shops order on WhatsApp after their first visit. This is the whole process.</p>
          </div>
          <ol className="border-t border-ink">
            {[
              ["Pick designs by code", "Browse the catalogue, add designs to your list, or send us screenshots. The code (KF-2141) is all we need."],
              ["We confirm stock and rate", "Within working hours we reply with what is in stock, the rate for your quantity and the GST total."],
              ["Pay the advance or use credit", "First two orders are full advance by bank transfer or UPI. Regular buyers get 30 days on an agreed limit."],
              ["Packed and booked by your transport", "Goods are packed in polybag and gunny, booked with your transport, and the LR copy is sent on WhatsApp."],
              ["Fault? Tell us within 7 days", "Weaving or printing faults found before cutting are replaced on the next dispatch."],
            ].map(([t, body], i) => (
              <li key={t} className="grid grid-cols-[48px_1fr] gap-4 border-b border-line py-5" data-reveal>
                <span className="font-display text-[22px] text-accent tnum">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="text-[16px] font-medium">{t}</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto grid max-w-[1240px] items-stretch gap-10 px-5 py-16 md:grid-cols-2">
          <div className="aspect-[4/3] md:aspect-auto">
            <Photo slug={SLUG} name="warehouse" alt="Fabric thans stacked on racks in the warehouse" caption="Warehouse racks, Ring Road" />
          </div>
          <div>
            <h2 className="font-display text-[32px] leading-tight">Who buys from us</h2>
            <dl className="mt-6 divide-y divide-line border-y border-line text-[14.5px]">
              {[
                ["Retail shops", "Running prints and solids, 2 to 5 than a design, reordered monthly."],
                ["Boutiques", "Embroidered and woven bases in small lots, with swatches first."],
                ["Garment units", "Rayon and cambric in bulk, dyed to their shade card."],
                ["Online sellers", "New prints every week, cut to their ready-made sizes by their tailors."],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]">
                  <dt className="font-medium">{k}</dt>
                  <dd className="text-muted">{v}</dd>
                </div>
              ))}
            </dl>
            <SLink to="about" className="mt-6 inline-block text-[14px] underline underline-offset-4">
              About the business
            </SLink>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-16">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <h2 className="font-display text-[32px] leading-tight">Questions buyers ask</h2>
          <div className="border-t border-ink">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-[16px]">
                  {f.q}
                  <span className="text-accent transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pretty pb-5 text-[14.5px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ContactBand />
    </>
  );
}

/** A 3x3 swatch card, like the paper swatch books agents carry. */
function SwatchBook({ designs }: { designs: Design[] }) {
  return (
    <div className="self-start border border-line bg-surface p-3 sm:p-4">
      <div className="flex items-baseline justify-between px-1 pb-3 text-[12px] text-muted">
        <span className="uppercase tracking-[0.14em]">New this week</span>
        <SLink to="catalogue" className="hover:text-ink">
          See all →
        </SLink>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {designs.map((x, i) => (
          <SLink key={x.id} to={`catalogue/${x.code.toLowerCase()}`} className="group block bg-bg" style={{ animationDelay: `${i * 40}ms` }}>
            <Swatch p={x.pattern} className="aspect-square w-full transition-opacity group-hover:opacity-90" />
            <div className="flex items-center justify-between px-2 py-1.5 text-[11.5px]">
              <span className="font-medium tnum">{x.code}</span>
              <span className="text-muted tnum">₹{x.rate}</span>
            </div>
          </SLink>
        ))}
      </div>
    </div>
  );
}

function ContactBand() {
  const c = useContact();
  return (
    <section className="bg-accent text-on-accent">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-12 md:flex-row md:items-center">
        <div>
          <p className="font-display text-[30px] leading-tight">Send us your design codes.</p>
          <p className="mt-2 text-[15px] text-on-accent/80">We reply with stock and rates within working hours, usually inside the hour.</p>
        </div>
        <div className="flex flex-wrap gap-3 md:ml-auto">
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-on-accent px-5 py-3 text-[14.5px] font-medium text-accent">
            <WhatsAppGlyph className="h-4 w-4" /> WhatsApp us
          </a>
          <a href={c.tel} className="border border-on-accent/60 px-5 py-3 text-[14.5px] font-medium tnum">
            Call {c.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------- catalogue ---------------------------- */

type Sort = "new" | "rate-asc" | "rate-desc";

function Catalogue() {
  const { designs } = useTextile();
  const live = designs.filter((x) => x.live);
  const urlCat = useQueryParam("cat");
  const [cat, setCat] = useState("");
  useEffect(() => setCat(CATEGORIES.some((c) => c.id === urlCat) ? urlCat : ""), [urlCat]);
  const [fabric, setFabric] = useState("");
  const [colour, setColour] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("new");
  const [inStock, setInStock] = useState(false);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let l = live.filter(
      (x) =>
        (!cat || x.category === cat) &&
        (!fabric || x.fabric === fabric) &&
        (!colour || x.colours.includes(colour)) &&
        (!inStock || x.stock !== "On order") &&
        (!term || x.code.toLowerCase().includes(term) || x.name.toLowerCase().includes(term)),
    );
    l = [...l].sort((a, b) => (sort === "new" ? b.updated.localeCompare(a.updated) : sort === "rate-asc" ? a.rate - b.rate : b.rate - a.rate));
    return l;
  }, [live, cat, fabric, colour, q, sort, inStock]);
  const fabricsInUse = FABRICS.filter((f) => live.some((x) => x.fabric === f));
  const reset = () => {
    setCat("");
    setFabric("");
    setColour("");
    setQ("");
    setInStock(false);
  };
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <div>
          <p className="text-[12px] uppercase tracking-[0.18em] text-muted">Catalogue</p>
          <h1 className="mt-2 font-display text-[40px] leading-tight">{cat ? CATEGORIES.find((c) => c.id === cat)?.name : "All designs"}</h1>
        </div>
        <label className="w-full sm:w-72">
          <span className="sr-only">Search by code or name</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search code, e.g. KF-2141"
            className="w-full border border-line bg-bg px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
          />
        </label>
      </div>

      <div className="grid gap-8 pt-6 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-6 text-[14px]">
          <FilterGroup label="Base">
            <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              <FilterBtn on={!cat} onClick={() => setCat("")}>
                All
              </FilterBtn>
              {CATEGORIES.map((c) => (
                <FilterBtn key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>
                  {c.name}
                </FilterBtn>
              ))}
            </div>
          </FilterGroup>
          <FilterGroup label="Fabric">
            <select value={fabric} onChange={(e) => setFabric(e.target.value)} className="w-full border border-line bg-bg px-3 py-2">
              <option value="">Any fabric</option>
              {fabricsInUse.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </FilterGroup>
          <FilterGroup label="Colour">
            <div className="flex flex-wrap gap-2">
              {COLOURS.map((col) => (
                <button
                  key={col.name}
                  title={col.name}
                  aria-label={col.name}
                  aria-pressed={colour === col.name}
                  onClick={() => setColour(colour === col.name ? "" : col.name)}
                  className={cx("h-7 w-7 rounded-full border border-line", colour === col.name && "ring-2 ring-ink ring-offset-2 ring-offset-bg")}
                  style={{ background: col.hex }}
                />
              ))}
            </div>
          </FilterGroup>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-[var(--c-accent)]" />
            Ready stock only
          </label>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-muted">
            <span>
              <b className="text-ink tnum">{list.length}</b> {list.length === 1 ? "design" : "designs"}
            </span>
            <label className="flex items-center gap-2">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="border border-line bg-bg px-2 py-1.5 text-ink">
                <option value="new">Newest first</option>
                <option value="rate-asc">Rate, low to high</option>
                <option value="rate-desc">Rate, high to low</option>
              </select>
            </label>
          </div>
          {list.length === 0 ? (
            <div className="border border-dashed border-line px-6 py-16 text-center">
              <p className="font-display text-[22px]">No designs match these filters.</p>
              <button onClick={reset} className="mt-3 text-[14px] underline underline-offset-4">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
              {list.map((x) => (
                <DesignCard key={x.id} x={x} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
      {children}
    </div>
  );
}
function FilterBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={cx("border px-3 py-1.5 text-left lg:border-0 lg:px-0 lg:py-1", on ? "border-ink font-medium text-ink lg:underline lg:decoration-accent lg:underline-offset-4" : "border-line text-muted hover:text-ink")}
    >
      {children}
    </button>
  );
}

function DesignCard({ x }: { x: Design }) {
  const basket = useBasket(SLUG);
  const picked = basket.has(x.code);
  return (
    <article className="group">
      <SLink to={`catalogue/${x.code.toLowerCase()}`} className="relative block">
        <Swatch p={x.pattern} className="aspect-[4/5] w-full" />
        {x.isNew && <span className="absolute top-2 left-2 bg-bg px-2 py-0.5 text-[11px] font-medium">New</span>}
        {x.stock !== "In stock" && <span className="absolute top-2 right-2 bg-ink/85 px-2 py-0.5 text-[11px] text-bg">{x.stock}</span>}
      </SLink>
      <div className="mt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold tnum">{x.code}</p>
          <p className="truncate text-[13.5px] text-muted">{x.name}</p>
          <p className="text-[12.5px] text-muted">
            {x.fabric} · {x.width}
          </p>
        </div>
        <p className="shrink-0 text-[14px] font-medium tnum">₹{x.rate}/m</p>
      </div>
      <button
        onClick={() => basket.toggle(x.code)}
        aria-pressed={picked}
        className={cx("mt-2.5 w-full border py-2 text-[13px] transition-colors", picked ? "border-accent bg-accent text-on-accent" : "border-line hover:border-ink")}
      >
        {picked ? "Added to enquiry ✓" : "Add to enquiry"}
      </button>
    </article>
  );
}

function DesignPage({ code }: { code: string }) {
  const { designs } = useTextile();
  const x = designs.find((d) => d.live && d.code.toLowerCase() === code.toLowerCase());
  const basket = useBasket(SLUG);
  const c = useContact();
  if (!x) return <Missing what="design" />;
  const similar = designs.filter((d) => d.live && d.id !== x.id && (d.fabric === x.fabric || d.category === x.category)).slice(0, 4);
  const cat = CATEGORIES.find((k) => k.id === x.category);
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-8 pb-24">
      <p className="text-[13px] text-muted">
        <SLink to="catalogue" className="hover:text-ink">
          Catalogue
        </SLink>{" "}
        /{" "}
        <SLink to="catalogue" search={{ cat: x.category }} className="hover:text-ink">
          {cat?.name}
        </SLink>{" "}
        / {x.code}
      </p>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="border border-line bg-surface p-3">
          <Swatch p={x.pattern} scale={1.4} className="aspect-square w-full" />
          <p className="px-1 pt-3 text-[12px] text-muted">Colours on screen are close to the fabric but not exact. Ask for a swatch before bulk orders.</p>
        </div>
        <div>
          <p className="text-[13px] font-semibold tracking-wide text-accent tnum">{x.code}</p>
          <h1 className="mt-2 font-display text-[40px] leading-tight">{x.name}</h1>
          <p className="mt-3 text-[22px] tnum">
            {inr(x.rate)} <span className="text-[15px] text-muted">per metre + 5% GST</span>
          </p>
          <table className="mt-6 w-full text-[14.5px]">
            <tbody>
              {[
                ["Base fabric", x.fabric],
                ["Width", x.width],
                ["Weight", `${x.gsm} GSM`],
                ["Colours", x.colours.join(", ")],
                ["Minimum", "1 than, 40 to 45 m"],
                ["Stock", x.stock],
                ["Updated", new Date(x.updated).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-line">
                  <th className="w-40 py-3 text-left font-normal text-muted">{k}</th>
                  <td className="py-3">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => basket.toggle(x.code)} className={cx("px-6 py-3.5 text-[14.5px] font-medium", basket.has(x.code) ? "bg-accent text-on-accent" : "bg-primary text-on-primary")}>
              {basket.has(x.code) ? "In your enquiry ✓" : "Add to enquiry"}
            </button>
            <a href={c.wa(`Is ${x.code} (${x.name}) in stock? I need ___ than.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-ink px-6 py-3.5 text-[14.5px] font-medium">
              <WhatsAppGlyph className="h-4 w-4" /> Ask stock on WhatsApp
            </a>
          </div>
        </div>
      </div>
      {similar.length > 0 && (
        <section className="mt-16 border-t border-line pt-8">
          <h2 className="font-display text-[26px]">Also on {x.fabric.toLowerCase()} or in {cat?.name.toLowerCase()}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
            {similar.map((s) => (
              <DesignCard key={s.id} x={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ------------------------------ about ------------------------------ */

function About() {
  const { name } = useSite();
  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pt-14 pb-10">
        <p className="text-[12px] uppercase tracking-[0.18em] text-muted">About</p>
        <h1 className="balance mt-4 max-w-[22ch] font-display text-[44px] leading-[1.08]">A Ring Road fabric house, run by the same family for three decades.</h1>
      </section>
      <section className="mx-auto grid max-w-[1240px] gap-10 px-5 pb-16 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5 text-[16px] leading-relaxed text-ink/85">
          <p>
            {name} started in 1994 as a two-shutter shop selling georgette to Mumbai traders. Today we keep around two lakh metres of running stock across prints,
            dyeables, embroidered and woven bases, and supply about 600 shops and units in 18 states.
          </p>
          <p>
            We do not run a mill. We buy greige from weavers in Surat and Bhiwandi, get it printed and dyed at four process houses we have worked with for years, and check
            every than on the inspection table before it is stocked. That is why our rates stay steady and our faults stay low.
          </p>
          <p>Most of our buyers never visit. They order by code on WhatsApp, pay by bank transfer, and get goods by their own transport. This website is built for them.</p>
        </div>
        <div className="aspect-[4/5]">
          <Photo slug={SLUG} name="inspection" alt="A than being checked on the inspection table" caption="Inspection table, every than checked" />
        </div>
      </section>
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[1240px] gap-px bg-line px-0 md:grid-cols-4">
          {[
            ["1994", "Started on Ring Road"],
            ["2 lakh m", "Running stock, approx."],
            ["600+", "Shops and units we supply"],
            ["18", "States we dispatch to"],
          ].map(([n, l]) => (
            <div key={l} className="bg-surface px-6 py-8">
              <p className="font-display text-[34px] tnum">{n}</p>
              <p className="mt-1 text-[14px] text-muted">{l}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 py-16">
        <h2 className="font-display text-[30px]">Trade details</h2>
        <table className="mt-6 w-full max-w-[720px] text-[14.5px]">
          <tbody>
            {[
              ["Business type", "Wholesaler and stockist (partnership firm)"],
              ["GSTIN", "24AAKFK0000A1Z2 (sample)"],
              ["Bank", "Details shared on the proforma invoice only"],
              ["Payment", "Bank transfer, UPI, cheque for regular buyers"],
              ["Dispatch", "Surat to anywhere in India by road transport"],
              ["Languages", "Gujarati, Hindi, English, Marwari"],
            ].map(([k, v]) => (
              <tr key={k} className="border-b border-line">
                <th className="w-48 py-3 text-left font-normal text-muted">{k}</th>
                <td className="py-3">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <ContactBand />
    </>
  );
}

/* ----------------------------- enquiry ----------------------------- */

function Enquiry() {
  const basket = useBasket(SLUG);
  const { designs } = useTextile();
  const picked = designs.filter((d) => basket.items.includes(d.code));
  const form = useEnquiry(picked.length ? "Bulk enquiry" : "General enquiry", {
    items: picked.map((p) => p.code),
    extra: (v) => (v.qty ? `Quantity: ${v.qty}` : ""),
  });
  const err = form.errors;
  if (form.sent) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-20 text-center">
        <p className="font-display text-[38px] leading-tight">Thank you. We have your enquiry.</p>
        <p className="mt-4 text-[16px] text-muted">We reply with stock and rates within working hours. To get a faster answer, send the same details on WhatsApp.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary px-6 py-3.5 text-[14.5px] font-medium text-on-primary">
            <WhatsAppGlyph className="h-4 w-4" /> Send on WhatsApp
          </a>
          <SLink
            to="catalogue"
            onClick={() => {
              basket.clear();
              form.reset();
            }}
            className="border border-ink px-6 py-3.5 text-[14.5px] font-medium"
          >
            Back to catalogue
          </SLink>
        </div>
        <p className="mt-10 text-[13px] text-muted">
          In this demo, your enquiry also appears in the{" "}
          <a href="/systems/admin-panel" className="underline underline-offset-2">
            Admin Panel
          </a>
          .
        </p>
      </div>
    );
  }
  const input = "w-full border border-line bg-bg px-3.5 py-3 text-[15px] outline-none focus:border-ink aria-[invalid]:border-accent";
  return (
    <div className="mx-auto grid max-w-[1240px] gap-12 px-5 pt-12 pb-24 md:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="text-[12px] uppercase tracking-[0.18em] text-muted">Enquiry</p>
        <h1 className="mt-3 font-display text-[40px] leading-tight">Ask for stock and rates</h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-muted">Tell us what you need. We reply on WhatsApp or a call within working hours, Monday to Saturday.</p>
        <div className="mt-8 border-t border-ink pt-4">
          <p className="text-[13px] font-medium">Designs in this enquiry</p>
          {picked.length === 0 ? (
            <p className="mt-2 text-[14px] text-muted">
              None yet.{" "}
              <SLink to="catalogue" className="underline underline-offset-2">
                Pick from the catalogue
              </SLink>{" "}
              or just write what you need below.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {picked.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <Swatch p={p.pattern} className="h-11 w-11 shrink-0" />
                  <div className="min-w-0 flex-1 text-[14px]">
                    <p className="font-medium tnum">{p.code}</p>
                    <p className="truncate text-muted">{p.name}</p>
                  </div>
                  <button onClick={() => basket.toggle(p.code)} className="text-[13px] text-muted underline underline-offset-2">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5 border border-line bg-surface p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" error={err.name}>
            <input {...form.field("name")} autoComplete="name" className={input} />
          </Field>
          <Field label="Mobile (WhatsApp)" error={err.phone}>
            <input {...form.field("phone")} inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" className={input} />
          </Field>
          <Field label="Shop or company" optional>
            <input {...form.field("company")} autoComplete="organization" className={input} />
          </Field>
          <Field label="City" optional>
            <input {...form.field("city")} autoComplete="address-level2" className={input} />
          </Field>
        </div>
        <Field label="Quantity" optional>
          <select {...form.field("qty")} className={input}>
            <option value="">Choose</option>
            <option>1 to 4 than per design</option>
            <option>5 to 9 than per design</option>
            <option>10 than and above</option>
            <option>Swatch card first</option>
          </select>
        </Field>
        <Field label="Anything else" optional>
          <textarea {...form.field("message")} rows={4} placeholder="Colours, delivery city, transport name…" className={input} />
        </Field>
        <button className="w-full bg-primary py-4 text-[15px] font-medium text-on-primary">Send enquiry</button>
        <p className="text-[12.5px] text-muted">We use your number only to reply to this enquiry.</p>
      </form>
    </div>
  );
}

function Field({ label, error, optional, children }: { label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-[13px] text-accent">{error}</span>}
    </label>
  );
}

function Missing({ what = "page" }: { what?: string }) {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-24 text-center">
      <p className="font-display text-[36px]">This {what} is not in the catalogue.</p>
      <SLink to="catalogue" className="mt-4 inline-block underline underline-offset-4">
        Back to the catalogue
      </SLink>
    </div>
  );
}
