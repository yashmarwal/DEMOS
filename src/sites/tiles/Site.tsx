import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { SiteFrame, SLink, useContact, useQueryParam, useSite } from "@/kit/site";
import { useEnquiry } from "@/kit/enquiry";
import { Photo } from "@/kit/photo";
import PhaselineCredit from "@/components/PhaselineCredit";
import { cx, num } from "@/lib/format";
import { findMeta } from "../meta";
import { Surface } from "./Surface";
import { FAQ, FINISHES, ROOMS, SIZES, TILES, sizeAspect } from "./data";
import type { Room, Tile } from "./data";

const META = findMeta("tiles")!;
const SLUG = "tiles";
const W = "mx-auto max-w-[1320px] px-5 sm:px-8";

export default function TilesSite({ path }: { path: string[] }) {
  const [page, item] = path;
  const pages: Record<string, string> = { collection: "Collection", calculator: "Tile calculator", dealers: "Dealers and projects" };
  return (
    <SiteFrame meta={META} page={item ? item.toUpperCase() : page ? (pages[page] ?? "Not found") : ""}>
      <Header />
      <main className="pb-16 md:pb-0">
        {!page && <Home />}
        {page === "collection" && !item && <Collection />}
        {page === "collection" && item && <TilePage code={item} />}
        {page === "calculator" && <Calculator />}
        {page === "dealers" && <Dealers />}
        {page && !pages[page] && <Missing />}
      </main>
      <Footer />
      <MobileBar />
    </SiteFrame>
  );
}

const TileFace = ({ t, className }: { t: Tile; className?: string }) => (
  <Surface look={t.look} base={t.base} vein={t.vein} seed={t.seed} tile={sizeAspect(t.size)} className={className} />
);

const Tag = ({ children }: { children: ReactNode }) => <span className="inline-block border border-line bg-bg px-2 py-0.5 text-[12px]">{children}</span>;

