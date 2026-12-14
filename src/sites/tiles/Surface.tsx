import { useMemo } from "react";
import type { ReactElement } from "react";

/**
 * Tile faces, drawn: marble veining, wood grain, terrazzo chips, cement cloud, and an
 * encaustic pattern, laid with grout joints at the tile's real proportion.
 */
export type Look = "marble" | "wood" | "terrazzo" | "cement" | "encaustic" | "stone";

function rng(seed: number) {
  let s = seed % 2147483647 || 3;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function Surface({
  look,
  base,
  vein,
  seed = 5,
  tile = [2, 1],
  className,
  grout = "rgba(0,0,0,0.18)",
}: {
  look: Look;
  base: string;
  vein: string;
  seed?: number;
  /** Tile aspect in units: [w, h], e.g. 120x60 cm = [2, 1]. */
  tile?: [number, number];
  className?: string;
  grout?: string;
}) {
  const W = 240;
  const H = 240;
  const tw = look === "wood" ? 240 : (tile[0] / Math.max(tile[0], tile[1])) * 120;
  const th = look === "wood" ? 40 : (tile[1] / Math.max(tile[0], tile[1])) * 120;

  const art = useMemo(() => {
    const r = rng(seed);
    const out: ReactElement[] = [];
    if (look === "marble") {
      for (let i = 0; i < 7; i++) {
        let x = r() * W;
        let y = -10;
        let d = `M${x.toFixed(1)} ${y}`;
        while (y < H + 10) {
          x += (r() - 0.45) * 40;
          y += 14 + r() * 22;
          d += ` Q${(x + (r() - 0.5) * 30).toFixed(1)} ${(y - 8).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        out.push(<path key={`v${i}`} d={d} stroke={vein} strokeWidth={0.4 + r() * 1.6} fill="none" opacity={0.25 + r() * 0.5} />);
      }
    } else if (look === "wood") {
      for (let row = 0; row < 6; row++) {
        for (let k = 0; k < 9; k++) {
          const y = row * 40 + 4 + k * 4 + r() * 2;
          const bend = (r() - 0.5) * 6;
          out.push(<path key={`w${row}-${k}`} d={`M0 ${y} C80 ${y + bend} 160 ${y - bend} 240 ${y + bend / 2}`} stroke={vein} strokeWidth={0.5 + r()} fill="none" opacity={0.18 + r() * 0.3} />);
        }
        if (r() > 0.4) out.push(<ellipse key={`k${row}`} cx={20 + r() * 200} cy={row * 40 + 20} rx={5 + r() * 6} ry={2.5 + r() * 2} fill="none" stroke={vein} opacity={0.4} />);
      }
    } else if (look === "terrazzo") {
      for (let i = 0; i < 160; i++) {
        const x = r() * W;
        const y = r() * H;
        const s = 1 + r() * 5;
        const pts = Array.from({ length: 5 }, (_, j) => {
          const a = (j / 5) * Math.PI * 2 + r();
          return `${(x + Math.cos(a) * s * (0.6 + r() * 0.6)).toFixed(1)},${(y + Math.sin(a) * s * (0.6 + r() * 0.6)).toFixed(1)}`;
        }).join(" ");
        out.push(<polygon key={i} points={pts} fill={i % 3 === 0 ? vein : i % 3 === 1 ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.7)"} opacity={0.5 + r() * 0.5} />);
      }
    } else if (look === "cement" || look === "stone") {
      for (let i = 0; i < 40; i++) {
        out.push(<circle key={i} cx={r() * W} cy={r() * H} r={8 + r() * 40} fill={vein} opacity={0.04 + r() * (look === "stone" ? 0.1 : 0.06)} />);
      }
      for (let i = 0; i < 220; i++) out.push(<circle key={`p${i}`} cx={r() * W} cy={r() * H} r={0.5 + r() * 0.8} fill={vein} opacity={0.25} />);
    } else if (look === "encaustic") {
      for (let gx = 0; gx < 2; gx++)
        for (let gy = 0; gy < 2; gy++) {
          const cx = gx * 120 + 60;
          const cy = gy * 120 + 60;
          out.push(
            <g key={`${gx}${gy}`} stroke={vein} fill="none" strokeWidth={2}>
              <circle cx={cx} cy={cy} r={22} fill={vein} fillOpacity={0.85} />
              <circle cx={cx} cy={cy} r={42} />
              {[0, 1, 2, 3].map((q) => {
                const a = (q * Math.PI) / 2 + Math.PI / 4;
                return <path key={q} d={`M${cx} ${cy} Q${cx + Math.cos(a) * 70} ${cy + Math.sin(a) * 20} ${cx + Math.cos(a) * 60} ${cy + Math.sin(a) * 60}`} />;
              })}
              <path d={`M${cx - 60} ${cy - 60} l16 0 l-16 16 z M${cx + 60} ${cy - 60} l-16 0 l16 16 z M${cx - 60} ${cy + 60} l16 0 l-16 -16 z M${cx + 60} ${cy + 60} l-16 0 l16 -16 z`} fill={vein} stroke="none" />
            </g>,
          );
        }
    }
    return out;
  }, [look, vein, seed]);

  const joints: ReactElement[] = [];
  if (look === "wood") {
    for (let row = 0; row < 6; row++) {
      joints.push(<line key={`h${row}`} x1={0} y1={row * 40} x2={W} y2={row * 40} stroke={grout} strokeWidth={1} />);
      const off = ((row * 97) % 180) + 30;
      joints.push(<line key={`v${row}`} x1={off} y1={row * 40} x2={off} y2={row * 40 + 40} stroke={grout} strokeWidth={1} />);
    }
  } else {
    for (let x = tw; x < W; x += tw) joints.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} stroke={grout} strokeWidth={1.2} />);
    for (let y = th; y < H; y += th) joints.push(<line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} stroke={grout} strokeWidth={1.2} />);
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width={W} height={H} fill={base} />
      {art}
      {joints}
    </svg>
  );
}
