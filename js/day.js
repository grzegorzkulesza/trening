"use strict";
/* ---------- a day: its name, target and quick changes ---------- */
// "5 RFT", "AMRAP 15", "7 × 2": the format the way it goes on a whiteboard.
const nb = t => String(t).replace(/ × /g, "\u00a0×\u00a0").replace(/(\d) (m|min|cal|RFT)\b/g, "$1\u00a0$2");
function shortFmt(fmt, its){ return nb(shortFmtRaw(fmt, its)); }
function shortFmtRaw(fmt, its){
  const raw = String(fmt || "").split(" · ")[0]; let m;
  if ((m = raw.match(/^(\d+)(?:-\1)+$/))) return raw.split("-").length + " × " + m[1];
  if ((m = raw.match(/(AMRAP|EMOM)\s*(\d+)/i))) return m[1].toUpperCase() + " " + m[2];
  if ((m = raw.match(/^(\d+) rounds,? not for time/i))) return m[1] + " rounds";
  if ((m = raw.match(/^(\d+) rounds for time/i))) return m[1] + " RFT";
  if ((m = raw.match(/^([\d-]+) for time/i))) return m[1];
  if ((m = raw.match(/^(\d+) intervals/i))) return m[1] + " intervals";
  if (/^steady/i.test(raw)){ const n = its && its[0] ? exOf(its[0].ex).name : "Steady"; return (/^steady/i.test(n) ? n : "Steady " + n) + (its && its[0] ? " " + its[0].reps + " min" : ""); }
  if (/^for time/i.test(raw) && its && its.length === 1) return exOf(its[0].ex).name;
  return raw;
}
// A workout is called by what it is, not by a category: "Front Squat 7 × 2", "Row 10 × 250 m", "5 RFT".
function wodTitle(b, items){
  const p = b.parts[0], its = (items || []).filter(it => (it.part || 0) === 0), k = fmtKind(p.fmt).k;
  // Parts that all start with the same lift are called by it.
  if (k === "part"){ const a = b.parts.map((_, i) => ((items || []).find(it => (it.part || 0) === i) || {}).ex); return (a[0] && a.every(x => x === a[0]) ? exOf(a[0]).name + ", " : "") + b.parts.length + " części"; }
  const f = shortFmt(p.fmt, its), one = its.length === 1 ? exOf(its[0].ex).name : "";
  if (one && k === "max") return one + " max";
  return one && (k === "load" || k === "intervals") ? one + " " + f : f;
}
const sessTitle = s => s.block ? wodTitle(s.block, s.items) : s.kind === "cond" && s.items && s.items[0] ? exOf(s.items[0].ex).name : s.kind === "strength" ? "Circuit" : "Mobility";

/* Target: an honest range for this workout, from the work in it and his own pace in recent workouts. */
const REP_SEC = {burpee:4.5, pushup:2.5, "knee-pushup":2.2, "pushup-negative":5, "ring-row":2.5, "pullup-negative":8, "neg-chinup":8, pullup:4, "band-pullup":4, "abmat-situp":2.7, situp:2.7, "v-up":2.7, "hollow-rock":1.8,
  "box-jump":3.5, "double-under":1, "single-under":.6, "air-squat":2, lunge:2.2, "rev-lunge":2.2, bss:3, "kb-swing":1.9, "kb-swing-am":2.3, "kb-clean-press":5};
