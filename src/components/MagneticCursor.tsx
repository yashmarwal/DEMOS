import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Soft dot cursor that grows over links and buttons and leans toward them.
 * Only on devices with a real mouse (pointer: fine) and when reduced motion is off. Touch screens never see it.
 */
export default function MagneticCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const [hidden, setHidden] = useState(true);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(fine.matches && !calm.matches);
    sync();
    fine.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setHidden(false);
      const t = (e.target as Element | null)?.closest?.("a, button, [role=button], label, summary, select") as HTMLElement | null;
      if (t && !t.closest("[data-no-magnet]")) {
        const b = t.getBoundingClientRect();
        const cx = b.left + b.width / 2;
        const cy = b.top + b.height / 2;
        // lean 22% toward the centre of the thing under the pointer
        x.set(e.clientX + (cx - e.clientX) * 0.22);
        y.set(e.clientY + (cy - e.clientY) * 0.22);
        setHover(true);
      } else {
        x.set(e.clientX);
        y.set(e.clientY);
        setHover(false);
      }
    };
    const leave = () => setHidden(true);
    const pd = () => setDown(true);
    const pu = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    window.addEventListener("pointerdown", pd);
    window.addEventListener("pointerup", pu);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", leave);
      window.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointerup", pu);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = hover ? 44 : 12;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[400] rounded-full mix-blend-difference"
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%", background: "#fff" }}
      animate={{ width: size, height: size, opacity: hidden ? 0 : hover ? 0.9 : 1, scale: down ? 0.8 : 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
    />
  );
}
