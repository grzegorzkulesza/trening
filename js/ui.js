"use strict";
/* ---------- effort: one 5-step scale for every session, tap or drag ---------- */
// Old sessions stored 1–10 (rpe); 1–2 → 1, 3–4 → 2 … 9–10 → 5.
const EFF_TXT = ["", "Bardzo lekko", "Lekko", "W sam raz", "Ciężko", "Maksymalnie"];
// Hints follow the kind of work: reps in reserve only mean something for heavy sets; for everything else, how you breathed.
const EFF_HINT = {lift:["", "zero zmęczenia", "zapas 3+ powtórzeń", "zapas 2 powtórzeń", "zapas 0–1 powtórzenia", "nic więcej"],
  pace:["", "zero zmęczenia", "swobodna rozmowa", "krótkie zdania", "pojedyncze słowa", "do granicy"]};
let effMode = "pace";
const effModeOf = s => s && s.block && s.block.parts.length && fmtKind(s.block.parts[0].fmt).k === "load" ? "lift" : "pace";
const effOf = x => x && (x.eff || (x.rpe ? Math.ceil(x.rpe / 2) : null)) || null;
const effHead = n => n ? `<b>${EFF_TXT[n]}</b>${EFF_HINT[effMode][n]}` : `Dotknij słupka`;
function effHtml(n, key, plan, mode){
  effMode = mode || "pace";
  return `<section class="sec eff"><div class="eff-h"><h2 class="sec-h">Jak ciężko było?${plan ? `<small>plan: ${esc(plan.toLowerCase())}</small>` : ""}</h2></div><p class="eff-v">${effHead(n)}</p>
    <div class="eff-bar" data-eff="${key}" role="slider" aria-label="Wysiłek od 1 do 5" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${n || ""}">${[1,2,3,4,5].map(k => `<span class="${n >= k ? "on" : ""}" style="height:${40 + k * 12}%"></span>`).join("")}</div></section>`;
}
function paintEff(el, n){ [...el.children].forEach((x, i) => { const on = n >= i + 1, was = x.classList.contains("on"); x.classList.toggle("on", on);
    if (on && !was) spring(x, p => ({transform:`scaleY(${.55 + .45 * p})`}), {k:420, c:13, d:(i - (n - 1)) * -25, fill:"none"}); }); el.setAttribute("aria-valuenow", n); const v = el.closest(".eff").querySelector(".eff-v"); if (v) v.innerHTML = effHead(n); }
