import type { CSSProperties } from "react";
import type { FontKey, SiteTheme } from "@/sites/types";

export const FONTS: Record<FontKey, string> = {
  newsreader: '"Newsreader Variable", Georgia, serif',
  inter: '"Inter Variable", system-ui, sans-serif',
  fraunces: '"Fraunces Variable", Georgia, serif',
  playfair: '"Playfair Display Variable", Georgia, serif',
  manrope: '"Manrope Variable", system-ui, sans-serif',
  space: '"Space Grotesk Variable", system-ui, sans-serif',
  dmsans: '"DM Sans Variable", system-ui, sans-serif',
  dmserif: '"DM Serif Display", Georgia, serif',
  archivo: '"Archivo Variable", system-ui, sans-serif',
  outfit: '"Outfit Variable", system-ui, sans-serif',
};

const RADIUS = {
  none: { card: "0px", btn: "0px" },
  soft: { card: "12px", btn: "10px" },
  round: { card: "22px", btn: "999px" },
};

/** CSS variables that make the shared Tailwind classes take one site's colours, fonts and corners. */
export function themeVars(t: SiteTheme): CSSProperties {
  return {
    "--c-bg": t.bg,
    "--c-surface": t.surface,
    "--c-ink": t.ink,
    "--c-muted": t.muted,
    "--c-line": t.line,
    "--c-primary": t.primary,
    "--c-on-primary": t.onPrimary,
    "--c-accent": t.accent,
    "--c-on-accent": t.onAccent,
    "--f-display": FONTS[t.display],
    "--f-body": FONTS[t.body],
    "--r-card": RADIUS[t.radius].card,
    "--r-btn": RADIUS[t.radius].btn,
    colorScheme: t.mode,
  } as CSSProperties;
}

/** Button classes that follow the site's theme (caps editorial or plain). */
export function btnClass(t: SiteTheme, variant: "primary" | "accent" | "outline" | "ghost" | "light" = "primary", size: "md" | "lg" = "md") {
  const base =
    "focus-ring inline-flex items-center justify-center gap-2.5 rounded-btn font-body transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.98] whitespace-nowrap";
  const text = t.capsButtons ? "uppercase tracking-[0.14em] text-[12px] font-semibold" : "text-[15px] font-semibold";
  const pad = size === "lg" ? "min-h-[54px] px-8" : "min-h-[46px] px-6";
  const v = {
    primary: "bg-primary text-on-primary hover:bg-accent hover:text-on-accent",
    accent: "bg-accent text-on-accent hover:bg-primary hover:text-on-primary",
    outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-bg",
    ghost: "text-ink hover:bg-ink/5",
    light: "border border-white/40 text-white hover:bg-white hover:text-black",
  }[variant];
  return `${base} ${text} ${pad} ${v}`;
}
