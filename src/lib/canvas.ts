/** Reads the theme's `--primary` ("210 90% 65%") as `hsl()` / `hsla()` strings canvas understands. */
export const readPrimary = (alpha = 1) => {
  const [h, s, l] = getComputedStyle(document.documentElement)
    .getPropertyValue("--primary")
    .trim()
    .split(/\s+/);
  return h ? `hsla(${h}, ${s}, ${l}, ${alpha})` : `hsla(212, 90%, 50%, ${alpha})`;
};

/**
 * Shared ~30fps clock for the hero's canvases. Each canvas redraw forces the
 * frosted-glass panes in front of it to be re-blurred, so the globe and the grid
 * floor redraw on the *same* frames (one re-blur, not two out of phase).
 * Returns the current slot; a loop draws when the slot changes.
 */
export const frameSlot = (now: number) => Math.floor(now / 33.34);