function workSec(it){
  const e = exOf(it.ex), n = it.reps * (e.side ? 2 : 1);
  if (e.minutes) return n * 60; if (e.timed) return n; if (e.dist) return n * 1.2;
  if (e.m) return n * (/^run/.test(it.ex) ? .4 : .29); if (e.cal) return n * 4;
  return n * (REP_SEC[EX_ALIAS[it.ex] || it.ex] || (e.bb ? 4 : 3));
}
const roundSec = its => its.reduce((a, it) => a + workSec(it), 0) + (its.length > 1 ? its.length * 8 : 0);
function partSec(fmt, its){
  const n = +(String(fmt).match(/^(\d+) rounds/) || [])[1] || 1, sch = (String(fmt).match(/^(\d+(?:-\d+)+) for time/) || [])[1];
  if (sch){ const a = sch.split("-").map(Number), sum = a.reduce((x, y) => x + y, 0); return its.reduce((x, it) => x + workSec(it), 0) * sum / a[0] + a.length * its.length * 8; }
  return roundSec(its) * n;
}
// How his real times compare with the plain estimate: the median of recent workouts.
function myPace(){
  const from = addDays(today(), -84), q = [];
  for (const x of trainedSessions()){
    if (!x.block || x.date < from) continue;
    const its = (x.items || []).filter(it => (it.part || 0) === 0), k = scoreType(x), sc = x.score || {}, r = roundSec(its); if (!k || !its.length || !r) continue;
    if ((k.k === "fortime" || k.k === "ftornot") && sc.time && its.length > 1) q.push(sc.time / partSec(x.block.parts[0].fmt, its));
    if (k.k === "amrap" && sc.rounds) q.push(k.min * 60 / (r * (sc.rounds + .4)));
  }
  if (q.length < 3) return 1.15;
  q.sort((a, b) => a - b); return Math.max(.75, Math.min(1.7, q[q.length >> 1]));
}
function goalText(b, items){
  if (!b || !b.parts) return "";
  if (b.target) return b.target;
  const p = b.parts[0], its = (items || []).filter(it => (it.part || 0) === 0), k = fmtKind(p.fmt); if (!its.length) return "";
  const r15 = s => mmss(Math.round(s / 15) * 15);
  if (k.k === "fortime" || k.k === "ftornot"){ if (its.length < 2) return ""; const e = partSec(p.fmt, its) * myPace(); return r15(e * .93) + "–" + r15(e * 1.08); }
  if (k.k === "amrap"){ const n = k.min * 60 / (roundSec(its) * myPace()), lo = Math.max(1, Math.floor(n * .95)), hi = Math.max(lo + 1, Math.ceil(n * 1.02)); return lo + "–" + hi + " " + plural(hi, "runda", "rundy", "rund"); }
  if (k.k === "load") return "Zapas 1–2 powtórzeń";
  if (k.k === "emom") return "Praca do 40 s w każdej minucie";
  if (k.k === "intervals" && its.length === 1 && exOf(its[0].ex).m) return "Równe odcinki, ±3\u00a0s";
  if (k.k === "steady") return "Równe tempo, możesz rozmawiać";
  return "";
}
// The closest earlier result: the same workout in the app, else the same movements in the same kind of workout in BTWB.
const canonEx = id => ({"kb-swing-am":"kb-swing", situp:"abmat-situp", "knee-pushup":"pushup", "pushup-negative":"pushup", "bb-strict-press":"press"})[EX_ALIAS[id] || id] || EX_ALIAS[id] || id;
function closest(b, items, date){
  const sig = b.parts.map(p => p.fmt).join("|") + "#" + items.map(it => it.ex).join(",");
  const mine = trainedSessions().filter(x => x.date < date && sigOf(x) === sig && scoreText(x)).sort((a, z) => z.date.localeCompare(a.date))[0];
  if (mine) return {id:mine.id, date:mine.date, text:scoreText(mine)};
  const its = items.filter(it => (it.part || 0) === 0), want = [...new Set(its.map(it => canonEx(it.ex)))].sort().join(), k = fmtKind(b.parts[0].fmt).k;
  if (its.length < 2) return null;
  const re = k === "amrap" ? /^AMRAP/ : k === "fortime" || k === "ftornot" ? /RFT|^FT|^[\d-]+:/ : null; if (!re) return null;
  const hit = histSessions().flatMap(x => x.posts.map(q => ({x, q}))).filter(({q}) => re.test(q.p.w) && q.lines.length && q.lines.every(l => l.ex) && [...new Set(q.lines.map(l => canonEx(l.ex)))].sort().join() === want).pop();
  return hit ? {id:hit.x.id, date:hit.x.date, text:hit.q.p.r.split(" | ")[0], name:hit.q.p.w.split(":")[0]} : null;
}
function goalHtml(b, items, date){
  const g = goalText(b, items), c = closest(b, items, date);
  return `${g ? `<p class="goal"><small>Cel</small><b>${esc(g)}</b></p>` : ""}${c ? `<button class="goal-was" data-act="done-det" data-id="${esc(c.id)}">${c.name ? "Podobny " + esc(c.name) : "Ostatnio"}: <b>${esc(c.text)}</b>, ${c.date.slice(0, 4) === today().slice(0, 4) ? ddmm(c.date) : histDate(c.date)}</button>` : ""}${b.why ? `<p class="why">${esc(b.why)}</p>` : ""}`;
}

