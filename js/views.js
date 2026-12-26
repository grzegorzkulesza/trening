"use strict";
/* ---------- views ---------- */
const CLAUDE_TAG_DAYS = 7;
// Plan slot behind an item; a block item gets one made from its own plan, so edits stay with today's session.
const slotOfItem = it => it.part != null ? {key:it.key, pattern:exOf(it.planEx).pattern, ex:it.planEx, load:it.planLoad, reps:it.planReps, block:true} : slotByKey(it.key);
function itemRow(it, i, tappable, date){
  const ex = exOf(it.ex), sl = it.part != null ? null : slotByKey(it.key);
  const changed = it.ex !== it.planEx || it.load !== it.planLoad || it.reps !== it.planReps;
  const byClaude = it.claudeAt ? Date.now() - it.claudeAt < CLAUDE_TAG_DAYS * 86400000 && !changed : sl && sl.claudeAt && Date.now() - sl.claudeAt < CLAUDE_TAG_DAYS * 86400000 && sl.ex === it.ex && sl.load === it.load && sl.reps === it.reps;
  const tag = it.swap ? `<span class="tag">zamiana na dziś</span>` : changed || it.userEdit ? `<span class="tag">zmienione</span>` : byClaude ? `<span class="tag up">od Claude</span>` : "";
  const b = it.sets && it.scheme ? {r:setReps(it).join("-"), rest:setLoadsText(it)} : boardDose(it.ex, it.load, it.reps), last = lastPerf(it.ex, date || today());
  // Like Strong's "Previous" column: what he did last time with this exercise.
  const prev = last ? `<span class="prev">ostatnio ${esc(doseText(last.it.ex, last.it.load, last.it.reps))} · ${ddmm(last.date)}</span>` : "";
  const inner = `${boardRow(b.r, ex.name, b.rest, dotHtml(it.load), prev)}${tag}${tappable ? CHEV : ""}`;
  const act = tappable === "future" ? `data-act="fedit" data-date="${date}"` : `data-act="edit"`;
  return tappable ? `<button class="row" ${act} data-key="${it.key}">${inner}</button>` : `<div class="row">${inner}</div>`;
}
// Format of a part split for its header: the count in bold ("6 rounds", "5 × 5", "EMOM 8 rounds"), the rest after it,
// and what comes between it and the part before ("potem", "przerwa 3:00"), shown between the two cards.
// A rest written into a later part ("… · przerwa 2:00") is shown as the line between parts, like "Część" days, not in the part's heading.
function fmtParts(f, pi){
  const r = pi ? String(f).match(/^(.*?)(?: · )?przerwa (\d+:\d\d)(?: · )?(.*)$/) : null;
  if (r && !/^Część/.test(f)){ const x = fmtPartsRaw([r[1], r[3]].filter(Boolean).join(" · ")); return {...x, before:"przerwa " + r[2]}; }
  return fmtPartsRaw(f);
}
function fmtPartsRaw(f){
  let m;
  if ((m = f.match(/^(\d+) rounds?,? ?(?:· )?(.*)$/))) return {main:m[1] + " rounds", rest:m[2]};
  if ((m = f.match(/^AMRAP (\d+) min,? ?(.*)$/))) return {main:"AMRAP " + m[1] + " min", rest:m[2]};
  if ((m = f.match(/^(Potem )?EMOM (\d+) min(.*)$/))) return {main:"EMOM " + roundsText(+m[2]), rest:"", before:m[1] ? "potem" : ""};
  if ((m = f.match(/^(\d+) intervals? (for time)?(?: · )?(.*)$/))) return {main:m[1] + " intervals", rest:[m[2], m[3]].filter(Boolean).join(" · ")};
  if ((m = f.match(/^(\d+(?:-\d+)+)(?: · (.*))?$/))){ const a = m[1].split("-"); return {main:a.every(x => x === a[0]) ? a.length + " sets" : m[1], rest:m[2] || ""}; }
  if ((m = f.match(/^(\d+(?:-\d+)+) (for time.*)$/))) return {main:m[1], rest:m[2]};
  if ((m = f.match(/^(\d+ × [^·]+?)(?: · (.*))?$/))) return {main:m[1], rest:m[2] || ""};
  if ((m = f.match(/^(Część \d+)(?:, )?(.*?)(?: · po (\d+:\d+) przerwy)?$/))) return {main:m[1], rest:m[2], before:m[3] ? "przerwa " + m[3] : ""};
  return {main:f, rest:""};
}
// A block day as cards, one per part: its format as the first row, then the items. rowFn draws one item.
function blockSections(b, items, rowFn, head = "Workout", partFn = null, headFn = null){
  return b.parts.map((p, pi) => { const its = items.filter(it => (it.part || 0) === pi), many = its.length > 1, f = fmtParts(p.fmt, pi);
    return `${f.before && pi ? `<p class="fmt-sep"><i></i>${esc(f.before)}<i></i></p>` : ""}<section class="sec">${pi === 0 && head ? `<h2 class="sec-h">${esc(head)}${b.parts.length === 1 && !headFn && f.rest ? `<small>${esc(f.rest)}</small>` : ""}</h2>` : ""}<div class="card">${b.parts.length === 1 && !headFn && head ? "" : `<div class="fmt-h">${headFn ? headFn(pi, p, f) : `<b>${esc(f.main)}</b>${f.rest ? `<span>${esc(f.rest)}</span>` : ""}`}</div>`}${partFn ? partFn(pi, p) : ""}${its.map((it, i) => rowFn(it, many ? i : null)).join("")}</div></section>`; }).join("");
}
// Every training screen: title = the name on the day list (Strength / Conditioning / Mobility); date, type and status in the line above.
const kickerOf = (kind, date, b, extra) => [dayLabel(parseYmd(date)), b ? BLOCK_SUB[b.type] : null, b && b.noeq ? "Bez sprzętu" : null, ...(extra || [])].filter(Boolean).join(" · ");
const dayMore = date => `<button class="noeq-btn" data-act="day-menu" data-date="${esc(date)}">Zmień</button>`;
// What the no-equipment day replaces: the exercises of the planned day, by name.
const noEqWas = date => { const r = blockDayRaw(date); return r ? [...new Set(r.parts.flatMap(p => p.items.map(([id]) => id[0] === "@" ? exOf((slotByKey(id.slice(1)) || {}).ex || SLOT_EX[id.slice(1)]).name : exOf(id).name)))].join(" · ") : ""; };
// No equipment: a labelled button in the top bar on days still to do (N5); on, it is outlined and the dumbbell is crossed out.
const IC_DB = x => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>${x ? '<path d="M3 3l18 18"/>' : ""}</svg>`;
const noEqBtn = (date, b) => !b || !date || date < today() ? ""
  : `<button class="noeq-btn${b.noeq ? " on" : ""}" data-act="noeq" data-date="${esc(date)}" aria-pressed="${b.noeq ? "true" : "false"}">${IC_DB(b.noeq)}${b.noeq ? "Bez sprzętu" : "Sprzęt"}</button>`;
// Move a day's training to another day (button in the top bar of days still to do).
const IC_MOVE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M10 15h6M13 12l3 3-3 3"/></svg>`;
const moveBtn = (date, b) => !b || !date || date < today() ? "" : `<button class="noeq-btn" data-act="move" data-date="${esc(date)}">${IC_MOVE}Przenieś</button>`;
function moveSheetHtml(from){
  const b = blockDayRaw(from); if (!b) return "";
  const src = srcOf(from), opts = [];
  for (let i = -3; i <= 10; i++){ const d = addDays(from, i); if (d === from || d < today()) continue;
    const there = blockDayRaw(d), done = Object.values(S.sessions).some(x => x.v === 2 && x.date === d && x.status === "done");
    if (done) continue;
    const pd = parseYmd(d), dn = ["Niedziela","Poniedziałek","Wtorek","Środa","Czwartek","Piątek","Sobota"][pd.getDay()];
    opts.push(`<button class="row move-row" data-act="move-to" data-from="${esc(from)}" data-to="${esc(d)}"><span class="move-d"><b>${dn}</b> ${ddmm(d)}</span><span class="move-what">${there ? "zamiana: " + esc(BLOCK_TITLE[there.type]) : "wolne"}</span>${CHEV}</button>`); }
  const back = src && src !== from ? `<button class="btn outline" data-act="move-to" data-from="${esc(from)}" data-to="${esc(src)}">Wróć na ${ddmm(src)}</button>` : "";
  return `<div class="sheet move-sheet" role="dialog" aria-modal="true" aria-label="Przenieś trening">${SHEET_X}
    <header class="as-head"><h2>Przenieś</h2></header>
    <p class="how-meta"><span>${esc(BLOCK_TITLE[b.type])} · ${ddmm(from)}</span></p>
    <div class="card">${opts.join("")}</div>${back}</div>`;
}
const blockHeader = (kind, date, b, items) => `<header class="head"><div><p class="kicker">${kickerOf(kind, date, b)}</p><h1 class="title">${esc(wodTitle(b, items))}</h1>${goalHtml(b, items, date)}</div></header>${adaptBar(date)}`;
const planItems = group => (group === "circuit" ? circuitFor(tomorrow()) : slotsOf(group)).map(sl => ({key:sl.key, ex:sl.ex, load:sl.load, reps:sl.reps, planEx:sl.ex, planLoad:sl.load, planReps:sl.reps}));
function sessionFor(kind){ const x = S.sessions[sessionId(kind)]; return x && x.v === 2 ? x : null; }
const reviewFor = id => (S.reviews || {})[id] || null;
function latestReview(){ return Object.values(S.reviews || {}).sort((a, b) => String(b.date + b.id).localeCompare(String(a.date + a.id)))[0] || null; }
function seenReview(){ try { return localStorage.getItem("trening:seen-review") || ""; } catch(e){ return ""; } }
function reviewHtml(r, withOk){
  return `<section class="verdict"><p class="kicker" style="margin:0">Ocena treningu · ${esc(shortDate(String(r.date).slice(0, 10)))}</p><p class="t">${esc(r.title || "Ocena")}</p>
    ${r.changes && !/^bez zmian/.test(r.changes) ? `<p style="margin:10px 0 0;color:var(--ink)"><strong>Zmiany w planie</strong><br>${esc(r.changes).split("; ").join("<br>")}</p>` : ""}${r.text ? `<p>${esc(r.text)}</p>` : ""}
    ${withOk ? `<button class="btn outline" style="height:52px;font-size:16px" data-act="seen" data-id="${esc(r.id)}">OK</button>` : ""}</section>`;
}
function summaryLine(s){
  if (s.kind === "strength") return roundsText(s.rounds) + " · " + s.items.length + " " + plural(s.items.length, "ćwiczenie", "ćwiczenia", "ćwiczeń");
  return s.items.length + " " + plural(s.items.length, "ćwiczenie", "ćwiczenia", "ćwiczeń");
}
// What belongs to one day under the week strip; swiping days moves only this.
function dayPageHtml(sel){
  const r = latestReview(), isToday = sel === today();
  return `${dayCardsHtml(sel)}
    ${isToday && r && r.id !== seenReview() && r.date !== sel && S.sessions[r.id] ? `<button class="note-row" data-act="detail" data-id="${esc(r.id)}"><span><small>Trener po ostatnim treningu</small>${esc(r.title || "Ocena")}</span>${CHEV}</button>` : ""}
    ${isToday && !Sync.url ? `<button class="linkbtn" data-act="go" data-v="settings">Połącz arkusz Google, żeby Claude oceniał treningi i zmieniał plan.</button>` : ""}`;
}
// Streak dots: weekdays as columns, weeks as rows, this week at the bottom. on = trained, miss = planned and missed,
// now = planned today and not done yet, off = nothing planned, fut = still ahead.
function streakWeeks(n){
  const done = new Set(trainedSessions().map(x => x.date)), mon = mondayOf(today(), 1 - n);
  return [...Array(n)].map((_, w) => [...Array(7)].map((_, i) => { const x = new Date(mon); x.setDate(x.getDate() + w * 7 + i); const d = ymd(x);
    return {d, c:dayState(d, done.has(d))}; }));
}
function dayState(d, done){
  const t = today(), w = parseYmd(d).getDay(), log = ((S.profile.plan || {}).log || {})[ymd(mondayOf(d))];
  const planned = planWeek(d) ? !!blockDayRaw(d) : log ? log.includes(w) : d >= BLOCK.start && !blockOff(d) && (S.profile.schedule.includes(w) || (S.profile.condSchedule || []).includes(w));
  // Days without training are just empty: no "missed" marks.
  return done ? "on" : d > t ? "fut" : d === t && planned ? "now" : "off";
}
function streakMini(){
  const cells = streakWeeks(4).flat().map(x => `<i class="${x.c}"></i>`).join("");
  return `<button class="icon-btn streak-mini" data-act="go" data-v="coverage" aria-label="${trainedSessions().length} treningów od początku, ostatnie 4 tygodnie. Pokrycie"><span class="sm-grid" aria-hidden="true">${cells}</span></button>`;
}
// Today's workout still to do: which kind, for the one button on Start.
function startable(){ const b = blockDay(today()); if (!b || blockOff(today())) return null; const k = blockKind(b); return [sessOf(today()), sessOf(today() + "-cond")].some(isDone) ? null : k; }
function renderHome(){
  if (S.cheerCard) setTimeout(() => { S.cheerCard = null; }, 0);
  const d = new Date(), r = latestReview(), sel = selDate();
  // Overall level as a small ring gauge (tap: Progres) and a gear (tap: Sprzęt i plan) instead of a menu.
  const O = overallSeries(levelHistory()), ov = O.length ? O[O.length - 1].level : null, C = 2 * Math.PI * 19;
  const g = groupOf(ov);
  const gauge = `<button class="icon-btn lvl-badge" data-act="go" data-v="progress" aria-label="${ov == null ? "Progres" : g.name + ", poziom ogólny " + ov + " na 100. Progres"}">${badge(g, 44, ov == null)}</button>`;
  const menuBtn = `<button class="icon-btn" data-act="go" data-v="settings" aria-label="Ustawienia">${GEAR}</button>`;
  // One compact line: the week strip below already shows where you are.
  const sd2 = parseYmd(sel), yest = ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  const when = sel === today() ? "Dziś" : sel === tomorrow() ? "Jutro" : sel === yest ? "Wczoraj" : cap(DAYS[sd2.getDay()]);
  // Three lengths; fitDayTitle() keeps the longest that fits on one line (e.g. "Poniedziałek, 26 października" on a narrow phone).
  const rel = ["Dziś", "Jutro", "Wczoraj"].includes(when), wShort = rel ? when : cap(DAYS_SHORT[sd2.getDay()]) + ".";
  const fits = [when + ", " + sd2.getDate() + " " + MONTHS[sd2.getMonth()], wShort + ", " + sd2.getDate() + " " + MONTHS[sd2.getMonth()], wShort + ", " + sd2.getDate() + "." + (sd2.getMonth() + 1)];
  const head = `<header class="head home-head"><h1 class="title day-h" aria-label="${esc(dayLabel(sd2))}" data-fits="${esc(JSON.stringify(fits))}">${esc(fits[0])}</h1>${menuBtn}</header>`;
  const isToday = sel === today();
  const go1 = isToday && startable();
  return `<section class="screen tabbed home">${head}
    ${S.syncErr ? `<p class="banner">${esc(S.syncErr)}</p>` : ""}
    ${weekStripHtml()}
    <div class="day-body"><div class="day-track"><div class="day-page">${dayPageHtml(sel)}</div></div></div>${planCard()}${go1 ? `<div class="home-go"><button class="btn" data-act="start-now" data-kind="${go1}">${S.sessions[sessionId(go1)] && bdActive(S.sessions[sessionId(go1)]) ? "Wróć do tablicy" : "Zaczynam"}</button></div>` : ""}</section>`;
}
function reviewBlock(s, r){
  if (S.reviewing === s.id) return `<section class="verdict"><div class="wait"><i></i><p class="t" style="margin:0">Claude ocenia trening…</p></div><p>Czyta notatkę i sprawdza plan. Zwykle trwa to do minuty.</p></section>`;
  const p = Sync.pendingReview();
  if (p && p.id === s.id && S.reviewErr) return `<section class="verdict"><p class="t" style="margin:0">Oceny jeszcze nie ma</p><p>${esc(S.reviewErr)}</p><button class="btn outline" style="height:52px;font-size:16px" data-act="review">Spróbuj teraz</button></section>`;
  if (r) return reviewHtml(r, false);
  return `<p class="note">${Sync.url ? "Ocena pojawi się tutaj, gdy uda się połączyć z arkuszem." : "Połącz arkusz Google w ustawieniach, żeby Claude oceniał treningi zaraz po zapisaniu."}</p>`;
}
function renderPrep(){
  const s = current(), strength = s.kind === "strength", cond = s.kind === "cond";
  const head = title => `<div class="topbar"><button class="icon-btn" data-act="home" aria-label="Wróć do dnia">${BACK}</button></div><header class="head"><div><p class="kicker">${kickerOf(s.kind, today(), null)}</p><h1 class="title">${kindLabel(s.kind)}</h1></div></header>`;
  if (s.status === "done") return doneScreen(s);
  if (s.block){
    return `<section class="screen"><div class="topbar" style="justify-content:space-between"><button class="icon-btn" data-act="home" aria-label="Wróć do dnia">${BACK}</button>${s.status === "prep" ? dayMore(s.date) : ""}</div>${blockHeader(s.kind, s.date, s.block, s.items)}
      ${warmCard(s.items)}
      ${blockSections(s.block, s.items, (it, i) => itemRow(it, i, true))}
      ${coolCard(s.items, s.date)}
      <div class="stick"><button class="btn" data-act="board">${bdActive(s) ? "Wróć do tablicy" : "Zaczynam"}</button><button class="btn plain" data-act="note">Wpisz wynik</button></div></section>`;
  }
  if (strength){
    return `<section class="screen">${head("Plan na dziś")}
      ${warmCard(s.items)}
      <section class="sec"><div class="sec-row"><h2 class="sec-h">Circuit${s.plan ? " " + s.plan : ""}</h2>
        <div class="stepper" role="group" aria-label="Liczba rund"><button class="round-btn" data-act="rounds" data-d="-1" aria-label="Mniej rund" ${s.rounds <= 1 ? "disabled" : ""}>−</button><span class="val">${roundsText(s.rounds)}</span><button class="round-btn" data-act="rounds" data-d="1" aria-label="Więcej rund" ${s.rounds >= 5 ? "disabled" : ""}>+</button></div></div>
        <div class="card">${s.items.map((it, i) => itemRow(it, i, true)).join("")}</div>
        ${bbWarmNote(s.items)}</section>
      ${finRow(s.fin)}${coolCard(s.items, s.date)}
      <div class="push"><button class="btn" data-act="note">Wpisz wynik</button></div></section>`;
  }
  if (cond){
    const it = s.items[0], intervals = it && exOf(it.ex).interval, test = it && exOf(it.ex).test;
    return `<section class="screen">${head(test ? "Test" : intervals ? "Intervals" : "Steady")}
      <section class="sec"><h2 class="sec-h">${cap(estText("cond", s.items))}${intervals || test ? "" : " · tempo rozmowy"}</h2><div class="card">${s.items.map(x => itemRow(x, null, !test)).join("")}</div>
        <p class="note">${test ? "Najpierw 5 minut spokojnie." : intervals ? "Najpierw 5 minut spokojnie, na koniec 4 minuty spokojnie." : "Masz więcej czasu? Wydłuż do 45 minut."}</p></section>
      ${test ? "" : coolCard(s.items, s.date)}
      <div class="push"><button class="btn" data-act="note">Wpisz wynik</button></div></section>`;
  }
  return `<section class="screen">${head("Plan na dziś")}
    <section class="sec"><h2 class="sec-h">${cap(estText("mobility", s.items))}</h2><div class="card">${s.items.map(it => itemRow(it, null, true)).join("")}</div></section>
    <div class="push"><button class="btn" data-act="note">Zrobione</button></div></section>`;
}
// Details of a done session: what was done, the note and Claude's review. Same screen for today and for past days.
const pm5Text = p => [p.dist ? p.dist + " m" : "", p.time ? mmss(p.time) : "", p.split ? mmss(p.split) + " /500 m" : "", p.spm ? p.spm + " s/m" : "", p.hr ? p.hr + " bpm" : ""].filter(Boolean).join(" · ");
// Header of a part on a done session: what was done, with the plan struck through when it differs.
function doneHead(s){
  return (pi, p, f) => {
    const c = partCount(p.fmt); if (!c || !partMod(s, pi)) return `<b>${esc(f.main)}</b>${f.rest ? `<span>${esc(f.rest)}</span>` : ""}`;
    const n = partDone(s, pi), main = c.emom ? "EMOM " + roundsText(n) : /^\d+ rounds?/.test(p.fmt) ? n + " rounds" : roundsText(n);
    return `<b>${esc(main)}</b><span class="struck">${esc(f.main)}</span>`;
  };
}
// After a workout: one light summary. Stats, Claude's review, what is new and a one-line gist; the full record is one tap away.
const MORE = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>`;
const IC_UPS = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--hot)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17l6-6 4 4 7-8"/><path d="M15 7h6v6"/></svg>`;
const IC_BARS = `<svg width="24" height="24" viewBox="0 0 30 30" fill="none" stroke="var(--hot)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 15h22"/><path d="M7 9v12M10 7v16M20 7v16M23 9v12"/></svg>`;
const IC_BOLTS = `<svg width="22" height="22" viewBox="0 0 30 30" aria-hidden="true"><path d="M17 3L6 17h8l-2 10 12-15h-8z" fill="var(--hot)"/></svg>`;
function gistOf(s){
  const its = s.items || [], dose = it => [exOf(it.ex).name, doseText(it.ex, it.load, it.reps)].filter(Boolean).join(" ");
  const parts = s.block ? s.block.parts.map((p, pi) => ({main:fmtParts(p.fmt).main, its:its.filter(it => (it.part || 0) === pi)})) : [{main:s.kind === "strength" ? "Circuit · " + roundsText(s.rounds) : kindLabel(s.kind), its}];
  const tail = scoreText(s) ? "Wynik: " + scoreText(s) : "";
  return {main:parts.map(p => p.main).join(" + "), sub:parts.map(p => p.its.map(dose).join(" · ")).filter(Boolean), tail};
}
// Session time for the summary strip: what he entered, or what the format fixes (AMRAP 15 = 15 min). Never a plan estimate.
function sessTime(s){
  if (s.dur) return mmss(s.dur);
  const t = scoreType(s), sc = s.score || {};
  if (t){
    if ((t.k === "fortime" || t.k === "ftornot" || t.k === "nft") && sc.time) return mmss(sc.time);
    if (t.k === "intervals" && scoreMode(s) === "total" && sc.total) return mmss(sc.total);
    if (t.k === "amrap") return t.min + " min";
    if (t.k === "deathby" && sc.rounds != null) return (sc.rounds + (sc.reps ? 1 : 0)) + " min";
    if (t.k === "steady" && s.block.min) return s.block.min + " min";
  }
  if (s.block && s.block.parts.length === 1){ const k = fmtKind(s.block.parts[0].fmt); if (k.k === "emom") return k.min + " min"; }
  return "";
}
// Effort as the same five rising bars he taps after a workout.
const effBars = n => `<span class="eff-mini" role="img" aria-label="${n ? "Wysiłek " + n + " z 5, " + EFF_TXT[n].toLowerCase() : "Wysiłek nie podany"}">${[1,2,3,4,5].map(k => `<i class="${n >= k ? "on" : ""}" style="height:${25 + k * 15}%"></i>`).join("")}</span>`;
// Time · Scaling · Effort: the same three facts for every workout, on the summary and in the details.
const finStrip = s => `<section class="sec"><div class="fin-stats" data-k="stats">
  ${scoreText(s) && scoreType(s).k !== "intervals" ? `<div><small>Wynik</small><b>${esc(scoreText(s).replace(" rounds", ""))}</b></div>` : sessTime(s) ? `<div><small>Czas</small><b>${sessTime(s)}</b></div>` : ""}
  <div><small>Wersja</small><b>${sessionMod(s) ? "Modified" : "Rx"}</b></div>
  <div><small>Wysiłek</small>${effBars(effOf(s))}</div></div></section>`;
