"use strict";
/* ---------- weight and waist, test trends ----------
   Once a month Start asks for weight (profile.weight) and waist (profile.health.m). They are only stored: on the phone and in his sheet (tab "Pomiary"),
   never in the repository, and nothing in the app is drawn or concluded from them. Weight also feeds the strength points. Below are the trends of tests, for the coach. */
const H = () => S.profile.health || (S.profile.health = {m:[], h:null});
const hRow = d => H().m.find(x => x.d === d) || null;
const numPl = (v, dig = 1) => String(Math.round(v * 10 ** dig) / 10 ** dig).replace(".", ",");
const kgOn = d => ((S.profile.weight || []).find(w => w.d === d) || {}).kg;

/* Every measured thing as [{d, v, t}]. dir: 1 = more is better, -1 = less is better, 0 = not judged. min: the smallest change worth calling one. */
const testSeries = n => { const t = TESTS.find(x => x.n === n); return testResults(t).filter(r => r.val != null).map(r => ({d:r.date, v:r.val, id:r.id})); };
const areaSeries = id => { const c = AREAS.find(a => a.id === id), rows = pointResults().filter(r => c.ex.includes(r.ex)); return [...new Set(rows.map(r => r.date))].map(d => ({d, v:toLv(bestAt(rows, d).v)})); };
const METRICS = [
  {id:"squat", n:"Squat", u:" pkt", dir:1, min:2, get:() => areaSeries("squat")},
  {id:"hinge", n:"Hinge", u:" pkt", dir:1, min:2, get:() => areaSeries("hinge")},
  {id:"press", n:"Press", u:" pkt", dir:1, min:2, get:() => areaSeries("press")},
  {id:"row2k", n:"Row 2000 m", dir:-1, min:5, f:v => fmtTime(v), df:v => v + " s", get:() => seriesRow().map(r => ({d:r.d, v:Math.round(1 / r.v)}))},
  {id:"row30", n:"Row 30 min", u:" m", dir:1, min:75, dig:0, get:() => testSeries("Row 30 min")},
  {id:"row250", n:"Row 10 × 250 m", dir:-1, min:1, f:v => fmtTime(v), df:v => v + " s", get:() => testSeries("Row 10 × 250 m")},
  {id:"pullup", n:"Pull-up", u:" reps", dir:1, min:1, get:() => testSeries("Pull-up strict")},
  {id:"pushup", n:"Push-up", u:" reps", dir:1, min:2, get:() => testSeries("Push-up max")},
  {id:"hang", n:"Dead Hang", u:" s", dir:1, min:5, get:() => testSeries("Dead Hang")},
  {id:"du", n:"Double Unders", u:"", dir:1, min:5, get:() => testSeries("Double Unders")},
  {id:"knee", n:"Knee-to-wall", u:" cm", dir:1, min:1, get:() => testSeries("Knee-to-wall")}
];
/* How to measure, for everything that is easy to do differently each time. Waist: NICE and NHS; ankle: weight-bearing lunge test. */
const HOW_TO = {
  "knee-wall":["Boso, przodem do ściany, palce skierowane prosto na nią.", "Dotknij kolanem ściany, nie odrywając pięty.", "Odsuwaj stopę po trochu, aż kolano ledwo sięga, a pięta dalej leży.", "Zmierz od dużego palca do ściany. Zrób obie nogi, wpisz mniejszą liczbę."],
  "dead-hang":["Pełny zwis na prostych rękach, nachwyt na szerokość barków, bez pasków.", "Zdejmij stopy ze skrzyni i włącz stoper.", "Koniec, gdy puści chwyt albo dotkniesz stopą."],
  "double-under":["Po rozgrzewce, 3 próby z przerwą ok. minuty.", "Licz tylko double unders z rzędu. Pojedynczy skok albo zahaczenie kończy próbę.", "Wpisz najlepszą próbę."],
  pushup:["Klatka do podłogi, na górze proste ręce, ciało w jednej linii.", "Bez odpoczynku na podłodze. Koniec, gdy sypie się pozycja."],
  pullup:["Każde powtórzenie z pełnego zwisu, broda nad drążek, bez bujania i gumy.", "Koniec, gdy broda nie dojdzie nad drążek."]
};
const howList = k => HOW_TO[k] ? HOW_TO[k].length === 1 ? `<p class="how-1">${HOW_TO[k][0]}</p>` : `<ol class="how-steps">${HOW_TO[k].map(x => `<li>${x}</li>`).join("")}</ol>` : "";
const metric = id => METRICS.find(m => m.id === id);
const mText = (m, r) => r.t || (m.f ? m.f(r.v) : numPl(r.v, m.dig ?? 1) + m.u);
const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/* The trend of a window: the median of the slopes between all pairs of results (Theil–Sen), so one odd day cannot turn it.
   A direction needs 3 results, a change bigger than the usual scatter (min) and most pairs agreeing with it; anything else stands still. */
