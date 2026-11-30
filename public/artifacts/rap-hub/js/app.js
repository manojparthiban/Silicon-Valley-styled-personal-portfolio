/* App: router, page template, sidebar, right rail, search, views, persistence UI. */
(function () {
  'use strict';
  var esc = HL.esc, S = HUB.store, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var GROUPS = ['Foundations', 'CDS Data Model', 'Behavior Definition & Pool', 'Runtime & Transaction', 'Business Logic', 'Service & UI', 'Operations', 'Advanced & Career'];
  var main = $('#main'), rail = $('#rail'), side = $('#side');
  var order = HUB.pages.slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
  var curId = null, pendingScroll = null;

  /* ---------- views ---------- */
  var VIEWS = {
    home: { title: 'Home', render: viewHome },
    interview: { title: 'Interview Engine', render: viewInterview },
    assessment: { title: 'Scenario Assessment', render: viewAssess },
    'code-library': { title: 'Code Library', render: viewCode },
    revise: { title: 'Quick Revision', render: viewRevise },
    'my-hub': { title: 'My Hub', render: viewMine }
  };
  Object.keys(VIEWS).forEach(function (k) { HUB.view(k, { title: VIEWS[k].title }); });

  /* ---------- theme ---------- */
  var th = S.get('theme', null);
  if (th) document.documentElement.setAttribute('data-theme', th);
  $('#themeBtn').addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var nx = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nx); S.set('theme', nx); HUB.toast(nx === 'dark' ? 'Dark theme' : 'Light theme');
  });

  /* ---------- sidebar ---------- */
  var mobile = function () { return matchMedia('(max-width: 860px)').matches; };
  if (S.get('sideOff', false) && !mobile()) document.body.classList.add('side-off');
  function syncSideBtn() {
    var open = mobile() ? document.body.classList.contains('side-open') : !document.body.classList.contains('side-off');
    $('#sideBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function toggleSide() {
    if (mobile()) document.body.classList.toggle('side-open');
    else { document.body.classList.toggle('side-off'); S.set('sideOff', document.body.classList.contains('side-off')); }
    syncSideBtn();
  }
  $('#sideBtn').addEventListener('click', toggleSide);
  $('#scrim').addEventListener('click', function () { document.body.classList.remove('side-open'); syncSideBtn(); });
  syncSideBtn();
  function buildSide() {
    var read = S.get('read', {}), h = '<input id="sideFilter" type="search" placeholder="Filter pages" aria-label="Filter pages">';
    h += '<h4>Workspace</h4>' +
      sl('home', '', 'Home') + sl('interview', '', 'Interview Engine (' + HUB.questions.length + ')') + sl('assessment', '', 'Scenario Assessment (' + HUB.assessments.length + ')') +
      sl('code-library', '', 'Code Library (' + HUB.code.length + ')') + sl('revise', '', 'Quick Revision') + sl('my-hub', '', 'My Hub: bookmarks & notes');
    GROUPS.forEach(function (g) {
      var ps = order.filter(function (p) { return p.group === g; }); if (!ps.length) return;
      h += '<h4>' + esc(g) + '</h4>' + ps.map(function (p) { return sl(p.id, p.n, p.title, (read[p.id] || 0) >= 0.92); }).join('');
    });
    side.innerHTML = h;
    $('#sideFilter').addEventListener('input', function () {
      var v = this.value.toLowerCase();
      $$('a', side).forEach(function (a) { a.hidden = v && a.textContent.toLowerCase().indexOf(v) < 0; });
      $$('h4', side).forEach(function (h4) { var n = h4.nextElementSibling, any = false; while (n && n.tagName === 'A') { if (!n.hidden) any = true; n = n.nextElementSibling; } h4.hidden = !any; });
    });
    markSide();
  }
  function sl(id, n, t, rd) { return '<a href="#' + id + '" data-id="' + id + '"><span class="num">' + esc(n) + '</span><span>' + esc(t) + '</span>' + (rd ? '<span class="rd" title="Read">✓</span>' : '') + '</a>'; }
  function markSide() { $$('a', side).forEach(function (a) { var on = a.getAttribute('data-id') === curId; a.classList.toggle('cur', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }

  /* ---------- router ---------- */
  function route() {
    var id = (location.hash || '').replace(/^#/, '') || 'home';
    var slash = id.indexOf('/');
    if (slash > 0) { if (!pendingScroll) pendingScroll = decodeURIComponent(id.slice(slash + 1)); id = id.slice(0, slash); }
    if (!HUB.byId[id]) id = 'home';
    var same = id === curId;
    curId = id;
    document.body.classList.remove('side-open'); syncSideBtn();
    if (!same) {
      if (VIEWS[id]) { VIEWS[id].render(); setRail(null); document.title = VIEWS[id].title + ' · SAP RAP Knowledge Hub'; }
      else { renderPage(HUB.byId[id]); document.title = HUB.byId[id].title + ' · SAP RAP Knowledge Hub'; }
      markSide();
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
    if (pendingScroll) { var el = document.getElementById(pendingScroll); pendingScroll = null; if (el) { openSec(el); setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 30); } }
    updateProgress();
  }
  HUB.goto = function (id, sec) {
    pendingScroll = sec || null;
    if (('#' + id) === location.hash || (id === 'home' && !location.hash)) route(); else location.hash = id;
  };
  window.addEventListener('hashchange', route);
  function neighbours() {
    var i = order.findIndex(function (p) { return p.id === curId; });
    if (i < 0) return { prev: null, next: curId === 'home' ? order[0] : null };
    return { prev: order[i - 1] || null, next: order[i + 1] || null };
  }
  $('#prevBtn').addEventListener('click', function () { var n = neighbours().prev; if (n) HUB.goto(n.id); else HUB.goto('home'); });
  $('#nextBtn').addEventListener('click', function () { var n = neighbours().next; if (n) HUB.goto(n.id); });

  /* ---------- page template ---------- */
  function meter(n, of) { var h = '<span class="meter" aria-label="' + n + ' of ' + of + '">'; for (var i = 1; i <= of; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return h + '</span>'; }
  function renderPage(p) {
    var nb = neighbours(), bms = S.get('bm', []);
    var h = '<div class="col">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Hub</a><span>›</span><span>' + esc(p.group) + '</span><span>›</span><span>' + esc(p.title) + '</span></nav>' +
      '<h1 class="ptitle"><span class="no">' + esc(p.n) + '</span>' + esc(p.title) + '</h1>' +
      '<p class="intro">' + p.intro + '</p>' +
      '<div class="metarow">' + (p.env || []).join(' ') + '</div>';
    var secs = p.sections.slice();
    var qs = HUB.questions.filter(function (q) { return q.t === p.id; });
    var tocItems = secs.map(function (s) { return [s.id, s.t]; });
    if (qs.length) tocItems.push(['interview-questions', 'Interview questions']);
    tocItems.push(['related-topics', 'Related topics'], ['sources', 'Sources'], ['my-notes', 'My notes']);
    h += '<details class="mtoc"><summary>On this page (' + tocItems.length + ')</summary><ol>' + tocItems.map(function (t) { return '<li><a href="#' + p.id + '" data-sec="' + t[0] + '">' + esc(t[1]) + '</a></li>'; }).join('') + '</ol></details>';
    secs.forEach(function (s) {
      var marked = bms.some(function (b) { return b.page === p.id && b.sec === s.id; });
      h += secHTML(s.id, s.t, s.h, s.wide, p.id, marked);
    });
    if (qs.length) {
      var qh = '<p>' + qs.length + ' questions for this topic. Practise all of them with filters in the ' + L('interview', 'Interview Engine') + '.</p>' +
        qs.slice(0, 8).map(function (q) { return HUB.ui.qcard(q); }).join('') +
        (qs.length > 8 ? '<p><button type="button" class="iconbtn" data-openinterview="' + p.id + '">Open all ' + qs.length + ' in the Interview Engine</button></p>' : '');
      h += secHTML('interview-questions', 'Interview questions', qh, true, p.id, false, true);
    }
    var rel = (p.related || []).map(function (r) { return HUB.byId[r]; }).filter(Boolean);
    h += secHTML('related-topics', 'Related topics', '<div class="grid">' + rel.map(function (r) { return '<a class="card" href="#' + r.id + '"><span class="cn">' + esc(r.n || '') + '</span><b>' + esc(r.title) + '</b><small>' + esc(HUB.strip(r.intro || '').slice(0, 110)) + '…</small></a>'; }).join('') + '</div>', true, p.id, false, true);
    h += secHTML('sources', 'Sources', '<ul class="src">' + (p.sources || []).map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>' + (s[2] ? ' <span style="color:var(--muted)">· ' + esc(s[2]) + '</span>' : '') + '</li>'; }).join('') + '</ul>' +
      '<p style="font-size:14px;color:var(--muted)">Tags: ' + E('doc', 'Verified') + ' checked against the ABAP Keyword Documentation (latest) or SAP Help during this build. ' + E('rel', 'Release-dependent') + ' availability differs by release; check the keyword documentation of your own release. ' + E('obs', 'Observation') + ' field experience or recommendation, not a documented guarantee.</p>', false, p.id, false, true);
    var note = (S.get('notes', {}))[p.id] || '';
    h += secHTML('my-notes', 'My notes', '<label for="note-' + p.id + '" style="font-size:14px;color:var(--muted)">Saved in this browser only. Export them from My Hub.</label><textarea class="notes" id="note-' + p.id + '" data-note="' + p.id + '">' + esc(note) + '</textarea>', false, p.id, false, true);
    h += '<nav class="pn" aria-label="Previous and next page">' +
      (nb.prev ? '<a href="#' + nb.prev.id + '"><small>Previous</small>' + esc(nb.prev.n + ' ' + nb.prev.title) + '</a>' : '<a href="#home"><small>Back to</small>Home</a>') +
      (nb.next ? '<a class="nx" href="#' + nb.next.id + '"><small>Next</small>' + esc(nb.next.n + ' ' + nb.next.title) + '</a>' : '') + '</nav></div>';
    main.innerHTML = h;
    mount(main);
    setRail(p, tocItems);
    var rec = S.get('recent', []).filter(function (x) { return x !== p.id; }); rec.unshift(p.id); S.set('recent', rec.slice(0, 12));
  }
  function secHTML(id, title, body, wide, pid, marked, auto) {
    return '<section class="sec" id="' + id + '" aria-labelledby="h-' + id + '"><div class="sech"><h2 id="h-' + id + '">' + esc(title) + '</h2>' +
      (auto ? '' : '<button type="button" data-bmsec="' + id + '" title="' + (marked ? 'Remove bookmark' : 'Bookmark this section') + '" aria-pressed="' + (marked ? 'true' : 'false') + '" aria-label="Bookmark section ' + esc(title) + '"><svg viewBox="0 0 24 24"' + (marked ? ' style="fill:currentColor"' : '') + '><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>') +
      '<button type="button" class="tog" data-tog="' + id + '" aria-expanded="true" aria-label="Collapse or expand section ' + esc(title) + '"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div>' +
      '<div class="secb' + (wide ? ' wide' : '') + '">' + body + '</div></section>';
  }
  function openSec(el) { var s = el.closest ? el.closest('section.sec') : null; if (s && s.classList.contains('closed')) { s.classList.remove('closed'); var b = $('.tog', s); if (b) b.setAttribute('aria-expanded', 'true'); } }
  function mount(root) {
    $$('[data-dg]', root).forEach(function (d) { d.outerHTML = HUB.ui.diagram(d.getAttribute('data-dg')); });
  }

  /* ---------- right rail ---------- */
  function setRail(p, toc) {
    if (!p) { rail.innerHTML = railMine(); return; }
    var favs = S.get('favs', []), read = (S.get('read', {}))[p.id] || 0;
    rail.innerHTML = '<h4>On this page</h4><ol class="toc">' + toc.map(function (t) { return '<li><a href="#' + p.id + '" data-sec="' + t[0] + '">' + esc(t[1]) + '</a></li>'; }).join('') + '</ol>' +
      '<h4>Interview relevance</h4>' + meter(p.ir || 3, 5) + '<div style="font-size:13px;color:var(--muted);margin-top:3px">' + esc(p.irNote || '') + '</div>' +
      '<h4>Difficulty</h4>' + meter(p.df || 3, 5) + '<div style="font-size:13px;color:var(--muted);margin-top:3px">' + esc(p.dfNote || '') + '</div>' +
      ((p.takeaways || []).length ? '<h4>Key takeaways</h4><ul class="tk">' + p.takeaways.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '') +
      ((p.concepts || []).length ? '<h4>Related concepts</h4><div class="chips">' + p.concepts.map(function (c) { return '<button type="button" class="chip" data-search="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' : '') +
      '<h4>This page</h4><div class="acts">' +
      '<button type="button" class="iconbtn" data-fav="' + p.id + '" aria-pressed="' + (favs.indexOf(p.id) >= 0) + '">' + (favs.indexOf(p.id) >= 0 ? '★ Favourite' : '☆ Add to favourites') + '</button>' +
      '<button type="button" class="iconbtn" data-read="' + p.id + '">' + (read >= 0.92 ? '✓ Read · mark unread' : 'Mark as read') + '</button></div>';
    spy();
  }
  function railMine() {
    var rec = S.get('recent', []).map(function (id) { return HUB.byId[id]; }).filter(Boolean).slice(0, 8);
    return '<h4>Recently visited</h4>' + (rec.length ? '<ul class="tk">' + rec.map(function (p) { return '<li><a href="#' + p.id + '">' + esc(p.n + ' ' + p.title) + '</a></li>'; }).join('') + '</ul>' : '<p class="empty">Pages you open appear here.</p>') +
      '<h4>Keyboard</h4><ul class="tk"><li><kbd>/</kbd> search</li><li><kbd>[</kbd> toggle sidebar</li><li><kbd>Esc</kbd> close search</li></ul>';
  }
  function spy() {
    var links = $$('.rail .toc a'); if (!links.length) return;
    var best = null;
    $$('section.sec', main).forEach(function (s) { if (s.getBoundingClientRect().top < 140) best = s.id; });
    links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-sec') === best); });
  }

  /* ---------- reading progress ---------- */
  function updateProgress() {
    var d = document.documentElement, max = d.scrollHeight - innerHeight, pct = max > 0 ? Math.min(1, scrollY / max) : 1;
    $('#prog').style.width = (pct * 100).toFixed(1) + '%';
    if (HUB.byId[curId] && !VIEWS[curId]) {
      var r = S.get('read', {});
      if ((r[curId] || 0) < pct) { var was = r[curId] || 0; r[curId] = Math.round(pct * 100) / 100; S.set('read', r); if (was < 0.92 && pct >= 0.92) buildSide(); }
    }
  }
  var raf = 0;
  window.addEventListener('scroll', function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; updateProgress(); spy(); }); }, { passive: true });

  /* ---------- delegated interactions ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button, a') : null; if (!t) return;
    var v;
    if ((v = t.getAttribute('data-copy'))) { var pre = $('#' + v + ' pre'); HUB.copy(pre.textContent, pre); return; }
    if ((v = t.getAttribute('data-sec'))) { e.preventDefault(); var el = document.getElementById(v); if (el) { openSec(el); el.scrollIntoView({ block: 'start' }); } $$('.mtoc').forEach(function (d) { d.open = false; }); return; }
    if ((v = t.getAttribute('data-tog'))) { var s = document.getElementById(v); s.classList.toggle('closed'); t.setAttribute('aria-expanded', s.classList.contains('closed') ? 'false' : 'true'); return; }
    if ((v = t.getAttribute('data-bmsec'))) { toggleBm(curId, v, t); return; }
    if ((v = t.getAttribute('data-fav'))) { var f = S.get('favs', []), i = f.indexOf(v); if (i >= 0) f.splice(i, 1); else f.push(v); S.set('favs', f); HUB.toast(i >= 0 ? 'Removed from favourites' : 'Added to favourites'); setRail(HUB.byId[v], railToc()); return; }
    if ((v = t.getAttribute('data-read'))) { var r = S.get('read', {}); r[v] = (r[v] || 0) >= 0.92 ? 0 : 1; S.set('read', r); buildSide(); setRail(HUB.byId[v], railToc()); return; }
    if ((v = t.getAttribute('data-search'))) { var q = $('#q'); q.value = v; q.focus(); doSearch(); return; }
    if ((v = t.getAttribute('data-openinterview'))) { iv.topic = v; iv.page = 0; HUB.goto('interview'); return; }
    var card = t.closest('.qc');
    if (card && (v = t.getAttribute('data-act'))) { qAct(card, v, t); return; }
    if (card && t.hasAttribute('data-opt')) { aAct(card, +t.getAttribute('data-opt')); return; }
    if (t.tagName === 'A' && t.getAttribute('href') === location.hash && !t.hasAttribute('data-sec')) { window.scrollTo(0, 0); }
  });
  function railToc() { return $$('.rail .toc a').map(function (a) { return [a.getAttribute('data-sec'), a.textContent]; }); }
  document.addEventListener('input', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-note'); if (!id) return;
    var n = S.get('notes', {}); if (e.target.value.trim()) n[id] = e.target.value; else delete n[id]; S.set('notes', n);
  });
  function toggleBm(pid, sid, btn) {
    var b = S.get('bm', []), i = b.findIndex(function (x) { return x.page === pid && x.sec === sid; });
    if (i >= 0) b.splice(i, 1); else { var sec = HUB.byId[pid].sections.find(function (s) { return s.id === sid; }); b.push({ page: pid, sec: sid, label: sec ? sec.t : sid }); }
    S.set('bm', b);
    var on = i < 0; btn.setAttribute('aria-pressed', on); $('svg', btn).style.fill = on ? 'currentColor' : ''; HUB.toast(on ? 'Section bookmarked' : 'Bookmark removed');
  }
  function qAct(card, act, btn) {
    var id = card.getAttribute('data-q');
    if (act === 'ans') { var a = $('.ans:not(.fu)', card), open = a.hidden; a.hidden = !open; btn.setAttribute('aria-pressed', open); btn.textContent = open ? 'Hide answer' : 'Show answer'; }
    if (act === 'fu') { var f = $('.fu', card), o = f.hidden; f.hidden = !o; btn.setAttribute('aria-pressed', o); }
    if (act === 'bm' || act === 'done') {
      var key = act === 'bm' ? 'qbm' : 'qdone', m = S.get(key, {}), on = !m[id];
      if (on) m[id] = 1; else delete m[id]; S.set(key, m);
      btn.setAttribute('aria-pressed', on);
      btn.textContent = act === 'bm' ? (on ? 'Bookmarked' : 'Bookmark') : (on ? 'Done' : 'Mark done');
      if (act === 'done') card.classList.toggle('done', on);
      if (curId === 'interview') ivCount();
    }
  }
  function aAct(card, i) {
    var id = card.getAttribute('data-a'), m = S.get('assess', {}); if (m[id] != null) return;
    m[id] = i; S.set('assess', m);
    var a = HUB.assessments.find(function (x) { return x.id === id; });
    var n = card.querySelector('.qq').textContent.match(/^(\d+)\./);
    card.outerHTML = HUB.ui.acard(a, n ? n[1] : '');
    if (curId === 'assessment') asScore();
  }

  /* ---------- search ---------- */
  var IDX = null;
  function buildIndex() {
    IDX = [];
    HUB.pages.forEach(function (p) {
      IDX.push({ k: 'Pages', t: p.n + ' ' + p.title, s: HUB.strip(p.intro), id: p.id, txt: (p.title + ' ' + (p.keywords || []).join(' ') + ' ' + (p.concepts || []).join(' ')).toLowerCase(), w: 12 });
      p.sections.forEach(function (s) { IDX.push({ k: 'Sections', t: s.t, s: p.title, id: p.id, sec: s.id, txt: (s.t + ' ' + HUB.strip(s.h)).toLowerCase(), tl: s.t.toLowerCase(), w: 3 }); });
    });
    HUB.glossary.forEach(function (g) { IDX.push({ k: 'Keywords, methods & annotations', t: g.term, s: g.desc, id: g.page, txt: (g.term + ' ' + g.desc).toLowerCase(), tl: g.term.toLowerCase(), w: 9 }); });
    HUB.code.forEach(function (c) { var p = HUB.byId[c.page]; IDX.push({ k: 'Code', t: c.title, s: (p ? p.title : '') + ' · ' + c.lang.toUpperCase(), id: c.page, sec: c.id, txt: (c.title + ' ' + c.src).toLowerCase(), tl: c.title.toLowerCase(), w: 2 }); });
    HUB.questions.forEach(function (q) { IDX.push({ k: 'Interview questions', t: q.q, s: (HUB.byId[q.t] || {}).title || '', id: 'interview', qid: q.id, txt: (q.q + ' ' + HUB.strip(q.a)).toLowerCase(), tl: q.q.toLowerCase(), w: 1 }); });
  }
  var hits = [], sel = -1;
  function doSearch() {
    var v = $('#q').value.trim().toLowerCase(), box = $('#results');
    if (!v) { box.hidden = true; return; }
    if (!IDX) buildIndex();
    var terms = v.split(/\s+/).filter(Boolean);
    var scored = [];
    IDX.forEach(function (e) {
      var sc = 0;
      for (var i = 0; i < terms.length; i++) { if (e.txt.indexOf(terms[i]) < 0) return; }
      var tl = (e.tl || e.t.toLowerCase());
      if (tl === v) sc += 30; else if (tl.indexOf(v) === 0) sc += 18; else if (tl.indexOf(v) >= 0) sc += 10;
      terms.forEach(function (t) { if (tl.indexOf(t) >= 0) sc += 3; });
      scored.push([sc + e.w, e]);
    });
    scored.sort(function (a, b) { return b[0] - a[0]; });
    var groups = {}, total = 0;
    scored.forEach(function (s) { var g = s[1].k; groups[g] = groups[g] || []; if (groups[g].length < 6 && total < 30) { groups[g].push(s[1]); total++; } });
    hits = [];
    var order2 = ['Keywords, methods & annotations', 'Pages', 'Sections', 'Code', 'Interview questions'];
    var h = '';
    order2.forEach(function (g) {
      if (!groups[g]) return;
      h += '<div class="grp">' + g + '</div>';
      groups[g].forEach(function (e) { hits.push(e); h += '<a href="#' + e.id + '" role="option" data-hit="' + (hits.length - 1) + '">' + mark(e.t, terms) + '<small>' + esc(e.s || '') + '</small></a>'; });
    });
    box.innerHTML = h || '<div class="empty">No matches for “' + esc(v) + '”. Try a method name such as <code>adjust_numbers</code> or an annotation such as <code>@UI.lineItem</code>.</div>';
    box.hidden = false; sel = -1;
  }
  function mark(t, terms) {
    var s = esc(t.length > 120 ? t.slice(0, 117) + '…' : t);
    terms.forEach(function (w) { if (w.length > 1) s = s.replace(new RegExp('(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return s;
  }
  function openHit(e) {
    $('#results').hidden = true; $('#q').blur();
    if (e.qid) { iv = { lvl: '', topic: '', diff: '', st: '', txt: '', page: 0, open: false, only: e.qid }; HUB.goto('interview'); return; }
    HUB.goto(e.id, e.sec || null);
  }
  $('#q').addEventListener('input', doSearch);
  $('#q').addEventListener('focus', function () { if (this.value) doSearch(); });
  $('#q').addEventListener('keydown', function (e) {
    var links = $$('#results a');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!links.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach(function (a, i) { a.classList.toggle('on', i === sel); }); links[sel].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); var i = sel >= 0 ? sel : 0; if (hits[i]) openHit(hits[i]); }
    else if (e.key === 'Escape') { $('#results').hidden = true; this.blur(); }
  });
  $('#results').addEventListener('click', function (e) { var a = e.target.closest('a[data-hit]'); if (a) { e.preventDefault(); openHit(hits[+a.getAttribute('data-hit')]); } });
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.search')) $('#results').hidden = true; });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if (typing) return;
    if (e.key === '/') { e.preventDefault(); $('#q').focus(); }
    else if (e.key === '[') toggleSide();
    else if (e.key === 'Escape') { document.body.classList.remove('side-open'); syncSideBtn(); }
  });

  /* ---------- Home ---------- */
  function viewHome() {
    var read = S.get('read', {}), nRead = order.filter(function (p) { return (read[p.id] || 0) >= 0.92; }).length;
    var qd = Object.keys(S.get('qdone', {})).length, rec = S.get('recent', []).map(function (i) { return HUB.byId[i]; }).filter(function (p) { return p && !p.view; }).slice(0, 4);
    var h = '<div class="col"><div class="hero"><h1>SAP RAP Knowledge Hub</h1>' +
      '<p class="intro" style="margin:0">An advanced reference, implementation guide, debugging manual and interview-prep workspace for ABAP developers who already know RAP basics. Every page states which statements were checked against the ABAP Keyword Documentation and which depend on your release.</p>' +
      '<div class="stats"><span><b>' + order.length + '</b>topic pages</span><span><b>' + Object.keys(HUB.diagrams).length + '</b>interactive diagrams</span><span><b>' + HUB.questions.length + '</b>interview questions</span><span><b>' + HUB.assessments.length + '</b>scenario assessments</span><span><b>' + HUB.code.length + '</b>code snippets</span>' +
      '<span><b>' + nRead + '/' + order.length + '</b>pages read</span><span><b>' + qd + '</b>questions done</span></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px"><a class="iconbtn" href="#rap-architecture">Start at 01 RAP Architecture</a><a class="iconbtn" href="#interview">Open the Interview Engine</a><a class="iconbtn" href="#revise">Quick revision</a><button type="button" class="iconbtn" id="dlFull">Download offline reference (.html)</button></div></div>';
    if (rec.length) h += '<h2 style="font-size:20px">Continue reading</h2><div class="grid">' + rec.map(cardP).join('') + '</div>';
    GROUPS.forEach(function (g) {
      var ps = order.filter(function (p) { return p.group === g; }); if (!ps.length) return;
      h += '<h2 style="font-size:20px;margin-top:24px">' + esc(g) + '</h2><div class="grid">' + ps.map(cardP).join('') + '</div>';
    });
    h += '</div>';
    main.innerHTML = h;
    $('#dlFull').addEventListener('click', downloadRef);
  }
  function cardP(p) { var r = (S.get('read', {}))[p.id] || 0; return '<a class="card" href="#' + p.id + '"><span class="cn">' + esc(p.n) + (r >= 0.92 ? ' · read' : r > 0.05 ? ' · ' + Math.round(r * 100) + '%' : '') + '</span><b>' + esc(p.title) + '</b><small>' + esc(HUB.strip(p.intro).slice(0, 120)) + '…</small></a>'; }

  /* ---------- Interview engine ---------- */
  var iv = S.get('ivFilter', { lvl: '', topic: '', diff: '', st: '', txt: '', page: 0, open: false });
  var PER = 20;
  function ivList() {
    var bm = S.get('qbm', {}), dn = S.get('qdone', {}), t = (iv.txt || '').toLowerCase();
    return HUB.questions.filter(function (q) {
      if (iv.only) return q.id === iv.only;
      if (iv.lvl && String(q.lvl) !== iv.lvl) return false;
      if (iv.topic && q.t !== iv.topic) return false;
      if (iv.diff && q.d !== iv.diff) return false;
      if (iv.st === 'bm' && !bm[q.id]) return false;
      if (iv.st === 'done' && !dn[q.id]) return false;
      if (iv.st === 'todo' && dn[q.id]) return false;
      if (t && (q.q + ' ' + q.a + ' ' + q.f.join(' ')).toLowerCase().indexOf(t) < 0) return false;
      return true;
    });
  }
  function opt(v, l, cur) { return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; }
  function viewInterview() {
    var topics = order.filter(function (p) { return HUB.questions.some(function (q) { return q.t === p.id; }); });
    var h = '<div class="col"><nav class="crumbs"><a href="#home">Hub</a><span>›</span><span>Interview Engine</span></nav><h1 class="ptitle">Interview Engine</h1>' +
      '<p class="intro">' + HUB.questions.length + ' questions across four experience bands. Each card holds the expected answer, the reasoning, code where it helps, follow-ups, the wrong answer interviewers hear most, and what the question is really testing.</p>' +
      '<div class="qtools">' +
      '<label class="sr" for="ivL" hidden>Level</label><select id="ivL" aria-label="Experience level">' + opt('', 'All levels', iv.lvl) + [1, 2, 3, 4].map(function (l) { return opt(l, HUB.levels[l], iv.lvl); }).join('') + '</select>' +
      '<select id="ivT" aria-label="Topic">' + opt('', 'All topics', iv.topic) + topics.map(function (p) { return opt(p.id, p.n + ' ' + p.title, iv.topic); }).join('') + '</select>' +
      '<select id="ivD" aria-label="Difficulty">' + opt('', 'Any difficulty', iv.diff) + ['E', 'M', 'H'].map(function (d) { return opt(d, HUB.diffs[d], iv.diff); }).join('') + '</select>' +
      '<select id="ivS" aria-label="Status">' + opt('', 'All', iv.st) + opt('todo', 'Not done', iv.st) + opt('done', 'Done', iv.st) + opt('bm', 'Bookmarked', iv.st) + '</select>' +
      '<input id="ivX" type="search" placeholder="Filter text" aria-label="Filter question text" value="' + esc(iv.txt || '') + '">' +
      '<button type="button" class="iconbtn" id="ivOpen" aria-pressed="' + (iv.open ? 'true' : 'false') + '">' + (iv.open ? 'Hide all answers' : 'Show all answers') + '</button>' +
      '<button type="button" class="iconbtn" id="ivRand">Random question</button>' +
      '<span class="cnt" id="ivCnt"></span></div><div id="ivBody"></div></div>';
    main.innerHTML = h;
    var upd = function () { iv.lvl = $('#ivL').value; iv.topic = $('#ivT').value; iv.diff = $('#ivD').value; iv.st = $('#ivS').value; iv.txt = $('#ivX').value; iv.page = 0; iv.only = null; S.set('ivFilter', iv); ivBody(); };
    ['#ivL', '#ivT', '#ivD', '#ivS'].forEach(function (s) { $(s).addEventListener('change', upd); });
    $('#ivX').addEventListener('input', upd);
    $('#ivOpen').addEventListener('click', function () { iv.open = !iv.open; S.set('ivFilter', iv); this.textContent = iv.open ? 'Hide all answers' : 'Show all answers'; this.setAttribute('aria-pressed', iv.open); ivBody(); });
    $('#ivRand').addEventListener('click', function () { var l = ivList(); if (!l.length) return; var q = l[Math.floor(Math.random() * l.length)]; $('#ivBody').innerHTML = '<p><button type="button" class="iconbtn" id="ivBack">Back to the filtered list</button></p>' + HUB.ui.qcard(q); $('#ivBack').addEventListener('click', ivBody); });
    ivBody();
  }
  function ivCount() { var l = ivList(), dn = S.get('qdone', {}); $('#ivCnt').textContent = l.length + ' shown · ' + l.filter(function (q) { return dn[q.id]; }).length + ' done'; }
  function ivBody() {
    var l = ivList(), pages = Math.max(1, Math.ceil(l.length / PER)); if (iv.page >= pages) iv.page = pages - 1;
    var slice = l.slice(iv.page * PER, iv.page * PER + PER);
    var pager = '<div class="pager"><button type="button" data-pg="-1"' + (iv.page ? '' : ' disabled') + '>Previous</button><span>Page ' + (iv.page + 1) + ' of ' + pages + '</span><button type="button" data-pg="1"' + (iv.page < pages - 1 ? '' : ' disabled') + '>Next</button></div>';
    $('#ivBody').innerHTML = (iv.only ? '<p><button type="button" class="iconbtn" id="ivAll">Show all questions</button></p>' : '') +
      (slice.length ? slice.map(function (q) { return HUB.ui.qcard(q, { open: iv.open }); }).join('') + pager : '<p class="empty">No questions match these filters. Clear the status or text filter to see more.</p>');
    $$('[data-pg]', $('#ivBody')).forEach(function (b) { b.addEventListener('click', function () { iv.page += +b.getAttribute('data-pg'); ivBody(); $('.qtools').scrollIntoView({ block: 'start' }); }); });
    if ($('#ivAll')) $('#ivAll').addEventListener('click', function () { iv.only = null; ivBody(); });
    ivCount();
  }

  /* ---------- Assessment ---------- */
  var asTopic = '';
  function viewAssess() {
    var topics = order.filter(function (p) { return HUB.assessments.some(function (a) { return a.t === p.id; }); });
    main.innerHTML = '<div class="col"><nav class="crumbs"><a href="#home">Hub</a><span>›</span><span>Scenario Assessment</span></nav><h1 class="ptitle">Scenario Assessment</h1>' +
      '<p class="intro">' + HUB.assessments.length + ' scenario questions with one best answer each. Pick an option to see the reasoning. Your answers stay in this browser.</p>' +
      '<div class="qtools"><select id="asT" aria-label="Topic">' + opt('', 'All topics', asTopic) + topics.map(function (p) { return opt(p.id, p.n + ' ' + p.title, asTopic); }).join('') + '</select>' +
      '<button type="button" class="iconbtn" id="asReset">Reset my answers</button><span class="cnt" id="asCnt"></span></div><div id="asBody"></div></div>';
    $('#asT').addEventListener('change', function () { asTopic = this.value; asBody(); });
    $('#asReset').addEventListener('click', function () { if (this.dataset.armed) { S.set('assess', {}); asBody(); this.textContent = 'Reset my answers'; delete this.dataset.armed; HUB.toast('Answers cleared'); } else { this.dataset.armed = 1; this.textContent = 'Click again to clear all answers'; } });
    asBody();
  }
  function asBody() {
    var l = HUB.assessments.filter(function (a) { return !asTopic || a.t === asTopic; });
    $('#asBody').innerHTML = l.map(function (a, i) { return HUB.ui.acard(a, i + 1); }).join('');
    asScore();
  }
  function asScore() {
    var m = S.get('assess', {}), l = HUB.assessments.filter(function (a) { return !asTopic || a.t === asTopic; });
    var ans = l.filter(function (a) { return m[a.id] != null; }), ok = ans.filter(function (a) { return m[a.id] === a.k; });
    $('#asCnt').textContent = ok.length + ' correct of ' + ans.length + ' answered · ' + l.length + ' total';
  }

  /* ---------- Code library ---------- */
  function viewCode() {
    var langs = {}; HUB.code.forEach(function (c) { langs[c.lang] = 1; });
    main.innerHTML = '<div class="col"><nav class="crumbs"><a href="#home">Hub</a><span>›</span><span>Code Library</span></nav><h1 class="ptitle">Code Library</h1>' +
      '<p class="intro">Every titled CDS, BDEF, ABAP and HTTP example from the topic pages in one searchable list. Blocks labelled Pseudocode are not compilable and say so.</p>' +
      '<div class="qtools"><select id="clL" aria-label="Language">' + opt('', 'All languages', '') + Object.keys(langs).sort().map(function (l) { return opt(l, l.toUpperCase(), ''); }).join('') + '</select>' +
      '<input id="clX" type="search" placeholder="Filter by title or code text, e.g. adjust_numbers" aria-label="Filter code"><span class="cnt" id="clCnt"></span></div><div id="clBody"></div></div>';
    var run = function () {
      var lg = $('#clL').value, x = $('#clX').value.toLowerCase();
      var l = HUB.code.filter(function (c) { return (!lg || c.lang === lg) && (!x || (c.title + ' ' + c.src).toLowerCase().indexOf(x) >= 0); });
      $('#clCnt').textContent = l.length + ' snippets';
      $('#clBody').innerHTML = l.slice(0, 60).map(function (c) { var p = HUB.byId[c.page]; return '<div style="margin-top:18px"><a class="chip" href="#' + c.page + '">' + esc(p ? p.n + ' ' + p.title : c.page) + '</a>' + C(c.lang === 'pseudo' ? 'pseudo' : c.lang, c.src, c.title, false) + '</div>'; }).join('') +
        (l.length > 60 ? '<p class="empty">Showing 60 of ' + l.length + '. Narrow the filter to see the rest.</p>' : '');
    };
    $('#clL').addEventListener('change', run); $('#clX').addEventListener('input', run); run();
  }

  /* ---------- Quick revision ---------- */
  var fc = { topic: '', cur: null, shown: false };
  function viewRevise() {
    var h = '<div class="col"><nav class="crumbs"><a href="#home">Hub</a><span>›</span><span>Quick Revision</span></nav><h1 class="ptitle">Quick Revision</h1>' +
      '<p class="intro">Flashcards from the interview bank, then every page’s key takeaways on one screen. Use it the evening before an interview.</p>' +
      '<div class="qtools"><select id="fcT" aria-label="Flashcard topic">' + opt('', 'All topics', fc.topic) + order.map(function (p) { return opt(p.id, p.n + ' ' + p.title, fc.topic); }).join('') + '</select>' +
      '<button type="button" class="iconbtn" id="fcNext">Next card</button><button type="button" class="iconbtn" id="fcShow">Reveal answer</button><button type="button" class="iconbtn" id="fcDone">Mark done</button>' +
      '<button type="button" class="iconbtn" id="dlFull2">Download offline reference (.html)</button></div><div class="flash" id="fc" aria-live="polite"></div>' +
      '<h2 style="font-size:22px;margin-top:28px">Key takeaways by page</h2>';
    order.forEach(function (p) { h += '<h3 style="font-size:17px;margin:18px 0 4px"><a href="#' + p.id + '">' + esc(p.n + ' ' + p.title) + '</a></h3><ul>' + (p.takeaways || []).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; });
    main.innerHTML = h + '</div>';
    var pick = function () { var l = HUB.questions.filter(function (q) { return !fc.topic || q.t === fc.topic; }); var dn = S.get('qdone', {}); var todo = l.filter(function (q) { return !dn[q.id]; }); var src = todo.length ? todo : l; fc.cur = src[Math.floor(Math.random() * src.length)] || null; fc.shown = false; drawFc(); };
    $('#fcT').addEventListener('change', function () { fc.topic = this.value; pick(); });
    $('#fcNext').addEventListener('click', pick);
    $('#fcShow').addEventListener('click', function () { fc.shown = !fc.shown; drawFc(); });
    $('#fcDone').addEventListener('click', function () { if (!fc.cur) return; var m = S.get('qdone', {}); m[fc.cur.id] = 1; S.set('qdone', m); HUB.toast('Marked done'); pick(); });
    $('#dlFull2').addEventListener('click', downloadRef);
    pick();
  }
  function drawFc() {
    var q = fc.cur, el = $('#fc');
    if (!q) { el.innerHTML = '<p class="empty">No questions for this topic yet.</p>'; return; }
    $('#fcShow').textContent = fc.shown ? 'Hide answer' : 'Reveal answer';
    el.innerHTML = '<div class="qm" style="margin-bottom:8px"><span class="lv">' + HUB.levels[q.lvl] + '</span><span class="lv d-' + q.d + '">' + HUB.diffs[q.d] + '</span><a class="chip" href="#' + q.t + '">' + esc((HUB.byId[q.t] || {}).title || '') + '</a></div><div class="fq">' + esc(q.q) + '</div>' +
      (fc.shown ? '<div style="margin-top:12px">' + q.a + (q.x ? '<p style="color:var(--muted)">' + q.x + '</p>' : '') + '</div>' : '<p style="color:var(--muted);margin-top:12px">Answer it out loud first, then reveal.</p>');
  }

  /* ---------- My hub ---------- */
  function viewMine() {
    var favs = S.get('favs', []).map(function (i) { return HUB.byId[i]; }).filter(Boolean);
    var bm = S.get('bm', []), qb = Object.keys(S.get('qbm', {})).map(function (i) { return HUB.qById[i]; }).filter(Boolean);
    var notes = S.get('notes', {}), read = S.get('read', {});
    var h = '<div class="col"><nav class="crumbs"><a href="#home">Hub</a><span>›</span><span>My Hub</span></nav><h1 class="ptitle">My Hub</h1>' +
      '<p class="intro">Favourites, bookmarks, notes and reading progress. They live in this browser only, so export your notes if you switch devices.</p>' +
      '<h2 style="font-size:20px">Favourite pages</h2>' + (favs.length ? '<div class="grid">' + favs.map(cardP).join('') + '</div>' : '<p class="empty">Use “Add to favourites” in a page’s right rail.</p>') +
      '<h2 style="font-size:20px">Bookmarked sections</h2>' + (bm.length ? '<ul>' + bm.map(function (b, i) { var p = HUB.byId[b.page]; return p ? '<li><a href="#' + b.page + '" data-bmgo="' + i + '">' + esc(p.n + ' ' + p.title + ' › ' + b.label) + '</a></li>' : ''; }).join('') + '</ul>' : '<p class="empty">Use the bookmark icon beside any section heading.</p>') +
      '<h2 style="font-size:20px">Bookmarked questions (' + qb.length + ')</h2>' + (qb.length ? qb.map(function (q) { return HUB.ui.qcard(q); }).join('') : '<p class="empty">Bookmark questions in the Interview Engine.</p>') +
      '<h2 style="font-size:20px">Notes</h2>' + (Object.keys(notes).length ? Object.keys(notes).map(function (k) { var p = HUB.byId[k]; return p ? '<h3 style="font-size:16px"><a href="#' + k + '">' + esc(p.n + ' ' + p.title) + '</a></h3><p style="white-space:pre-wrap">' + esc(notes[k]) + '</p>' : ''; }).join('') : '<p class="empty">Each page ends with a notes box.</p>') +
      '<div class="qtools"><button type="button" class="iconbtn" id="exNotes">Copy notes and progress as JSON</button><button type="button" class="iconbtn" id="dlNotes">Download notes (.json)</button></div>' +
      '<label for="imNotes" style="font-size:14px;color:var(--muted)">Import: paste JSON exported from this hub, then press Import.</label><textarea class="notes" id="imNotes" style="min-height:80px"></textarea><p><button type="button" class="iconbtn" id="imBtn">Import</button></p>' +
      '<h2 style="font-size:20px">Reading progress</h2><div class="tw"><table><thead><tr><th>Page</th><th>Progress</th></tr></thead><tbody>' + order.map(function (p) { return '<tr><td><a href="#' + p.id + '">' + esc(p.n + ' ' + p.title) + '</a></td><td>' + Math.round((read[p.id] || 0) * 100) + '%</td></tr>'; }).join('') + '</tbody></table></div></div>';
    main.innerHTML = h;
    var payload = function () { return JSON.stringify({ hub: 'sap-rap-knowledge-hub', notes: S.get('notes', {}), favs: S.get('favs', []), bm: S.get('bm', []), qbm: S.get('qbm', {}), qdone: S.get('qdone', {}), read: S.get('read', {}) }, null, 2); };
    $('#exNotes').addEventListener('click', function () { HUB.copy(payload()); });
    $('#dlNotes').addEventListener('click', function () { save('rap-hub-notes.json', payload()); });
    $('#imBtn').addEventListener('click', function () {
      try { var o = JSON.parse($('#imNotes').value); ['notes', 'favs', 'bm', 'qbm', 'qdone', 'read'].forEach(function (k) { if (o[k]) S.set(k, o[k]); }); HUB.toast('Imported'); buildSide(); viewMine(); }
      catch (e) { HUB.toast('That text is not valid JSON from this hub'); }
    });
    $$('[data-bmgo]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var b = bm[+a.getAttribute('data-bmgo')]; HUB.goto(b.page, b.sec); }); });
  }

  /* ---------- downloads ---------- */
  var dlNs;
  function getDl() {
    if (dlNs !== undefined) return Promise.resolve(dlNs);
    if (!window.claude || !window.claude.use) { dlNs = null; return Promise.resolve(null); }
    return window.claude.use('downloads').then(function (d) { dlNs = d; return d; }, function () { dlNs = null; return null; });
  }
  function save(name, data) {
    getDl().then(function (d) {
      if (!d) {
        // Standalone hosting: a plain browser download
        try {
          var type = /\.json$/.test(name) ? 'application/json' : 'text/html';
          var url = URL.createObjectURL(new Blob([data], { type: type + ';charset=utf-8' }));
          var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
          HUB.toast('Saved ' + name);
        } catch (e) { HUB.copy(typeof data === 'string' ? data : ''); HUB.toast('Download failed; content copied instead'); }
        return;
      }
      d.save({ filename: name, data: data }).then(function () { HUB.toast('Saved ' + name); }, function (err) {
        var c = err && err.code;
        if (c === 'declined') HUB.toast('Download cancelled');
        else if (c === 'rate_limited') HUB.toast('A download prompt is already open');
        else HUB.toast('This view cannot save files');
      });
    });
  }
  function downloadRef() {
    var css = 'body{font-family:"Atkinson Hyperlegible",system-ui,sans-serif;max-width:900px;margin:0 auto;padding:24px 16px;line-height:1.6;color:#18202c;background:#fff}code,pre{font-family:"Atkinson Hyperlegible Mono",Consolas,monospace;font-variant-ligatures:none}pre{background:#f3f5f8;padding:10px;border-radius:6px;overflow:auto;font-size:13px}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #d9dfe7;padding:5px 8px;text-align:left;vertical-align:top}.co{border-left:4px solid #1d58b8;padding:6px 12px;margin:10px 0;background:#f4f7fc}.env{font-size:11px;border:1px solid #999;border-radius:3px;padding:0 4px}h1{border-top:2px solid #18202c;padding-top:14px;margin-top:40px}svg{max-width:100%;height:auto}.dn text{font-size:13px}.k-fw rect{fill:#e5edfa;stroke:#1d58b8}.k-dev rect{fill:#e2f3e9;stroke:#1f7a4a}.k-db rect{fill:#fdf1dc;stroke:#9a5b00}.k-ui rect{fill:#efe9f8;stroke:#6b4fa3}.k-ph rect{fill:#eef1f5;stroke:#556072}.k-err rect{fill:#fbe7e5;stroke:#a8322d}.de path{fill:none;stroke:#556072}.de rect{fill:#fff}.de text,.dzone text{font-size:11px;fill:#556072}.dzone rect{fill:none;stroke:#ccc}.ch button{display:none}.tk-k{color:#1d4fa8;font-weight:600}.tk-s{color:#8a4b00}.tk-c{color:#5f6b7a}.tk-a{color:#7a3fa6}.tk-n{color:#9b2c63}.tk-t{color:#0f6b6b}';
    var out = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAP RAP Knowledge Hub · offline reference</title><style>' + css + '</style></head><body><p><b>SAP RAP Knowledge Hub</b> · offline reference generated ' + new Date().toISOString().slice(0, 10) + '. Diagrams are static here; open the hub for tooltips and links.</p><h2>Contents</h2><ol>' +
      order.map(function (p) { return '<li><a href="#' + p.id + '">' + esc(p.n + ' ' + p.title) + '</a></li>'; }).join('') + '</ol>';
    var tmp = document.createElement('div');
    order.forEach(function (p) {
      var body = p.sections.map(function (s) { return '<h2>' + esc(s.t) + '</h2>' + s.h; }).join('');
      tmp.innerHTML = body; mount(tmp);
      out += '<h1 id="' + p.id + '">' + esc(p.n + ' ' + p.title) + '</h1><p>' + p.intro + '</p>' + ((p.takeaways || []).length ? '<h3>Key takeaways</h3><ul>' + p.takeaways.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '') + tmp.innerHTML +
        '<h3>Sources</h3><ul>' + (p.sources || []).map(function (s) { return '<li>' + esc(s[0]) + ': ' + esc(s[1]) + '</li>'; }).join('') + '</ul>';
    });
    out += '<h1>Interview questions</h1>' + HUB.questions.map(function (q) { return '<h4>' + esc(q.q) + ' <small>(' + HUB.levels[q.lvl] + ', ' + HUB.diffs[q.d] + ')</small></h4><p>' + q.a + '</p>' + (q.x ? '<p><i>' + q.x + '</i></p>' : '') + (q.f.length ? '<p>Follow-ups: ' + q.f.map(esc).join(' · ') + '</p>' : ''); }).join('') + '</body></html>';
    save('sap-rap-knowledge-hub.html', out);
  }
  HUB.downloadRef = downloadRef;

  /* ---------- boot ---------- */
  buildSide();
  route();
  window.addEventListener('resize', syncSideBtn);
})();