/* Quick changes of one day: he picks a ready option, the coach reworks that workout and leaves the rest of the week. */
const ADAPT = {
  t10:{l:"10 min", ask:"Ma dziś tylko 10 minut na sam trening. Ułóż wersję, która mieści się w 10 minutach i zachowuje bodziec tego dnia."},
  t15:{l:"15 min", ask:"Ma dziś tylko 15 minut na sam trening. Ułóż wersję, która mieści się w 15 minutach i zachowuje bodziec tego dnia."},
  t20:{l:"20 min", ask:"Ma dziś 20 minut na sam trening. Dopasuj trening do 20 minut i zachowaj bodziec tego dnia."},
  bark:{l:"Bark", body:"bark", ask:"Boli go bark. Bez pracy nad głową, bez zwisu, pompek i ciężkiego trzymania z przodu; zostaw to, co barku nie obciąża."},
  plecy:{l:"Lędźwie", body:"lędźwie", ask:"Bolą go lędźwie. Bez ciągów z ziemi, swingów, przysiadów ze sztangą, wiosła i mocnego zginania tułowia."},
  kolano:{l:"Kolano", body:"kolano", ask:"Boli go kolano. Bez głębokich przysiadów, wykroków, skoków i skakanki."},
  reka:{l:"Nadgarstek, łokieć", body:"nadgarstek albo łokieć", ask:"Boli go nadgarstek albo łokieć. Bez podporu na dłoniach, front rack, wyciskania i mocnego chwytu."},
  lzej:{l:"Słabszy dzień", ask:"Ma słabszy dzień (sen, stres, zmęczenie). Ten sam kierunek, wyraźnie lżej: mniejsza objętość albo ciężar, wysiłek najwyżej 2–3."},
  mocniej:{l:"Mam siłę", ask:"Czuje się dziś mocny. Podnieś wymagania o jeden krok (ciężar albo objętość), bez łamania zasad bloku i tak, żeby jutrzejszy trening nie ucierpiał."},
  inny:{l:"Coś innego", ask:"Nie ma dziś ochoty na ten trening. Ułóż inny o podobnym bodźcu i obciążeniu, z innymi ćwiczeniami, pasujący do dni przed i po."}
};
const adaptOf = date => (S.profile && S.profile.adapt || {})[date] || null;
function refreshDay(date){
  const s = Object.values(S.sessions).find(x => x.v === 2 && x.date === date && x.status !== "done" && x.block);
  if (s && date === today()){ const fresh = buildSession(s.kind); if (fresh && fresh.block){ Object.assign(s, {items:fresh.items, block:fresh.block, score:{}, pfmt:{}}); commitSession(s); } }
}
const Adapter = {
  prompt(date, a){
    const b = blockDay(date), cur = {date, type:b.type, effort:b.effort, min:b.min, parts:b.parts.map(p => ({fmt:p.fmt, items:p.items.map(([id, load, reps]) => [id[0] === "@" ? (slotByKey(id.slice(1)) || {}).ex || SLOT_EX[id.slice(1)] : id, load, reps])}))};
    const near = []; for (let i = 1; i <= 3; i++){ const d = addDays(date, i), n = blockDay(d); if (n) near.push(d + ": " + n.parts.map(p => p.fmt + ": " + p.items.map(([id]) => id).join(", ")).join(" | ")); }
    return PAT_RULES + "\nOSTATNIE TRENINGI:\n" + Planner.history().split("\n").slice(-10).join("\n") + "\n\nNASTĘPNE DNI (zostają bez zmian):\n" + (near.join("\n") || "wolne") +
      "\n\nDOSTĘPNE ĆWICZENIA (tylko te id):\n" + Planner.catalog() + "\n\nPLAN NA " + date + ":\n" + JSON.stringify(cur) +
      "\n\nZADANIE: zmień tylko ten jeden dzień. " + a.ask + (noEqOn(date) ? " Trenuje bez sprzętu: tylko podłoga." : "") + "\n" + FMT_RULES +
      `\nOdpowiedz wyłącznie JSON-em:\n{"days":[{"date":"${date}","type":"${b.type}","effort":3,"min":14,"target":"…","why":"…","parts":[{"fmt":"AMRAP 14 min","items":[["ring-row","bw",10]]}]}]}`;
  },
  async run(date, key){
    const a = ADAPT[key]; if (!a || S.adapting) return;
    if (!Sync.url){ S.adaptErr = "Połącz arkusz w ustawieniach, bez niego trener nie zmieni treningu."; render(); return; }
    S.adapting = date; S.adaptErr = null; render();
    try {
      const out = await Planner.ask(this.prompt(date, a), "low", 150000), d = (out.days || [])[0] || {};
      const day = Planner.readDay(d, date), was = blockDayRaw(date);
      if (blockKind(day) !== blockKind(was)) day.type = was.type;
      (S.profile.adapt || (S.profile.adapt = {}))[date] = {opt:key, day:{...day, rev:"a" + Date.now().toString(36)}};
      Object.keys(S.profile.adapt).forEach(k => { if (k < addDays(today(), -14)) delete S.profile.adapt[k]; });
      if (a.body) S.profile.body = {area:a.body, date:today()};
      commitProfile(); refreshDay(date);
    } catch(e){ S.adaptErr = e.name === "AbortError" ? "Trwa za długo. Spróbuj jeszcze raz." : "Nie udało się zmienić: " + e.message; }
    S.adapting = null; render();
  },
  reset(date){ if (S.profile.adapt) delete S.profile.adapt[date]; commitProfile(); refreshDay(date); render(); }
};
// Pain reported in the last 10 days, for the planner.
const bodyNote = () => { const b = S.profile.body; return b && b.date >= addDays(today(), -10) ? "\n\nZGŁOSIŁ BÓL: " + b.area + ", " + b.date + ". Przez najbliższy tydzień oszczędzaj to miejsce i wracaj do niego stopniowo." : ""; };
function changeSheetHtml(date){
  const ad = adaptOf(date), on = noEqOn(date), chips = (t, ks) => `<section class="sec"><h3 class="sec-h">${t}</h3><div class="chips">${ks.map(k => `<button class="pill ${ad && ad.opt === k ? "on" : ""}" data-act="adapt" data-k="${k}" data-date="${esc(date)}">${ADAPT[k].l}</button>`).join("")}</div></section>`;
  return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Zmień trening">${SHEET_X}<header><h2>Zmień trening</h2></header>
    ${chips("Mam tylko", ["t10", "t15", "t20"])}${chips("Czuję się", ["lzej", "mocniej", "inny"])}${chips("Boli", ["bark", "plecy", "kolano", "reka"])}
    <p class="note">Ostry, drętwiejący albo wracający ból: przerwij i idź do fizjoterapeuty.</p>
    <div class="card"><button class="row" data-act="noeq-menu" data-date="${esc(date)}"><span class="main"><span class="name">${on ? "Wróć do sprzętu" : "Bez sprzętu"}</span></span>${CHEV}</button>
      ${ad ? `<button class="row" data-act="adapt-reset" data-date="${esc(date)}"><span class="main"><span class="name">Wróć do planu</span></span>${CHEV}</button>` : ""}</div></div>`;
}
const adaptBar = date => S.adapting === date ? `<section class="verdict"><div class="wait"><i></i><p class="t" style="margin:0">Trener zmienia trening…</p></div></section>` : S.adaptErr ? `<p class="banner">${esc(S.adaptErr)}</p>` : "";

// The workout screen is copied onto the whiteboard and he trains without the phone, so the only thing left to do is to finish it.
const nowBtns = (date, kind) => `<button class="btn" data-act="note-now" data-kind="${kind}">Zrobione</button><button class="btn outline" data-act="move" data-date="${esc(date)}">Przenieś</button>`;
