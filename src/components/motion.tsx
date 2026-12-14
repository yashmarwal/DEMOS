import { motion, useInView, useReducedMotion, type TargetAndTransition, type Transition } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Same motion language as Phaseline's client sites: slow, confident ease-out. */
export const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];
export const EASE_STAMP = [0.22, 1, 0.36, 1] as [number, number, number, number];

type RevealProps = {
  initial: TargetAndTransition;
  whileInView: TargetAndTransition;
  viewport: { once: boolean; margin: string };
  transition: Transition;
};

export const revealProps = (y = 24, delay = 0): RevealProps => ({
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: { duration: 0.8, delay, ease: EASE },
});

export function Reveal({ children, className, y, delay }: { children: ReactNode; className?: string; y?: number; delay?: number }) {
  return (
    <motion.div className={className} {...revealProps(y, delay)}>
      {children}
    </motion.div>
  );
}

/**
 * Headline that reveals line by line, each line clipped and stamped up from below.
 * `emphasis` (a word inside the last line) is set in italic accent colour.
 */
export function ClipHeadline({
  lines,
  emphasis,
  delay = 0,
  className,
  style,
  emClassName = "italic text-accent",
  as = "h1",
  inView = false,
}: {
  lines: string[];
  emphasis?: string;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
  emClassName?: string;
  as?: "h1" | "h2";
  inView?: boolean;
}) {
  const Tag = as;
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const play = inView ? seen : true;
  return (
    <Tag ref={ref} className={className} style={style}>
      {lines.map((line, i) => {
        const at = emphasis ? line.lastIndexOf(emphasis) : -1;
        return (
          <span key={i} className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
            <motion.span
              className="block"
              initial={{ y: "105%", opacity: 0 }}
              animate={play ? { y: "0%", opacity: 1 } : undefined}
              transition={{ delay: delay + i * 0.14, duration: 0.7, ease: EASE_STAMP }}
            >
              {at >= 0 ? (
                <>
                  {line.slice(0, at)}
                  <span className={emClassName}>{emphasis}</span>
                  {line.slice(at + (emphasis?.length ?? 0))}
                </>
              ) : (
                line
              )}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Number that counts up once when it scrolls into view (IntersectionObserver via useInView). */
export function Counter({ value, prefix = "", suffix = "", decimals = 0, duration = 1.6 }: { value: number; prefix?: string; suffix?: string; decimals?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reduce) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, duration, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {shown.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}
