import { useMemo } from "react";

/**
 * Hand block print, drawn: one carved motif stamped in rows with the small drift in position,
 * angle and ink that a printer's hand leaves. Seeded, so a product always prints the same.
 */
export type Motif = "phool" | "buti" | "leaf" | "dabu" | "stripe" | "trellis";

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function Block({
  motif,
  ground,
  ink,
  ink2,
  seed = 7,
  className,
  density = 5,
}: {
  motif: Motif;
  ground: string;
  ink: string;
  ink2?: string;
  seed?: number;
  className?: string;
  density?: number;
}) {
  const stamps = useMemo(() => {
    const r = rng(seed * 997 + density);
    const out: { x: number; y: number; rot: number; o: number; alt: boolean }[] = [];
    const step = 200 / density;
    for (let row = 0; row <= density; row++) {
      for (let col = 0; col <= density; col++) {
        const off = row % 2 ? step / 2 : 0;
        out.push({
          x: col * step + off + (r() - 0.5) * step * 0.08,
          y: row * step + (r() - 0.5) * step * 0.08,
          rot: (r() - 0.5) * 6,
          o: 0.82 + r() * 0.18,
          alt: (row + col) % 3 === 0,
        });
      }
    }
    return out;
  }, [seed, density]);
  const size = 200 / density;
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="200" height="200" fill={ground} />
      {motif === "stripe" ? (
        <g>
          {Array.from({ length: density * 2 }).map((_, i) => (
            <g key={i}>
              <rect x={i * (100 / density)} y="0" width={100 / density / 3} height="200" fill={ink} opacity={0.9} />
              {ink2 && <rect x={i * (100 / density) + 100 / density / 2} y="0" width="1.4" height="200" fill={ink2} />}
            </g>
          ))}
        </g>
      ) : (
        <g>
          {stamps.map((s, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot}) scale(${size / 40})`} opacity={s.o}>
              {shape(motif, s.alt && ink2 ? ink2 : ink, ink2 ?? ink)}
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

function shape(m: Motif, c: string, c2: string) {
  switch (m) {
    case "phool":
      return (
        <g>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-7" rx="3.6" ry="6.5" fill={c} transform={`rotate(${a})`} />
          ))}
          <circle r="3" fill={c2} />
        </g>
      );
    case "buti":
      return (
        <g>
          <path d="M0 -10 C6 -5 6 3 0 8 C-6 3 -6 -5 0 -10Z" fill={c} />
          <path d="M0 8 L0 13" stroke={c} strokeWidth="1.4" />
          <circle cx="-5" cy="11" r="1.6" fill={c2} />
          <circle cx="5" cy="11" r="1.6" fill={c2} />
        </g>
      );
    case "leaf":
      return (
        <g>
          <path d="M-12 6 Q0 -16 12 6 Q0 -2 -12 6Z" fill={c} />
          <path d="M0 -4 L0 10" stroke={c2} strokeWidth="1" />
        </g>
      );
    case "dabu":
      return (
        <g>
          <circle r="5" fill={c} />
          <circle r="2" fill="none" stroke={c} strokeWidth="0.8" transform="translate(9 9)" />
          <circle r="1.4" fill={c} transform="translate(-9 8)" />
        </g>
      );
    case "trellis":
      return (
        <g fill="none" stroke={c} strokeWidth="1.6">
          <path d="M-20 0 L0 -20 L20 0 L0 20Z" />
          <circle r="3" fill={c2} stroke="none" />
        </g>
      );
    default:
      return null;
  }
}
