/**
 * Box dielines as a carton plant draws them: cut lines solid, crease lines dashed,
 * glue flap shaded. Proportions follow the box style, not a photo.
 */
export type BoxStyle = "rsc" | "mailer" | "tray" | "partition" | "hsc" | "fefco0427";

const CUT = { stroke: "currentColor", strokeWidth: 1.4, fill: "none" } as const;
const CREASE = { stroke: "var(--c-accent)", strokeWidth: 1, fill: "none", strokeDasharray: "6 4" } as const;

export function Dieline({ style, className }: { style: BoxStyle; className?: string }) {
  return (
    <svg viewBox="0 0 320 220" className={className} role="img" aria-label={`Dieline: ${style}`}>
      {style === "rsc" && (
        <g>
          <rect x="22" y="70" width="18" height="80" fill="var(--c-accent)" opacity="0.12" />
          <path d="M22 76 L40 70 V40 H110 V70 H112 V40 H182 V70 H184 V40 H254 V70 H256 V40 H300 V70 V150 V180 H256 V150 H254 V180 H184 V150 H182 V180 H112 V150 H110 V180 H40 V150 L22 144 Z" {...CUT} />
          <path d="M40 70 H300 M40 150 H300 M40 70 V150 M110 70 V150 M182 70 V150 M254 70 V150" {...CREASE} />
        </g>
      )}
      {style === "hsc" && (
        <g>
          <rect x="22" y="70" width="18" height="80" fill="var(--c-accent)" opacity="0.12" />
          <path d="M22 76 L40 70 H300 V150 V180 H256 V150 H254 V180 H184 V150 H182 V180 H112 V150 H110 V180 H40 V150 L22 144 Z" {...CUT} />
          <path d="M40 150 H300 M40 70 V150 M110 70 V150 M182 70 V150 M254 70 V150" {...CREASE} />
        </g>
      )}
      {style === "mailer" && (
        <g>
          <path d="M100 20 H220 V50 H250 L262 60 V120 L250 130 H220 V150 H234 V176 H220 V200 H100 V176 H86 V150 H100 V130 H70 L58 120 V60 L70 50 H100 Z" {...CUT} />
          <path d="M100 50 H220 M100 130 H220 M100 150 H220 M100 176 H220 M100 50 V130 M220 50 V130 M70 50 V130 M250 50 V130" {...CREASE} />
          <path d="M140 20 h40 v-6 h-40 z" {...CUT} />
        </g>
      )}
      {style === "tray" && (
        <g>
          <path d="M80 30 H240 V60 H270 V160 H240 V190 H80 V160 H50 V60 H80 Z" {...CUT} />
          <path d="M80 60 H240 V160 H80 Z" {...CREASE} />
          <path d="M80 30 L60 50 M240 30 L260 50 M80 190 L60 170 M240 190 L260 170" {...CUT} opacity="0.5" />
        </g>
      )}
      {style === "partition" && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x="30" y={40 + i * 50} width="260" height="34" {...CUT} />
              {[95, 160, 225].map((x) => (
                <line key={x} x1={x} y1={40 + i * 50} x2={x} y2={57 + i * 50} stroke="currentColor" strokeWidth="2.4" />
              ))}
            </g>
          ))}
        </g>
      )}
      {style === "fefco0427" && (
        <g>
          <path d="M110 10 H210 V36 H226 V60 H244 V150 H226 V176 H210 V210 H110 V176 H94 V150 H76 V60 H94 V36 H110 Z" {...CUT} />
          <path d="M110 36 H210 M110 60 H210 M110 150 H210 M110 176 H210 M110 36 V176 M210 36 V176 M94 60 V150 M226 60 V150" {...CREASE} />
        </g>
      )}
    </svg>
  );
}
