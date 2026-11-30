import React, { useEffect, useRef } from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Max tilt in degrees */
  max?: number;
  /** Render as an external link instead of a div */
  href?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
}

/**
 * Card that tilts toward the cursor with a soft glare. Pointer position is written
 * straight to CSS variables, so moving the mouse never re-renders React. Writes are
 * batched to one per animation frame (mice report at up to 1000Hz); because nothing
 * is written between frames, the rect read in the move handler never forces a
 * synchronous style/layout flush.
 */
const TiltCard = ({ children, className = "", max = 7, href, ...rest }: TiltCardProps) => {
  const ref = useRef<HTMLElement>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const flush = () => {
    frame.current = 0;
    const el = ref.current;
    const p = pending.current;
    if (!el || !p) return;
    el.style.setProperty("--rx", `${((0.5 - p.y) * max).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((p.x - 0.5) * max).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(p.x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(p.y * 100).toFixed(1)}%`);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    pending.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    if (!frame.current) frame.current = requestAnimationFrame(flush);
  };

  const onPointerLeave = () => {
    const el = ref.current;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pending.current = null;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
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
      <span className="tilt__glare" aria-hidden="true" />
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