function trendOf(m, all, days){
  const from = addDays(today(), -days), a = all.filter(r => r.d >= from && r.d <= today()); if (a.length < 3) return {a, n:a.length};
  const x = a.map(r => daysApart(a[0].d, r.d)), sl = []; let agree = 0, pairs = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (x[j] > x[i]){ sl.push((a[j].v - a[i].v) / (x[j] - x[i])); pairs++; agree += Math.sign(a[j].v - a[i].v); }
  if (!sl.length) return {a, n:a.length};
  const k = median(sl), b = median(a.map((r, i) => r.v - k * x[i])), ch = k * x[x.length - 1], real = Math.abs(ch) >= m.min && Math.abs(agree) / pairs >= .4 && Math.sign(agree) === Math.sign(ch);
  return {a, n:a.length, k, b, ch, dir:real ? Math.sign(ch) : 0, days};
}
// Three months where there is enough, otherwise twelve (tests come back every 6–8 weeks).
const trendNow = (m, all = m.get()) => { const t = trendOf(m, all, 91); return t.n >= 3 ? t : trendOf(m, all, 365); };
const verdict = (m, t) => t.n < 3 ? "early" : !t.dir ? "flat" : !m.dir ? "move" : t.dir === m.dir ? "up" : "down";
const chText = (m, t) => { const v = m.f ? Math.round(Math.abs(t.ch)) : Math.abs(t.ch); return (t.ch > 0 ? "+" : "−") + (m.df ? m.df(Math.round(v)) : numPl(v, 0) + m.u); };

// Where the tape goes: halfway between the last rib and the hip bone.
// One side of the body, mirrored for the other.
const WAIST_SIDE = `<path class="b" d="M296 40V68C295 80 285 86 270 93L220 118C190 124 170 135 155 156C138 180 131 205 131 240C131 262 134 275 128 298C122 330 124 360 118 390C105 430 101 470 100 510C97 555 100 590 98 620C102 655 98 675 95 712C95 740 115 760 150 782C165 784 162 772 140 752C132 738 138 722 142 712M196 240C195 268 206 290 218 305C230 318 240 318 248 317M208 283C206 310 207 340 205 353C195 375 192 395 192 412C185 450 181 505 165 558C160 590 148 610 146 632C148 650 160 665 168 690C172 705 175 725 172 740C160 745 150 735 147 712L141 693M212 335C222 365 226 390 226 440C224 480 214 500 214 523C213 550 207 565 205 590C195 650 190 700 189 771C230 787 295 790 341 778L348 720H352M194 773L201 825"/>
    <path class="r" d="M246 132C270 136 300 138 321 146M341 150Q351 162 362 150M240 313C265 322 295 318 321 309M246 287Q250 297 261 292M343 339C330 345 310 385 290 398C275 408 265 410 244 411M234 531C248 535 262 545 268 558"/>`;
