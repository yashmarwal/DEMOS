import { useEffect } from "react";

/**
 * Adds `.in` to every [data-reveal] element the first time it scrolls into view.
 * One observer per page, disconnected on navigation. Where IntersectionObserver is missing
 * (old browsers, tests) everything is shown at once.
 */
export function useReveal(key: string) {
  useEffect(() => {
    const els = () => Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)"));
    if (typeof IntersectionObserver === "undefined") {
      els().forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    const observeAll = () => els().forEach((el) => io.observe(el));
    observeAll();
    // Lazy chunks and tab switches add elements after first paint.
    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}
