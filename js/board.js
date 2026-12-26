"use strict";
/* ---------- board: the workout on one screen for the garage, with the clock its format needs ----------
   All times are kept as start moments, so locking the phone or reloading does not lose the clock. */
const KEY_B = "trening:board", LEAD = 10;
let B = null, bdTimer = null, bdCtx = null, bdLast = "";
const bdSave = () => { try { B ? localStorage.setItem(KEY_B, JSON.stringify(B)) : localStorage.removeItem(KEY_B); } catch(e){} };
function bdLoad(){ if (!B) try { B = JSON.parse(localStorage.getItem(KEY_B) || "null"); } catch(e){} if (B && B.day !== today()) B = null; return B; }
const bdActive = s => { const b = bdLoad(); return !!(b && b.id === s.id && b.ph !== "ready"); };
const restOf = f => { const m = String(f || "").match(/(?:przerwa|po) (\d+):(\d\d)/); return m ? +m[1] * 60 + +m[2] : null; };
// What the clock does for this part.
function bdMode(s, pi){
  const parts = s.block.parts, k = fmtKind(parts[pi].fmt);
  if (k.k === "part") return {k:"int", n:parts.length, all:true, rest:i => parts[i + 1] ? restOf(parts[i + 1].fmt) : null};
  if (k.k === "intervals") return {k:"int", n:k.n, rest:() => restOf(parts[pi].fmt)};
  if (k.k === "amrap") return {k:"down", sec:k.min * 60, amrap:true};
  if (k.k === "steady"){ const it = s.items.find(x => (x.part || 0) === pi); return {k:"down", sec:(it ? it.reps : 30) * 60}; }
  if (k.k === "emom") return {k:"emom", n:k.min};
  if (k.k === "deathby") return {k:"emom", n:null};
  if (k.k === "load") return {k:"sets", n:String(parts[pi].fmt).split(" · ")[0].split("-").length};
  return {k:"up"};
}
function bdBeep(long){
  try { const o = bdCtx.createOscillator(), g = bdCtx.createGain(), t = bdCtx.currentTime; o.frequency.value = long ? 1040 : 700; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + (long ? .7 : .18)); o.connect(g); g.connect(bdCtx.destination); o.start(t); o.stop(t + (long ? .75 : .2)); } catch(e){}
  if (long){ const c = $(".brd"); if (c && !calm()) c.animate([{background:"var(--hot)"}, {background:"var(--bg)"}], {duration:500}); }
}
const bdSec = () => (Date.now() - B.t0) / 1000;
const bdPhase = (ph, t0 = Date.now()) => { B.ph = ph; B.t0 = t0; bdLast = ""; bdSave(); };
// Moves phases that ended by themselves (also while the phone was asleep) and gives the clock text.
function bdState(s){
  const m = bdMode(s, B.pi);
  for (let g = 0; g < 60; g++){ const e = bdSec();
    if (B.ph === "count" && e >= LEAD){ bdPhase("work", B.t0 + LEAD * 1000); bdBeep(true); continue; }
    if (B.ph === "work" && m.k === "down" && e >= m.sec){ bdBeep(true); bdFinish(s, m.sec); break; }
    if (B.ph === "work" && m.k === "emom" && m.n && e >= m.n * 60){ bdBeep(true); bdFinish(s, m.n * 60); break; }
    if (B.ph === "rest"){ const r = m.rest(B.i - 1); if (r != null && e >= r){ bdPhase("work", B.t0 + r * 1000); bdBeep(true); continue; } }
    break; }
  const e = bdSec(), up = x => mmss(Math.max(0, Math.floor(x))), dn = x => mmss(Math.max(0, Math.ceil(x)));
  if (B.ph === "count") return {t:String(Math.max(1, Math.ceil(LEAD - e))), l:"Przygotuj się", left:LEAD - e};
  if (B.ph === "rest"){ const r = m.rest(B.i - 1); return r != null ? {t:dn(r - e), l:"Przerwa", left:r - e, rest:true} : {t:up(e), l:"Przerwa", rest:true}; }
  if (B.ph === "work"){
    if (m.k === "down") return {t:dn(m.sec - e), l:m.amrap && B.r ? roundsText(B.r) : "", left:m.sec - e};
    if (m.k === "emom"){ const n = Math.floor(e / 60); return {t:dn(60 - e % 60), l:"Minuta " + (n + 1) + (m.n ? " z " + m.n : ""), left:60 - e % 60, min:n}; }
    if (m.k === "int") return {t:up(e), l:(B.i + 1) + " z " + m.n};
    if (m.k === "sets") return {t:B.i ? up(e) : "", l:"Seria " + (B.i + 1) + " z " + m.n + (B.i ? " · przerwa" : "")};
    return {t:up(e), l:""};
  }
  if (B.ph === "done") return {t:m.k === "up" ? up(B.total) : m.k === "int" ? up(B.marks.reduce((a, b) => a + b, 0)) : "", l:"Koniec"};
  return {t:m.k === "down" ? mmss(m.sec) : m.k === "emom" && m.n ? mmss(m.n * 60) : m.k === "sets" ? "" : "0:00", l:""};
}
function bdFinish(s, total){
  const m = bdMode(s, B.pi), t = scoreType(s), sc = s.score || (s.score = {});
  B.prev = {ph:"work", t0:B.t0, i:B.i, marks:(B.marks || []).slice()}; B.total = Math.round(total);
  if (t && (B.pi === 0 || m.all)){
    if (m.k === "up" && ["fortime", "ftornot", "nft"].includes(t.k)){ sc.time = B.total; sc.ft = true; }
    if (m.amrap && B.r) sc.rounds = B.r;
    if (m.k === "emom" && t.k === "deathby") sc.rounds = Math.floor(total / 60);
    if (m.k === "int"){ sc.mode = "split"; B.marks.forEach((v, i) => { sc["t" + i] = v; }); }
    commitSession(s);
  }
  bdPhase("done");
}
function bdTap(s){
  const m = bdMode(s, B.pi);
  if (B.ph === "ready"){ try { const C = window.AudioContext || window.webkitAudioContext; bdCtx = bdCtx || new C(); bdCtx.resume(); } catch(e){}
    B.i = 0; B.r = 0; B.marks = []; bdPhase(m.k === "sets" ? "work" : "count"); }
  else if (B.ph === "work"){
    if (m.k === "int"){ B.marks.push(Math.round(bdSec())); B.i++; if (B.i >= m.n) bdFinish(s, 0); else bdPhase("rest"); }
    else if (m.k === "sets"){ B.i++; if (B.i >= m.n) bdFinish(s, 0); else bdPhase("work"); }
    else if (m.amrap){ B.r++; bdSave(); }
    else bdFinish(s, bdSec()); }
  else if (B.ph === "rest") bdPhase("work");
  else if (B.ph === "done"){
    if (!m.all && s.block.parts[B.pi + 1]) Object.assign(B, {pi:B.pi + 1, ph:"ready", prev:null});
    else { B = null; bdSave(); go("note"); return; }
    bdSave(); }
  render();
}
function bdRows(s, m){
  const pi = m.all ? Math.min(B.i || 0, m.n - 1) : B.pi, its = s.items.filter(it => (it.part || 0) === pi), sch = /^\d+(-\d+)+/.test(s.block.parts[pi].fmt);
  return its.map(it => { const e = exOf(it.ex);
    let d = boardText(doseText(it.ex, it.load, it.reps));
    if (it.sets && it.scheme){ const k = Math.min(B.i || 0, it.sets.length - 1); d = {r:String(setReps(it)[k]), rest:plKg(LOADS[it.sets[k]].bb) + " kg"}; }
    else if (sch && m.k !== "sets") d.r = "";
    if (!d.r && /^\d+ (m|cal|s|min)$/.test(d.rest)){ d.r = d.rest; d.rest = ""; }
    if (e.deathby) d = {r:"+1", rest:"cal co minutę"};
    return `<p><b>${esc(d.r.replace(/ ×$/, ""))}</b><span>${esc(e.name)}${d.rest ? ` <i>${esc(d.rest.replace(/ kg/g, "\u00a0kg"))}</i>` : ""}</span></p>`; }).join("");
}
function renderBoard(){
  const s = current(); if (!s.block || s.status === "done") return renderHome();
  if (!bdLoad() || B.id !== s.id) B = {id:s.id, day:today(), pi:0, ph:"ready", t0:0, i:0, r:0, marks:[]};
  const st = bdState(s), m = bdMode(s, B.pi), next = !m.all && s.block.parts[B.pi + 1], its = s.items.filter(it => (it.part || 0) === B.pi);
  const title = m.all ? "Część " + (Math.min(B.i, m.n - 1) + 1) : B.pi ? fmtParts(s.block.parts[B.pi].fmt).main : wodTitle(s.block, s.items), goal = B.pi === 0 && !m.all ? goalText(s.block, s.items) : "";
  const btn = B.ph === "ready" ? (S.bdWarm ? "Rozgrzany" : "Start") : B.ph === "count" ? "" : B.ph === "rest" ? "Zacznij teraz" : B.ph === "done" ? (next ? "Dalej: " + fmtParts(next.fmt).main : "Wpisz wynik") : m.k === "int" ? "Koniec odcinka" : m.k === "sets" ? "Seria zrobiona" : m.amrap ? "+ runda" : m.k === "down" ? "" : "Koniec";
  const warm = B.ph === "ready" && B.pi === 0 ? warmupFor(s.items) : [];
  const list = S.bdWarm && warm.length ? warm.map(w => { const d = boardText(w.dose); return `<p><b>${esc(d.r.replace(/ ×$/, ""))}</b><span>${esc(w.name)}${d.rest ? ` <i>${esc(d.rest.replace(/ kg/g, "\u00a0kg"))}</i>` : ""}</span></p>`; }).join("") : bdRows(s, m);
  return `<section class="brd ph-${B.ph}${st.rest ? " rest" : ""}"><header><h1>${S.bdWarm && warm.length ? "Warm-up" + (warm.rounds ? " × " + warm.rounds : "") : esc(title)}</h1><button class="icon-btn" data-act="bd-x" aria-label="Zamknij">${SHEET_X.match(/<svg.*<\/svg>/)[0]}</button></header>
    <div class="bd-l${S.bdWarm && warm.length ? " w" : ""}" style="--n:${Math.max(3, S.bdWarm && warm.length ? warm.length : its.length)}">${goal && !S.bdWarm ? `<p class="bd-g">${esc(goal)}</p>` : ""}${list}</div>
    <div class="bd-c"><small id="bdL">${esc(st.l)}</small><div class="bd-t" id="bdT" aria-live="off">${S.bdWarm && warm.length ? "" : st.t}</div>
      ${warm.length && !S.bdWarm ? `<button class="bd-s" data-act="bd-warm">${S.bdWarm ? "Pomiń" : "Warm-up"}</button>` : B.ph === "done" && B.prev && m.k !== "down" && !(m.k === "emom" && m.n && B.total >= m.n * 60) ? `<button class="bd-s" data-act="bd-undo">Cofnij, jeszcze trwa</button>` : ""}
      ${btn ? `<button class="btn" data-act="bd-tap">${esc(btn)}</button>` : ""}</div></section>`;
}
function bdTick(){
  if (S.view !== "board" || !B){ clearInterval(bdTimer); bdTimer = null; return; }
  const s = current(), ph = B.ph + B.i, st = bdState(s);
  if (B.ph + B.i !== ph){ render(); return; }
  const t = $("#bdT"), l = $("#bdL"); const tt = S.bdWarm && B.ph === "ready" && $(".bd-l.w") ? "" : st.t; if (t && t.textContent !== tt) t.textContent = tt; if (l && l.textContent !== st.l) l.textContent = st.l;
  // 3, 2, 1 before every change; a long one at each new minute.
  const n = st.left != null ? Math.ceil(st.left) : null, key = B.ph + B.i + ":" + (st.min || 0) + ":" + n;
  if (key !== bdLast){ const was = bdLast; bdLast = key; if (n >= 1 && n <= 3) bdBeep(false); else if (st.min && n === 60 && was) bdBeep(true); }
}
function bdRun(){ if (S.view === "board" && !bdTimer) bdTimer = setInterval(bdTick, 200); }
