"use strict";
/* ---------- Two times, each always in its own place ----------
   W garażu: how long he is there, Warm-up + Workout + Cool-down. The total stands under the title, each section's minutes at the right end of its heading, and they add up.
   Cel: the most likely result of the workout itself (time, rounds, metres), next to the total.
   Both are counted here from the exercises, never taken from the coach's own estimate. */
const secMin = s => Math.max(1, Math.round(s / 60));
const restIn = f => { const m = String(f).match(/(\d+):(\d\d) przerwy/) || String(f).match(/przerwa (\d+):(\d\d)/); return m ? +m[1] * 60 + +m[2] : null; };
// Best 2000 m of the last 12 weeks sets the pace of every other distance (Riegel); without it 2:20 per 500 m.
function rowSec(m, date){
  const from = addDays(date || today(), -84), t = trainedSessions().filter(x => x.date >= from && x.date < (date || today()) && (x.items || []).some(it => it.ex === "row-2k") && (x.score || {}).time).map(x => x.score.time);
  return (t.length ? Math.min(...t) : 560) * Math.pow(m / 2000, 1.07);
}
const lastOf = (date, hit) => trainedSessions().filter(x => x.date < (date || today())).sort((a, b) => b.date.localeCompare(a.date)).map(hit).find(v => v != null);
// Seconds of pure work in one round, one interval or the whole of a part for time, at his own pace.
function workPart(p, its, date){
  const one = its.length === 1 && exOf(its[0].ex), n = +(String(p.fmt).match(/^(\d+) rounds/) || [])[1] || 1;
  if (one && (one.m || its[0].ex === "row-2k") && !/^run/.test(its[0].ex)) return rowSec(its[0].reps, date) * n;
  return partSec(p.fmt, its, myPace());
}
function partTime(p, its, pi, date){
  const f = String(p.fmt), k = fmtKind(f), rest = restIn(f); let s;
  if (/^max reps/i.test(f)) s = 45;
  else if (k.k === "amrap" || k.k === "emom") s = k.min * 60;
  else if (k.k === "steady") s = its.reduce((a, it) => a + it.reps, 0) * 60;
  else if (k.k === "deathby") s = ((lastOf(date, x => fmtKind(((x.block || {parts:[{fmt:""}]}).parts[0] || {}).fmt || "").k === "deathby" && (x.score || {}).rounds || null) || 11) + 1) * 60;
  else if (k.k === "intervals") s = k.n * workPart(p, its, date) + (k.n - 1) * (rest == null ? 60 : rest);
  else if (k.k === "load"){ const a = (f.match(/^\d+(?:-\d+)+/) || ["1"])[0].split("-").map(Number); s = a.reduce((x, r) => x + its.reduce((y, it) => y + workSec({...it, reps:r}), 0), 0) + (a.length - 1) * (rest || 120); }
  else { const n = +(f.match(/^(\d+) rounds/) || [])[1] || 1; s = workPart(p, its, date) * (k.k === "nft" ? 1.1 : 1) + (rest && !pi || rest && n > 1 ? (n - 1) * rest : 0); }
  // Before a later part: its own break, or two minutes to change the equipment.
  return s + (pi ? (/^(?!\d+ rounds)/.test(f) && rest) || 120 : 0);
}
function doseSec(d){
  const t = String(d), x = +(t.match(/(\d+) × /) || [])[1] || 1; let m;
  if ((m = t.match(/(\d+) min/))) return m[1] * 60;
  if ((m = t.match(/(\d+) s\b/)) || (m = t.match(/(\d+) s(?![a-ząćęłńóśźż])/)) && !/· \d+ s/.test(t)) return x * m[1];
  if ((m = t.match(/(\d+) m\b/))) return x * m[1] * .4;
  const n = +(t.match(/× (\d+)/) || t.match(/(\d+)/) || [])[1] || 5; return n * (/· \d+ s/.test(t) ? 4 : 2) * (/^2 × /.test(t) ? 2 : 1);
}
// Minutes of every section; the total is the sum of what stands on the screen.
function timesOf(b, items, date){
  const W = warmupFor(items), C = cooldownFor(items, date), list = (a, gap) => a.reduce((s, w) => s + doseSec(w.dose) + gap, 0);
  const warm = W.length ? secMin(list(W, 6) * (W.rounds || 1) + (W.ramp ? W.ramp.sets.split(",").length * 75 : 0)) : 0, cool = secMin(list(C, 10));
  const parts = b.parts.map((p, i) => secMin(partTime(p, items.filter(it => (it.part || 0) === i), i, date)));
  return {warm, parts, cool, total:warm + cool + parts.reduce((a, x) => a + x, 0)};
}
const minTxt = n => n + "\u00a0min";
const secTime = n => n ? `<em class="sec-t">${minTxt(n)}</em>` : "";
// A workout of rowing alone: the last same one and the goal, both with the pace the PM5 shows.
// Goal = a small step from last time: 1,5 % faster on a steady piece, 1 % on 2000 m and intervals. Without a last time it comes from his 2000 m.
const pace500 = (sec, m) => mmss(Math.round(sec / m * 500)) + "/500\u00a0m";
function rowGoal(b, items, date){
  const p = b.parts[0], its = (items || []).filter(it => (it.part || 0) === 0), k = fmtKind(p.fmt).k, it = its[0]; if (its.length !== 1 || !isErg(it)) return null;
  const same = f => lastOf(date, x => { const a = (x.items || []).filter(i => (i.part || 0) === 0); return a.length === 1 && a[0].ex === it.ex && a[0].reps === it.reps ? f(x) || null : null; });
  if (k === "steady"){ const T = it.reps * 60, was = same(x => (x.score || {}).dist && {id:x.id, date:x.date, m:x.score.dist}), m = Math.round((was ? was.m / .985 : T / (rowSec(2000, date) / 2000 * 1.16)) / 10) * 10;
    return {now:m + "\u00a0m · " + pace500(T, m), was:was && {...was, text:was.m + "\u00a0m · " + pace500(T, was.m)}}; }
  if (it.ex === "row-2k"){ const was = same(x => (x.score || {}).time && {id:x.id, date:x.date, s:x.score.time}), s = Math.round((was ? was.s : rowSec(2000, date)) * .99);
    return {now:mmss(s) + " · " + pace500(s, 2000), was:was && {...was, text:mmss(was.s) + " · " + pace500(was.s, 2000)}}; }
  if (k === "intervals" && exOf(it.ex).m){ const m = it.reps, was = same(x => { const t = scoreType(x), a = t && t.k === "intervals" ? [...Array(t.n)].map((_, i) => (x.score || {})["t" + i]).filter(Boolean) : []; return a.length && {id:x.id, date:x.date, s:a.reduce((u, v) => u + v, 0) / a.length}; }), s = was ? was.s * .99 : rowSec(m, date);
    return {now:(m === 500 ? "" : mmss(Math.round(s)) + " · ") + pace500(s, m), was:was && {...was, text:"średnio " + (m === 500 ? "" : mmss(Math.round(was.s)) + " · ") + pace500(was.s, m)}}; }
  return null;
}
// The most likely result. Every kind of workout has one, so the place next to the total is never empty.
function goalText(b, items, date){
  const p = b.parts[0], its = (items || []).filter(it => (it.part || 0) === 0), k = fmtKind(p.fmt), r5 = (s, q) => mmss(Math.round(s / q) * q), span = (s, lo, hi) => { const q = s < 150 ? 1 : s < 360 ? 5 : 15; return r5(s * lo, q) + "–" + r5(s * hi, q); };
  if (!its.length) return "";
  const erg = rowGoal(b, items, date); if (erg) return erg.now;
  if (/^max reps/i.test(p.fmt)){ const was = lastOf(date, x => { const i = maxItems(x).find(it => it.ex === its[0].ex); return i ? (x.score || {})["x-" + i.key] ?? null : null; }); return was != null ? "więcej niż " + was : "czysty max"; }
  if (k.k === "amrap"){ const n = k.min * 60 / roundSec(its, myPace()), lo = Math.max(1, Math.floor(n * .95)), hi = Math.max(lo + 1, Math.ceil(n * 1.02)); return lo + "–" + hi + " " + plural(hi, "runda", "rundy", "rund"); }
  if (k.k === "intervals") return span(workPart(p, its, date), its.length > 1 ? .93 : .98, its.length > 1 ? 1.08 : 1.03) + " na " + (its.length > 1 ? "rundę" : shownReps(exOf(its[0].ex), its[0].reps) + "\u00a0m");
  if (k.k === "steady"){ const mins = its[0].reps, was = lastOf(date, x => { const i = (x.items || []).find(it => it.ex === its[0].ex && it.reps === mins); return i ? (x.score || {}).dist || null : null; }); return was ? "więcej niż " + was + "\u00a0m" : "około " + Math.round(mins * 60 / (rowSec(2000, date) / 2000 * 1.18) / 100) * 100 + "\u00a0m"; }
  if (k.k === "load"){ const z = (p.fmt.match(/zapas (\d(?:–\d)?)/) || [])[1]; return "zapas " + (z || "1–2") + "\u00a0reps"; }
  if (k.k === "emom") return "do 40\u00a0s na minutę";
  if (k.k === "deathby"){ const was = lastOf(date, x => x.block && fmtKind(x.block.parts[0].fmt).k === "deathby" ? (x.score || {}).rounds || null : null); return was ? "więcej niż " + was + " rund" : "10–14 rund"; }
  if (its.length === 1 && its[0].ex === "row-2k"){ const s = rowSec(2000, date); return "poniżej " + mmss(Math.round(s)); }
  const all = k.k === "part" ? b.parts.reduce((a, q, i) => a + workPart(q, items.filter(it => (it.part || 0) === i), date) + (i ? restIn(q.fmt) || 0 : 0), 0) : workPart(p, its, date) * (k.k === "nft" ? 1.1 : 1);
  return span(all, .93, 1.08);
}
// The same pair on the day card and on the workout screen.
const factsHtml = (b, items, date, cls = "") => `<span class="facts${cls}"><span><small>W garażu</small><b>${minTxt(timesOf(b, items, date).total)}</b></span><span><small>Cel</small><b>${esc(goalText(b, items, date))}</b></span></span>`;
