import { useId, type ReactNode } from "react";
import type { Art as ArtSpec, Picture } from "@/sites/types";

/**
 * Built-in illustrations, drawn as SVG so the demos look finished without any photo files.
 * Each `kind` draws a different motif (fabric weave, block print, blueprint, tiles, boxes ...)
 * in the three colours given. When a real photo is added to a Picture (`src`), the photo is shown instead.
 */

/* Small seeded random so every illustration draws the same way on every load. */
function rng(seedText: string) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const W = 400;
const H = 300;

function garmentPath(shape: NonNullable<ArtSpec["shape"]>) {
  switch (shape) {
    case "tee":
      return "M152 62 L118 74 L84 112 L110 136 L134 118 L134 252 L266 252 L266 118 L290 136 L316 112 L282 74 L248 62 Q200 92 152 62 Z";
    case "shirt":
      return "M156 56 L120 68 L94 156 L118 162 L138 110 L138 262 L262 262 L262 110 L282 162 L306 156 L280 68 L244 56 L222 74 L200 64 L178 74 Z";
    case "kurta":
      return "M160 48 L126 60 L100 146 L122 152 L142 98 L136 276 L264 276 L258 98 L278 152 L300 146 L274 60 L240 48 Q200 74 160 48 Z";
    case "dress":
      return "M168 46 L148 56 L158 112 L114 268 L286 268 L242 112 L252 56 L232 46 Q200 72 168 46 Z";
    case "trouser":
      return "M146 46 H254 L268 268 H214 L200 118 L186 268 H132 Z";
  }
}

function gearPath(cx: number, cy: number, rOut: number, rIn: number, teeth: number) {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const p = (r: number, ang: number) => `${(cx + r * Math.cos(ang)).toFixed(1)} ${(cy + r * Math.sin(ang)).toFixed(1)}`;
    pts.push(p(rIn, a), p(rOut, a + step * 0.15), p(rOut, a + step * 0.45), p(rIn, a + step * 0.6));
  }
  return `M${pts.join(" L")} Z`;
}

/* isometric box faces */
function isoBox(ox: number, oy: number, w: number, d: number, h: number) {
  const c = Math.cos(Math.PI / 6);
  const s = Math.sin(Math.PI / 6);
  const P = (x: number, y: number, z: number) => `${(ox + (x - y) * c).toFixed(1)},${(oy + (x + y) * s - z).toFixed(1)}`;
  return {
    top: [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)].join(" "),
    left: [P(0, d, h), P(w, d, h), P(w, d, 0), P(0, d, 0)].join(" "),
    right: [P(w, 0, h), P(w, d, h), P(w, d, 0), P(w, 0, 0)].join(" "),
    tape: [P(w * 0.42, 0, h), P(w * 0.58, 0, h), P(w * 0.58, d, h), P(w * 0.42, d, h)].join(" "),
    tapeFront: [P(w * 0.42, d, h), P(w * 0.58, d, h), P(w * 0.58, d, h - h * 0.28), P(w * 0.42, d, h - h * 0.28)].join(" "),
  };
}