function Header() {
  const { name } = useSite();
  const [open, setOpen] = useState(false);
  const nav = [
    ["collection", "Collection"],
    ["calculator", "Calculator"],
    ["dealers", "Dealers & projects"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className={cx(W, "flex h-16 items-center justify-between")}>
        <SLink to="" className="font-display text-[22px] font-semibold tracking-tight">
          {name}
        </SLink>
        <nav className="hidden gap-8 text-[14.5px] md:flex">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} className="hover:text-accent" activeProps={{ className: "text-accent" }}>
              {l}
            </SLink>
          ))}
        </nav>
        <button onClick={() => setOpen((o) => !o)} className="text-[14px] md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="border-t border-line md:hidden">
          {nav.map(([to, l]) => (
            <SLink key={to} to={to} onClick={() => setOpen(false)} className="block border-b border-line px-5 py-4 font-display text-[20px]">
              {l}
            </SLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { name } = useSite();
  const c = useContact();
  return (
    <footer className="bg-primary text-on-primary">
      <div className={cx(W, "grid gap-10 py-14 md:grid-cols-4")}>
        <p className="font-display text-[28px] leading-tight font-semibold md:col-span-2">{name}</p>
        <div className="text-[14px] leading-relaxed text-on-primary/75">
          <p>Survey 118, 8-A National Highway</p>
          <p>Lakhdhirpur Road, Morbi 363642</p>
          <p className="mt-2">Mon to Sat, 9 AM to 7 PM</p>
        </div>
        <div className="text-[14px] leading-relaxed">
          <a href={c.tel} className="block">
            {c.phone}
          </a>
          <a href={`mailto:${c.email}`} className="block">
            {c.email}
          </a>
          <a href={c.waHello} target="_blank" rel="noopener noreferrer" className="block">
            WhatsApp
          </a>
        </div>
      </div>
      <div className={cx(W, "border-t border-on-primary/15 py-5 text-[12px] text-on-primary/60")}>
        <PhaselineCredit />
      </div>
    </footer>
  );
}

function MobileBar() {
  const c = useContact();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-bg text-center text-[13.5px] font-medium md:hidden">
      <a href={c.tel} className="py-4">
        Call
      </a>
      <SLink to="calculator" className="border-x border-line py-4">
        Calculate
      </SLink>
      <SLink to="dealers" className="bg-accent py-4 text-on-accent">
        Find a dealer
      </SLink>
    </div>
  );
}

/* ------------------------------ home ------------------------------ */

function Home() {
  const hero = TILES[0];
  const looks = [
    ["marble", "Marble"],
    ["wood", "Wood"],
    ["terrazzo", "Terrazzo"],
    ["cement", "Concrete"],
    ["stone", "Natural stone"],
    ["encaustic", "Patterned"],
  ] as const;
  return (
    <>
      <section className={cx(W, "grid gap-8 pt-10 pb-16 lg:grid-cols-12 lg:pt-14")}>
        <div className="lg:col-span-5 lg:pt-8">
          <p className="text-[13px] text-accent">Morbi, Gujarat · 4 kilns · 42,000 sq m a day</p>
          <h1 className="mt-4 font-display text-[44px] leading-[1.02] font-semibold tracking-tight sm:text-[60px]">Large slabs, wood planks and stone looks for dealers and projects.</h1>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-muted">
            Glazed vitrified tiles from 600 × 600 to 800 × 1600 mm, in up to six faces per design so a floor never repeats.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SLink to="collection" className="bg-primary px-6 py-3.5 text-[15px] font-medium text-on-primary">
              See the collection
            </SLink>
            <SLink to="calculator" className="border border-ink px-6 py-3.5 text-[15px] font-medium">
              How many boxes do I need?
            </SLink>
          </div>
        </div>
        <div className="grid grid-cols-5 grid-rows-[auto_auto] gap-3 lg:col-span-7">
          <div className="relative col-span-3 row-span-2">
            <TileFace t={hero} className="h-full min-h-[380px] w-full" />
            <div className="absolute bottom-0 left-0 bg-bg px-4 py-3">
              <p className="text-[12px] text-muted">{hero.code}</p>
              <p className="font-display text-[18px] font-semibold">{hero.name}</p>
              <p className="text-[12.5px]">
                {hero.size} mm · {hero.finish}
              </p>
            </div>
          </div>
          {[TILES[4], TILES[6]].map((t) => (
            <SLink key={t.code} to={`collection/${t.code.toLowerCase()}`} className="col-span-2 block">
              <TileFace t={t} className="aspect-square w-full" />
              <p className="mt-1.5 text-[13px]">
                <b className="font-semibold">{t.name}</b> · {t.size}
              </p>
            </SLink>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className={cx(W, "py-14")}>
          <h2 className="font-display text-[30px] font-semibold tracking-tight">Shop by look</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {looks.map(([look, label]) => {
              const t = TILES.find((x) => x.look === look)!;
              return (
                <SLink key={look} to="collection" search={{ look }} className="group block">
                  <TileFace t={t} className="aspect-[3/4] w-full transition-transform duration-300 group-hover:-translate-y-1" />
                  <p className="mt-2 font-display text-[17px] font-semibold">{label}</p>
                  <p className="text-[12.5px] text-muted">{TILES.filter((x) => x.look === look).length} designs</p>
                </SLink>
              );
            })}
          </div>
        </div>
      </section>

      <section className={cx(W, "grid gap-12 py-16 lg:grid-cols-2")}>
        <div>
          <h2 className="font-display text-[30px] font-semibold tracking-tight">Specification at a glance</h2>
          <table className="mt-6 w-full text-[14.5px]">
            <thead>
              <tr className="border-b border-ink text-left text-[12px] text-muted">
                <th className="py-2 font-medium">Size (mm)</th>
                <th className="py-2 font-medium">Thickness</th>
                <th className="py-2 font-medium">Pcs / box</th>
                <th className="py-2 font-medium">Sq m / box</th>
              </tr>
            </thead>
            <tbody className="tnum">
              {SIZES.map((s) => {
                const t = TILES.find((x) => x.size === s)!;
                return (
                  <tr key={s} className="border-b border-line">
                    <td className="py-3 font-medium">{s.replace("x", " × ")}</td>
                    <td className="py-3">{t.thickness}</td>
                    <td className="py-3">{t.perBox}</td>
                    <td className="py-3">{t.sqmPerBox}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-[13px] text-muted">Tested to IS 15622 for water absorption, breaking strength and abrasion.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["kiln", "Kiln line 3"],
            ["sorting", "Shade sorting before packing"],
          ].map(([n, c]) => (
            <div key={n} className="aspect-[3/4]">
              <Photo slug={SLUG} name={n} alt={c} caption={c} plate="grid" />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-accent text-on-accent">
        <div className={cx(W, "grid gap-8 py-14 lg:grid-cols-3")}>
          {[
            ["Dealers", "Display boards, sample boxes and stock replenished weekly by truck from Morbi.", "dealers"],
            ["Architects", "Sample kits couriered in two days, with technical sheets for every design.", "dealers"],
            ["Projects and export", "From 5,000 sq m: hotels, hospitals, builders and importers.", "dealers"],
          ].map(([t, b, to]) => (
            <SLink key={t} to={to} className="block border-t border-on-accent/40 pt-4">
              <h3 className="font-display text-[22px] font-semibold">{t}</h3>
              <p className="mt-2 text-[14.5px] opacity-85">{b}</p>
            </SLink>
          ))}
        </div>
      </section>
    </>
  );
}

/* ------------------------------ collection ------------------------------ */

function Collection() {
  const urlLook = useQueryParam("look");
  const urlRoom = useQueryParam("room");
  const [look, setLook] = useState("");
  const [room, setRoom] = useState("");
  const [size, setSize] = useState("");
  const [finish, setFinish] = useState("");
  useEffect(() => setLook(urlLook), [urlLook]);
  useEffect(() => setRoom(urlRoom), [urlRoom]);
  const list = useMemo(
    () => TILES.filter((t) => (!look || t.look === look) && (!room || t.rooms.includes(room as Room)) && (!size || t.size === size) && (!finish || t.finish === finish)),
    [look, room, size, finish],
  );
  const sel = "border border-line bg-bg px-3 py-2.5 text-[14px]";
  return (
    <div className={cx(W, "py-10")}>
      <h1 className="font-display text-[40px] font-semibold tracking-tight">Collection</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {["", ...ROOMS].map((r) => (
          <button key={r} onClick={() => setRoom(r)} aria-pressed={room === r} className={cx("border px-4 py-2 text-[14px]", room === r ? "border-ink bg-ink text-bg" : "border-line hover:border-ink")}>
            {r || "All rooms"}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <select value={size} onChange={(e) => setSize(e.target.value)} className={sel} aria-label="Size">
          <option value="">All sizes</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>
              {s.replace("x", " × ")} mm
            </option>
          ))}
        </select>
        <select value={finish} onChange={(e) => setFinish(e.target.value)} className={sel} aria-label="Finish">
          <option value="">All finishes</option>
          {FINISHES.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        {look && (
          <button onClick={() => setLook("")} className="border border-ink px-3 py-2 text-[14px]">
            Look: {look} ✕
          </button>
        )}
        <span className="ml-auto self-center text-[13px] text-muted">{list.length} designs</span>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => (
          <SLink key={t.code} to={`collection/${t.code.toLowerCase()}`} className="group block">
            <TileFace t={t} className="aspect-square w-full" />
            <p className="mt-3 font-display text-[18px] font-semibold group-hover:text-accent">{t.name}</p>
            <p className="text-[13px] text-muted">
              {t.code} · {t.size.replace("x", " × ")} · {t.finish}
            </p>
          </SLink>
        ))}
      </div>
      {list.length === 0 && (
        <p className="py-16 text-center text-muted">
          No design in that combination.{" "}
          <button
            onClick={() => {
              setLook("");
              setRoom("");
              setSize("");
              setFinish("");
            }}
            className="underline"
          >
            Clear filters
          </button>
        </p>
      )}
    </div>
  );
}

function TilePage({ code }: { code: string }) {
  const t = TILES.find((x) => x.code.toLowerCase() === code.toLowerCase());
  if (!t) return <Missing />;
  const similar = TILES.filter((x) => x.look === t.look && x.code !== t.code).slice(0, 4);
  return (
    <div className={cx(W, "py-10")}>
      <SLink to="collection" className="text-[13px] text-muted hover:text-ink">
        ← Collection
      </SLink>
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TileFace t={t} className="aspect-[4/3] w-full" />
          <p className="mt-2 text-[12.5px] text-muted">Laid view, {t.faces} random faces per design. Colours on screen vary from the tile.</p>
        </div>
        <div className="lg:col-span-5">
          <p className="text-[13px] text-accent">{t.code}</p>
          <h1 className="mt-2 font-display text-[44px] leading-tight font-semibold tracking-tight">{t.name}</h1>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {t.rooms.map((r) => (
              <Tag key={r}>{r}</Tag>
            ))}
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line text-[14px]">
            {[
              ["Size", `${t.size.replace("x", " × ")} mm`],
              ["Thickness", t.thickness],
              ["Finish", t.finish],
              ["Body", t.body],
              ["Faces", String(t.faces)],
              ["Pieces per box", String(t.perBox)],
              ["Coverage per box", `${t.sqmPerBox} sq m`],
              ["Box weight", `${t.kgPerBox} kg`],
            ].map(([k, v]) => (
              <div key={k} className="bg-bg p-3">
                <dt className="text-[12px] text-muted">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <SLink to="calculator" search={{ tile: t.code }} className="bg-primary px-5 py-3 font-medium text-on-primary">
              Calculate boxes
            </SLink>
            <SLink to="dealers" search={{ tile: t.code }} className="border border-ink px-5 py-3 font-medium">
              Ask a dealer for price
            </SLink>
          </div>
        </div>
      </div>
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-[26px] font-semibold">Same look, other designs</h2>
          <div className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">
            {similar.map((s) => (
              <SLink key={s.code} to={`collection/${s.code.toLowerCase()}`}>
                <TileFace t={s} className="aspect-square w-full" />
                <p className="mt-2 font-medium">{s.name}</p>
              </SLink>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ------------------------------ calculator ------------------------------ */

function Calculator() {
  const urlTile = useQueryParam("tile");
  const [code, setCode] = useState(TILES[2].code);
  useEffect(() => {
    if (TILES.some((t) => t.code === urlTile)) setCode(urlTile);
  }, [urlTile]);
  const [len, setLen] = useState("4.2");
  const [wid, setWid] = useState("3.6");
  const [unit, setUnit] = useState<"m" | "ft">("m");
  const [waste, setWaste] = useState(5);
  const t = TILES.find((x) => x.code === code)!;
  const l = parseFloat(len) || 0;
  const w = parseFloat(wid) || 0;
  const areaSqm = unit === "m" ? l * w : l * w * 0.092903;
  const need = areaSqm * (1 + waste / 100);
  const boxes = t ? Math.ceil(need / t.sqmPerBox) : 0;
  const inp = "w-full border border-line bg-bg px-3 py-2.5 text-[16px] tnum outline-none focus:border-ink";
  return (
    <div className={cx(W, "grid gap-12 py-12 lg:grid-cols-12")}>
      <div className="lg:col-span-6">
        <h1 className="font-display text-[40px] leading-tight font-semibold tracking-tight">How many boxes do you need?</h1>
        <p className="mt-3 text-muted">Measure the floor or wall, pick the tile, and add extra for cuts.</p>
        <div className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-1 block text-[13px] font-medium">Tile</span>
            <select value={code} onChange={(e) => setCode(e.target.value)} className={inp}>
              {TILES.map((x) => (
                <option key={x.code} value={x.code}>
                  {x.name} · {x.size.replace("x", " × ")} mm
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2" role="group" aria-label="Unit">
            {(["m", "ft"] as const).map((u) => (
              <button key={u} onClick={() => setUnit(u)} aria-pressed={unit === u} className={cx("border px-4 py-2 text-[14px]", unit === u ? "border-ink bg-ink text-bg" : "border-line")}>
                {u === "m" ? "Metres" : "Feet"}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="mb-1 block text-[13px] font-medium">Length ({unit})</span>
              <input value={len} onChange={(e) => setLen(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" className={inp} />
            </label>
            <label>
              <span className="mb-1 block text-[13px] font-medium">Width ({unit})</span>
              <input value={wid} onChange={(e) => setWid(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" className={inp} />
            </label>
          </div>
          <fieldset>
            <legend className="mb-1 text-[13px] font-medium">Extra for cuts</legend>
            <div className="flex gap-2">
              {[
                [5, "5% straight"],
                [10, "10% diagonal"],
                [15, "15% herringbone"],
              ].map(([v, l2]) => (
                <button key={v} onClick={() => setWaste(v as number)} aria-pressed={waste === v} className={cx("border px-3 py-2 text-[13.5px]", waste === v ? "border-accent bg-accent text-on-accent" : "border-line")}>
                  {l2}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
      <div className="lg:col-span-6">
        <div className="border border-ink">
          <TileFace t={t} className="h-[220px] w-full" />
          <div className="grid grid-cols-2 border-t border-ink">
            <div className="border-r border-ink p-5">
              <p className="text-[12px] text-muted">Area</p>
              <p className="tnum font-display text-[30px] font-semibold">{num(+areaSqm.toFixed(2))} sq m</p>
              <p className="tnum text-[13px] text-muted">{num(Math.round(areaSqm * 10.7639))} sq ft</p>
            </div>
            <div className="bg-primary p-5 text-on-primary">
              <p className="text-[12px] opacity-70">You need</p>
              <p className="tnum font-display text-[30px] font-semibold" aria-live="polite">
                {boxes} {boxes === 1 ? "box" : "boxes"}
              </p>
              <p className="tnum text-[13px] opacity-70">
                {boxes * t.perBox} tiles · {num(+(boxes * t.sqmPerBox).toFixed(2))} sq m · {num(boxes * t.kgPerBox)} kg
              </p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[13px] text-muted">Order all boxes from one batch so the shade matches. Skirting is extra.</p>
        <SLink to="dealers" search={{ tile: t.code, boxes: String(boxes) }} className="mt-6 inline-block bg-accent px-6 py-3.5 font-medium text-on-accent">
          Get a price for {boxes} boxes
        </SLink>
      </div>
    </div>
  );
}

/* ------------------------------ dealers ------------------------------ */

function Dealers() {
  const tile = useQueryParam("tile");
  const boxes = useQueryParam("boxes");
  const form = useEnquiry("Dealer and project enquiry", {
    items: tile ? [`${tile}${boxes ? ` × ${boxes} boxes` : ""}`] : undefined,
    extra: (v) => [v.type && `Enquiry type: ${v.type}`, v.area && `Area: ${v.area}`].filter(Boolean).join("\n"),
  });
  const inp = "w-full border border-line bg-bg px-3 py-2.5 outline-none focus:border-ink aria-[invalid]:border-red-700";
  return (
    <div className={cx(W, "grid gap-12 py-12 lg:grid-cols-12")}>
      <div className="lg:col-span-5">
        <h1 className="font-display text-[40px] leading-tight font-semibold tracking-tight">Dealers, architects and projects</h1>
        <p className="mt-4 text-muted">Home owners: send your city and we connect you to the nearest dealer with stock. Trade buyers get the price list and terms.</p>
        <dl className="mt-8 border-t border-ink text-[14.5px]">
          {[
            ["New dealership", "Display of 40 designs, 1 truck opening order"],
            ["Architect kit", "Couriered in 2 days, free"],
            ["Projects", "From 5,000 sq m, site delivery"],
            ["Export", "From 2 containers, Mundra port"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[150px_1fr] border-b border-line py-3">
              <dt className="font-medium">{k}</dt>
              <dd className="text-muted">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 border-t border-line pt-6">
          {FAQ.map((f) => (
            <details key={f.q} className="border-b border-line py-3">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-[14.5px] text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <div className="lg:col-span-7">
        {form.sent ? (
          <div className="border border-ink p-8">
            <h2 className="font-display text-[28px] font-semibold">Thank you. Our sales desk will call you today.</h2>
            <a href={form.sent.waHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block bg-primary px-6 py-3 font-medium text-on-primary">
              Continue on WhatsApp
            </a>
          </div>
        ) : (
          <form onSubmit={form.onSubmit} noValidate className="grid gap-5 border border-line bg-surface p-6 sm:grid-cols-2">
            {tile && (
              <p className="bg-bg p-3 text-[14px] sm:col-span-2">
                Enquiry for <b>{TILES.find((x) => x.code === tile)?.name ?? tile}</b>
                {boxes && ` · ${boxes} boxes`}
              </p>
            )}
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-[13px] font-medium">I am</legend>
              <div className="flex flex-wrap gap-2">
                {["Home owner", "Dealer", "Architect", "Builder / project", "Importer"].map((x) => (
                  <label key={x} className="flex cursor-pointer items-center gap-2 border border-line bg-bg px-3 py-2 text-[14px] has-[:checked]:border-ink">
                    <input type="radio" name="type" value={x} checked={form.values.type === x} onChange={() => form.set("type", x)} className="accent-[var(--c-accent)]" />
                    {x}
                  </label>
                ))}
              </div>
            </fieldset>
            <L label="Name" error={form.errors.name}>
              <input {...form.field("name")} className={inp} />
            </L>
            <L label="Mobile" error={form.errors.phone}>
              <input {...form.field("phone")} inputMode="tel" className={inp} />
            </L>
            <L label="Company / firm">
              <input {...form.field("company")} className={inp} />
            </L>
            <L label="City">
              <input {...form.field("city")} className={inp} />
            </L>
            <L label="Approx. area (sq m or sq ft)">
              <input {...form.field("area")} className={inp} />
            </L>
            <L label="Email" error={form.errors.email}>
              <input {...form.field("email")} type="email" className={inp} />
            </L>
            <div className="sm:col-span-2">
              <L label="Notes">
                <textarea {...form.field("message")} rows={3} className={inp} />
              </L>
            </div>
            <button className="bg-primary py-3.5 font-medium text-on-primary sm:col-span-2">Send enquiry</button>
          </form>
        )}
      </div>
    </div>
  );
}

function L({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[13px] text-red-700">{error}</span>}
    </label>
  );
}

function Missing() {
  return (
    <div className={cx(W, "py-24")}>
      <h1 className="font-display text-[34px] font-semibold">That design isn't in the collection.</h1>
      <SLink to="collection" className="mt-4 inline-block underline">
        Browse all designs
      </SLink>
    </div>
  );
}

