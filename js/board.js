"use strict";
/* ---------- wall: the whole workout on one screen, to copy onto the whiteboard at home ----------
   He trains without the phone. So: no clock and no taps, everything that has to be on the wall at once, as large as it fits. */
const wallKey = s => s.date + "|" + wodTitle(s.block, s.items);
const wallSeen = s => { try { return localStorage.getItem("trening:wall") === wallKey(s); } catch(e){ return false; } };
// Reps, movement and load of one item. In "21-15-9" the title already holds the reps.
function wallRow(it, scheme){
  const e = exOf(it.ex); let d = boardText(doseText(it.ex, it.load, it.reps));
  if (scheme) d.r = "";
  if (!d.r && /^\d+ (m|cal|min)$/.test(d.rest)){ d.r = d.rest; d.rest = ""; }
  if (e.deathby) d = {r:"+1", rest:"cal co minutę"};
  return wallLine(d.r, e.name, d.rest);
}
const wallLine = (r, name, rest) => `<p><b>${esc(/^\d+ s$/.test(rest || "") ? r : String(r).replace(/ ×$/, ""))}</b><span>${esc(name)}${rest ? ` <i>${esc(nb(rest).replace(/ kg/g, "\u00a0kg"))}</i>` : ""}</span></p>`;
function wallPart(s, p, pi){
  const its = s.items.filter(it => (it.part || 0) === pi).map(it => ({...it, part:0})), k = fmtKind(p.fmt).k, f = fmtParts(p.fmt, pi);
  const title = k === "part" ? f.main : wodTitle({parts:[p]}, its), solo = its.length === 1 && (k === "load" || k === "intervals") ? its[0] : null;
  const goal = pi ? "" : goalText(s.block, s.items);
  // Rests and tempo have to be on the wall too; "for time" only when the title does not say it.
  const sub = [/RFT/.test(title) ? f.rest.replace(/^for time(, or not)?( · )?/, "") : f.rest, goal ? "cel: " + goal[0].toLowerCase() + goal.slice(1) : ""].filter(x => x && !(goal && /^zapas/i.test(x) && /^zapas/i.test(goal))).join(" · ");
  let rows;
  if (solo && solo.sets && solo.scheme) rows = solo.sets.map((l, i) => wallLine(String(setReps(solo)[i]), plKg(LOADS[l].bb) + "\u00a0kg", "")).join("");
  else if (solo){ const l = LOADS[solo.load] && solo.load !== "bw" ? loadLabel(exOf(solo.ex), solo.load) : ""; rows = l ? `<p class="one">${esc(l)}</p>` : ""; }
  else if (k === "steady" && its.length === 1) rows = "";
  else rows = its.map(it => wallRow(it, k !== "load" && /^\d+(-\d+)+/.test(p.fmt))).join("");
  // A day of several short parts: break, name and "for time" on one line.
  if (k === "part") return `<h1 class="part">${esc(title)} <small>${esc([f.rest, f.before && pi ? "po " + f.before.replace("przerwa ", "") + " przerwy" : ""].filter(Boolean).join(", "))}</small></h1>${rows}`;
  return `${f.before && pi ? `<small class="w-sep">${esc(f.before)}</small>` : ""}<h1>${esc(title)}</h1>${sub ? `<small>${esc(sub)}</small>` : ""}${rows}`;
}
function renderBoard(){
  const s = current(); if (!s.block || s.status === "done") return renderHome();
  try { localStorage.setItem("trening:wall", wallKey(s)); } catch(e){}
  const W = warmupFor(s.items), line = w => { const d = boardText(w.dose.replace(/, (coraz szybciej|łatwo|mocniej)$/, "").replace(/ · tempo [\d-]+$/, "")); return wallLine(d.r, w.name, d.rest); };
  const cool = cooldownFor(s.items, s.date);
  return `<section class="wall"><button class="icon-btn" data-act="wall-x" aria-label="Zamknij">${SHEET_X.match(/<svg.*<\/svg>/)[0]}</button><div class="w-in">
    ${W.length ? `<div class="w-s"><h2>Warm-up${W.rounds ? " × " + W.rounds : ""}</h2>${W.map(line).join("")}${W.ramp ? `<p class="one">potem ${esc(W.ramp)}</p>` : ""}</div>` : ""}
    <div class="w-s w-main">${s.block.parts.map((p, pi) => wallPart(s, p, pi)).join("")}</div>
    ${cool.length ? `<div class="w-s"><h2>Cool-down</h2>${cool.map(line).join("")}</div>` : ""}</div></section>`;
}
// The largest type at which the whole thing fits the screen without scrolling.
function fitWall(){
  const w = $(".wall"), x = $(".w-in"); if (!w || !x) return;
  const ok = u => { x.style.fontSize = u + "px"; return x.scrollHeight <= x.clientHeight + 1 && x.scrollWidth <= x.clientWidth + 1; };
  let a = 11, b = 34; if (ok(b)) return;
  for (let i = 0; i < 8; i++){ const m = (a + b) / 2; if (ok(m)) a = m; else b = m; }
  ok(a);
}
window.addEventListener("resize", fitWall);
// The screen stays on while he writes.
let wallLock = null;
async function wallAwake(){
  if (S.view === "board" && !wallLock){ try { wallLock = await navigator.wakeLock.request("screen"); wallLock.addEventListener("release", () => { wallLock = null; }); if (S.view !== "board" && wallLock) wallLock.release(); } catch(e){} }
  else if (S.view !== "board" && wallLock){ try { wallLock.release(); } catch(e){} wallLock = null; }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") wallAwake(); });
// Before training: copy it to the wall. Once copied, the next thing to do is the result.
function nowBtns(s, kind){
  const wall = p => `<button class="btn${p ? "" : " outline"}" data-act="wall" data-kind="${kind}">Na tablicę</button>`, note = p => `<button class="btn${p ? "" : " outline"}" data-act="note-now" data-kind="${kind}">Wpisz wynik</button>`;
  return (wallSeen(s) ? note(1) + wall(0) : wall(1) + note(0)) + `<button class="btn outline" data-act="move" data-date="${esc(s.date)}">Przenieś</button>`;
}
