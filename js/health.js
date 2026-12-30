"use strict";
/* ---------- health and trends ----------
   Weekly: weight (kept in profile.weight, as before), nights with at least 7 h of sleep (0–7), energy. Every 4 weeks: waist, blood pressure. All optional, typed by hand,
   stored in the profile (phone and his sheet), never in the repository. Trends are always counted from the raw results, so they can be redone at any time. */
const H = () => S.profile.health || (S.profile.health = {m:[], h:null});
const hRow = d => H().m.find(x => x.d === d) || null;
const hLast = k => H().m.filter(x => x[k] != null).slice(-1)[0] || null;
const numPl = (v, dig = 1) => String(Math.round(v * 10 ** dig) / 10 ** dig).replace(".", ",");
const waistRatio = cm => H().h ? cm / H().h : null;
// Cut, not rounded: 0,497 is below half of his height and must not read 0,50.
const ratioText = r => (Math.floor(r * 100 + 1e-9) / 100).toFixed(2).replace(".", ",");
const EVERY = {weight:6, nights:6, energy:6, waist:27, bp:27};   // days after which a tile asks again
const isDue = id => { const a = metric(id).get(), z = a[a.length - 1]; return !z || daysApart(z.d, today()) >= EVERY[id]; };
const weekDue = () => ["weight", "nights", "energy"].every(isDue);

