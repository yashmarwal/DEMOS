import { Link, useRouterState } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AnchorHTMLAttributes, CSSProperties, ReactNode } from "react";
import { PHASELINE, telLink, waLink } from "@/lib/phaseline";
import { useReveal } from "./reveal";
import type { SiteMeta } from "@/sites/meta";

/* ------------------------------------------------------------------ */
/* Context: which sample site we are in, and the business name to show */
/* ------------------------------------------------------------------ */

type SiteCtx = {
  meta: SiteMeta;
  /** The business name shown on the page. `?name=Kapoor Textiles` swaps it for a client. */
  name: string;
  /** Route base, e.g. /demo/textile */
  base: string;
  clean: boolean;
};
const Ctx = createContext<SiteCtx | null>(null);

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSite outside SiteFrame");
  return v;
}

function readOverrides(slug: string) {
  if (typeof window === "undefined") return { name: "", clean: false };
  const q = new URLSearchParams(window.location.search);
  const key = `pl-demo:${slug}`;
  let saved: { name?: string; clean?: boolean } = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(key) || "{}");
  } catch {
    saved = {};
  }
  const qName = q.get("name");
  const name = (qName !== null ? qName : saved.name || "").trim().slice(0, 60);
  const clean = q.get("clean") === "1" || (q.get("clean") === null && !!saved.clean);
  try {
    sessionStorage.setItem(key, JSON.stringify({ name, clean }));
  } catch {
    /* private mode: fine */
  }
  return { name, clean };
}

function themeStyle(meta: SiteMeta): CSSProperties {
  const t = meta.theme;
  return {
    ["--c-bg" as string]: t.bg,
    ["--c-surface" as string]: t.surface,
    ["--c-ink" as string]: t.ink,
    ["--c-muted" as string]: t.muted,
    ["--c-line" as string]: t.line,
    ["--c-primary" as string]: t.primary,
    ["--c-on-primary" as string]: t.onPrimary,
    ["--c-accent" as string]: t.accent,
    ["--c-on-accent" as string]: t.onAccent,
    ["--f-display" as string]: t.display,
    ["--f-body" as string]: t.body,
    ["--f-mono" as string]: t.mono ?? "ui-monospace, Menlo, Consolas, monospace",
    background: t.bg,
    color: t.ink,
    fontFamily: t.body,
  };
}

/**
 * Root of every sample site: sets its colours and fonts, the sample bar, the business name
 * override and the one-shot reveal. Each site draws everything else itself.
 */
export function SiteFrame({ meta, children, page }: { meta: SiteMeta; children: ReactNode; page: string }) {
  const [{ name, clean }] = useState(() => readOverrides(meta.slug));
  const value = useMemo<SiteCtx>(
    () => ({ meta, name: name || meta.name, base: `/demo/${meta.slug}`, clean }),
    [meta, name, clean],
  );
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useReveal(pathname);
  useEffect(() => {
    document.title = `${page ? page + " · " : ""}${value.name}`;
  }, [page, value.name]);
  useEffect(() => {
    const m = document.querySelector('meta[name="theme-color"]');
    const prev = m?.getAttribute("content");
    m?.setAttribute("content", meta.theme.bg);
    return () => {
      if (prev) m?.setAttribute("content", prev);
    };
  }, [meta.theme.bg]);
  return (
    <Ctx.Provider value={value}>
      <div style={themeStyle(meta)} className="min-h-screen antialiased">
        {!clean && <SampleBar />}
        {children}
      </div>
    </Ctx.Provider>
  );
}

/** Thin strip above every sample, so nobody mistakes it for a live business. Hidden with ?clean=1. */
function SampleBar() {
  const { meta } = useSite();
  return (
    <div className="relative z-[60] bg-[#111316] text-[12px] text-white/75" style={{ fontFamily: "Inter Variable, system-ui, sans-serif" }}>
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-1.5">
        <Link to="/" className="shrink-0 text-white/90 underline-offset-2 hover:underline">
          ← All demos
        </Link>
        <span className="hidden truncate sm:inline">
          Sample website for a {meta.trade.toLowerCase()}, built by Phaseline. Names and figures are placeholders.
        </span>
        <a
          href={waLink(`Hi Phaseline, I saw the ${meta.trade.toLowerCase()} sample website. I'd like a site like this for my business.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto shrink-0 font-semibold text-white hover:underline"
        >
          Get a site like this
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Links inside a site                                                   */
/* ------------------------------------------------------------------ */

type SLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  hash?: string;
  search?: Record<string, string>;
  activeProps?: { className?: string };
  activeOptions?: { exact?: boolean; includeSearch?: boolean };
};

/** Link to a page of the current site: <SLink to="catalogue/p-104"> */
export function SLink({ to, hash, search, children, ...rest }: SLinkProps) {
  const { base } = useSite();
  const href = to ? `${base}/${to.replace(/^\//, "")}` : base;
  return (
    <Link to={href as "/"} hash={hash} search={(search ?? {}) as never} {...(rest as object)}>
      {children}
    </Link>
  );
}

/** A query value of the current URL, e.g. useQueryParam("cat"). Updates on navigation. */
export function useQueryParam(name: string): string {
  return useRouterState({
    select: (s) => {
      const v = (s.location.search as Record<string, unknown>)[name];
      return v == null ? "" : String(v);
    },
  });
}

/** Messages from a sample go to Phaseline, tagged with the sample they came from. */
export function useContact() {
  const { meta, name } = useSite();
  const tag = `[${meta.trade} sample]`;
  return {
    phone: PHASELINE.phoneDisplay,
    tel: telLink(PHASELINE.phoneDisplay),
    email: PHASELINE.email,
    wa: (text: string) => waLink(`${tag} ${text}`),
    waHello: waLink(`${tag} Hi ${name}, I found you online and would like to know more.`),
  };
}