function Motif({ art, id }: { art: ArtSpec; id: string }): ReactNode {
  const { a, b } = art;
  const c = art.c ?? "#ffffff";
  const r = rng(`${art.kind}${a}${b}${c}${art.shape ?? ""}`);

  switch (art.kind) {
    case "weave":
      return (
        <>
          <defs>
            <pattern id={`${id}p`} width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="24" height="24" fill={a} />
              {[2, 5, 8].map((y) => (
                <rect key={`h${y}`} x="0" y={y} width="12" height="1.6" fill={b} opacity="0.55" />
              ))}
              {[14, 17, 20].map((y) => (
                <rect key={`h2${y}`} x="12" y={y} width="12" height="1.6" fill={b} opacity="0.55" />
              ))}
              {[2, 5, 8].map((x) => (
                <rect key={`v${x}`} x={x + 12} y="0" width="1.6" height="12" fill={b} opacity="0.4" />
              ))}
              {[2, 5, 8].map((x) => (
                <rect key={`v2${x}`} x={x} y="12" width="1.6" height="12" fill={b} opacity="0.4" />
              ))}
            </pattern>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}p)`} />
          <rect width={W} height={H} fill={`url(#${id}fold)`} />
        </>
      );

    case "stripes":
      return (
        <>
          <defs>
            <pattern id={`${id}p`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
              <rect width="18" height="18" fill={a} />
              <rect width="7" height="18" fill={b} opacity="0.75" />
              <rect x="11" width="1.4" height="18" fill={c} opacity="0.6" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}p)`} />
          <rect width={W} height={H} fill={`url(#${id}fold)`} />
        </>
      );

    case "checks":
      return (
        <>
          <defs>
            <pattern id={`${id}p`} width="44" height="44" patternUnits="userSpaceOnUse">
              <rect width="44" height="44" fill={a} />
              <rect width="44" height="22" fill={b} opacity="0.32" />
              <rect width="22" height="44" fill={b} opacity="0.32" />
              <rect x="31" width="1.2" height="44" fill={c} opacity="0.55" />
              <rect y="31" width="44" height="1.2" fill={c} opacity="0.55" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}p)`} />
          <rect width={W} height={H} fill={`url(#${id}fold)`} />
        </>
      );

    case "drape": {
      const stops: ReactNode[] = [];
      for (let i = 0; i <= 12; i++) {
        stops.push(<stop key={i} offset={i / 12} stopColor={i % 2 ? b : a} stopOpacity={i % 2 ? 0.85 : 1} />);
      }
      return (
        <>
          <defs>
            <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="0.18">
              {stops}
            </linearGradient>
            <linearGradient id={`${id}sheen`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c} stopOpacity="0" />
              <stop offset="0.45" stopColor={c} stopOpacity="0.22" />
              <stop offset="0.6" stopColor={c} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}d)`} />
          <rect width={W} height={H} fill={`url(#${id}sheen)`} />
        </>
      );
    }

    case "block":
      return (
        <>
          <defs>
            <pattern id={`${id}p`} width="64" height="64" patternUnits="userSpaceOnUse">
              <rect width="64" height="64" fill={a} />
              <g transform="translate(32 32)">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ellipse key={i} cx="0" cy="-12" rx="4.5" ry="10" fill={b} opacity="0.85" transform={`rotate(${i * 45})`} />
                ))}
                <circle r="5" fill={c} />
                <circle r="2" fill={b} />
              </g>
              {[
                [0, 0],
                [64, 0],
                [0, 64],
                [64, 64],
              ].map(([x, y]) => (
                <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
                  <circle r="7" fill="none" stroke={b} strokeWidth="1.5" opacity="0.6" />
                  <circle r="2.5" fill={c} opacity="0.9" />
                </g>
              ))}
              <circle cx="32" cy="0" r="1.6" fill={b} opacity="0.5" />
              <circle cx="0" cy="32" r="1.6" fill={b} opacity="0.5" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}p)`} />
          <rect width={W} height={H} fill={`url(#${id}fold)`} opacity="0.6" />
        </>
      );

    case "garment": {
      const d = garmentPath(art.shape ?? "shirt");
      return (
        <>
          <defs>
            <pattern id={`${id}bg`} width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill={a} />
              <circle cx="7" cy="7" r="1.1" fill={b} opacity="0.18" />
            </pattern>
            <pattern id={`${id}fab`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="10" height="10" fill={b} />
              <rect width="2" height="10" fill={c} opacity="0.16" />
            </pattern>
            <filter id={`${id}sh`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.22" />
            </filter>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}bg)`} />
          <path d="M200 22 v14 M178 46 Q200 26 222 46" stroke={b} strokeWidth="3" fill="none" opacity="0.5" />
          <path d={d} fill={`url(#${id}fab)`} filter={`url(#${id}sh)`} />
          <path d={d} fill="none" stroke={c} strokeOpacity="0.35" strokeWidth="1.5" />
          {art.shape === "shirt" && (
            <g stroke={c} strokeOpacity="0.55" fill="none" strokeWidth="1.5">
              <path d="M200 66 V262" />
              {[96, 126, 156, 186, 216].map((y) => (
                <circle key={y} cx="205" cy={y} r="2.2" fill={c} fillOpacity="0.6" stroke="none" />
              ))}
            </g>
          )}
          {art.shape === "kurta" && <path d="M200 62 V128 M190 128 H210" stroke={c} strokeOpacity="0.6" strokeWidth="1.5" fill="none" />}
          {art.shape === "dress" && <path d="M156 112 H244" stroke={c} strokeOpacity="0.6" strokeWidth="2" />}
          {art.shape === "trouser" && <path d="M146 60 H254" stroke={c} strokeOpacity="0.6" strokeWidth="2" />}
        </>
      );
    }

    case "blueprint":
      return (
        <>
          <defs>
            <pattern id={`${id}g`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0 H0 V20" fill="none" stroke={b} strokeOpacity="0.14" />
            </pattern>
            <pattern id={`${id}G`} width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M100 0 H0 V100" fill="none" stroke={b} strokeOpacity="0.28" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={a} />
          <rect width={W} height={H} fill={`url(#${id}g)`} />
          <rect width={W} height={H} fill={`url(#${id}G)`} />
          <g fill="none" stroke={c} strokeWidth="1.6">
            <circle cx="250" cy="150" r="78" />
            <circle cx="250" cy="150" r="34" />
            {Array.from({ length: 6 }).map((_, i) => {
              const ang = (i * Math.PI) / 3;
              return <circle key={i} cx={250 + 56 * Math.cos(ang)} cy={150 + 56 * Math.sin(ang)} r="7" />;
            })}
            <path d="M160 150 H340 M250 60 V240" strokeDasharray="10 4 2 4" strokeOpacity="0.6" />
            <rect x="58" y="96" width="62" height="108" />
            <path d="M58 120 H120 M58 180 H120" strokeOpacity="0.6" />
            <path d="M172 262 H328" strokeOpacity="0.8" />
            <path d="M172 256 V268 M328 256 V268" />
            <path d="M48 96 V204" strokeOpacity="0.8" />
          </g>
          <g fill={c} fontFamily="ui-monospace, monospace" fontSize="11" opacity="0.85">
            <text x="232" y="282">Ø 156</text>
            <text x="14" y="154">108</text>
            <text x="300" y="34">REV 03</text>
          </g>
        </>
      );

    case "gear":
      return (
        <>
          <defs>
            <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c} />
              <stop offset="0.5" stopColor={b} />
              <stop offset="1" stopColor={c} stopOpacity="0.7" />
            </linearGradient>
            <filter id={`${id}sh`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000" floodOpacity="0.35" />
            </filter>
          </defs>
          <rect width={W} height={H} fill={a} />
          <g filter={`url(#${id}sh)`}>
            <path d={gearPath(255, 165, 100, 84, 16)} fill={`url(#${id}m)`} />
            <circle cx="255" cy="165" r="34" fill={a} />
            <circle cx="255" cy="165" r="18" fill="none" stroke={c} strokeWidth="3" opacity="0.6" />
            <path d={gearPath(112, 92, 56, 46, 11)} fill={`url(#${id}m)`} opacity="0.92" />
            <circle cx="112" cy="92" r="16" fill={a} />
          </g>
        </>
      );

    case "tiles": {
      const veins: ReactNode[] = [];
      for (let i = 0; i < 7; i++) {
        const y0 = r() * H;
        const y1 = r() * H;
        veins.push(
          <path
            key={i}
            d={`M-10 ${y0.toFixed(0)} C ${(100 + r() * 60).toFixed(0)} ${(y0 + (r() - 0.5) * 120).toFixed(0)}, ${(240 + r() * 60).toFixed(0)} ${(y1 + (r() - 0.5) * 120).toFixed(0)}, 410 ${y1.toFixed(0)}`}
            fill="none"
            stroke={b}
            strokeOpacity={0.18 + r() * 0.25}
            strokeWidth={0.6 + r() * 1.8}
          />,
        );
      }
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {veins}
          {[0, 1, 2, 3].map((col) =>
            [0, 1, 2].map((row) => (
              <rect key={`${col}${row}`} x={col * 100} y={row * 100} width="100" height="100" fill="#fff" opacity={(col + row) % 2 ? 0.05 : 0} />
            )),
          )}
          <path d="M100 0 V300 M200 0 V300 M300 0 V300 M0 100 H400 M0 200 H400" stroke={c} strokeWidth="2.4" strokeOpacity="0.65" />
        </>
      );
    }

    case "terrazzo": {
      const chips: ReactNode[] = [];
      for (let i = 0; i < 90; i++) {
        const x = r() * W;
        const y = r() * H;
        const s = 3 + r() * 11;
        const pts = Array.from({ length: 5 }, (_, k) => {
          const ang = (k / 5) * Math.PI * 2 + r();
          const rad = s * (0.6 + r() * 0.5);
          return `${(x + rad * Math.cos(ang)).toFixed(1)},${(y + rad * Math.sin(ang)).toFixed(1)}`;
        }).join(" ");
        chips.push(<polygon key={i} points={pts} fill={i % 3 === 0 ? c : b} opacity={0.55 + r() * 0.45} />);
      }
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {chips}
        </>
      );
    }

    case "boxes": {
      const big = isoBox(150, 150, 120, 90, 90);
      const small = isoBox(262, 182, 70, 60, 56);
      const top = isoBox(160, 60, 80, 64, 60);
      const draw = (bx: ReturnType<typeof isoBox>, k: string) => (
        <g key={k}>
          <polygon points={bx.left} fill={b} />
          <polygon points={bx.right} fill={b} style={{ filter: "brightness(0.82)" }} />
          <polygon points={bx.right} fill="#000" opacity="0.14" />
          <polygon points={bx.top} fill={b} />
          <polygon points={bx.top} fill="#fff" opacity="0.16" />
          <polygon points={bx.tape} fill={c} opacity="0.75" />
          <polygon points={bx.tapeFront} fill={c} opacity="0.65" />
        </g>
      );
      return (
        <>
          <defs>
            <pattern id={`${id}bg`} width="22" height="22" patternUnits="userSpaceOnUse">
              <rect width="22" height="22" fill={a} />
              <path d="M0 11 H22" stroke={b} strokeOpacity="0.14" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}bg)`} />
          <ellipse cx="230" cy="268" rx="170" ry="18" fill="#000" opacity="0.12" />
          {draw(big, "big")}
          {draw(small, "small")}
          {draw(top, "top")}
        </>
      );
    }

    case "molecule": {
      const hex = (cx: number, cy: number, rad: number) =>
        Array.from({ length: 6 }, (_, i) => {
          const ang = (Math.PI / 3) * i + Math.PI / 6;
          return [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)] as const;
        });
      const rings = [hex(150, 140, 42), hex(222.7, 140, 42), hex(186.4, 203, 42)];
      const nodes = rings.flat();
      return (
        <>
          <defs>
            <radialGradient id={`${id}glow`} cx="0.6" cy="0.4" r="0.7">
              <stop offset="0" stopColor={c} stopOpacity="0.25" />
              <stop offset="1" stopColor={a} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill={a} />
          <rect width={W} height={H} fill={`url(#${id}glow)`} />
          <g stroke={b} strokeWidth="3" fill="none" strokeLinejoin="round">
            {rings.map((ring, i) => (
              <polygon key={i} points={ring.map((p) => p.join(",")).join(" ")} />
            ))}
            <path d="M265 115 L318 84 M318 84 L360 104 M108 115 L62 88 M186 245 L186 286" />
          </g>
          <g fill={c}>
            {nodes.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" />
            ))}
            <circle cx="318" cy="84" r="9" />
            <circle cx="360" cy="104" r="6" />
            <circle cx="62" cy="88" r="8" />
          </g>
          <g fill={b} opacity="0.5">
            {Array.from({ length: 22 }).map((_, i) => (
              <circle key={i} cx={r() * W} cy={r() * H} r={1 + r() * 2.5} />
            ))}
          </g>
        </>
      );
    }

    case "drum":
      return (
        <>
          <defs>
            <linearGradient id={`${id}cyl`} x1="0" x2="1">
              <stop offset="0" stopColor={b} />
              <stop offset="0.35" stopColor={c} stopOpacity="0.55" />
              <stop offset="0.55" stopColor={b} />
              <stop offset="1" stopColor={b} stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill={a} />
          <ellipse cx="200" cy="272" rx="150" ry="14" fill="#000" opacity="0.15" />
          <rect x="110" y="62" width="130" height="206" rx="10" fill={`url(#${id}cyl)`} />
          <ellipse cx="175" cy="64" rx="65" ry="12" fill={b} />
          <ellipse cx="175" cy="64" rx="65" ry="12" fill="#fff" opacity="0.2" />
          <path d="M110 128 H240 M110 200 H240" stroke="#000" strokeOpacity="0.2" strokeWidth="5" />
          <rect x="138" y="142" width="74" height="44" rx="4" fill={a} opacity="0.92" />
          <path d="M148 156 H202 M148 166 H190 M148 176 H196" stroke={b} strokeWidth="2" />
          <path d="M262 150 h62 a8 8 0 0 1 8 8 v108 a6 6 0 0 1 -6 6 h-66 a6 6 0 0 1 -6 -6 v-108 a8 8 0 0 1 8 -8 Z" fill={c} opacity="0.85" />
          <rect x="300" y="132" width="18" height="18" rx="3" fill={b} />
          <path d="M270 166 v40" stroke={a} strokeOpacity="0.4" strokeWidth="6" strokeLinecap="round" />
        </>
      );

    case "contours": {
      const lines: ReactNode[] = [];
      for (let k = 1; k <= 14; k++) {
        const pts: string[] = [];
        const phase = r() * 6;
        for (let t = 0; t <= 64; t++) {
          const th = (t / 64) * Math.PI * 2;
          const rad = k * 17 * (1 + 0.12 * Math.sin(3 * th + phase) + 0.06 * Math.cos(5 * th + k));
          pts.push(`${(250 + rad * Math.cos(th) * 1.25).toFixed(1)},${(150 + rad * Math.sin(th)).toFixed(1)}`);
        }
        lines.push(<polygon key={k} points={pts.join(" ")} fill="none" stroke={k % 4 === 0 ? c : b} strokeOpacity={k % 4 === 0 ? 0.9 : 0.45} strokeWidth={k % 4 === 0 ? 1.6 : 1} />);
      }
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {lines}
        </>
      );
    }

    case "routes": {
      const dots: ReactNode[] = [];
      for (let x = 10; x < W; x += 14) {
        for (let y = 10; y < H; y += 14) {
          const v = Math.sin(x * 0.021) * Math.cos(y * 0.03) + Math.sin((x + y) * 0.011);
          if (v > 0.15) dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill={b} opacity="0.35" />);
        }
      }
      const hub: [number, number] = [232, 172];
      const ends: [number, number][] = [
        [70, 90],
        [120, 230],
        [330, 70],
        [372, 210],
        [300, 262],
      ];
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {dots}
          <g fill="none" stroke={c} strokeWidth="1.8" strokeDasharray="5 5">
            {ends.map(([x, y], i) => (
              <path key={i} d={`M${hub[0]} ${hub[1]} Q ${(hub[0] + x) / 2} ${Math.min(hub[1], y) - 60} ${x} ${y}`} />
            ))}
          </g>
          {ends.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill={c} />
          ))}
          <circle cx={hub[0]} cy={hub[1]} r="18" fill={c} opacity="0.2" />
          <circle cx={hub[0]} cy={hub[1]} r="8" fill={c} />
        </>
      );
    }

    case "grains": {
      const seeds: ReactNode[] = [];
      for (let i = 0; i < 230; i++) {
        const x = r() * W;
        const y = r() * H;
        const pick = r();
        seeds.push(
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={3 + r() * 4}
            ry={1.6 + r() * 2}
            fill={pick < 0.45 ? b : pick < 0.8 ? c : "#000"}
            opacity={pick < 0.8 ? 0.85 : 0.12}
            transform={`rotate(${(r() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}
          />,
        );
      }
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {seeds}
        </>
      );
    }

    case "dots": {
      const dots: ReactNode[] = [];
      for (let x = 8; x < W; x += 16) {
        for (let y = 8; y < H; y += 16) {
          const t = (x / W + y / H) / 2;
          dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={0.6 + t * 6.2} fill={t > 0.72 ? c : b} opacity={0.35 + t * 0.5} />);
        }
      }
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {dots}
        </>
      );
    }

    case "pulse":
      return (
        <>
          <rect width={W} height={H} fill={a} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${-60 + i * 95} 320 L${60 + i * 95} -20 L${92 + i * 95} -20 L${-28 + i * 95} 320 Z`} fill={i % 2 ? c : b} opacity={i % 2 ? 0.9 : 0.55} />
          ))}
          <path d="M20 170 H120 L140 120 L165 230 L190 90 L212 190 L230 170 H380" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
        </>
      );

    case "grid":
    default:
      return (
        <>
          <rect width={W} height={H} fill={a} />
          <rect x="0" y="0" width="200" height="150" fill={b} opacity="0.9" />
          <path d="M200 150 A150 150 0 0 1 350 0 L400 0 L400 150 Z" fill={c} opacity="0.85" />
          <circle cx="300" cy="225" r="75" fill={b} opacity="0.55" />
          <path d="M0 300 L0 150 A150 150 0 0 1 150 300 Z" fill={c} opacity="0.6" />
          <rect x="150" y="200" width="50" height="100" fill={b} />
        </>
      );
  }
}

export function ArtSvg({ art, className, label }: { art: ArtSpec; className?: string; label?: string }) {
  const raw = useId();
  const id = `a${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        {/* soft light and shade used by the fabric motifs to read as cloth */}
        <linearGradient id={`${id}fold`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0.1" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.14" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.06" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <Motif art={art} id={id} />
      <rect width={W} height={H} fill={`url(#${id}vig)`} />
    </svg>
  );
}

/** A picture slot: real photo when `src` is set, illustration otherwise. Fills its parent. */
export function Pic({ picture, className = "", alt }: { picture: Picture; className?: string; alt?: string }) {
  if (picture.src) {
    return <img src={picture.src} alt={alt ?? picture.alt ?? ""} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />;
  }
  return <ArtSvg art={picture.art} className={`block h-full w-full ${className}`} label={alt ?? picture.alt} />;
}