/* Every measured thing as [{d, v, t}]. dir: 1 = more is better, -1 = less is better, 0 = not judged. min: the smallest change worth calling one. */
const testSeries = n => { const t = TESTS.find(x => x.n === n); return testResults(t).filter(r => r.val != null).map(r => ({d:r.date, v:r.val, id:r.id})); };
const areaSeries = id => { const c = AREAS.find(a => a.id === id), rows = pointResults().filter(r => c.ex.includes(r.ex)); return [...new Set(rows.map(r => r.date))].map(d => ({d, v:toLv(bestAt(rows, d).v)})); };
const METRICS = [
  {id:"squat", area:1, n:"Squat", u:" pkt", dir:1, min:2, get:() => areaSeries("squat")},
  {id:"hinge", area:1, n:"Hinge", u:" pkt", dir:1, min:2, get:() => areaSeries("hinge")},
  {id:"press", area:1, n:"Press", u:" pkt", dir:1, min:2, get:() => areaSeries("press")},
  {id:"row2k", test:1, n:"Row 2000 m", dir:-1, min:5, f:v => fmtTime(v), df:v => v + " s", get:() => seriesRow().map(r => ({d:r.d, v:Math.round(1 / r.v)}))},
  {id:"row30", test:1, n:"Row 30 min", u:" m", dir:1, min:75, dig:0, get:() => testSeries("Row 30 min")},
  {id:"row250", test:1, n:"Row 10 × 250 m", dir:-1, min:1, f:v => fmtTime(v), df:v => v + " s", get:() => testSeries("Row 10 × 250 m")},
  {id:"pullup", test:1, n:"Pull-up", u:" reps", dir:1, min:1, get:() => testSeries("Pull-up strict")},
  {id:"pushup", test:1, n:"Push-up", u:" reps", dir:1, min:2, get:() => testSeries("Push-up max")},
  {id:"hang", test:1, n:"Dead Hang", u:" s", dir:1, min:5, get:() => testSeries("Dead Hang")},
  {id:"du", test:1, n:"Double Unders", u:"", dir:1, min:5, get:() => testSeries("Double Unders")},
  {id:"knee", test:1, n:"Knee-to-wall", u:" cm", dir:1, min:1, get:() => testSeries("Knee-to-wall")},
  {id:"weight", n:"Waga", u:" kg", dir:0, min:1, man:1, get:() => (S.profile.weight || []).map(w => ({d:w.d, v:w.kg}))},
  {id:"waist", n:"Talia", u:" cm", get dir(){ const l = hLast("waist"), r = l && waistRatio(l.waist); return r && r < .45 ? 0 : -1; }, min:1.5, man:1, sub:v => { const r = waistRatio(v); return r ? ratioText(r) : ""; }, get:() => H().m.filter(x => x.waist != null).map(x => ({d:x.d, v:x.waist}))},
  {id:"nights", n:"Sen", u:"/7", dir:1, min:1, man:1, dig:0, df:v => v, get:() => H().m.filter(x => x.nights != null).map(x => ({d:x.d, v:x.nights}))},
  {id:"energy", n:"Energia", u:"", dir:1, min:.5, man:1, get:() => H().m.filter(x => x.energy != null).map(x => ({d:x.d, v:x.energy}))},
  {id:"bp", n:"Ciśnienie", u:"", get dir(){ const a = bpAvg(); return a && a.s < 120 ? 0 : -1; }, min:5, man:1, get:() => H().m.filter(x => x.sys != null).map(x => ({d:x.d, v:x.sys, v2:x.dia, t:x.sys + "/" + x.dia}))}
];
/* How to measure, for everything that is easy to do differently each time. Waist: NICE and NHS; blood pressure: NHS and AHA; ankle: weight-bearing lunge test. */
const HOW_TO = {
  weight:["Rano, po toalecie, przed jedzeniem."],
  energy:["1 to ledwo funkcjonuję, 3 normalnie, 5 pełno energii. Oceń cały tydzień, nie dzisiejszy dzień."],
  waist:["Stań prosto, miarka na gołej skórze.", "Znajdź dół żeber i górę kości biodrowej. Mierz w połowie między nimi, zwykle tuż nad pępkiem.", "Zrób spokojny wydech. Nie wciągaj brzucha.", "Miarka jest poziomo, przylega, ale nie wciska się w skórę."],
  bp:["Pół godziny wcześniej bez kawy i ćwiczeń.", "Usiądź z opartymi plecami i stopami na podłodze. Odpocznij 5 minut, bez rozmów i telefonu.", "Mankiet na gołym ramieniu, tuż nad łokciem. Ręka oparta na wysokości serca, zawsze ta sama.", "Zmierz 2 razy, w odstępie minuty. Wpisz średnią."],
  "knee-wall":["Boso, przodem do ściany, palce skierowane prosto na nią.", "Dotknij kolanem ściany, nie odrywając pięty.", "Odsuwaj stopę po trochu, aż kolano ledwo sięga, a pięta dalej leży.", "Zmierz od dużego palca do ściany. Zrób obie nogi, wpisz mniejszą liczbę."],
  "dead-hang":["Pełny zwis na prostych rękach, nachwyt na szerokość barków, bez pasków.", "Zdejmij stopy ze skrzyni i włącz stoper.", "Koniec, gdy puści chwyt albo dotkniesz stopą."],
  "double-under":["Po rozgrzewce, 3 próby z przerwą ok. minuty.", "Licz tylko double unders z rzędu. Pojedynczy skok albo zahaczenie kończy próbę.", "Wpisz najlepszą próbę."],
  pushup:["Klatka do podłogi, na górze proste ręce, ciało w jednej linii.", "Bez odpoczynku na podłodze. Koniec, gdy sypie się pozycja."],
  pullup:["Każde powtórzenie z pełnego zwisu, broda nad drążek, bez bujania i gumy.", "Koniec, gdy broda nie dojdzie nad drążek."]
};
const TEST_EX = {knee:"knee-wall", hang:"dead-hang", du:"double-under", pushup:"pushup", pullup:"pullup"};
const howList = k => HOW_TO[k] ? HOW_TO[k].length === 1 ? `<p class="how-1">${HOW_TO[k][0]}</p>` : `<ol class="how-steps">${HOW_TO[k].map(x => `<li>${x}</li>`).join("")}</ol>` : "";
// Open when it is time to measure, folded otherwise.
const howHtml = (k, open) => !HOW_TO[k] ? "" : open || HOW_TO[k].length === 1 ? howList(k) : fold("how-" + k, "Jak mierzyć", "", howList(k));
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
const chText = (m, t) => { const v = m.f ? Math.round(Math.abs(t.ch)) : Math.abs(t.ch); return (t.ch > 0 ? "+" : "−") + (m.df ? m.df(Math.round(v)) : numPl(v, m.man && m.id !== "bp" ? 1 : 0) + m.u); };
// Home readings: the average of the last three, never a single one.
const bpAvg = () => { const a = H().m.filter(x => x.sys != null).slice(-3); return a.length < 3 ? null : {s:Math.round(a.reduce((n, x) => n + x.sys, 0) / 3), d:Math.round(a.reduce((n, x) => n + x.dia, 0) / 3)}; };
function bpNote(){
  const l = hLast("sys"), a = bpAvg();
  if (l && (l.sys >= 180 || l.dia >= 120) && daysApart(l.d, today()) <= 2) return `Ciśnienie ${l.sys}/${l.dia} jest bardzo wysokie. Odpocznij 5 minut i zmierz jeszcze raz. Jeśli się powtórzy, skontaktuj się dziś z lekarzem. Ból w klatce, duszność, zaburzenia mowy lub widzenia: dzwoń 112.`;
  return a && (a.s >= 135 || a.d >= 85) ? `Średnia z 3 ostatnich pomiarów to ${a.s}/${a.d}. Pokaż te wyniki lekarzowi.` : "";
}

