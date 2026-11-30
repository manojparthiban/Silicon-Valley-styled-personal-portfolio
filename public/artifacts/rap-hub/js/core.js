/* Core: content registry, authoring helpers, reusable components, local store.
   Content files call HUB.page(id, fn), HUB.qs(topic, rows), HUB.assess(rows), HUB.diag(id, spec). */
(function () {
  'use strict';
  var esc = HL.esc;
  var HUB = window.HUB = {
    pages: [], byId: {}, questions: [], qById: {}, assessments: [], diagrams: {}, code: [], glossary: [], cur: null
  };

  /* ---------- local store (per-viewer conveniences; never required to render) ---------- */
  var mem = {};
  HUB.store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('raphub.' + k); if (v != null) return JSON.parse(v); } catch (e) { if (k in mem) return mem[k]; }
      return k in mem ? mem[k] : d;
    },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem('raphub.' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- authoring helpers (global short names used by data files) ---------- */
  var snipN = 0;
  window.C = function (lang, src, title, opt) {
    src = String(src).replace(/^\n+/, '').replace(/\s+$/, '');
    // de-indent common leading whitespace
    var lines = src.split('\n'), min = 99;
    lines.forEach(function (l) { if (l.trim()) { var m = l.match(/^ */)[0].length; if (m < min) min = m; } });
    if (min && min < 99) src = lines.map(function (l) { return l.slice(min); }).join('\n');
    var id = 's' + (++snipN);
    var pseudo = /pseudo/.test(lang);
    var label = pseudo ? 'Pseudocode' : ({ abap: 'ABAP', cds: 'CDS', bdef: 'BDEF', http: 'HTTP', json: 'JSON', text: 'Text' }[lang] || lang);
    if (title !== false) HUB.code.push({ id: id, lang: pseudo ? 'pseudo' : lang, title: title || (label + ' snippet'), src: src, page: HUB.cur });
    var hlLang = pseudo ? (lang.split(':')[1] || '') : lang;
    return '<div class="code' + (pseudo ? ' pseudo' : '') + '" id="' + id + '"><div class="ch"><span class="lang">' + esc(label) + '</span><span class="ttl">' +
      esc(title || '') + '</span><button type="button" data-copy="' + id + '">Copy</button></div><pre><code>' + HL.hl(src, hlLang) + '</code></pre></div>';
  };
  window.E = function (kind, text) {
    var map = { doc: 'Verified: ABAP Keyword Docs', rel: 'Release-dependent', obs: 'Observation', rec: 'Recommendation', op: 'S/4HANA on-premise', pce: 'S/4HANA Cloud Private', pub: 'S/4HANA Cloud Public', btp: 'BTP ABAP Environment', all: 'All RAP releases' };
    var cls = kind === 'obs' || kind === 'rec' ? 'obsv' : kind;
    return '<span class="env ' + cls + '" title="' + esc(map[kind] || kind) + '">' + esc(text || map[kind] || kind) + '</span>';
  };
  window.CO = function (kind, title, html) { return '<div class="co ' + kind + '"><b>' + title + '</b>' + html + '</div>'; };
  window.L = function (id, text) { return '<a href="#' + id + '" data-xref="' + id + '">' + (text || id) + '</a>'; };
  window.D = function (id) { return '<div data-dg="' + id + '"></div>'; };
  window.T = function (head, rows, cls) {
    var cell = function (c, tag) {
      c = c == null ? '' : String(c);
      var m = c.match(/^(y|n|m):(.*)$/s), k = '';
      if (m) { k = ' class="' + m[1] + '"'; c = m[2]; }
      return '<' + tag + k + '>' + c + '</' + tag + '>';
    };
    return '<div class="tw ' + (cls || '') + '"><table><thead><tr>' + head.map(function (h) { return cell(h, 'th'); }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return cell(c, i === 0 ? 'td' : 'td'); }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  window.UL = function (items) { return '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; };
  window.OL = function (items) { return '<ol>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ol>'; };
  window.KV = function (pairs) { return '<dl class="kv">' + pairs.map(function (p) { return '<dt>' + p[0] + '</dt><dd>' + p[1] + '</dd>'; }).join('') + '</dl>'; };

  /* ---------- registries ---------- */
  HUB.page = function (id, fn) {
    HUB.cur = id;
    var p = fn();
    p.id = id;
    p.sections = p.sections || [];
    HUB.pages.push(p); HUB.byId[id] = p;
    HUB.cur = null;
  };
  HUB.view = function (id, def) { def.id = id; def.view = true; HUB.byId[id] = def; };
  // rows: [lvl(1-4), diff(E|M|H), q, answer, explanation, code, followups('a | b'), wrong, evaluating]
  HUB.qs = function (topic, rows) {
    rows.forEach(function (r, i) {
      var q = { id: topic + '-' + (i + 1), t: topic, lvl: r[0], d: r[1], q: r[2], a: r[3], x: r[4] || '', c: r[5] || '', f: r[6] ? String(r[6]).split(' | ') : [], w: r[7] || '', e: r[8] || '' };
      HUB.questions.push(q); HUB.qById[q.id] = q;
    });
  };
  // rows: [topic, scenario, [options], correctIndex, explanation]
  HUB.assess = function (rows) {
    rows.forEach(function (r, i) { HUB.assessments.push({ id: 'a' + (HUB.assessments.length + 1), t: r[0], s: r[1], o: r[2], k: r[3], x: r[4] }); });
  };
  HUB.diag = function (id, spec) { spec.id = id; HUB.diagrams[id] = spec; };
  HUB.gloss = function (rows) { rows.forEach(function (r) { HUB.glossary.push({ term: r[0], page: r[1], desc: r[2] }); }); };

  HUB.levels = { 1: '3–4 yrs', 2: '4–6 yrs', 3: '6–8 yrs', 4: '8–10+ yrs' };
  HUB.diffs = { E: 'Easy', M: 'Medium', H: 'Hard' };

  /* ---------- components ---------- */
  HUB.ui = {};
  // question card (interview engine)
  HUB.ui.qcard = function (q, opt) {
    opt = opt || {};
    var S = HUB.store, done = (S.get('qdone', {}))[q.id], bm = (S.get('qbm', {}))[q.id];
    var page = HUB.byId[q.t];
    var h = '<article class="qc' + (done ? ' done' : '') + '" data-q="' + q.id + '">' +
      '<div class="qh"><div class="qq">' + esc(q.q) + '</div></div>' +
      '<div class="qm"><span class="lv">' + HUB.levels[q.lvl] + '</span><span class="lv d-' + q.d + '">' + HUB.diffs[q.d] + '</span>' +
      (page ? '<a class="chip" href="#' + q.t + '">' + esc(page.title) + '</a>' : '') + '</div>' +
      '<div class="qb">' +
      '<button type="button" data-act="ans" aria-pressed="' + (opt.open ? 'true' : 'false') + '">' + (opt.open ? 'Hide answer' : 'Show answer') + '</button>' +
      (q.f.length ? '<button type="button" data-act="fu" aria-pressed="false">Follow-ups (' + q.f.length + ')</button>' : '') +
      '<button type="button" data-act="bm" aria-pressed="' + (bm ? 'true' : 'false') + '">' + (bm ? 'Bookmarked' : 'Bookmark') + '</button>' +
      '<button type="button" data-act="done" aria-pressed="' + (done ? 'true' : 'false') + '">' + (done ? 'Done' : 'Mark done') + '</button>' +
      '</div>' +
      '<div class="ans"' + (opt.open ? '' : ' hidden') + '>' +
      '<h5>Expected answer</h5><p>' + q.a + '</p>' +
      (q.x ? '<h5>Explanation</h5><p>' + q.x + '</p>' : '') +
      (q.c ? C(q.c.lang || guessLang(q.c), q.c.src || q.c, 'Answer code', false) : '') +
      (q.w ? '<h5>Common wrong answer</h5><p class="wr">' + q.w + '</p>' : '') +
      (q.e ? '<h5>What the interviewer is evaluating</h5><p>' + q.e + '</p>' : '') +
      '</div>' +
      (q.f.length ? '<div class="ans fu" hidden><h5>Follow-up questions</h5><ol>' + q.f.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ol></div>' : '') +
      '</article>';
    return h;
  };
  function guessLang(src) {
    if (/^\s*(managed|unmanaged|projection|define behavior|strict)/m.test(src) && /behavior|lock master|persistent table/.test(src)) return 'bdef';
    if (/define (root )?view|annotate entity|@UI\.|@ObjectModel|projection on/i.test(src)) return 'cds';
    if (/^(GET|POST|PATCH|DELETE) /m.test(src)) return 'http';
    return 'abap';
  }
  HUB.guessLang = guessLang;
  // assessment card
  HUB.ui.acard = function (a, n) {
    var chosen = (HUB.store.get('assess', {}))[a.id];
    var answered = chosen != null;
    var page = HUB.byId[a.t];
    return '<article class="qc" data-a="' + a.id + '"><div class="qh"><div class="qq">' + (n ? n + '. ' : '') + esc(a.s) + '</div></div>' +
      '<div class="qm">' + (page ? '<a class="chip" href="#' + a.t + '">' + esc(page.title) + '</a>' : '') + '</div>' +
      '<div class="opts">' + a.o.map(function (o, i) {
        var cls = answered ? (i === a.k ? ' class="ok"' : (i === chosen ? ' class="no"' : '')) : '';
        return '<button type="button" data-opt="' + i + '"' + cls + (answered ? ' aria-disabled="true"' : '') + '>' + String.fromCharCode(65 + i) + '. ' + esc(o) + '</button>';
      }).join('') + '</div>' +
      '<div class="ans"' + (answered ? '' : ' hidden') + '><h5>' + (answered ? (chosen === a.k ? 'Correct' : 'Not quite: the answer is ' + String.fromCharCode(65 + a.k)) : '') + '</h5><p>' + a.x + '</p></div></article>';
  };

  /* ---------- toast ---------- */
  var tt;
  HUB.toast = function (msg) {
    var el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false; clearTimeout(tt); tt = setTimeout(function () { el.hidden = true; }, 1800);
  };
  HUB.copy = function (text, el) {
    var ok = function () { HUB.toast('Copied to clipboard'); };
    try {
      navigator.clipboard.writeText(text).then(ok, function () { fallback(); });
    } catch (e) { fallback(); }
    function fallback() {
      if (el) { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); HUB.toast('Selected: press Ctrl+C to copy'); }
    }
  };
  HUB.strip = function (html) { return String(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); };
})();
