"use strict";
/* ---------- groups: animals for level ranges, like the old BTWB badges ----------
   Thresholds in points: Bison is the median man who trains, Eagle the top 10%. */
// Bold shapes in the text colour, told apart by their outline; the details are cut out in the colour of the ground (--cut).
const ANIMAL = {
  hedgehog: `<path d="M2 50 L7 44 L1 38 L9 35 L5 26 L14 27 L14 17 L22 21 L26 11 L32 19 L40 13 L42 23 L50 23 L48 31 Q58 38 62 46 Q62 52 56 52 L4 52 Z" fill="currentColor"/><path d="M47 31 Q38 38 40 52" fill="none" style="stroke:var(--cut)" stroke-width="2"/><circle cx="50" cy="41" r="2.5" style="fill:var(--cut)"/><circle cx="60" cy="46.5" r="2.6" style="fill:var(--cut)"/>`,
  hare: `<ellipse cx="22" cy="18" rx="7" ry="17" transform="rotate(-10 22 18)" fill="currentColor"/><ellipse cx="42" cy="18" rx="7" ry="17" transform="rotate(10 42 18)" fill="currentColor"/><ellipse cx="22" cy="18" rx="2.4" ry="11" transform="rotate(-10 22 18)" style="fill:var(--cut)"/><ellipse cx="42" cy="18" rx="2.4" ry="11" transform="rotate(10 42 18)" style="fill:var(--cut)"/><ellipse cx="32" cy="45" rx="18" ry="17" fill="currentColor"/><circle cx="24.5" cy="42" r="2.6" style="fill:var(--cut)"/><circle cx="39.5" cy="42" r="2.6" style="fill:var(--cut)"/><path d="M28.5 49 h7 l-3.5 4 z" style="fill:var(--cut)"/>`,
  fox: `<polygon points="7,7 25,22 39,22 57,7 57,32 32,60 7,32" fill="currentColor"/><polygon points="13,16 21,23 13,29" style="fill:var(--cut)"/><polygon points="51,16 43,23 51,29" style="fill:var(--cut)"/><polygon points="19,34 28,36 26,40" style="fill:var(--cut)"/><polygon points="45,34 36,36 38,40" style="fill:var(--cut)"/><circle cx="32" cy="54" r="3.4" style="fill:var(--cut)"/>`,
  lynx: `<path d="M15 3 L18 12 L29 20 Q32 19 35 20 L46 12 L49 3 L52 26 L53 36 L61 43 L53 44 L56 51 L47 50 L45 57 L38 53 L32 59 L26 53 L19 57 L17 50 L8 51 L11 44 L3 43 L11 36 L12 26 Z" fill="currentColor"/><path d="M19 33 Q24 29 28 35 Q23 37 19 33Z M45 33 Q40 29 36 35 Q41 37 45 33Z" style="fill:var(--cut)"/><path d="M29 43 h6 l-3 3.4 z" style="fill:var(--cut)"/><path d="M32 46 v4 M27 25 v-3 M32 26 v-4 M37 25 v-3" style="stroke:var(--cut)" stroke-width="1.8" stroke-linecap="round"/>`,
  wolf: `<polygon points="14,3 26,18 38,18 50,3 52,22 62,35 53,36 56,44 45,43 40,61 24,61 19,43 8,44 11,36 2,35 12,22" fill="currentColor"/><polygon points="17,14 22,20 17,23" style="fill:var(--cut)"/><polygon points="47,14 42,20 47,23" style="fill:var(--cut)"/><polygon points="18,30 28,32 25,36" style="fill:var(--cut)"/><polygon points="46,30 36,32 39,36" style="fill:var(--cut)"/><polygon points="27,54 37,54 32,60" style="fill:var(--cut)"/><path d="M32 24 V40" style="stroke:var(--cut)" stroke-width="2"/>`,
  bison: `<path d="M13 28 Q-1 24 5 5 Q9 17 20 18 Z" fill="currentColor"/><path d="M51 28 Q65 24 59 5 Q55 17 44 18 Z" fill="currentColor"/><path d="M14 22 Q15 11 23 13 Q27 6 32 10 Q37 6 41 13 Q49 11 50 22 L52 32 L45 45 L40 50 L32 63 L24 50 L19 45 L12 32 Z" fill="currentColor"/><circle cx="22" cy="31" r="2.8" style="fill:var(--cut)"/><circle cx="42" cy="31" r="2.8" style="fill:var(--cut)"/><ellipse cx="27.5" cy="45" rx="2.4" ry="1.9" style="fill:var(--cut)"/><ellipse cx="36.5" cy="45" rx="2.4" ry="1.9" style="fill:var(--cut)"/>`,
  bear: `<circle cx="14" cy="17" r="10" fill="currentColor"/><circle cx="50" cy="17" r="10" fill="currentColor"/><circle cx="14" cy="17" r="4.4" style="fill:var(--cut)"/><circle cx="50" cy="17" r="4.4" style="fill:var(--cut)"/><ellipse cx="32" cy="35" rx="25" ry="23" fill="currentColor"/><circle cx="22" cy="30" r="2.8" style="fill:var(--cut)"/><circle cx="42" cy="30" r="2.8" style="fill:var(--cut)"/><path d="M32 47 v4 M26 53 q6 -3 12 0" fill="none" style="stroke:var(--cut)" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="32" cy="43" rx="5.4" ry="3.8" style="fill:var(--cut)"/>`,
  eagle: `<path d="M7 58 Q6 30 22 17 Q35 7 47 17 L56 21 Q63 27 59 40 Q56 33 47 33 Q41 34 41 41 L49 58 L41 53 L36 60 L30 53 L24 60 L18 53 Z" fill="currentColor"/><path d="M34 21 L46 23 L41 27 Q36 27 34 21 Z" style="fill:var(--cut)"/><path d="M48 19 Q46 26 48 33" fill="none" style="stroke:var(--cut)" stroke-width="2"/>`
};
const GROUPS = [
  {id:"hedgehog", name:"Hedgehog", min:0}, {id:"hare", name:"Hare", min:15}, {id:"fox", name:"Fox", min:30}, {id:"lynx", name:"Lynx", min:45},
  {id:"wolf", name:"Wolf", min:60}, {id:"bison", name:"Bison", min:75}, {id:"bear", name:"Bear", min:90}, {id:"eagle", name:"Eagle", min:100}
];
const TAB_VIEWS = ["home", "coverage", "progress"];
const tabsHtml = () => { const t = (v, l, ic) => `<button class="${S.view === v ? "on" : ""}" data-act="go" data-v="${v}" ${S.view === v ? 'aria-current="page"' : ""}>${ic}${l}</button>`;
  const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  return `<nav class="tabs" aria-label="Główne">${t("home", "Trening", ic('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'))}${t("coverage", "Historia", ic('<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>'))}${t("progress", "Progres", ic('<path d="M4 17l6-6 4 4 6-8M15 7h5v5"/>'))}</nav>`; };