/* ---------- Progres › Pomiary ----------
   Fixed places: the overall line, the body tiles (typed straight into the tile), the tests. An arrow up always means better. */
const UP = '<svg class="tr-ar" viewBox="0 0 14 14" aria-label="lepiej"><path d="M3 11 11 3M5 3h6v6"/></svg>', DOWN = '<svg class="tr-ar" viewBox="0 0 14 14" aria-label="gorzej"><path d="M3 3l8 8M5 11h6V5"/></svg>';
const dotsHtml = n => n ? `<span class="dots" role="img" aria-label="${n} z 3 pomiarów potrzebnych do trendu">${[0, 1, 2].map(i => `<u class="${i < n ? "on" : ""}"></u>`).join("")}</span>` : "";
function changeHtml(m, all, short){ const t = trendNow(m, all); return t.n < 3 ? dotsHtml(t.n || (all.length ? 1 : 0)) : !t.dir ? "bez zmian" : (m.dir ? (t.dir === m.dir ? UP : DOWN) : "") + esc(short ? chText(m, t).replace(/\s*(kg|cm)$/, "") : chText(m, t)); }
function overallHtml(){
  const from = addDays(today(), -365), a = overallSeries(levelHistory()).filter(p => p.n >= 3 && p.date >= from); if (a.length < 2) return "";
  const d0 = a[0].date, sp = Math.max(1, daysApart(d0, today())), vs = a.map(p => p.level), pad = Math.max(2, (10 - (Math.max(...vs) - Math.min(...vs))) / 2), lo = Math.min(...vs) - pad, hi = Math.max(...vs) + pad, f = n => n.toFixed(1), X = d => 6 + daysApart(d0, d) / sp * 328, Y = v => 90 - (v - lo) / (hi - lo) * 80, z = a[a.length - 1];
  const scr = {k:"j", base:96, now:f(Y(z.level)), p:a.map(p => [+f(X(p.date)), +f(Y(p.level)), ddmm(p.date), String(p.level), ""])};
  return `<div class="wd ovl"><output class="scr-o" aria-live="polite"></output><svg data-scr="${esc(JSON.stringify(scr))}" viewBox="0 0 342 100" role="img" aria-label="Wynik ogólny od ${ddmm(d0)}: ${a[0].level}, teraz ${z.level}"><polyline points="${a.map(p => f(X(p.date)) + "," + f(Y(p.level))).join(" ")} ${f(X(today()))},${f(Y(z.level))}"/><circle cx="${f(X(today()))}" cy="${f(Y(z.level))}" r="6"/></svg><p><span>${ddmm(d0)}</span><span>dziś</span></p></div>`;
}
const wide = v => `width:${Math.max(1.1, String(v).replace(/\D/g, "").length * .46 + (/[.,]/.test(v) ? .24 : 0) + .1).toFixed(2)}em`;   // the unit stands right behind the number
const TILE = {weight:["Waga", "kg"], nights:["Sen", "/ 7"], energy:["Energia", "/ 5"], waist:["Talia", "cm"], bp:["Ciśnienie", ""]};
const tileKeys = id => id === "bp" ? ["sys", "dia"] : [id];
const lastVals = id => { const a = metric(id).get(), z = a[a.length - 1]; return !z ? null : {d:z.d, v:id === "bp" ? [z.v, z.v2] : [z.v]}; };
function tileHtml(id){
  const m = metric(id), all = m.get(), l = lastVals(id), due = isDue(id), pick = id === "nights" || id === "energy", [n, u] = TILE[id], ratio = l && m.sub ? m.sub(l.v[0]) : "";
  const foot = `<em>${changeHtml(m, all, true)}${ratio ? `<span>${ratio} wzrostu</span>` : ""}</em>`, plus = due && l ? `<s aria-label="czas na pomiar">+</s>` : "";
  if (pick) return `<button class="tl ${S.mo === id ? "on" : ""}" data-tile="${id}" data-act="mo" aria-expanded="${S.mo === id}"><b>${n}</b>${plus}<i>${l ? `${l.v[0]}<small>${u}</small>` : `<s>+</s>`}</i>${foot}</button>`;
  const inp = (k, i) => { const v = l ? numPl(l.v[i]) : ""; return `<input data-mv="${k}" inputmode="${id === "bp" ? "numeric" : "decimal"}" autocomplete="off" maxlength="5" value="${v}" style="${wide(v)}" data-old="${v}" placeholder="+" aria-label="${n}${id === "bp" ? (i ? ", rozkurczowe" : ", skurczowe") : ""}">`; };
  return `<label class="tl ${id === "bp" ? "bp" : ""} ${l ? "" : "none"} ${S.mo === id ? "on" : ""}" data-tile="${id}"><b>${n}</b>${plus}<i>${id === "bp" ? inp("sys", 0) + "<q>/</q>" + inp("dia", 1) : inp(id, 0)}${u ? `<small>${u}</small>` : ""}</i>${foot}</label>`;
}
// Opens under the tiles: the choice for sleep and energy, the chart once there is a trend, and the entries to delete.
function tilePanel(id){
  const m = metric(id), all = m.get(), t = hRow(today()) || {}, year = all.filter(r => r.d >= addDays(today(), -365)).length;
  const pick = id === "nights" ? [0, 1, 2, 3, 4, 5, 6, 7] : id === "energy" ? [1, 2, 3, 4, 5] : null;
  const list = `<div class="rs-l">${all.slice().reverse().slice(0, 60).map(r => `<div class="rs"><b>${esc(mText(m, r))}</b><span>${ddmm(r.d)}</span><button class="rm" data-act="mo-del" data-id="${id}" data-d="${r.d}">Usuń</button></div>`).join("")}</div>`;
  const body = (pick ? `<p class="mp-q">${id === "nights" ? "Ile nocy spałem min. 7 h" : "Energia w tym tygodniu"}</p><div class="mp-n n${pick.length}">${pick.map(n => `<button data-act="mo-set" data-id="${id}" data-n="${n}" class="${t[id] === n ? "on" : ""}" aria-pressed="${t[id] === n}">${n}</button>`).join("")}</div>` : "")
    + (id === "waist" && !H().h ? `<label class="mz"><b>Wzrost</b><span><input data-mv="h" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="+" aria-label="Wzrost w centymetrach"><small>cm</small></span></label>` : "")
    + howHtml(id, isDue(id))
    + (year >= 3 ? segDays(S.trDays || (trendOf(m, all, 91).n >= 3 ? 91 : 365)) + bigChart(m, all, S.trDays || (trendOf(m, all, 91).n >= 3 ? 91 : 365)) : "")
    + (all.length ? fold("mo-" + id, "Pomiary", all.length, list) : "");
  return body ? `<div class="mp">${body}</div>` : "";
}
const segDays = days => `<div class="tr-seg">${[[91, "3 mies."], [365, "12 mies."]].map(([d, n]) => `<button class="${days === d ? "on" : ""}" aria-pressed="${days === d}" data-act="tr-days" data-v="${d}">${n}</button>`).join("")}</div>`;
const WEEKLY = ["weight", "nights", "energy"], MONTHLY = ["waist", "bp"];
const slotHtml = ids => ids.includes(S.mo) ? tilePanel(S.mo) : "";
function trendHtml(){
  const note = S.profile.trendNote, tests = METRICS.filter(m => m.test).map(m => { const all = m.get(), z = all[all.length - 1];
    return z ? `<button class="te" data-act="trend" data-id="${m.id}"><b>${m.n}</b><i>${esc(mText(m, z))}</i><em>${changeHtml(m, all)}</em></button>` : TEST_EX[m.id] ? `<button class="te no" data-act="trend" data-id="${m.id}"><b>${m.n}</b><i>–</i><em></em></button>` : `<div class="te no"><b>${m.n}</b><i>–</i><em></em></div>`; }).join("");
  return `${overallHtml()}${note && note.text ? `<p class="tr-plan">${esc(note.text)}</p>` : ""}
    <section class="sec"><h2 class="sec-h">Ciało</h2><div class="tls">${WEEKLY.map(tileHtml).join("")}<div class="mp-s" data-slot="w">${slotHtml(WEEKLY)}</div>${MONTHLY.map(tileHtml).join("")}<div class="mp-s" data-slot="m">${slotHtml(MONTHLY)}</div></div><div id="bp-n">${bpHtml()}</div></section>
    <section class="sec te-l"><h2 class="sec-h">Testy</h2>${tests}</section>`;
}
const bpHtml = () => { const t = bpNote(); return t ? `<p class="banner">${esc(t)}</p>` : ""; };
const prTabs = () => `<div class="tr-seg" role="tablist">${[["lv", "Poziom"], ["tr", "Pomiary"]].map(([k, n]) => `<button role="tab" aria-selected="${(S.prTab || "lv") === k}" class="${(S.prTab || "lv") === k ? "on" : ""}" data-act="pr-tab" data-v="${k}">${n}</button>`).join("")}</div>`;
// Redraws tiles and panels in place, so the field being typed in and the keyboard stay.
function bodyRefresh(){
  const act = document.activeElement, keep = act && act.closest && act.closest("[data-tile]");
  document.querySelectorAll("[data-tile]").forEach(e => { if (e !== keep) e.outerHTML = tileHtml(e.dataset.tile); else e.classList.toggle("on", S.mo === e.dataset.tile); });
  document.querySelectorAll("[data-slot]").forEach(e => { if (!e.contains(act)) e.innerHTML = slotHtml(e.dataset.slot === "w" ? WEEKLY : MONTHLY); }); const n = $("#bp-n"); if (n) n.innerHTML = bpHtml();
}

