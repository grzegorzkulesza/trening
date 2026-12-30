"use strict";
/* ---------- health and trends ----------
   Weekly: weight (kept in profile.weight, as before), sleep, energy. Every 4 weeks: waist, blood pressure. All optional, typed by hand,
   stored in the profile (phone and his sheet), never in the repository. Trends are always counted from the raw results, so they can be redone at any time. */
const H = () => S.profile.health || (S.profile.health = {m:[], h:null});
const hRow = d => H().m.find(x => x.d === d) || null;
const hLast = k => H().m.filter(x => x[k] != null).slice(-1)[0] || null;
const numPl = (v, dig = 1) => String(Math.round(v * 10 ** dig) / 10 ** dig).replace(".", ",");
const waistRatio = cm => H().h ? cm / H().h : null;
// Cut, not rounded: 0,497 is below half of his height and must not read 0,50.
const ratioText = r => (Math.floor(r * 100 + 1e-9) / 100).toFixed(2).replace(".", ",");
const weekDue = () => { const w = lastWeight(), d = [w && w.d, ...["sleep", "energy"].map(k => (hLast(k) || {}).d)].filter(Boolean).sort().pop(); return !d || daysApart(d, today()) >= 6; };
const monthDue = () => { const d = ["waist", "sys"].map(k => (hLast(k) || {}).d).filter(Boolean).sort().pop(); return !d || daysApart(d, today()) >= 27; };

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
  {id:"waist", n:"Talia", u:" cm", get dir(){ const l = hLast("waist"), r = l && waistRatio(l.waist); return r && r < .45 ? 0 : -1; }, min:1.5, man:1, sub:v => { const r = waistRatio(v); return r ? ratioText(r) : ""; }, get:() => H().m.filter(x => x.waist != null).map(x => ({d:x.d, v:x.waist}))},
  {id:"sleep", n:"Sen", u:" h", dir:1, min:.3, man:1, get:() => H().m.filter(x => x.sleep != null).map(x => ({d:x.d, v:x.sleep}))},
  {id:"energy", n:"Energia", u:"", dir:1, min:.5, man:1, get:() => H().m.filter(x => x.energy != null).map(x => ({d:x.d, v:x.energy}))},
  {id:"bp", n:"Ciśnienie", u:"", get dir(){ const a = bpAvg(); return a && a.s < 120 ? 0 : -1; }, min:5, man:1, get:() => H().m.filter(x => x.sys != null).map(x => ({d:x.d, v:x.sys, v2:x.dia, t:x.sys + "/" + x.dia}))}
];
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
const chText = (m, t) => { const v = m.f ? Math.round(Math.abs(t.ch)) : Math.abs(t.ch); return (t.ch > 0 ? "+" : "−") + (m.df ? m.df(v) : numPl(v, m.man && m.id !== "bp" ? 1 : 0) + m.u); };
// Home readings: the average of the last three, never a single one.
const bpAvg = () => { const a = H().m.filter(x => x.sys != null).slice(-3); return a.length < 3 ? null : {s:Math.round(a.reduce((n, x) => n + x.sys, 0) / 3), d:Math.round(a.reduce((n, x) => n + x.dia, 0) / 3)}; };
function bpNote(){
  const l = hLast("sys"), a = bpAvg();
  if (l && (l.sys >= 180 || l.dia >= 120) && daysApart(l.d, today()) <= 2) return `Ciśnienie ${l.sys}/${l.dia} jest bardzo wysokie. Odpocznij 5 minut i zmierz jeszcze raz. Jeśli się powtórzy, skontaktuj się dziś z lekarzem. Ból w klatce, duszność, zaburzenia mowy lub widzenia: dzwoń 112.`;
  return a && (a.s >= 135 || a.d >= 85) ? `Średnia z 3 ostatnich pomiarów to ${a.s}/${a.d}. Pokaż te wyniki lekarzowi.` : "";
}