// What a new value does, per place the bar is used.
const EFF_SET = {
  note(n, el){ const s = current(); if (effOf(s) === n) return; s.eff = n; delete s.rpe; commitSession(s, true); paintEff(el, n); syncFinish(s); },
};
// Pointer events update the bar in place, so a drag is not cut short by a re-render.
function bindEff(){
  document.querySelectorAll(".eff-bar[data-eff]").forEach(el => {
    if (el.dataset.bound) return; el.dataset.bound = "1"; let on = false;
    const set = e => { const r = el.getBoundingClientRect(), t = Math.min(.9999, Math.max(0, (e.clientX - r.left) / r.width)), f = EFF_SET[el.dataset.eff]; if (f) f(Math.floor(t * 5) + 1, el); };
    el.addEventListener("pointerdown", e => { on = true; try { el.setPointerCapture(e.pointerId); } catch(_){} set(e); });
    el.addEventListener("pointermove", e => { if (on) set(e); });
    ["pointerup", "pointercancel"].forEach(k => el.addEventListener(k, () => { on = false; }));
  });
}
/* ---------- sheets ---------- */
function sheetHtml(){
  const sh = S.sheet; if (!sh) return "";
  const s = sh.date ? futureSession(sh.date) : current();
  if (sh.type === "edit"){
    const it = s.items.find(i => i.key === sh.key), ex = exOf(it.ex), idx = s.items.indexOf(it), slot = slotOfItem(it);
    const loads = loadsOf(ex), step = ex.timed ? 15 : ex.dist || ex.minutes ? 5 : 1;
    const variants = it.swap ? [] : ladderOf(slot).filter(id => EX[id] && exAvailable(EX[id]));
    const diff = it.load !== it.planLoad || it.ex !== it.planEx ? "inaczej niż w planie" : it.reps === it.planReps ? "jak w planie" : (it.reps > it.planReps ? "+" : "−") + (ex.side ? Math.abs(it.reps - it.planReps) : shownReps(ex, Math.abs(it.reps - it.planReps))) + (ex.timed ? " s" : ex.dist ? " m" : ex.minutes ? " min" : "") + (ex.side ? " na stronę" : "") + " względem planu";
    const cols = Math.min(3, loads.length);
    return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Zmiana ćwiczenia">${SHEET_X}
      <header><h2>${esc(ex.name)}</h2><p class="sub">${s.block ? esc(wodTitle(s.block, s.items)) : s.kind === "strength" ? "Circuit, " + (idx+1) + "/" + s.items.length : kindLabel(s.kind)} · w planie ${esc(it.scheme ? it.scheme.join("-") + ", każda seria ciężej" : exOf(it.planEx).name + " " + doseText(it.planEx, it.planLoad, it.planReps))}</p>
        ${(slot && slot.claudeNote || it.claudeNote) && !it.swap ? `<p class="sub">Od Claude: ${esc(slot && slot.claudeNote || it.claudeNote)}</p>` : ""}</header>
      ${variants.length > 1 ? `<section class="sec"><h3 class="sec-h">Variant</h3><div class="chips">${variants.map(id => { const v = EX[id];
        return `<button class="pill ${it.ex === id ? "on" : ""}" data-act="set-variant" data-ex="${id}" aria-pressed="${it.ex === id}">${esc(v.name + (v.tag ? " (" + v.tag + ")" : ""))}</button>`; }).join("")}</div></section>` : ""}
      ${it.sets && it.scheme ? `<section class="sec"><h3 class="sec-h">Serie · powtórzenia × ciężar</h3>${setsHtml(it)}</section>` : ""}
      ${it.sets && it.scheme ? "" : ex.bb ? (() => { const kg = LOADS[it.load] ? LOADS[it.load].bb : BAR, i = BB_LOADS.indexOf(it.load);
        return `<section class="sec"><h3 class="sec-h">Load</h3><div class="big-step"><button data-act="bbload" data-d="-1" aria-label="Lżej" ${i <= 0 ? "disabled" : ""}>−</button><span class="v"><b>${plKg(kg)} kg</b></span><button data-act="bbload" data-d="1" aria-label="Ciężej" ${i >= BB_LOADS.length - 1 ? "disabled" : ""}>+</button></div></section>`; })()
      : loads.length > 1 ? `<section class="sec"><h3 class="sec-h">Load</h3><div class="choices" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${loads.map(l =>
        `<button class="choice ${it.load === l ? "on" : ""}" style="flex-direction:row;gap:8px" data-act="set-load" data-l="${l}" aria-pressed="${it.load === l}">${dotHtml(l)}${esc(LOADS[l].label)}</button>`).join("")}</div></section>` : ""}
      ${it.sets && it.scheme ? "" : `<section class="sec"><h3 class="sec-h">${ex.timed || ex.minutes ? "Time" : ex.dist || ex.m ? "Distance" : ex.interval ? "Rounds" : "Reps"}${s.kind === "strength" && !s.block ? " per round" : ""}</h3>
        <label class="big-in">${ex.side ? `<span class="u">2 ×</span>` : ""}<input data-sh="reps" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="${ex.dist || ex.m ? "Dystans" : "Powtórzenia"}" value="${ex.side ? it.reps : shownReps(ex, it.reps)}"><span class="u">${ex.timed ? "s" : ex.dist || ex.m ? "m" : ex.minutes ? "min" : ex.cal ? "cal" : ""}</span></label>
        <p class="big-in-d">${esc(diff)}</p></section>`}
      <p class="note">${s.future ? "Zmiana tylko w planie na " + ddmm(s.date) + "." : it.swap || s.block ? "Zmiana tylko na dziś. Plan się nie zmienia." : "Zmiana zostaje w planie na następne treningi."}</p>
      ${s.future && it.userEdit ? `<button class="linkbtn" data-act="f-reset">Przywróć plan</button>` : ""}
      ${lastPerf(it.ex, s.date) ? `<button class="linkbtn" data-act="ex-hist" data-ex="${it.ex}">Historia ćwiczenia</button>` : ""}
      <div class="card"><button class="row" data-act="swap" style="min-height:56px"><span class="main"><span class="name" style="font-weight:400">${it.swap ? "Wróć do planu albo zamień na inne" : s.kind === "mobility" || s.future ? "Zamień na inne ćwiczenie" : "Zamień na inne ćwiczenie (tylko dziś)"}</span></span>${CHEV}</button></div>
      <button class="btn" data-act="close">Gotowe</button></div>`;
  }
  if (sh.type === "swap"){
    const it = s.items.find(i => i.key === sh.key), slot = slotOfItem(it);
    const lad = ladderOf(slot), slotBb = !!exOf(slot.ex).bb;
    const order = {"łatwiej":1, "podobnie":2, "trudniej":3};
    const cur = exOf(it.ex), opts = Object.values(EX).filter(e => e.pattern === slot.pattern && e.id !== it.ex && exAvailable(e) && (e.id === slot.ex || !lad.includes(e.id)) && (!cur.m || e.m))
      .sort((a, b) => (a.id === slot.ex ? -1 : a.alt ? order[a.rel] || 4 : 0) - (b.id === slot.ex ? -1 : b.alt ? order[b.rel] || 4 : 0));
    const optRow = e => { const load = e.id === slot.ex ? fitLoad(e, slot.load) : fitLoad(e, e.def[0]), reps = e.id === slot.ex ? slot.reps : convertM(it.ex, e.id, it.reps) || e.def[1];
      return `<button class="row swap-row" data-act="pick" data-ex="${esc(e.id)}"><span class="main"><span class="name">${esc(e.name)}</span><span class="sub">${dotHtml(load)}${esc(doseText(e.id, load, reps))}</span></span><span class="tag">${e.id === slot.ex ? "z planu" : e.alt ? esc(e.rel || "zamiennik") : !!e.bb !== slotBb ? (e.bb ? "sztanga" : "bez sztangi") : "wariant"}</span></button>`; };
    return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Zamiana ćwiczenia">${SHEET_X}
      <header class="head"><div><h2>Zamień</h2><p class="sub">${esc(exOf(it.ex).name)} · ${esc(PATTERNS[slot.pattern] || "")}</p></div></header>
      <div class="card">${opts.map(optRow).join("") || `<div class="row"><span class="main"><span class="sub">Brak zamienników dla włączonego sprzętu.</span></span></div>`}</div></div>`;
  }
  if (sh.type === "area") return areaSheetHtml(sh.c);
  if (sh.type === "how") return howSheetHtml(sh.ex, sh.dose);
  if (sh.type === "move") return moveSheetHtml(sh.date);
  if (sh.type === "scale") return scaleSheetHtml();
  if (sh.type === "pat") return patSheetHtml(+sh.i);
  if (sh.type === "done-menu"){
    const it = (act, icon, t, sub, red) => `<button class="menu-it${red ? " red" : ""}" data-act="${act}" data-id="${esc(sh.id)}">${icon}<span><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}</span></button>`;
    const ic = p => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const x = S.sessions[sh.id] || {};
    return `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc((x.items ? sessTitle(x) : "") + ", " + shortDate(x.date || today()))}">${SHEET_X}
      <div class="menu">${it("done-det", ic('<path d="M4 6h16M4 12h16M4 18h10"/>'), "Szczegóły treningu")}${it("edit-done", ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), "Popraw wynik")}
      <i class="menu-sep"></i>${it("undo-ask", ic('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'), "Nie zrobiłem tego treningu", "", true)}</div></div>`;
  }
  if (sh.type === "day-menu") return changeSheetHtml(sh.date);
  if (sh.type === "confirm"){
    return `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(sh.title)}">${SHEET_X}
      <header><h2>${esc(sh.title)}</h2><p class="sub">${esc(sh.text)}</p></header>
      <div class="push" style="margin-top:0"><button class="btn" data-act="${sh.act}">${esc(sh.yes)}</button><button class="btn plain" data-act="close">${esc(sh.no)}</button></div></div>`;
  }
  return "";
}
const SHEET_X = `<button class="icon-btn sheet-x" data-act="close" aria-label="Zamknij"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
let sheetOut = 0;
// Hold timer in the how-to sheet. Stops whenever the sheet changes or closes.
let holdT = null;
function holdStop(reset){ if (holdT){ clearInterval(holdT.id); holdT = null; } const box = $(".hold-timer"); if (box && reset !== false){ box.classList.remove("on", "end"); box.querySelector(".ht-time").textContent = mmss(+box.dataset.sec); box.querySelector(".ht-btn").textContent = "Start"; } }
function holdBeep(){ try { const C = window.AudioContext || window.webkitAudioContext, c = holdT && holdT.ctx || new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .35); } catch(e){} try { navigator.vibrate && navigator.vibrate(300); } catch(e){} }
function holdToggle(){
  const box = $(".hold-timer"); if (!box) return;
  if (holdT){ holdStop(); return; }
  let ctx = null; try { const C = window.AudioContext || window.webkitAudioContext; ctx = new C(); ctx.resume && ctx.resume(); } catch(e){}
  const end = Date.now() + +box.dataset.sec * 1000;
  box.classList.add("on"); box.classList.remove("end"); box.querySelector(".ht-btn").textContent = "Stop";
  const tick = () => { const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); const t = box.querySelector(".ht-time"); if (t) t.textContent = mmss(left);
    if (left <= 0){ holdBeep(); clearInterval(holdT.id); holdT = null; box.classList.remove("on"); box.classList.add("end"); box.querySelector(".ht-btn").textContent = "Jeszcze raz"; } };
  holdT = {id:setInterval(tick, 250), ctx}; tick();
}
function renderSheet(){
  if (holdT && !(S.sheet && S.sheet.type === "how")) holdStop(false);
  const w = $("#sheet"), was = !w.hidden && !w.dataset.closing;
  if (!S.sheet){ if (!was || calm()){ w.hidden = true; w.innerHTML = ""; delete w.dataset.closing; return; }
    // Closing: the sheet drops and the backdrop fades, then it is cleared.
    const t = ++sheetOut, sh = w.querySelector(".sheet"); w.dataset.closing = "1";
    w.animate([{background:"rgba(0,0,0,.5)"}, {background:"rgba(0,0,0,0)"}], {duration:200, fill:"forwards"});
    const a = sh && sh.animate([{transform:"translateY(0)"}, {transform:"translateY(105%)"}], {duration:200, easing:"cubic-bezier(.5,0,.9,.6)", fill:"forwards"});
    const done = () => { if (t !== sheetOut || S.sheet) return; w.getAnimations().forEach(x => x.cancel()); w.hidden = true; w.innerHTML = ""; delete w.dataset.closing; };
    if (a) a.finished.then(done, done); else done(); return; }
  sheetOut++; if (w.dataset.closing){ w.getAnimations({subtree:true}).forEach(x => x.cancel()); delete w.dataset.closing; }
  w.innerHTML = sheetHtml(); w.hidden = false;
  if (!was){ w.animate([{background:"rgba(0,0,0,0)"}, {background:"rgba(0,0,0,.5)"}], {duration:220});
    // Opening: the sheet comes up from below on a spring and settles with a little give.
    spring(w.querySelector(".sheet"), p => ({transform:`translateY(${(1 - p) * 100}%)`}), {k:260, c:25, fill:"none"}); }
}

/* ---------- render ---------- */
function render(){
  const v = S.view;
  const html = !S.loaded || v === "home" ? renderHome() : v === "note" ? renderNote() : v === "detail" ? (S.sessions[S.detail?.id] ? doneScreen(S.sessions[S.detail.id]) : renderHome()) : v === "plan" ? planScreen(S.detail.date, S.detail.kind) : v === "progress" ? renderProgress() : v === "cat" ? renderCat() : v === "ex" ? renderExHistory() : v === "coverage" ? renderCoverage()
    : v === "settings" ? renderSettings() : v === "week" ? renderWeek() : v === "board" ? renderBoard() : v === "anim" ? renderAnimLab() : v === "donedet" && String(S.detId).startsWith("h:") ? renderHistDay(S.detId) : v === "donedet" ? (S.sessions[S.detId] ? doneDetails(S.sessions[S.detId]) : renderHome()) : renderPrep();
  const g = applyAccent();
  $("#app").innerHTML = html + (S.loaded && TAB_VIEWS.includes(v) ? tabsHtml(g) : "");
  S.shownDay = today();
  fitDayTitle();
  renderSheet();
  bindEff();
  afterRender();
  document.body.classList.toggle("on-board", v === "board"); bdRun();
}
// Moments that play once per occasion, started in the same frame as the render so nothing flashes in its final state first.
const played = new Set();
function afterRender(){
  const once = (k, f) => { if (!played.has(k)){ played.add(k); f(); } };
  if (S.justDone && $(".screen.fin")){ once("fin" + S.justDone, () => { if ($(".cheer.lu.ev")) playLevelUp(); else playSummary(); }); }
  const card = $(".day-card.just"); if (card) once("card" + S.cheerCard, () => playCardDone(card));
  if ((S.view === "progress" || S.view === "cat" || S.view === "anim") && S.lastView !== S.view) growBars();
  if (S.glideFrom){ glideDay(S.glideFrom); S.glideFrom = null; }
  if (S.wrapFrom){ wrapDay(S.wrapFrom); S.wrapFrom = null; }
  if (pressed && performance.now() - pressed.t < 500){ const p = pressed; pressed = null;
    const el = [...document.querySelectorAll("#app button, #app .day-card, #sheet button")].find(x => pressId(x) === p.id); if (el) pressBounce(el, p.from); }
  // A switch redrawn by the render: show it in its old position for a moment, so the knob still travels.
  if (S.swFlip){ const el = $(S.swFlip); S.swFlip = null; if (el && !calm()){ el.classList.add("flip"); el.getBoundingClientRect(); el.classList.remove("flip"); } }
  S.lastView = S.view;
}
// J5: the finished day's card: badge springs in with a twist, the card nudges sideways and settles.
function playCardDone(card){
  spring(card.querySelector(".status.done"), p => ({transform:`scale(${p}) rotate(${-20 * (1 - p)}deg)`}), {k:320, c:13, d:220});
  spring(card, p => ({transform:`translateX(${7 * (1 - p)}px)`}), {k:520, c:9, d:260, fill:"none"});
}
// Progress bars grow from zero, one after another, when the screen opens.
function growBars(){ document.querySelectorAll("#app .bar i, #app .a-bar i").forEach((el, i) => { if (i > 24) return; const w = el.style.width; spring(el, p => ({width:`calc(${w} * ${Math.max(0, p)})`}), {k:110, c:18, d:60 + i * 35}); }); }
// Picking another day: the selection square glides from the old day to the new one.
function glideDay(from){
  const to = $(".wk-c.on .n"); if (!to || calm()) return; const r = to.getBoundingClientRect(); if (Math.abs(r.left - from.left) < 2) return;
  const cs = getComputedStyle(to), g = document.createElement("span"), strip = $(".wk-strip"), sr = strip.getBoundingClientRect();
  strip.style.position = "relative"; strip.querySelectorAll(".wk-c").forEach(c => { c.style.position = "relative"; c.style.zIndex = "1"; });
  Object.assign(g.style, {position:"absolute", boxSizing:"border-box", left:(r.left - sr.left) + "px", top:(r.top - sr.top) + "px", width:r.width + "px", height:r.height + "px",
    background:cs.backgroundColor, boxShadow:cs.boxShadow, border:cs.border, outline:cs.outline, outlineOffset:cs.outlineOffset, borderRadius:cs.borderRadius, zIndex:"0", pointerEvents:"none"});
  const keep = to.getAttribute("style") || ""; Object.assign(to.style, {background:"transparent", boxShadow:"none", borderColor:"transparent", outlineColor:"transparent"});
  strip.appendChild(g); const dx = from.left - r.left, st = Math.min(.45, Math.abs(dx) / 260);
  // Travels on a spring, stretching along the way and squashing a touch when it lands.
  const a = spring(g, p => { const m = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI); return {transform:`translateX(${dx * (1 - p)}px) scale(${1 + st * m}, ${1 - st * .35 * m})`}; }, {k:240, c:19});
  const end = () => { g.remove(); to.setAttribute("style", keep); };
  if (a) a.finished.then(end, end); else end();
}
// Another week: the selection leaves the strip in the direction of travel and comes back in from the other edge onto the new day.
function wrapDay({r:from, dir}){
  const to = $(".wk-c.on .n"), strip = $(".wk-strip"); if (!to || !strip || calm() || !dir) return;
  const r = to.getBoundingClientRect(), sr = strip.getBoundingClientRect(), cs = getComputedStyle(to), g = document.createElement("span");
  strip.style.position = "relative"; strip.style.clipPath = "inset(-4px 0)"; strip.querySelectorAll(".wk-c").forEach(c => { c.style.position = "relative"; c.style.zIndex = "1"; });
  Object.assign(g.style, {position:"absolute", boxSizing:"border-box", left:(r.left - sr.left) + "px", top:(r.top - sr.top) + "px", width:r.width + "px", height:r.height + "px",
    background:cs.backgroundColor, borderRadius:cs.borderRadius, zIndex:"0", pointerEvents:"none"});
  const keep = to.getAttribute("style") || ""; Object.assign(to.style, {background:"transparent", boxShadow:"none"});
  strip.appendChild(g);
  // Distances relative to the target cell: the old spot, just past the exit edge, just before the entry edge.
  const start = from.left - r.left, out = dir > 0 ? sr.right - r.left + 4 : sr.left - r.right - 4, back = dir > 0 ? sr.left - r.right - 4 : sr.right - r.left + 4;
  const d1 = Math.abs(out - start), d2 = Math.abs(back), k = d1 / (d1 + d2 || 1);
  const a = g.animate([{transform:`translateX(${start}px)`, easing:"cubic-bezier(.4,0,1,1)"}, {transform:`translateX(${out}px)`, offset:k},
    {transform:`translateX(${back}px)`, offset:k, easing:"cubic-bezier(0,0,.2,1)"}, {transform:"translateX(0)"}], {duration:420});
  const end = () => { g.remove(); to.setAttribute("style", keep); strip.style.clipPath = ""; };
  a.finished.then(end, end);
}
function fitDayTitle(){
  const h = $(".day-h"); if (!h) return;
  let fits; try { fits = JSON.parse(h.dataset.fits); } catch(e){ return; }
  for (const t of fits){ h.textContent = t; if (h.scrollWidth <= h.clientWidth + 1) return; }
}
window.addEventListener("resize", fitDayTitle);
// Screens have a depth; going deeper slides the new screen in from the right over the old one, going back slides the old one away (like the back swipe).
const DEPTH = {coverage:0, anim:2, donedet:2, home:0, prep:1, detail:1, plan:1, settings:1, board:2, week:2, progress:0, note:2, cat:2, ex:2};
let noAnim = false;
// J5: the save button springs into a circle, the tick draws, a ring ripples out, then the action runs.
function saveMorph(b, then){
  if (b.classList.contains("saving")) return;
  const w0 = b.offsetWidth; b.classList.add("saving"); b.innerHTML = `<svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true"><path d="M6 14l6 6 10-12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40"/></svg><span class="ripple"></span>`;
  if (calm()){ then(); return; }
  spring(b, p => ({width:(w0 + (64 - w0) * p) + "px", borderRadius:Math.min(32, 32 * p) + "px"}), {k:260, c:20});
  spring(b.querySelector("path"), p => ({strokeDashoffset:40 * (1 - Math.min(1, p))}), {k:300, c:24, d:170});
  b.querySelector(".ripple").animate([{transform:"scale(.7)", opacity:.7}, {transform:"scale(2.3)", opacity:0}], {duration:600, delay:220, fill:"both", easing:"cubic-bezier(.22,1,.36,1)"});
  setTimeout(then, 560);
}
// J5: a chosen button squashes and springs back after the screen is redrawn.
function tapPop(act, v){ const el = document.querySelector(`#app [data-act="${act}"][data-v="${v}"]`); spring(el, p => ({transform:`scale(${1 + .09 * (1 - p)}, ${1 - .1 * (1 - p)})`}), {k:520, c:11, fill:"none"}); }
function go(view){
  const from = S.view, d = (DEPTH[view] ?? 1) - (DEPTH[from] ?? 1);
  const anim = !noAnim && d !== 0 && from !== view && !calm() && !(view === "prep" && S.justDone);
  const snap = anim ? snapLayer() : null;
  if (view !== "note") S.editId = null; if (view !== "prep") S.justDone = null; S.view = view; S.sheet = null; render(); window.scrollTo(0, 0);
  if (snap) slide(snap, d > 0 ? "push" : "pop");
}
// Snapshot of the screen as it is now, fixed in place.
function snapLayer(){
  const app = $("#app"), layer = document.createElement("div"); layer.className = "swp-layer";
  const inner = app.cloneNode(true); inner.style.transform = `translateY(${-scrollY}px)`; layer.appendChild(inner);
  const shade = document.createElement("div"); shade.className = "swp-shade";
  return {layer, shade};
}
function slide({layer, shade}, kind){
  const app = $("#app"), w = innerWidth, ms = 280, ease = `transform ${ms}ms cubic-bezier(.2,.8,.2,1), opacity ${ms}ms`;
  if (kind === "push"){
    // Old screen underneath, drifting left and darkening; new screen on top, coming from the right.
    Object.assign(layer.style, {zIndex:"38", boxShadow:"none"}); shade.style.zIndex = "39"; shade.style.opacity = "0";
    document.body.append(layer, shade);
    Object.assign(app.style, {position:"relative", zIndex:"40", background:"var(--bg)", boxShadow:"-8px 0 24px rgba(0,0,0,.25)", transform:`translateX(${w}px)`});
    app.getBoundingClientRect();
    [app, layer, shade].forEach(el => el.style.transition = ease);
    app.style.transform = "translateX(0)"; layer.style.transform = `translateX(${-w * 0.3}px)`; shade.style.opacity = "0.35";
  } else {
    // Old screen on top, sliding right; the screen we return to waits underneath.
    document.body.append(shade, layer);
    app.style.transform = `translateX(${-w * 0.3}px)`; app.getBoundingClientRect();
    [app, layer, shade].forEach(el => el.style.transition = ease);
    layer.style.transform = `translateX(${w}px)`; app.style.transform = "translateX(0)"; shade.style.opacity = "0";
  }
  setTimeout(() => { layer.remove(); shade.remove(); ["transition", "transform", "position", "zIndex", "background", "boxShadow"].forEach(k => app.style[k] = ""); }, ms + 30);
}
// Opening the app shows today: always after the date changed, and after a break of 30 min or more unless a workout or its note is open.
let hiddenAt = 0;
function backToToday(force){
  if (!force && ["prep", "note", "board"].includes(S.view)) return;
  Object.assign(S, {view:"home", sel:null, weekOff:0, sheet:null, kind:null}); render(); window.scrollTo(0, 0);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden){ hiddenAt = Date.now(); return; }
  if (!S.loaded) return;
  if (S.shownDay && S.shownDay !== today()) backToToday(true);
  else if (hiddenAt && Date.now() - hiddenAt >= 30 * 60000) backToToday(false);
});
setInterval(() => { if (S.loaded && !document.hidden && S.shownDay && S.shownDay !== today()) backToToday(true); }, 60000);

