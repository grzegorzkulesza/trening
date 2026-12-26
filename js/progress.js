"use strict";
/* ---------- groups: animals for level ranges, like the old BTWB badges ----------
   Thresholds on the level scale, where 100 is Advanced (see LV_SCALE). */
const ANIMAL = {
  hedgehog: c => {
    const pts = []; const cx = 29, cy = 45;
    for (let i = 0; i <= 18; i++){ const a = Math.PI + i * Math.PI / 18 * 1.0, r = i % 2 ? 24 : 18; pts.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1)); }
    return `<polygon points="${pts.join(" ")}" fill="#fff"/><path d="M40 45 L41 33 Q47 34 54 42 Q55 45 52 46 Z" fill="#fff"/><circle cx="54.5" cy="43.2" r="2.2" fill="${c}"/><rect x="12" y="45" width="42" height="2.4" rx="1.2" fill="#fff"/><circle cx="46" cy="38.5" r="1.7" fill="${c}"/>`;
  },
  hare: c => `<ellipse cx="25" cy="21" rx="4.6" ry="13" transform="rotate(-14 25 21)" fill="#fff"/><ellipse cx="39" cy="21" rx="4.6" ry="13" transform="rotate(14 39 21)" fill="#fff"/>
    <ellipse cx="25" cy="21" rx="1.8" ry="8.5" transform="rotate(-14 25 21)" fill="${c}" opacity=".35"/><ellipse cx="39" cy="21" rx="1.8" ry="8.5" transform="rotate(14 39 21)" fill="${c}" opacity=".35"/>
    <ellipse cx="32" cy="40" rx="13" ry="12" fill="#fff"/><circle cx="27" cy="38" r="1.8" fill="${c}"/><circle cx="37" cy="38" r="1.8" fill="${c}"/><path d="M30 43 h4 l-2 2.4 z" fill="${c}"/>`,
  fox: c => `<polygon points="13,13 27,25 32,27 37,25 51,13 52,31 32,53 12,31" fill="#fff"/><polygon points="17,19 24,26 18,28" fill="${c}" opacity=".35"/><polygon points="47,19 40,26 46,28" fill="${c}" opacity=".35"/>
    <polygon points="22,36 28,35 27,38" fill="${c}"/><polygon points="42,36 36,35 37,38" fill="${c}"/><circle cx="32" cy="49" r="2.2" fill="${c}"/>`,
  wolf: c => `<polygon points="17,8 27,23 37,23 47,8 49,26 54,35 42,42 38,54 26,54 22,42 10,35 15,26" fill="#fff"/><polygon points="19,14 24,22 19,24" fill="${c}" opacity=".35"/><polygon points="45,14 40,22 45,24" fill="${c}" opacity=".35"/>
    <polygon points="22,32 29,33 27,35.5" fill="${c}"/><polygon points="42,32 35,33 37,35.5" fill="${c}"/><polygon points="29,50 35,50 32,53" fill="${c}"/><path d="M32 26 V40" stroke="${c}" stroke-width="1.6" opacity=".35"/>`,
  lynx: c => `<path d="M17 9 L17 7 M47 9 L47 7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><polygon points="17,9 26,22 13,25" fill="#fff"/><polygon points="47,9 38,22 51,25" fill="#fff"/>
    <path d="M14 24 Q32 16 50 24 L52 38 L56 42 L50 44 L52 48 L42 50 L32 55 L22 50 L12 48 L14 44 L8 42 L12 38 Z" fill="#fff"/>
    <path d="M23 34 Q26 31.5 29 34 Q26 36 23 34Z M35 34 Q38 31.5 41 34 Q38 36 35 34Z" fill="${c}"/><path d="M30 42 h4 l-2 2.4 z" fill="${c}"/><path d="M32 44.5 v2.5" stroke="${c}" stroke-width="1.3"/>`,
  bison: c => `<path d="M17 27 Q8 24 10 13 Q14 21 21 21" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M47 27 Q56 24 54 13 Q50 21 43 21" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M18 22 Q20 14 26 16 Q29 11 32 14 Q35 11 38 16 Q44 14 46 22 L48 32 L44 44 L39 49 L25 49 L20 44 L16 32 Z" fill="#fff"/><path d="M25 48 L32 59 L39 48 Z" fill="#fff"/>
    <circle cx="25" cy="32" r="1.9" fill="${c}"/><circle cx="39" cy="32" r="1.9" fill="${c}"/><ellipse cx="29" cy="44" rx="1.6" ry="1.2" fill="${c}"/><ellipse cx="35" cy="44" rx="1.6" ry="1.2" fill="${c}"/>`,
  bear: c => `<circle cx="19" cy="21" r="7" fill="#fff"/><circle cx="45" cy="21" r="7" fill="#fff"/><circle cx="19" cy="21" r="3.2" fill="${c}" opacity=".35"/><circle cx="45" cy="21" r="3.2" fill="${c}" opacity=".35"/>
    <ellipse cx="32" cy="36" rx="17" ry="16" fill="#fff"/><ellipse cx="32" cy="43" rx="7.5" ry="5.6" fill="${c}" opacity=".2"/><circle cx="25.5" cy="33" r="1.9" fill="${c}"/><circle cx="38.5" cy="33" r="1.9" fill="${c}"/><ellipse cx="32" cy="40.6" rx="2.8" ry="2" fill="${c}"/>`,
  eagle: c => `<polygon points="22,17 32,12 42,17 47,27 46,38 42,44 39,48 36,45 32,50 28,45 25,48 22,44 18,38 17,27" fill="#fff"/><path d="M28 18.5 L32 21.5 L36 18.5" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>
    <polygon points="20.5,27 28,28 26,31" fill="${c}"/><polygon points="43.5,27 36,28 38,31" fill="${c}"/><polygon points="28,31.5 36,31.5 35.5,37 33.5,43 32,45 30.5,43 28.5,37" fill="${c}"/>`
};
const GROUPS = [
  {id:"hedgehog", name:"Hedgehog", min:0, color:"#8C8279"}, {id:"hare", name:"Hare", min:5, color:"#B49870"},
  {id:"fox", name:"Fox", min:12, color:"#C8642F"}, {id:"lynx", name:"Lynx", min:20, color:"#A7782F"},
  {id:"wolf", name:"Wolf", min:35, color:"#5F6B78"}, {id:"bison", name:"Bison", min:50, color:"#6A4A33"},
  {id:"bear", name:"Bear", min:80, color:"#3D302B"}, {id:"eagle", name:"Eagle", min:95, color:"#1F3A5F"}
];
// The animal's colour runs the app: fill and text on dark, fill and text on light, ink on the fill.
const ACC = {hedgehog:["#8C8279","#ACA298","#8C8279","#6B625A","#111111"], hare:["#B49870","#CBB088","#B49870","#7A613D","#111111"], fox:["#C8642F","#EC8650","#C8642F","#AB4C1C","#FFFFFF"], lynx:["#A7782F","#D6A04B","#9A6D27","#835C1D","#FFFFFF"],
  wolf:["#66758A","#9FB0C4","#5F6B78","#4E5965","#FFFFFF"], bison:["#8A6143","#C79A77","#6A4A33","#6A4A33","#FFFFFF"], bear:["#7D6257","#BCA296","#3D302B","#3D302B","#FFFFFF"], eagle:["#3B6AA8","#86AEE0","#1F3A5F","#1F3A5F","#FFFFFF"]};
function applyAccent(){
  let g = null; try { const O = overallSeries(levelHistory()); g = O.length ? groupOf(O[O.length - 1].level) : GROUPS[0]; } catch(e){ g = GROUPS[0]; }
  const a = ACC[g.id], dark = document.documentElement.classList.contains("dark"), st = document.documentElement.style;
  st.setProperty("--acc", a[dark ? 0 : 2]); st.setProperty("--acc-t", a[dark ? 1 : 3]); st.setProperty("--on-acc", a[4]);
  return g;
}
const TAB_VIEWS = ["home", "coverage", "progress"];
const tabsHtml = g => { const t = (v, l, ic) => `<button class="${S.view === v ? "on" : ""}" data-act="go" data-v="${v}" ${S.view === v ? 'aria-current="page"' : ""}>${ic}${l}</button>`;
  const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  return `<nav class="tabs" aria-label="Główne">${t("home", "Trening", ic('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'))}${t("coverage", "Historia", ic('<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>'))}${t("progress", "Progres", badge(g, 28))}</nav>`; };
const groupOf = lv => GROUPS.filter(g => (lv || 0) >= g.min).pop();
const nextGroup = g => GROUPS[GROUPS.indexOf(g) + 1] || null;
// Light skin: round badges; skin 2: square ones, same animals.
const badge = (g, size, dim) => { const sq = skinOf() === "2";
  return `<svg class="badge" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" style="width:${size}px;height:${size}px;${sq ? "" : "clip-path:circle(50%);"}flex:none${dim ? ";opacity:.35" : ""}">${sq ? `<rect width="64" height="64" fill="${g.color}"/>` : `<circle cx="32" cy="32" r="32" fill="${g.color}"/>`}${ANIMAL[g.id](g.color)}</svg>`; };
// Exercises that count for each category, easiest first: where to look for "what result gets me to the next group".
const CAT_EX = {pull:["ring-row", "ring-row-box", "archer-ring-row", "sa-ring-row", "pullup-negative", "band-pullup", "pullup"], push:["incline-pushup-75", "knee-pushup", "pushup-negative", "pushup", "ring-dip"],
  press:["kb-clean-press", "kb-strict-press", "bb-push-press"], hinge:["kb-swing-am", "kb-swing", "kb-swing-1a", "bb-dl"], legs:["bss", "bb-front-squat"], carry:["suitcase-carry", "farmer-carry"]};
