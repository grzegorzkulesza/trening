"use strict";
/* ---------- waist, weight and trends ----------
   Once a month, on its first Sunday, the calendar asks for weight (profile.weight) and waist (profile.health.m), typed by hand and stored in the profile
   (phone and his sheet), never in the repository. Trends are always counted from the raw results, so they can be redone at any time. */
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
  {id:"knee", n:"Knee-to-wall", u:" cm", dir:1, min:1, get:() => testSeries("Knee-to-wall")},
  {id:"weight", n:"Waga", u:" kg", dir:0, min:1, man:1, get:() => (S.profile.weight || []).map(w => ({d:w.d, v:w.kg}))},
  {id:"waist", n:"Talia", u:" cm", dir:0, min:1.5, man:1, get:() => H().m.filter(x => x.waist != null).map(x => ({d:x.d, v:x.waist}))}
];
/* How to measure, for everything that is easy to do differently each time. Waist: NICE and NHS; ankle: weight-bearing lunge test. */
const HOW_TO = {
  waist:["Stań prosto, miarka na gołej skórze, poziomo dookoła.", "Zrób spokojny wydech i nie wciągaj brzucha.", "Miarka przylega, ale nie wciska się. Odczytaj."],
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
const chText = (m, t) => { const v = m.f ? Math.round(Math.abs(t.ch)) : Math.abs(t.ch); return (t.ch > 0 ? "+" : "−") + (m.df ? m.df(Math.round(v)) : numPl(v, m.man ? 1 : 0) + m.u); };

// Where the tape goes: halfway between the last rib and the hip bone.
const WAIST_PIC = `<svg class="wa-p" viewBox="0 0 342 214" role="img" aria-label="Miarka w połowie między dołem żeber a górą kości biodrowej">
  <path class="b" d="M46 0C50 40 62 62 62 96c0 30-16 48-20 82-1 12-2 24-2 36M174 0c-4 40-16 62-16 96 0 30 16 48 20 82 1 12 2 24 2 36"/>
  <path class="r" d="M110 14C92 20 78 36 69 56M110 14c18 6 32 22 41 42M110 34C98 38 88 46 80 58M110 34c12 4 22 12 30 24"/>
  <path class="r" d="M50 150c14-14 34-10 46 8M170 150c-14-14-34-10-46 8"/><circle cx="110" cy="116" r="3" class="n"/>
  <path class="t" d="M61 101c24 8 74 8 98 0"/>
  <path class="g" d="M156 58h44M174 143h26M190 62v32M190 139v-32M186 66l4-5 4 5M186 90l4 5 4-5M186 111l4-5 4 5M186 135l4 5 4-5"/>
  <text x="208" y="63">dół żeber</text><text x="208" y="106" class="m">tu miarka</text><text x="208" y="148">kość biodrowa</text></svg>`;

/* ---------- level and body fat in one chart ----------
   The line belongs to the header: the number and the animal above are its last point, so it has no label of its own. Under the finger the header shows that day,
   the date runs along the axis, and on release everything is back to today (scrub.js, "b"). Fat has its own lane on the same axis. */
function bodyChart(){
  const from = addDays(today(), -365), t = today(), F = H().m.filter(x => x.waist && x.d >= from && fatOf(x.waist) != null).map(x => ({d:x.d, v:fatOf(x.waist)}));
  const L = overallSeries(levelHistory()).filter(p => p.n >= 3 && p.date >= from).map(p => ({d:p.date, v:p.level})); if (!L.length || (L.length < 2 && !F.length)) return "";
  const last = (a, d) => a.filter(p => p.d <= d).slice(-1)[0], d0 = F.length && F[0].d < L[0].d ? F[0].d : L[0].d, all = Math.max(7, daysApart(d0, t)), f = n => n.toFixed(1), X = d => 6 + daysApart(d0, d) / all * 330;
  const lane = (a, least, top, h) => { const v = a.map(p => p.v), hi = Math.max(...v), lo = Math.min(...v), sp = Math.max(least, hi - lo), mid = (hi + lo) / 2; return x => top + h / 2 - (x - mid) / sp * h; };
  const YL = lane(L, 8, 8, 92), YF = F.length ? lane(F, 4, 172, 38) : null, zl = L[L.length - 1], zf = F[F.length - 1], Lt = zl.d < t ? L.concat({d:t, v:zl.v}) : L, base = F.length ? 218 : 108, ax = base + 22;
  const line = (a, Y) => a.length > 1 ? `<polyline points="${a.map(q => f(X(q.d)) + "," + f(Y(q.v))).join(" ")}"/>` : "", dot = (d, y, r) => `<circle cx="${f(X(d))}" cy="${f(y)}" r="${r}" class="l"/>`, ok = v => "ok. " + fatText(v);
  const p = [...new Set(Lt.concat(F).map(p => p.d))].sort().map(d => { const l = last(L, d) || L[0], b = last(F, d); return [+f(X(d)), +f(YL(l.v)), d === t ? "dziś" : ddmm(d), l.v, b ? +f(YF(b.v)) : null, b ? ok(b.v) : "–"]; });
  return `<div class="wd bo"><output class="scr-o" hidden></output><svg data-scr="${esc(JSON.stringify({k:"b", base, now:zl.v, p}))}" viewBox="0 0 342 ${ax + 4}" role="img" aria-label="Poziom od ${L[0].v} do ${zl.v}${F.length ? `. Tłuszcz od około ${fatText(F[0].v)} do około ${fatText(zf.v)}` : ""}">
    ${line(Lt, YL)}<text x="${f(X(L[0].d) + 9)}" y="${f(YL(L[0].v) + 5)}" class="n ax">${L[0].v}</text>${dot(t, YL(zl.v), 6)}
    ${F.length ? `<line x1="0" x2="342" y1="122" y2="122"/><text x="0" y="154" class="h">Tłuszcz</text><text x="342" y="156" text-anchor="end" class="v" data-t="${ok(zf.v)}">${ok(zf.v)}</text>${line(F, YF)}${F.map(q => dot(q.d, YF(q.v), q === zf ? 6 : 4)).join("")}` : ""}
    <g class="ax"><text x="0" y="${ax}" class="n">${ddmm(d0)}</text><text x="342" y="${ax}" text-anchor="end" class="n">dziś</text></g></svg></div>`;
}

/* ---------- the month ----------
   From the first Sunday of a month Start asks for weight and waist until they are typed in. The coach answers with what the month gave. No tasks, no habits to keep.
   profile.health.months: [{k: that Sunday, at: day measured, title, text}] */
const MONTH_FROM = "2026-12-30";
// The first one started on a Wednesday; a first Sunday closer than three weeks to it is skipped.
const isMonthDay = d => d === MONTH_FROM || (daysApart(MONTH_FROM, d) > 20 && parseYmd(d).getDay() === 0 && +d.slice(8) <= 7);
/* Body fat from waist and height: relative fat mass for men (Woolcott, Bergman, Sci Rep 2018), 64 − 20 × height / waist. An estimate: good for the direction, not for the exact number. */
const fatOf = cm => H().h && cm ? 64 - 20 * H().h / cm : null;
const fatText = v => Math.round(v) + "%";
const months = () => H().months || (H().months = []);
const monthOf = k => months().find(m => m.k === k) || null;
const monthBefore = k => months().filter(m => m.k < k).slice(-1)[0] || null;
function monthKey(){ let d = today(); while (d >= MONTH_FROM && !isMonthDay(d)) d = addDays(d, -1); return d >= MONTH_FROM ? d : null; }
const MZ = {weight:[40, 200], waist:[50, 200], h:[120, 230]};
const mzParse = (k, t) => { t = String(t || "").trim(); if (!t) return null; const v = /^\d+(?:[.,]\d+)?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN, [lo, hi] = MZ[k]; return v >= lo && v <= hi ? Math.round(v * 10) / 10 : NaN; };
const monthDue = () => { const k = monthKey(), m = k && monthOf(k); return k && !m ? k : null; };
// While it waits: a tape measure across the top of today's screen. It rolls out once per opening of the app and stops at the last waist, marked in orange.
function monthBanner(){
  const k = monthDue(); if (!k) return "";
  const p = monthBefore(k), w = p && (hRow(p.at) || {}).waist, mid = w ? Math.round(w) : 15, X = c => 215 + (c - (w || 15)) * 30, out = !S.tapeOut; S.tapeOut = true;
  const cm = [...Array(24)].map((_, i) => mid - 12 + i).map(c => `<path d="M${X(c)} 0v18M${X(c) + 15} 0v12${[3, 6, 9, 12, 18, 21, 24, 27].map(t => `M${X(c) + t} 0v7`).join("")}"/>${c > 0 ? `<text x="${X(c)}" y="36" text-anchor="middle">${c}</text>` : ""}`).join("");
  return `<button class="tape" data-act="mo-open" data-d="${k}"><svg class="${out ? "out" : ""}" viewBox="0 0 430 40" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${cm}${w ? `<rect x="212" y="0" width="6" height="20"/>` : ""}</svg><b>Zmierz wagę i talię</b></button>`;
}
// Afterwards it stays at its own day in the calendar.
function monthRow(sel){
  if (!isMonthDay(sel) || sel > today() || (sel === today() && monthDue() === sel)) return "";
  return `<button class="note-row" data-act="mo-open" data-d="${sel}"><span>Podsumowanie miesiąca</span>${CHEV}</button>`;
}
function openMonth(k){ const m = monthOf(k); S.mz = {k, txt:{}, edit:!m}; go("monthly"); if (m && !m.text) askMonth(k); }
function renderMonthly(){
  const z = S.mz, m = monthOf(z.k), p = monthBefore(z.k), head = backHead(MON_N[+z.k.slice(5, 7) - 1], "home");
  if (z.edit){
    const at = m ? m.at : null, v = {weight:at ? kgOn(at) : null, waist:at ? (hRow(at) || {}).waist : null};
    const num = (k, n, u) => `<label class="mz"><b>${n}</b><span><input data-mv="${k}" inputmode="decimal" autocomplete="off" maxlength="5" value="${esc(z.txt[k] ?? (v[k] == null ? "" : numPl(v[k])))}" placeholder="–" aria-label="${n}"><small>${u}</small></span></label>`;
    return `<section class="screen">${head}${num("weight", "Waga", "kg")}${H().h ? "" : num("h", "Wzrost", "cm")}${num("waist", "Talia", "cm")}${WAIST_PIC}${howList("waist")}<button class="btn mz-b" data-act="mo-save">Zapisz</button></section>`;
  }
  const w = kgOn(m.at), c = (hRow(m.at) || {}).waist, q = p && {w:kgOn(p.at), c:(hRow(p.at) || {}).waist};
  const val = (n, v, o, u) => v == null ? "" : `<div><b>${numPl(v)}<small>${u}</small></b><span>${n}${o == null ? "" : "<br>było " + numPl(o)}</span></div>`;
  return `<section class="screen">${head}<div class="mo-v">${val("Waga", w, q && q.w, "kg")}${val("Talia", c, q && q.c, "cm")}${fatOf(c) == null ? "" : `<div><b>${Math.round(fatOf(c))}<small>%</small></b><span>Tłuszcz, ok.${q && fatOf(q.c) != null ? "<br>było " + fatText(fatOf(q.c)) : ""}</span></div>`}</div>
    ${m.text ? `<div class="mo-t"><h2>${esc(m.title)}</h2><p>${esc(m.text)}</p></div>` : S.moFail ? `<button class="linkbtn" data-act="mo-ask">Trener nie odpowiedział. Spróbuj jeszcze raz</button>` : `<p class="note" role="status">Trener podsumowuje miesiąc…</p>`}
    <button class="linkbtn" data-act="mo-edit">Popraw wagę i talię</button></section>`;
}
function saveMonth(){
  const z = S.mz, o = {}; let bad = null;
  document.querySelectorAll("[data-mv]").forEach(i => { const v = mzParse(i.dataset.mv, i.value), no = v == null || Number.isNaN(v); i.closest(".mz").classList.toggle("bad", no); if (no) bad = bad || i; o[i.dataset.mv] = v; });
  if (bad){ bad.focus(); return; }
  if ("h" in o) H().h = o.h;
  const byDay = (a, b) => a.d.localeCompare(b.d), was = monthOf(z.k), d = was ? was.at : z.k === monthKey() ? today() : z.k, x = H();
  if (kgOn(d) !== o.weight) S.profile.weight = (S.profile.weight || []).filter(w => w.d !== d).concat({d, kg:o.weight}).sort(byDay);
  x.m = x.m.filter(q => q.d !== d).concat({...hRow(d), d, waist:o.waist}).sort(byDay);
  x.months = months().filter(m => m.k !== z.k).concat({k:z.k, at:d}).sort((a, b) => a.k.localeCompare(b.k));
  z.edit = false; if (document.activeElement) document.activeElement.blur(); commitProfile(); render();   // iOS keeps the field focused after a tap on a button
  window.scrollTo(0, 0); askMonth(z.k);
}
function monthPrompt(k){
  const m = monthOf(k), O = overallSeries(levelHistory()).filter(p => p.n >= 3), lvl = d => (O.filter(p => p.date <= d).slice(-1)[0] || {}).level, val = x => "waga " + (kgOn(x.at) ?? "?") + " kg, talia " + ((hRow(x.at) || {}).waist ?? "?") + " cm" + (fatOf((hRow(x.at) || {}).waist) == null ? "" : ", tłuszcz ok. " + fatText(fatOf(hRow(x.at).waist)) + " (szacunek z samej talii i wzrostu)") + ", poziom " + (lvl(x.at) ?? "?");
  const log = months().filter(x => x.k <= k).slice(-12).map(x => x.at + ": " + val(x)).join("\n");
  return Coach.mind() + "\n\nPODSUMOWANIE MIESIĄCA. Raz w miesiącu Grzegorz mierzy wagę i talię. Dotychczasowe miesiące (ostatni wiersz to teraz):\n" + log + `

Połącz to z treningami z ostatnich tygodni i zwróć wyłącznie JSON: {"title":"2–5 słów, co dał ten miesiąc","text":"2–3 zdania: co się realnie zmieniło w sile, kondycji i ciele, i co z tego wynika dla treningu","zeszyt":["jedno zdanie do Twojej pamięci"]}
- Pojedyncza zmiana wagi albo talii to zwykle wahanie. Przy mniej niż 3 pomiarach nie wyciągaj z nich wniosków, mów o treningach. Talia w dół przy tej samej wadze to dobry znak; waga w dół przy tej samej talii i słabnących ciężarach to zły.
- Nie zadawaj mu zadań ani nawyków do pilnowania i nie zakładaj, jak je albo śpi: tego nie wiesz. Uwaga o jedzeniu tylko wtedy, gdy wyraźnie wynika z co najmniej 3 pomiarów. Bez kalorii i diet.
- zeszyt: najwyżej jeden wpis i tylko, gdy to trwała wiedza; inaczej pusta lista. W text nie powtarzaj wartości, które widzi obok.`;
}
async function askMonth(k){
  if (S.moBusy) return; S.moBusy = true; S.moFail = false; let out = null; const at = (monthOf(k) || {}).at, set = o => { const m = monthOf(k); if (m) Object.assign(m, o); commitProfile(); };
  try {
    if (Sync.url) for (let i = 0; i < 2 && !out; i++){
      const j = await netJson(Sync.url, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify({sessions:[], claude:{prompt:monthPrompt(k), effort:"medium", model:COACH_MODEL}})}, 180000);
      const o = j && j.claude && !j.claude.error ? Coach.parse(j.claude.text) : null; if (o && o.text) out = o;
    }
  } catch(e){}
  S.moBusy = false;
  if (out){
    set({title:String(out.title || "").slice(0, 80), text:String(out.text).slice(0, 900)});
    const c = S.profile.coach || (S.profile.coach = {notes:[], n:0}); (Array.isArray(out.zeszyt) ? out.zeszyt : []).slice(0, 1).forEach(t => { t = String(t || "").trim().slice(0, 300); if (t && !c.notes.some(x => x.text === t)) c.notes.push({id:"z" + ++c.n, date:at, text:t}); }); commitProfile();
  } else S.moFail = true;
  if (S.view === "monthly" && S.mz && S.mz.k === k && !S.mz.edit) render();
}
document.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.mv; if (!k || !S.mz) return; S.mz.txt[k] = e.target.value; e.target.closest(".mz").classList.remove("bad"); });

/* What the coach reads. */
function trendsText(){
  const w = {up:"poprawia się", flat:"stoi", down:"pogarsza się", move:"zmienia się (bez oceny)", early:"za mało pomiarów na trend"};
  const a = METRICS.map(m => { const all = m.get(); if (!all.length) return ""; const t = trendNow(m, all), z = all[all.length - 1], v = verdict(m, t); return "- " + m.n + ": " + mText(m, z) + " (" + z.d + ")" + "; " + w[v] + (t.dir ? ", " + chText(m, t) + " w " + (t.days > 100 ? 12 : 3) + " mies." : "") + ", pomiarów: " + t.n; }).filter(Boolean);
  return a.length ? "\n\nTRENDY (policzone przez aplikację; pojedyncze wahania pomijaj, wnioski wyciągaj tylko z kierunku; waga i talia razem mówią, czy ubywa tłuszczu, czy mięśni; bez kalorii i diet):\n" + a.join("\n") : "";
}