/* ---------- actions ---------- */
function setItem(s, it, patch, variant = false){
  Object.assign(it, patch);
  if (s.future){ const o = ((S.profile.over ||= {})[s.date] ||= {}); o[it.key] = {ex:it.ex, load:it.load, reps:it.reps, user:true}; if (it.sets) o[it.key].sets = it.sets; if (it.setReps) o[it.key].setReps = it.setReps; commitProfile(); return; }
  const sl = it.part != null ? null : slotByKey(it.key);
  if (sl && !it.swap){
    if (variant) sl.ex = it.ex;
    if (sl.ex === it.ex){ sl.load = it.load; sl.reps = it.reps; commitProfile(); }
  }
  commitSession(s);
}
function finishSession(){
  const s = current(), past = !!S.editId;
  clearTimeout(debouncers[s.id]);
  const t = $("#sessionNote"); if (t) s.note = t.value;
  s.status = "done"; s.finishedAt = Date.now();
  s.items.forEach(it => it.done = s.rounds);
  // Row 2000 m time straight from the note ("8:45", "8 min 45 s"), so the level shows up even before Claude's review.
  if (s.items.some(it => exOf(it.ex).test)){ const n = s.note || "", m = n.match(/(\d{1,2})\s*[:.]\s*(\d{2})\b/) || n.match(/(\d{1,2})\s*min\w*\s*(?:i\s*)?(\d{1,2})\s*s/i);
    const sec = m ? +m[1] * 60 + +m[2] : 0; if (sec >= 300 && sec <= 900) s.bench = {...(s.bench || {}), row2000:sec}; }
  S.micHint = false;
  const had = reviewFor(s.id);
  if (!noteOk(s)) return;
  if (s.kind === "strength") s.dur = s.timed ? tmSecs(tmOf(s)) : null;
  const legacy = () => (s.note || "") !== (s.reviewedNote || "") || (s.dur || 0) !== (s.reviewedDur || 0) || JSON.stringify(s.score || {}) !== (s.reviewedScore || "{}") || modsKey(s) !== (s.reviewedMods || modsKey(s));
  const changed = !had || photoOf(s.id) || (s.reviewedKey ? reviewKey(s) !== s.reviewedKey : legacy() || past);
  if (s.kind !== "mobility" && Sync.url && changed){
    s.reviewedDur = s.dur || 0; s.reviewedScore = JSON.stringify(s.score || {}); s.reviewedMods = modsKey(s); s.reviewedKey = reviewKey(s);
    s.reviewedNote = s.note || "";
    commitSession(s);
    Sync.setPendingReview({id:s.id, force:!!had, prev:had ? had.title + had.text : ""});
    if (past){ S.detail = {id:s.id}; go("detail"); } else { S.justDone = S.cheerCard = s.id; go("prep"); }
    Sync.review(s.id, !!had);
  } else { commitSession(s); if (past){ S.detail = {id:s.id}; go("detail"); } else { S.justDone = S.cheerCard = s.id; } if (!past) go(s.kind !== "mobility" && Sync.url ? "prep" : "home"); }
}

