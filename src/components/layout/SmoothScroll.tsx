import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setLenis } from "@/lib/lenis";

/**
 * Wheel smoothing via Lenis.
 * - `lerp` (not a fixed duration) for wheel input: each wheel tick eases toward the
 *   target, so fast flicks stay responsive instead of queueing up behind a 1.2s tween,
 *   which felt like the scroll was "buffering".
 * - Touch keeps the platform's native momentum scrolling (syncTouch off), which is
 *   already smooth and composited on phones.
 */
export const SmoothScroll = () => {
  useEffect(() => {
    // Respect users who ask the OS for less motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: true,
    });
    setLenis(lenis);

    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
};