const groupOf = lv => GROUPS.filter(g => (lv || 0) >= g.min).pop();
const nextGroup = g => GROUPS[GROUPS.indexOf(g) + 1] || null;
const badge = (g, size) => `<svg class="badge" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" style="width:${size}px;height:${size}px;flex:none">${ANIMAL[g.id]}</svg>`;
/* ---------- progress: points per exercise ----------
   100 points = stronger than 90% of the men of 40–49 in his weight class who log their training; the median man has about 75. Points grow in step with the weight, so every added kilo shows.
   Top-10% results (1RM, kg) for the 83–93 kg class: FitnessVolt Strength Standards API, self-reported gym population, June 2026; another weight class is asked for live (world.js).
   Barbell row: from the Pendlay row median, scaled like the other lifts. Row 2000 m: 6:48, the 90th percentile of the Concept2 ranking for men 40–49, compared in watts (speed cubed).
   Push-up: US Navy Guide 5A (public document), men 45–49: 21, 32, 52 and 63 reps are the 10th, 25th, 75th and 90th percentile. 22 points plus 1.24 a rep puts them where the lifts have them. The curve on the screen uses ordinary men (Cooper) instead; the points stay on the fitter group, like the lifts.
   Pull-up: the data is total load (body plus added weight). One strict rep is worth 40 points and each next one 3.6, which puts the percentiles at the same points as for the
   barbell lifts (10 reps = median, 18 = top 10%); counting reps from zero would punish the first pull-up.
   The US Marine Corps gives men of 46–50 its full score for 19, which agrees. */
const TOP = {"bb-back-squat":177, "bb-front-squat":130, "bb-dl":203, "power-clean":97, "hang-power-clean":97, "bb-strict-press":79, "bb-push-press":101, "bb-row":109, pullup:18, pushup:63, "row-2k":408, "row-500":85.4, "row-30":7892};
// Rowing tests: the speed cubed (watts) against the 90th percentile of the Concept2 ranking for men 40–49. A test lives in TESTS, its points here.
const ROWS = {"row-2k":{n:"Row 2000 m"}, "row-500":{n:"Row 500 m"}, "row-30":{n:"Row 30 min", m:true}};
const KGS0 = {bw:0, kb4:4, kb8:8, kb16:16, kb20:20, db15x2:30, db225x2:45};
const KGS = new Proxy(KGS0, {get:(t, k) => k in t ? t[k] : LOADS[k] && LOADS[k].bb ? LOADS[k].bb : undefined});
// Max of a set: the weight for a single, Epley up to 10 reps, nothing added for reps in reserve.
const oneRm = (kg, reps) => reps === 1 ? kg : kg * (1 + Math.min(10, reps) / 30);
const topKg = ex => World.top10(ex) || TOP[ex];
const ptsKg = (ex, kg, reps) => oneRm(kg, reps) / topKg(ex) * 100;
const ptsRow = (v, ex = "row-2k") => Math.pow(ROWS[ex].m ? v / TOP[ex] : TOP[ex] / v, 3) * 100;
function ptsOf(it){ if (!TOP[it.ex]) return null; if (it.ex === "pullup") return it.reps ? 36.4 + it.reps * 3.6 : 0; if (it.ex === "pushup") return it.reps ? 22 + it.reps * 1.24 : 0; const kg = KGS[it.load]; return kg ? ptsKg(it.ex, kg, it.reps) : null; }
/* Overall = the mean of five areas, each its best exercise. Two squats do not count twice and one new, weak lift never pulls the total down.
   Engine is the mean of its tests instead: a sprint, 2000 m and 30 minutes are different abilities, all done flat out. A test not done yet does not count.
   more = patterns of the alternatives: they are shown in the area without points, because nobody has measured norms for them (FitnessVolt's own tables for dumbbells, RDL and floor press are models). */
const AREAS = [{id:"squat", name:"Squat", ex:["bb-back-squat", "bb-front-squat"], more:["squat", "lunge"]}, {id:"hinge", name:"Hinge", ex:["bb-dl", "power-clean", "hang-power-clean"], more:["hinge"]}, {id:"press", name:"Press", ex:["bb-strict-press", "bb-push-press", "pushup"], more:["vpush", "hpush"]},
  {id:"pull", name:"Pull", ex:["pullup", "bb-row"], more:["hpull"]}, {id:"engine", name:"Engine", ex:["row-500", "row-2k", "row-30"], mean:true, more:[]}];
const ddmm = d => { const x = parseYmd(d); return x.getDate() + "." + (x.getMonth() + 1); };
const exLabel = id => { const ex = exOf(id); return ex.name + (ex.tag ? " (" + ex.tag + ")" : ""); };
const fmtTime = t => Math.floor(t / 60) + ":" + String(Math.round(t % 60)).padStart(2, "0");
// A result without the exercise's name: "35 kg × 7", "16 kg, 2 × 5", "10 reps", "2 × 22,5 kg, 40 m".
function perfText(it){
  const ex = exOf(it.ex), kg = it.load && it.load !== "bw" && LOADS[it.load] ? LOADS[it.load].label : "", u = ex.timed ? " s" : ex.cm ? " cm" : ex.dist ? " m" : "", n = ex.side ? "2 × " + it.reps : String(it.reps);
  return kg ? kg + (ex.side || u ? ", " : " × ") + n + u : n + (u || (ex.side ? "" : it.reps === 1 ? " rep" : " reps"));
}
const resText = it => exLabel(it.ex) + " " + perfText(it).replace(/^(\d+) reps?$/, "× $1");
const FRESH_DAYS = 84;   // results count for 12 weeks; tests come back every 4–6
const daysApart = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
// Every result with points in this app, oldest first. A test with 0 reps is a result, an empty item is not.
function pointResults(){
  const out = [];
  for (const x of trainedSessions().concat(offTests()).sort((a, b) => a.date.localeCompare(b.date))){
    if (x.bench && x.bench.row2000) out.push({date:x.date, ex:"row-2k", v:ptsRow(x.bench.row2000), sec:x.bench.row2000, text:"Row 2000 m " + fmtTime(x.bench.row2000), res:fmtTime(x.bench.row2000)});
    for (const ex of ["row-500", "row-30"]){ const t = TESTS.find(q => q.n === ROWS[ex].n), v = t.hit(x) ? Math.abs(t.num(x)) : 0; if (v){ const res = ROWS[ex].m ? v + " m" : fmtTime(v); out.push({date:x.date, ex, v:ptsRow(v, ex), raw:v, text:t.n + " " + res, res}); } }
    const tests = maxItems(x);
    for (const it0 of x.items || []){ if (!it0.reps && !tests.includes(it0)) continue; const it = {...it0, ex:exKey(it0.ex)}, v = ptsOf(it); if (v != null) out.push({date:x.date, ex:it.ex, v, it, text:resText(it), res:perfText(it)}); }
  }
  return out;
}
// The best of the last 12 weeks before a day; with none in that time, the last known one.
const bestAt = (rows, d) => { const past = rows.filter(r => r.date <= d), fresh = past.filter(r => daysApart(r.date, d) <= FRESH_DAYS); return (fresh.length ? fresh : past.slice(-1)).sort((a, b) => b.v - a.v || b.date.localeCompare(a.date))[0] || null; };
const toLv = v => Math.round(v);
// The result of a whole area on a day: its best exercise, or the mean of the tests done in the last 12 weeks.
function areaAt(c, rows, d){
  const b = bestAt(rows, d); if (!b || !c.mean) return b;
  const xs = c.ex.map(ex => bestAt(rows.filter(r => r.ex === ex && daysApart(r.date, d) <= FRESH_DAYS), d)).filter(Boolean); if (xs.length < 2) return b;
  return {...xs.reduce((a, x) => x.date > a.date ? x : a), v:xs.reduce((a, x) => a + toLv(x.v), 0) / xs.length, text:xs.map(x => x.text).join(", ")};
}
// Points of every area over time, one entry per training day that changed them.
function levelHistory(){
  const all = pointResults();
  return Object.fromEntries(AREAS.map(c => { const rows = all.filter(r => c.ex.includes(r.ex)), out = [];
    for (const d of [...new Set(rows.map(r => r.date))]){ const b = areaAt(c, rows, d), prev = out[out.length - 1], level = toLv(b.v); if (!prev || level !== prev.level || b.text !== prev.text) out.push({...b, on:b.date, date:d, level}); }
    return [c.id, out]; }));
}
function overallSeries(H){
  const dates = [...new Set(Object.values(H).flat().map(r => r.date))].sort();
  return dates.map(d => { const lv = AREAS.map(c => H[c.id].filter(r => r.date <= d).pop()).filter(Boolean).map(r => r.level); return lv.length ? {date:d, level:Math.round(lv.reduce((a, b) => a + b, 0) / lv.length), n:lv.length} : null; }).filter(Boolean);
}
const srcLink = () => `<p class="note src"><a href="${World.link}" target="_blank" rel="noopener">Strength standards by FitnessVolt</a></p>`;
// Only days the coach has planned: the fallback skeleton of an unplanned week promises nothing.
const comingDays = () => [...Array(14)].map((_, i) => addDays(today(), i)).filter(d => ((S.profile.plan || {}).days || {})[d] && !isDone(S.sessions[d]) && !isDone(S.sessions[d + "-cond"]) && blockDay(d));
const whenText = d => d === today() ? "dziś" : d === addDays(today(), 1) ? "jutro" : ["w niedzielę", "w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę"][parseYmd(d).getDay()] + (daysApart(today(), d) > 6 ? " " + ddmm(d) : "");
const warmWorld = () => { if (!World.warmed && lastWeight()){ World.warmed = true; Object.keys(World.lifts).forEach(ex => { const q = peakOf(ex); if (q.now) World.get(ex, q.now, q.top); }); } };
// Bars are cut at the level thresholds (15, 30, 45…), without animals: he chose the cuts, keep them.
const GATES = GROUPS.filter(g => g.min > 0 && g.min < 100).map(g => `<u style="left:${g.min}%"></u>`).join("");
const ptName = ex => ROWS[ex] ? ROWS[ex].n : exLabel(ex);
// One exercise with its points; old = a result from before the last 12 weeks, which does not count any more.
const ptRow = (ex, b, old) => { const lv = toLv(b.v), res = esc(b.res) + (old ? ", " + ddmm(b.date) : "");
  return `<button class="pr ${old ? "old" : ""}" data-act="ex-hist" data-ex="${ROWS[ex] ? "t:" + ROWS[ex].n : ex}" aria-label="${esc(ptName(ex))}, ${lv} ${plural(lv, "punkt", "punkty", "punktów")}, ${res}"><span class="pr-t"><b>${esc(ptName(ex))}</b><small>${res}</small></span><b class="pr-n">${lv}</b><span class="a-bar"><i style="width:${Math.min(lv, 100)}%"></i>${GATES}</span></button>`; };
