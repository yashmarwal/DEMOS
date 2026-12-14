import { useMemo } from "react";

/** A scatter of seeds as they lie on a sorting tray, drawn per crop. */
export type SeedKind = "cumin" | "fennel" | "coriander" | "fenugreek" | "psyllium" | "turmeric" | "sesame";

function rng(seed: number) {
  let s = seed % 2147483647 || 9;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const SHAPE: Record<SeedKind, { w: number; h: number; fill: string; ridge?: string; round?: boolean; n: number }> = {
  cumin: { w: 3.2, h: 11, fill: "#8B6A45", ridge: "#5E4329", n: 110 },
  fennel: { w: 4.2, h: 11, fill: "#9AA367", ridge: "#6B7444", n: 90 },
  coriander: { w: 7, h: 7, fill: "#C2A26A", ridge: "#8F7444", round: true, n: 80 },
  fenugreek: { w: 4.5, h: 6, fill: "#C99A3E", ridge: "#8D6A26", n: 140 },
  psyllium: { w: 3.4, h: 7, fill: "#B9A38A", ridge: "#8A7660", n: 150 },
  turmeric: { w: 9, h: 34, fill: "#C8862A", ridge: "#8A5A1B", n: 24 },
  sesame: { w: 3.6, h: 6, fill: "#EFE6D2", ridge: "#C9BB9C", n: 170 },
};

export function Seeds({ kind, className, seed = 4, tray = "var(--c-surface)" }: { kind: SeedKind; className?: string; seed?: number; tray?: string }) {
  const s = SHAPE[kind];
  const items = useMemo(() => {
    const r = rng(seed + kind.length * 31);
    return Array.from({ length: s.n }, (_, i) => ({ i, x: r() * 200, y: r() * 200, a: r() * 180, k: 0.8 + r() * 0.4, o: 0.85 + r() * 0.15 }));
  }, [kind, seed, s.n]);
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width="200" height="200" fill={tray} />
      {items.map(({ i, x, y, a, k, o }) => (
        <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${k.toFixed(2)})`} opacity={o}>
          {s.round ? (
            <>
              <circle r={s.w / 2} fill={s.fill} />
              <path d={`M${-s.w / 2} 0 H${s.w / 2} M0 ${-s.w / 2} V${s.w / 2}`} stroke={s.ridge} strokeWidth="0.4" />
            </>
          ) : kind === "turmeric" ? (
            <path d={`M0 ${-s.h / 2} C${s.w / 2} ${-s.h / 3} ${s.w / 1.6} ${s.h / 3} 0 ${s.h / 2} C${-s.w / 2} ${s.h / 3} ${-s.w / 2.2} ${-s.h / 3} 0 ${-s.h / 2} Z`} fill={s.fill} stroke={s.ridge} strokeWidth="0.6" />
          ) : (
            <>
              <ellipse rx={s.w / 2} ry={s.h / 2} fill={s.fill} />
              <line x1="0" y1={-s.h / 2.4} x2="0" y2={s.h / 2.4} stroke={s.ridge} strokeWidth="0.5" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
