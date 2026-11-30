/**
 * Page-wide ambient layer that sits behind every section: soft colour fields that
 * drift slowly, plus a film-grain veil. The frosted-glass surfaces above it
 * (cards, nav, chips) blur and tint whatever passes underneath, so this layer
 * is what gives the glass something to diffuse.
 *
 * Blobs are radial gradients (no `filter: blur`) and only animate `transform`,
 * so the drift stays on the compositor.
 */
const AmbientBackdrop = () => (
  <div className="ambient" aria-hidden="true">
    <div className="ambient__blob ambient__blob--a" />
    <div className="ambient__blob ambient__blob--b" />
    <div className="ambient__blob ambient__blob--c" />
    <div className="ambient__blob ambient__blob--d" />
    <div className="ambient__grain" />
  </div>
);

export default AmbientBackdrop;
