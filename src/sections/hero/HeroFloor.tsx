import { useEffect, useRef } from "react";
import { frameSlot, readPrimary } from "@/lib/canvas";

/*
  Grid floor in world units: the bottom edge of the canvas is at depth 1. Tuned to
  match the old CSS plane: a vanishing point far above the canvas (gentle
  convergence), ~64px rows and ~38px columns at the bottom on a 900px-tall screen.
*/
const Z_NEAR = 1;
/** rows spawn here, already past the top of the fade, so they never pop in */
const Z_FAR = 1.45;
const CELL = 0.052;
/** horizon height as a multiple of the canvas height (negative = above it) */
const HORIZON = -1.975;
/** column spread relative to the camera depth */
const FOCAL = 0.59;
/** one cell every 4s, matching the old CSS loop */
const SPEED = CELL / 4000;

/**
 * Perspective grid floor that scrolls toward the viewer.
 *
 * This used to be a ~4000px CSS plane tipped back with `rotateX(72deg)` and painted
 * with 1px gradient lines. Lines that thin, seen that edge-on, land between device
 * pixels, so as the plane moved they blinked in and out (moiré shimmer), and the
 * huge 3D layer cost GPU memory the whole time. Here each line is projected and
 * stroked with anti-aliasing in screen space, rows stop well before they bunch up
 * near the horizon, and the fade is baked into the canvas (no CSS mask). Redraws
 * share the hero globe's 30fps clock.
 */
const HeroFloor = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lineAlpha = () => (document.documentElement.classList.contains("dark") ? 0.15 : 0.12);
    let color = readPrimary(lineAlpha());
    let width = 0;
    let height = 0;
    let dpr = 1;
    let fade: CanvasGradient | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      // Same falloff the old CSS mask had: solid at the bottom, gone 85% of the way up
      fade = ctx.createLinearGradient(0, height, 0, 0);
      fade.addColorStop(0, "rgba(0,0,0,1)");
      fade.addColorStop(0.85, "rgba(0,0,0,0)");
    };

    const draw = (now: number) => {
      if (!width || !height) return;
      const offset = reduceMotion ? 0 : (now * SPEED) % CELL;
      const horizon = height * HORIZON;
      const depth = height - horizon;
      const focal = depth * FOCAL;
      const cx = width / 2;
      const yAt = (z: number) => horizon + (depth * Z_NEAR) / z;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;

      // Rows moving toward the viewer, plus the static columns converging on the
      // horizon, all in one path (one stroke per frame)
      ctx.beginPath();
      for (let z = Z_NEAR - offset; z < Z_FAR; z += CELL) {
        const y = yAt(z);
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      const zBottom = Z_NEAR * 0.9;
      const columns = Math.ceil((cx * Z_FAR) / focal / CELL);
      for (let k = -columns; k <= columns; k++) {
        const x = k * CELL;
        ctx.moveTo(cx + (x * focal) / zBottom, yAt(zBottom));
        ctx.lineTo(cx + (x * focal) / Z_FAR, yAt(Z_FAR));
      }
      ctx.stroke();

      // Fade toward the horizon
      if (fade) {
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    let frame = 0;
    let slot = -1;
    let onScreen = true;
    const loop = (now: number) => {
      const s = frameSlot(now);
      if (s !== slot) {
        slot = s;
        draw(now);
      }
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduceMotion || frame || !onScreen || document.hidden) return;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    resize();
    draw(performance.now());
    start();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      onScreen ? start() : stop();
    });
    intersection.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    const themeObserver = new MutationObserver(() => {
      color = readPrimary(lineAlpha());
      if (!frame) draw(performance.now());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
};

export default HeroFloor;