// Sensible rep range for a suggestion: at least a few reps (swings 10, carries 20 m), at most what fits the training style.
const repFloor = (e, load) => e.dist ? 20 : e.pattern === "hinge" && !e.bb ? 10 : load === "bw" ? 1 : 3;
const repCap = (e, load) => e.dist ? 60 : e.bb ? 8 : e.pattern === "hinge" ? 20 : load === "bw" ? 15 : 10;
// The nearest result that lifts category c to targetLevel: more reps of the same, then a heavier load, then the next exercise.
function targetFor(c, it, targetLevel){
  if (!it || !CAT_EX[c.id] || !EX[it.ex]) return null;
  const score = (ex, load, reps) => { const v = c.score({ex, load, reps}); return v == null ? -1 : toLv(v); };
  const minReps = (id, load, from) => { const e = EX[id], step = e.dist ? 10 : 1; for (let r = Math.max(from, repFloor(e, load)); r <= repCap(e, load); r += step) if (score(id, load, r) >= targetLevel) return r; return null; };
  const cur = EX[it.ex];
  let r = minReps(it.ex, it.load, it.reps + (cur.dist ? 10 : 1)); if (r) return {ex:it.ex, load:it.load, reps:r};
  const loads = loadsOf(cur);
  for (const l of loads.slice(loads.indexOf(it.load) + 1)){ r = minReps(it.ex, l, 1); if (r) return {ex:it.ex, load:l, reps:r}; }
  const list = CAT_EX[c.id];
  for (const id of list.slice(list.indexOf(it.ex) + 1)){ const e = EX[id]; if (!e || !exAvailable(e)) continue;
    for (const l of loadsOf(e)){ r = minReps(id, l, 1); if (r) return {ex:id, load:l, reps:r}; } }
  return null;
}
// Between this group and the next: both badges with their thresholds, the bar filled up to the current level.
function groupTrack(g, ng, lv, eta){
  const pct = Math.max(0, Math.min(100, (lv - g.min) / (ng.min - g.min) * 100));
  return `<div class="gtrack" role="img" aria-label="${g.name} od ${g.min}, ${ng.name} od ${ng.min}, teraz ${lv}"><span class="gt-end">${badge(g, 28)}<small>${g.min}</small></span>
    <span class="gt-mid"><span class="bar"><i style="width:${pct}%"></i></span>${eta ? `<small>${esc(eta)}</small>` : ""}</span><span class="gt-end">${badge(ng, 28)}<small>${ng.min}</small></span></div>`;
}
const targetText = t => t ? resText(t) : null;
// Weeks to the next group at the recent pace. The level moves in steps, so the pace is first point to now over the last 6 weeks, not a fitted line (which reads a flat stretch before a step as "no progress").
// Weeks to close a gap in the overall level. Overall = mean of unlocked areas, so its pace = the mean of each area's own pace
// over the last 6 weeks (an area with under 2 weeks of results counts as 0). Unlocks don't fake progress this way.
function etaText(H, gap){
  const t = parseYmd(today()), open = LEVEL_CATS.filter(c => unlocked(c, H[c.id]));
  if (!open.length || gap <= 0) return "";
  let sum = 0, known = 0;
  for (const c of open){ const h = H[c.id], z = h[h.length - 1];
    // History keeps only changes: the start is the level in force 6 weeks ago, or the first result if the area is younger.
    const a = h.filter(r => (t - parseYmd(r.date)) / 86400000 >= 42).pop() || h[0], days = Math.min(42, (t - parseYmd(a.date)) / 86400000);
    if (days < 14) continue;
    sum += (z.level - a.level) / days * 7; known++; }
  if (known < Math.ceil(open.length / 2)) return "";
  const perWeek = sum / open.length; if (perWeek <= 0.05) return "";
  const w = Math.max(1, Math.ceil(gap / perWeek));
  return w > 52 ? "" : "za ~" + w + " " + plural(w, "tydzień", "tygodnie", "tygodni");
}
/* ---------- progress: level 0–100, from the percentile among people who train (like BTWB Fitness Level) ----------
   Percentiles: Beginner 5, Novice 20, Intermediate 50, Advanced 80, Elite 95 (strengthlevel.com community standards, men).
   Level = percentile × 100/80, at most 100: Advanced is 100 (Nov 2026), so the top of the scale is a result people reach.
   Hinge (no community data for KB Swing) and Conditioning (Row 2000 m, men 40–49) are estimates. */