async function backup(btn){
  const data = JSON.stringify({app:"trening", v:2, exportedAt:new Date().toISOString(), profile:S.profile, sessions:S.sessions, btwb:loadHist()}, null, 1);
  const name = "trening-kopia-" + today() + ".json";
  try {
    const file = new File([data], name, {type:"application/json"});
    if (navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:"Kopia zapasowa: trening"}); markBackup(); btn.textContent = "Kopia zapisana"; return; }
  } catch(e){ if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], {type:"application/json"})); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  markBackup(); btn.textContent = "Kopia zapisana";
}
function markBackup(){ S.profile.lastBackup = today(); commitProfile(); }
function backupAgeDays(){ if (!S.profile.lastBackup) return null; return Math.round((parseYmd(today()) - parseYmd(S.profile.lastBackup)) / 86400000); }
function importBackup(file){
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || d.app !== "trening" || !d.profile || typeof d.sessions !== "object") throw 0;
      S.profile = mergeProfile(d.profile); S.sessions = d.sessions; Store.replaceAll(S.profile, S.sessions); if (Array.isArray(d.btwb) && d.btwb.length) saveHist(d.btwb);
      S.notice = "Kopia wczytana: " + Object.keys(d.sessions).length + " sesji.";
    } catch(e){ S.notice = "To nie jest kopia zapasowa z tej aplikacji."; }
    render();
  };
  r.readAsText(file);
}


