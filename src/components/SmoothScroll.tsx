import Lenis from "lenis";
import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

let lenis: Lenis | null = null;

/** Scroll to the top of the page (or to an element) through Lenis when it is running. */
export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true });
  else window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
}
export function scrollToEl(el: HTMLElement, offset = -80) {
  if (lenis) lenis.scrollTo(el, { offset });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}

/**
 * Lenis smooth scrolling on desktop. Touch devices keep native scrolling, and it stays off
 * for people who ask for reduced motion. Also scrolls to the top on every page change.
 */
export default function SmoothScroll() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (calm || !fine) return;
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    if (!window.location.hash) scrollToTop(true);
  }, [pathname]);

  return null;
}
