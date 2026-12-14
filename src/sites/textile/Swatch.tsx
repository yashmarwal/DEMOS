import { useId } from "react";
import type { ReactNode } from "react";
import type { Pattern } from "./data";

/** Draws a fabric repeat. Used on the sample site and as thumbnails in the Admin Panel demo. */
export function Swatch({ p, className, scale = 1 }: { p: Pattern; className?: string; scale?: number }) {
  const id = useId().replace(/:/g, "");
  const s = 40 * scale;
  let tile: ReactNode = null;
  let bg = p.c[0];
  switch (p.kind) {
    case "solid":
      return (
        <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect width="100" height="100" fill={p.c[0]} />
          {/* faint weave so a solid still reads as cloth */}
          <defs>
            <pattern id={`w${id}`} width="3" height="3" patternUnits="userSpaceOnUse">
              <path d="M0 0h3M0 1.5h3" stroke="#000" strokeOpacity="0.05" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill={`url(#w${id})`} />
        </svg>
      );
    case "stripe": {
      const w = (p.w ?? 4) * scale;
      tile = (
        <>
          <rect width={w} height={s} fill={p.c[1]} />
          {p.c[2] && <rect x={w * 2.2} width={w / 2} height={s} fill={p.c[2]} />}
        </>
      );
      break;
    }
    case "check":
      tile = (
        <>
          <rect width={s} height={s / 4} fill={p.c[1]} opacity="0.75" />
          <rect width={s / 4} height={s} fill={p.c[1]} opacity="0.75" />
          {p.c[2] && <rect y={s * 0.62} width={s} height={s / 14} fill={p.c[2]} />}
          {p.c[2] && <rect x={s * 0.62} width={s / 14} height={s} fill={p.c[2]} />}
        </>
      );
      break;
    case "dot":
      tile = (
        <>
          <circle cx={s / 4} cy={s / 4} r={s / 14} fill={p.c[1]} />
          <circle cx={(s * 3) / 4} cy={(s * 3) / 4} r={s / 14} fill={p.c[1]} />
          <circle cx={(s * 3) / 4} cy={s / 4} r={s / 26} fill={p.c[1]} opacity="0.6" />
        </>
      );
      break;
    case "buta":
      bg = p.c[0];
      tile = (
        <>
          <g transform={`translate(${s * 0.3} ${s * 0.22}) scale(${s / 40})`}>
            <path d="M6 0C11 4 12 10 9 15 7 18 3 18 1.5 15.5 0 13 1.5 10 4 10 6.5 10 7 13 5 14" fill="none" stroke={p.c[1]} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M6 0C11 4 12 10 9 15 7 18 3 18 1.5 15.5 0 13 1.5 10 4 10" fill={p.c[1]} opacity="0.35" />
          </g>
          <circle cx={s * 0.8} cy={s * 0.8} r={s / 22} fill={p.c[2] ?? p.c[1]} />
        </>
      );
      break;
    case "chevron":
      tile = <path d={`M0 ${s * 0.6} L${s / 2} ${s * 0.2} L${s} ${s * 0.6}`} fill="none" stroke={p.c[1]} strokeWidth={s / 7} />;
      break;
    case "ikat":
      tile = (
        <>
          <path d={`M${s / 2} ${s * 0.08} L${s * 0.86} ${s / 2} L${s / 2} ${s * 0.92} L${s * 0.14} ${s / 2}Z`} fill={p.c[1]} opacity="0.9" />
          <path d={`M${s / 2} ${s * 0.3} L${s * 0.68} ${s / 2} L${s / 2} ${s * 0.7} L${s * 0.32} ${s / 2}Z`} fill={p.c[2] ?? p.c[0]} />
          <path d={`M${s * 0.14} ${s / 2}h-${s * 0.06}M${s * 0.86} ${s / 2}h${s * 0.06}`} stroke={p.c[1]} strokeWidth={s / 20} />
        </>
      );
      break;
    case "leaf":
      tile = (
        <g transform={`rotate(-30 ${s / 2} ${s / 2})`}>
          <path d={`M${s * 0.2} ${s * 0.5} Q${s / 2} ${s * 0.18} ${s * 0.8} ${s * 0.5} Q${s / 2} ${s * 0.82} ${s * 0.2} ${s * 0.5}Z`} fill={p.c[2] ?? p.c[1]} />
          <path d={`M${s * 0.2} ${s * 0.5} H${s * 0.8}`} stroke={p.c[1]} strokeWidth={s / 40} />
        </g>
      );
      break;
    case "jaal":
      tile = (
        <>
          <path d={`M0 0 Q${s / 2} ${s / 2} ${s} 0 M0 ${s} Q${s / 2} ${s / 2} ${s} ${s}`} fill="none" stroke={p.c[1]} strokeWidth={s / 26} />
          <circle cx={s / 2} cy={s / 2} r={s / 12} fill={p.c[1]} />
          <circle cx="0" cy="0" r={s / 18} fill={p.c[1]} />
          <circle cx={s} cy={s} r={s / 18} fill={p.c[1]} />
        </>
      );
      break;
  }
  return (
    <svg className={className} viewBox="0 0 160 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={`p${id}`} width={s} height={s} patternUnits="userSpaceOnUse" patternTransform={p.kind === "stripe" ? "rotate(0)" : undefined}>
          <rect width={s} height={s} fill={bg} />
          {tile}
        </pattern>
      </defs>
      <rect width="160" height="160" fill={`url(#p${id})`} />
    </svg>
  );
}
