"use strict";
/* ---------- history: results from BTWB (2015–2026), imported from the CSV export ----------
   Kept only on this phone (KEY_H), never in the repository or the sheet. Shown in Coverage and exercise history;
   levels, the planner's loads and "last time" stay on workouts logged in this app. */
const KEY_H = "trening:btwb";
let HIST = null, histDays = null;   // HIST: [{d, r, rx, w, t, n}] = date, result, as prescribed, name, description, note
function parseCsv(text){
  const rows = []; let row = [], cell = "", q = false; text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++){ const c = text[i];
    if (q){ if (c === '"'){ if (text[i + 1] === '"'){ cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ","){ row.push(cell); cell = ""; }
    else if (c === "\n"){ row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c; }
  if (cell || row.length){ row.push(cell); rows.push(row); }
  return rows;
}
function readBtwb(text){
  const rows = parseCsv(text), h = rows.shift() || [], at = k => h.indexOf(k);
  const D = at("Date"), F = at("Formatted Result"), P = at("Performed"), W = at("Workout"), T = at("Description"), N = at("Notes");
  if ([D, F, P, W, T].some(i => i < 0)) throw new Error("to nie jest eksport treningów z BTWB");
  const clean = s => String(s || "").replace(/\uFFFC/g, "").trim();
  return rows.filter(r => /^\d{4}-\d\d-\d\d$/.test(r[D] || "")).map(r => ({d:r[D], r:clean(r[F]), rx:r[P] === "prescribed" ? 1 : 0, w:clean(r[W]).replace(/^:\s*/, ""), t:clean(r[T]), n:clean(N < 0 ? "" : r[N])}))
    .sort((a, b) => a.d.localeCompare(b.d));
}
function loadHist(){ if (!HIST) try { HIST = JSON.parse(localStorage.getItem(KEY_H) || "[]"); } catch(e){ HIST = []; } return HIST; }
function saveHist(list){ localStorage.setItem(KEY_H, JSON.stringify(list)); HIST = list; histDays = null; }

/* One movement line → patterns (as in Coverage), modality, load. */
const H_PAT = [
  ["vpull", /pull[- ]?ups?|pullups?|chin[- ]?ups?|chin over bar|muscle[- ]?up|rope climb|lat press down/, /scap|australian|progression/],
  ["hpull", /ring row|dumbbell row|db (bent|row)|bent over|barbell row|renegade|see-saw|meadows|australian/],
  ["hpush", /push[- ]?ups?|pushups?|\bdips?\b|bench pres|floor pres|skull crusher|tricep/, /handstand|scap|hspu/],
  ["vpush", /push pres|\bjerk|shoulder pres|strict pres|military|overhead pres|handstand push|hspu|thruster|cluster|shoulder-to-overhead|z pres|dumbbell pres|devil pres|bottoms up|landmine.*pres|^pres|sqt/],
  ["hinge", /deadlift|\bcleans?\b|snatch|swing|good morning|hip (ext|thrust|bridge)|glute|high[- ]pull|back extension|ground[- ]to[- ]overhead|devil/, /ring swing/],
  ["single", /lunge|split squat|pistol|single[- ]leg|one[- ]leg|step-up|cossack/],
  ["squat", /squat|thruster|wall ?ball|cluster/, /split|single|pistol|one legged|cossack/],
  ["core", /sit[- ]?up|situp|v[- ]?up|tuck[- ]up|toes?[- ]to|knees?[- ]to|hollow|plank|l[- ]?(sit|hang)|arch hold|carry|farmer|twist|windmill|roll ?out|knee raise|overhead walk|get-up|sorensen|bear crawl/]];
const H_MONO = /\brow(s|ing)?\b(?!.*(ring|renegade|dumbbell|bent|see|meadows))|\brun|\bbikes?\b|walk\/jog|double unders?|single unders?|jump rope|shuttle|mountain|jumping jack/;
const H_BAR = /deadlift|clean|snatch|jerk|push pres|shoulder pres|thruster|overhead squat|back squat|front squat|wall ball|swing|kettlebell|dumbbell|\bdb\b|barbell|goblet|bench|medicine|slam|landmine|farmer/;
const H_EX = [["kb-swing", /russian kettlebell swing|kettlebell swing \(russian/], ["kb-swing-am", /^kettlebell swing/], ["bb-back-squat", /^back squat/], ["bb-front-squat", /^front squat/],
  ["bb-dl", /^deadlift/], ["bb-push-press", /^push pres/], ["bb-strict-press", /^(shoulder|strict|military) pres/], ["hang-power-clean", /^hang power clean(?! & )/], ["power-clean", /^power clean(?!.*(jerk|squat))/],
  ["bss", /bulgarian split/], ["ring-row", /ring row/], ["pullup-negative", /pull[- ]up.*negative|negative.*pull/], ["band-pullup", /band.*(pull|chin)-?up/], ["pullup", /^(strict |kipping )?pull[- ]?ups?$/], ["knee-pushup", /knee push/], ["ring-dip", /^(strict )?ring dip/],
  ["pushup", /^(hand release )?push-ups?$/], ["burpee", /^burpees?$/], ["box-jump", /^box jumps?$/], ["double-under", /double under/], ["single-under", /single under/], ["abmat-situp", /abmat sit/], ["situp", /^sit[- ]?ups?$/], ["v-up", /^v-?ups?$/],
  ["hollow-rock", /hollow rock/], ["air-squat", /^air squat/], ["row-cal", /row calorie/], ["row-m", /^rows?$/], ["run-m", /^runs?$/], ["lunge", /^(walking )?lunges?$/], ["plank", /^plank/], ["farmer-carry", /farmers? carr/]];
function histLine(line){
  const l = line.trim(); if (!l || /:$/.test(l) || /^(rest|sets?\b|part\b|resting|then|time cap|every)|^\d* ?intervals?\b|death by|^\d+ sets|minute \d/i.test(l)) return null;
  const kgM = l.match(/(\d+(?:[.,]\d+)?) kg/), kg = kgM ? parseFloat(kgM[1].replace(",", ".")) : 0, reps = +(l.match(/^(\d+) /) || [])[1] || 1, m = l.match(/, *([\d,.]+) (m|km|mi)\b/), cal = /calorie/i.test(l);
  const name = l.toLowerCase().split("|")[0].replace(/, .*$/, "").replace(/^(max( rep)?|tabata|\d+(\s*x)?)\s+/g, "").replace(/^[\[\d\s.x-]+/, "").replace(/\((?!russian|negative)[^)]*\)/g, "").trim();
  if (!name) return null;
  const pats = H_PAT.filter(([, re, no]) => re.test(name) && !(no && no.test(name))).map(p => p[0]);
  const mono = !pats.length && H_MONO.test(name), ex = (H_EX.find(([, re]) => re.test(name)) || [])[0] || null;
  const meters = m ? parseFloat(m[1].replace(",", "")) * (m[2] === "km" ? 1000 : m[2] === "mi" ? 1609 : 1) : 0;
  return {name, pats, ex, kg, reps, mod:mono ? "M" : kg || H_BAR.test(name) ? "W" : "G", mins:mono ? (meters ? meters / (/run|walk/.test(name) ? 180 : 230) : cal ? reps / 12 : /under|rope/.test(name) ? reps / 60 || 1 : 1) : 1};
}
function histPost(p){
  const lines = p.t.split("\n").map(histLine).filter(Boolean), sets = /^Sets/m.test(p.t);
  const rn = +(p.t.match(/^(\d+) rounds?/m) || [])[1] || +(p.r.match(/^(\d+) rounds?/) || [])[1] || (p.t.match(/^(\d+(?:-\d+)+) reps/m) || ["", ""])[1].split("-").filter(Boolean).length || 1;
  const mix = {W:0, G:0, M:0}; lines.forEach(l => { mix[l.mod] += l.mins * (sets ? 1 : Math.min(rn, 30)); });
  return {p, lines, sets, mix};
}
// Days in the same shape Coverage uses for the app's own workouts.
function histSessions(){
  if (histDays) return histDays;
  const by = {}; loadHist().forEach(p => (by[p.d] || (by[p.d] = [])).push(histPost(p)));
  return histDays = Object.entries(by).map(([d, posts]) => { const mix = {W:0, G:0, M:0}; posts.forEach(x => ["W", "G", "M"].forEach(k => mix[k] += x.mix[k]));
    return {id:"h:" + d, date:d, hist:true, posts, mix, n:posts.length, items:[], pats:new Set(posts.flatMap(x => x.lines.flatMap(l => l.pats))), mono:posts.some(x => x.lines.length && x.lines.every(l => l.mod === "M"))}; });
}
const histText = (x, pat) => [...new Set(x.posts.flatMap(q => (pat === "cond" ? q.lines.filter(l => l.mod === "M") : q.lines.filter(l => l.pats.includes(pat))).map(l => l.name[0].toUpperCase() + l.name.slice(1) + (l.kg ? " " + plKg(l.kg) + " kg" : ""))))].slice(0, 4).join(" · ");

// Best single set per lift: heaviest, then most reps.
const H_LIFTS = [["Deadlift", /^deadlifts?$/], ["Back Squat", /^back squats?$/], ["Front Squat", /^front squats?$/], ["Overhead Squat", /^overhead squats?$/], ["Bench Press", /^bench press(es)?$/], ["Strict Press", /^(shoulder|strict) press(es)?$/], ["Push Press", /^push press(es)?$/], ["Push Jerk", /^push jerks?$/],
  ["Power Clean", /^power cleans?$/], ["Squat Clean", /^(squat )?cleans?$/], ["Clean & Jerk", /^(power )?clean & jerks?$/], ["Power Snatch", /^power snatch(es)?$/], ["Squat Snatch", /^(squat )?snatch(es)?$/], ["Thruster", /^thrusters?$/]];
function histRecords(){
  return H_LIFTS.map(([n, re]) => { let b = null;
    histSessions().forEach(x => x.posts.forEach(q => { if (!q.p.rx && !q.sets) return; q.lines.forEach(l => { if (l.kg && re.test(l.name) && (!b || l.kg > b.kg || (l.kg === b.kg && l.reps > b.reps))) b = {n, kg:l.kg, reps:l.reps, date:x.date, id:x.id}; }); }));
    return b; }).filter(Boolean);
}
const histDate = d => ddmm(d) + "." + d.slice(0, 4);
function renderHistDay(id){
  const x = histSessions().find(q => q.id === id); if (!x) return renderHome();
  return `<section class="screen"><header class="head"><div style="flex-direction:row;align-items:center;gap:12px"><button class="icon-btn" data-act="go" data-v="${esc(S.detBack || "home")}" aria-label="Wróć">${BACK}</button><h1 class="title" style="font-size:28px">${histDate(x.date)}</h1></div></header>
    <p class="kicker" style="margin-top:-8px">${esc(DAYS[parseYmd(x.date).getDay()])} · BTWB</p>
    ${x.posts.map(({p}) => `<section class="sec"><div class="card hp"><h2>${esc(p.w)}</h2><p class="hp-r"><b>${esc(p.r || "Zrobione")}</b><span>${p.rx ? "Rx'd" : "Modified"}</span></p><p class="hp-t">${esc(p.t)}</p>${p.n ? `<p class="hp-n">${esc(p.n)}</p>` : ""}</div></section>`).join("")}</section>`;
}
// Exercise history: earlier results with this exercise.
function histExHtml(id){
  const rows = histSessions().flatMap(x => x.posts.filter(q => q.lines.some(l => l.ex === id)).map(q => ({x, q, l:q.lines.filter(l => l.ex === id).sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0]}))).sort((a, b) => b.x.date.localeCompare(a.x.date));
  if (!rows.length) return "";
  return `<section class="sec"><h2 class="sec-h">Z BTWB · ${rows.length}</h2><div class="card">${rows.slice(0, 60).map(({x, q, l}) => `<button class="row" data-act="done-det" data-id="${x.id}"><span class="main"><span class="name">${esc(l.kg ? plKg(l.kg) + " kg" + (q.sets ? " × " + l.reps : "") : q.p.r || "Zrobione")}</span><span class="sub">${histDate(x.date)} · ${esc(q.p.w)}</span></span>${CHEV}</button>`).join("")}</div></section>`;
}
function importHist(file){
  const r = new FileReader();
  r.onload = () => { try { const list = readBtwb(String(r.result)); if (!list.length) throw new Error("plik jest pusty"); saveHist(list); S.notice = "Wczytano " + list.length + " " + plural(list.length, "trening", "treningi", "treningów") + " z BTWB."; S.covR = "all"; S.covEnd = null; go("coverage"); }
    catch(e){ S.notice = "Nie udało się wczytać: " + e.message; render(); } };
  r.readAsText(file);
}
