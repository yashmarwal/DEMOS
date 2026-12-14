import type { CSSProperties } from "react";
import { cx } from "@/lib/format";

/**
 * Real photos for a sample live in src/assets/demos/<slug>/<name>.(webp|jpg|jpeg|png).
 * Drop a file there with the name a <Photo> asks for and it appears, resized and hashed by
 * the build. Until then the slot shows a quiet captioned plate, the way a printed catalogue
 * marks a picture still to come.
 */
const FILES = import.meta.glob("../assets/demos/**/*.{webp,jpg,jpeg,png,avif}", {
  eager: true,
  import: "default",
  query: "?url",
}) as Record<string, string>;

const INDEX: Record<string, string> = {};
for (const [path, url] of Object.entries(FILES)) {
  const m = path.match(/demos\/([^/]+)\/([^/.]+)\.\w+$/);
  if (m) INDEX[`${m[1]}/${m[2]}`] = url;
}

export function photoUrl(slug: string, name: string): string | undefined {
  return INDEX[`${slug}/${name}`];
}

type Props = {
  slug: string;
  name: string;
  alt: string;
  /** Caption printed on the placeholder plate, e.g. "Dyeing unit, Pandesara". */
  caption: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
  /** Plate look when no file exists. */
  plate?: "hatch" | "dots" | "plain" | "grid";
  dark?: boolean;
};

export function Photo({ slug, name, alt, caption, className, style, priority, plate = "hatch", dark }: Props) {
  const url = photoUrl(slug, name);
  if (url) {
    return (
      <img
        src={url}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={cx("block h-full w-full object-cover", className)}
        style={style}
      />
    );
  }
  const ink = dark ? "rgba(255,255,255,0.12)" : "var(--c-line)";
  const bg =
    plate === "hatch"
      ? `repeating-linear-gradient(135deg, ${ink} 0 1px, transparent 1px 9px)`
      : plate === "dots"
        ? `radial-gradient(${ink} 1px, transparent 1.2px) 0 0 / 12px 12px`
        : plate === "grid"
          ? `linear-gradient(${ink} 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, ${ink} 1px, transparent 1px) 0 0 / 24px 24px`
          : "none";
  return (
    <div
      role="img"
      aria-label={alt}
      className={cx("relative h-full w-full overflow-hidden", className)}
      style={{ background: bg, backgroundColor: dark ? "rgba(255,255,255,0.04)" : "var(--c-surface)", ...style }}
    >
      <span
        className="absolute bottom-3 left-3 max-w-[85%] text-[10.5px] font-medium uppercase tracking-[0.14em]"
        style={{ color: dark ? "rgba(255,255,255,0.55)" : "var(--c-muted)" }}
      >
        Photo · {caption}
      </span>
    </div>
  );
}
