/*
 * Shared by every artifact under /artifacts/. Load it in <head>, before the artifact's own scripts:
 *   <script src="/artifacts/portfolio-bridge.js"></script>
 *   <script src="/artifacts/portfolio-bridge.js" data-back="none"></script>   (artifact has its own back link)
 *
 * 1. Opens the artifact in the visitor's portfolio theme. It only sets data-theme on <html>;
 *    an artifact that saved its own theme choice applies it afterwards and wins.
 * 2. Adds a small "Portfolio" button, bottom-left, that returns to the Artifacts section.
 *    It renders in a shadow root so it never inherits or leaks styles.
 */
(function () {
  var me = document.currentScript;

  try {
    var t = localStorage.getItem("theme");
    if ((t === "light" || t === "dark") && !document.documentElement.hasAttribute("data-theme")) {
      document.documentElement.setAttribute("data-theme", t);
    }
  } catch (e) {}

  if (me && me.getAttribute("data-back") === "none") return;

  function mount() {
    var host = document.createElement("div");
    host.setAttribute("data-portfolio-back", "");
    // Low z-index on purpose: an artifact's own drawers, dialogs and toasts should cover it
    host.style.cssText = "position:fixed;z-index:35;left:max(14px,env(safe-area-inset-left,0px));bottom:max(14px,env(safe-area-inset-bottom,0px))";
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      "<style>" +
      "a{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 11px;border-radius:999px;" +
      "font:600 13px/1 Geist,Inter,system-ui,-apple-system,'Segoe UI',sans-serif;text-decoration:none;" +
      "color:#fff;background:rgba(18,24,38,.82);border:1px solid rgba(255,255,255,.16);" +
      "box-shadow:0 10px 28px -10px rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);" +
      "transition:transform .25s cubic-bezier(.22,1,.36,1),background-color .2s ease,opacity .3s ease}" +
      "a:hover{background:rgba(29,78,216,.92);transform:translateY(-2px)}" +
      "a:focus-visible{outline:2px solid #60a5fa;outline-offset:3px}" +
      "svg{width:16px;height:16px;flex:none}" +
      "a.dim{opacity:.35}a.dim:hover,a.dim:focus-visible{opacity:1}" +
      "@media (max-width:640px){a{width:38px;padding:0;justify-content:center}span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}" +
      "@media (prefers-reduced-motion:reduce){a{transition:none}}" +
      "</style>" +
      '<a href="/#artifacts" title="Back to Manoj Parthiban\'s portfolio">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>' +
      "<span>Portfolio</span></a>";
    document.body.appendChild(host);

    // Fade back while reading so it never sits on top of content; full strength on scroll up or hover
    var link = root.querySelector("a"), lastY = window.scrollY, ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (Math.abs(y - lastY) > 8) { link.classList.toggle("dim", y > lastY && y > 200); lastY = y; }
        ticking = false;
      });
    }, { passive: true });
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
