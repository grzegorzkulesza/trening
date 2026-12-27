"use strict";
/* ---------- groups: animals for level ranges, like the old BTWB badges ----------
   Thresholds in points: Bison is the median man who trains, Eagle the top 10%. */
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
  {id:"hedgehog", name:"Hedgehog", min:0, color:"#8C8279"}, {id:"hare", name:"Hare", min:15, color:"#B49870"},
  {id:"fox", name:"Fox", min:30, color:"#C8642F"}, {id:"lynx", name:"Lynx", min:45, color:"#A7782F"},
  {id:"wolf", name:"Wolf", min:60, color:"#5F6B78"}, {id:"bison", name:"Bison", min:75, color:"#6A4A33"},
  {id:"bear", name:"Bear", min:90, color:"#3D302B"}, {id:"eagle", name:"Eagle", min:100, color:"#1F3A5F"}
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
  return `<nav class="tabs" aria-label="Główne">${t("home", "Trening", ic('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'))}${t("coverage", "Historia", ic('<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>'))}${t("progress", "Progres", ic('<path d="M4 17l6-6 4 4 6-8M15 7h5v5"/>'))}</nav>`; };
const groupOf = lv => GROUPS.filter(g => (lv || 0) >= g.min).pop();
const nextGroup = g => GROUPS[GROUPS.indexOf(g) + 1] || null;
// Light skin: round badges; skin 2: square ones, same animals.
const badge = (g, size, dim) => { const sq = skinOf() === "2";
  return `<svg class="badge" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" style="width:${size}px;height:${size}px;${sq ? "" : "clip-path:circle(50%);"}flex:none${dim ? ";opacity:.35" : ""}">${sq ? `<rect width="64" height="64" fill="${g.color}"/>` : `<circle cx="32" cy="32" r="32" fill="${g.color}"/>`}${ANIMAL[g.id](g.color)}</svg>`; };
/* ---------- progress: points per exercise ----------
   100 points = stronger than 90% of the men of 40–49 in his weight class who log their training; the median man has about 75. Points grow in step with the weight, so every added kilo shows.
   Top-10% results (1RM, kg) for the 83–93 kg class: FitnessVolt Strength Standards API, self-reported gym population, June 2026; another weight class is asked for live (world.js).
   Barbell row: from the Pendlay row median, scaled like the other lifts. Row 2000 m: 6:48, the 90th percentile of the Concept2 ranking for men 40–49, compared in watts (speed cubed).
   Push-up: US Navy Guide 5A (public document), men 45–49: 21, 32, 52 and 63 reps are the 10th, 25th, 75th and 90th percentile. 22 points plus 1.24 a rep puts them where the lifts have them. The curve on the screen uses ordinary men (Cooper) instead; the points stay on the fitter group, like the lifts.
   Pull-up: the data is total load (body plus added weight). One strict rep is worth 40 points and each next one 3.6, which puts the percentiles at the same points as for the
   barbell lifts (10 reps = median, 18 = top 10%); counting reps from zero would punish the first pull-up.
   The US Marine Corps gives men of 46–50 its full score for 19, which agrees. */
const TOP = {"bb-back-squat":177, "bb-front-squat":130, "bb-dl":203, "power-clean":97, "hang-power-clean":97, "bb-strict-press":79, "bb-push-press":101, "bb-row":109, pullup:18, pushup:63, "row-2k":408};
const KGS0 = {bw:0, kb4:4, kb8:8, kb16:16, kb20:20, db15x2:30, db225x2:45};
const KGS = new Proxy(KGS0, {get:(t, k) => k in t ? t[k] : LOADS[k] && LOADS[k].bb ? LOADS[k].bb : undefined});
// Max of a set: the weight for a single, Epley up to 10 reps, nothing added for reps in reserve.
const oneRm = (kg, reps) => reps === 1 ? kg : kg * (1 + Math.min(10, reps) / 30);
const topKg = ex => World.top10(ex) || TOP[ex];
const ptsKg = (ex, kg, reps) => oneRm(kg, reps) / topKg(ex) * 100;
const ptsRow = sec => Math.pow(TOP["row-2k"] / sec, 3) * 100;
function ptsOf(it){ if (!TOP[it.ex]) return null; if (it.ex === "pullup") return it.reps ? 36.4 + it.reps * 3.6 : 0; if (it.ex === "pushup") return it.reps ? 22 + it.reps * 1.24 : 0; const kg = KGS[it.load]; return kg ? ptsKg(it.ex, kg, it.reps) : null; }
/* Overall = the mean of five areas, each its best exercise. Two squats do not count twice and one new, weak lift never pulls the total down. */
const AREAS = [{id:"squat", name:"Squat", ex:["bb-back-squat", "bb-front-squat"]}, {id:"hinge", name:"Hinge", ex:["bb-dl", "power-clean", "hang-power-clean"]}, {id:"press", name:"Press", ex:["bb-strict-press", "bb-push-press", "pushup"]},
  {id:"pull", name:"Pull", ex:["pullup", "bb-row"]}, {id:"engine", name:"Engine", ex:["row-2k"]}];