const WAIST_PIC = `<svg class="wa-p" viewBox="0 0 342 274" role="img" aria-label="Miarka w połowie między dołem żeber a górą kości biodrowej">
  <g transform="translate(-27 -10) scale(.34)">
    <g>${WAIST_SIDE}</g>
    <g transform="matrix(-1 0 0 1 704 0)">${WAIST_SIDE}</g>
    <path class="b" d="M212 564C260 586 440 586 494 561"/>
    <path class="t" d="M219 452C290 470 420 468 485 451"/>
    <path class="r" d="M347 494C352 489 360 493 356 500Q353 505 350 503"/>
  </g>
  <path class="g" d="M130 130h70M145 171h55M188 133v13M188 168v-13M184 137l4-4 4 4M184 142l4 4 4-4M184 159l4-4 4 4M184 164l4 4 4-4"/>
  <text x="208" y="135">dół żeber</text><text x="208" y="156" class="m">tu miarka</text><text x="208" y="176">kość biodrowa</text></svg>`;

/* ---------- weight and waist, once a month ----------
   From the first Sunday of a month Start shows the tape until there is a new waist. The same screen is always open in Progres,
   with the current values on top and every earlier reading below; a reading is corrected by tapping it. */
const MONTH_FROM = "2026-12-30";
// The first one started on a Wednesday; a first Sunday closer than three weeks to it is skipped.
const isMonthDay = d => d === MONTH_FROM || (daysApart(MONTH_FROM, d) > 20 && parseYmd(d).getDay() === 0 && +d.slice(8) <= 7);
function monthKey(){ let d = today(); while (d >= MONTH_FROM && !isMonthDay(d)) d = addDays(d, -1); return d >= MONTH_FROM ? d : null; }
const MZ = {weight:[40, 200], waist:[50, 200]};
const mzParse = (k, t) => { t = String(t || "").trim(); if (!t) return null; const v = /^\d+(?:[.,]\d+)?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN, [lo, hi] = MZ[k]; return v >= lo && v <= hi ? Math.round(v * 10) / 10 : NaN; };
const waists = () => H().m.filter(x => x.waist != null);
const monthDue = () => { const k = monthKey(); return k && !waists().some(x => x.d >= addDays(k, -20)) ? k : null; };
// While it waits: a tape measure across the top of today's screen. It rolls out once per opening of the app and stops at the last waist, marked in orange.
function monthBanner(){
  const k = monthDue(); if (!k) return "";
  const w = (waists().slice(-1)[0] || {}).waist, mid = w ? Math.round(w) : 15, X = c => 215 + (c - (w || 15)) * 30, out = !S.tapeOut; S.tapeOut = true;
  const cm = [...Array(24)].map((_, i) => mid - 12 + i).map(c => `<path d="M${X(c)} 0v18M${X(c) + 15} 0v12${[3, 6, 9, 12, 18, 21, 24, 27].map(t => `M${X(c) + t} 0v7`).join("")}"/>${c > 0 ? `<text x="${X(c)}" y="36" text-anchor="middle">${c}</text>` : ""}`).join("");
  return `<button class="tape" data-act="mo-open"><svg class="${out ? "out" : ""}" viewBox="0 0 430 40" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${cm}${w ? `<rect x="212" y="0" width="6" height="20"/>` : ""}</svg><b>Zmierz wagę i talię</b></button>`;
}
const waistSheetHtml = () => `<div class="sheet scale-sheet" role="dialog" aria-modal="true" aria-label="Jak mierzyć talię">${SHEET_X}<header class="as-head"><h2>Jak mierzyć talię</h2></header>${WAIST_PIC}</div>`;
function openMeasure(from){ S.mz = {d:today(), from, txt:{}}; go("monthly"); }
const readings = () => [...new Set((S.profile.weight || []).map(w => w.d).concat(waists().map(x => x.d)))].sort().reverse().map(d => ({d, weight:kgOn(d) ?? null, waist:(hRow(d) || {}).waist ?? null}));
// Today: the current values, empty when it is time to measure. An earlier day: that reading, to be corrected.
function mzShown(){
  const z = S.mz, R = readings(), own = R.find(x => x.d === z.d); if (z.d !== today()) return own || {};
  const last = k => (R.find(x => x[k] != null) || {})[k] ?? null, was = {weight:last("weight"), waist:last("waist")}; return own && own.waist != null ? own : monthDue() ? {hint:was} : was;
}
function renderMonthly(){
  const z = S.mz, v = mzShown(), h = v.hint || {}, past = z.d !== today();
  const num = (k, n, u) => `<label class="mz"><b>${n}</b><span><input data-mv="${k}" inputmode="decimal" autocomplete="off" maxlength="5" value="${esc(z.txt[k] ?? (v[k] == null ? "" : numPl(v[k])))}" placeholder="${h[k] == null ? "–" : numPl(h[k])}" aria-label="${n}"><small>${u}</small></span></label>`;
  const rows = past ? "" : readings().map(x => `<button class="mzr" data-act="mz-day" data-d="${x.d}"><span>${ddmm(x.d)}.${x.d.slice(0, 4)}</span><b>${x.weight == null ? "–" : numPl(x.weight) + " kg"}</b><b>${x.waist == null ? "–" : numPl(x.waist) + " cm"}</b></button>`).join("");
  return `<section class="screen">${past ? backHead(ddmm(z.d) + "." + z.d.slice(0, 4), "x").replace('data-act="go" data-v="x"', `data-act="mz-day" data-d="${today()}"`) : backHead("Waga i talia", z.from)}${num("weight", "Waga", "kg")}${num("waist", "Talia", "cm")}<button class="linkbtn wa-l" data-act="waist-how">Jak mierzyć talię</button><button class="btn mz-b" data-act="mo-save">Zapisz</button>${rows ? `<div class="mzr-l">${rows}</div>` : ""}</section>`;
}
function saveMonth(){
  const z = S.mz, was = mzShown(), past = z.d !== today(), o = {}; let bad = null;
  document.querySelectorAll("[data-mv]").forEach(i => { const k = i.dataset.mv, v = mzParse(k, i.value), no = Number.isNaN(v) || (v == null && !(past && was[k] == null)); i.closest(".mz").classList.toggle("bad", no); if (no) bad = bad || i; o[k] = v; });
  if (bad){ bad.focus(); return; }
  if (document.activeElement) document.activeElement.blur();   // iOS keeps the field focused after a tap on a button
  // The current values left as they were are not a new reading.
  if (o.weight !== (was.weight ?? null) || o.waist !== (was.waist ?? null)){
    const byDay = (a, b) => a.d.localeCompare(b.d), x = H();
    if (o.weight != null && kgOn(z.d) !== o.weight) S.profile.weight = (S.profile.weight || []).filter(w => w.d !== z.d).concat({d:z.d, kg:o.weight}).sort(byDay);
    if (o.waist != null) x.m = x.m.filter(q => q.d !== z.d).concat({...hRow(z.d), d:z.d, waist:o.waist}).sort(byDay);
    delete x.h; delete x.months; commitProfile();
  }
  if (z.from === "home"){ S.mz = null; go("home"); } else openMeasure(z.from);
}
document.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.mv; if (!k || !S.mz) return; S.mz.txt[k] = e.target.value; e.target.closest(".mz").classList.remove("bad"); });

/* What the coach reads. */
function trendsText(){
  const w = {up:"poprawia się", flat:"stoi", down:"pogarsza się", move:"zmienia się (bez oceny)", early:"za mało pomiarów na trend"};
  const a = METRICS.map(m => { const all = m.get(); if (!all.length) return ""; const t = trendNow(m, all), z = all[all.length - 1], v = verdict(m, t); return "- " + m.n + ": " + mText(m, z) + " (" + z.d + ")" + "; " + w[v] + (t.dir ? ", " + chText(m, t) + " w " + (t.days > 100 ? 12 : 3) + " mies." : "") + ", pomiarów: " + t.n; }).filter(Boolean);
  return a.length ? "\n\nTRENDY (policzone przez aplikację; pojedyncze wahania pomijaj, wnioski wyciągaj tylko z kierunku):\n" + a.join("\n") : "";
}
