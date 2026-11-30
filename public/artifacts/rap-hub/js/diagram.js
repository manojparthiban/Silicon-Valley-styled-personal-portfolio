/* Diagram component: renders HUB.diagrams specs to interactive SVG.
   spec = { title, sub, w, h, zones:[[x,y,w,h,label]], nodes:[[id,x,y,w,h,label,tip,link,kind]], edges:[[from,to,label,kind,via]] }
   kind: fw (framework), dev (your code), db, ui, ph (phase), err. Edge kind: '', 'dash', 'err'. */
(function () {
  'use strict';
  var esc = HL.esc;
  var KLAB = { fw: 'RAP framework', dev: 'Your code', db: 'Database / persistence', ui: 'UI / consumer', ph: 'Phase / step', err: 'Error path' };

  function clip(n, tx, ty) {
    var cx = n.x + n.w / 2, cy = n.y + n.h / 2, dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return [cx, cy];
    var sx = dx ? (n.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (n.h / 2) / Math.abs(dy) : Infinity, s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  }
  function render(spec) {
    var nodes = {}, W = spec.w || 900, H = spec.h || 400, uid = spec.id;
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(spec.title) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="ar-' + uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker>' +
      '<marker id="ae-' + uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--bad)"/></marker></defs>';
    (spec.zones || []).forEach(function (z) {
      o += '<g class="dzone"><rect x="' + z[0] + '" y="' + z[1] + '" width="' + z[2] + '" height="' + z[3] + '" rx="10"/><text x="' + (z[0] + 10) + '" y="' + (z[1] + 16) + '">' + esc(z[4]) + '</text></g>';
    });
    spec.nodes.forEach(function (n) { nodes[n[0]] = { id: n[0], x: n[1], y: n[2], w: n[3], h: n[4], label: n[5], tip: n[6], link: n[7], kind: n[8] || 'fw' }; });
    var eo = '';
    (spec.edges || []).forEach(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]]; if (!a || !b) return;
      var via = e[4] || [], pts = [];
      var first = via.length ? via[0] : [b.x + b.w / 2, b.y + b.h / 2];
      var last = via.length ? via[via.length - 1] : [a.x + a.w / 2, a.y + a.h / 2];
      pts.push(clip(a, first[0], first[1]));
      via.forEach(function (p) { pts.push(p); });
      pts.push(clip(b, last[0], last[1]));
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
      var cls = 'de' + (e[3] ? ' ' + e[3] : '');
      eo += '<g class="' + cls + '"><path d="' + d + '" marker-end="url(#' + (e[3] === 'err' ? 'ae-' : 'ar-') + uid + ')"/>';
      if (e[2]) {
        var mi = Math.floor((pts.length - 1) / 2), p1 = pts[mi], p2 = pts[mi + 1];
        var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, tw = e[2].length * 5.6 + 8;
        eo += '<rect x="' + (mx - tw / 2) + '" y="' + (my - 8) + '" width="' + tw + '" height="15" rx="3"/><text x="' + mx + '" y="' + (my + 3.5) + '" text-anchor="middle">' + esc(e[2]) + '</text>';
      }
      eo += '</g>';
    });
    o += eo;
    Object.keys(nodes).forEach(function (k) {
      var n = nodes[k], lines = String(n.label).split('\n');
      var lh = 15, total = lines.length * lh, y0 = n.y + n.h / 2 - total / 2 + 11;
      o += '<g class="dn k-' + n.kind + '" tabindex="0" role="button" data-tip="' + esc(n.tip || '') + '" data-link="' + esc(n.link || '') + '" aria-label="' + esc(lines.join(' ').replace(/~/g, '') + (n.tip ? ': ' + n.tip : '')) + '">' +
        '<rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="7"/>';
      lines.forEach(function (l, i) {
        var sub = l.charAt(0) === '~';
        o += '<text x="' + (n.x + n.w / 2) + '" y="' + (y0 + i * lh) + '" text-anchor="middle"' + (sub ? ' class="sub"' : ' font-weight="700"') + '>' + esc(sub ? l.slice(1) : l) + '</text>';
      });
      o += '</g>';
    });
    return o + '</svg>';
  }
  HUB.ui.diagram = function (id) {
    var spec = HUB.diagrams[id];
    if (!spec) return '<div class="empty">Diagram “' + esc(id) + '” is not defined.</div>';
    var kinds = {};
    spec.nodes.forEach(function (n) { kinds[n[8] || 'fw'] = 1; });
    return '<figure class="dg" id="dg-' + id + '" style="margin:16px 0"><div class="dh"><b>' + esc(spec.title) + '</b><small>Original illustration · hover or focus a box, click to open its topic</small></div>' +
      '<div class="dv">' + render(spec) + '</div>' +
      '<figcaption class="dl">' + Object.keys(kinds).map(function (k) { return '<span><i class="lg-' + k + '"></i>' + KLAB[k] + '</span>'; }).join('') +
      (spec.sub ? '<span style="flex-basis:100%">' + spec.sub + '</span>' : '') + '</figcaption></figure>';
  };

  /* tooltip + click handling (delegated once) */
  var tip;
  function showTip(g, ev) {
    var t = g.getAttribute('data-tip'); if (!t) return;
    if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    var link = g.getAttribute('data-link'), page = link && HUB.byId[link];
    tip.innerHTML = esc(t) + (page ? '<small>Click to open: ' + esc(page.title) + '</small>' : '');
    tip.hidden = false;
    var r = g.getBoundingClientRect(), x, y;
    if (ev && ev.clientX) { x = ev.clientX + 14; y = ev.clientY + 14; } else { x = r.left; y = r.bottom + 8; }
    var tw = Math.min(320, window.innerWidth - 24);
    if (x + tw > window.innerWidth - 12) x = Math.max(12, window.innerWidth - tw - 12);
    if (y + 120 > window.innerHeight) y = Math.max(12, r.top - 110);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { if (tip) tip.hidden = true; }
  document.addEventListener('pointermove', function (e) { var g = e.target.closest && e.target.closest('.dn'); if (g) showTip(g, e); else hideTip(); });
  document.addEventListener('focusin', function (e) { var g = e.target.closest && e.target.closest('.dn'); if (g) showTip(g); else hideTip(); });
  document.addEventListener('scroll', hideTip, true);
  function go(g) { var l = g.getAttribute('data-link'); if (l && HUB.byId[l]) { hideTip(); location.hash = l; } }
  document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.dn'); if (g) go(g); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.dn')) { e.preventDefault(); go(e.target.closest('.dn')); } });
})();