/* Values for today. null removes. */
const MZ = {weight:[40, 200], waist:[50, 200], h:[120, 230], sys:[70, 260], dia:[40, 160], nights:[0, 7], energy:[1, 5]};
const mzParse = (k, t) => { t = String(t || "").trim(); if (!t) return null; const v = /^\d+(?:[.,]\d+)?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN, [lo, hi] = MZ[k]; return v >= lo && v <= hi ? Math.round(v * 10) / 10 : NaN; };
function saveVals(o, d = today()){
  if ("h" in o){ H().h = o.h; delete o.h; }
  if ("weight" in o){ S.profile.weight = (S.profile.weight || []).filter(w => w.d !== d).concat(o.weight == null ? [] : [{d, kg:o.weight}]).sort((a, b) => a.d.localeCompare(b.d)); delete o.weight; }
  if (Object.keys(o).length){ const x = H(), r = Object.assign({d}, hRow(d), o); Object.keys(r).forEach(k => r[k] == null && delete r[k]); x.m = x.m.filter(q => q.d !== d).concat(Object.keys(r).length > 1 ? [r] : []).sort((a, b) => a.d.localeCompare(b.d)); }
  commitProfile();
}
document.addEventListener("focusin", e => {
  const i = e.target; if (!i.dataset || !i.dataset.mv) return; const tl = i.closest("[data-tile]"); if (!tl) return; const l = lastVals(tl.dataset.tile);
  if (l && l.d !== today() && i.value === i.dataset.old){ i.placeholder = i.dataset.old; i.value = ""; } else if (i.value) i.select();
  if (S.mo !== tl.dataset.tile){ S.mo = tl.dataset.tile; S.trDays = null; bodyRefresh(); }
});
document.addEventListener("focusout", e => {
  const i = e.target; if (!i.dataset || !i.dataset.mv) return; const tl = i.closest("[data-tile]");
  if (!tl){ const v = mzParse("h", i.value); if (Number.isNaN(v)) i.closest(".mz").classList.add("bad"); else if (v){ saveVals({h:v}); setTimeout(bodyRefresh); } return; }
  if (e.relatedTarget && tl.contains(e.relatedTarget)) return;
  const id = tl.dataset.tile, ks = tileKeys(id), el = ks.map(k => tl.querySelector(`[data-mv=${k}]`)), t = el.map(x => x.value.trim()), v = ks.map((k, n) => mzParse(k, t[n]));
  if (t.every(x => !x) || el.every(x => x.value === x.dataset.old)){ setTimeout(bodyRefresh); return S.redraw && setTimeout(render); }
  if (v.some(x => x == null || Number.isNaN(x))){ tl.classList.add("bad"); return; }
  saveVals(Object.fromEntries(ks.map((k, n) => [k, v[n]]))); setTimeout(bodyRefresh);
});
document.addEventListener("input", e => { const i = e.target; if (i.dataset && i.dataset.mv && i.closest("[data-tile]")) i.style.cssText = wide(i.value || i.placeholder); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset && e.target.dataset.mv) e.target.blur(); });
function delMeasure(id, d){ saveVals(id === "weight" ? {weight:null} : id === "bp" ? {sys:null, dia:null} : {[id]:null}, d); }
// On a free weekend day Start leads to the tiles; training mornings stay as they are.
const measureRow = sel => sel === today() && [0, 6].includes(parseYmd(sel).getDay()) && !blockDayRaw(sel) && weekDue() ? `<button class="note-row" data-act="measure"><span>Pomiar tygodnia</span>${CHEV}</button>` : "";