const ddmm = d => { const x = parseYmd(d); return x.getDate() + "." + (x.getMonth() + 1); };
const exLabel = id => { const ex = exOf(id); return ex.name + (ex.tag ? " (" + ex.tag + ")" : ""); };
const fmtTime = t => Math.floor(t / 60) + ":" + String(Math.round(t % 60)).padStart(2, "0");
// A result without the exercise's name: "35 kg × 7", "16 kg, 2 × 5", "10 reps", "2 × 22,5 kg, 40 m".
function perfText(it){
  const ex = exOf(it.ex), kg = it.load && it.load !== "bw" && LOADS[it.load] ? LOADS[it.load].label : "", u = ex.timed ? " s" : ex.dist ? " m" : "", n = ex.side ? "2 × " + it.reps : String(it.reps);
  return kg ? kg + (ex.side || u ? ", " : " × ") + n + u : n + (u || (ex.side ? "" : it.reps === 1 ? " rep" : " reps"));
}
const resText = it => exLabel(it.ex) + " " + perfText(it).replace(/^(\d+) reps?$/, "× $1");
const FRESH_DAYS = 84;   // results count for 12 weeks; tests come back every 4–6
const daysApart = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
// Every result with points in this app, oldest first. A test with 0 reps is a result, an empty item is not.
function pointResults(){
  const out = [];
  for (const x of trainedSessions().sort((a, b) => a.date.localeCompare(b.date))){
    if (x.bench && x.bench.row2000) out.push({date:x.date, ex:"row-2k", v:ptsRow(x.bench.row2000), sec:x.bench.row2000, text:"Row 2000 m " + fmtTime(x.bench.row2000), res:fmtTime(x.bench.row2000)});
    const tests = maxItems(x);
    for (const it0 of x.items || []){ if (!it0.reps && !tests.includes(it0)) continue; const it = {...it0, ex:exKey(it0.ex)}, v = ptsOf(it); if (v != null) out.push({date:x.date, ex:it.ex, v, it, text:resText(it), res:perfText(it)}); }
  }
  return out;
}
// The best of the last 12 weeks before a day; with none in that time, the last known one.
const bestAt = (rows, d) => { const past = rows.filter(r => r.date <= d), fresh = past.filter(r => daysApart(r.date, d) <= FRESH_DAYS); return (fresh.length ? fresh : past.slice(-1)).sort((a, b) => b.v - a.v || b.date.localeCompare(a.date))[0] || null; };
const toLv = v => Math.round(v);
// Points of every area over time, one entry per training day that changed them.
function levelHistory(){
  const all = pointResults();
  return Object.fromEntries(AREAS.map(c => { const rows = all.filter(r => c.ex.includes(r.ex)), out = [];
    for (const d of [...new Set(rows.map(r => r.date))]){ const b = bestAt(rows, d), prev = out[out.length - 1], level = toLv(b.v); if (!prev || level !== prev.level || b.text !== prev.text) out.push({...b, on:b.date, date:d, level}); }
    return [c.id, out]; }));
}
function overallSeries(H){
  const dates = [...new Set(Object.values(H).flat().map(r => r.date))].sort();
  return dates.map(d => { const lv = AREAS.map(c => H[c.id].filter(r => r.date <= d).pop()).filter(Boolean).map(r => r.level); return lv.length ? {date:d, level:Math.round(lv.reduce((a, b) => a + b, 0) / lv.length), n:lv.length} : null; }).filter(Boolean);
}
const wayTo = lv => { const g = groupOf(lv), n = nextGroup(g); return n ? Math.max(3, Math.min(97, (lv - g.min) / (n.min - g.min) * 100)) : 100; };
const srcLink = () => `<p class="note src"><a href="${World.link}" target="_blank" rel="noopener">Strength standards by FitnessVolt</a></p>`;
// Only days the coach has planned: the fallback skeleton of an unplanned week promises nothing.
const comingDays = () => [...Array(14)].map((_, i) => addDays(today(), i)).filter(d => ((S.profile.plan || {}).days || {})[d] && !isDone(S.sessions[d]) && !isDone(S.sessions[d + "-cond"]) && blockDay(d));
const whenText = d => d === today() ? "dziś" : d === addDays(today(), 1) ? "jutro" : ["w niedzielę", "w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę"][parseYmd(d).getDay()] + (daysApart(today(), d) > 6 ? " " + ddmm(d) : "");
const warmWorld = () => { if (!World.warmed && lastWeight()){ World.warmed = true; Object.keys(World.lifts).forEach(ex => { const q = peakOf(ex); if (q.now) World.get(ex, q.now, q.top); }); } };
// The whole screen: every measured exercise, one tap from its details. Animals head their groups only when there is more than one; otherwise the title already says it.
function renderProgress(){
  const all = pointResults(), O = overallSeries(levelHistory()), ov = O.length ? O[O.length - 1].level : null, g = ov == null ? null : groupOf(ov);
  const lifts = [...new Set(all.map(r => r.ex))].map(ex => ({ex, b:bestAt(all.filter(r => r.ex === ex), today())})).filter(x => x.b.v > 0).sort((a, b) => b.b.v - a.b.v);
  const name = ex => ex === "row-2k" ? "Row 2000 m" : exLabel(ex), view = ex => ex === "row-2k" ? "t:Row 2000 m" : ex;
  const row = ({ex, b}) => { const lv = toLv(b.v), q = groupOf(lv);
    return `<button class="pr" data-act="ex-hist" data-ex="${view(ex)}" aria-label="${esc(name(ex))}, ${lv} ${plural(lv, "punkt", "punkty", "punktów")}, ${esc(b.res)}"><span class="pr-t"><b>${esc(name(ex))}</b><small>${esc(b.res)}</small></span><b class="pr-n">${lv}</b><span class="a-bar"><i style="width:${wayTo(lv).toFixed(0)}%;background:${q.color}"></i></span></button>`; };
  const packs = GROUPS.slice().reverse().map(q => ({q, xs:lifts.filter(x => groupOf(toLv(x.b.v)) === q)})).filter(p => p.xs.length);
  // No points: nothing honest to compare with, or no first result yet.
  const days = comingDays(), next = ex => days.find(d => blockItems(d).some(it => exKey(it.ex) === ex)), last = ex => trainedSessions().sort((a, b) => a.date.localeCompare(b.date)).flatMap(x => { const t = maxItems(x); return (x.items || []).filter(i => exKey(i.ex) === ex && (i.reps || t.includes(i))); }).sort((a, b) => b.reps - a.reps)[0];
  const rest = ["pullup", "pushup"].filter(ex => !lifts.some(x => x.ex === ex)).map(ex => { const l = last(ex), n = next(ex); return l || n ? `<button class="pr" data-act="ex-hist" data-ex="${ex}"><span class="pr-t"><b>${exLabel(ex)}</b><small>${n && !l ? whenText(n) : ""}</small></span><b class="pr-n off">${l ? perfText({...l, ex}) : ""}</b></button>` : ""; }).join("");
  return `<section class="screen tabbed"><header class="head home-head">${g ? `<button class="title-btn" data-act="scale" aria-label="${g.name}, ${ov} ${plural(ov, "punkt", "punkty", "punktów")}. Pokaż, z czego się składa">${badge(g, 56)}<h1 class="title">${g.name}</h1><b class="pr-ov">${ov}</b></button>` : `<h1 class="title">Progres</h1>`}<button class="icon-btn" data-act="go" data-v="settings" aria-label="Ustawienia">${GEAR}</button></header>
    ${lifts.length ? `<div class="packs">${packs.map(p => `<section class="pk-g">${packs.length > 1 ? `<h2>${badge(p.q, 28)}${p.q.name}</h2>` : ""}${p.xs.map(row).join("")}</section>`).join("")}${rest ? `<section class="pk-g off">${rest}</section>` : ""}</div>${srcLink()}` : `<p class="note">Punkty pojawią się po pierwszym treningu ze sztangą albo teście Row 2000 m.</p>`}</section>`;
}
// The total in one picture: animals are heights, the five areas are bars growing up to them.
function scaleSheetHtml(){
  const H = levelHistory(), O = overallSeries(H), ov = O.length ? O[O.length - 1].level : 0, cur = groupOf(ov), top = 112, Y = v => 380 - Math.min(top, v) / top * 372, f = n => n.toFixed(1);
  const end = g => (nextGroup(g) || {min:top}).min, w = 40, X = i => 64 + i * 57;
  const zoo = GROUPS.map(g => { const on = g === cur, y = (Y(g.min) + Y(end(g))) / 2; return `${on ? `<rect x="0" y="${f(Y(end(g)))}" width="342" height="${f(Y(g.min) - Y(end(g)))}" style="fill:${g.color}" opacity=".22"/>` : ""}<line x1="0" y1="${f(Y(g.min))}" x2="342" y2="${f(Y(g.min))}" style="stroke:var(--line)"/><g transform="translate(8 ${f(y - 15)}) scale(.47)" opacity="${ov < g.min ? .4 : 1}"><rect width="64" height="64" fill="${g.color}"/>${ANIMAL[g.id](g.color)}</g>`; }).join("");
  const bars = AREAS.map((c, i) => { const r = H[c.id][H[c.id].length - 1], v = r ? r.level : 0, y = Y(v), x = X(i);
    return `${r ? `<rect class="lad-b" x="${x}" y="${f(y)}" width="${w}" height="${f(380 - y)}" style="fill:${groupOf(v).color}"/>` : ""}<text x="${x + w / 2}" y="${f((r ? y : 380) - 8)}" text-anchor="middle" class="lad-n">${r ? v : "–"}</text><text x="${x + w / 2}" y="400" text-anchor="middle">${c.name}</text>`; }).join("");
  const mark = (v, t) => `<line x1="52" y1="${f(Y(v))}" x2="342" y2="${f(Y(v))}" style="stroke:var(--muted)" stroke-dasharray="4 4"/><text x="342" y="${f(Y(v) - 6)}" text-anchor="end">${t}</text>`;
  return `<div class="sheet scale-sheet" role="dialog" aria-modal="true" aria-label="${cur.name}, ${ov}">${SHEET_X}
    <header class="as-head"><h2>${cur.name} ${ov}</h2></header>
    <svg class="lad" viewBox="0 0 342 408" role="img" aria-label="${AREAS.map(c => { const r = H[c.id][H[c.id].length - 1]; return c.name + " " + (r ? r.level : "brak"); }).join(", ")}. Przeciętny trenujący: 75, najlepsze 10%: 100">${zoo}${mark(75, "przeciętny")}${mark(100, "najlepsze 10%")}${bars}</svg>${srcLink()}</div>`;
}
// Which modalities a workout had: Weightlifting, Gymnastics, Monostructural.
const MODS = [["W", "Weightlifting"], ["G", "Gymnastics"], ["M", "Monostructural"]];
function sessMods(x){
  if (x.hist) return MODS.map(m => m[0]).filter(k => x.mix[k]);
  const has = {}; for (const it of x.items || []){ const ex = exOf(it.ex); if (ex.pattern === "shoulder") continue; has[String(ex.pattern).startsWith("cond") ? "M" : it.load && it.load !== "bw" ? "W" : "G"] = 1; }
  return MODS.map(m => m[0]).filter(k => has[k]);
}
/* Historia: a month of training as a calendar and a list with results; its name opens all the years. */
const covAll = () => trainedSessions().concat(histSessions());
// BTWB logs each part of a day as its own entry; here a day of training counts once, like in this app.
const covCount = xs => new Set(xs.map(x => x.date)).size;
const MON3 = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const MON_N = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
// Months with training plus the current one, oldest first; arrows skip the empty ones.
const hMonths = () => [...new Set(covAll().map(x => x.date.slice(0, 7)).concat(today().slice(0, 7)))].sort();
const hMonth = () => S.hMon || today().slice(0, 7);
const btwbTime = r => { const m = /^(?:(\d+) hrs? ?)?(?:(\d+) mins?)? ?(?:(\d+) secs?)?$/.exec(r); if (!m) return null; const t = +(m[1] || 0) * 3600 + +(m[2] || 0) * 60 + +(m[3] || 0); return t ? mmss(t) : ""; };
// One log row: name, the movements the name does not say, result.
function logRow(x){
  if (!x.hist){
    const its = (x.items || []).map(it => ({...it, ex:EX_ALIAS[it.ex] || it.ex})), names = a => [...new Set(a.map(it => exOf(it.ex).name))];
    const title = x.block ? wodTitle(x.block, x.items) : x.kind === "cond" && its.length === 1 ? exOf(its[0].ex).name : names(its).slice(0, 1).join("");
    const first = its[0], solo = x.block && ["load", "max"].includes(fmtKind(x.block.parts[0].fmt).k) ? first : null;
    const avg = (TESTS.find(t => t.show && t.hit(x)) || {}).show;
    const res = avg ? avg(x) : scoreText(x) || (x.bench && x.bench.row2000 ? mmss(x.bench.row2000) : "") || (solo ? (fmtKind(x.block.parts[0].fmt).k === "max" ? solo.reps + " reps" : LOADS[solo.load] && solo.load !== "bw" ? loadLabel(exOf(solo.ex), solo.load) : "") : "");
    return {title, sub:names(its).filter(n => !title.replace(/\s/g, " ").includes(n.replace(/\s/g, " "))).join(", "), res}; }
  const rows = x.posts.map(q => { const w = q.p.w.trim(), m = /^(.*?) : (.*)$/.exec(w) || null, k = !m && /^([^:]+): (.*)$/.exec(w), [a, b] = (q.p.r || "").split(" | ");
    const kg = Math.max(0, ...q.lines.map(l => l.kg || 0)), t = btwbTime(a.trim());
    const res = /^completed$/i.test(a) ? "" : t != null ? t : /^[\d.,]+ kg$/.test(a.trim()) ? (kg ? plKg(kg) + " kg" : a) : a.replace(/ \+ .*/, "").replace(/\.0 /, " ");
    return {title:m ? m[1] + " " + m[2] : k ? k[1] : w, sub:k ? k[2].replace(/,? and /g, ", ") : "", res}; });
  return rows.length === 1 ? rows[0] : {title:rows[0].title, sub:[rows[0].sub].concat(rows.slice(1).map(r => r.title)).filter(Boolean).join(", "), res:rows[0].res};
}
function renderCoverage(){
  return S.hLv === "all" ? renderYears() : S.hLv === "year" ? renderYear() : renderMonth();
}
function renderMonth(){
  const mo = hMonth(), all = hMonths(), t = today(), [y, m] = mo.split("-").map(Number), xs = covAll().filter(x => x.date.slice(0, 7) === mo).sort((a, b) => b.date.localeCompare(a.date));
  const prev = all.filter(k => k < mo).pop(), next = all.find(k => k > mo), len = new Date(y, m, 0).getDate(), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, by = {}, mods = {}; xs.forEach(x => { if (!by[x.date]) by[x.date] = x; (mods[x.date] || (mods[x.date] = new Set())); sessMods(x).forEach(k => mods[x.date].add(k)); });
  const day = d => { const k = mo + "-" + String(d).padStart(2, "0"), x = by[k], c = k === t ? " now" : "";
    return x ? `<button class="hc-d on${c}" data-act="done-det" data-id="${esc(x.id)}" aria-label="${dayLabel(parseYmd(k))}, ${MODS.filter(q => mods[k].has(q[0])).map(q => q[1]).join(", ")}, pokaż trening"><i>${d}<span>${MODS.filter(q => mods[k].has(q[0])).map(q => `<em class="m-${q[0]}"></em>`).join("")}</span></i></button>` : `<span class="hc-d${c}"><i>${d}</i></span>`; };
  const row = x => { const r = logRow(x), dt = parseYmd(x.date);
    return `<button class="lg-r" data-act="done-det" data-id="${esc(x.id)}"><span class="lg-d"><b>${dt.getDate()}</b><small>${["nd", "pn", "wt", "śr", "cz", "pt", "sb"][dt.getDay()]}</small></span><span class="lg-n"><b>${esc(r.title)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span><span class="lg-s">${esc(r.res)}</span></button>`; };
  const many = all.length > 1;
  return `<section class="screen tabbed"><header class="head home-head cov-nav"><h1 class="title cov-t">${many ? `<button class="h-open" data-act="h-lv" data-l="year" data-y="${y}" aria-label="${MON_N[m - 1]} ${y}, pokaż cały rok">` : ""}${MON_N[m - 1]}${y !== +t.slice(0, 4) ? " " + y : ""}${many ? `${CHEV}</button>` : ""}</h1><span class="wk-arrows"><button data-act="h-go" data-m="${prev || ""}" aria-label="Wcześniej" ${prev ? "" : "disabled"}>${BACK}</button><button data-act="h-go" data-m="${next || ""}" aria-label="Później" ${next ? "" : "disabled"}><span style="display:inline-flex;transform:scaleX(-1)">${BACK}</span></button></span></header>
    <div class="hc">${["P", "W", "Ś", "C", "P", "S", "N"].map(l => `<span class="hc-l">${l}</span>`).join("")}${"<span></span>".repeat(lead)}${[...Array(len)].map((_, i) => day(i + 1)).join("")}</div>
    ${xs.length ? `<div class="hc-k">${MODS.map(q => `<span><em class="m-${q[0]}"></em>${q[1]}</span>`).join("")}</div>` : ""}
    ${xs.length ? `<section class="sec"><h2 class="sec-h">${covCount(xs)} ${plural(covCount(xs), "trening", "treningi", "treningów")}</h2><div class="lg">${xs.map(row).join("")}</div></section>` : ""}
  </section>`;
}
// Trend bars, oldest first: length = days trained, colours = how many of those days had each modality.
function hStats(){
  const by = {}; covAll().forEach(x => { const m = by[x.date] || (by[x.date] = new Set()); sessMods(x).forEach(k => m.add(k)); });
  const o = {}; for (const [d, m] of Object.entries(by)) for (const k of [d.slice(0, 4), d.slice(0, 7)]){ const q = o[k] || (o[k] = {n:0, W:0, G:0, M:0}); q.n++; m.forEach(z => q[z]++); }
  return o;
}
const hBars = (rows, mx) => `<div class="cm">${rows.map(r => { const q = r.q || {n:0}, n = q.n;
  return `<button class="cm-r" ${r.act} ${n ? "" : "disabled"} aria-label="${r.full}, ${n} ${plural(n, "trening", "treningi", "treningów")}${n ? ": " + MODS.map(m => m[1] + " " + q[m[0]]).join(", ") : ""}"><span>${r.l}</span><span class="cm-b"><span style="width:${n / mx * 100}%">${MODS.filter(m => q[m[0]]).map(m => `<i class="m-${m[0]}" style="flex:${q[m[0]]}"></i>`).join("")}</span></span><b>${n || ""}</b></button>`; }).join("")}</div>
  <div class="hc-k">${MODS.map(q => `<span><em class="m-${q[0]}"></em>${q[1]}</span>`).join("")}</div>`;