/* ---------- events ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b){ if (e.target.id === "sheet" && S.sheet && S.sheet.type !== "confirm"){ S.sheet = null; renderSheet(); } return; }
  if (!S.loaded) return;
  const act = b.dataset.act, s = S.sheet && S.sheet.date ? futureSession(S.sheet.date) : current();
  const editIt = () => s.items.find(i => i.key === S.sheet?.key);
  switch (act){
    case "go": { const back = S.view === "donedet" && b.dataset.v === "coverage"; if (b.dataset.v === "coverage" && !back) S.covEnd = null; go(b.dataset.v); if (back) window.scrollTo(0, S.covY || 0); break; }
    case "cat": S.cat = b.dataset.c; S.catGroup = null; go("cat"); break;
    case "area": S.sheet = {type:"area", c:b.dataset.c}; renderSheet(); break;
    case "how": S.sheet = {type:"how", ex:b.dataset.ex, dose:b.dataset.dose}; renderSheet(); break;
    case "hold-timer": holdToggle(); break;
    case "move": S.sheet = {type:"move", date:b.dataset.date}; renderSheet(); break;
    case "noeq-menu": S.sheet = null; renderSheet(); setNoEq(b.dataset.date, !noEqOn(b.dataset.date)); break;
    case "move-to": S.sheet = null; renderSheet(); moveDay(b.dataset.from, b.dataset.to); break;
    case "scale": S.sheet = {type:"scale"}; renderSheet(); break;
    case "cov-r": { const w = covWindow(), z = w.to; S.covR = b.dataset.r; S.covEnd = w.next ? z : null; render(); break; }
    case "cov-go": { const w = covWindow(), i = Number(b.dataset.d); if (i < 0 && w.prev) S.covEnd = w.prev; else if (i > 0) S.covEnd = w.next; render(); break; }
    case "cov-month": S.covR = covRange() === "all" ? "y" : "6"; S.covEnd = b.dataset.date < today() ? b.dataset.date : null; render(); window.scrollTo(0, 0); break;
    case "pat": S.sheet = {type:"pat", i:b.dataset.i}; renderSheet(); break;
    case "home": go("home"); break;
    case "open": S.kind = b.dataset.kind; go("prep"); break;
    case "detail": try { localStorage.setItem("trening:seen-review", b.dataset.id); } catch(e2){} S.detail = {id:b.dataset.id}; go("detail"); break;
    case "plan-detail": S.detail = {date:b.dataset.date, kind:b.dataset.kind}; go("plan"); break;
    case "cat-g": S.catGroup = b.dataset.g; render(); break;
    case "pick-day": { const o = $(".wk-c.on .n"); if (o) S.glideFrom = o.getBoundingClientRect(); } S.sel = b.dataset.date === today() ? null : b.dataset.date; render(); break;
    case "wk": { const off = Math.max(wkMin(), Math.min(WK_MAX, (S.weekOff || 0) + Number(b.dataset.d))); if (off === (S.weekOff || 0)) break; S.weekOff = off;
      // Another week always opens on its Monday.
      const nd = ymd(mondayOf(today(), off)); S.sel = nd === today() ? null : nd;
      { const o = $(".wk-c.on .n"); if (o) S.wrapFrom = {r:o.getBoundingClientRect(), dir:Math.sign(Number(b.dataset.d))}; } render(); break; }
    case "wk-today": S.weekOff = 0; S.sel = null; render(); break;
    case "theme": try { if (b.dataset.v === "auto") localStorage.removeItem(KEY_THEME); else localStorage.setItem(KEY_THEME, b.dataset.v); } catch(e2){} applyTheme(); render(); break;
    case "back-prep": if (S.editId){ S.detail = {id:S.editId}; S.editId = null; go("detail"); } else go("prep"); break;
    case "edit-done": S.editId = b.dataset.id; S.sheet = null; renderSheet(); go("note"); break;
    case "note": go("note"); break;
    case "photo-del": setPhoto(current().id, null); render(); break;
    case "finish": saveMorph(b, finishSession); break;
    case "lab": labRun(b.dataset.v, b); break;
    case "lab-close": S.lab = null; render(); break;
    case "event-close": { const el = $(".cheer.lu.ev"), sc = $(".ev-scrim"); S.justDone = null;
      if (el && !calm()){ el.animate([{opacity:1, transform:"none"}, {opacity:0, transform:"translateY(40px) scale(.96)"}], {duration:200, easing:"cubic-bezier(.5,0,.9,.6)", fill:"forwards"}); if (sc) sc.animate([{opacity:1}, {opacity:0}], {duration:220, fill:"forwards"}); setTimeout(render, 210); } else render(); break; }
    case "done-menu": S.sheet = {type:"done-menu", id:b.dataset.id}; renderSheet(); break;
    case "day-menu": S.sheet = {type:"day-menu", date:b.dataset.date}; renderSheet(); break;
    case "noeq": setNoEq(b.dataset.date, !noEqOn(b.dataset.date)); break;
    case "done-det": if (S.view === "coverage") S.covY = scrollY; S.detId = b.dataset.id; S.detBack = S.view; S.sheet = null; renderSheet(); go("donedet"); break;
    case "undo-ask": S.sheet = {type:"confirm", title:"Nie zrobiłem tego treningu", text:"Usuwa wynik, notatkę i ocenę. Trening wraca do planu. Tego nie da się cofnąć.", act:"undo-done", yes:"Usuń wynik", no:"Anuluj", id:S.sheet && S.sheet.id}; renderSheet(); break;
    case "undo-done": { const id = S.sheet && S.sheet.id; S.sheet = null; if (id) undoDone(id); break; }
    case "review": Sync.retryReview(); break;
    case "preview-all": Sync.previewAll(); break;
    case "seen": try { localStorage.setItem("trening:seen-review", b.dataset.id); } catch(e2){} render(); break;
    case "edit": { if (s.status !== "prep") return; const key = b.dataset.key || S.sheet?.key, it = s.items.find(i => i.key === key); if (it && ensureSets(s, it)) commitSession(s);
      S.sheet = {type:"edit", key}; renderSheet(); render(); break; }
    case "set-variant": { const it = editIt(); if (!it) return; const ex = EX[b.dataset.ex]; if (!ex || ex.id === it.ex) return;
      setItem(s, it, {ex:ex.id, load:fitLoad(ex, loadsOf(ex).includes(it.load) ? it.load : ex.def[0]), reps:ex.def[1]}, true); renderSheet(); render(); break; }
    case "setbb": case "setrp": { const it = s.items.find(i => i.key === (b.dataset.key || S.sheet?.key)); if (!it || !it.sets) return; const k = +b.dataset.i, d = Number(b.dataset.d);
      const sets = it.sets.slice(), reps = setReps(it).slice();
      if (act === "setbb"){ const i = BB_LOADS.indexOf(sets[k]) + d; if (i < 0 || i >= BB_LOADS.length) return; sets[k] = BB_LOADS[i]; }
      else { if (reps[k] + d < 1) return; reps[k] += d; }
      if (!s.future && s.status !== "prep") s.rx = false;
      setItem(s, it, {sets, setReps:reps, ...topSet(it, sets, reps)});
      if (S.sheet) renderSheet();
      const row = !S.sheet && document.querySelector(`[data-pfrow="${it.key}"]`);
      if (row) row.outerHTML = perfRow(it); else render();
      break; }
    case "bbload": { const it = editIt(); if (!it) return; const i = BB_LOADS.indexOf(it.load) + Number(b.dataset.d); if (i < 0 || i >= BB_LOADS.length) return; setItem(s, it, {load:BB_LOADS[i]}); renderSheet(); render(); break; }
    case "set-load": { const it = editIt(); if (!it) return; setItem(s, it, {load:b.dataset.l}); renderSheet(); render(); break; }
    case "reps": { const it = editIt(); if (!it) return; const r = it.reps + Number(b.dataset.d); if (r < 1) return; setItem(s, it, {reps:r}); renderSheet(); render(); break; }
    case "swap": S.sheet = {type:"swap", key:S.sheet.key, date:S.sheet.date}; renderSheet(); break;
    case "fedit": S.sheet = {type:"edit", key:b.dataset.key, date:b.dataset.date}; renderSheet(); break;
    case "f-reset": { const o = (S.profile.over || {})[S.sheet.date]; if (o){ delete o[S.sheet.key]; if (!Object.keys(o).length) delete S.profile.over[S.sheet.date]; commitProfile(); } renderSheet(); render(); break; }
    case "ex-hist": S.exView = b.dataset.ex; S.exFrom = S.view; S.sheet = null; renderSheet(); go("ex"); break;
    case "sc-mode": { const sc = s.score || (s.score = {}); sc.mode = b.dataset.v; commitSession(s, true); render(); setTimeout(() => tapPop("sc-mode", b.dataset.v), 0); break; }
    case "rx": { setTimeout(() => tapPop("rx", b.dataset.v), 0); s.rx = b.dataset.v === "1"; if (s.rx){ s.items.forEach(it => { Object.assign(it, {ex:it.planEx, load:it.planLoad, reps:it.planReps, swap:null}); if (it.planSets){ it.sets = it.planSets.slice(); it.setReps = null; } }); s.pfmt = {}; } commitSession(s, true); render(); break; }
    case "pf-swap": S.sheet = {type:"swap", key:b.dataset.key, perf:true}; renderSheet(); break;
    case "pick": {
      const it = editIt(); if (!it) return;
      const id = b.dataset.ex, ex = exOf(id), sl = slotOfItem(it), conv = convertM(it.ex, id, it.reps);
      if (sl && id === sl.ex) setItem(s, it, {ex:id, load:fitLoad(ex, sl.load), reps:sl.reps, swap:null});
      else if (s.kind === "mobility") setItem(s, it, {ex:id, load:fitLoad(ex, ex.def[0]), reps:ex.def[1], swap:null}, true);
      else if (s.future) setItem(s, it, {ex:id, load:fitLoad(ex, ex.def[0]), reps:conv || ex.def[1]});
      else { Object.assign(it, {ex:id, load:fitLoad(ex, ex.def[0]), reps:conv || ex.def[1], swap:{from:it.swap ? it.swap.from : it.ex}}); commitSession(s); }
      S.sheet = S.sheet && S.sheet.perf ? null : {type:"edit", key:it.key, date:S.sheet && S.sheet.date}; renderSheet(); render(); break;
    }
    case "rounds": { const r = Math.max(1, Math.min(5, s.rounds + Number(b.dataset.d))); s.rounds = r; S.profile.rounds = r; commitProfile(); commitSession(s); render(); break; }
    case "mic": { S.micHint = true; render(); const t = $("#sessionNote"); if (t) t.focus(); break; }
    case "mday": { const d = Number(b.dataset.d), sc = S.profile.mobSchedule || [0,1,2,3,4,5,6]; S.profile.mobSchedule = sc.includes(d) ? sc.filter(x => x !== d) : [...sc, d].sort(); commitProfile(); render(); break; }
    case "cday": { const d = Number(b.dataset.d), sc = S.profile.condSchedule || []; S.profile.condSchedule = sc.includes(d) ? sc.filter(x => x !== d) : [...sc, d].sort(); commitProfile(); render(); break; }
    case "start-now": S.kind = b.dataset.kind; S.bdFrom = "home"; S.bdWarm = !bdActive(current()); go("board"); break;
    case "board": S.bdFrom = "prep"; S.bdWarm = !bdActive(s); go("board"); break;
    case "bd-x": go(S.bdFrom || "prep"); break;
    case "bd-warm": S.bdWarm = !S.bdWarm; render(); break;
    case "bd-tap": if (B && B.ph === "ready" && S.bdWarm){ S.bdWarm = false; render(); break; } bdTap(s); break;
    case "bd-undo": { const p = B.prev, m = bdMode(s, B.pi); Object.assign(B, {ph:p.ph, t0:p.t0, i:p.i, marks:p.marks, prev:null}); if (m.k === "int" || m.k === "sets") B.i--; if (m.k === "int") B.marks.pop(); bdSave(); render(); break; }
    case "adapt": S.sheet = null; renderSheet(); Adapter.run(b.dataset.date, b.dataset.k); break;
    case "adapt-reset": S.sheet = null; renderSheet(); Adapter.reset(b.dataset.date); break;
    case "tday": { const d = Number(b.dataset.d), sc = trainDays(); const nx = sc.includes(d) ? sc.filter(x => x !== d) : [...sc, d].sort(); if (!nx.length) return; S.profile.trainDays = nx; commitProfile(); render(); break; }
    case "plan-make": Planner.generate(weekTarget()); break;
    case "plan-redo": Planner.generate(weekTarget(), (S.planNote || "").trim()); break;
    case "day": { const d = Number(b.dataset.d), sc = S.profile.schedule; S.profile.schedule = sc.includes(d) ? sc.filter(x => x !== d) : [...sc, d].sort(); commitProfile(); render(); break; }
    case "backup": backup(b); break;
    case "sync-on": {
      const url = ($("#syncUrl")?.value || "").trim();
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)){ Sync.err = "To nie wygląda na adres z Apps Script. Powinien zaczynać się od https://script.google.com/macros/s/ i kończyć na /exec."; render(); break; }
      S.busy = true; Sync.err = null; render();
      Sync.connect(url).then(ok => { S.busy = false; if (!ok){ Sync.disconnect(); Sync.err = "Nie udało się połączyć. Sprawdź, czy wdrożenie ma dostęp „Każdy”, i spróbuj jeszcze raz."; } render(); });
      break;
    }
    case "sync-now": Sync.pull().then(() => render()); break;
    case "sync-off": S.sheet = {type:"confirm", title:"Odłączyć arkusz?", text:"Dane w arkuszu zostaną. Nowe sesje będą zapisywać się tylko w telefonie.", act:"sync-off-yes", yes:"Odłącz", no:"Anuluj"}; renderSheet(); break;
    case "sync-off-yes": Sync.disconnect(); S.sheet = null; render(); break;
    case "reset": S.sheet = {type:"confirm", title:"Przywrócić plan startowy?", text:"Ćwiczenia, ciężary i powtórzenia wrócą do planu startowego. Historia zostaje.", act:"reset-yes", yes:"Przywróć", no:"Anuluj"}; renderSheet(); break;
    case "reset-yes": S.profile.slots = DEFAULT_SLOTS.map(x => ({...x})); S.profile.rounds = 3; S.profile.over = {}; commitProfile(); S.sheet = null; render(); break;
    case "close": S.sheet = null; renderSheet(); break;
  }
});
document.addEventListener("input", e => {
  if (e.target.dataset.sc){ const s = current(), sc = s.score || (s.score = {}), k = e.target.dataset.sc, el = e.target;
    let d = el.value.replace(/\D/g, "");
    if (el.dataset.tp){ d = d.slice(0, 2); el.value = d;
      const g = el.closest("[data-tg]"), mi = g.querySelector("[data-tp=m]"), si = g.querySelector("[data-tp=s]");
      const mv = mi.value, sv = si.value, v = (+mv || 0) * 60 + (+sv || 0);
      sc[k] = (mv || sv) && (+sv || 0) < 60 && v > 0 ? v : null; g.classList.toggle("bad", (mv !== "" || sv !== "") && sc[k] == null);
      if (el === mi && d.length === 2) si.focus(); }
    else { d = d.slice(0, +el.maxLength || 3); el.value = d; sc[k] = d === "" ? null : +d; }
    commitSession(s, true); syncFinish(s); }
  if (e.target.dataset.note){ const s = current(); s.note = e.target.value; commitSession(s, true); }
  if (e.target.dataset.tm){ const s = current(), t = tmOf(s), k = e.target.dataset.tm; t[k] = e.target.value.replace(/\D/g, "").slice(0, 2); e.target.value = t[k];
    if (k === "m" && t.m.length === 2) $("#durS").focus();
    s.dur = tmSecs(t); commitSession(s, true);
    syncFinish(s); const ms = $("#durM") && $("#durM").closest(".lab-ms"); if (ms) ms.classList.toggle("bad", tmBad(s)); }
});
document.addEventListener("change", e => {
  const t = e.target;
  // Typed value in the edit sheet (reps, metres, seconds); per-side exercises are typed per side.
  if (t.dataset.sh === "reps" && S.sheet){ const s = S.sheet.date ? futureSession(S.sheet.date) : current(), it = s && s.items.find(i => i.key === S.sheet.key); if (!it) return;
    const ex = exOf(it.ex), n = parseInt(t.value, 10);
    if (n > 0) setItem(s, it, {reps:ex.side ? n : storedReps(ex, n)});
    renderSheet(); render(); return; }
  if (t.dataset.pfp != null){ const s = current(), pi = +t.dataset.pfp, n = parseInt(t.value, 10), c = partCount(s.block.parts[pi].fmt);
    if (!(n > 0)){ t.value = partDone(s, pi); return; }
    (s.pfmt || (s.pfmt = {}))[pi] = n; t.value = n; s.rx = false; commitSession(s, true);
    const row = t.closest("[data-pfrowp]"); if (row) row.classList.toggle("chg", partMod(s, pi)); return; }
  if (t.dataset.pf){ const s = current(), it = s.items.find(i => i.key === t.dataset.key); if (!it) return; const ex = exOf(it.ex);
    if (t.dataset.pf === "set" && it.sets){ const k = +t.dataset.i, kg = parseFloat(String(t.value).replace(",", "."));
      if (!(kg > 0)){ t.value = plKg(LOADS[it.sets[k]].bb); return; }
      const sets = it.sets.slice(); sets[k] = BB_LOADS.reduce((a, l) => Math.abs(LOADS[l].bb - kg) < Math.abs(LOADS[a].bb - kg) ? l : a); t.value = plKg(LOADS[sets[k]].bb);
      it.sets = sets; Object.assign(it, topSet(it)); }
    else if (t.dataset.pf === "load"){
      if (ex.bb){ const kg = parseFloat(String(t.value).replace(",", ".")); if (!(kg > 0)){ t.value = plKg(LOADS[it.load].bb); return; }
        it.load = BB_LOADS.reduce((a, l) => Math.abs(LOADS[l].bb - kg) < Math.abs(LOADS[a].bb - kg) ? l : a); t.value = plKg(LOADS[it.load].bb); }
      else it.load = t.value; }
    else { const n = parseInt(t.value, 10), show = () => ex.side ? it.reps : shownReps(ex, it.reps); if (!(n > 0)){ t.value = show(); return; } it.reps = ex.side ? n : storedReps(ex, n); t.value = show(); }
    s.rx = false; commitSession(s, true);
    const row = t.closest("[data-pfrow]"); if (row) row.classList.toggle("chg", itemMod(it)); return; }
  if (t.classList.contains("sw")) S.swFlip = t.dataset.eq ? `.sw[data-eq="${t.dataset.eq}"]` : t.dataset.timed ? ".sw[data-timed]" : t.dataset.scft ? ".sw[data-scft]" : null;
  if (t.dataset.noeq){ setNoEq(t.dataset.noeq, t.checked); return; }
  if (t.dataset.labsw){ S.labSw = t.checked; S.swFlip = ".sw[data-labsw]"; render(); return; }
  if (t.dataset.motion){ if (t.checked) localStorage.setItem(KEY_MOTION, "on"); else localStorage.removeItem(KEY_MOTION); document.documentElement.classList.toggle("motion-on", t.checked); render(); return; }
  if (t.dataset.eq){ S.profile.equip[t.dataset.eq] = t.checked; commitProfile(); render(); }
  if (t.id === "histFile" && t.files && t.files[0]) importHist(t.files[0]);
  if (t.id === "importFile" && t.files && t.files[0]) importBackup(t.files[0]);
  if (t.id === "pm5File" && t.files && t.files[0]) takePhoto(t.files[0]);
  if (t.dataset.scft){ const s = current(), sc = s.score || (s.score = {}); sc.ft = t.checked; if (!t.checked) sc.time = null; commitSession(s); render(); const i = $("[data-sc=time]"); if (i) i.focus(); }
  if (t.dataset.timed){ const s = current(); s.timed = t.checked; s.dur = s.timed ? tmSecs(tmOf(s)) : null; commitSession(s); render(); if (s.timed) $("#durM").focus(); }
});
// Swipes, like native iOS:
// - any screen with a back arrow, drag right: the screen slides away and the previous one shows underneath (same as the arrow);
// - day screen, drag left/right: the next / previous day slides in;
// - week strip left/right: previous / next week (quick swipe);
// - open sheet, swipe down from its top: close.
// The target screen is rendered for real under a snapshot of the current one; a cancelled drag restores the state.
let swp = null;
const noSwipe = el => el.closest("input, textarea, select, .eff-bar, [data-noswipe]");
const backBtn = () => document.querySelector('#app .topbar .icon-btn, #app .head .icon-btn[aria-label^="Wróć"]');
const SNAP_KEYS = ["view", "sel", "weekOff", "detail", "editId", "kind", "sheet"];
// Day swipe: only the day's content moves, the next day's page sits right next to it; header and week strip update after the swipe.
function dayDragStart(g, dir){
  const body = $(".day-body"), track = body && $(".day-track"); if (!track){ g.dead = true; return false; }
  const nd = addDays(selDate(), dir < 0 ? 1 : -1), gap = 32, pw = body.offsetWidth + gap;
  const page = document.createElement("div"); page.className = "day-page day-next"; page.style.transform = `translateX(${-dir * pw}px)`; page.innerHTML = dayPageHtml(nd);
  track.appendChild(page); Object.assign(g, {nd, track, w:pw, dir}); track.style.willChange = "transform"; return true;
}
function dayDragEnd(g, dx, v){
  const done = Math.abs(dx) > g.w * 0.3 || (Math.abs(v) > 0.5 && Math.sign(v) === g.dir), ms = 220;
  g.track.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.2,1)`;
  requestAnimationFrame(() => { g.track.style.transform = `translateX(${done ? g.dir * g.w : 0}px)`; });
  setTimeout(() => {
    if (done){ const off = Math.round((mondayOf(g.nd) - mondayOf(today())) / (7 * 86400000)); S.weekOff = off; S.sel = g.nd === today() ? null : g.nd; render(); }
    else { g.track.style.transition = g.track.style.transform = g.track.style.willChange = ""; const n = $(".day-next"); if (n) n.remove(); }
  }, ms + 20);
}
// Back swipe: snapshot of the leaving screen above the real previous screen, which waits underneath with a slight parallax and shade.
function dragStart(g, dir){
  const w = innerWidth, y = scrollY, app = $("#app");
  const layer = document.createElement("div"); layer.className = "swp-layer";
  const inner = app.cloneNode(true); inner.style.transform = `translateY(${-y}px)`; layer.appendChild(inner);
  const shade = document.createElement("div"); shade.className = "swp-shade";
  document.body.append(shade, layer);
  g.snap = Object.fromEntries(SNAP_KEYS.map(k => [k, S[k]])); g.scroll = y; g.layer = layer; g.shade = shade; g.dir = dir; g.w = w;
  noAnim = true; try { backBtn().click(); } finally { noAnim = false; }
  app.style.willChange = "transform";
}
function dragMove(g, dx){
  if (g.mode === "day"){ g.track.style.transform = `translateX(${dx}px)`; return; }
  const p = Math.max(0, Math.min(1, Math.abs(dx) / g.w));
  g.layer.style.transform = `translateX(${dx}px)`;
  $("#app").style.transform = `translateX(${-(1 - p) * g.w * 0.3}px)`;
  g.shade.style.opacity = String(0.35 * (1 - p));
}
function dragEnd(g, dx, v){
  if (g.mode === "day") return dayDragEnd(g, dx, v);
  const done = Math.abs(dx) > g.w * 0.3 || (Math.abs(v) > 0.5 && Math.sign(v) === g.dir);
  const app = $("#app"), ms = 220, ease = `transform ${ms}ms cubic-bezier(.2,.8,.2,1), opacity ${ms}ms`;
  [g.layer, app, g.shade].forEach(el => el.style.transition = ease);
  requestAnimationFrame(() => {
    g.layer.style.transform = `translateX(${done ? g.w : 0}px)`;
    app.style.transform = done ? "translateX(0)" : `translateX(${-g.w * 0.3}px)`;
    g.shade.style.opacity = done ? "0" : "0.35";
  });
  setTimeout(() => {
    g.layer.remove(); g.shade.remove(); app.style.transition = app.style.transform = app.style.willChange = "";
    if (!done){ Object.assign(S, g.snap); render(); window.scrollTo(0, g.scroll); }
  }, ms + 20);
}
// Move/end listeners sit on the touched element itself: the drag re-renders #app, and a detached element no longer bubbles its touch events to document.
document.addEventListener("touchstart", e => {
  const t = e.touches[0]; swp = e.touches.length === 1 && !noSwipe(e.target) ? {x:t.clientX, y:t.clientY, t:Date.now(), strip:!!e.target.closest(".wk-strip"), sheet:e.target.closest(".sheet")} : null;
  if (!swp) return; const el = e.target, off = () => { el.removeEventListener("touchmove", swpMove); el.removeEventListener("touchend", swpEnd); el.removeEventListener("touchcancel", swpCancel); };
  swp.off = off; el.addEventListener("touchmove", swpMove, {passive:false}); el.addEventListener("touchend", swpEnd, {passive:true}); el.addEventListener("touchcancel", swpCancel, {passive:true});
}, {passive:true});
function swpMove(e){
  const g = swp; if (!g || g.dead || S.sheet || g.strip) return;
  const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
  if (!g.mode){
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    if (Math.abs(dx) < 1.2 * Math.abs(dy)){ g.dead = true; return; }
    if (S.view === "home"){ const nd = addDays(selDate(), dx < 0 ? 1 : -1), off = Math.round((mondayOf(nd) - mondayOf(today())) / (7 * 86400000));
      if (off < wkMin() || off > WK_MAX){ g.dead = true; return; } g.mode = "day"; }
    else if (dx > 0 && backBtn()) g.mode = "back";
    else { g.dead = true; return; }
    if (g.mode === "day"){ if (!dayDragStart(g, dx > 0 ? 1 : -1)) return; } else dragStart(g, 1);
  }
  if (e.cancelable) e.preventDefault();
  g.lastX = t.clientX; g.lastT = e.timeStamp; g.vx = g.prevX != null ? (t.clientX - g.prevX) / Math.max(1, g.lastT - g.prevT) : 0; g.prevX = t.clientX; g.prevT = g.lastT;
  dragMove(g, g.dir > 0 ? Math.max(0, dx) : Math.min(0, dx));
}
function swpEnd(e){
  const g = swp; swp = null; if (!g) return; g.off();
  const t = e.changedTouches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
  if (g.mode){ dragEnd(g, g.dir > 0 ? Math.max(0, dx) : Math.min(0, dx), g.vx || 0); return; }
  if (S.sheet){ if (g.sheet && dy > 80 && Math.abs(dy) > 1.5 * Math.abs(dx) && g.sheet.scrollTop <= 0){ S.sheet = null; renderSheet(); } return; }
  if (g.strip && Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)){ const btn = document.querySelector(`[data-act=wk][data-d="${dx < 0 ? 1 : -1}"]`); if (btn && !btn.disabled) btn.click(); }
}
function swpCancel(){ const g = swp; swp = null; if (!g) return; g.off(); if (g.mode) dragEnd(g, 0, 0); }
document.addEventListener("keydown", e => { if (e.key === "Escape" && S.sheet){ S.sheet = null; renderSheet(); } });

// Number fields: the whole value is selected on tap, so typing replaces it and one Backspace clears it.
// A second tap on a field that already has focus places the cursor normally, for changing one digit.
document.addEventListener("focusin", e => {
  const el = e.target;
  if (!(el instanceof HTMLInputElement) || !(el.dataset.pf || el.dataset.pfp != null || el.dataset.sc || el.dataset.tm || el.dataset.sh)) return;
  el._justFocused = true;
  setTimeout(() => { if (document.activeElement === el && el.value) try { el.setSelectionRange(0, el.value.length); } catch(err){ el.select(); } }, 0);
});
// The mouse/tap release right after focusing would otherwise move the caret and drop the selection.
document.addEventListener("mouseup", e => { const el = e.target; if (el && el._justFocused){ el._justFocused = false; e.preventDefault(); } });

// Press feedback: a tapped control gives under the finger and springs back on release, bigger things give less.
// Most taps redraw the screen, so the bounce is carried over to the same control in the new screen (matched by its data attributes).
const pressId = el => ["act", "v", "date", "key", "ex", "d", "eq"].map(k => el.dataset[k] || "").join("|") + "|" + el.className.split(" ")[0];
let pressed = null;
function pressBounce(el, from){ spring(el, p => ({transform:`scale(${from + (1 - from) * p})`}), {k:620, c:14, fill:"none"}); }
(() => { let cur = null, pa = null;
  const release = () => { if (!cur) return; const el = cur, from = +el.dataset.press; cur = null; if (pa) pa.cancel(); pa = null;
    pressed = {id:pressId(el), from, t:performance.now()}; pressBounce(el, from); };
  document.addEventListener("pointerdown", e => { const el = e.target.closest("button:not(:disabled), .day-card, a.btn"); if (!el || calm() || el.closest(".eff-bar") || el.classList.contains("saving")) return;
    const w = el.getBoundingClientRect().width, s = 1 - Math.min(.08, 9 / Math.max(60, w)); el.dataset.press = s; cur = el;
    pa = el.animate([{transform:"scale(1)"}, {transform:`scale(${s})`}], {duration:90, easing:"cubic-bezier(.2,.8,.2,1)", fill:"forwards"}); }, {passive:true});
  ["pointerup", "pointercancel"].forEach(k => document.addEventListener(k, release, {passive:true}));
  document.addEventListener("scroll", () => { if (cur){ if (pa) pa.cancel(); pa = null; cur = null; } }, {passive:true, capture:true});
})();

/* ---------- Settings › Test animacji: every animation on demand, on made-up data, nothing is saved ---------- */
const LAB_NEWS = () => { const g = groupOf(12) || GROUPS[2], g0 = groupOf(11) || GROUPS[1];
  return [{k:"Nowa grupa", t:g.name, big:g.name, lab:"Nowa grupa", group:g}, {k:"Rekord", big:"5 × 5 · 60 kg", lab:"Deadlift · PR", icon:"bar"}, {k:"Poziom", big:"19 → 25", lab:"Core & Carry", icon:"up", from:19, to:25}, {k:"Ogólnie", big:"11 → 12", lab:"Ogólnie", icon:"up", from:11, to:12}]; };