function bigChart(m, all, days){
  const t = trendOf(m, all, days), a = t.a; if (!a.length) return `<p class="note">Brak pomiarów w tym okresie.</p>`;
  const d0 = days > 100 ? addDays(today(), -365) : addDays(today(), -91), vs = a.flatMap(r => r.v2 != null ? [r.v, r.v2] : [r.v]), pad = Math.max(m.min * 1.5, (Math.max(...vs) - Math.min(...vs)) * .15), lo = Math.min(...vs) - pad, hi = Math.max(...vs) + pad;
  const X = d => 8 + daysApart(d0, d) / days * 326, Y = v => 196 - (v - lo) / (hi - lo) * 172, f = n => n.toFixed(1), z = a[a.length - 1], x0 = daysApart(a[0].d, a[0].d), x1 = daysApart(a[0].d, z.d);
  const scr = {k:"j", base:205, now:f(Y(z.v)), p:a.map(r => [+f(X(r.d)), +f(Y(r.v)), ddmm(r.d), mText(m, r), ""])}, mon = d => MON3[+d.slice(5, 7) - 1] + (days > 100 ? " " + d.slice(0, 4) : "");
  return `<div class="wd"><output class="scr-o" aria-live="polite"></output><svg class="tr-big" data-scr="${esc(JSON.stringify(scr))}" viewBox="0 0 342 230" role="img" aria-label="${esc(m.n)}: ${a.length} ${plural(a.length, "pomiar", "pomiary", "pomiarów")}, ostatni ${esc(mText(m, z))}"><line x1="0" x2="342" y1="205" y2="205" class="ax"/>
    ${t.k != null ? `<line x1="${f(X(a[0].d))}" x2="${f(X(z.d))}" y1="${f(Y(t.b + t.k * x0))}" y2="${f(Y(t.b + t.k * x1))}" class="trl"/>` : ""}
    ${a.map(r => (r.v2 != null ? `<circle cx="${f(X(r.d))}" cy="${f(Y(r.v2))}" r="4"/>` : "") + `<circle cx="${f(X(r.d))}" cy="${f(Y(r.v))}" r="${r === z ? 7 : 4}" class="${r === z ? "z" : ""}"/>`).join("")}<text x="0" y="226">${mon(d0)}</text><text x="342" y="226" text-anchor="end">${mon(today())}</text></svg></div>`;
}
function renderTrend(){
  const m = metric(S.trId), all = m ? m.get() : []; if (!all.length) return `<section class="screen">${backHead(m ? m.n : "Pomiary", "progress")}${m ? howHtml(TEST_EX[m.id], true) : ""}</section>`;
  const z = all[all.length - 1], days = S.trDays || (trendOf(m, all, 91).n >= 3 ? 91 : 365), t = trendOf(m, all, days), year = all.filter(r => r.d >= addDays(today(), -365)).length;
  const li = all.slice().reverse().slice(0, 60).map(r => { const body = `<b>${esc(mText(m, r))}</b><span>${ddmm(r.d)}${r.d.slice(0, 4) === today().slice(0, 4) ? "" : "." + r.d.slice(0, 4)}</span>`; return r.id ? `<button class="rs" data-act="done-det" data-id="${esc(r.id)}">${body}</button>` : `<div class="rs">${body}</div>`; }).join("");
  return `<section class="screen">${backHead(m.n, "progress")}
    <div class="tr-top"><b>${esc(mText(m, z))}</b>${t.dir ? `<span>${esc(chText(m, t))} w ${days > 100 ? 12 : 3} mies.</span>` : ""}</div>
    ${year >= 3 ? `${segDays(days)}${bigChart(m, all, days)}${fold("tr-" + m.id, "Pomiary", all.length, `<div class="rs-l">${li}</div>`)}` : `<div class="rs-l">${li}</div>`}${howHtml(TEST_EX[m.id])}</section>`;
}

/* What the coach reads. */
function trendsText(){
  const w = {up:"poprawia się", flat:"stoi", down:"pogarsza się", move:"zmienia się (bez oceny)", early:"za mało pomiarów na trend"};
  const a = METRICS.map(m => { const all = m.get(); if (!all.length) return ""; const t = trendNow(m, all), z = all[all.length - 1], v = verdict(m, t); return "- " + m.n + ": " + mText(m, z) + " (" + z.d + ")" + (m.sub && m.sub(z.v) ? ", talia/wzrost " + m.sub(z.v) + " (cel poniżej 0,50)" : "") + "; " + w[v] + (t.dir ? ", " + chText(m, t) + " w " + (t.days > 100 ? 12 : 3) + " mies." : "") + ", pomiarów: " + t.n; }).filter(Boolean);
  return a.length ? "\n\nTRENDY (policzone przez aplikację; pojedyncze wahania pomijaj, wnioski wyciągaj tylko z kierunku; Sen to liczba nocy w tygodniu po min. 7 h; sen i energia mówią, ile obciążenia uniesie teraz; ciśnienia i zdrowia nie diagnozuj; bez kalorii i diet):\n" + a.join("\n") : "";
}
