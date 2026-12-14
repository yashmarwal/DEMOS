/**
 * Technical flats: the line drawings a tech pack uses to describe a garment.
 * Drawn on a 200 x 200 grid, front view, stroke only.
 */
export type FlatKind = "tee" | "polo" | "hoodie" | "sweat" | "jogger" | "shorts" | "tank" | "dress" | "henley" | "trackjacket";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const D = { ...S, strokeDasharray: "3 3", strokeWidth: 1 };

export function Flat({ kind, className, fill = "transparent" }: { kind: FlatKind; className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {draw(kind, fill)}
    </svg>
  );
}

function draw(kind: FlatKind, fill: string) {
  switch (kind) {
    case "tee":
    case "henley":
    case "polo":
      return (
        <g>
          <path {...S} fill={fill} d="M70 30 L52 36 L20 64 L36 88 L56 76 L56 176 L144 176 L144 76 L164 88 L180 64 L148 36 L130 30 Q100 48 70 30Z" />
          {kind === "tee" && <path {...S} d="M70 30 Q100 52 130 30" />}
          {kind === "tee" && <path {...D} d="M73 35 Q100 55 127 35" />}
          {kind === "henley" && (
            <>
              <path {...S} d="M70 30 Q100 50 130 30" />
              <path {...S} d="M96 44 L96 82 L104 82 L104 44" />
              <circle cx="100" cy="56" r="1.8" fill="currentColor" />
              <circle cx="100" cy="68" r="1.8" fill="currentColor" />
            </>
          )}
          {kind === "polo" && (
            <>
              <path {...S} d="M70 30 L84 56 L100 40 L116 56 L130 30" />
              <path {...S} d="M94 44 L94 84 L106 84 L106 44" />
              <circle cx="100" cy="58" r="1.8" fill="currentColor" />
              <circle cx="100" cy="72" r="1.8" fill="currentColor" />
            </>
          )}
          <path {...D} d="M56 168 H144" />
          <path {...D} d="M33 84 L53 72 M167 84 L147 72" />
        </g>
      );
    case "tank":
      return (
        <g>
          <path {...S} fill={fill} d="M72 24 L76 24 Q80 70 100 70 Q120 70 124 24 L128 24 Q130 60 146 78 L146 176 L54 176 L54 78 Q70 60 72 24Z" />
          <path {...D} d="M54 168 H146" />
        </g>
      );
    case "sweat":
    case "hoodie":
    case "trackjacket":
      return (
        <g>
          <path {...S} fill={fill} d="M68 34 L48 40 L22 120 L22 166 L40 166 L44 128 L56 84 L56 168 L144 168 L144 84 L156 128 L160 166 L178 166 L178 120 L152 40 L132 34 Q100 50 68 34Z" />
          <path {...S} d="M56 168 L56 178 L144 178 L144 168" />
          <path {...S} d="M22 166 L22 174 L40 174 L40 166 M160 166 L160 174 L178 174 L178 166" />
          {kind === "sweat" && <path {...S} d="M68 34 Q100 54 132 34" />}
          {kind === "hoodie" && (
            <>
              <path {...S} fill={fill} d="M68 34 Q66 6 100 4 Q134 6 132 34 Q118 54 100 54 Q82 54 68 34Z" />
              <path {...S} d="M92 54 L90 80 M108 54 L110 80" />
              <path {...S} d="M70 120 L130 120 L124 150 L76 150Z" />
            </>
          )}
          {kind === "trackjacket" && (
            <>
              <path {...S} d="M80 26 L84 12 L116 12 L120 26" />
              <path {...S} d="M100 12 L100 178" />
              <path {...D} d="M48 40 L26 120 M152 40 L174 120" />
            </>
          )}
        </g>
      );
    case "jogger":
      return (
        <g>
          <path {...S} fill={fill} d="M60 20 L140 20 L148 160 L146 176 L112 176 L110 160 L100 70 L90 160 L88 176 L54 176 L52 160Z" />
          <path {...S} d="M60 20 L60 32 L140 32 L140 20" />
          <path {...S} d="M96 32 L94 44 M104 32 L106 44" />
          <path {...S} d="M52 160 L88 160 M110 160 L148 160" />
          <path {...D} d="M62 46 Q72 60 70 76 M138 46 Q128 60 130 76" />
        </g>
      );
    case "shorts":
      return (
        <g>
          <path {...S} fill={fill} d="M56 40 L144 40 L156 132 L110 140 L100 88 L90 140 L44 132Z" />
          <path {...S} d="M56 40 L56 52 L144 52 L144 40" />
          <path {...D} d="M48 124 L90 132 M110 132 L152 124" />
          <path {...D} d="M60 64 Q70 74 68 90 M140 64 Q130 74 132 90" />
        </g>
      );
    case "dress":
      return (
        <g>
          <path {...S} fill={fill} d="M74 20 L64 26 L46 46 L58 60 L66 52 L62 96 L40 180 L160 180 L138 96 L134 52 L142 60 L154 46 L136 26 L126 20 Q100 40 74 20Z" />
          <path {...S} d="M74 20 Q100 44 126 20" />
          <path {...D} d="M62 96 H138" />
          <path {...D} d="M42 172 H158" />
        </g>
      );
  }
}