const hCount = n => `<h2 class="sec-h">${n} ${plural(n, "trening", "treningi", "treningów")}</h2>`;
const hArrows = (act, a, b) => `<span class="wk-arrows"><button ${act(a)} aria-label="Wcześniej" ${a ? "" : "disabled"}>${BACK}</button><button ${act(b)} aria-label="Później" ${b ? "" : "disabled"}><span style="display:inline-flex;transform:scaleX(-1)">${BACK}</span></button></span>`;
function renderYear(){
  const o = hStats(), t = today(), ks = Object.keys(o), ys = [...new Set(ks.filter(k => k.length === 4).concat(t.slice(0, 4)))].sort(), y = S.hYr || t.slice(0, 4), first = ks.filter(k => k.length === 7).sort()[0] || t.slice(0, 7);
  // One scale for every year, so years can be compared by flipping through them.
  const mx = Math.max(1, ...ks.filter(k => k.length === 7).map(k => o[k].n));
  const rows = MON3.map((l, i) => ({l, k:y + "-" + String(i + 1).padStart(2, "0"), full:MON_N[i] + " " + y})).filter(r => r.k >= first && r.k <= t.slice(0, 7)).map(r => ({...r, q:o[r.k], act:`data-act="h-go" data-m="${r.k}"`}));
  return `<section class="screen tabbed"><header class="head home-head cov-nav"><h1 class="title cov-t"><button class="h-open" data-act="h-lv" data-l="all" aria-label="${y}, pokaż wszystkie lata">${y}${CHEV}</button></h1>${hArrows(k => `data-act="h-lv" data-l="year" data-y="${k || ""}"`, ys.filter(k => k < y).pop(), ys.find(k => k > y))}</header>
    <section class="sec">${hCount((o[y] || {n:0}).n)}${hBars(rows, mx)}</section></section>`;
}
function renderYears(){
  const o = hStats(), yT = +today().slice(0, 4), has = Object.keys(o).filter(k => k.length === 4).sort(), y0 = +(has[0] || yT), rec = histRecords();
  const rows = [...Array(yT - y0 + 1)].map((_, i) => ({l:y0 + i, full:y0 + i, q:o[y0 + i], act:`data-act="h-lv" data-l="year" data-y="${y0 + i}"`}));
  return `<section class="screen tabbed"><header class="head home-head cov-nav"><h1 class="title cov-t">${y0 < yT ? y0 + " – " + yT : yT}</h1><button class="icon-btn" data-act="h-go" data-m="${hMonth()}" aria-label="Zamknij"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <section class="sec">${hCount(has.reduce((a, k) => a + o[k].n, 0))}${hBars(rows, Math.max(1, ...has.map(k => o[k].n)))}</section>
    ${rec.length ? `<section class="sec"><h2 class="sec-h">Rekordy z BTWB</h2><div class="card">${rec.map(x => `<button class="row" data-act="done-det" data-id="${x.id}"><span class="main"><span class="name">${x.n}</span><span class="sub">${histDate(x.date)}</span></span><b class="cm-k">${plKg(x.kg)} kg × ${x.reps}</b>${CHEV}</button>`).join("")}</div></section>` : ""}
  </section>`;
}
const fold = (id, t, sub, body) => `<details class="fold" data-fold="${id}" ${(S.folds || {})[id] ? "open" : ""}><summary><span><b>${t}</b><small>${sub}</small></span>${CHEV}</summary><div class="fold-b">${body}</div></details>`;
document.addEventListener("toggle", e => { const k = e.target && e.target.dataset && e.target.dataset.fold; if (k) (S.folds || (S.folds = {}))[k] = e.target.open; }, true);
// Body weight, kept with its date: one entry a day, the newest last.
const lastWeight = () => (S.profile.weight || []).slice(-1)[0] || null;
function setWeight(txt){
  const kg = Math.round(parseFloat(String(txt).replace(",", ".")) * 10) / 10, l = lastWeight(); if (!(kg >= 40 && kg <= 200)) return false; if (l && l.kg === kg) return true;
  S.profile.weight = (S.profile.weight || []).filter(w => w.d !== today()).concat({d:today(), kg}); return true;
}
function renderSettings(){
  const p = S.profile, off = EQUIP.filter(e => !p.equip[e.id]).length;
  return `<section class="screen">${backHead("Ustawienia", "progress")}
    <section class="sec"><h2 class="sec-h">Dni treningowe</h2><div class="days">${[1,2,3,4,5,6,0].map(d => `<button class="choice ${trainDays().includes(d) ? "on" : ""}" data-act="tday" data-d="${d}" aria-pressed="${trainDays().includes(d)}">${DAYS_SHORT[d]}</button>`).join("")}</div>
      <div class="card"><button class="row" data-act="go" data-v="week" style="min-height:60px"><span class="main"><span class="name">Plan tygodnia od ${ddmm(weekTarget())}</span></span>${CHEV}</button></div></section>
    <section class="sec"><h2 class="sec-h">Wygląd</h2><div class="choices" style="grid-template-columns:1fr 1fr 1fr">${[["auto", "Jak telefon"], ["light", "Jasny"], ["dark", "Ciemny"]].map(([v, n]) => `<button class="choice ${themeOf() === v ? "on" : ""}" data-act="theme" data-v="${v}" aria-pressed="${themeOf() === v}">${n}</button>`).join("")}</div></section>
    <section class="sec"><h2 class="sec-h">Waga</h2><label class="wt"><input id="weight" inputmode="decimal" autocomplete="off" placeholder="–" aria-label="Waga w kilogramach" value="${lastWeight() ? plKg(lastWeight().kg) : ""}"><span>kg</span>${lastWeight() ? `<small>${histDate(lastWeight().d)}</small>` : ""}</label></section>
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
const PR_EX = ["ring-row", "band-pullup", "pullup-negative", "pushup", "ring-dip", "kb-clean-press", "kb-strict-press", "bss", "farmer-carry", "suitcase-carry"];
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
// What the next animal takes, as a set of 5 (the way he trains), a time or reps.
function nextText(ex, lv){
  const n = nextGroup(groupOf(lv)); if (!n) return ""; const q = n.min / 100;
  const t = ex === "row-2k" ? fmtTime(Math.floor(TOP["row-2k"] / Math.cbrt(q))) : ex === "pullup" ? perfText({ex, reps:Math.max(1, Math.ceil((n.min - 36.4) / 3.6))}) : ex === "pushup" ? Math.ceil((n.min - 22) / 1.24) + " reps" : plKg(BB_LOADS.map(l => LOADS[l].bb).find(k => ptsKg(ex, k, 5) >= n.min) || Math.ceil(q * topKg(ex) / (1 + 5 / 30))) + " kg × 5";
  return `<p class="ex-nx">${badge(n, 28)}<span>${n.name}</span><b>${t}</b></p>`;
}
const exHead = (ex, v) => { if (v == null) return ""; const lv = toLv(v), g = groupOf(lv); return `<div class="ex-pt">${badge(g, 48)}<b>${lv}</b>${nextText(ex, lv)}</div>`; };
// Best of each quarter since the first result, in points; peak and today are written on it.
function lineHtml(a){
  const q = {}; a.forEach(r => { const k = r.d.slice(0, 4) + Math.floor((+r.d.slice(5, 7) - 1) / 3); if (!q[k] || r.v > q[k].v) q[k] = r; });
  const pts = Object.values(q).sort((x, y) => x.d.localeCompare(y.d)); if (pts.length < 2) return "";
  const z = pts[pts.length - 1], top = topOf(pts), d0 = pts[0].d, span = Math.max(1, daysApart(d0, z.d)), hi = top.p, lo = Math.min(...pts.map(r => r.p)) * .75, x = r => 6 + daysApart(d0, r.d) / span * 330, y = r => 116 - (r.p - lo) / (hi - lo) * 92, f = n => n.toFixed(1);
  const lab = (r, cls) => { const X = x(r), an = X > 270 ? "end" : X < 70 ? "start" : "middle"; return `<text x="${f(an === "end" ? Math.min(342, X + 6) : an === "start" ? Math.max(0, X - 6) : X)}" y="${f(y(r) - 11)}" text-anchor="${an}" class="${cls}">${esc(r.t)}</text>`; };
  const cur = topOf(a.filter(r => daysApart(r.d, today()) <= FRESH_DAYS)) || z, u = z.kg ? "kg" : "time", scr = {k:"j", base:116, now:f(y(cur)), p:pts.map(r => [+f(x(r)), +f(y(r)), r.d.slice(5, 7) + "." + r.d.slice(0, 4), r.t, r === cur ? "teraz" : u === "kg" ? scrDelta(u, r.v - cur.v) : scrDelta(u, 1 / cur.v - 1 / r.v)])};
  return `<section class="sec wd"><h2 class="sec-h">Ja</h2><output class="scr-o" aria-live="polite"></output><svg data-scr="${esc(JSON.stringify(scr))}" viewBox="0 0 342 140" role="img" aria-label="Najlepiej ${esc(top.t)} w ${top.d.slice(0, 4)}, teraz ${esc(z.t)}"><line x1="0" y1="116" x2="342" y2="116" style="stroke:var(--line)"/>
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
  const a = testResults(t).filter(x => x.show).reverse(), is2k = t.n === "Row 2000 m", s = is2k ? seriesRow() : [], now = topOf(s.filter(r => daysApart(r.d, today()) <= FRESH_DAYS)) || s[s.length - 1];
  const mine = new Set(a.map(r => r.date)), old = s.filter(r => !mine.has(r.d)).reverse();
  return `<section class="screen">${topBar("", `data-act="go" data-v="${S.exFrom || "home"}"`)}<header class="head"><div><h1 class="title">${esc(t.n)}</h1></div></header>${is2k && now ? exHead("row-2k", now.p) + lineHtml(s) + normHtml("row-2k", Math.round(1 / now.v), Math.round(1 / topOf(s).v), topOf(s).d.slice(0, 4)) : ""}
    ${resultsHtml(a.map(r => ({d:r.date, id:r.id, t:r.show})).concat(old.map(r => ({d:r.d, t:r.t}))), !is2k)}</section>`;
}
function renderExHistory(){
  const test = TESTS.find(t => "t:" + t.n === S.exView); if (test) return renderTestHistory(test);
  const id = exKey(S.exView), ex = exOf(id), b = bestAt(pointResults().filter(r => r.ex === id), today());
  const seen = new Set(), rows = trainedSessions().flatMap(x => { const tests = maxItems(x); return (x.items || []).filter(i => exKey(i.ex) === id && (i.reps || tests.includes(i))).map(it => ({d:x.date, id:x.id, t:hasPrev(ex) ? perfText({...it, ex:id}) : doseText(id, it.load, it.reps)})); })
    // From BTWB only sets of the exercise itself: a metcon's time says nothing about one movement in it.
    .concat(histExRows(id).filter(r => r.q.sets && r.l.kg).map(r => ({d:r.x.date, id:r.x.id, t:plKg(r.l.kg) + " kg × " + r.l.reps})))
    .filter(r => { const k = r.d + r.t; return !seen.has(k) && seen.add(k); }).sort((x, y) => y.d.localeCompare(x.d));
  return `<section class="screen">${topBar("", `data-act="go" data-v="${S.exFrom || "home"}"`)}
    <header class="head"><div><h1 class="title">${esc(ex.name)}</h1></div></header>${b ? exHead(id, b.v) : ""}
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
  for (const c of AREAS){ const h = H[c.id], i = h.findIndex(r => r.date === s.date); if (i > 0 && h[i].level > h[i - 1].level) { const g = groupOf(h[i].level); if (g !== groupOf(h[i - 1].level)) out.push({k:"Poziom", t:c.name + ": " + g.name, big:g.name, lab:c.name, group:g}); } }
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
    <div class="lu-glow" data-k="glow" style="--c:${L.g1.color}"></div>
    <div data-k="badge" class="lu-badge"><div class="lu-card" data-k="card">${card(L.g0)}<div class="lu-face lu-back">${badge(L.g1, 200)}</div></div></div>
    <b class="lu-name">${[...L.g1.name.toUpperCase()].map((ch, i) => `<span data-k="l${i}">${esc(ch)}</span>`).join("")}</b>
    <div class="lu-track"><div class="lu-bar"><span data-k="fill" style="background:${L.g1.color}"></span><span data-k="flash" class="lu-flash"></span></div><div class="lu-ends"><span>${esc(L.g0.name)}</span><span>${esc(L.g1.name)}</span></div></div>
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