function doneScreen(s){
  const tr = s.kind === "strength" || s.kind === "cond", isToday = s.date === today(), r = reviewFor(s.id);
  const head = `<div class="topbar" style="justify-content:space-between"><button class="icon-btn" data-act="home" aria-label="Wróć do dnia">${BACK}</button><button class="icon-btn" data-act="done-menu" data-id="${esc(s.id)}" aria-label="Więcej">${MORE}</button></div><header class="head"><div><p class="kicker">${kickerOf(s.kind, s.date, s.block)}</p><h1 class="title">${esc(sessTitle(s))}</h1></div></header>`;
  const stats = tr ? finStrip(s) : "";
  const review = tr ? (isToday || S.reviewing === s.id || (Sync.pendingReview() || {}).id === s.id ? reviewBlock(s, r) : r ? reviewHtml(r, false) : "") : "";
  const news = tr ? newsOf(s) : [];
  const newsSec = news.length ? `<section class="sec"><h2 class="sec-h">Nowe</h2><div class="card fin-news">${news.map(x => `<div class="fin-row"><span class="fin-ic">${x.group ? badge(x.group, 36) : x.icon === "bar" ? IC_BARS : IC_UPS}</span><span class="fin-t"><b>${esc(String(x.big || x.t).replace(/^× (\d+)/, "$1 ×"))}</b><small>${esc(x.lab || x.k)}</small></span></div>`).join("")}</div></section>` : "";
  const g = gistOf(s);
  const gist = `<section class="sec"><h2 class="sec-h">Trening</h2><button class="card fin-gist" data-act="done-det" data-id="${esc(s.id)}"><span class="fin-t"><b>${esc(g.main)}</b>${g.sub.map(x => `<span>${esc(x)}</span>`).join("")}${g.tail ? `<span>${esc(g.tail)}</span>` : ""}</span>${CHEV}</button></section>`;
  const ev = tr && S.justDone === s.id && levelUpOf(news) ? levelUpHtml(news, true) : "";
  return `<section class="screen fin">${head}${stats}${review}${newsSec}${gist}
    ${s.photoLost && photoOf(s.id) ? `<p class="note">Zdjęcie nie dotarło do Claude. Zaktualizuj skrypt w arkuszu i zapisz notatkę jeszcze raz.</p>` : ""}${ev}</section>`;
}
// The full record of a done workout: everything that was done, the result, effort and the note.
function doneDetails(s){
  const strength = s.kind === "strength", cond = s.kind === "cond";
  const tr = strength || cond, eff = tr || !effOf(s) ? "" : " · wysiłek " + EFF_TXT[effOf(s)];
  const scoreRow = pi => pi === 0 && scoreText(s) ? `<div class="row"><span class="main"><span class="name">Wynik</span></span><b style="font-size:20px;font-variant-numeric:tabular-nums">${esc(scoreText(s))}</b></div>` : "";
  const pm5 = s.pm5 ? `<div class="row"><span class="main"><span class="name">PM5</span><span class="sub">${esc(pm5Text(s.pm5))}</span></span></div>` : "";
  const done = s.block
    ? `${blockSections(s.block, s.items || [], doneRow, null, (pi) => scoreRow(pi), doneHead(s))}${pm5 ? `<section class="sec"><div class="card">${pm5}</div></section>` : ""}`
    : `<section class="sec"><h2 class="sec-h">${(strength ? "Circuit" + (planOfSession(s) ? " " + planOfSession(s) : "") + " · " + roundsText(s.rounds) : cond ? "Conditioning" : "Mobility") + eff}</h2><div class="card">${(s.items || []).map((it, i) => doneRow(it, strength ? i : null)).join("")}${pm5}</div></section>${strength && s.fin ? finRow(s.fin) : ""}`;
  return `<section class="screen"><header class="head"><div style="flex-direction:row;align-items:center;gap:12px"><button class="icon-btn" data-act="go" data-v="${esc(S.detBack || "home")}" aria-label="Wróć">${BACK}</button><h1 class="title" style="font-size:28px">${esc(sessTitle(s))}</h1></div></header>
    <p class="kicker" style="margin-top:-8px">${kickerOf(s.kind, s.date, s.block)}</p>
    ${tr ? finStrip(s) : ""}${tr ? warmCard(s.items || []) : ""}${done}${tr ? coolCard(s.items || [], s.date) : ""}
    ${s.note ? `<section class="sec"><h2 class="sec-h">Twoja notatka</h2><div class="verdict"><p>${esc(s.note)}</p></div></section>` : ""}
    <div class="push"><button class="btn plain" data-act="edit-done" data-id="${esc(s.id)}">Popraw wynik</button></div></section>`;
}
// Plan of the next Strength day, on the screen of a done session.
function nextPlanHtml(){
  const n = nextStrength(); if (!n) return "";
  const label = DAYS[parseYmd(n.date).getDay()] + ", " + parseYmd(n.date).getDate() + " " + MONTHS[parseYmd(n.date).getMonth()];
  if (n.block) return `<section class="sec"><h2 class="sec-h">Następny trening · ${esc(label)} · ${esc(BLOCK_TITLE[n.block.type])}</h2></section>${blockSections(n.block, n.items, (it, i) => itemRow(it, i, false), null)}`;
  return `<section class="sec"><h2 class="sec-h">Plan na następny trening · ${esc(label)}</h2><div class="card">${n.items.map((it, i) => itemRow(it, i, false)).join("")}</div></section>`;
}
// Plan of a future day, read-only.
// Warm-up written out in full, as it goes on the whiteboard: the same on today's plan and on any other day.
// Warm-up sets for the barbell lift of the day, before the first round.
function bbWarmNote(items, word = "rundą"){
  const b = (items || []).find(it => LOADS[it.load] && LOADS[it.load].bb && LOADS[it.load].bb > BAR); if (!b) return "";
  const half = bbNear(LOADS[b.load].bb / 2);
  return `<p class="note">${esc(exOf(b.ex).name)} przed pierwszą ${word}: 5 × pusty gryf${half > BAR ? ", 3 × " + plKg(half) + " kg" : ""}.</p>`;
}
// Cool-down shown like the warm-up, after the workout.
const coolCard = (items, date) => `<section class="sec"><h2 class="sec-h">Cool-down</h2><div class="lines">${cooldownFor(items, date).map(w => { const b = boardText(w.dose); return `<button class="row cool-row" data-act="how" data-ex="${esc(w.id)}" data-dose="${esc(w.dose)}" aria-label="${esc(w.name)}: jak zrobić">${boardRow(b.r, w.name, b.rest)}${CHEV}</button>`; }).join("")}</div></section>`;
// How to do a cool-down move: steps, where to feel it, and a page with a picture.
// A plain countdown for holds of 20 s or more: one button, Start and Stop.
function holdTimerHtml(dose){
  const m = String(dose || "").match(/(\d+)\s*s\b/), sec = m ? +m[1] : 0;
  if (sec < 20) return "";
  return `<div class="hold-timer" data-sec="${sec}"><span class="ht-time" aria-live="off">${mmss(sec)}</span><button class="btn ht-btn" data-act="hold-timer">Start</button></div>`;
}
function howSheetHtml(id, dose){
  const ex = EX[id], h = COOL_HOW[id]; if (!ex || !h) return "";
  return `<div class="sheet how-sheet" role="dialog" aria-modal="true" aria-label="${esc(ex.name)}">${SHEET_X}
    <header class="as-head"><h2>${esc(ex.name)}</h2></header>
    <p class="how-meta"><b>${esc(dose || "")}</b><span>${esc(h.feel)}</span></p>
    ${holdTimerHtml(dose)}
    <img class="how-img" src="img/cool/${id}.jpg" alt="" onerror="this.remove()" width="800" height="503">
    <ol class="how-steps">${h.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>`;
}
const warmCard = items => { const W = warmupFor(items); return !W.length ? "" : `<section class="sec"><h2 class="sec-h">Warm-up${W.rounds ? `<small>${W.rounds} rundy</small>` : W.note ? `<small>${esc(W.note)}</small>` : ""}</h2><div class="lines">${W.map(w => { const b = boardText(w.dose); return `<div class="ln">${boardRow(b.r, w.name, b.rest)}</div>`; }).join("")}</div>${W.after ? `<p class="hint">${esc(W.after)}</p>` : ""}</section>`; };
function planScreen(date, kind){
  const b = blockFor(date, kind);
  if (b){ const its = blockItems(date);
    return `<section class="screen"><div class="topbar" style="justify-content:space-between"><button class="icon-btn" data-act="home" aria-label="Wróć do dnia">${BACK}</button>${b && date >= today() ? dayMore(date) : ""}</div>${blockHeader(kind, date, blockInfo(b), its)}
      ${warmCard(its)}${blockSections(blockInfo(b), its, (it, i) => itemRow(it, i, date >= today() && blockDay(date) ? "future" : false, date))}${coolCard(its, date)}</section>`; }
  const day = dayFor(date) || {date, kind}, strength = kind === "strength";
  const its = strength ? dayPlanItems(day.kind === "strength" ? day : {date, kind:"strength", plan:null})
    : (kind === "cond" ? [slotByKey(condKey(date))].filter(Boolean) : slotsOf("mobility")).map(sl => ({key:sl.key, ex:sl.ex, load:sl.load, reps:sl.reps, planEx:sl.ex, planLoad:sl.load, planReps:sl.reps}));
  const head = `<div class="topbar"><button class="icon-btn" data-act="home" aria-label="Wróć do dnia">${BACK}</button></div><header class="head"><div><p class="kicker">${kickerOf(kind, date, null)}</p><h1 class="title">${kindLabel(kind)}</h1></div></header>`;
  return `<section class="screen">${head}${strength ? warmCard(its) : ""}
    <section class="sec"><h2 class="sec-h">${strength ? "Circuit " + (day.plan || nextPlan(date)) + " · " + roundsText(S.profile.rounds) : kind === "cond" ? condLabel(condKey(date)) : "Mobility"} · ${estText(kind, its, S.profile.rounds, strength ? finFor(date) : null)}</h2>
      <div class="card">${its.map((it, i) => itemRow(it, strength ? i : null, false)).join("")}</div>
      ${strength ? bbWarmNote(its) : ""}</section>${strength ? finRow(finFor(date)) : ""}${kind !== "mobility" ? coolCard(its, date) : ""}</section>`;
}
const condLabel = k => k === "c-int" ? "Intervals" : k === "c-test" ? "Test" : "Steady";
const kindLabel = k => k === "strength" ? "Strength" : k === "cond" ? "Conditioning" : "Mobility";
function renderNote(){
  const s = current(), strength = s.kind === "strength", cond = s.kind === "cond";
  if (s.rx == null && s.kind !== "mobility"){ s.rx = sessionMod(s) ? false : (s.status === "done" ? true : null); if (s.rx != null) commitSession(s, true); }
  return `<section class="screen"><div class="topbar"><button class="icon-btn" data-act="back-prep" aria-label="Wróć do planu">${BACK}</button></div>
    <header class="head"><div><p class="kicker">${esc(sessTitle(s))}</p><h1 class="title">Wynik</h1>
</div></header>
    ${s.block ? scoreCard(s) : strength ? timeCard(s) : ""}
    ${rxHtml(s)}
    ${s.kind !== "mobility" ? effHtml(effOf(s), "note", s.block ? EFF_TXT[s.block.effort] : null, effModeOf(s)) : ""}
    <div class="field note-field"><textarea id="sessionNote" data-note="1" rows="3" placeholder="Notatka dla trenera, jeśli chcesz">${esc(s.note)}</textarea></div>
    ${s.kind !== "mobility" ? (photoOf(s.id) ? `<div class="photo"><img src="${photoOf(s.id)}" alt="Zdjęcie po treningu"><span>Zdjęcie</span><button data-act="photo-del">Usuń</button></div>`
      : `<label class="photo-btn"><input type="file" id="pm5File" accept="image/*" capture="environment" hidden>Zdjęcie</label>`) : ""}
    <div class="stick"><button class="btn" data-act="finish" ${noteOk(s) ? "" : "disabled"}>Zapisz</button><p class="need" id="need">${esc(needText(s))}</p></div></section>`;
}
// Session time: switched off = not measured; switched on = minutes (and seconds) must be filled before saving.
const TM = {};
function tmOf(s){ if (!TM[s.id]) TM[s.id] = s.dur ? {m:String(Math.floor(s.dur / 60)), s:String(s.dur % 60).padStart(2, "0")} : {m:"", s:""}; return TM[s.id]; }
function tmSecs(t){ if (t.m === "") return null; const mm = +t.m, ss = t.s === "" ? 0 : +t.s; return ss < 60 && mm <= 90 && mm * 60 + ss > 0 ? mm * 60 + ss : null; }
const tmBad = s => { const t = tmOf(s); return (t.m !== "" || t.s !== "") && tmSecs(t) == null; };
const timeOk = s => s.kind !== "strength" || !s.timed || tmSecs(tmOf(s)) != null;
const noteOk = s => (s.block ? scoreOk(s) : timeOk(s)) && (s.kind === "mobility" || (effOf(s) != null && s.rx != null));
// What still has to be filled in, said under the button instead of leaving it grey without a reason.
function needText(s){
  const m = []; if (s.block ? !scoreOk(s) : !timeOk(s)) m.push("wynik"); if (s.kind !== "mobility"){ if (s.rx == null) m.push("Rx albo Modified"); if (effOf(s) == null) m.push("wysiłek"); }
  return m.length ? "Brakuje: " + m.join(", ") : "";
}
const syncFinish = s => { const b = $("[data-act=finish]"), n = $("#need"); if (b) b.disabled = !noteOk(s); if (n) n.textContent = needText(s); };
// Score fields by format: rounds + reps, last full minute, time, interval times or distance. Times are typed as digits ("358" = 3:58).
function scoreCard(s){
  const t = scoreType(s); if (!t) return "";
  const sc = s.score || {};
  const num = (k, lab, w) => `<label><input data-sc="${k}" inputmode="numeric" pattern="[0-9]*" maxlength="${w}" autocomplete="off" placeholder="0" value="${sc[k] ?? ""}" aria-label="${lab}">${lab}</label>`;
  // Time as two fields, minutes and seconds, like the workout time; n = interval number shown before the fields.
  const tim = (k, n) => { const v = sc[k], m = v ? String(Math.floor(v / 60)) : "", sx = v ? String(v % 60).padStart(2, "0") : "";
    const f = (p, val, ph, lab, w) => `<label><input data-sc="${k}" data-tp="${p}" inputmode="numeric" pattern="[0-9]*" maxlength="${w}" autocomplete="off" placeholder="${ph}" value="${val}" aria-label="${lab}${n ? " " + n : ""}">${lab}</label>`;
    return `<div class="lab-ms" data-tg="${k}">${n ? `<span class="lab-n">${n}</span>` : ""}${f("m", m, "0", "min", 2)}<b>:</b>${f("s", sx, "00", "s", 2)}</div>`; };
  const head = (a, b) => `<div class="lab-row"><span>${a}${b ? `<small>${b}</small>` : ""}</span></div>`;
  let body;
  if (t.k === "amrap") body = `<div class="lab-ms">${num("rounds", "rounds", 2)}<b>+</b>${num("reps", "reps", 3)}</div>`;
  else if (t.k === "deathby") body = `<div class="lab-ms">${num("rounds", "rounds", 2)}<b>+</b>${num("reps", /calor/i.test(s.block.parts[0].fmt) ? "cal" : "reps", 2)}</div>`;
  else if (t.k === "fortime") body = head("Czas", "Bez Warm-up") + tim("time");
  else if (t.k === "ftornot" || t.k === "nft") body = `<label class="lab-row"><span>Na czas<small>Bez Warm-up</small></span><input type="checkbox" class="sw" data-scft="1" ${sc.ft ? "checked" : ""} aria-label="Na czas"></label>` + (sc.ft ? tim("time") : "");
  else if (t.k === "intervals"){
    const tot = scoreMode(s) === "total";
    const mode = `<div class="choices sc-mode" style="grid-template-columns:1fr 1fr"><button class="choice ${tot ? "on" : ""}" data-act="sc-mode" data-v="total"><b>Łączny czas</b></button><button class="choice ${tot ? "" : "on"}" data-act="sc-mode" data-v="split"><b>Każda część</b></button></div>`;
    body = mode + (tot
      ? head("Czas od startu do końca") + tim("total")
      : head("Czasy części") + [...Array(t.n)].map((_, i) => tim("t" + i, String(i + 1))).join("")); }
  else if (t.k === "steady") body = head("Dystans") + `<div class="lab-ms">${num("dist", "m", 5)}</div>`;
  return body ? `<div class="card">${body}</div>` : "";
}
function timeCard(s){
  const t = tmOf(s);
  return `<div class="card"><label class="lab-row"><span>Czas treningu<small>Z Warm-up</small></span><input type="checkbox" class="sw" data-timed="1" ${s.timed ? "checked" : ""} aria-label="Podaj czas treningu"></label>
    ${s.timed ? `<div class="lab-ms ${tmBad(s) ? "bad" : ""}"><label><input id="durM" data-tm="m" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="0" value="${t.m}" aria-label="Minuty">min</label><b>:</b><label><input id="durS" data-tm="s" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="00" value="${t.s}" aria-label="Sekundy">s</label></div>` : ""}</div>`;
}
const backHead = (title, to) => `<header class="head"><div style="flex-direction:row;align-items:center;gap:12px"><button class="icon-btn" ${to ? `data-act="go" data-v="${to}"` : `data-act="home"`} aria-label="Wróć">${BACK}</button><h1 class="title" style="font-size:34px">${title}</h1></div></header>`;
function doneSessions(){ return Object.values(S.sessions).filter(s => s.v === 2 && s.status === "done").sort((a, b) => (b.date + b.kind).localeCompare(a.date + a.kind)); }