function renderAnimLab(){
  const row = (v, name, sub) => `<button class="row" data-act="lab" data-v="${v}" style="min-height:64px"><span class="main"><span class="name">${name}</span><span class="sub">${sub}</span></span>${CHEV}</button>`;
  const ov = S.lab === "lu" ? levelUpHtml(LAB_NEWS(), true).replace(/data-act="event-close"/g, 'data-act="lab-close"') : "";
  const d = 2 + ((S.labDay ?? 2) % 5);
  return `<section class="screen"><header class="head"><div style="flex-direction:row;align-items:center;gap:12px"><button class="icon-btn" data-act="go" data-v="settings" aria-label="Wróć">${BACK}</button><h1 class="title" style="font-size:28px">Test animacji</h1></div></header>
    <p class="note">Ruch: ${calm() ? "wyłączony (Ogranicz ruch w iOS). Włącz animacje w Ustawieniach, żeby coś zobaczyć." : "włączony"}. Nic tu nie zapisuje się w treningach.</p>
    <section class="sec"><h2 class="sec-h">Duże momenty</h2><div class="card">${row("lu", "Nowa grupa", "Okno nad podsumowaniem: karta obraca się w nowe zwierzę, konfetti")}${row("confetti", "Konfetti", "Sam wybuch, od środka ekranu")}</div></section>
    <section class="sec"><h2 class="sec-h">Zapis treningu</h2><button class="btn" data-act="lab" data-v="save">Zapisz i zakończ</button></section>
    <section class="sec"><h2 class="sec-h">Karta zrobionego dnia</h2><div class="day-cards" style="padding-left:16px"><button class="day-card just" data-act="lab" data-v="card"><span class="day-main"><span class="day-top"><span class="day-title">Strength</span><span class="status done">✓ Zrobione</span></span><span class="day-sub">Dotknij, żeby powtórzyć.</span></span>${CHEV}</button></div></section>
    <section class="sec"><h2 class="sec-h">Wybór dnia</h2><div class="wk-strip" role="tablist">${["P", "W", "Ś", "C", "P", "S", "N"].map((l, i) => `<button class="wk-c ${i === (S.labDay ?? 2) ? "on" : ""}" data-act="lab" data-v="day" data-i="${i}"><span class="l">${l}</span><span class="n">${30 + i > 30 ? i : 30}</span></button>`).join("")}</div></section>
    <section class="sec"><h2 class="sec-h">Rx / Modified</h2><div class="choices" style="grid-template-columns:1fr 1fr"><button class="choice ${S.labRx !== false ? "on" : ""}" data-act="lab" data-v="rx1"><b>Rx</b><small>Jak w planie</small></button><button class="choice ${S.labRx === false ? "on" : ""}" data-act="lab" data-v="rx0"><b>Modified</b><small>Coś zmieniłem</small></button></div></section>
    <section class="eff-lab">${effHtml(S.labEff || 3, "lab", null, "pace")}</section>
    <section class="sec"><h2 class="sec-h">Przełącznik</h2><div class="card"><label class="lab-row"><span>Przełącz mnie</span><input type="checkbox" class="sw" data-labsw="1" ${S.labSw ? "checked" : ""} aria-label="Przełącznik testowy"></label></div></section>
    <section class="sec"><h2 class="sec-h">Paski progresu</h2><div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px">${[35, 60, 20, 85].map(w => `<span class="bar"><i style="width:${w}%"></i></span>`).join("")}</div><button class="btn plain" data-act="lab" data-v="bars">Pokaż jeszcze raz</button></section>
    <section class="sec"><h2 class="sec-h">Arkusz</h2><button class="btn outline" data-act="lab" data-v="sheet">Otwórz arkusz</button></section>
    <p class="note">Każdy przycisk na tej stronie lekko się ugina pod palcem i odbija po puszczeniu.</p>
    ${ov}</section>`;
}
EFF_SET.lab = (n, el) => { S.labEff = n; paintEff(el, n); };
function labRun(v, b){
  if (v === "lu"){ S.lab = v; render(); playLevelUp(); return; }
  if (v === "confetti"){ const cv = document.createElement("canvas"); Object.assign(cv.style, {position:"fixed", inset:"0", width:"100%", height:"100%", pointerEvents:"none", zIndex:"70"}); document.body.appendChild(cv);
    confetti(cv, innerWidth / 2, innerHeight / 2, ["#FF5A4E", "#FFFFFF", "#F2C14E", "#C8642F"], 90, 0); setTimeout(() => cv.remove(), 2600); return; }
  if (v === "save"){ saveMorph(b, () => setTimeout(render, 700)); return; }
  if (v === "card"){ playCardDone(b); return; }
  if (v === "day"){ const o = $(".wk-c.on .n"); if (o) S.glideFrom = o.getBoundingClientRect(); S.labDay = +b.dataset.i; render(); return; }
  if (v === "rx1" || v === "rx0"){ S.labRx = v === "rx1"; render(); tapPop("lab", v); return; }
  if (v === "bars"){ growBars(); return; }
  if (v === "sheet"){ S.sheet = {type:"confirm", title:"Arkusz testowy", text:"Wjeżdża od dołu na sprężynie i szybko opada przy zamknięciu.", act:"close", yes:"Zamknij", no:"Anuluj"}; renderSheet(); }
}

