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
  waist:["Stań prosto, miarka na gołej skórze.", "Znajdź dół żeber i górę kości biodrowej. Mierz w połowie między nimi, zwykle tuż nad pępkiem.", "Zrób spokojny wydech. Nie wciągaj brzucha.", "Miarka jest poziomo, przylega, ale nie wciska się w skórę."],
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

/* ---------- the month: measure, one change, check ----------
   From the first Sunday of a month Start asks for weight and waist until they are typed in. The coach answers with what the month gave and three changes to
   choose from; he picks one, and a month later the first question is whether he kept it. So every measurement tests the change chosen before.
   profile.health.months: [{k: that Sunday, at: day measured, kept, title, text, opts, goal}] */
const MONTH_FROM = "2027-01-03", KEPT = {2:"Tak", 1:"Częściowo", 0:"Nie"};
const isMonthDay = d => d >= MONTH_FROM && parseYmd(d).getDay() === 0 && +d.slice(8) <= 7;
const months = () => H().months || (H().months = []);
const monthOf = k => months().find(m => m.k === k) || null;
const monthBefore = k => months().filter(m => m.k < k).slice(-1)[0] || null;
function monthKey(){ let d = today(); while (d >= MONTH_FROM && !isMonthDay(d)) d = addDays(d, -1); return d >= MONTH_FROM ? d : null; }
const goalNow = () => { const m = months().slice(-1)[0]; return m && m.goal && daysApart(m.k, today()) <= 70 ? m.goal : ""; };
const NO_CHANGE = "Nic nie zmieniam";
const MONTH_OPTS = ["Białko w każdym posiłku", "Warzywa do obiadu i kolacji", "Telefon poza sypialnią"];   // only when the coach cannot be reached
const MZ = {weight:[40, 200], waist:[50, 200]};
const mzParse = (k, t) => { t = String(t || "").trim(); if (!t) return null; const v = /^\d+(?:[.,]\d+)?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN, [lo, hi] = MZ[k]; return v >= lo && v <= hi ? Math.round(v * 10) / 10 : NaN; };
function monthRow(sel){
  const k = isMonthDay(sel) && sel <= today() ? sel : sel === today() ? monthKey() : null; if (!k) return "";
  const m = monthOf(k); if (sel !== k && m && m.goal) return "";
  return `<button class="note-row" data-act="mo-open" data-d="${k}"><span>Podsumowanie miesiąca${m && m.goal ? `<small>${esc(m.goal)}</small>` : ""}</span>${CHEV}</button>`;
}
function openMonth(k){ const m = monthOf(k); S.mz = {k, txt:{}, kept:m ? m.kept : null, edit:!m}; go("monthly"); if (m && !m.opts) askMonth(k); }
function renderMonthly(){
  const z = S.mz, m = monthOf(z.k), p = monthBefore(z.k), head = backHead(MON_N[+z.k.slice(5, 7) - 1], "home");
  if (z.edit){
    const at = m ? m.at : null, v = {weight:at ? kgOn(at) : null, waist:at ? (hRow(at) || {}).waist : null};
    const num = (k, n, u) => `<label class="mz"><b>${n}</b><span><input data-mv="${k}" inputmode="decimal" autocomplete="off" maxlength="5" value="${esc(z.txt[k] ?? (v[k] == null ? "" : numPl(v[k])))}" placeholder="–" aria-label="${n}"><small>${u}</small></span></label>`;
    return `<section class="screen">${head}${p && p.goal && p.goal !== NO_CHANGE ? `<section class="mo-k"><b>${esc(p.goal)}</b><span>Udało się?</span><div>${[2, 1, 0].map(n => `<button data-act="mo-kept" data-n="${n}" class="${z.kept === n ? "on" : ""}" aria-pressed="${z.kept === n}">${KEPT[n]}</button>`).join("")}</div></section>` : ""}
      ${num("weight", "Waga", "kg")}${num("waist", "Talia", "cm")}${howList("waist")}<button class="btn mz-b" data-act="mo-save">Dalej</button></section>`;
  }
  const w = kgOn(m.at), c = (hRow(m.at) || {}).waist, q = p && {w:kgOn(p.at), c:(hRow(p.at) || {}).waist};
  const val = (n, v, o, u) => v == null ? "" : `<div><b>${numPl(v)}<small>${u}</small></b><span>${n}${o == null ? "" : ", było " + numPl(o)}</span></div>`;
  return `<section class="screen">${head}<div class="mo-v">${val("Waga", w, q && q.w, "kg")}${val("Talia", c, q && q.c, "cm")}</div>
    ${!m.opts ? `<p class="note" role="status">Trener podsumowuje miesiąc…</p>` : `${m.text ? `<div class="mo-t"><h2>${esc(m.title)}</h2><p>${esc(m.text)}</p></div>` : `<button class="linkbtn" data-act="mo-ask">Trener nie odpowiedział. Spróbuj jeszcze raz</button>`}
    <section class="mo-o"><h2 class="sec-h">Jedna zmiana na ten miesiąc</h2>${m.opts.concat(NO_CHANGE).map(o => `<button data-act="mo-goal" class="${m.goal === o ? "on" : ""}" aria-pressed="${m.goal === o}">${esc(o)}</button>`).join("")}</section>`}
    <button class="linkbtn" data-act="mo-edit">Popraw wagę i talię</button></section>`;
}
function saveMonth(){
  const z = S.mz, o = {}; let bad = null;
  document.querySelectorAll("[data-mv]").forEach(i => { const v = mzParse(i.dataset.mv, i.value), no = v == null || Number.isNaN(v); i.closest(".mz").classList.toggle("bad", no); if (no) bad = bad || i; o[i.dataset.mv] = v; });
  if (bad){ bad.focus(); return; }
  const byDay = (a, b) => a.d.localeCompare(b.d), was = monthOf(z.k), d = was ? was.at : z.k === monthKey() ? today() : z.k, x = H();
  if (kgOn(d) !== o.weight) S.profile.weight = (S.profile.weight || []).filter(w => w.d !== d).concat({d, kg:o.weight}).sort(byDay);
  x.m = x.m.filter(q => q.d !== d).concat({...hRow(d), d, waist:o.waist}).sort(byDay);
  x.months = months().filter(m => m.k !== z.k).concat({k:z.k, at:d, kept:z.kept ?? null, goal:was ? was.goal : null}).sort((a, b) => a.k.localeCompare(b.k));
  z.edit = false; if (document.activeElement) document.activeElement.blur(); commitProfile(); render();   // iOS keeps the field focused after a tap on a button
  window.scrollTo(0, 0); askMonth(z.k);
}
function monthPrompt(k){
  const m = monthOf(k), O = overallSeries(levelHistory()).filter(p => p.n >= 3), lvl = d => (O.filter(p => p.date <= d).slice(-1)[0] || {}).level, val = x => "waga " + (kgOn(x.at) ?? "?") + " kg, talia " + ((hRow(x.at) || {}).waist ?? "?") + " cm, poziom " + (lvl(x.at) ?? "?");
  const log = months().filter(x => x.k <= k).slice(-12).map((x, i, a) => x.at + ": " + val(x) + (i && a[i - 1].goal ? "; zmiana z poprzedniego miesiąca: „" + a[i - 1].goal + "”, dotrzymana: " + (x.kept == null ? "nie wiadomo" : KEPT[x.kept].toLowerCase()) : "")).join("\n");
  return Coach.mind() + "\n\nPODSUMOWANIE MIESIĄCA. Raz w miesiącu Grzegorz mierzy wagę i talię i wybiera jedną zmianę poza treningiem. Dotychczasowe miesiące (ostatni wiersz to teraz):\n" + log + `

Połącz to z treningami z ostatnich tygodni i zwróć wyłącznie JSON: {"title":"2–5 słów, co dał ten miesiąc","text":"2–3 zdania: co się realnie zmieniło w sile, kondycji i ciele, czy ostatnia zmiana zadziałała i co z tego wynika","options":["…","…","…"],"zeszyt":["jedno zdanie do Twojej pamięci"]}
- Pojedyncza zmiana wagi albo talii to zwykle wahanie. Przy mniej niż 3 pomiarach nie wyciągaj z nich wniosków, mów o treningach. Talia w dół przy tej samej wadze to dobry znak; waga w dół przy tej samej talii i słabnących ciężarach to zły.
- options: trzy różne, małe zmiany na co dzień (jedzenie, sen, ruch), każda do 5 słów, tak konkretna, że wieczorem wiadomo, czy się udała. Najpierw ta, która dałaby najwięcej. Nie znasz jego jadłospisu, dlatego wybiera on. Bez kalorii, diet, zakazów, alkoholu i kupowania czegokolwiek, bez zawstydzania.
- Zmiana dotrzymana, a nic się nie rusza: zaproponuj inną. Niedotrzymana: zaproponuj też jej łatwiejszą wersję. Działa: jedną z opcji niech będzie jej utrzymanie.
- zeszyt: najwyżej jeden wpis i tylko, gdy to trwała wiedza; inaczej pusta lista. W text nie powtarzaj wartości, które widzi obok.`;
}
async function askMonth(k){
  if (S.moBusy) return; S.moBusy = true; let out = null; const at = (monthOf(k) || {}).at, set = o => { const m = monthOf(k); if (m) Object.assign(m, o); commitProfile(); };
  try {
    if (Sync.url) for (let i = 0; i < 2 && !out; i++){
      const j = await netJson(Sync.url, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify({sessions:[], claude:{prompt:monthPrompt(k), effort:"medium", model:COACH_MODEL}})}, 180000);
      const o = j && j.claude && !j.claude.error ? Coach.parse(j.claude.text) : null; if (o && o.text && Array.isArray(o.options) && o.options.length >= 2) out = o;
    }
  } catch(e){}
  S.moBusy = false;
  if (out){
    set({title:String(out.title || "").slice(0, 80), text:String(out.text).slice(0, 900), opts:out.options.slice(0, 3).map(x => String(x).trim().slice(0, 60)).filter(Boolean)});
    const c = S.profile.coach || (S.profile.coach = {notes:[], n:0}); (Array.isArray(out.zeszyt) ? out.zeszyt : []).slice(0, 1).forEach(t => { t = String(t || "").trim().slice(0, 300); if (t && !c.notes.some(x => x.text === t)) c.notes.push({id:"z" + ++c.n, date:at, text:t}); }); commitProfile();
  } else set({opts:MONTH_OPTS});
  if (S.view === "monthly" && S.mz && S.mz.k === k && !S.mz.edit) render();
}
document.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.mv; if (!k || !S.mz) return; S.mz.txt[k] = e.target.value; e.target.closest(".mz").classList.remove("bad"); });

/* What the coach reads. */
function trendsText(){
  const w = {up:"poprawia się", flat:"stoi", down:"pogarsza się", move:"zmienia się (bez oceny)", early:"za mało pomiarów na trend"};
  const a = METRICS.map(m => { const all = m.get(); if (!all.length) return ""; const t = trendNow(m, all), z = all[all.length - 1], v = verdict(m, t); return "- " + m.n + ": " + mText(m, z) + " (" + z.d + ")" + "; " + w[v] + (t.dir ? ", " + chText(m, t) + " w " + (t.days > 100 ? 12 : 3) + " mies." : "") + ", pomiarów: " + t.n; }).filter(Boolean);
  return a.length ? "\n\nTRENDY (policzone przez aplikację; pojedyncze wahania pomijaj, wnioski wyciągaj tylko z kierunku; waga i talia razem mówią, czy ubywa tłuszczu, czy mięśni; bez kalorii i diet):\n" + a.join("\n") + (goalNow() ? "\nJego zmiana na ten miesiąc: " + goalNow() : "") : "";
}