const PCTS = [5, 20, 50, 80, 95], RIR = 2, LV_SCALE = 100 / 80;
const toLv = v => Math.min(100, Math.round(v * LV_SCALE));
// The standard result for a level: the percentile curve of a category read backwards.
function stdFor(a, lv){
  const p = lv / LV_SCALE, pts = [[0, 0], ...a.map((x, i) => [x, PCTS[i]]), [a[4] * 1.35, 100]];
  for (let i = 1; i < pts.length; i++) if (p <= pts[i][1]){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return x0 + (p - y0) / (y1 - y0) * (x1 - x0); }
  return pts[pts.length - 1][0];
}
const upTo = (v, step) => Math.ceil(v / step - 1e-9) * step;
// Shown as a set like the ones in the plan: max reps minus the reps in reserve, a 1RM as its set of 5.
const repsSet = (name, max) => name + " × " + Math.max(1, Math.ceil(max - RIR - 1e-9));
const set5 = (name, oneRm, step, per) => { const kg = oneRm / (1 + (5 + RIR) / 30); return name + " " + (per || "") + plKg(step === "bb" ? bbUp(kg) : upTo(kg, step)) + " kg × 5"; };
const KGS0 = {bw:0, kb4:4, kb8:8, kb16:16, kb20:20, db15x2:30, db225x2:45};
const KGS = new Proxy(KGS0, {get:(t, k) => k in t ? t[k] : LOADS[k] && LOADS[k].bb ? LOADS[k].bb : undefined});
const clamp01 = x => Math.max(0, Math.min(1, x));
function pctFrom(v, a){
  if (!(v > 0)) return 0;
  const pts = [[0, 0], ...a.map((x, i) => [x, PCTS[i]]), [a[4] * 1.35, 100]];
  for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (v - x0) / (x1 - x0) * (y1 - y0); }
  return 100;
}
const e1rm = (kg, reps) => kg * (1 + (reps + RIR) / 30);
const fmtTime = t => Math.floor(t / 60) + ":" + String(Math.round(t % 60)).padStart(2, "0");
const LEVEL_CATS = [
  {id:"pull", name:"Pull", pattern:"hpull", src:"Strength Level, Pull-ups", ref:() => ({a:[1, 6, 13, 24, 34], f:v => repsSet("Pull-up", v)}),
    score(it){ const r = it.reps; switch (it.ex){
      case "ring-row": return 1.5 * clamp01(r / 12); case "ring-row-box": case "archer-ring-row": return 1.5 + clamp01(r / 12); case "sa-ring-row": return 2 + 0.5 * clamp01(r / 10);
      case "pullup-negative": return 2.5 + clamp01(r / 5); case "band-pullup": return 3.5 + 1.5 * clamp01(r / 8);
      case "pullup": return pctFrom(r + RIR, [1, 6, 13, 24, 34]); } return null; }},
  {id:"push", name:"Push", pattern:"hpush", src:"Strength Level, Push-ups", ref:() => ({a:[1, 18, 41, 68, 99], f:v => repsSet("Push-up", v)}),
    score(it){ const r = it.reps; switch (it.ex){
      case "incline-pushup-75": case "incline-pushup-50": return 1.5 * clamp01(r / 15); case "knee-pushup": return 1.5 + 1.5 * clamp01(r / 15);
      case "pushup-negative": return 3 + clamp01(r / 8); case "pushup": return pctFrom(r + RIR, [1, 18, 41, 68, 99]);
      case "ring-dip": return Math.max(pctFrom(30, [1, 18, 41, 68, 99]), pctFrom(r + RIR, [1, 6, 13, 24, 34])); } return null; }},
  {id:"press", name:"Press", pattern:"vpush",
    src:() => bbOn() ? "Strength Level, Push Press (1RM); KB Clean & Press przeliczony z Dumbbell Shoulder Press" : "Strength Level, Dumbbell Shoulder Press (1RM jedną ręką)",
    ref:() => bbOn() ? {a:[37, 57, 83, 114, 147], f:v => set5("Push Press", v, "bb")} : {a:[13, 21, 32, 45, 60], f:v => set5("Dumbbell Shoulder Press", v, 1)},
    score(it){ const kg = KGS[it.load]; if (!kg) return null;
      if (it.ex === "bb-push-press") return pctFrom(e1rm(kg, it.reps), [37, 57, 83, 114, 147]);
      if (it.ex === "kb-clean-press") return pctFrom(e1rm(kg, it.reps) * 0.9, [13, 21, 32, 45, 60]);
      if (it.ex === "kb-strict-press") return pctFrom(e1rm(kg, it.reps), [13, 21, 32, 45, 60]); return null; }},
  {id:"hinge", name:"Hinge", pattern:"hinge",
    src:() => bbOn() ? "Strength Level, Deadlift (1RM); KB Swing to szacunek wg StrongFirst" : "szacunek wg standardów StrongFirst (brak danych społeczności dla KB Swing)",
    ref:() => bbOn() ? {a:[80, 113, 154, 202, 253], f:v => set5("Deadlift", v, "bb")} : {a:[16, 24, 32, 40, 48], f:v => "KB Swing " + upTo(v, 1) + " kg × 15"},
    score(it){ const kg = KGS[it.load]; if (!kg) return null;
      if (it.ex === "bb-dl") return pctFrom(e1rm(kg, it.reps), [80, 113, 154, 202, 253]);
      const eq = it.ex === "kb-swing-1a" ? kg * 1.3 : it.ex === "kb-swing" || it.ex === "kb-swing-am" ? kg : 0; if (!eq) return null;
      return Math.max(0, pctFrom(eq, [16, 24, 32, 40, 48]) + (Math.max(10, Math.min(30, it.reps)) - 15) * 0.4); }},
  {id:"legs", name:"Legs", pattern:"lunge",
    src:() => bbOn() ? "Strength Level, Front Squat (1RM); Bulgarian Split Squat z Dumbbell Bulgarian Split Squat" : "Strength Level, Dumbbell Bulgarian Split Squat (1RM, ciężar na rękę)",
    ref:() => bbOn() ? {a:[55, 77, 105, 137, 172], f:v => set5("Front Squat", v, "bb")} : {a:[10, 18, 30, 44, 60], f:v => set5("Bulgarian Split Squat", v, 1, "2 × ").replace(/× 5$/, "× 10")},
    score(it){ const kg = KGS[it.load];
      if (it.ex === "bb-front-squat" && kg) return pctFrom(e1rm(kg, it.reps), [55, 77, 105, 137, 172]);
      if (it.ex === "bb-back-squat" && kg) return pctFrom(e1rm(kg, it.reps), [64, 93, 130, 173, 219]);
      if (it.ex !== "bss") return null; if (it.load === "bw") return 1.5 * clamp01(it.reps / 12); return pctFrom(e1rm(KGS[it.load] / 2, it.reps), [10, 18, 30, 44, 60]); }},
  {id:"carry", name:"Core & Carry", pattern:"carry", src:"Strength Level, Farmers Walk (ciężar na rękę, 20 m)", ref:() => ({a:[9, 20, 37, 58, 84], f:v => "Farmer's Carry 2 × " + upTo(v, 1) + " kg · 20 m"}),
    score(it){ const kg = KGS[it.load]; if (!kg) return null; const hand = it.ex === "suitcase-carry" ? kg : it.ex === "farmer-carry" ? kg / 2 : 0; if (!hand) return null;
      return pctFrom(hand, [9, 20, 37, 58, 84]) + (Math.max(20, Math.min(60, it.reps)) - 20) / 10; }},
  {id:"cond", name:"Conditioning", kind:"cond", src:"szacunek z rankingów Concept2, mężczyźni 40–49", ref:() => ({a:[570, 520, 470, 430, 400].map(t => 2000 / t), f:v => "Row 2000 m " + fmtTime(Math.floor(2000 / v))}), bench:true,
    scoreBench(sec){ return pctFrom(2000 / sec, [570, 520, 470, 430, 400].map(t => 2000 / t)); }}
];
const MOD_COLORS = {W:"#1F4E8C", G:"#E39A3B", M:"#3E9C7F"};
const ddmm = d => { const x = parseYmd(d); return x.getDate() + "." + (x.getMonth() + 1); };
const exLabel = id => { const ex = exOf(id); return ex.name + (ex.tag ? " (" + ex.tag + ")" : ""); };
const resText = it => exLabel(it.ex) + " " + doseText(it.ex, it.load, it.reps).replace(/^.* · /, "").replace(/^(Bodyweight|Feet on box) /, "");
const unlockN = c => c.bench ? 1 : 2;
// Unlocked after that many sessions with a result, even when the level stayed the same.
const unlocked = (c, a) => (a.length ? a[a.length - 1].n || a.length : 0) >= unlockN(c);
const FRESH_DAYS = 42;
// Category level = the best result from the last 6 weeks.
function levelHistory(){
  const cnt = {}, out = Object.fromEntries(LEVEL_CATS.map(c => [c.id, []])), latest = Object.fromEntries(LEVEL_CATS.map(c => [c.id, {}]));
  const sess = Object.values(S.sessions).filter(x => x.v === 2 && x.status === "done" && (x.kind === "strength" || x.kind === "cond")).sort((a, b) => a.date.localeCompare(b.date));
  for (const x of sess){
    for (const c of LEVEL_CATS){
      if (c.bench){ const t = x.bench && x.bench.row2000; if (t) out[c.id].push({date:x.date, level:toLv(c.scoreBench(t)), text:"Row 2000 m " + fmtTime(t)}); continue; }
      // Conditioning days count too: Carry lives on Thursdays.
      const mine = {};
      for (const it0 of x.items || []){ const it = {...it0, ex:EX_ALIAS[it0.ex] || it0.ex}; const v = c.score(it); if (v == null) continue;
        const l = toLv(v); if (!mine[it.ex] || l > mine[it.ex].level) mine[it.ex] = {date:x.date, level:l, text:resText(it), it}; }
      if (!Object.keys(mine).length) continue;
      for (const [ex, r] of Object.entries(mine)) latest[c.id][ex + "@" + x.date] = r; cnt[c.id] = (cnt[c.id] || 0) + 1;   // sessions with a result in this category, for unlocking
      // Best result of the last 6 weeks: a lighter day does not pull the level down; it only drops when nothing that good is left in the window.
      const best = Object.values(latest[c.id]).filter(r => (parseYmd(x.date) - parseYmd(r.date)) / 86400000 <= FRESH_DAYS).sort((a, b) => b.level - a.level || b.date.localeCompare(a.date))[0];
      const prev = out[c.id][out[c.id].length - 1];
      if (!prev || best.date === x.date || best.level !== prev.level) out[c.id].push({...best, date:x.date, n:cnt[c.id]}); else prev.n = cnt[c.id];
    }
  }
  return out;
}
const lastChange = arr => { if (!arr.length) return 0; const v = arr[arr.length - 1]; for (let i = arr.length - 2; i >= 0; i--) if (arr[i] !== v) return v - arr[i]; return 0; };
function overallSeries(H){
  const dates = [...new Set(Object.values(H).flat().map(r => r.date))].sort();
  return dates.map(d => { const lv = LEVEL_CATS.map(c => [c, H[c.id].filter(r => r.date <= d)]).filter(([c, a]) => unlocked(c, a)).map(([, a]) => a[a.length - 1].level);
    return lv.length ? {date:d, level:Math.round(lv.reduce((a, b) => a + b, 0) / lv.length), n:lv.length} : null; }).filter(Boolean);
}
function levelChart(points, label){
  const pts = points.slice(-8), n = pts.length, y = v => 78 - v / 100 * 70;
  const xs = pts.map((_, i) => n === 1 ? 162 : Math.round(44 + i * (236 / (n - 1))));
  const grid = [0, 50, 100].map(t => `<line x1="30" y1="${y(t)}" x2="302" y2="${y(t)}" style="stroke:var(--line)" stroke-width="1"/><text x="0" y="${y(t) + 4}" font-size="11" style="fill:var(--muted)">${t}</text>`).join("");
  const labels = pts.map((p, i) => n <= 5 || i % 2 === (n - 1) % 2 ? `<text x="${xs[i]}" y="102" text-anchor="middle" font-size="11" style="fill:var(--muted)">${ddmm(p.date)}</text>` : "").join("");
  const line = n > 1 ? `<polyline points="${pts.map((p, i) => xs[i] + "," + y(p.level).toFixed(1)).join(" ")}" fill="none" style="stroke:var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  return `<svg viewBox="0 0 302 108" role="img" aria-label="${esc(label + ": " + pts.map(p => p.level).join(", "))}">${grid}${line}${n ? `<circle cx="${xs[n - 1]}" cy="${y(pts[n - 1].level).toFixed(1)}" r="4" style="fill:var(--ink)"/>` : ""}${labels}</svg>`;
}
const deltaChip = d => d ? `<span class="chip-d ${d < 0 ? "down" : ""}">${d > 0 ? "+" : "−"}${Math.abs(d)}</span>` : "";
const barHtml = v => `<span class="bar"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span>`;
// The smallest next result that lifts a category by a level: barbell lifts go up in weight at the same reps, the rest via targetFor (reps, then load, then the next variant).
function nextStep(c, last){
  if (c.bench){ const m = /(\d+):(\d\d)/.exec(last.text || ""); if (!m) return null; const t0 = +m[1] * 60 + +m[2];
    for (let t = t0 - 1; t > t0 - 120; t--) if (toLv(c.scoreBench(t)) > last.level) return {text:"Row 2000 m " + fmtTime(t), level:toLv(c.scoreBench(t)), diff:(t0 - t) + " s szybciej"}; return null; }
  const it = last.it; if (!it) return null;
  if (LOADS[it.load] && LOADS[it.load].bb){ const loads = loadsOf(EX[it.ex]);
    for (const l of loads.slice(loads.indexOf(it.load) + 1)){ const t = {ex:it.ex, load:l, reps:it.reps}, v = c.score(t); if (v != null && toLv(v) > last.level) return {text:resText(t), level:toLv(v), diff:stepDiff(it, t)}; } }
  const t = targetFor(c, it, last.level + 1); if (!t) return null;
  const v = c.score(t); return v == null ? null : {text:resText(t), level:toLv(v), diff:stepDiff(it, t)};
}
// How far the overall level is from its next point and from the next group, counted in category levels (overall = their average).
function gapLine(H, ov){
  if (ov == null) return "";
  const lv = LEVEL_CATS.filter(c => unlocked(c, H[c.id])).map(c => H[c.id][H[c.id].length - 1].level), n = lv.length, sum = lv.reduce((a, b) => a + b, 0);
  const need = t => Math.max(1, Math.ceil((t - 0.5) * n - 1e-9) - sum), g = nextGroup(groupOf(ov));
  return `<p class="note gap">Poziom ogólny ${ov + 1}: brakuje <b>${need(ov + 1)}</b> ${plural(need(ov + 1), "poziomu", "poziomów", "poziomów")} w kategoriach.${g ? ` ${g.name} (${g.min}): <b>${need(g.min)}</b>.` : ""} Każdy krok poniżej daje co najmniej 1.</p>`;
}
// His best before the break, from BTWB, on the same scale (an estimate: lifts done as prescribed and Row 2 km tests).
function peakLevels(){
  const out = {}, up = (id, v) => { if (v != null && toLv(v) > (out[id] || 0)) out[id] = toLv(v); };
  for (const x of histSessions()) for (const q of x.posts){
    const m = /^Row (?:2 km|2000 m) TT/.test(q.p.w) && q.p.r.match(/(\d+) mins?(?: (\d+) secs?)?/); if (m) up("cond", LEVEL_CATS.find(c => c.bench).scoreBench(+m[1] * 60 + +(m[2] || 0)));
    if (!q.p.rx && !q.sets) continue;
    for (const l of q.lines) if (l.kg && l.reps <= 10 && /^bb-(dl|front-squat|back-squat|push-press)$/.test(l.ex || "")) for (const c of LEVEL_CATS) if (!c.bench) up(c.id, c.score({ex:l.ex, load:"bb" + bbNear(l.kg), reps:l.reps === 1 ? -2 : l.reps - 2}));
  }
  return out;
}
function renderProgress(){
  const H = levelHistory(), O = overallSeries(H), ov = O.length ? O[O.length - 1].level : null, P = peakLevels();
  const cats = LEVEL_CATS.map(c => { const h = H[c.id], last = h[h.length - 1]; return {c, last, open:unlocked(c, h), got:last ? last.n || h.length : 0}; });
  const openC = cats.filter(x => x.open).sort((a, b) => a.last.level - b.last.level), locked = cats.filter(x => !x.open);
  const mx = Math.max(30, ...openC.map(x => Math.max(x.last.level, P[x.c.id] || 0) + 4)), pos = v => (v / mx * 100).toFixed(1) + "%";
  const peak = Object.keys(P).length && openC.length ? Math.round(openC.reduce((a, x) => a + Math.max(x.last.level, P[x.c.id] || 0), 0) / openC.length) : null;
  const bar = x => { const g = groupOf(x.last.level), pk = P[x.c.id];
    return `<button class="area zoo" data-act="area" data-c="${x.c.id}" aria-label="${x.c.name}: ${g.name}, poziom ${x.last.level}"><span class="a-n">${x.c.name}</span><span class="a-bar"><i style="width:${pos(x.last.level)};background:${g.color}"></i>${pk > x.last.level ? `<em style="left:${pos(pk)}"></em>` : ""}</span>${badge(g, 32)}</button>`; };
  const lockRow = x => `<div class="area off"><span class="a-n">${x.c.name}</span><span class="a-wait">${x.c.bench ? "po teście Row 2000 m" : "po 2 treningach (" + x.got + " z 2)"}</span><b class="a-lv"></b></div>`;
  const anyPeak = openC.some(x => P[x.c.id] > x.last.level);
  const areas = `<section class="sec"><div class="card areas">${openC.map(bar).join("")}${locked.map(lockRow).join("")}</div>${anyPeak ? `<p class="note zoo-key"><i></i>tu byłeś przed przerwą</p>` : ""}</section>`;
  let hero;
  if (ov == null) hero = `<section class="lvl"><p class="lead">Pierwsze zwierzę pojawi się po 2 treningach.</p></section>`;
  else { const g = groupOf(ov), ng = nextGroup(g), pg = peak != null && peak > ov ? groupOf(peak) : null;
    const frac = ng ? Math.max(3, Math.min(100, (ov - g.min) / (ng.min - g.min) * 100)) : 100;
    hero = `<section class="zoo-h"><button data-act="scale" aria-label="${g.name}, poziom ${ov} na 100. Pokaż całą skalę"><span class="zoo-big" style="background:${g.color}">${badge(g, 220)}</span><h2>${g.name}</h2></button>
      <div class="zoo-path" role="img" aria-label="${g.name}${ng ? ", następny " + ng.name : ""}${pg && pg !== g ? ", przed przerwą " + pg.name : ""}">${GROUPS.map(x => `<span class="${x === g ? "on" : x.min > ov ? "ahead" : ""}${pg === x && pg !== g ? " peak" : ""}">${badge(x, 34, x.min > ov && x !== pg)}${x === g && ng ? `<i><b style="width:${frac}%;background:${g.color}"></b></i>` : ""}</span>`).join("")}</div>
      ${pg && pg !== g ? `<p class="zoo-was">Przed przerwą: ${pg.name}</p>` : ""}</section>`; }
  return `<section class="screen tabbed"><header class="head"><div style="flex-direction:row;align-items:center;gap:12px;flex:1"><h1 class="title day-t">Progres</h1></div></header>${hero}${areas}</section>`;
}
// What a next result changes against the current one, in plain words.
function stepDiff(a, b){
  if (!a || !b) return "";
  if (a.ex !== b.ex) return "trudniejszy wariant";
  const ka = KGS[a.load] || 0, kb = KGS[b.load] || 0, out = [];
  if (kb !== ka) out.push((kb > ka ? "+" : "−") + plKg(Math.abs(kb - ka)) + " kg");
  if (b.reps !== a.reps){ const e = EX[a.ex] || {}, d = b.reps - a.reps;
    out.push(e.dist ? (d > 0 ? "+" : "−") + Math.abs(d) + " m" : (d > 0 ? "+" : "−") + Math.abs(d) + " " + plural(Math.abs(d), "powtórzenie", "powtórzenia", "powtórzeń")); }
  return out.join(", ") + (kb !== ka && b.reps === a.reps ? " przy tych samych powtórzeniach" : "");
}
// Every scored result in an area, newest first; the ones that set the level now are marked.
function areaHistory(c){
  if (c.bench) return levelHistory()[c.id].slice().reverse().map(r => ({date:r.date, text:r.text, level:r.level, counts:false}));
  const sess = Object.values(S.sessions).filter(x => x.v === 2 && x.status === "done" && (x.kind === "strength" || x.kind === "cond")).sort((a, b) => b.date.localeCompare(a.date));
  const out = [];
  for (const x of sess){ const best = {};
    for (const it0 of x.items || []){ const it = {...it0, ex:EX_ALIAS[it0.ex] || it0.ex}; const v = c.score(it); if (v == null) continue; const l = toLv(v); if (!best[it.ex] || l > best[it.ex].level) best[it.ex] = {date:x.date, text:resText(it), level:l}; }
    for (const r of Object.values(best)) out.push(r); }
  // The one result that sets the level now: the best within the last 6 weeks.
  const top = out.filter(r => (parseYmd(today()) - parseYmd(r.date)) / 86400000 <= FRESH_DAYS).sort((a, b) => b.level - a.level || b.date.localeCompare(a.date))[0];
  out.forEach(r => r.counts = r === top);
  return out;
}
function patSheetHtml(i){
  const c = coverageData(), p = c.P[i]; if (!p) return "";
  return `<div class="sheet area-sheet" role="dialog" aria-modal="true" aria-label="${esc(p.n)}">${SHEET_X}
    <header class="as-head"><h2>${esc(p.n)}</h2><b class="${p.c ? "" : "low"}">${p.c}</b></header>
    <section class="as-sec"><p class="kicker">${esc(covLabel(c.w))}</p>
    ${p.list.length ? p.list.slice(0, 100).map(r => `<button class="as-h on as-go" data-act="done-det" data-id="${esc(r.id)}"><span>${esc(r.text)}</span><small>${c.w.R.a ? histDate(r.date) : ddmm(r.date)}</small>${CHEV}</button>`).join("") + (p.list.length > 100 ? `<small>i ${p.list.length - 100} wcześniejszych</small>` : "") : `<small>Brak w tym okresie</small>`}</section></div>`;
}
// The whole 0–100 ladder: one bar with every animal's share, then the list with each range.
function scaleSheetHtml(){
  const H = levelHistory(), O = overallSeries(H), ov = O.length ? O[O.length - 1].level : 0, cur = groupOf(ov), nx = nextGroup(cur);
  const eta = nx ? etaText(H, nx.min - ov).replace(/^za /, "").replace(/ tydzień| tygodnie| tygodni/, " tyg.") : "";
  const top = g => { const n = nextGroup(g); return n ? n.min - 1 : 100; };
  const seg = g => `<i style="flex:${top(g) - g.min + 1};background:${g.color};${ov < g.min ? "opacity:.4" : ""}"></i>`;
  const row = g => { const on = g === cur, ahead = ov < g.min;
    return `<div class="sc-r${on ? " on" : ""}${ahead ? " ahead" : ""}">${badge(g, 36, ahead)}<span class="sc-n">${g.name}</span>${g === nx && eta ? `<small class="sc-eta">${eta}</small>` : ""}<span class="sc-rg">${g.min}–${top(g)}</span><b>${on ? ov : ahead ? "+" + (g.min - ov) : ""}</b></div>`; };
  return `<div class="sheet scale-sheet" role="dialog" aria-modal="true" aria-label="Skala 0–100">${SHEET_X}
    <header class="as-head"><h2>Skala</h2></header>
    <div class="sc-bar" role="img" aria-label="Poziom ${ov} na 100">${GROUPS.map(seg).join("")}<em style="left:${ov}%"></em></div>
    <div class="sc-list">${GROUPS.slice().reverse().map(row).join("")}</div>
  </div>`;
}
function areaSheetHtml(id){
  const c = LEVEL_CATS.find(x => x.id === id); if (!c) return "";
  const H = levelHistory(), O = overallSeries(H), ov = O.length ? O[O.length - 1].level : null, h = H[c.id], last = h[h.length - 1];
  const nx = last ? nextStep(c, last) : null, hist = areaHistory(c).slice(0, 8);
  return `<div class="sheet area-sheet" role="dialog" aria-modal="true" aria-label="${esc(c.name)}">${SHEET_X}
    <header class="as-head"><h2>${esc(c.name)}</h2><b class="${ov != null && last && last.level < ov ? "low" : ""}">${last ? last.level : "–"}</b></header>
    ${nx ? `<section class="as-sec"><p class="kicker">Następny wynik</p><div class="as-next"><b>${esc(nx.text)}</b></div>${nx.diff ? `<small>${esc(nx.diff)}</small>` : ""}</section>` : ""}
    ${(() => { const re = {hinge:"Deadlift", legs:"Back Squat", press:"Push Press"}[id], r = re && histRecords().find(x => x.n === re); return r ? `<section class="as-sec"><p class="kicker">Przed przerwą</p><button class="as-h on as-go" data-act="done-det" data-id="${r.id}"><span>${r.n} ${plKg(r.kg)} kg × ${r.reps}</span><small>${histDate(r.date)}</small>${CHEV}</button></section>` : ""; })()}
    ${hist.length ? `<section class="as-sec"><p class="kicker">Historia</p>${hist.map(r => `<div class="as-h${r.counts ? " on" : ""}"><span>${esc(r.text)}</span><small>${ddmm(r.date)}</small><b>${r.level}</b></div>`).join("")}</section>` : ""}
  </div>`;
}
const CHECK_W = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>`;
function renderCat(){
  const c = LEVEL_CATS.find(x => x.id === S.cat) || LEVEL_CATS[0], h = levelHistory()[c.id], last = h[h.length - 1], need = unlockN(c), lv = last ? last.level : null;
  const head = `<header class="head"><div style="flex-direction:row;align-items:center;gap:12px"><button class="icon-btn" data-act="go" data-v="progress" aria-label="Wróć do progresu">${BACK}</button><h1 class="title" style="font-size:28px">${c.name}</h1></div></header>`;
  const got = last ? last.n || h.length : 0, hero = got < need ? `<section class="lvl"><p class="lead">${c.bench ? "Zrób test Row 2000 m na maksa w sesji Conditioning i podaj czas w notatce, np. „Row 2000 m 8:45”." : "Odblokuje się po 2 treningach (" + got + " z 2)."}</p></section>`
    : (() => { const g = groupOf(lv), ng = nextGroup(g), tg = ng && !c.bench ? targetText(targetFor(c, last.it, ng.min)) : null;
      return `<section class="lvl"><div class="grp-top">${badge(g, 64)}<div class="grp-t"><h2 class="grp-name" style="font-size:26px">${g.name}</h2><p class="grp-lv"><b>${lv}</b> / 100 ${deltaChip(lastChange(h.map(r => r.level)))}</p></div></div>
        ${ng ? groupTrack(g, ng, lv, "") : ""}${ng && tg ? `<p class="cat-next" style="margin:0">${badge(ng, 18)}${esc(tg)}</p>` : ""}
        ${levelChart(h, "Poziom " + c.name)}</section>`; })();
  // What a group takes: the next one, the nearest step from the current exercise (as above); every group, the standard as a set.
  const ref = c.ref(), cur = lv == null ? null : groupOf(lv), ng0 = cur && nextGroup(cur);
  const reqOf = g => { if (g.min === 0) return ""; const t = g === ng0 && !c.bench ? targetFor(c, last.it, g.min) : null; return t ? resText(t) : ref.f(stdFor(ref.a, g.min)); };
  const pick = GROUPS.find(g => g.id === S.catGroup) || (cur && nextGroup(cur)) || GROUPS[1];
  const groupsCard = `<section class="lvl" style="gap:6px"><div class="grp-all" role="tablist" aria-label="Grupy">${GROUPS.map(g => `<button class="grp-pick grp-i ${g === pick ? "sel" : ""} ${g === cur ? "on" : ""}" role="tab" aria-selected="${g === pick}" data-act="cat-g" data-g="${g.id}" aria-label="${g.name} od ${g.min}"><span class="gp-ring">${badge(g, 30, lv == null || lv < g.min)}</span><small>${g.min}</small></button>`).join("")}</div>
    <p class="grp-req">${badge(pick, 20)}<b>${pick.name}</b>${reqOf(pick) ? `<span>${esc(reqOf(pick))}</span>` : ""}</p></section>`;
  let ladder = "";
  if (!c.bench){
    const ids = LADDERS[c.pattern] || [], slotEx = (S.profile.slots.find(x => x.pattern === c.pattern && x.group === "circuit" && !x.bb) || {}).ex, curId = last && ids.includes(last.it.ex) ? last.it.ex : slotEx, ci = ids.indexOf(curId);
    if (ids.length > 1) ladder = `<section class="sec"><h2 class="sec-h">Progresja</h2><ol class="card" style="margin:0;padding:0;list-style:none">${ids.map((id, i) =>
      `<li class="step ${i === ci ? "cur" : ""}"><span class="mk ${i < ci ? "done" : i === ci ? "cur" : "next"}" aria-hidden="true">${i < ci ? CHECK_W : i === ci ? PIN : "<i></i>"}</span><span class="bd"><b>${esc(exLabel(id))}</b></span></li>`).join("")}</ol></section>`;
  }
  const results = h.length ? `<section class="sec"><h2 class="sec-h">Wyniki, które się liczą</h2><div class="card">${[...h].reverse().slice(0, 6).map(r =>
    `<div class="row"><span class="main"><span class="name" style="font-size:15px">${esc(r.text)}</span><span class="sub" style="font-size:13px">${esc(shortDate(r.date))}</span></span><b style="font-size:17px">${r.level}</b></div>`).join("")}</div></section>` : "";
  return `<section class="screen">${head}${hero}<section class="sec"><h2 class="sec-h">Grupy</h2>${groupsCard}</section>${ladder}${results}</section>`;
}
const PIN = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>`;
// Rough minutes of Weightlifting / Gymnastics / Monostructural in one session.
function sessMix(x){
  const mins = {W:0, G:0, M:0}; if (x.kind === "mobility") return mins;
  for (const it of x.items || []){ const ex = exOf(it.ex); if (ex.pattern === "shoulder") continue;
    if (String(ex.pattern).startsWith("cond")) mins.M += ex.test ? 9 : ex.interval ? it.reps * 2 : ex.m ? it.reps / 250 : ex.cal ? it.reps / 12 : ex.deathby ? 15 : it.reps;
    else mins[it.load && it.load !== "bw" ? "W" : "G"] += x.rounds || 1; }
  return mins;
}
/* Coverage: 6 or 12 weeks, a calendar year or all years, and arrows back to the first workout. The window is always full:
   the last step back stops at the first week (month) of training instead of showing empty ones. */
const COV = {"6":{n:6, label:"6 tyg."}, "12":{n:12, label:"12 tyg."}, y:{n:12, label:"Rok", m:true}, all:{label:"Całość", m:true, a:true}};
// Everything trained: this app and, before it, BTWB.
const covAll = () => trainedSessions().concat(histSessions());
// BTWB logs each part of a day as its own entry; here a day of training counts once, like in this app.
const covCount = xs => new Set(xs.map(x => x.date)).size, covMix = x => x.hist ? x.mix : sessMix(x);
const MON3 = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const covRange = () => COV[S.covR] ? S.covR : "6";
function covWindow(){
  const R = COV[covRange()], t = today(), first = covAll().map(x => x.date).sort()[0] || t, y0 = +first.slice(0, 4), yT = +t.slice(0, 4);
  if (R.a) return {R, units:[...Array(yT - y0 + 1)].map((_, i) => ({from:y0 + i + "-01-01", to:y0 + i + "-12-31"})), from:y0 + "-01-01", to:yT + "-12-31", prev:null, next:null};
  if (R.m){ const y = Math.max(y0, Math.min(yT, S.covEnd ? +S.covEnd.slice(0, 4) : yT)), units = [];
    for (let i = 0; i < 12; i++){ const m = y + "-" + String(i + 1).padStart(2, "0"); if (m < first.slice(0, 7) || m > t.slice(0, 7)) continue; const e = new Date(y, i + 1, 0); units.push({from:m + "-01", to:ymd(e)}); }
    return {R, units, from:units[0].from, to:units[units.length - 1].to, prev:y > y0 ? y - 1 + "-12-31" : null, next:y < yT ? y + 1 + "-12-31" : null}; }
  // Weeks counted from the first one (0) to the current one (last).
  const start = mondayOf(first);
  const unit = i => { const d = new Date(start); d.setDate(d.getDate() + 7 * i); return ymd(d); };
  const idx = date => { return Math.round((mondayOf(date) - start) / (7 * 86400000)); };
  const last = idx(t), end = Math.min(last, Math.max(Math.min(R.n - 1, last), S.covEnd ? idx(S.covEnd) : last)), from = Math.max(0, end - R.n + 1);
  const units = []; for (let i = from; i <= end; i++) units.push({from:unit(i), to:addDays(unit(i + 1), -1)});
  return {R, units, from:units[0].from, to:units[units.length - 1].to, prev:from > 0 ? unit(Math.max(0, end - R.n)) : null, next:end < last ? unit(Math.min(last, end + R.n)) : null};
}
function coverageData(){
  const w = covWindow(), t = today(), all = covAll(), first = all.map(x => x.date).sort()[0] || t;
  const daysIn = u => Math.max(1, Math.round((parseYmd(u.to < t ? u.to : t) - parseYmd(u.from > first ? u.from : first)) / 86400000) + 1);
  const units = w.units.map(u => ({...u, days:daysIn(u)})), days = units.reduce((a, u) => a + u.days, 0);
  const done = all.filter(x => x.date >= w.from && x.date <= w.to).sort((a, b) => b.date.localeCompare(a.date));
  const mins = {W:0, G:0, M:0};
  for (const x of done){ const m = covMix(x); mins.W += m.W; mins.G += m.G; mins.M += m.M; }
  const tot = mins.W + mins.G + mins.M, pct = k => tot ? Math.round(mins[k] / tot * 100) : 0;
  // Sessions that hit the pattern, newest first, and how many of them fell in each week (month).
  const row = (n, m, test, hp) => { const list = [];
    for (const x of done){ if (x.hist){ if (hp === "cond" ? x.mono : x.pats.has(hp)) list.push({id:x.id, date:x.date, text:histText(x, hp)}); continue; }
      const its = (x.items || []).map(it => ({...it, ex:EX_ALIAS[it.ex] || it.ex})).filter(it => test(it, x)); if (!its.length) continue;
      list.push({id:x.id, date:x.date, text:[...new Set(its.map(it => resText(it)))].join(" · ")}); }
    return {n, m, c:list.length, list, per:units.map(u => list.filter(r => r.date >= u.from && r.date <= u.to).length)}; };
  const pat = (...ps) => it => ps.includes(exOf(it.ex).pattern);
  const P = [
    row("Horizontal Push", "G", pat("hpush"), "hpush"),
    row("Vertical Push", "W", pat("vpush"), "vpush"),
    row("Horizontal Pull", "G", it => ["ring-row", "ring-row-box", "archer-ring-row", "sa-ring-row", "bb-row", "db-row", "sa-db-row", "sa-kb-row", "band-row"].includes(it.ex), "hpull"),
    row("Vertical Pull", "G", it => ["pullup-negative", "band-pullup", "pullup", "neg-chinup"].includes(it.ex), "vpull"),
    row("Hinge", "W", pat("hinge"), "hinge"),
    row("Single Leg", "W", pat("lunge"), "single"),
    row("Squat", "W", pat("squat"), "squat"),
    // Midline counts too (Linchpin: sit-ups and the like are midline work), not only carries.
    row("Core & Carry", "W", pat("carry", "core"), "core"),
    row("Conditioning", "M", (it, x) => x.kind === "cond", "cond")
  ];
  return {w, units, days, done, pct, tot, P, total:covCount(all)};
}
const covLabel = w => { const y = d => parseYmd(d).getFullYear(), now = parseYmd(today()).getFullYear(), a = w.from, z = w.to > today() ? today() : w.to;
  if (w.R.m) return y(a) === y(z) ? String(y(a)) : y(a) + " – " + y(z);
  return ddmm(a) + (y(a) !== y(z) ? "." + y(a) : "") + " – " + ddmm(z) + (y(z) !== now || y(a) !== y(z) ? "." + y(z) : ""); };
// Weeks as rows of days; a trained day opens that workout.
function covWeeks(c){
  const byDay = {}; c.done.forEach(x => { const m = covMix(x), d = byDay[x.date] || (byDay[x.date] = {W:0, G:0, M:0, id:x.id}); d.W += m.W; d.G += m.G; d.M += m.M; });
  const fill = m => { const t = m.W + m.G + m.M || 1; let a0 = 0;
    return `conic-gradient(${["W", "G", "M"].filter(k => m[k]).map(k => { const a1 = a0 + m[k] / t * 360, s = `${MOD_COLORS[k]} ${a0.toFixed(0)}deg ${a1.toFixed(0)}deg`; a0 = a1; return s; }).join(",")})`; };
  const cell = d => { const m = byDay[d], dt = parseYmd(d);
    return m ? `<button class="sb-d" data-act="done-det" data-id="${esc(m.id)}" aria-label="${dayLabel(dt)}, pokaż trening"><i class="on" style="background:${m.W + m.G + m.M ? fill(m) : "var(--muted)"}"></i></button>` : `<span class="sb-d"><i class="${dayState(d, false)}"></i></span>`; };
  return `<div class="sb-grid${c.units.length > 6 ? " long" : ""}"><span></span>${["P", "W", "Ś", "C", "P", "S", "N"].map(l => `<span class="sb-l">${l}</span>`).join("")}${c.units.map(u => `<span class="sb-wk">${ddmm(u.from)}</span>${[...Array(7)].map((_, i) => cell(addDays(u.from, i))).join("")}`).join("")}</div>`;
}
// Months as bars, newest last like the weeks; a month opens its weeks.
function covMonths(c){
  const rows = c.units.map(u => { const xs = c.done.filter(x => x.date >= u.from && x.date <= u.to), m = {W:0, G:0, M:0}; xs.forEach(x => { const k = covMix(x); m.W += k.W; m.G += k.G; m.M += k.M; }); return {u, n:covCount(xs), m}; });
  const name = u => c.w.R.a ? u.from.slice(0, 4) : MON3[parseYmd(u.from).getMonth()];
  const mx = Math.max(1, ...rows.map(r => r.n));
  return `<div class="cm">${rows.map(r => `<button class="cm-r" data-act="cov-month" data-date="${r.u.to}" ${r.n ? "" : "disabled"} aria-label="${name(r.u)}, ${r.n} ${plural(r.n, "trening", "treningi", "treningów")}"><span>${name(r.u)}</span><span class="cm-b"><span style="width:${r.n / mx * 100}%">${["W", "G", "M"].filter(k => r.m[k]).map(k => `<i style="flex:${r.m[k]};background:${MOD_COLORS[k]}"></i>`).join("")}</span></span><b>${r.n}</b></button>`).join("")}</div>`;
}
function renderCoverage(){
  const c = coverageData(), w = c.w, r = covRange(), n = covCount(c.done), rec = w.R.a ? histRecords() : [], goal = Math.max(1, Math.round(c.days / 7 * 2));
  const top = Math.max(1, ...c.P.flatMap(p => p.per));
  const tone = (k, u) => { if (w.R.a) return k ? Math.max(.2, k / top) : 0; const q = k / (w.R.m ? u.days / 7 : 1); return !k ? 0 : q >= 1.75 ? 1 : q >= .75 ? .55 : .3; };
  const patRow = (p, i) => `<button class="area pat-r${w.R.m ? " yr" : ""}" data-act="pat" data-i="${i}"><span class="a-n">${p.n}</span><span class="p-wk" aria-hidden="true">${p.per.map((k, j) => { const o = tone(k, c.units[j]); return `<i>${o ? `<em style="background:${MOD_COLORS[p.m]};opacity:${o}"></em>` : ""}</i>`; }).join("")}</span><span class="p-cnt">${p.c}${w.R.a ? "" : "/" + goal}</span></button>`;
  return `<section class="screen tabbed"><header class="head"><h1 class="title day-t">Historia</h1></header>
    <div class="rng" role="group" aria-label="Zakres">${Object.entries(COV).map(([k, v]) => `<button class="${k === r ? "on" : ""}" data-act="cov-r" data-r="${k}" aria-pressed="${k === r}">${v.label}</button>`).join("")}</div>
    <div class="wk-nav cov-nav"><h2 class="sec-h">${esc(covLabel(w))}</h2><span class="wk-arrows">
      <button data-act="cov-go" data-d="-1" aria-label="Wcześniej" ${w.prev ? "" : "disabled"}>${BACK}</button>
      <button data-act="cov-go" data-d="1" aria-label="Później" ${w.next ? "" : "disabled"}><span style="display:inline-flex;transform:scaleX(-1)">${BACK}</span></button></span></div>
    <section class="sec"><div class="card sb"><div class="sb-n"><b>${n}</b><span>${plural(n, "trening", "treningi", "treningów")}${n !== c.total ? " · " + c.total + " od początku" : ""}</span></div>
      ${w.R.m ? covMonths(c) : covWeeks(c)}
      ${c.tot ? `<div class="legend sb-mod">${[["W", "Weightlifting"], ["G", "Gymnastics"], ["M", "Monostructural"]].map(([k, nm]) => `<span><i style="background:${MOD_COLORS[k]}"></i><em>${nm}</em><b>${c.pct(k)}%</b></span>`).join("")}</div>` : ""}
      </div></section>
    ${rec.length ? `<section class="sec"><h2 class="sec-h">Rekordy z BTWB</h2><div class="card">${rec.map(x => `<button class="row" data-act="done-det" data-id="${x.id}"><span class="main"><span class="name">${x.n}</span><span class="sub">${histDate(x.date)}</span></span><b class="cm-k">${plKg(x.kg)} kg × ${x.reps}</b>${CHEV}</button>`).join("")}</div></section>` : ""}
    <section class="sec"><h2 class="sec-h">Wzorce ruchu</h2><div class="card areas">${c.P.map(patRow).join("")}</div>
      <p class="note">${w.R.a ? "Kratka to rok. Im pełniejszy kolor, tym więcej treningów z tym wzorcem." : `Kratka to ${w.R.m ? "miesiąc" : "tydzień"}. Pełny kolor: cel, 2 razy w tygodniu.`}</p></section>
  </section>`;
}
const fold = (id, t, sub, body) => `<details class="fold" data-fold="${id}" ${(S.folds || {})[id] ? "open" : ""}><summary><span><b>${t}</b><small>${sub}</small></span>${CHEV}</summary><div class="fold-b">${body}</div></details>`;
document.addEventListener("toggle", e => { const k = e.target && e.target.dataset && e.target.dataset.fold; if (k) (S.folds || (S.folds = {}))[k] = e.target.open; }, true);
function renderSettings(){
  const p = S.profile, off = EQUIP.filter(e => !p.equip[e.id]).length;
  return `<section class="screen">${backHead("Ustawienia")}
    <section class="sec"><h2 class="sec-h">Dni treningowe</h2><div class="days">${[1,2,3,4,5,6,0].map(d => `<button class="choice ${trainDays().includes(d) ? "on" : ""}" data-act="tday" data-d="${d}" aria-pressed="${trainDays().includes(d)}">${DAYS_SHORT[d]}</button>`).join("")}</div>
      <div class="card"><button class="row" data-act="go" data-v="week" style="min-height:60px"><span class="main"><span class="name">Plan tygodnia od ${ddmm(weekTarget())}</span></span>${CHEV}</button></div></section>
    <section class="sec"><h2 class="sec-h">Wygląd</h2><div class="choices" style="grid-template-columns:1fr 1fr 1fr">${[["auto", "Jak telefon"], ["light", "Jasny"], ["dark", "Ciemny"]].map(([v, n]) => `<button class="choice ${themeOf() === v ? "on" : ""}" data-act="theme" data-v="${v}" aria-pressed="${themeOf() === v}">${n}</button>`).join("")}</div></section>
    ${S.notice ? `<p class="note">${esc(S.notice)}</p>` : ""}
    <div class="folds">${fold("eq", "Sprzęt", off ? "Wyłączone: " + off : "Wszystko włączone", `<div class="card">${EQUIP.map(e => `<div class="opt"><label for="eq-${e.id}">${esc(e.label)}${e.note ? `<small>${esc(e.note)}</small>` : ""}</label><input type="checkbox" class="sw" id="eq-${e.id}" data-eq="${e.id}" ${p.equip[e.id] ? "checked" : ""}></div>`).join("")}</div>`)}
    ${fold("data", "Dane i trener", Sync.url ? "Arkusz połączony" : "Arkusz niepołączony", `<section class="sec"><h2 class="sec-h">Arkusz Google</h2>${Sync.url
      ? `<p class="note">Połączono. Każda sesja i zmiana planu trafia do arkusza.${Sync.last ? " Ostatnia synchronizacja: " + new Date(Sync.last).toLocaleTimeString("pl-PL", {hour:"2-digit", minute:"2-digit"}) + "." : ""}${Sync.q.size ? " Czeka na wysłanie: " + Sync.q.size + "." : ""}</p>${Sync.err ? `<p class="banner">${esc(Sync.err)}</p>` : ""}
         <button class="btn outline" data-act="sync-now">Synchronizuj teraz</button><button class="btn plain" data-act="sync-off">Odłącz arkusz</button>`
      : `<p class="note">Wklej adres aplikacji internetowej z Apps Script (kończy się na /exec). Dane będą zapisywać się w arkuszu na Twoim Dysku.</p>
         <input class="input" id="syncUrl" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec" aria-label="Adres synchronizacji">
         ${Sync.err ? `<p class="banner">${esc(Sync.err)}</p>` : ""}<button class="btn outline" data-act="sync-on" ${S.busy ? "disabled" : ""}>${S.busy ? "Łączę…" : "Połącz"}</button>`}</section>
    ${Sync.url ? `<section class="sec"><h2 class="sec-h">Podgląd ocen</h2><p class="note">Przelicza oceny wszystkich zapisanych treningów obecnymi zasadami. Nic nie zmienia w planie ani w arkuszu.</p>
      <button class="btn outline" data-act="preview-all" ${S.previewing ? "disabled" : ""}>${S.previewing ? "Liczę…" : "Przelicz oceny"}</button>
      ${Object.keys(S.previews || {}).sort().map(id => { const r = S.previews[id], old = S.reviews[id]; return `<div class="card" style="padding:14px 16px;margin-top:10px"><p class="kicker" style="margin:0">${esc(shortDate(String(id).slice(0, 10)))}${/cond/.test(id) ? " · cond" : ""}</p><p style="margin:4px 0;font-weight:600">${esc(r.title)}</p>${r.text ? `<p style="margin:4px 0">${esc(r.text)}</p>` : ""}${r.changes ? `<p class="note" style="margin:4px 0">Zmiany: ${esc(r.changes)}</p>` : ""}${old ? `<p class="note" style="margin:8px 0 0;opacity:.7">Było: ${esc(old.title || "")}</p>` : ""}</div>`; }).join("")}</section>` : ""}
    ${sysCalm() ? `<section class="sec"><h2 class="sec-h">Animacje</h2><div class="card"><label class="lab-row"><span>Animacje mimo „Ogranicz ruch”<small>iOS ma włączone ograniczenie ruchu, więc aplikacja nic nie animuje.</small></span><input type="checkbox" class="sw" data-motion="1" ${localStorage.getItem(KEY_MOTION) === "on" ? "checked" : ""} aria-label="Animacje mimo ograniczenia ruchu"></label></div></section>` : ""}<section class="sec"><h2 class="sec-h">Dane</h2><p class="note">${Sync.url ? "Dane są w telefonie i w arkuszu." : "Wszystko jest zapisane tylko w tej aplikacji na tym telefonie. Usunięcie ikony z ekranu głównego usuwa też dane."} ${backupAgeDays() === null ? "Nie masz jeszcze kopii zapasowej." : "Ostatnia kopia: " + (backupAgeDays() === 0 ? "dziś" : backupAgeDays() + " " + plural(backupAgeDays(), "dzień", "dni", "dni") + " temu") + "."}</p>
      <button class="btn outline" data-act="backup">Zapisz kopię zapasową</button>
      <label class="btn plain" for="importFile" style="cursor:pointer">Wczytaj kopię zapasową</label><input type="file" id="importFile" accept="application/json,.json" hidden>
      <label class="btn plain" for="histFile" style="cursor:pointer">${loadHist().length ? "Wczytaj ponownie historię z BTWB" : "Wczytaj historię z BTWB"}</label><input type="file" id="histFile" accept=".csv,text/csv,text/comma-separated-values" hidden>
      <p class="note">${loadHist().length ? loadHist().length + " " + plural(loadHist().length, "trening", "treningi", "treningów") + " z BTWB, tylko w tym telefonie." : "Plik CSV z eksportu BTWB. Zostaje tylko w tym telefonie."}</p>
      <button class="btn plain" data-act="reset">Przywróć plan startowy</button></section>`)}</div>
    <p class="note" style="text-align:center">Wersja ${APP_VERSION}</p></section>`;
}

/* ---------- Ideas from Strong: last time, exercise history, what's new after a workout ---------- */
const exKey = id => EX_ALIAS[id] || id;
// Exercises where "last time" means something: counted reps, loads, carries. Not plain distances or timed cardio.
const hasPrev = e => !(e.m || e.cal || e.minutes || e.interval || e.test || e.deathby);
const trainedSessions = () => Object.values(S.sessions).filter(x => x.v === 2 && x.status === "done" && x.kind !== "mobility");
// What he did with this exercise most recently before a date (performed, not planned).
function lastPerf(exId, before){
  const id = exKey(exId); if (!hasPrev(exOf(id))) return null;
  let best = null;
  for (const x of trainedSessions()){ if (x.date >= before) continue;
    const it = (x.items || []).find(i => exKey(i.ex) === id); if (it && (!best || x.date > best.date)) best = {date:x.date, it}; }
  return best;
}
// Score of one performed item for its category (same scale as the levels), or null.
const itemScore = it => { const i = {...it, ex:exKey(it.ex)}; for (const c of LEVEL_CATS){ if (c.bench) continue; const v = c.score(i); if (v != null) return {c, v}; } return null; };
function renderExHistory(){
  const id = exKey(S.exView), ex = exOf(id);
  const rows = trainedSessions().flatMap(x => (x.items || []).filter(i => exKey(i.ex) === id).map(it => ({date:x.date, it, sc:itemScore(it)}))).sort((a, b) => b.date.localeCompare(a.date));
  const pts = rows.filter(r => r.sc).map(r => ({date:r.date, level:toLv(r.sc.v)})).reverse();
  const best = rows.filter(r => r.sc).sort((a, b) => b.sc.v - a.sc.v)[0];
  return `<section class="screen"><div class="topbar"><button class="icon-btn" data-act="go" data-v="${S.exFrom || "home"}" aria-label="Wróć">${BACK}</button></div>
    <header class="head"><div><p class="kicker">Historia${best ? " · " + esc(best.sc.c.name) : ""}</p><h1 class="title">${esc(ex.name)}</h1></div></header>
    ${best ? `<section class="sec"><h2 class="sec-h">Najlepszy wynik</h2><div class="card"><div class="row"><span class="main"><span class="name">${esc(doseText(best.it.ex, best.it.load, best.it.reps))}</span><span class="sub">${ddmm(best.date)} · poziom ${toLv(best.sc.v)}</span></span></div></div></section>` : ""}
    ${pts.length > 1 ? `<section class="sec"><h2 class="sec-h">Poziom w tym ćwiczeniu</h2><div class="chart">${levelChart(pts, ex.name)}</div></section>` : ""}
    <section class="sec"><h2 class="sec-h">Wszystkie</h2><div class="card">${rows.map(r => `<div class="row"><span class="main"><span class="name">${esc(doseText(r.it.ex, r.it.load, r.it.reps))}</span><span class="sub">${dayLabel(parseYmd(r.date))}</span></span>${r.sc ? `<span class="s">${toLv(r.sc.v)}</span>` : ""}</div>`).join("") || `<div class="row"><span class="main"><span class="sub">Jeszcze nie robione w tej aplikacji.</span></span></div>`}</div></section>${histExHtml(id)}</section>`;
}
// Benchmark value of a session's score: bigger is better, or smaller for times.
function benchVal(x){
  const t = scoreType(x), sc = x.score || {}; if (!t) return null;
  if (t.k === "amrap" || t.k === "deathby") return sc.rounds != null ? {v:sc.rounds * 1000 + (sc.reps || 0), hi:true} : null;
  if (t.k === "steady") return sc.dist ? {v:sc.dist, hi:true} : null;
  if (t.k === "fortime" || t.k === "ftornot" || t.k === "nft") return sc.time ? {v:sc.time, hi:false} : null;
  if (t.k === "intervals" && scoreMode(x) === "total") return x.score && x.score.total ? {v:x.score.total, hi:false} : null;
  if (t.k === "intervals"){ const ts = [...Array(t.n)].map((_, i) => sc["t" + i]); return ts.every(Boolean) ? {v:ts.reduce((a, b) => a + b, 0), hi:false} : null; }
  return null;
}
// What is new after this workout, Strong's "Well done" screen: records, a better benchmark, levels and group going up, workout count.
function newsOf(s){
  const out = [], before = trainedSessions().filter(x => x.date < s.date);
  for (const it of s.items || []){ const me = itemScore(it); if (!me) continue;
    const prev = Math.max(-1, ...before.flatMap(x => (x.items || []).filter(i => exKey(i.ex) === exKey(it.ex)).map(i => (itemScore(i) || {v:-1}).v)));
    if (prev >= 0 && me.v > prev + 1e-9) out.push({k:"Rekord", t:exOf(it.ex).name + " " + doseText(it.ex, it.load, it.reps), big:doseText(it.ex, it.load, it.reps), lab:exOf(it.ex).name + " · PR", icon:"bar"}); }
  // Place among everything since 2015: the last time this lift was at least as heavy for at least as many reps.
  for (const it of s.items || []){ const kg = LOADS[it.load] && LOADS[it.load].bb; if (!kg || kg <= BAR || out.length > 3) continue;
    const old = histSessions().filter(x => x.date < s.date && x.posts.some(q => q.lines.some(l => l.ex === it.ex && l.kg >= kg && l.reps >= it.reps))).pop();
    const mine = before.some(x => (x.items || []).some(i => i.ex === it.ex && LOADS[i.load] && LOADS[i.load].bb >= kg && i.reps >= it.reps));
    if (old && !mine && (parseYmd(s.date) - parseYmd(old.date)) / 86400000 > 120){ const pr = out.findIndex(o => o.k === "Rekord" && o.lab.startsWith(exOf(it.ex).name)); if (pr >= 0) out.splice(pr, 1);   // not a record: he has lifted more before
      out.push({k:"Powrót", t:exOf(it.ex).name, big:doseText(it.ex, it.load, it.reps), lab:exOf(it.ex).name + " · najciężej od " + ddmm(old.date) + "." + old.date.slice(0, 4), icon:"up"}); } }
  const sig = sigOf(s), last = sig && before.filter(x => sigOf(x) === sig).sort((a, b) => b.date.localeCompare(a.date))[0];
  const a = benchVal(s), b = last && benchVal(last);
  if (a && b && (a.hi ? a.v > b.v : a.v < b.v)) out.push({k:"Benchmark", t:scoreText(s) + " (poprzednio " + scoreText(last) + ")", big:scoreText(s), lab:"Benchmark · było " + scoreText(last), icon:"up"});
  const H = levelHistory();
  for (const c of LEVEL_CATS){ const h = H[c.id], i = h.findIndex(r => r.date === s.date); if (i > 0 && h[i].level > h[i - 1].level && unlocked(c, h.slice(0, i + 1))) out.push({k:"Poziom", t:c.name + " " + h[i - 1].level + " → " + h[i].level, big:h[i - 1].level + " → " + h[i].level, lab:c.name, icon:"up", from:h[i - 1].level, to:h[i].level}); }
  const O = overallSeries(H), j = O.findIndex(p => p.date === s.date);
  if (j > 0 && O[j].level > O[j - 1].level){ out.push({k:"Ogólnie", t:O[j - 1].level + " → " + O[j].level, big:O[j - 1].level + " → " + O[j].level, lab:"Ogólnie", icon:"up", from:O[j - 1].level, to:O[j].level});
    const g0 = groupOf(O[j - 1].level), g1 = groupOf(O[j].level); if (g1 && g0 && g1.id !== g0.id) out.unshift({k:"Nowa grupa", t:g1.name, big:g1.name, lab:"Nowa grupa", group:g1}); }
  return out;
}
// Facts for the review to celebrate: workout count and what is new.
const cheerOf = s => ({treningNr:trainedSessions().filter(x => x.date <= s.date).length + (s.status === "done" ? 0 : 1), nowosci:newsOf(s).map(x => x.k + ": " + x.t)});

// J3: a new animal group. The bar fills its last step, the level rolls over, the old badge winds up and flips into the new one, confetti flies.
const levelUpOf = news => { const g = news.find(x => x.k === "Nowa grupa"), o = news.find(x => x.k === "Ogólnie"); return g && o ? {g0:groupOf(o.from), g1:g.group, from:o.from, to:o.to} : null; };
function levelUpHtml(news, modal){
  const L = levelUpOf(news); if (!L) return "";
  const span = Math.max(1, L.g1.min - L.g0.min), start = Math.min(1, Math.max(0, (L.from - L.g0.min) / span));
  const card = g => `<div class="lu-face">${badge(g, 200)}</div>`;
  return `${modal ? `<div class="ev-scrim" data-act="event-close"></div>` : ""}<div class="cheer lu${modal ? " ev" : ""}" role="dialog" aria-modal="true" aria-label="Nowa grupa: ${esc(L.g1.name)}" data-start="${start.toFixed(3)}">
    <div class="lu-glow" data-k="glow" style="--c:${L.g1.color}"></div>
    <div data-k="badge" class="lu-badge"><div class="lu-card" data-k="card">${card(L.g0)}<div class="lu-face lu-back">${badge(L.g1, 200)}</div></div></div>
    <b class="lu-name">${[...L.g1.name.toUpperCase()].map((ch, i) => `<span data-k="l${i}">${esc(ch)}</span>`).join("")}</b>
    <div class="lu-lvl"><small>Poziom</small><span class="lu-odo"><span data-k="odo"><b>${L.from}</b><b>${L.to}</b></span></span></div>
    <div class="lu-track"><div class="lu-bar"><span data-k="fill" style="background:${L.g1.color}"></span><span data-k="flash" class="lu-flash"></span></div><div class="lu-ends"><span>${esc(L.g0.name)} ${L.g0.min}</span><span>${esc(L.g1.name)} ${L.g1.min}</span></div></div>
    <canvas data-k="fx" class="lu-fx" aria-hidden="true"></canvas>
    <div class="ch-push" data-k="cta"><button class="btn" data-act="${modal ? "event-close" : "lab-close"}">${modal ? "Super" : "Dalej"}</button></div></div>`;
}
function playLevelUp(){
  const root = document.querySelector(".cheer.lu"); if (!root) return;
  if (calm()) return;
  const q = k => root.querySelector(`[data-k="${k}"]`), start = +root.dataset.start || 0;
  const S = (k, fn, o) => spring(typeof k === "string" ? q(k) : k, fn, o);
  if (root.classList.contains("ev")){ spring(root, p => ({transform:`translateY(${60 * (1 - p)}px) scale(${.94 + .06 * p})`, opacity:Math.min(1, p * 2)}), {k:220, c:22});
    const sc = document.querySelector(".ev-scrim"); if (sc) sc.animate([{opacity:0}, {opacity:1}], {duration:250}); }
  S("fill", p => ({transform:`scaleX(${start + (1 - start) * p})`}), {k:90, c:19, d:150});
  q("flash").animate([{opacity:0}, {opacity:.9}, {opacity:0}], {duration:420, delay:620, fill:"both"});
  S("odo", p => ({transform:`translateY(${-44 * p}px)`}), {k:260, c:14, d:680});
  q("badge").animate([{transform:"scale(1)"}, {transform:"scale(.9) rotate(-5deg)", offset:.6}, {transform:"scale(.9) rotate(-5deg)"}], {duration:260, delay:700, fill:"backwards", easing:"cubic-bezier(.3,0,.7,1)"});
  S("badge", p => ({transform:`scale(${.9 + .1 * p}) rotate(${-5 + 5 * p}deg) translateY(${-18 * Math.sin(Math.min(p, 1) * Math.PI)}px)`}), {k:200, c:11, d:960});
  S("card", p => ({transform:`rotateY(${180 * p}deg)`}), {k:150, c:13, d:960});
  q("glow").animate([{opacity:0, transform:"scale(.4)"}, {opacity:1, transform:"scale(1.05)", offset:.4}, {opacity:.75, transform:"scale(1)"}], {duration:1500, delay:1050, fill:"both", easing:"cubic-bezier(.22,1,.36,1)"});
  root.querySelectorAll('[data-k^="l"]').forEach((el, i) => S(el, p => ({transform:`translateY(${70 * (1 - p)}px) rotate(${12 * (1 - p)}deg)`, opacity:Math.min(1, p * 2)}), {k:230, c:15, d:1250 + i * 70}));
  S("cta", p => ({transform:`translateY(${90 * (1 - p)}px)`, opacity:Math.min(1, p)}), {k:160, c:22, d:1700});
  const [cx, cy] = centerIn(q("badge"), root);
  confetti(q("fx"), cx, cy, [getComputedStyle(q("glow")).getPropertyValue("--c").trim() || "#C8642F", "#FFFFFF", "#FF5A4E", "#F2C14E", "#FFF4EA"], 90, 1120);
}

// Light entrance of the summary right after finishing: stats pop, the review and the new things slide in one after another.
function playSummary(){
  const root = document.querySelector(".screen.fin"); if (!root || calm()) return;
  [...root.querySelectorAll(".fin-stats > div")].forEach((el, i) => spring(el, p => ({opacity:Math.min(1, p * 1.5), transform:`translateY(${16 * (1 - p)}px) scale(${.9 + .1 * p})`}), {k:260, c:15, d:80 + i * 80}));
  [...root.querySelectorAll(".verdict, .review, .fin-row, .fin-gist")].forEach((el, i) => spring(el, p => ({opacity:Math.min(1, p * 1.5), transform:`translateY(${24 * (1 - p)}px)`}), {k:200, c:20, d:220 + i * 70}));
  [...root.querySelectorAll(".fin-ic")].forEach((el, i) => spring(el, p => ({transform:`scale(${p}) rotate(${-15 * (1 - p)}deg)`}), {k:380, c:13, d:320 + i * 70}));
}