/* ---------- Progres › Trend ---------- */
function sparkHtml(t){
  const a = t.a.slice(-14), lo = Math.min(...a.map(r => r.v)), hi = Math.max(...a.map(r => r.v)), sp = Math.max(1, daysApart(a[0].d, a[a.length - 1].d)), X = r => 4 + daysApart(a[0].d, r.d) / sp * 76, Y = r => hi === lo ? 14 : 24 - (r.v - lo) / (hi - lo) * 20, z = a[a.length - 1];
  return `<svg class="tr-s" viewBox="0 0 84 28" aria-hidden="true"><polyline points="${a.map(r => X(r).toFixed(1) + "," + Y(r).toFixed(1)).join(" ")}"/><circle cx="${X(z).toFixed(1)}" cy="${Y(z).toFixed(1)}" r="3.5"/></svg>`;
}
const TR_GROUPS = [["up", "Do przodu"], ["flat", "Stoi"], ["down", "Do tyłu"], ["move", "Zmienia się"], ["early", "Za mało pomiarów"]];
function trendHtml(){
  const rows = METRICS.map(m => { const all = m.get(); if (!all.length) return null; const t = trendNow(m, all); return {m, t, z:all[all.length - 1], v:verdict(m, t)}; }).filter(Boolean), note = S.profile.trendNote, bp = bpNote();
  const row = ({m, t, z, v}) => { const sub = m.sub ? m.sub(z.v) : v === "early" || v === "flat" ? "" : chText(m, t);
    return `<button class="tr" data-act="trend" data-id="${m.id}"><b>${m.n}</b>${t.n >= 3 ? sparkHtml(t) : "<span></span>"}<span class="tr-v">${esc(mText(m, z))}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`; };
  return `<button class="btn ${weekDue() ? "" : "outline"} tr-add" data-act="measure">Wpisz pomiar</button>${bp ? `<p class="banner">${esc(bp)}</p>` : ""}
    ${TR_GROUPS.map(([k, n]) => { const a = rows.filter(r => r.v === k); return a.length ? `<section class="sec tr-g"><h2 class="sec-h">${n}</h2>${a.map(row).join("")}</section>` : ""; }).join("")}
    ${note && note.text ? `<p class="tr-plan">${esc(note.text)}</p>` : ""}`;
}
const prTabs = () => `<div class="tr-seg" role="tablist">${[["lv", "Poziom"], ["tr", "Trend"]].map(([k, n]) => `<button role="tab" aria-selected="${(S.prTab || "lv") === k}" class="${(S.prTab || "lv") === k ? "on" : ""}" data-act="pr-tab" data-v="${k}">${n}</button>`).join("")}</div>`;
function bigChart(m, all, days){
  const t = trendOf(m, all, days), a = t.a; if (!a.length) return `<p class="note">Brak pomiarów w tym okresie.</p>`;
  const d0 = days > 100 ? addDays(today(), -365) : addDays(today(), -91), vs = a.flatMap(r => r.v2 != null ? [r.v, r.v2] : [r.v]), pad = Math.max(m.min * 1.5, (Math.max(...vs) - Math.min(...vs)) * .15), lo = Math.min(...vs) - pad, hi = Math.max(...vs) + pad;
  const X = d => 8 + daysApart(d0, d) / days * 326, Y = v => 196 - (v - lo) / (hi - lo) * 172, f = n => n.toFixed(1), z = a[a.length - 1], x0 = daysApart(a[0].d, a[0].d), x1 = daysApart(a[0].d, z.d);
  const scr = {k:"j", base:205, now:f(Y(z.v)), p:a.map(r => [+f(X(r.d)), +f(Y(r.v)), ddmm(r.d), mText(m, r), ""])}, mon = d => MON3[+d.slice(5, 7) - 1] + (days > 100 ? " " + d.slice(0, 4) : "");
  return `<div class="wd"><output class="scr-o" aria-live="polite"></output><svg class="tr-big" data-scr="${esc(JSON.stringify(scr))}" viewBox="0 0 342 230" role="img" aria-label="${esc(m.n)}: ${a.length} ${plural(a.length, "pomiar", "pomiary", "pomiarów")}, ostatni ${esc(mText(m, z))}"><line x1="0" x2="342" y1="205" y2="205" class="ax"/>
    ${t.k != null ? `<line x1="${f(X(a[0].d))}" x2="${f(X(z.d))}" y1="${f(Y(t.b + t.k * x0))}" y2="${f(Y(t.b + t.k * x1))}" class="tl"/>` : ""}
    ${a.map(r => (r.v2 != null ? `<circle cx="${f(X(r.d))}" cy="${f(Y(r.v2))}" r="4"/>` : "") + `<circle cx="${f(X(r.d))}" cy="${f(Y(r.v))}" r="${r === z ? 7 : 4}" class="${r === z ? "z" : ""}"/>`).join("")}<text x="0" y="226">${mon(d0)}</text><text x="342" y="226" text-anchor="end">${mon(today())}</text></svg></div>`;
}
function renderTrend(){
  const m = metric(S.trId), all = m ? m.get() : []; if (!all.length) return `<section class="screen">${backHead(m ? m.n : "Trend", "progress")}<p class="note">Brak pomiarów.</p></section>`;
  const z = all[all.length - 1], days = S.trDays || (trendOf(m, all, 91).n >= 3 ? 91 : 365), t = trendOf(m, all, days), year = all.filter(r => r.d >= addDays(today(), -365)).length;
  const ratio = m.id === "waist" && waistRatio(z.v);
  const li = all.slice().reverse().slice(0, 60).map(r => { const body = `<b>${esc(mText(m, r))}</b><span>${ddmm(r.d)}${r.d.slice(0, 4) === today().slice(0, 4) ? "" : "." + r.d.slice(0, 4)}</span>`; return m.man ? `<button class="rs" data-act="measure" data-d="${r.d}">${body}</button>` : r.id ? `<button class="rs" data-act="done-det" data-id="${esc(r.id)}">${body}</button>` : `<div class="rs">${body}</div>`; }).join("");
  return `<section class="screen">${backHead(m.n, "progress")}
    <div class="tr-top"><b>${esc(mText(m, z))}</b>${t.dir ? `<span>${esc(chText(m, t))} w ${days > 100 ? 12 : 3} mies.</span>` : ""}</div>
    ${ratio ? `<p class="tr-ratio"><span>Talia / wzrost</span><b>${ratioText(ratio)}</b><small>cel: poniżej 0,50</small></p>` : ""}
    ${year >= 3 ? `<div class="tr-seg">${[[91, "3 mies."], [365, "12 mies."]].map(([d, n]) => `<button class="${days === d ? "on" : ""}" aria-pressed="${days === d}" data-act="tr-days" data-v="${d}">${n}</button>`).join("")}</div>${bigChart(m, all, days)}${fold("tr-" + m.id, "Pomiary", all.length, `<div class="rs-l">${li}</div>`)}` : `<div class="rs-l">${li}</div>`}</section>`;
}

