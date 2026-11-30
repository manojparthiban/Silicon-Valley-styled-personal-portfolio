/* Core helpers, progress store, capability wiring and shared study widgets. */
(function () {
  const JP = window.JP;
  const KEY = "joule-prep-v1";

  function blank() {
    return { updatedAt: 0, quiz: {}, widgets: {}, cards: {}, build: { intent: "", mode: "custom", ticks: {} }, n8n: { ch: {}, expr: {}, assemble: {} }, exam: { notes: "", sessions: [] }, certify: {}, day: {}, plan: {} };
  }
  function readLocal() { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function writeLocal() { try { localStorage.setItem(KEY, JSON.stringify(JP.P)); } catch (e) { /* storage blocked: progress lasts for this visit */ } }
  function merge(base, over) {
    const out = Object.assign({}, base);
    Object.keys(over || {}).forEach((k) => {
      const v = over[k];
      out[k] = v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" ? merge(base[k], v) : v;
    });
    return out;
  }
  JP.P = merge(blank(), readLocal() || {});

  /* Cloud save: one write at a time, coalesced. */
  const cloud = { ref: null, timer: null, writing: false, dirty: false, retried: false };
  const SAVE_TERMINAL = ["invalid_argument", "revoked", "not_granted", "capability_disabled", "capability_removed", "transform_error"];
  function setSaveLabel(text) { const el = document.getElementById("save-state"); if (el) el.textContent = text; }
  async function flush() {
    if (!cloud.ref || cloud.writing || !cloud.dirty) return;
    cloud.writing = true; cloud.dirty = false;
    let hold = false;
    try { await cloud.ref.set(JSON.parse(JSON.stringify(JP.P))); cloud.retried = false; setSaveLabel("Saved to your account"); }
    catch (e) {
      const code = e && e.code;
      if (SAVE_TERMINAL.includes(code)) { cloud.ref = null; setSaveLabel("Saved on this device"); }
      else if (code === "quota_exceeded") { cloud.ref = null; setSaveLabel("Account storage is full. Saved on this device"); }
      else {
        /* One automatic retry, then wait for the next change. Never loop on a timer. */
        cloud.dirty = true; hold = cloud.retried; cloud.retried = true;
        setSaveLabel(hold ? "Saved on this device. Account save tries again on your next change" : "Saved on this device. Account save will retry");
      }
    }
    cloud.writing = false;
    if (cloud.dirty && cloud.ref && !hold) { clearTimeout(cloud.timer); cloud.timer = setTimeout(flush, 4000); }
  }
  JP.touch = function () {
    JP.P.updatedAt = Date.now();
    writeLocal();
    if (JP.refreshChrome) JP.refreshChrome();
    if (cloud.ref) { cloud.dirty = true; clearTimeout(cloud.timer); cloud.timer = setTimeout(flush, 1200); }
  };

  JP.Cap = { sample: null };
  JP.initCaps = function (onChange) {
    if (!window.claude || !window.claude.use) { setSaveLabel("Saved on this device"); return; }
    window.claude.use("sample").then((s) => { JP.Cap.sample = s; JP.applySample(); }).catch(() => {});
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(async ([db, user]) => {
      if (!db || !user) { setSaveLabel("Saved on this device"); return; }
      const id = await user.id();
      if (!id) { setSaveLabel("Saved on this device"); return; }
      const ref = db.doc("data/users/" + id + "/progress");
      const slow = setTimeout(() => setSaveLabel("Saved on this device. Account not reachable yet"), 10000);
      try {
        const snap = await ref.get();
        clearTimeout(slow);
        cloud.ref = ref;
        if (snap.exists) {
          const d = snap.data();
          if ((d.updatedAt || 0) > (JP.P.updatedAt || 0)) { JP.P = merge(blank(), JSON.parse(JSON.stringify(d))); writeLocal(); onChange(); }
          else if ((JP.P.updatedAt || 0) > (d.updatedAt || 0)) { cloud.dirty = true; flush(); }
        } else if (JP.P.updatedAt) { cloud.dirty = true; flush(); }
        setSaveLabel("Saved to your account");
      } catch (e) { clearTimeout(slow); setSaveLabel("Saved on this device"); }
    }).catch(() => setSaveLabel("Saved on this device"));
  };
  JP.applySample = function () {
    document.querySelectorAll("[data-needs-sample]").forEach((el) => { el.hidden = !JP.Cap.sample; });
    document.querySelectorAll("[data-no-sample]").forEach((el) => { el.hidden = !!JP.Cap.sample; });
  };
  JP.sampleMessage = function (e) {
    const code = e && e.code;
    if (code === "cancelled") return "";
    if (["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"].includes(code)) {
      JP.Cap.sample = null; JP.applySample();
      return "Claude features are off for this page. Everything else still works.";
    }
    if (code === "rate_limited") return "Claude is rate limited right now. Wait a minute, then try again.";
    if (code === "session_expired") return "Your session expired. Reload the page, then try again.";
    if (code === "refused") return "Claude declined that request. Try rewording it.";
    if (code === "empty_completion") return "Claude returned nothing. Try again.";
    if (code === "invalid_json") return "Claude's reply could not be read as a result. Try again.";
    return "Claude could not answer just now. Try again in a moment.";
  };

  /* Formatting */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  JP.esc = esc;
  JP.fmt = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  JP.$ = (id) => document.getElementById(id);
  JP.link = (label, url) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  JP.json = (v) => JSON.stringify(v, null, 2);

  const UI = {};           /* in-memory widget state by host id */
  JP.UI = UI;
  const HOSTS = {};        /* host id -> render function */
  JP.remount = function (id) { if (HOSTS[id]) HOSTS[id](); JP.applySample(); };

  /* Generic widgets */
  JP.mountWidget = function (hostId, w) {
    HOSTS[hostId] = () => {
      const host = JP.$(hostId);
      if (!host) return;
      if (w.type === "tabs" || w.type === "stepper") host.innerHTML = rChain(hostId, w);
      else if (w.type === "sorter") host.innerHTML = rSorter(hostId, w);
      else if (w.type === "order") host.innerHTML = rOrder(hostId, w);
    };
    HOSTS[hostId]();
    WIDGETS[hostId] = w;
  };
  const WIDGETS = {};

  function rChain(id, w) {
    const st = UI[id] || (UI[id] = { i: 0 });
    const it = w.items[st.i];
    const nav = w.items.map((x, i) => `<button type="button" class="chain-node${i === st.i ? " on" : ""}${w.type === "stepper" && i < st.i ? " past" : ""}" aria-pressed="${i === st.i}" data-act="w-pick" data-host="${id}" data-i="${i}"><span class="pin" aria-hidden="true"></span>${esc(x.label)}</button>`).join("");
    const rows = (it.rows || []).map((r) => `<div class="row"><dt>${esc(r[0])}</dt><dd>${JP.fmt(r[1])}</dd></div>`).join("");
    const code = it.code ? `<pre class="code" tabindex="0"><code>${esc(it.code)}</code></pre>` : "";
    const foot = w.type === "stepper" ? `<div class="btn-row"><button type="button" class="btn" data-act="w-step" data-host="${id}" data-d="-1"${st.i === 0 ? " disabled" : ""}>Back</button><button type="button" class="btn" data-act="w-step" data-host="${id}" data-d="1"${st.i === w.items.length - 1 ? " disabled" : ""}>Next</button><span class="muted small">Step ${st.i + 1} of ${w.items.length}</span></div>` : "";
    return `<h3 class="wtitle">${esc(w.title)}</h3><div class="chain ${w.type}">${nav}</div><div class="panel"><h4>${esc(it.title)}</h4>${it.body ? `<p>${JP.fmt(it.body)}</p>` : ""}${code}${rows ? `<dl class="rows">${rows}</dl>` : ""}${foot}</div>`;
  }

  function rSorter(id, w) {
    const st = UI[id] || (UI[id] = { ans: {} });
    const done = Object.keys(st.ans).length;
    const right = w.items.filter((it, i) => st.ans[i] === it.c).length;
    const list = w.items.map((it, i) => {
      const a = st.ans[i];
      const answered = a !== undefined;
      const good = answered && a === it.c;
      const btns = w.choices.map((c, ci) => {
        const cls = answered ? (ci === it.c ? " right" : ci === a ? " wrong" : "") : "";
        return `<button type="button" class="choice${cls}" aria-pressed="${a === ci}" data-act="w-sort" data-host="${id}" data-i="${i}" data-c="${ci}"${answered ? " disabled" : ""}>${esc(c)}</button>`;
      }).join("");
      return `<li class="sort-item"><p>${JP.fmt(it.t)}</p><div class="choices">${btns}</div>${answered ? `<p class="fb ${good ? "ok" : "no"}"><strong>${good ? "Correct." : "Not quite."}</strong> ${JP.fmt(it.why || "")}</p>` : ""}</li>`;
    }).join("");
    const summary = done === w.items.length ? `<div class="btn-row"><span><strong>${right} of ${w.items.length}</strong> correct</span><button type="button" class="btn" data-act="w-reset" data-host="${id}">Try again</button></div>` : `<p class="muted small">${done} of ${w.items.length} answered</p>`;
    return `<h3 class="wtitle">${esc(w.title)}</h3><ul class="plain">${list}</ul>${summary}`;
  }

  function rOrder(id, w) {
    const st = UI[id] || (UI[id] = { order: (w.start || w.items.map((_, i) => i)).slice(), checked: false });
    const list = st.order.map((itemIdx, pos) => {
      const mark = st.checked ? (itemIdx === pos ? " right" : " wrong") : "";
      return `<li class="order-item${mark}"><span class="num">${pos + 1}</span><span class="grow">${esc(w.items[itemIdx])}</span>${st.checked ? `<span class="small">${itemIdx === pos ? "Right place" : "Move this"}</span>` : ""}<span class="updown"><button type="button" class="btn sm" aria-label="Move up: ${esc(w.items[itemIdx])}" data-act="w-move" data-host="${id}" data-p="${pos}" data-d="-1"${pos === 0 ? " disabled" : ""}>Up</button><button type="button" class="btn sm" aria-label="Move down: ${esc(w.items[itemIdx])}" data-act="w-move" data-host="${id}" data-p="${pos}" data-d="1"${pos === st.order.length - 1 ? " disabled" : ""}>Down</button></span></li>`;
    }).join("");
    const allRight = st.checked && st.order.every((v, i) => v === i);
    return `<h3 class="wtitle">${esc(w.title)}</h3><ol class="plain order">${list}</ol><div class="btn-row"><button type="button" class="btn primary" data-act="w-check-order" data-host="${id}">Check order</button>${st.checked ? `<span role="status">${allRight ? "<strong>All in the right order.</strong>" : "Some are out of place. Move them and check again."}</span>` : ""}</div>`;
  }

  JP.actions = {
    "w-pick": (t) => { UI[t.dataset.host].i = +t.dataset.i; JP.remount(t.dataset.host); },
    "w-step": (t) => { const s = UI[t.dataset.host]; s.i += +t.dataset.d; JP.remount(t.dataset.host); },
    "w-sort": (t) => {
      const id = t.dataset.host, w = WIDGETS[id], st = UI[id];
      st.ans[+t.dataset.i] = +t.dataset.c;
      if (Object.keys(st.ans).length === w.items.length) {
        const right = w.items.filter((it, i) => st.ans[i] === it.c).length;
        const prev = JP.P.widgets[w.key];
        if (!prev || right >= prev.c) { JP.P.widgets[w.key] = { c: right, t: w.items.length }; JP.touch(); }
      }
      JP.remount(id);
    },
    "w-reset": (t) => { UI[t.dataset.host] = { ans: {} }; JP.remount(t.dataset.host); },
    "w-move": (t) => {
      const st = UI[t.dataset.host], p = +t.dataset.p, q = p + +t.dataset.d;
      const a = st.order; const x = a[p]; a[p] = a[q]; a[q] = x; st.checked = false;
      JP.remount(t.dataset.host);
    },
    "w-check-order": (t) => {
      const id = t.dataset.host, st = UI[id], w = WIDGETS[id];
      st.checked = true;
      if (st.order.every((v, i) => v === i)) { JP.P.widgets[w.key] = { c: w.items.length, t: w.items.length }; JP.touch(); }
      JP.remount(id);
    },
    "q-answer": (t) => {
      const id = t.dataset.host, st = UI[id], m = JP.moduleById(t.dataset.mod);
      st.ans[+t.dataset.i] = +t.dataset.c;
      if (Object.keys(st.ans).length === m.check.length) {
        const right = m.check.filter((q, i) => st.ans[i] === q.c).length;
        const prev = JP.P.quiz[m.id];
        if (!prev || right >= prev.best) { JP.P.quiz[m.id] = { best: right, total: m.check.length }; JP.touch(); }
      }
      JP.remount(id);
    },
    "q-reset": (t) => { UI[t.dataset.host] = { ans: {} }; JP.remount(t.dataset.host); },
    "card-flip": (t) => { UI[t.dataset.host].flip = !UI[t.dataset.host].flip; JP.remount(t.dataset.host); },
    "card-rate": (t) => {
      const id = t.dataset.host, st = UI[id];
      const k = st.cur;
      const box = JP.P.cards[k] || 0;
      JP.P.cards[k] = t.dataset.r === "yes" ? Math.min(3, box + 1) : 0;
      st.seen.push(k); st.flip = false; st.cur = null;
      JP.touch(); JP.remount(id);
    },
    "card-restart": (t) => { UI[t.dataset.host] = null; delete UI[t.dataset.host]; JP.remount(t.dataset.host); },
    "tutor-ask": (t) => JP.askTutor(t.dataset.mod),
    "tutor-stop": () => { if (JP._tutorCtl) JP._tutorCtl.abort(); },
    "copy": async (t) => {
      const el = JP.$(t.dataset.from);
      const note = JP.$(t.dataset.note);
      try { await navigator.clipboard.writeText(el.value || el.textContent); if (note) note.textContent = "Copied."; }
      catch (e) { if (el.select) el.select(); if (note) note.textContent = "Copy is blocked here. The text is selected, so press Ctrl+C."; }
    }
  };

  JP.moduleById = (id) => JP.MODULES.find((m) => m.id === id);

  /* Knowledge check */
  JP.mountCheck = function (hostId, modId) {
    const m = JP.moduleById(modId);
    HOSTS[hostId] = () => {
      const host = JP.$(hostId); if (!host) return;
      const st = UI[hostId] || (UI[hostId] = { ans: {} });
      const done = Object.keys(st.ans).length;
      const right = m.check.filter((q, i) => st.ans[i] === q.c).length;
      const best = JP.P.quiz[m.id];
      const list = m.check.map((q, i) => {
        const a = st.ans[i], answered = a !== undefined, good = a === q.c;
        const opts = q.a.map((o, ci) => {
          const cls = answered ? (ci === q.c ? " right" : ci === a ? " wrong" : "") : "";
          return `<button type="button" class="choice block${cls}" aria-pressed="${a === ci}" data-act="q-answer" data-host="${hostId}" data-mod="${m.id}" data-i="${i}" data-c="${ci}"${answered ? " disabled" : ""}>${esc(o)}</button>`;
        }).join("");
        return `<li class="q"><p><strong>${i + 1}.</strong> ${JP.fmt(q.q)}</p><div class="stack">${opts}</div>${answered ? `<p class="fb ${good ? "ok" : "no"}"><strong>${good ? "Correct." : "Not quite."}</strong> ${JP.fmt(q.why)}</p>` : ""}</li>`;
      }).join("");
      const passed = best && JP.isPass(best);
      const foot = done === m.check.length
        ? `<div class="btn-row"><span role="status"><strong>${right} of ${m.check.length}</strong> correct. ${right / m.check.length >= 2 / 3 ? "Module passed." : "You need 2 of 3 or better to pass this module."}</span><button type="button" class="btn" data-act="q-reset" data-host="${hostId}">Try again</button></div>`
        : (passed ? `<p class="muted small">Best so far: ${best.best} of ${best.total}.</p>` : "");
      host.innerHTML = `<ol class="plain">${list}</ol>${foot}`;
    };
    HOSTS[hostId]();
  };
  JP.isPass = (q) => q && q.total && q.best / q.total >= 2 / 3;

  /* Flashcards: simple Leitner boxes, weakest first */
  JP.allCards = function (modId) {
    const out = [];
    JP.MODULES.forEach((m) => { if (!modId || m.id === modId) m.cards.forEach((c, i) => out.push({ k: m.id + "." + i, f: c[0], b: c[1], mod: m })); });
    return out;
  };
  JP.mountCards = function (hostId, modId) {
    HOSTS[hostId] = () => {
      const host = JP.$(hostId); if (!host) return;
      const deck = JP.allCards(modId);
      const st = UI[hostId] || (UI[hostId] = { seen: [], flip: false, cur: null });
      const solid = deck.filter((c) => (JP.P.cards[c.k] || 0) >= 2).length;
      let card = deck.find((c) => c.k === st.cur);
      if (!card) {
        const left = deck.filter((c) => !st.seen.includes(c.k)).sort((a, b) => (JP.P.cards[a.k] || 0) - (JP.P.cards[b.k] || 0));
        card = left[0]; st.cur = card ? card.k : null;
      }
      const head = `<p class="muted small">${solid} of ${deck.length} cards solid. A card is solid after you know it twice in a row.</p>`;
      if (!card) { host.innerHTML = head + `<div class="panel"><p><strong>You went through this deck.</strong></p><button type="button" class="btn primary" data-act="card-restart" data-host="${hostId}">Go again</button></div>`; return; }
      host.innerHTML = head + `<button type="button" class="flash${st.flip ? " flipped" : ""}" data-act="card-flip" data-host="${hostId}" aria-label="${st.flip ? "Show the question" : "Show the answer"}"><span class="flash-tag">${st.flip ? "Answer" : "Question"}${modId ? "" : " · " + esc(card.mod.title)}</span><span class="flash-text">${JP.fmt(st.flip ? card.b : card.f)}</span><span class="flash-hint">${st.flip ? "Press to see the question" : "Say your answer aloud, then press to check"}</span></button>
      <div class="btn-row"${st.flip ? "" : " hidden"}><button type="button" class="btn" data-act="card-rate" data-host="${hostId}" data-r="no">Not yet</button><button type="button" class="btn primary" data-act="card-rate" data-host="${hostId}" data-r="yes">Knew it</button></div>`;
    };
    HOSTS[hostId]();
  };

  /* Tutor */
  JP.tutorHtml = function (mod) {
    return `<div data-needs-sample hidden class="tutor"><label for="tutor-${mod}">Ask Claude about this module</label><div class="inline-form"><input id="tutor-${mod}" type="text" placeholder="For example: explain this with a procurement example"><button type="button" class="btn" data-act="tutor-ask" data-mod="${mod}">Ask</button><button type="button" class="btn" data-act="tutor-stop" id="tutor-stop-${mod}" hidden>Stop</button></div><p class="muted small">Uses your own Claude usage. It asks for your permission the first time.</p><div class="ai-out" id="tutor-out-${mod}" aria-live="polite" hidden></div></div>`;
  };
  JP.moduleNotes = function (m) {
    return m.title + ". " + m.summary + " " + m.ideas.map((x) => x[0] + ": " + x[1]).join(" ");
  };
  JP.askTutor = async function (mod) {
    const m = JP.moduleById(mod);
    const input = JP.$("tutor-" + mod), out = JP.$("tutor-out-" + mod), stop = JP.$("tutor-stop-" + mod);
    const q = (input.value || "").trim();
    if (!q || !JP.Cap.sample) return;
    const ctl = new AbortController(); JP._tutorCtl = ctl;
    out.hidden = false; out.textContent = "Thinking..."; stop.hidden = false;
    const prompt = "You are a study tutor for a learner preparing for the SAP Certified Joule Studio Developer assessment. Use the notes below as your main source. If the notes do not cover something, say so clearly and do not invent product details. Reply in plain text with no markdown, in under 160 words, and use a concrete business example.\n\nNotes:\n" + JP.moduleNotes(m) + "\n\nLearner's question:\n" + q;
    try {
      const r = await JP.Cap.sample(prompt, { cache: false, signal: ctl.signal, modelTier: "default", onText: ({ text }) => { out.textContent = text; } });
      out.textContent = r.text + (r.truncated ? " (Reply was cut short.)" : "");
    } catch (e) {
      const msg = JP.sampleMessage(e);
      out.textContent = e && e.code === "cancelled" ? (e.text || "Stopped.") : msg;
    }
    stop.hidden = true;
  };

  /* Readiness across the whole path */
  JP.readiness = function () {
    const P = JP.P;
    const mods = JP.MODULES.length;
    const passed = JP.MODULES.filter((m) => JP.isPass(P.quiz[m.id])).length;
    const deck = JP.allCards();
    const solid = deck.filter((c) => (P.cards[c.k] || 0) >= 2).length;
    const b = JP.buildProgress ? JP.buildProgress() : { done: 0, total: 1 };
    const n = JP.n8nProgress ? JP.n8nProgress() : { done: 0, total: 1 };
    const sessions = P.exam.sessions || [];
    /* Only sessions with 5 or more questions count as a mock exam. Short drills do not move readiness. */
    const best = sessions.filter((s) => (s.count || 0) >= 5).reduce((a, s) => Math.max(a, s.overall || 0), 0);
    const fullMock = sessions.some((s) => (s.count || 0) >= 5);
    const before = JP.CERT_STEPS.filter((s) => s.phase === "Before");
    const logi = before.filter((s) => P.certify[s.id]).length;
    const tracks = [
      { id: "learn", label: "Concepts", href: "#learn", pct: passed / mods, note: `${passed} of ${mods} modules passed`, w: .2 },
      { id: "cards", label: "Recall", href: "#learn/cards", pct: solid / deck.length, note: `${solid} of ${deck.length} flashcards solid`, w: .1 },
      { id: "build", label: "Agent building", href: "#build", pct: b.done / b.total, note: `${b.done} of ${b.total} lab tasks done`, w: .2 },
      { id: "n8n", label: "n8n workflows", href: "#n8n", pct: n.done / n.total, note: `${n.done} of ${n.total} lab tasks done`, w: .15 },
      { id: "exam", label: "Exam technique", href: "#exam", pct: best, note: fullMock ? `Best mock: ${(best * 5).toFixed(1)} of 5` : sessions.length ? "Short drills only. A mock needs 5 or more questions" : "No mock exam yet", w: .25 },
      { id: "cert", label: "Logistics", href: "#certify", pct: logi / before.length, note: `${logi} of ${before.length} steps before the exam done`, w: .1 }
    ];
    const overall = tracks.reduce((a, t) => a + t.pct * t.w, 0);
    return { tracks, overall, passed, mods, best, sessions, fullMock };
  };
})();