// What stands behind one area: its exercises, the one that counts first, then those without a result.
function areaHtml(c){
  const rows = pointResults().filter(x => c.ex.includes(x.ex)), at = rows.length ? rows[rows.length - 1].date : today();
  const xs = c.ex.map(ex => { const b = bestAt(rows.filter(x => x.ex === ex), at); return {ex, b, old:!!b && daysApart(b.date, at) > FRESH_DAYS}; }).sort((a, b) => !a.b - !b.b || a.old - b.old || (b.b ? b.b.v - a.b.v : 0));
  return `<section class="pk-g lad-ex" aria-live="polite">${xs.map(x => x.b ? ptRow(x.ex, x.b, x.old) : `<div class="lad-no"><span>${esc(ptName(x.ex))}</span><span>bez wyniku</span></div>`).join("")}<p class="note">${c.mean ? "Średnia z testów, które masz." : "Liczy się najlepszy wynik, nie średnia."}</p></section>${othersHtml(c)}`;
}
// The alternatives he has done, each with its last result.
function othersHtml(c){
  const by = {}; for (const x of trainedSessions().sort((a, b) => a.date.localeCompare(b.date))) for (const it of x.items || []){ const id = exKey(it.ex), e = exOf(id); if (it.reps && c.more.includes(e.pattern) && !c.ex.includes(id) && hasPrev(e) && exAvailable(e)) by[id] = {d:x.date, t:perfText({...it, ex:id})}; }
  const xs = Object.entries(by).sort((a, b) => b[1].d.localeCompare(a[1].d)); if (!xs.length) return "";
  return `<section class="lad-alt"><h3>Zamienniki</h3>${xs.map(([id, r]) => `<button class="lad-no" data-act="ex-hist" data-ex="${id}"><span>${esc(exLabel(id))}</span><span>${esc(r.t)}</span></button>`).join("")}<p class="note">Bez punktów, bo nie ma dla nich wiarygodnych norm.</p></section>`;
}
// Tests without norms: only he against himself. The last result with the one before it, or the day the first one is planned for.
function ownTests(days){
  const xs = ["Double Unders", "Dead Hang", "Knee-to-wall", "Row 10 × 250 m"].map(n => TESTS.find(t => t.n === n)).map(t => {
    const a = testResults(t).filter(r => r.val != null), z = a[a.length - 1], p = a[a.length - 2], d = days.find(d => t.hit({block:blockDay(d), score:{}, items:blockItems(d)})); if (!z && !d) return "";
    return `<button class="pr" data-act="ex-hist" data-ex="t:${esc(t.n)}"><span class="pr-t"><b>${esc(t.n)}</b><small>${d ? "test " + whenText(d) : ddmm(z.date)}</small></span><b class="pr-n off">${z ? (p ? `<i>${esc(t.num ? p.show.replace("śr. ", "") : String(p.val))}</i> → ` : "") + esc(z.show) : ""}</b></button>`; }).join("");
  return xs ? `<section class="pk-g off"><h2 class="sec-h">Testy bez punktów</h2>${xs}</section>` : "";
}
// The whole screen: every measured exercise, one tap from its details. The animal stands for the overall level only; exercises have points on one 0 to 100 scale.
function renderProgress(){
  const all = pointResults(), O = overallSeries(levelHistory()), ov = O.length ? O[O.length - 1].level : null, g = ov == null ? null : groupOf(ov);
  const lifts = [...new Set(all.map(r => r.ex))].map(ex => ({ex, b:bestAt(all.filter(r => r.ex === ex), today())})).filter(x => x.b.v > 0).sort((a, b) => b.b.v - a.b.v);
  const row = ({ex, b}) => ptRow(ex, b);
  // No points: nothing honest to compare with, or no first result yet.
  const days = comingDays(), next = ex => days.find(d => blockItems(d).some(it => exKey(it.ex) === ex)), last = ex => trainedSessions().sort((a, b) => a.date.localeCompare(b.date)).flatMap(x => { const t = maxItems(x); return (x.items || []).filter(i => exKey(i.ex) === ex && (i.reps || t.includes(i))); }).sort((a, b) => b.reps - a.reps)[0];
  const rest = ["pullup", "pushup"].filter(ex => !lifts.some(x => x.ex === ex)).map(ex => { const l = last(ex), n = next(ex); return l || n ? `<button class="pr" data-act="ex-hist" data-ex="${ex}"><span class="pr-t"><b>${exLabel(ex)}</b><small>${n && !l ? whenText(n) : ""}</small></span><b class="pr-n off">${l ? perfText({...l, ex}) : ""}</b></button>` : ""; }).join("");
  return `<section class="screen tabbed"><header class="head home-head">${g ? `<button class="title-btn" data-act="scale" aria-label="${g.name}, ${ov} ${plural(ov, "punkt", "punkty", "punktów")}. Pokaż, z czego się składa">${badge(g, 56)}<h1 class="title">${g.name}</h1><b class="pr-ov">${ov}</b></button>` : `<h1 class="title">Progres</h1>`}<button class="icon-btn" data-act="go" data-v="settings" aria-label="Ustawienia">${GEAR}</button></header>
    ${lifts.length ? `<div class="packs"><section class="pk-g">${lifts.map(row).join("")}</section>${rest ? `<section class="pk-g off">${rest}</section>` : ""}${ownTests(days)}</div><div><button class="note-row" data-act="go" data-v="records"><span>Rekordy</span>${CHEV}</button><button class="note-row" data-act="mo-open"><span>Waga i talia</span>${CHEV}</button></div>` : `<p class="note">Punkty pojawią się po pierwszym treningu ze sztangą albo teście Row 2000 m.</p>`}${lifts.length ? srcLink() : ""}</section>`;
}
// The total in one picture: animals are heights, the five areas are bars growing up to them. A tap on a bar shows its exercises; the weakest one is open first.
function scaleSheetHtml(){
  const H = levelHistory(), O = overallSeries(H), ov = O.length ? O[O.length - 1].level : 0, cur = groupOf(ov), top = 112, Y = v => 314 - Math.min(top, v) / top * 308, f = n => n.toFixed(1);
  const end = g => (nextGroup(g) || {min:top}).min, w = 40, X = i => 64 + i * 57;
  const zoo = GROUPS.map(g => { const on = g === cur, y = (Y(g.min) + Y(end(g))) / 2; return `${on ? `<rect x="0" y="${f(Y(end(g)))}" width="342" height="${f(Y(g.min) - Y(end(g)))}" style="fill:var(--ink)" opacity=".07"/>` : ""}<line x1="0" y1="${f(Y(g.min))}" x2="342" y2="${f(Y(g.min))}" style="stroke:var(--line)"/><g transform="translate(10 ${f(y - 13)}) scale(.41)" opacity="${ov < g.min ? .35 : 1}">${ANIMAL[g.id]}</g>`; }).join("");
  const lastOf = c => H[c.id][H[c.id].length - 1], sel = AREAS.find(c => c.id === S.sheet.area) || AREAS.filter(lastOf).sort((a, b) => lastOf(a).level - lastOf(b).level)[0] || AREAS[0];
  const bars = AREAS.map((c, i) => { const r = lastOf(c), v = r ? r.level : 0, y = Y(v), x = X(i);
    return `<g class="lad-a ${c === sel ? "on" : ""}" data-act="lad" data-a="${c.id}" role="button" tabindex="0" aria-pressed="${c === sel}" aria-label="${c.name} ${r ? v : "brak"}, pokaż ćwiczenia"><rect x="${x - 8}" y="0" width="57" height="342" fill="transparent"/>${r ? `<rect class="lad-b" x="${x}" y="${f(y)}" width="${w}" height="${f(314 - y)}" style="fill:var(--acc)"/>` : ""}<text x="${x + w / 2}" y="${f((r ? y : 314) - 8)}" text-anchor="middle" class="lad-n">${r ? v : "–"}</text><text x="${x + w / 2}" y="334" text-anchor="middle" class="lad-l">${c.name}</text></g>`; }).join("");
  const mark = (v, t) => `<line x1="52" y1="${f(Y(v))}" x2="342" y2="${f(Y(v))}" style="stroke:var(--muted)" stroke-dasharray="4 4"/><text x="342" y="${f(Y(v) - 6)}" text-anchor="end">${t}</text>`;
  return `<div class="sheet scale-sheet" role="dialog" aria-modal="true" aria-label="${cur.name}, ${ov}">${SHEET_X}
    <header class="as-head"><h2>${cur.name} ${ov}</h2></header>
    <svg class="lad" viewBox="0 0 342 342" role="group" aria-label="Lepszy niż 50% trenujących: 75, lepszy niż 90%: 100">${zoo}${mark(75, "50% trenujących")}${mark(100, "90% trenujących")}${bars}</svg>${areaHtml(sel)}${sel.mean ? c2(2000) : srcLink()}</div>`;
}
// Which modalities a workout had: Weightlifting, Gymnastics, Monostructural.
const MODS = [["W", "Weightlifting"], ["G", "Gymnastics"], ["M", "Monostructural"]];
function sessMods(x){
  if (x.hist) return MODS.map(m => m[0]).filter(k => x.mix[k]);
  const has = {}; for (const it of x.items || []){ const ex = exOf(it.ex); if (ex.pattern === "shoulder") continue; has[String(ex.pattern).startsWith("cond") ? "M" : it.load && it.load !== "bw" ? "W" : "G"] = 1; }
  return MODS.map(m => m[0]).filter(k => has[k]);
}
/* Historia: every month since the first one, oldest on top and today at the bottom, so the days and the months run the same way, a filled field = trained, a dim number = not. The year opens the columns. */
const covAll = () => trainedSessions().concat(histSessions());
// BTWB logs each part of a day as its own entry; here a day of training counts once, like in this app.
const covCount = xs => new Set(xs.map(x => x.date)).size;
const MON3 = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const MON_N = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
function renderCoverage(){
  return S.hLv === "all" ? renderYears() : S.hLv === "year" ? renderYear() : renderCalendar();
}
const covFirst = () => covAll().reduce((a, x) => x.date < a ? x.date : a, today()).slice(0, 7);
const monBack = (mo, n) => { const [y, m] = mo.split("-").map(Number), d = new Date(y, m - 1 - n, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
function calMonths(){
  const by = {}, t = today(), first = covFirst(); covAll().forEach(x => { if (!by[x.date]) by[x.date] = x; });
  const all = []; for (let mo = t.slice(0, 7); mo >= first; mo = monBack(mo, 1)) all.unshift(mo);
  return all.map(mo => {
    const [y, m] = mo.split("-").map(Number), len = new Date(y, m, 0).getDate(), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, ds = [...Array(len)].map((_, i) => mo + "-" + String(i + 1).padStart(2, "0")), c = ds.filter(d => by[d]).length;
    const day = (d, i) => by[d] ? `<button class="hd on ${d === t ? "now" : ""}" data-act="done-det" data-id="${esc(by[d].id)}" aria-label="${dayLabel(parseYmd(d))}, pokaż trening"><b>${i + 1}</b></button>` : `<span class="hd ${d === t ? "now" : ""}">${i + 1}</span>`;
    return `<section class="hm ${c ? "" : "none"}" data-mon="${mo}"><h2>${MON_N[m - 1]}<i>${c}</i></h2>${c || mo === t.slice(0, 7) ? `<div class="hg">${"<span></span>".repeat(lead)}${ds.map(day).join("")}</div>` : ""}</section>`; }).join("");
}
function renderCalendar(){
  const y = (S.hMon || today()).slice(0, 4);
  return `<section class="screen tabbed"><header class="hc-top"><h1 class="title cov-t"><button class="h-open" data-act="h-lv" data-l="year" data-y="${y}" aria-label="${y}, pokaż cały rok"><span>${y}</span>${CHEV}</button></h1><div class="hg hl">${["P", "W", "Ś", "C", "P", "S", "N"].map(l => `<span>${l}</span>`).join("")}</div></header><div class="hcal">${calMonths()}</div></section>`;
}
function openMonthCal(mo){ S.hLv = null; S.hMon = mo; render(); calScroll(); }
// The chosen month, or the current one, stands at the bottom of the screen, with the earlier ones above it.
function calScroll(){
  const cal = $(".hcal"); if (!cal) return; const e = cal.querySelector(`[data-mon="${S.hMon}"]`) || cal.lastElementChild;
  window.scrollTo(0, document.documentElement.scrollHeight - innerHeight - (cal.getBoundingClientRect().bottom - e.getBoundingClientRect().bottom)); calYear();
}
// The year at the top follows the month in the middle of the screen.
function calYear(){
  const b = S.view === "coverage" && $(".hc-top .h-open"), cal = b && $(".hcal"); if (!cal) return;
  const on = [...cal.children].find(e => e.getBoundingClientRect().bottom > innerHeight * .65) || cal.lastElementChild, y = on.dataset.mon.slice(0, 4); S.hMon = on.dataset.mon;
  if (b.dataset.y !== y){ b.dataset.y = y; b.setAttribute("aria-label", y + ", pokaż cały rok"); b.firstElementChild.textContent = y; }
}
document.addEventListener("scroll", calYear, {passive:true});
// Days trained per year and month, with the share of each modality: a day counts once, split evenly between the modalities it had.
function hStats(){
  const by = {}; covAll().forEach(x => { const m = by[x.date] || (by[x.date] = new Set()); sessMods(x).forEach(k => m.add(k)); });
  const o = {}, add = (k, m) => { const q = o[k] || (o[k] = {n:0, W:0, G:0, M:0}); q.n++; m.forEach(z => q[z] += 1 / m.size); };
  for (const [d, m] of Object.entries(by)){ add("razem", m); add(d.slice(0, 4), m); add(d.slice(0, 7), m); }
  return {o, by};
}
// One bar that is 100%; the rounded numbers always add up to 100 too.
function mixHtml(q){
  const sum = q ? q.W + q.G + q.M : 0; if (!sum) return "";
  const v = MODS.map(m => q[m[0]] / sum * 100), r = v.map(Math.floor); [0, 1, 2].sort((a, b) => v[b] - r[b] - v[a] + r[a]).slice(0, 100 - r.reduce((a, b) => a + b, 0)).forEach(k => r[k]++);
  return `<div class="mix" role="img" aria-label="${MODS.map((m, k) => m[1] + " " + r[k] + "%").join(", ")}"><div class="mix-b">${r.map((n, k) => n ? `<i class="m${k}" style="flex:${n}"></i>` : "").join("")}</div><div class="mix-l">${MODS.map((m, k) => `<span><b><i class="m${k}"></i>${r[k]}%</b>${m[1]}</span>`).join("")}</div></div>`;
}
const hCount = n => `<h2 class="sec-h">${n} ${plural(n, "trening", "treningi", "treningów")}</h2>`;
const hArrows = (act, a, b) => `<span class="wk-arrows"><button ${act(a)} aria-label="Wcześniej" ${a ? "" : "disabled"}>${BACK}</button><button ${act(b)} aria-label="Później" ${b ? "" : "disabled"}><span style="display:inline-flex;transform:scaleX(-1)">${BACK}</span></button></span>`;
// The year in the language of the calendar: twelve small months, a filled field = trained.
function renderYear(){
  const {o, by} = hStats(), t = today(), ys = [...new Set(Object.keys(o).filter(k => k.length === 4).concat(t.slice(0, 4)))].sort(), y = S.hYr || t.slice(0, 4);
  const mini = (l, i) => { const mo = y + "-" + String(i + 1).padStart(2, "0"), n = (o[mo] || {n:0}).n, off = mo > t.slice(0, 7), lead = (new Date(+y, i, 1).getDay() + 6) % 7;
    return `<button class="ym ${n ? "" : "zero"}" data-act="h-go" data-m="${mo}" ${n ? "" : "disabled"} aria-label="${MON_N[i]} ${y}, ${n} ${plural(n, "trening", "treningi", "treningów")}"><span class="ym-h">${l}<b>${off ? "" : n}</b></span><span class="ym-g">${"<i class='no'></i>".repeat(lead)}${[...Array(new Date(+y, i + 1, 0).getDate())].map((_, k) => { const d = mo + "-" + String(k + 1).padStart(2, "0"); return `<i class="${by[d] ? "on" : ""} ${d === t ? "now" : ""}"></i>`; }).join("")}</span></button>`; };
  return `<section class="screen tabbed"><header class="head home-head cov-nav"><h1 class="title cov-t"><button class="h-open" data-act="h-lv" data-l="all" aria-label="${y}, pokaż wszystkie lata">${y}${CHEV}</button></h1>${hArrows(k => `data-act="h-lv" data-l="year" data-y="${k || ""}"`, ys.filter(k => k < y).pop(), ys.find(k => k > y))}</header>
    <section class="sec">${hCount((o[y] || {n:0}).n)}${mixHtml(o[y])}<div class="yg">${MON3.map(mini).join("")}</div></section></section>`;
}
function renderYears(){
  const {o} = hStats(), yT = +today().slice(0, 4), has = Object.keys(o).filter(k => k.length === 4).sort(), y0 = +(has[0] || yT), mx = Math.max(1, ...has.map(k => o[k].n));
  const row = y => { const n = (o[y] || {n:0}).n; return `<button class="yr ${y === yT ? "now" : ""}" data-act="h-lv" data-l="year" data-y="${y}" aria-label="${y}, ${n} ${plural(n, "trening", "treningi", "treningów")}"><span>${y}</span><u><i style="width:${(n / mx * 100).toFixed(1)}%"></i></u><b>${n}</b></button>`; };
  return `<section class="screen tabbed"><header class="head home-head cov-nav"><h1 class="title cov-t">${y0 < yT ? y0 + " – " + yT : yT}</h1><button class="icon-btn" data-act="h-go" data-m="${S.hMon || today().slice(0, 7)}" aria-label="Zamknij"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <section class="sec">${hCount((o.razem || {n:0}).n)}${mixHtml(o.razem)}<div class="yrs">${[...Array(yT - y0 + 1)].map((_, i) => row(y0 + i)).join("")}</div></section></section>`;
}
/* Records of all time, BTWB and this app together: the better one stays, a new one takes its place by itself. */
function allRecords(){
  const best = {}, put = (n, o) => { const b = best[n]; if (!b || o.kg > b.kg || (o.kg === b.kg && o.reps > b.reps)) best[n] = o; };
  histRecords().forEach(x => put(x.n, x));
  trainedSessions().forEach(x => (x.items || []).forEach(it => { const kg = LOADS[it.load] && LOADS[it.load].bb; if (kg > BAR && it.reps) put(exOf(exKey(it.ex)).name, {kg, reps:it.reps, date:x.date, id:x.id}); }));
  const order = H_LIFTS.map(l => l[0]), pos = n => (order.indexOf(n) + 1) || 99, lifts = Object.entries(best).sort((a, b) => pos(a[0]) - pos(b[0])).map(([n, o]) => ({n, t:plKg(o.kg) + " kg × " + o.reps, d:o.date, id:o.id}));
  const row = topOf(seriesRow()), idOn = d => (covAll().find(x => x.date === d) || {}).id;
  const tests = METRICS.filter(m => ["row30", "row250", "pullup", "pushup", "hang", "du", "knee"].includes(m.id)).map(m => { const z = m.get().slice().sort((a, b) => m.dir * (b.v - a.v) || b.d.localeCompare(a.d))[0]; return z ? {n:m.n, t:mText(m, z), d:z.d, id:z.id} : null; });
  return lifts.concat(row ? [{n:"Row 2000 m", t:row.t, d:row.d, id:idOn(row.d)}] : [], tests).filter(Boolean);
}
function renderRecords(){
  return `<section class="screen">${backHead("Rekordy", "progress")}<div>${allRecords().map(x => `<button class="rec" ${x.id ? `data-act="done-det" data-id="${esc(x.id)}"` : "disabled"}><span><b>${esc(x.n)}</b><small>${histDate(x.d)}</small></span><i>${esc(x.t)}</i></button>`).join("")}</div></section>`;
}
const fold = (id, t, sub, body) => `<details class="fold" data-fold="${id}" ${(S.folds || {})[id] ? "open" : ""}><summary><span><b>${t}</b><small>${sub}</small></span>${CHEV}</summary><div class="fold-b">${body}</div></details>`;
document.addEventListener("toggle", e => { const k = e.target && e.target.dataset && e.target.dataset.fold; if (k) (S.folds || (S.folds = {}))[k] = e.target.open; }, true);
// Body weight comes with the monthly entry (health.js), the newest last.
const lastWeight = () => (S.profile.weight || []).slice(-1)[0] || null;
function renderSettings(){
  const p = S.profile, off = EQUIP.filter(e => !p.equip[e.id]).length;
  return `<section class="screen">${backHead("Ustawienia", "progress")}
    <section class="sec"><h2 class="sec-h">Dni treningowe</h2><div class="days">${[1,2,3,4,5,6,0].map(d => `<button class="choice ${trainDays().includes(d) ? "on" : ""}" data-act="tday" data-d="${d}" aria-pressed="${trainDays().includes(d)}">${DAYS_SHORT[d]}</button>`).join("")}</div>
      <div class="card"><button class="row" data-act="go" data-v="week" style="min-height:60px"><span class="main"><span class="name">Plan tygodnia od ${ddmm(weekTarget())}</span></span>${CHEV}</button></div></section>
    <section class="sec"><h2 class="sec-h">Wygląd</h2><div class="choices" style="grid-template-columns:1fr 1fr 1fr">${[["auto", "Jak telefon"], ["light", "Jasny"], ["dark", "Ciemny"]].map(([v, n]) => `<button class="choice ${themeOf() === v ? "on" : ""}" data-act="theme" data-v="${v}" aria-pressed="${themeOf() === v}">${n}</button>`).join("")}</div></section>
    ${S.notice ? `<p class="note">${esc(S.notice)}</p>` : ""}
    <div class="folds">${fold("eq", "Sprzęt", off ? "Wyłączone: " + off : "Wszystko włączone", `<div class="card">${EQUIP.map(e => `<div class="opt"><label for="eq-${e.id}">${esc(e.label)}${e.note ? `<small>${esc(e.note)}</small>` : ""}</label><input type="checkbox" class="sw" id="eq-${e.id}" data-eq="${e.id}" ${p.equip[e.id] ? "checked" : ""}></div>`).join("")}</div>`)}
    ${fold("data", "Dane i trener", Sync.url ? "Arkusz połączony" : "Arkusz niepołączony", `<section class="sec"><h2 class="sec-h">Arkusz Google</h2>${Sync.url
      ? `<p class="note">${Sync.last ? "Zapisano " + new Date(Sync.last).toLocaleTimeString("pl-PL", {hour:"2-digit", minute:"2-digit"}) + "." : "Połączono."}${Sync.q.size ? " Czeka na wysłanie: " + Sync.q.size + "." : ""}</p>${Sync.err ? `<p class="banner">${esc(Sync.err)}</p>` : ""}
         <button class="btn outline" data-act="sync-now">Synchronizuj teraz</button><button class="btn plain" data-act="sync-off">Odłącz arkusz</button>`
      : `<p class="note">Adres aplikacji internetowej z Apps Script, kończy się na /exec.</p>
         <input class="input" id="syncUrl" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec" aria-label="Adres synchronizacji">
         ${Sync.err ? `<p class="banner">${esc(Sync.err)}</p>` : ""}<button class="btn outline" data-act="sync-on" ${S.busy ? "disabled" : ""}>${S.busy ? "Łączę…" : "Połącz"}</button>`}</section>
    ${sysCalm() ? `<section class="sec"><h2 class="sec-h">Animacje</h2><div class="card"><label class="lab-row"><span>Animacje mimo „Ogranicz ruch”<small>iOS ma włączone ograniczenie ruchu, więc aplikacja nic nie animuje.</small></span><input type="checkbox" class="sw" data-motion="1" ${localStorage.getItem(KEY_MOTION) === "on" ? "checked" : ""} aria-label="Animacje mimo ograniczenia ruchu"></label></div></section>` : ""}<section class="sec"><h2 class="sec-h">Kopia zapasowa</h2><p class="note">${Sync.url ? "" : "Dane są tylko w tym telefonie. Usunięcie ikony usuwa też dane. "}${backupAgeDays() === null ? "Nie ma jeszcze kopii." : "Ostatnia kopia: " + (backupAgeDays() === 0 ? "dziś" : backupAgeDays() + " " + plural(backupAgeDays(), "dzień", "dni", "dni") + " temu") + "."}</p>
      <button class="btn outline" data-act="backup">Zapisz kopię</button>
      <label class="btn plain" for="importFile" style="cursor:pointer">Wczytaj kopię</label><input type="file" id="importFile" accept="application/json,.json" hidden>
</section><section class="sec"><h2 class="sec-h">BTWB</h2><p class="note">${loadHist().length ? loadHist().length + " " + plural(loadHist().length, "wynik", "wyniki", "wyników") + ", tylko w tym telefonie." : "Historia z pliku CSV zostaje w tym telefonie."}</p>
      <label class="btn outline" for="histFile" style="cursor:pointer">${loadHist().length ? "Wczytaj ponownie" : "Wczytaj plik"}</label><input type="file" id="histFile" accept=".csv,text/csv,text/comma-separated-values" hidden></section>`)}</div>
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
// One number to compare a set with earlier sets of the same exercise: points, or weight and reps where there are none.
const PR_EX = ["ring-row", "pullup-negative", "pushup", "ring-dip", "kb-clean-press", "kb-strict-press", "bss", "farmer-carry", "suitcase-carry"];
const itemScore = it0 => { const it = {...it0, ex:exKey(it0.ex)}, v = ptsOf(it); if (v != null) return {v}; if (!PR_EX.includes(it.ex) || !it.reps) return null; const kg = KGS[it.load] || 0; return {v:exOf(it.ex).dist ? kg * 1000 + it.reps : kg ? oneRm(kg, it.reps) : it.reps}; };
/* One exercise: points, where he stands (curve) and how he got here (line since 2015), then every result. */
function seriesOf(id){
  const mine = trainedSessions().flatMap(x => (x.items || []).filter(i => exKey(i.ex) === id && LOADS[i.load] && LOADS[i.load].bb && i.reps).map(i => ({d:x.date, kg:LOADS[i.load].bb, reps:i.reps})));
  const old = histExRows(id).filter(r => r.q.sets).flatMap(r => r.q.lines.filter(l => l.ex === id && l.kg && l.reps <= 10).map(l => ({d:r.x.date, kg:l.kg, reps:l.reps})));
  return old.concat(mine).map(r => ({...r, v:oneRm(r.kg, r.reps), p:TOP[id] ? ptsKg(id, r.kg, r.reps) : 0, t:plKg(r.kg) + " kg × " + r.reps})).sort((a, b) => a.d.localeCompare(b.d));
}
function seriesRow(){
  const mine = pointResults().filter(r => r.ex === "row-2k").map(r => ({d:r.date, s:r.sec})), old = histSessions().flatMap(x => x.posts.map(q => ({x, m:/^Row (?:2 km|2000 m) TT/.test(q.p.w) && /^(\d+) mins?(?: (\d+) secs?)?/.exec(q.p.r)}))).filter(q => q.m).map(q => ({d:q.x.date, s:+q.m[1] * 60 + +(q.m[2] || 0)}));
  return old.concat(mine).map(r => ({d:r.d, v:1 / r.s, p:ptsRow(r.s), t:fmtTime(r.s)})).sort((a, b) => a.d.localeCompare(b.d));
}
const topOf = a => a.slice().sort((x, y) => y.v - x.v || y.d.localeCompare(x.d))[0];
const peakOf = id => { const a = seriesOf(id); return {now:topOf(a.filter(r => daysApart(r.d, today()) <= FRESH_DAYS)), top:topOf(a)}; };
// The points and next to them the estimated 1RM of the same result; a single is the max itself, so it has no "~". Reps and times have no 1RM.
function exHead(ex, b){
  if (!b || b.v == null) return ""; const kg = b.it && ex !== "pullup" && ex !== "pushup" ? KGS[b.it.load] : 0;
  return `<div class="ex-pt"><b>${toLv(b.v)}</b>${kg ? `<p class="ex-nx"><span>1RM</span><b>${b.it.reps === 1 ? "" : "~"}${plKg(Math.round(oneRm(kg, b.it.reps)))} kg</b></p>` : ""}</div>`;
}
// Best of each quarter since the first result, in points; peak and today are written on it.
function lineHtml(a){
  const q = {}; a.forEach(r => { const k = r.d.slice(0, 4) + Math.floor((+r.d.slice(5, 7) - 1) / 3); if (!q[k] || r.v > q[k].v) q[k] = r; });
  const pts = Object.values(q).sort((x, y) => x.d.localeCompare(y.d)); if (pts.length < 2) return "";
  const z = pts[pts.length - 1], top = topOf(pts), d0 = pts[0].d, span = Math.max(1, daysApart(d0, z.d)), hi = top.p, lo = Math.min(...pts.map(r => r.p)) * .75, x = r => 6 + daysApart(d0, r.d) / span * 330, y = r => 116 - (r.p - lo) / (hi - lo) * 92, f = n => n.toFixed(1);
  // The label stands above its point, or under it when the line would run through it, or else over the line.
  const over = (l, w) => pts.flatMap((r, i) => i ? [...Array(41)].map((_, k) => { const q = pts[i - 1]; return [x(q) + (x(r) - x(q)) * k / 40, y(q) + (y(r) - y(q)) * k / 40]; }) : []).filter(p => p[0] > l - 3 && p[0] < l + w + 3).map(p => p[1]);
  const lab = (r, cls) => { const X = x(r), an = X > 270 ? "end" : X < 70 ? "start" : "middle", w = r.t.length * 6.2, l = an === "end" ? Math.min(342, X + 6) - w : an === "start" ? Math.max(0, X - 6) : X - w / 2, Ys = over(l, w), hit = t => Ys.some(v => v > t && v < t + 14), Y = !hit(y(r) - 22) ? y(r) - 11 : y(r) < 94 && !hit(y(r) + 9) ? y(r) + 20 : Math.min(...Ys) - 7; return `<text x="${f(an === "end" ? Math.min(342, X + 6) : an === "start" ? Math.max(0, X - 6) : X)}" y="${f(Y)}" text-anchor="${an}" class="${cls}">${esc(r.t)}</text>`; };
  const cur = topOf(a.filter(r => daysApart(r.d, today()) <= FRESH_DAYS)) || z, u = z.kg ? "kg" : "time", scr = {k:"j", base:116, now:f(y(cur)), p:pts.map(r => [+f(x(r)), +f(y(r)), r.d.slice(5, 7) + "." + r.d.slice(0, 4), r.t, r === cur ? "teraz" : u === "kg" ? scrDelta(u, r.v - cur.v) : scrDelta(u, 1 / cur.v - 1 / r.v)])};
  return `<section class="sec wd"><h2 class="sec-h">Ja kontra ja</h2><output class="scr-o" aria-live="polite"></output><svg data-scr="${esc(JSON.stringify(scr))}" viewBox="0 0 342 140" role="img" aria-label="Najlepiej ${esc(top.t)} w ${top.d.slice(0, 4)}, teraz ${esc(z.t)}"><line x1="0" y1="116" x2="342" y2="116" style="stroke:var(--line)"/>
    <polyline points="${pts.map(r => f(x(r)) + "," + f(y(r))).join(" ")}" fill="none" style="stroke:var(--muted)" stroke-width="2" stroke-linejoin="round"/>
    ${top !== z ? `<circle cx="${f(x(top))}" cy="${f(y(top))}" r="6" style="fill:var(--bg);stroke:var(--ink)" stroke-width="2"/>${lab(top, "wd-o")}` : ""}<circle cx="${f(x(z))}" cy="${f(y(z))}" r="7" style="fill:var(--acc)"/>${lab(z, "wd-o")}
    <text x="0" y="136">${d0.slice(0, 4)}</text><text x="342" y="136" text-anchor="end">${z.d.slice(0, 4)}</text></svg></section>`;
}
// Results folded away: one plain line each, under the year.
function resultsHtml(rows, open){
  if (!rows.length) return `<p class="note">Jeszcze nie robione.</p>`;
  let y = ""; const li = rows.map(r => { const n = r.d.slice(0, 4), h = n !== y ? `<h3>${n}</h3>` : ""; y = n; const body = `<b>${esc(r.t)}</b><span>${ddmm(r.d)}</span>`; return h + (r.id ? `<button class="rs" data-act="done-det" data-id="${esc(r.id)}">${body}</button>` : `<div class="rs">${body}</div>`); }).join("");
  return `<details class="rs-f" data-fold="res" ${open || (S.folds || {}).res ? "open" : ""}><summary><b>Wyniki</b><span>${rows.length}</span>${CHEV}</summary>${li}</details>`;
}
function renderTestHistory(t){
  const a = testResults(t).filter(x => x.show).reverse(), is2k = t.n === "Row 2000 m", rk = Object.keys(ROWS).find(k => ROWS[k].n === t.n), rb = rk && !is2k ? bestAt(pointResults().filter(r => r.ex === rk), today()) : null, s = is2k ? seriesRow() : [], now = topOf(s.filter(r => daysApart(r.d, today()) <= FRESH_DAYS)) || s[s.length - 1];
  const mine = new Set(a.map(r => r.date)), old = s.filter(r => !mine.has(r.d)).reverse();
  return `<section class="screen">${topBar("", `data-act="go" data-v="${S.exFrom || "home"}"`)}<header class="head"><div><h1 class="title">${esc(t.n)}</h1></div></header>${is2k && now ? exHead("row-2k", {v:now.p}) + lineHtml(s) + normHtml("row-2k", Math.round(1 / now.v), Math.round(1 / topOf(s).v), topOf(s).d.slice(0, 4)) : rb ? exHead(rk, {v:rb.v}) + normHtml(rk, rb.raw) : ""}
    ${resultsHtml(a.map(r => ({d:r.date, id:r.id, t:r.show})).concat(old.map(r => ({d:r.d, t:r.t}))), !is2k && !rb)}</section>`;
}
function renderExHistory(){
  const test = TESTS.find(t => "t:" + t.n === S.exView); if (test) return renderTestHistory(test);
  const id = exKey(S.exView), ex = exOf(id), b = bestAt(pointResults().filter(r => r.ex === id), today());
  const seen = new Set(), rows = trainedSessions().concat(offTests()).flatMap(x => { const tests = maxItems(x); return (x.items || []).filter(i => exKey(i.ex) === id && (i.reps || tests.includes(i))).map(it => ({d:x.date, id:x.status === "test" ? null : x.id, t:hasPrev(ex) ? perfText({...it, ex:id}) : doseText(id, it.load, it.reps)})); })
    // From BTWB only sets of the exercise itself: a metcon's time says nothing about one movement in it.
    .concat(histExRows(id).filter(r => r.q.sets && r.l.kg).map(r => ({d:r.x.date, id:r.x.id, t:plKg(r.l.kg) + " kg × " + r.l.reps})))
    .filter(r => { const k = r.d + r.t; return !seen.has(k) && seen.add(k); }).sort((x, y) => y.d.localeCompare(x.d));
  return `<section class="screen">${topBar("", `data-act="go" data-v="${S.exFrom || "home"}"`)}
    <header class="head"><div><h1 class="title">${esc(ex.name)}</h1></div></header>${exHead(id, b)}
    ${ex.bb ? lineHtml(seriesOf(id)) : ""}${World.lifts[id] ? worldHtml(id) : NORMS[id] && (b || id === "pullup") ? normHtml(id, b ? b.it.reps : null) : ""}${resultsHtml(rows, !ex.bb && !NORMS[id])}</section>`;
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
// What is new after this workout, the end-of-workout list: records, a better benchmark, levels and group going up, workout count.
function newsOf(s){
  const out = [], before = trainedSessions().filter(x => x.date < s.date);
  for (const it of s.items || []){ const me = itemScore(it); if (!me) continue;
    const prev = Math.max(-1, ...before.flatMap(x => (x.items || []).filter(i => exKey(i.ex) === exKey(it.ex)).map(i => (itemScore(i) || {v:-1}).v)));
    if (prev >= 0 && me.v > prev + 1e-9) out.push({k:"Rekord", t:resText(it), big:resText(it), lab:"PR", icon:"bar"}); }
  // Place among everything since 2015: the last time this lift was at least as heavy for at least as many reps.
  for (const it of s.items || []){ const kg = LOADS[it.load] && LOADS[it.load].bb; if (!kg || kg <= BAR || out.length > 3) continue;
    const old = histSessions().filter(x => x.date < s.date && x.posts.some(q => q.lines.some(l => l.ex === it.ex && l.kg >= kg && l.reps >= it.reps))).pop();
    const mine = before.some(x => (x.items || []).some(i => i.ex === it.ex && LOADS[i.load] && LOADS[i.load].bb >= kg && i.reps >= it.reps));
    if (old && !mine && (parseYmd(s.date) - parseYmd(old.date)) / 86400000 > 120){ const pr = out.findIndex(o => o.k === "Rekord" && o.t.startsWith(exOf(it.ex).name)); if (pr >= 0) out.splice(pr, 1);   // not a record: he has lifted more before
      out.push({k:"Powrót", t:exOf(it.ex).name, big:resText(it), lab:"Najciężej od " + ddmm(old.date) + "." + old.date.slice(0, 4), icon:"up"}); } }
  const sig = sigOf(s), last = sig && before.filter(x => sigOf(x) === sig).sort((a, b) => b.date.localeCompare(a.date))[0];
  const a = benchVal(s), b = last && benchVal(last);
  if (a && b && (a.hi ? a.v > b.v : a.v < b.v)) out.push({k:"Benchmark", t:scoreText(s) + " (poprzednio " + scoreText(last) + ")", big:scoreText(s), lab:"Benchmark · było " + scoreText(last), icon:"up"});
  const H = levelHistory();
  const O = overallSeries(H), j = O.findIndex(p => p.date === s.date);
  if (j > 0 && O[j].level > O[j - 1].level){ out.push({k:"Ogólnie", t:O[j - 1].level + " → " + O[j].level, big:O[j - 1].level + " → " + O[j].level, lab:"Ogólnie", hide:true, from:O[j - 1].level, to:O[j].level});
    const g0 = groupOf(O[j - 1].level), g1 = groupOf(O[j].level); if (g1 && g0 && g1.id !== g0.id) out.unshift({k:"Nowa grupa", t:g1.name, big:g1.name, lab:"Nowa grupa", group:g1}); }
  // The same lift in several parts of a workout is one piece of news.
  return out.filter((x, i) => out.findIndex(y => y.k === x.k && y.big === x.big && y.lab === x.lab) === i);
}
// Facts for the review to celebrate: workout count and what is new.
const cheerOf = s => ({treningNr:trainedSessions().filter(x => x.date <= s.date).length + (s.status === "done" ? 0 : 1), nowosci:newsOf(s).filter(x => !x.hide).map(x => x.k + ": " + x.t)});

// J3: a new animal group. The bar fills its last step, the old badge winds up and flips into the new one, confetti flies.
const levelUpOf = news => { const g = news.find(x => x.k === "Nowa grupa"), o = news.find(x => x.k === "Ogólnie"); return g && o ? {g0:groupOf(o.from), g1:g.group, from:o.from, to:o.to} : null; };
function levelUpHtml(news, modal){
  const L = levelUpOf(news); if (!L) return "";
  const span = Math.max(1, L.g1.min - L.g0.min), start = Math.min(1, Math.max(0, (L.from - L.g0.min) / span));
  const card = g => `<div class="lu-face">${badge(g, 200)}</div>`;
  return `${modal ? `<div class="ev-scrim" data-act="event-close"></div>` : ""}<div class="cheer lu${modal ? " ev" : ""}" role="dialog" aria-modal="true" aria-label="Nowa grupa: ${esc(L.g1.name)}" data-start="${start.toFixed(3)}">
    <div class="lu-glow" data-k="glow" style="--c:var(--acc)"></div>
    <div data-k="badge" class="lu-badge"><div class="lu-card" data-k="card">${card(L.g0)}<div class="lu-face lu-back">${badge(L.g1, 200)}</div></div></div>
    <b class="lu-name">${[...L.g1.name.toUpperCase()].map((ch, i) => `<span data-k="l${i}">${esc(ch)}</span>`).join("")}</b>
    <div class="lu-track"><div class="lu-bar"><span data-k="fill" style="background:var(--acc)"></span><span data-k="flash" class="lu-flash"></span></div><div class="lu-ends"><span>${esc(L.g0.name)}</span><span>${esc(L.g1.name)}</span></div></div>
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
