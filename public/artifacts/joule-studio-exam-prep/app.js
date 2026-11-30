/* Shell, routing, overview, learn and certification views. */
(function () {
  const JP = window.JP;
  const esc = JP.esc, fmt = JP.fmt, $ = JP.$;
  const DEADLINE = new Date(2026, 11, 31, 23, 59, 59);

  function daysLeft() {
    const n = new Date();
    return Math.round((Date.UTC(2026, 11, 31) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  }
  const pct = (x) => Math.round(x * 100);

  JP.subnav = function (base, tabs, active) {
    return `<nav class="subnav" aria-label="${esc(base)} sections">${tabs.map((t) => `<a href="#${base}/${t[0]}"${t[0] === active ? ' aria-current="page"' : ""}>${esc(t[1])}</a>`).join("")}</nav>`;
  };

  /* ---------- Overview ---------- */
  function pathNodes(r) {
    const P = JP.P, c = P.certify;
    const trk = (id) => r.tracks.find((t) => t.id === id);
    const nodes = [
      { id: "claim", label: "Claim your attempt", meta: "Universal ID and sign-up", href: "#certify", done: !!(c.uid && c.claim) },
      { id: "learn", label: "Learn the concepts", meta: `${r.passed} of ${r.mods} modules`, href: "#learn", done: r.passed === r.mods },
      { id: "build", label: "Rehearse the build", meta: trk("build").note, href: "#build", done: trk("build").pct >= .8 },
      { id: "n8n", label: "Master n8n", meta: trk("n8n").note, href: "#n8n", done: trk("n8n").pct >= .7 },
      { id: "mock", label: "Pass the mock exam", meta: trk("exam").note, href: "#exam", done: r.best >= .8 },
      { id: "ready", label: "Check tech and plan", meta: "Network, mic, 24-hour plan", href: "#certify", done: !!(c.net && c.slot) },
      { id: "window", label: "Take the exam", meta: "24-hour window", href: "#certify", done: !!c.submit },
      { id: "cert", label: "Certified", meta: "Badge in your SAP profile", href: "#certify", done: !!c.badge }
    ];
    let foundNext = false;
    nodes.forEach((n) => { n.state = n.done ? "done" : foundNext ? "todo" : "next"; if (!n.done) foundNext = true; });
    return nodes;
  }
  function nextStep(r) {
    const nodes = pathNodes(r), P = JP.P;
    const n = nodes.find((x) => x.state === "next");
    if (!n) return { title: "You are certified. Well done.", body: "Add the badge to your profile, and keep an eye on what changes in Joule Studio.", href: "#certify", cta: "Open certification steps" };
    if (n.id === "claim") return { title: "Claim your free attempt", body: "It takes a few minutes and starts no clock. The 24 hours only begin when you open the practice system. You need a Universal ID with two confirmed email addresses.", href: "#certify", cta: "Open the steps" };
    if (n.id === "learn") { const m = JP.MODULES.find((x) => !JP.isPass(P.quiz[x.id])); return { title: "Next module: " + m.title, body: m.summary + " About " + m.mins + " minutes.", href: "#learn/" + m.id, cta: "Start module" }; }
    if (n.id === "build") return { title: "Rehearse the custom agent", body: "Write an intent, walk through all six phases and prepare what you will say about each.", href: "#build/billing", cta: "Open the Build lab" };
    if (n.id === "n8n") return { title: "Finish the workflow challenges", body: "Run the invoice workflow, then break it on purpose and see what the caller and the owner get.", href: "#n8n", cta: "Open the n8n lab" };
    if (n.id === "mock") return { title: "Sit a full mock exam", body: "Answer aloud, then type the gist. Aim for 4 or above on each objective.", href: "#exam", cta: "Start a mock exam" };
    if (n.id === "ready") return { title: "Test your setup and plan your 24 hours", body: "Corporate firewalls can block the exam tool. Find out now, while it costs you nothing.", href: "#certify", cta: "Open the planner" };
    if (n.id === "window") return { title: "Take the exam", body: "Open the practice system when you have the full window free. View the analysis before you submit.", href: "#certify", cta: "Open the exam steps" };
    return { title: "Collect your badge", body: "It appears in the Certification section of your SAP Learning profile.", href: "#certify", cta: "Open the steps" };
  }
  function remaining(r) {
    const P = JP.P;
    const mods = JP.MODULES.filter((m) => !JP.isPass(P.quiz[m.id])).reduce((a, m) => a + m.mins, 0);
    const b = JP.buildProgress(), n = JP.n8nProgress();
    return mods + (b.total - b.done) * 10 + (n.total - n.done) * 6 + (r.best >= .8 ? 0 : 90);
  }
  function defaultTarget() {
    const d = new Date(); d.setDate(d.getDate() + 21);
    if (d > new Date(2026, 11, 20)) d.setTime(new Date(2026, 11, 20).getTime());
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function planText() {
    const r = JP.readiness();
    const raw = JP.P.plan.date || defaultTarget();
    const [y, m, d] = raw.split("-").map(Number);
    const left = remaining(r);
    if (!y) return "Choose a date to see your pace.";
    const now = new Date();
    const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    const hrs = (left / 60).toFixed(1);
    if (days <= 0) return `<span class="fb no">Choose a date after today.</span> About ${hrs} hours of study remain.`;
    if (new Date(y, m - 1, d) > DEADLINE) return `<span class="fb no">That is after the free attempt ends on December 31.</span> About ${hrs} hours of study remain.`;
    const perDay = Math.ceil(left / days);
    return `About <strong>${hrs} hours</strong> of study remain. That is <strong>${perDay} minutes a day</strong> for ${days} days. These times are my estimates.`;
  }
  function homeView() {
    const r = JP.readiness(), days = daysLeft(), P = JP.P;
    const nodes = pathNodes(r), ns = nextStep(r);
    const closed = days < 0;
    const best = r.fullMock ? (r.best * 5).toFixed(1) + " of 5" : "Not yet";
    const html = `<header class="page-head hero"><p class="eyebrow">Independent study tool, not affiliated with SAP</p>
      <h1>${closed ? "The free attempt has ended" : `${days} ${days === 1 ? "day" : "days"} left to earn your Joule Studio Developer certificate for free`}</h1>
      <p class="lede">${closed ? "SAP says attempts can be bought from January 1 2027. Everything here still works for your preparation." : "SAP's free campaign ends on December 31 2026 and gives you one attempt. Use this page to learn the concepts, rehearse the build, practise workflows and test yourself before you spend it."}</p></header>
      <section class="tiles" aria-label="Your status">
        <div class="tile lead"><span class="k">Overall readiness</span><span class="v">${pct(r.overall)}%</span><span class="n">Weighted across six areas</span></div>
        <div class="tile"><span class="k">Modules passed</span><span class="v">${r.passed} of ${r.mods}</span><span class="n">Each has a short check</span></div>
        <div class="tile"><span class="k">Best mock exam</span><span class="v">${best}</span><span class="n">5 or more questions, aim for 4 or above</span></div>
        <div class="tile clock"><span class="k">Free attempt</span><span class="v">${P.certify.claim ? "Claimed" : "Not claimed"}</span><span class="n">One per person</span></div>
      </section>
      <section class="card next"><div><span class="k">Next step</span><h2>${esc(ns.title)}</h2><p>${esc(ns.body)}</p></div><a class="btn primary" href="${ns.href}">${esc(ns.cta)}</a></section>
      <section class="card"><h2>Your path to the certificate</h2><ol class="path">${nodes.map((n) => `<li class="${n.state}"><a href="${n.href}"><span class="path-state"><span class="pin" aria-hidden="true"></span>${n.state === "done" ? "Done" : n.state === "next" ? "Next" : "To do"}</span><strong>${esc(n.label)}</strong><span class="small muted">${esc(n.meta)}</span></a></li>`).join("")}</ol></section>
      <div class="two">
        <section class="card"><h2>Readiness by area</h2><ul class="plain meters">${r.tracks.map((t) => `<li><a href="${t.href}"><span class="m-top"><span>${esc(t.label)}</span><span class="mono">${pct(t.pct)}%</span></span><span class="bar"><span style="width:${Math.max(pct(t.pct), t.pct > 0 ? 2 : 0)}%"></span></span><span class="small muted">${esc(t.note)}</span></a></li>`).join("")}</ul></section>
        <div class="stack-cards">
          <section class="card"><h2>Pace yourself</h2><label for="plan-date">When do you want to open the practice system?</label><input id="plan-date" type="date" min="2026-11-05" max="2026-12-31" value="${esc(P.plan.date || defaultTarget())}"><p id="plan-out">${planText()}</p><p class="small muted">Leave a margin before December 31, so a network problem or a busy week does not cost you the attempt.</p></section>
          <section class="card warn-card"><h2>What catches people out</h2><ul class="tight"><li><strong>The 24 hours start when you open the practice system.</strong> Your build and the exam must both fit in that window, so finish studying first.</li><li><strong>You get one free attempt.</strong> If you fail, it is used. Paid attempts start January 1 2027.</li><li><strong>Skipping the exercises fails people.</strong> SAP calls skipped exercises and guidance the most common reason for failing.</li></ul></section>
        </div>
      </div>`;
    return { html };
  }

  /* ---------- Learn ---------- */
  function learnIndex() {
    const P = JP.P;
    const total = JP.MODULES.reduce((a, m) => a + m.mins, 0);
    return { html: `<header class="page-head"><h1>Learn</h1><p class="lede">${JP.MODULES.length} modules, about ${(total / 60).toFixed(1)} hours. Each has key ideas, an interactive exercise, a worked example and a short check. They follow SAP's course and link to it. The wording here is my own.</p></header>
      <section class="card next"><div><span class="k">Flashcards</span><h2>Practise recall</h2><p>${JP.allCards().length} cards from all modules, weakest first.</p></div><a class="btn" href="#learn/cards">Open flashcards</a></section>
      <ol class="plain mod-grid">${JP.MODULES.map((m, i) => { const q = P.quiz[m.id], passed = JP.isPass(q); return `<li><a class="mod-card${passed ? " passed" : ""}" href="#learn/${m.id}"><span class="mod-top"><span class="mono small">${String(i + 1).padStart(2, "0")}</span><span class="status small"><span class="pin" aria-hidden="true"></span>${passed ? `Passed ${q.best} of ${q.total}` : q ? `Best ${q.best} of ${q.total}` : "Not started"}</span></span><strong>${esc(m.title)}</strong><span class="small muted">${esc(m.summary)}</span><span class="small mono">${m.mins} min</span></a></li>`; }).join("")}</ol>` };
  }
  function moduleView(id) {
    const i = JP.MODULES.findIndex((m) => m.id === id);
    const m = JP.MODULES[i], prev = JP.MODULES[i - 1], next = JP.MODULES[i + 1];
    const widgets = (m.widgets || []).map((w, n) => `<section class="card" id="w-${m.id}-${n}"></section>`).join("");
    const html = `<nav class="crumb" aria-label="Breadcrumb"><a href="#learn">Learn</a> <span aria-hidden="true">/</span> <span>Module ${i + 1} of ${JP.MODULES.length}</span></nav>
      <header class="page-head"><h1>${esc(m.title)}</h1><p class="lede">${esc(m.summary)}</p><p class="small muted">About ${m.mins} minutes. Sources: ${m.src.map((s) => JP.link(s[0], s[1])).join(" · ")}</p></header>
      <section class="card"><h2>Key ideas</h2><div class="ideas">${m.ideas.map((x) => `<div class="idea"><h3>${esc(x[0])}</h3><p>${fmt(x[1])}</p></div>`).join("")}</div>${m.lab ? `<a class="btn" href="${m.lab}">Open the n8n lab</a>` : ""}</section>
      ${widgets}
      <section class="card"><h2>Worked example: ${esc(m.example.title)}</h2>${m.example.body.map((p) => `<p>${fmt(p)}</p>`).join("")}${m.example.link ? `<p>${JP.link(m.example.link[0], m.example.link[1])}</p>` : ""}</section>
      <section class="card"><h2>Check yourself</h2><div id="chk-${m.id}"></div></section>
      <section class="card"><h2>Flashcards for this module</h2><div id="cards-${m.id}"></div>${JP.tutorHtml(m.id)}</section>
      <nav class="pager" aria-label="Modules">${prev ? `<a class="btn" href="#learn/${prev.id}">Back: ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a class="btn primary" href="#learn/${next.id}">Next: ${esc(next.title)}</a>` : `<a class="btn primary" href="#build">Go to the Build lab</a>`}</nav>`;
    return { html, after: () => {
      (m.widgets || []).forEach((w, n) => JP.mountWidget(`w-${m.id}-${n}`, w));
      JP.mountCheck("chk-" + m.id, m.id);
      JP.mountCards("cards-" + m.id, m.id);
    } };
  }
  function cardsView() {
    return { html: `<nav class="crumb" aria-label="Breadcrumb"><a href="#learn">Learn</a> <span aria-hidden="true">/</span> <span>Flashcards</span></nav><header class="page-head"><h1>Flashcards</h1><p class="lede">Answer aloud before you flip. The exam is spoken, so recall in your own words matters more than recognising the answer.</p></header><section class="card"><div id="cards-all"></div></section>`, after: () => JP.mountCards("cards-all") };
  }

  /* ---------- Certify ---------- */
  function fmtTime(d) { return d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function defaultWindow() {
    const d = new Date(); d.setDate(d.getDate() + 21);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T09:00`;
  }
  const BLOCKS = [[0, .5, "Orientation: read the exercise and check which extension points exist"], [.5, 3, "Build the custom agent"], [3, 5, "Extend the standard agent"], [5, 6, "Test both, and keep one result of each ready"], [6, 7, "Rehearse aloud"], [7, 8, "Break"], [8, 10, "Exam, at the reported length of 2 hours"]];
  function plannerHtml() {
    const raw = JP.P.plan.window || defaultWindow();
    const start = new Date(raw);
    if (isNaN(start.getTime())) return `<p class="muted">Choose a start time to see your plan.</p>`;
    const at = (h) => new Date(start.getTime() + h * 36e5);
    const closes = at(24), latest = at(21.5);
    const warn = closes > DEADLINE ? `<p class="fb no" role="alert"><strong>Too late.</strong> Your window would close after December 31. I could not confirm the exact cut-off time or time zone, so open the practice system several days earlier.</p>` : start < new Date() ? `<p class="fb no" role="alert">That time has passed.</p>` : "";
    return `${warn}<div class="stats-inline"><div><span class="k">Window closes</span><span class="v">${esc(fmtTime(closes))}</span></div><div><span class="k">Latest safe exam start</span><span class="v">${esc(fmtTime(latest))}</span></div></div>
    <ol class="plain timeline">${BLOCKS.map((b) => `<li><span class="mono small">${esc(fmtTime(at(b[0])))}</span><span>${esc(b[2])}</span></li>`).join("")}</ol>
    <p class="small muted">The blocks are my suggestion. The latest safe start allows 2 hours for the exam plus a 30-minute margin. The 2-hour length comes from a third-party report, so check it on SAP's page.</p>`;
  }
  function sessionsHtml() {
    const now = new Date();
    return JP.SESSIONS.map((s) => {
      const up = s.at.map((a) => new Date(a + ":00-05:00")).filter((d) => d > now).slice(0, 5);
      return `<div class="sess"><h3>${JP.link(s.title, s.url)}</h3>${up.length ? `<ul class="plain sess-list">${up.map((d) => `<li class="mono small">${esc(fmtTime(d))}</li>`).join("")}</ul>` : `<p class="muted small">No upcoming times in my list.</p>`}</div>`;
    }).join("");
  }
  function certifyView() {
    const P = JP.P;
    const phases = ["Before", "Window", "After"];
    const names = { Before: "Before your 24 hours", Window: "Inside your 24 hours", After: "After you pass" };
    const steps = phases.map((ph) => `<h3>${names[ph]}</h3><ol class="plain cert-steps">${JP.CERT_STEPS.filter((s) => s.phase === ph).map((s) => `<li class="cert-step${P.certify[s.id] ? " done" : ""}"><input type="checkbox" id="cert-${s.id}" data-cert="${s.id}"${P.certify[s.id] ? " checked" : ""}><div><label for="cert-${s.id}"><strong>${esc(s.title)}</strong></label><p class="small">${esc(s.detail)}</p>${s.links ? `<p class="small">${s.links.map((l) => JP.link(l[0], l[1])).join(" · ")}</p>` : ""}${s.internal ? `<p class="small"><a href="${s.internal}">Open on this page</a></p>` : ""}</div></li>`).join("")}</ol>`).join("");
    const html = `<header class="page-head"><h1>Get certified</h1><p class="lede">Every step from sign-up to badge, with a planner for the 24-hour window. I could not read SAP's live exam block, so confirm the details on the campaign page.</p></header>
      <section class="card"><h2>Steps</h2>${steps}</section>
      <section class="card"><h2>24-hour planner</h2><label for="window-start">When will you open the practice system?</label><input id="window-start" type="datetime-local" min="2026-11-05T00:00" max="2026-12-31T23:59" value="${esc(P.plan.window || defaultWindow())}"><div id="planner-out">${plannerHtml()}</div></section>
      <div class="two">
        <section class="card"><h2>Exam-day checklist</h2><ul class="plain ticks">${JP.DAY_CHECK.map((d) => `<li><label><input type="checkbox" id="day-${d[0]}" data-day="${d[0]}"${P.day[d[0]] ? " checked" : ""}> ${esc(d[1])}</label></li>`).join("")}</ul></section>
        <section class="card"><h2>If something goes wrong</h2><ul class="tight"><li><strong>The tool will not load:</strong> try home Wi-Fi or mobile data. Firewalls may block *.yoodli.ai and storage.googleapis.com.</li><li><strong>You need help:</strong> ${JP.link("create a support case", "https://lso-ssrv-app.cfapps.eu10-004.hana.ondemand.com/")} under the category Scenario Based Assessment. Support runs 24 hours, 5 days a week.</li><li><strong>You pause:</strong> only the AI freezes. The countdown keeps running.</li><li><strong>You prefer no AI:</strong> record an .mp4 of your screen and voice under 1,000 MB, in English. Human review can take up to 20 business days. Make a test recording first, and export at 720p if the file is too large.</li></ul></section>
      </div>
      <section class="card"><h2>What is confirmed, and what is not</h2><div class="table-wrap"><table><thead><tr><th>Item</th><th>What I found</th><th>Source</th></tr></thead><tbody>${JP.FACTS.map((f) => `<tr><td>${esc(f[0])}</td><td>${esc(f[1])}</td><td><a href="${esc(f[3])}" target="_blank" rel="noopener" class="src ${f[2] === "Third-party report" ? "src-third" : f[2].includes("vs") ? "src-conflict" : ""}">${esc(f[2])}</a></td></tr>`).join("")}</tbody></table></div><p class="small muted">The third-party links go to SAP's campaign page, so you can check the details there.</p></section>
      <section class="card"><h2>Live sessions</h2><p>Next dates, in your local time. SAP's session pages show them as free, while the campaign FAQ says the campaign does not include live sessions, so check when you register. These times came from a read of SAP's page that I converted, so confirm them there too.</p><div class="two">${sessionsHtml()}</div></section>
      <section class="card"><h2>Useful links</h2><div class="three">${JP.LINKS.map((g) => `<div><h3>${esc(g[0])}</h3><ul class="tight">${g[1].map((l) => `<li>${JP.link(l[0], l[1])}</li>`).join("")}</ul></div>`).join("")}</div></section>`;
    return { html };
  }

  /* ---------- Shell ---------- */
  const NAV = [["home", "Overview"], ["learn", "Learn"], ["build", "Build lab"], ["n8n", "n8n lab"], ["exam", "Mock exam"], ["certify", "Get certified"]];
  function route() {
    const h = (location.hash || "#home").slice(1);
    const [a, b] = h.split("/");
    return { a: NAV.find((n) => n[0] === a) ? a : "home", b };
  }
  JP.refreshChrome = function () {
    const r = JP.readiness();
    const el = $("rail-score"); if (el) el.textContent = pct(r.overall) + "%";
    const bar = $("rail-bar"); if (bar) bar.style.width = pct(r.overall) + "%";
  };
  let lastKey = "";
  function render(keepScroll) {
    const { a, b } = route();
    let v;
    if (a === "home") v = homeView();
    else if (a === "learn") v = b === "cards" ? cardsView() : b && JP.moduleById(b) ? moduleView(b) : learnIndex();
    else if (a === "build") v = JP.viewBuild(b);
    else if (a === "n8n") v = JP.viewN8n(b);
    else if (a === "exam") v = JP.viewExam();
    else v = certifyView();
    const main = $("view");
    main.innerHTML = v.html;
    if (v.after) v.after();
    JP.applySample();
    document.querySelectorAll(".rail-nav a").forEach((l) => { if (l.dataset.r === a) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
    JP.refreshChrome();
    const key = a + "/" + (b || "");
    if (!keepScroll && key !== lastKey) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    lastKey = key;
    const cur = document.querySelector('.rail-nav a[aria-current="page"]');
    if (cur && cur.scrollIntoView && window.innerWidth < 900) cur.scrollIntoView({ inline: "center", block: "nearest" });
  }
  JP.rerender = function () { render(true); };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (!t || t.disabled) return;
    const fn = JP.actions[t.dataset.act];
    if (fn) fn(t, e);
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.expr) { JP.onExpr(el); return; }
    const fn = JP.onInput[el.id];
    if (fn) fn(el);
  });
  document.addEventListener("change", (e) => {
    const el = e.target, d = el.dataset || {};
    if (d.tick) { JP.P.build.ticks[d.tick] = el.checked; JP.touch(); return; }
    if (d.tickN8n) { JP.P.n8n[d.tickN8n] = el.checked; JP.touch(); return; }
    if (d.cert) { JP.P.certify[d.cert] = el.checked; JP.touch(); const li = el.closest(".cert-step"); if (li) li.classList.toggle("done", el.checked); return; }
    if (d.day) { JP.P.day[d.day] = el.checked; JP.touch(); return; }
    if (d.dec) { JP.onChangeDec(el); return; }
    if (d.rub !== undefined) { JP.onRub(el); return; }
    if (el.id === "plan-date") { JP.P.plan.date = el.value; JP.touch(); const o = $("plan-out"); if (o) o.innerHTML = planText(); return; }
    if (el.id === "window-start") { JP.P.plan.window = el.value; JP.touch(); const o = $("planner-out"); if (o) o.innerHTML = plannerHtml(); return; }
    const fn = JP.onChange[el.id];
    if (fn) fn(el);
  });
  window.addEventListener("hashchange", () => render(false));
  document.addEventListener("submit", (e) => e.preventDefault());

  render(false);
  JP.initCaps(() => render(true));
})();
