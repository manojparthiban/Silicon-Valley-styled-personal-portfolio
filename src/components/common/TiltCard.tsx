import React, { useEffect, useRef } from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Max tilt in degrees */
  max?: number;
  /** Render as an external link instead of a div */
  href?: string;
  /**
   * Also expose the pointer position as `--mx` / `--my` (0–100%) for parallax layers
   * inside the card. Off by default: changing a custom property makes the browser
   * repaint the card, so only cards that read them should pay for it.
   */
  pointerVars?: boolean;
  style?: React.CSSProperties;
  "aria-label"?: string;
}

/**
 * Card that tilts toward the cursor with a soft glare. Moving the mouse never
 * re-renders React and never repaints the card: the tilt is written straight to
 * `transform` (a compositor-only change on an already composited layer), and the
 * glare is a pre-painted light spot on its own layer that is moved with a transform.
 * (Driving the tilt through CSS variables and repainting a radial-gradient at the
 * cursor re-recorded the whole card on every mouse frame, which showed as a flicker
 * on large cards such as the experience timeline.)
 *
 * Writes are batched to one per animation frame (mice report at up to 1000Hz);
 * because nothing is written between frames, the reads in the move handler never
 * force a synchronous style/layout flush.
 */
const TiltCard = ({ children, className = "", max = 7, href, pointerVars = false, ...rest }: TiltCardProps) => {
  const ref = useRef<HTMLElement>(null);
  const glareRef = useRef<HTMLSpanElement>(null);
  const pending = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const flush = () => {
    frame.current = 0;
    const el = ref.current;
    const p = pending.current;
    if (!el || !p) return;
    // same function list as the CSS rest state, so the transition interpolates cleanly
    el.style.transform = `perspective(1000px) rotateX(${((0.5 - p.y) * max).toFixed(2)}deg) rotateY(${((p.x - 0.5) * max).toFixed(2)}deg)`;
    if (pointerVars) {
      el.style.setProperty("--mx", `${(p.x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(p.y * 100).toFixed(1)}%`);
    }
    const glare = glareRef.current;
    if (glare) glare.style.transform = `translate3d(${(p.x * p.w).toFixed(1)}px, ${(p.y * p.h).toFixed(1)}px, 0)`;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    pending.current = {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
      // layout size (the rect above is the tilted, projected box)
      w: el.offsetWidth,
      h: el.offsetHeight,
    };
    if (!frame.current) frame.current = requestAnimationFrame(flush);
  };

  const onPointerLeave = () => {
    const el = ref.current;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pending.current = null;
    // back to the stylesheet's rest transform (transitions smoothly)
    if (el) el.style.transform = "";
  };

  const props = {
    className: `tilt ${className}`,
    onPointerMove,
    onPointerLeave,
    ...rest,
  };

  const content = (
    <>
      {children}
      <span className="tilt__glare" aria-hidden="true">
        <span ref={glareRef} className="tilt__glare-spot" />
      </span>
    </>
  );

  return href ? (
    <a ref={ref as React.RefObject<HTMLAnchorElement>} href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {content}
    </a>
  ) : (
    <div ref={ref as React.RefObject<HTMLDivElement>} {...props}>
      {content}
    </div>
  );
};

export default TiltCard;