/* ---------- Pomiar: one screen, empty fields are skipped ---------- */
const MZ = {weight:[40, 200], sleep:[2, 14], waist:[50, 200], h:[120, 230], sys:[70, 260], dia:[40, 160]};
const mzParse = (k, t) => { t = String(t || "").trim(); if (!t) return null; const c = k === "sleep" && t.match(/^(\d{1,2}):([0-5]\d)$/), v = c ? +c[1] + c[2] / 60 : /^\d+(?:[.,]\d+)?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN, [lo, hi] = MZ[k]; return v >= lo && v <= hi ? Math.round(v * 10) / 10 : NaN; };
function openMeasure(d){
  d = d || today(); const r = hRow(d) || {}, w = (S.profile.weight || []).find(x => x.d === d), t = v => v == null ? "" : numPl(v);
  S.mz = {d, back:S.view, edit:d !== today(), month:d !== today() || monthDue() || r.waist != null || r.sys != null, f:{weight:t(w && w.kg), sleep:t(r.sleep), waist:t(r.waist), sys:t(r.sys), dia:t(r.dia), h:""}, energy:r.energy || null}; go("measure");
}
const mzBad = () => { const f = S.mz.f; return Object.keys(f).filter(k => Number.isNaN(mzParse(k, f[k]))).concat(!f.sys !== !f.dia ? [f.sys ? "dia" : "sys"] : []); };
const mzEmpty = () => !S.mz.edit && !S.mz.energy && !Object.values(S.mz.f).some(v => v.trim());
function renderMeasure(){
  const z = S.mz, inp = (k, l, o = {}) => `<input data-mz="${k}" inputmode="${o.int ? "numeric" : "decimal"}" autocomplete="off" enterkeyhint="next" maxlength="5" placeholder="–" value="${esc(z.f[k])}" aria-label="${l}">`;
  const row = (k, l, u) => `<label class="mz"><b>${l}</b><span>${inp(k, l)}${u ? `<small>${u}</small>` : ""}</span></label>`;
  return `<section class="screen mz-s">${backHead(z.edit ? "Pomiar " + ddmm(z.d) : "Pomiar", z.back === "home" ? "home" : z.back)}
    ${row("weight", "Waga", "kg")}${row("sleep", "Sen, średnio", "h")}
    <div class="mz-e"><b>Energia</b><div>${[1,2,3,4,5].map(n => `<button data-act="mz-e" data-n="${n}" class="${z.energy === n ? "on" : ""}" aria-pressed="${z.energy === n}">${n}</button>`).join("")}</div></div>
    ${z.month ? `<h2 class="sec-h">Co 4 tygodnie</h2>${row("waist", "Talia", "cm")}${H().h ? "" : row("h", "Wzrost", "cm")}<div class="mz"><b>Ciśnienie</b><span>${inp("sys", "Ciśnienie skurczowe", {int:1})}<i>/</i>${inp("dia", "Ciśnienie rozkurczowe", {int:1})}</span></div>` : ""}
    <div class="stick"><button class="btn" data-act="mz-save" ${mzEmpty() || mzBad().length ? "disabled" : ""}>Zapisz</button></div></section>`;
}
function saveMeasure(){
  const z = S.mz; if (!z || mzBad().length || mzEmpty()) return false; const v = k => mzParse(k, z.f[k]);
  const kg = v("weight"), W = (S.profile.weight || []).filter(w => w.d !== z.d); S.profile.weight = (kg == null ? W : W.concat({d:z.d, kg})).sort((a, b) => a.d.localeCompare(b.d));
  const r = {d:z.d}; ["sleep", "waist", "sys", "dia"].forEach(k => { if (v(k) != null) r[k] = v(k); }); if (z.energy) r.energy = z.energy;
  const x = H(); x.m = x.m.filter(q => q.d !== z.d); if (Object.keys(r).length > 1) x.m.push(r); x.m.sort((a, b) => a.d.localeCompare(b.d)); if (v("h")) x.h = v("h");
  commitProfile(); return true;
}
document.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.mz; if (!k || !S.mz) return; S.mz.f[k] = e.target.value; const b = $("[data-act=mz-save]"); if (b) b.disabled = mzEmpty() || !!mzBad().length; });
document.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.mz){ const bad = mzBad(); document.querySelectorAll("[data-mz]").forEach(i => i.closest(".mz").classList.toggle("bad", [...i.closest(".mz").querySelectorAll("[data-mz]")].some(q => bad.includes(q.dataset.mz) && q.value))); } });
// On a free weekend day Start offers the weekly measurement; training mornings stay as they are.
const measureRow = sel => sel === today() && [0, 6].includes(parseYmd(sel).getDay()) && !blockDayRaw(sel) && weekDue() ? `<button class="note-row" data-act="measure"><span>Wpisz pomiar tygodnia</span>${CHEV}</button>` : "";

/* What the coach reads. */
function trendsText(){
  const w = {up:"poprawia się", flat:"stoi", down:"pogarsza się", move:"zmienia się (bez oceny)", early:"za mało pomiarów na trend"};
  const a = METRICS.map(m => { const all = m.get(); if (!all.length) return ""; const t = trendNow(m, all), z = all[all.length - 1], v = verdict(m, t); return "- " + m.n + ": " + mText(m, z) + " (" + z.d + ")" + (m.sub && m.sub(z.v) ? ", talia/wzrost " + m.sub(z.v) + " (cel poniżej 0,50)" : "") + "; " + w[v] + (t.dir ? ", " + chText(m, t) + " w " + (t.days > 100 ? 12 : 3) + " mies." : "") + ", pomiarów: " + t.n; }).filter(Boolean);
  return a.length ? "\n\nTRENDY (policzone przez aplikację; pojedyncze wahania pomijaj, wnioski wyciągaj tylko z kierunku; sen i energia mówią, ile obciążenia uniesie teraz; ciśnienia i zdrowia nie diagnozuj; bez kalorii i diet):\n" + a.join("\n") : "";
}
