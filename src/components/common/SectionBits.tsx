import React from "react";
import { m } from "framer-motion";

export const REVEAL_PERSPECTIVE = 1600;

/**
 * Cards flip up out of the page as they scroll into view.
 *
 * The perspective lives in each element's own transform for the length of the
 * animation and is dropped when it ends (a perspective of 0 is left out, so the
 * transform returns to `none`). Grids used to set a permanent CSS `perspective`
 * instead, and because the tilt cards inside are 3D, that kept every grid as a large
 * extra GPU layer for the life of the page.
 */
export const flipIn = {
  hidden: { opacity: 0, y: 48, rotateX: 14, transformPerspective: REVEAL_PERSPECTIVE },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transformPerspective: REVEAL_PERSPECTIVE,
    transition: { type: "spring", stiffness: 120, damping: 20, mass: 0.9, transformPerspective: { duration: 0 } },
    transitionEnd: { transformPerspective: 0 },
  },
};

/** Spread onto any `m.*` element to give it the flip-in reveal */
export const reveal = {
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: 0.2 },
  variants: flipIn,
} as const;

/** Small mono caption, e.g. "// experience" */
export const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="sec-label">
    <span aria-hidden="true">//</span> {children}
  </p>
);

interface SectionHeaderProps {
  index: string;
  name: string;
  title: React.ReactNode;
  sub: React.ReactNode;
}

/** "02 ABOUT" + large display title + supporting line */
export const SectionHeader = ({ index, name, title, sub }: SectionHeaderProps) => (
  <m.header {...reveal} className="sec-head">
    <div>
      <p className="sec-index">
        <span>{index}</span> {name}
      </p>
      <h2 className="sec-title">{title}</h2>
    </div>
    <div className="sec-sub">{sub}</div>
  </m.header>
);