// "I did not do this workout": the result, note and review go; the day goes back to its plan (a past day then shows as missed).
// No equipment on or off for one day. Today's not-yet-done session takes the new items at once.
// Move the training planned on `from` to `to`; a training already on `to` goes the other way. Changes and no-equipment travel with it.
function moveDay(from, to){
  const m = S.profile.moved || (S.profile.moved = {}), a = srcOf(from), z = srcOf(to); if (!a || from === to) return;
  if (to === a) delete m[to]; else m[to] = a;
  if (z){ if (from === z) delete m[from]; else m[from] = z; } else if (from !== a) delete m[from];
  if (from === a && !m[from] && !z) { /* original day now empty: movedAway() marks it */ }
  for (const key of ["over", "noeq", "adapt"]){ const o = S.profile[key] || (S.profile[key] = {}); const x = o[from], y = o[to]; delete o[from]; delete o[to]; if (x) o[to] = x; if (y && z) o[from] = y; }
  Object.keys(m).forEach(k => { if (m[k] === k) delete m[k]; });
  commitProfile();
  // Today's unfinished session follows the plan.
  for (const d of [from, to]) if (d === today()){ const s = Object.values(S.sessions).find(x => x.v === 2 && x.date === d && x.status !== "done"); if (s && !s.touched){ delete S.sessions[s.id]; Store.deleteSession(s.id); } }
  S.detail = {date:to, kind:blockKind(blockDayRaw(to))}; S.weekOff = Math.round((mondayOf(to) - mondayOf(today())) / (7 * 86400000)); S.sel = to === today() ? null : to;
  go(to === today() ? "home" : "plan");
}
function setNoEq(date, on){
  const ne = S.profile.noeq || (S.profile.noeq = {});
  if (on) ne[date] = 1; else delete ne[date];
  commitProfile();
  const s = Object.values(S.sessions).find(x => x.v === 2 && x.date === date && x.status !== "done" && x.block);
  if (s && date === today()){ const fresh = buildSession(s.kind); if (fresh) { Object.assign(s, {items:fresh.items, block:fresh.block}); commitSession(s); } }
  render();
}
function undoDone(id){
  const s = S.sessions[id]; if (!s) return;
  const fresh = s.date === today() ? buildSession(s.kind) : null;
  Object.assign(s, {status:"prep", note:"", finishedAt:null, eff:undefined, rpe:undefined, rx:undefined, dur:undefined, pm5:undefined});
  if (fresh) Object.assign(s, {items:fresh.items, rounds:fresh.rounds, plan:fresh.plan, fin:fresh.fin, block:fresh.block});
  ["score", "photoLost"].forEach(k => delete s[k]); delete S.reviews[id]; setPhoto(id, null);
  commitSession(s); S.justDone = null; S.cheerCard = null; S.notice = "Wynik usunięty. Trening wrócił do planu."; go("home");
}

document.addEventListener("input", e => { if (e.target && e.target.id === "planNote") S.planNote = e.target.value; });
