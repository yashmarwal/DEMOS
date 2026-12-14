/**
 * Part drawings in the style of a machine-shop print: visible lines, hidden lines dashed,
 * centre lines chain-dotted, a few dimensions in millimetres. Drawn, not photographed.
 */
export type PartKind = "shaft" | "flange" | "bush" | "valve" | "manifold" | "gear";

const V = { stroke: "currentColor", strokeWidth: 1.6, fill: "none" } as const;
const H = { stroke: "currentColor", strokeWidth: 1, fill: "none", strokeDasharray: "5 3", opacity: 0.6 } as const;
const C = { stroke: "var(--c-accent)", strokeWidth: 0.9, fill: "none", strokeDasharray: "14 3 2 3" } as const;
const D = { stroke: "currentColor", strokeWidth: 0.7, fill: "none", opacity: 0.75 } as const;

function Dim({ x1, y1, x2, y2, label, off = 0 }: { x1: number; y1: number; x2: number; y2: number; label: string; off?: number }) {
  const horiz = y1 === y2;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} {...D} markerStart="url(#arr)" markerEnd="url(#arr)" />
      <text
        x={horiz ? mx : mx - 6 + off}
        y={horiz ? my - 5 : my}
        fontSize="10"
        fill="currentColor"
        textAnchor="middle"
        fontFamily="var(--f-mono)"
        transform={horiz ? undefined : `rotate(-90 ${mx - 6 + off} ${my})`}
      >
        {label}
      </text>
    </g>
  );
}

export function Drawing({ kind, className, sheet }: { kind: PartKind; className?: string; sheet?: string }) {
  return (
    <svg viewBox="0 0 320 220" className={className} role="img" aria-label={`Drawing of a ${kind}`}>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 2 L10 5 L0 8 z" fill="currentColor" />
        </marker>
      </defs>
      {kind === "shaft" && (
        <g>
          <line x1="20" y1="110" x2="300" y2="110" {...C} />
          <path d="M40 92 H90 V80 H200 V88 H260 V98 H284 V122 H260 V132 H200 V140 H90 V128 H40 Z" {...V} />
          <line x1="90" y1="80" x2="90" y2="140" {...V} />
          <line x1="200" y1="80" x2="200" y2="140" {...V} />
          <line x1="260" y1="88" x2="260" y2="132" {...V} />
          <path d="M120 80 V86 H170 V80" {...V} />
          <Dim x1={40} y1={170} x2={284} y2={170} label="186.0 ±0.05" />
          <Dim x1={90} y1={58} x2={200} y2={58} label="84.0" />
          <Dim x1={300} y1={92} x2={300} y2={128} label="Ø18 h6" off={18} />
        </g>
      )}
      {kind === "flange" && (
        <g>
          <circle cx="110" cy="110" r="70" {...V} />
          <circle cx="110" cy="110" r="28" {...V} />
          <circle cx="110" cy="110" r="50" {...C} />
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180;
            return <circle key={a} cx={110 + 50 * Math.cos(r)} cy={110 + 50 * Math.sin(r)} r="7" {...V} />;
          })}
          <line x1="30" y1="110" x2="190" y2="110" {...C} />
          <line x1="110" y1="30" x2="110" y2="190" {...C} />
          <path d="M230 40 H262 V82 H252 V138 H262 V180 H230 Z" {...V} />
          <line x1="230" y1="82" x2="252" y2="82" {...H} />
          <line x1="230" y1="138" x2="252" y2="138" {...H} />
          <Dim x1={290} y1={40} x2={290} y2={180} label="Ø140" off={20} />
          <text x="110" y="208" fontSize="10" textAnchor="middle" fill="currentColor" fontFamily="var(--f-mono)">
            6 × Ø14 on PCD 100
          </text>
        </g>
      )}
      {kind === "bush" && (
        <g>
          <line x1="40" y1="110" x2="280" y2="110" {...C} />
          <path d="M70 60 H250 V160 H70 Z" {...V} />
          <path d="M70 72 H90 V60" {...V} />
          <line x1="70" y1="85" x2="250" y2="85" {...H} />
          <line x1="70" y1="135" x2="250" y2="135" {...H} />
          <path d="M110 60 V50 H130 V60" {...V} />
          <Dim x1={70} y1={190} x2={250} y2={190} label="60.0 ±0.1" />
          <Dim x1={275} y1={60} x2={275} y2={160} label="Ø42 p6" off={18} />
          <Dim x1={40} y1={85} x2={40} y2={135} label="Ø25 H7" off={-2} />
        </g>
      )}
      {kind === "valve" && (
        <g>
          <path d="M30 95 H80 V70 Q80 50 100 50 H200 Q220 50 220 70 V95 H270 V125 H220 V150 Q220 170 200 170 H100 Q80 170 80 150 V125 H30 Z" {...V} />
          <path d="M120 50 V20 H180 V50" {...V} />
          <circle cx="150" cy="110" r="32" {...H} />
          <line x1="20" y1="110" x2="290" y2="110" {...C} />
          <line x1="150" y1="10" x2="150" y2="190" {...C} />
          <line x1="30" y1="95" x2="30" y2="125" {...V} />
          <line x1="270" y1="95" x2="270" y2="125" {...V} />
          <Dim x1={30} y1={200} x2={270} y2={200} label="240 face to face" />
        </g>
      )}
      {kind === "manifold" && (
        <g>
          <rect x="50" y="50" width="200" height="120" {...V} />
          {[90, 150, 210].map((x) => (
            <g key={x}>
              <circle cx={x} cy="110" r="14" {...V} />
              <circle cx={x} cy="110" r="20" {...H} />
              <line x1={x} y1="80" x2={x} y2="140" {...C} />
            </g>
          ))}
          <line x1="40" y1="110" x2="260" y2="110" {...C} />
          {[
            [62, 62],
            [238, 62],
            [62, 158],
            [238, 158],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="4" {...V} />
          ))}
          <Dim x1={50} y1={195} x2={250} y2={195} label="200.0 ±0.02" />
          <Dim x1={280} y1={50} x2={280} y2={170} label="120.0" off={18} />
        </g>
      )}
      {kind === "gear" && (
        <g>
          <circle cx="120" cy="110" r="78" {...V} />
          <circle cx="120" cy="110" r="72" {...H} />
          <circle cx="120" cy="110" r="22" {...V} />
          <path d="M114 88 V82 H126 V88" {...V} />
          <circle cx="120" cy="110" r="75" {...C} />
          <line x1="30" y1="110" x2="210" y2="110" {...C} />
          <line x1="120" y1="20" x2="120" y2="200" {...C} />
          <path d="M240 32 H272 V188 H240 Z" {...V} />
          <line x1="240" y1="88" x2="272" y2="88" {...H} />
          <line x1="240" y1="132" x2="272" y2="132" {...H} />
          <Dim x1={300} y1={32} x2={300} y2={188} label="Ø156 OD" off={18} />
          <text x="120" y="212" fontSize="10" textAnchor="middle" fill="currentColor" fontFamily="var(--f-mono)">
            z = 50, m = 3
          </text>
        </g>
      )}
      {sheet && (
        <text x="314" y="14" fontSize="9" textAnchor="end" fill="currentColor" opacity="0.6" fontFamily="var(--f-mono)">
          {sheet}
        </text>
      )}
    </svg>
  );
}
