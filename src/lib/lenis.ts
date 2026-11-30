import type Lenis from "lenis";

/**
 * Single shared Lenis instance. Every programmatic scroll (nav links, "back to top")
 * goes through it: calling native `window.scrollTo({ behavior: "smooth" })` while Lenis
 * is running makes the two engines fight over the scroll position, which shows up as
 * stutter and "rubber-band" jumps.
 */
let instance: Lenis | null = null;

export const setLenis = (lenis: Lenis | null) => {
  instance = lenis;
};

export const getLenis = () => instance;

/** Gentle ease-out used for programmatic jumps */
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Smooth-scroll to a document offset, through Lenis when it is active */
export function smoothScrollTo(top: number) {
  if (instance) {
    // Longer jumps get a little more time, capped so far sections still feel snappy
    const distance = Math.abs(top - window.scrollY);
    const duration = Math.min(1.6, 0.6 + distance / 4000);
    // A mobile-menu link fires this while the open menu still has Lenis stopped.
    // Restart it *first*: Lenis.start() resets (cancels) any running animation, so
    // letting the menu's cleanup call it afterwards would kill this jump mid-flight.
    if (instance.isStopped) instance.start();
    instance.scrollTo(top, { duration, easing: easeOutExpo, force: true });
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}

/** Pause / resume wheel and touch smoothing (e.g. while a modal menu is open) */
export const lockScroll = (locked: boolean) => {
  if (!instance) return;
  if (locked) instance.stop();
  else instance.start();
};
