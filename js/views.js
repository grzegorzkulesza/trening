"use strict";
/* ---------- views ---------- */
const CLAUDE_TAG_DAYS = 7;
// Plan slot behind an item; a block item gets one made from its own plan, so edits stay with today's session.
const slotOfItem = it => it.part != null ? {key:it.key, pattern:exOf(it.planEx).pattern, ex:it.planEx, load:it.planLoad, reps:it.planReps, block:true} : slotByKey(it.key);
function itemRow(it, i, tappable, date){
  const ex = exOf(it.ex), sl = it.part != null ? null : slotByKey(it.key);
  const changed = it.ex !== it.planEx || it.load !== it.planLoad || it.reps !== it.planReps;
  const byClaude = it.claudeAt ? Date.now() - it.claudeAt < CLAUDE_TAG_DAYS * 86400000 && !changed : sl && sl.claudeAt && Date.now() - sl.claudeAt < CLAUDE_TAG_DAYS * 86400000 && sl.ex === it.ex && sl.load === it.load && sl.reps === it.reps;
  const tag = it.swap ? `<span class="tag">zamiana</span>` : changed || it.userEdit ? `<span class="tag">zmienione</span>` : byClaude ? `<span class="tag up">od trenera</span>` : "";
  const b = it.sets && it.scheme ? {r:setReps(it).join("-"), rest:setLoadsText(it)} : boardDose(it.ex, it.load, it.reps);
  const inner = `${boardRow(b.r, ex.name, b.rest, dotHtml(it.load))}${tag}${tappable ? CHEV : ""}`;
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
// Every list of a training looks like the warm-up: a heading and quiet lines. Only the form for a changed workout uses cards.
// A part's heading is its format; the break before it stands next to it.
function blockSections(b, items, rowFn, head = "Workout", partFn = null, headFn = null, mins = null){
  const many = b.parts.length > 1;
  return b.parts.map((p, pi) => { const its = items.filter(it => (it.part || 0) === pi), f = fmtParts(p.fmt, pi), mod = headFn && headFn(pi, p, f, true), before = f.before && pi ? f.before : "";
    const rest = /^max reps/i.test(p.fmt) ? maxNote(p.fmt) : f.rest && !/^zapas/i.test(f.rest) && !headFn ? f.rest : "";
    const k = fmtKind(p.fmt).k, all = !mod && its.length === 1 && !its[0].sets && (k === "load" || k === "intervals") && /×/.test(shortFmt(p.fmt, its)) ? shortFmt(p.fmt, its) : k === "max" && !headFn ? "max" : "";
    const h = mod ? headFn(pi, p, f) : many ? esc(/^Część/.test(p.fmt) ? f.main : k === "max" ? "Test" : all && pi === 0 ? head || "" : all ? "Potem" : shortFmt(p.fmt, its)) : head ? esc(head) : "", lead = !many && head && !all && !["load", "max", "steady", "deathby", "part"].includes(k) ? f.main : "",   // how many times the list below is done
      sub = [before, [lead, rest].filter(Boolean).join(/^for time/.test(rest) ? " " : " · ")].filter(Boolean).join(" · ");
    return `<section class="sec">${h ? `<h2 class="sec-h">${h}${sub ? `<small>${esc(sub).replace(/(przerwa) (\d)/g, "$1\u00a0$2")}</small>` : ""}${mins ? secTime(mins[pi]) : ""}</h2>` : ""}<div class="${partFn ? "card" : "lines"}">${partFn ? partFn(pi, p) : ""}${its.map((it, i) => rowFn(it, its.length > 1 ? i : null)).join("").replace(/(<span class="rp">)[^<]*/, all ? (_, a) => a + esc(all) : "$&")}${k === "max" && mins && its.some(it => ["knee-wall", "dead-hang", "double-under"].includes(it.ex)) ? `<div class="how-in">${its.map(it => howList(it.ex)).join("")}</div>` : ""}</div></section>`; }).join("");
}
// Every training screen: title = the name on the day list (Strength / Conditioning / Mobility); date, type and status in the line above.
const kickerOf = (kind, date, b, extra) => [b ? BLOCK_SUB[b.type] : null, b && b.noeq ? "Bez sprzętu" : null, ...(extra || [])].filter(Boolean).join(" · ");
const dayMore = date => `<button class="noeq-btn" data-act="day-menu" data-date="${esc(date)}">Zmień</button>`;
// Move a day's training to another day.
function moveSheetHtml(from){
  const b = blockDayRaw(from); if (!b) return "";
  const src = srcOf(from), opts = [];
  for (let i = -3; i <= 10; i++){ const d = addDays(from, i); if (d === from || d < today()) continue;
    const there = blockDayRaw(d), done = Object.values(S.sessions).some(x => x.v === 2 && x.date === d && x.status === "done");
    if (done) continue;
    const pd = parseYmd(d), dn = ["Niedziela","Poniedziałek","Wtorek","Środa","Czwartek","Piątek","Sobota"][pd.getDay()];
    opts.push(`<button class="row move-row" data-act="move-to" data-from="${esc(from)}" data-to="${esc(d)}"><span class="move-d"><b>${dn}</b> ${ddmm(d)}</span><span class="move-what">${there ? esc(wodTitle(there, blockItems(d))) : "wolne"}</span>${CHEV}</button>`); }
  const back = src && src !== from ? `<button class="btn outline" data-act="move-to" data-from="${esc(from)}" data-to="${esc(src)}">Wróć na ${ddmm(src)}</button>` : "";
  return `<div class="sheet move-sheet" role="dialog" aria-modal="true" aria-label="Przenieś trening">${SHEET_X}
    <header class="as-head"><h2>Przenieś</h2></header>
    <p class="how-meta"><span>${esc(wodTitle(b, blockItems(from)))} z ${ddmm(from)}. Zajęty dzień zamieni się miejscami.</span></p>
    <div class="card">${opts.join("")}</div>${back}</div>`;
}
// The date (or the workout) sits between Back and the action, so the big title can be the workout itself.
const midDate = d => { const x = parseYmd(d); return cap(DAYS_SHORT[x.getDay()]) + ", " + x.getDate() + " " + MONTHS[x.getMonth()] + (d.slice(0, 4) === today().slice(0, 4) || d > today() ? "" : " " + d.slice(0, 4)); };
const topBar = (mid, back, right) => `<div class="topbar"><button class="icon-btn" ${back || 'data-act="home"'} aria-label="Wróć">${BACK}</button><span class="mid">${esc(mid)}</span>${right || '<span class="side"></span>'}</div>`;
const kickP = (...a) => { const k = kickerOf(...a); return k ? `<p class="kicker">${esc(k)}</p>` : ""; };
const blockHeader = (kind, date, b, items) => `<header class="head"><div>${kickP(kind, date, b)}<h1 class="title">${esc(wodTitle(b, items))}</h1>${goalHtml(b, items, date)}</div></header>${adaptBar(date)}`;
const reviewFor = id => (S.reviews || {})[id] || null;
function latestReview(){ return Object.values(S.reviews || {}).sort((a, b) => String(b.date + b.id).localeCompare(String(a.date + a.id)))[0] || null; }
function seenReview(){ try { return localStorage.getItem("trening:seen-review") || ""; } catch(e){ return ""; } }
// Changes as "was → is" under the day or the lift they belong to. Older reviews have lines without an arrow: those stay as they are.
function changesHtml(r){
  if (!r.changes || /^bez zmian/.test(r.changes)) return "";
  const out = []; let last = "";
  String(r.changes).replace(/\u00a0/g, " ").split("; ").forEach(x => {
    const d = x.match(/^(\d+)\.(\d+)(?: ([^:]+))?: (.*?) → (.*)$/), n = !d && x.match(/^Następny (.+?): (.*?) → (.*)$/);
    if (!d && !n){ out.push(`<p>${esc(x)}</p>`); last = ""; return; }
    let h; if (d){ const y = +r.date.slice(0, 4), k = "-" + d[2].padStart(2, "0") + "-" + d[1].padStart(2, "0"), at = y + k >= r.date ? y + k : y + 1 + k; h = cap(DAYS[parseYmd(at).getDay()]) + ", " + +d[1] + " " + MONTHS[+d[2] - 1]; } else h = n[1] + " następnym razem";
    const pre = d && d[3] ? d[3] + " " : "", was = d ? d[4] : n[2], now = d ? d[5] : n[3];
    out.push((h !== last ? `<h3>${esc(h)}</h3>` : "") + (was !== "–" ? `<s>${esc(pre + was)}</s>` : "") + (now !== "–" ? `<b>${esc(pre + now)}</b>` : "")); last = h; });
  return `<div class="chg-l">${out.join("")}</div>`;
}
const coachSays = r => `<p class="kicker">Trener</p><p class="t">${esc(r.title || "Ocena")}</p>${changesHtml(r)}${r.text ? `<p>${esc(r.text)}</p>` : ""}`;
// The review and what they said under it, oldest first. He can answer the newest one.
function reviewHtml(r, s){
  const talk = s && s.talk || [], same = e => r && e.c.title === r.title && e.c.text === r.text, me = e => `<div class="me"><p class="kicker">Ty</p><p>${esc(e.me)}</p></div>`;
  const shown = r && talk.some(same), last = latestReview(), can = s && r && Sync.url && last && last.id === r.id && S.reviewing !== s.id && !openReply(s);
  return `<section class="verdict">${talk.map(e => coachSays({...e.c, date:s.date}) + me(e)).join("")}${r && !shown ? coachSays(r) : ""}
    ${!can ? "" : S.replying === s.id ? `<textarea class="reply" data-reply="1" rows="3" aria-label="Odpowiedź dla trenera">${esc(S.replyTxt || "")}</textarea><button class="btn outline" data-act="reply-send" data-id="${esc(s.id)}">Wyślij</button>` : `<button class="btn outline reply-b" data-act="reply" data-id="${esc(s.id)}">Odpowiedz</button>`}</section>`;
}
function sendReply(id){
  const s = S.sessions[id], r = reviewFor(id), t = String(S.replyTxt || "").trim(); if (!s || !r || !t) return;
  (s.talk || (s.talk = [])).push({c:{title:r.title, text:r.text, changes:r.changes}, me:t.slice(0, 1000), at:Date.now()});
  S.replying = null; S.replyTxt = ""; commitSession(s);
  Sync.setPendingReview({id, force:true, prev:r.title + r.text}); Sync.review(id, true);
}
document.addEventListener("input", e => { if (e.target.dataset && e.target.dataset.reply) S.replyTxt = e.target.value; });
// What belongs to one day under the week strip; swiping days moves only this.
function dayPageHtml(sel){
  const r = latestReview(), isToday = sel === today();
  return `${dayCardsHtml(sel)}
    ${isToday && r && r.id !== seenReview() && r.date !== sel && S.sessions[r.id] ? `<button class="note-row" data-act="detail" data-id="${esc(r.id)}"><span><small>Trener</small>${esc(r.title || "Ocena")}</span>${CHEV}</button>` : ""}
    ${isToday && !Sync.url ? `<button class="linkbtn" data-act="go" data-v="settings">Połącz arkusz Google, żeby trener układał i oceniał treningi.</button>` : ""}`;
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
// Today's workout still to do: which kind, for the one button on Start.
function startable(){ const b = blockDay(today()); if (!b || blockOff(today())) return null; const k = blockKind(b); return [sessOf(today()), sessOf(today() + "-cond")].some(isDone) ? null : k; }
// A workout planned ahead: do it today (it trades places with today's, if there is one) or put it on another day.
const aheadBtns = date => { if (date <= today() || !blockDayRaw(date) || blockOff(date)) return "";
  const busy = [sessOf(today()), sessOf(today() + "-cond")].some(isDone);
  return (busy ? "" : `<button class="btn" data-act="move-to" data-from="${esc(date)}" data-to="${today()}">Zrób dziś</button>`); };
function renderHome(){
  if (S.cheerCard) setTimeout(() => { S.cheerCard = null; }, 0);
  const d = new Date(), r = latestReview(), sel = selDate();
  // One compact line: the week strip below already shows where you are.
  const sd2 = parseYmd(sel), yest = ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  const when = sel === today() ? "Dziś" : sel === tomorrow() ? "Jutro" : sel === yest ? "Wczoraj" : cap(DAYS[sd2.getDay()]);
  // Three lengths; fitDayTitle() keeps the longest that fits on one line (e.g. "Poniedziałek, 26 października" on a narrow phone).
  const rel = ["Dziś", "Jutro", "Wczoraj"].includes(when), wShort = rel ? when : cap(DAYS_SHORT[sd2.getDay()]) + ".";
  const fits = [when + ", " + sd2.getDate() + " " + MONTHS[sd2.getMonth()], wShort + ", " + sd2.getDate() + " " + MONTHS[sd2.getMonth()], wShort + ", " + sd2.getDate() + "." + (sd2.getMonth() + 1)];
  const head = `<header class="head home-head"><h1 class="title day-h" aria-label="${esc(dayLabel(sd2))}" data-fits="${esc(JSON.stringify(fits))}">${esc(fits[0])}</h1>${weekArrowsHtml()}</header>`;
  const isToday = sel === today();
  const go1 = isToday && startable();
  return `<section class="screen tabbed home">${isToday ? monthBanner() : ""}${head}
    ${S.syncErr ? `<p class="banner">${esc(S.syncErr)}</p>` : ""}
    ${weekStripHtml()}
    <div class="day-body"><div class="day-track"><div class="day-page">${dayPageHtml(sel)}</div></div></div>${planCard()}${/* "Zrobione" lives on the workout screen, one tap in */ !go1 && aheadBtns(sel) ? `<div class="home-go">${aheadBtns(sel)}</div>` : ""}</section>`;
}
function reviewBlock(s, r){
  const q = openReply(s), before = q ? reviewHtml(r, s) : "";
  if (S.reviewing === s.id) return `${before}<section class="verdict"><div class="wait"><i></i><p class="t" style="margin:0">${q ? "Trener czyta…" : "Trener ocenia trening…"}</p></div></section>`;
  const p = Sync.pendingReview();
  if (p && p.id === s.id && S.reviewErr) return `${before}<section class="verdict"><p class="t" style="margin:0">${q ? "Trener jeszcze nie odpowiedział" : "Oceny jeszcze nie ma"}</p><p>${esc(S.reviewErr)}</p><button class="btn outline" style="height:52px;font-size:16px" data-act="review">Spróbuj teraz</button></section>`;
  if (r) return reviewHtml(r, s);
  return `<p class="note">${Sync.url ? "Ocena przyjdzie, gdy wróci połączenie." : "Połącz arkusz Google w ustawieniach, żeby trener ocenił trening."}</p>`;
}
/* He copies the workout onto the whiteboard, closes the app and comes back to enter the result. So the app remembers that he had
   today's workout open: back within 15 minutes it shows the same board, later it opens the result straight away (Back leads to the board). */
const KEY_BOARD = "trening:board", BOARD_MS = 15 * 60000;
const boardSeen = () => { try { const b = JSON.parse(localStorage.getItem(KEY_BOARD) || "null"); return b && b.d === today() ? b : null; } catch(e){ return null; } };
function markBoard(s, view = "prep"){ if (s.status === "prep" && s.date === today() && !document.hidden) try { localStorage.setItem(KEY_BOARD, JSON.stringify({d:s.date, at:Date.now(), v:view})); } catch(e){} }
let boardLeft = false;   // the first moment he leaves counts, not what the phone does with the hidden app later
function leaveBoard(){ const b = boardSeen(); if (!b || boardLeft) return; boardLeft = true; if (S.view === "prep") b.at = Date.now(); b.v = S.view; try { localStorage.setItem(KEY_BOARD, JSON.stringify(b)); } catch(e){} }
function backFromGarage(fresh){
  boardLeft = false;
  const b = boardSeen(), k = b && startable(); if (!k || S.sheet || S.adapting || !["home", "prep"].includes(S.view)) return false;
  const late = Date.now() - b.at >= BOARD_MS; if (!late && !(fresh && b.v === "prep")) return false;
  S.kind = k; S.sel = null; S.weekOff = 0; S.noteFrom = null; S.editId = null; S.view = late ? "note" : "prep"; return true;
}
function renderPrep(){
  const s = current(), strength = s.kind === "strength", cond = s.kind === "cond";
  const head = title => `${topBar(midDate(today()))}<header class="head"><div><h1 class="title">${kindLabel(s.kind)}</h1></div></header>`;
  if (s.status === "done") return doneScreen(s);
  if (s.block){
    markBoard(s);
    const tm = timesOf(s.block, s.items, s.date);
    return `<section class="screen">${topBar(midDate(s.date), "", s.status === "prep" ? dayMore(s.date) : "")}${blockHeader(s.kind, s.date, s.block, s.items)}
      ${warmCard(s.items, tm.warm)}
      ${blockSections(s.block, s.items, (it, i) => itemRow(it, i, true), "Workout", null, null, tm.parts)}
      ${coolCard(s.items, s.date, tm.cool)}
      <div class="stick two">${nowBtns(s.date, s.kind)}</div></section>`;
  }
  if (strength){
    return `<section class="screen">${head("Plan na dziś")}
      ${warmCard(s.items)}
      <section class="sec"><div class="sec-row"><h2 class="sec-h">Circuit${s.plan ? " " + s.plan : ""}</h2>
        <div class="stepper" role="group" aria-label="Liczba rund"><button class="round-btn" data-act="rounds" data-d="-1" aria-label="Mniej rund" ${s.rounds <= 1 ? "disabled" : ""}>−</button><span class="val">${roundsText(s.rounds)}</span><button class="round-btn" data-act="rounds" data-d="1" aria-label="Więcej rund" ${s.rounds >= 5 ? "disabled" : ""}>+</button></div></div>
        <div class="card">${s.items.map((it, i) => itemRow(it, i, true)).join("")}</div>
        ${bbWarmNote(s.items)}</section>
      ${finRow(s.fin)}${coolCard(s.items, s.date)}
      <div class="push"><button class="btn" data-act="note">Zrobione</button></div></section>`;
  }
  if (cond){
    const it = s.items[0], intervals = it && exOf(it.ex).interval, test = it && exOf(it.ex).test;
    return `<section class="screen">${head(test ? "Test" : intervals ? "Intervals" : "Steady")}
      <section class="sec"><h2 class="sec-h">${cap(estText("cond", s.items))}${intervals || test ? "" : " · tempo rozmowy"}</h2><div class="card">${s.items.map(x => itemRow(x, null, !test)).join("")}</div>
        <p class="note">${test ? "Najpierw 5 minut spokojnie." : intervals ? "Najpierw 5 minut spokojnie, na koniec 4 minuty spokojnie." : "Masz więcej czasu? Wydłuż do 45 minut."}</p></section>
      ${test ? "" : coolCard(s.items, s.date)}
      <div class="push"><button class="btn" data-act="note">Zrobione</button></div></section>`;
  }
  return `<section class="screen">${head("Plan na dziś")}
    <section class="sec"><h2 class="sec-h">${cap(estText("mobility", s.items))}</h2><div class="card">${s.items.map(it => itemRow(it, null, true)).join("")}</div></section>
    <div class="push"><button class="btn" data-act="note">Zrobione</button></div></section>`;
}
// Details of a done session: what was done, the note and Claude's review. Same screen for today and for past days.
const pm5Text = p => [p.dist ? p.dist + " m" : "", p.time ? mmss(p.time) : "", p.split ? mmss(p.split) + " /500 m" : "", p.spm ? p.spm + " s/m" : "", p.hr ? p.hr + " bpm" : ""].filter(Boolean).join(" · ");
// Header of a part on a done session: what was done, with the plan struck through when it differs.
function doneHead(s){
  return (pi, p, f, ask) => {
    const c = partCount(p.fmt), mod = c && partMod(s, pi); if (ask) return mod; if (!mod) return `<b>${esc(f.main)}</b>`;
    const n = partDone(s, pi), main = c.emom ? "EMOM " + roundsText(n) : /^\d+ rounds?/.test(p.fmt) ? n + " rounds" : roundsText(n);
    return `<b>${esc(main)}</b><span class="struck">${esc(f.main)}</span>`;
  };
}
// After a workout: one light summary. Stats, Claude's review, what is new and a one-line gist; the full record is one tap away.
const IC_UPS = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--hot)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17l6-6 4 4 7-8"/><path d="M15 7h6v6"/></svg>`;
const IC_BARS = `<svg width="24" height="24" viewBox="0 0 30 30" fill="none" stroke="var(--hot)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 15h22"/><path d="M7 9v12M10 7v16M20 7v16M23 9v12"/></svg>`;
// The result as one figure: intervals give their average, everything else its score.
function scoreMain(s){
  const t = scoreType(s), sc = s.score || {}; if (!t) return "";
  if (t.k === "intervals"){ if (scoreMode(s) === "total" && sc.total) return mmss(sc.total); const a = [...Array(t.n)].map((_, i) => sc["t" + i]).filter(Boolean); return a.length ? "średnio " + mmss(Math.round(a.reduce((x, y) => x + y, 0) / a.length)) : ""; }
  return scoreText(s).replace(" rounds", "");
}
// Effort as the same five rising bars he taps after a workout.
const effBars = n => `<span class="eff-mini" role="img" aria-label="${n ? "Wysiłek " + n + " z 5, " + EFF_TXT[n].toLowerCase() : "Wysiłek nie podany"}">${[1,2,3,4,5].map(k => `<i class="${n >= k ? "on" : ""}" style="height:${25 + k * 15}%"></i>`).join("")}</span>`;
// Time · Scaling · Effort: the same three facts for every workout, on the summary and in the details.
const finStrip = s => `<section class="sec"><div class="fin-stats" data-k="stats">
  ${scoreMain(s) ? `<div><small>Wynik</small><b>${esc(scoreMain(s))}</b></div>` : ""}
  <div><small>Wersja</small><b>${sessionMod(s) ? "Modified" : "Rx"}</b></div>
  <div><small>Wysiłek</small>${effBars(effOf(s))}</div></div></section>`;
function doneScreen(s, back){
  const strength = s.kind === "strength", tr = strength || s.kind === "cond", isToday = s.date === today(), r = reviewFor(s.id);
  const top = topBar(midDate(s.date), back ? `data-act="go" data-v="${esc(back)}"` : "");
  const head = `${top}<header class="head"><div>${kickP(s.kind, s.date, s.block)}<h1 class="title">${esc(sessTitle(s))}</h1></div></header>`;
  const review = tr ? (isToday || S.reviewing === s.id || (Sync.pendingReview() || {}).id === s.id ? reviewBlock(s, r) : r ? reviewHtml(r, s) : "") : "";
  const all = tr ? newsOf(s) : [], news = all.filter(x => !x.hide);
  const newsSec = news.length ? `<section class="sec"><h2 class="sec-h">Nowe</h2><div class="card fin-news">${news.map(x => `<div class="fin-row"><span class="fin-ic">${x.group ? badge(x.group, 36) : x.icon === "bar" ? IC_BARS : IC_UPS}</span><span class="fin-t"><b>${esc(nb(x.big || x.t))}</b><small>${esc(x.lab || x.k)}</small></span></div>`).join("")}</div></section>` : "";
  // What was done, right under the result. The score is repeated only for intervals, where it is a list.
  const row = (n, v) => `<div class="row"><span class="main"><span class="name">${n}</span></span><b class="sc-v">${esc(v)}</b></div>`;
  const splits = scoreText(s) && scoreType(s).k === "intervals" && scoreMode(s) !== "total" ? row("Czasy", scoreText(s)) : "", pm5 = s.pm5 ? row("PM5", pm5Text(s.pm5)) : "", extra = splits || pm5 ? `<section class="sec"><div class="lines">${splits}${pm5}</div></section>` : "";
  const done = s.block ? blockSections(s.block, s.items || [], doneRow, "Workout", null, doneHead(s)) + extra
    : `<section class="sec">${strength ? `<h2 class="sec-h">${roundsText(s.rounds)}</h2>` : ""}<div class="card">${(s.items || []).map(doneRow).join("")}${pm5}</div></section>${strength && s.fin ? finRow(s.fin) : ""}`;
  const cool = tr && isToday;
  const ev = tr && S.justDone === s.id && levelUpOf(all) ? levelUpHtml(all, true) : "";
  return `<section class="screen fin">${head}${tr ? finStrip(s) : ""}${done}${s.note ? `<p class="done-note">${esc(s.note)}</p>` : ""}${review}${newsSec}${cool ? `<div class="cool-go">${coolBtn(s)}</div>` : ""}
    ${s.photoLost && photoOf(s.id) ? `<p class="note">Zdjęcie nie dotarło do trenera. Zaktualizuj skrypt w arkuszu i zapisz notatkę jeszcze raz.</p>` : ""}
    <button class="linkbtn done-more" data-act="done-menu" data-id="${esc(s.id)}">Popraw albo cofnij</button>${ev}</section>`;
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
const coolCard = (items, date, min) => `<section class="sec"><h2 class="sec-h">Cool-down${secTime(min)}</h2><div class="lines">${cooldownFor(items, date).map((w, i) => { const b = boardText(w.dose); return `<button class="row cool-row" data-act="cool" data-date="${esc(date)}" data-i="${i}" data-items="${esc(items.map(it => it.ex).join(","))}" aria-label="${esc(w.name)}: jak zrobić">${boardRow(b.r, w.name, b.rest)}${CHEV}</button>`; }).join("")}</div></section>`;
/* HIS MORNING, do not break it: he copies Warm-up and Workout onto the whiteboard, trains without the phone, SAVES the result
   straight away, tidies up, and only then does the Cool-down WITH the phone, for its timers. So after saving, the finished workout
   has one Cool-down button (his choice: no list there, and no button on Start). */
const coolBtn = s => `<button class="btn ${s.cool ? "outline" : ""}" data-act="cool" data-date="${esc(s.date)}" data-id="${esc(s.id)}" data-i="0" data-items="${esc((s.items || []).map(it => it.ex).join(","))}">${s.cool ? "Cool-down zrobiony" : "Cool-down"}</button>`;
// How to do a cool-down move: steps, where to feel it, and a page with a picture.
// A countdown for holds of 20 s or more: one button, Start and Stop. Two sides run by themselves, with 10 s to change over.
function holdTimerHtml(dose){
  const m = String(dose || "").match(/(\d+)\s*s\b/), sec = m ? +m[1] : 0;
  if (sec < 20) return "";
  const two = /^2\s*×/.test(String(dose));
  return `<div class="hold-timer" data-sec="${sec}" data-two="${two ? 1 : ""}"><span class="ht-l"><span class="ht-time" aria-live="off">${mmss(sec)}</span>${two ? `<small class="ht-side">Strona 1 z 2</small>` : ""}</span><button class="btn ht-btn" data-act="hold-timer">Start</button></div>`;
}
function howSheetHtml(id, dose, nx){
  const ex = EX[id], h = COOL_HOW[id]; if (!ex || !h) return "";
  return `<div class="sheet how-sheet" role="dialog" aria-modal="true" aria-label="${esc(ex.name)}">${SHEET_X}
    <header class="as-head"><h2>${esc(ex.name)}</h2></header>
    <p class="how-meta"><b>${esc(dose || "")}</b><span>${esc(h.feel)}</span></p>
    ${holdTimerHtml(dose)}
    <img class="how-img" src="img/cool/${id}.jpg" alt="" onerror="this.remove()" width="800" height="503">
    <ol class="how-steps">${h.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
    ${nx ? `<div class="how-nx"><button class="btn ${nx.hot ? "" : "outline"}" data-act="cool-next">${esc(nx.t)}</button></div>` : ""}</div>`;
}
const warmCard = (items, min) => { const W = warmupFor(items); return !W.length ? "" : `<section class="sec"><h2 class="sec-h">Warm-up${W.rounds ? `<small>${W.rounds} rundy</small>` : ""}${secTime(min)}</h2><div class="lines">${W.map(w => { const b = boardText(w.dose); return `<div class="ln">${boardRow(b.r, w.name, b.rest)}</div>`; }).join("")}</div>${W.ramp ? `<h3 class="then">Potem</h3><div class="lines">${W.ramp.sets.map(([n, kg]) => `<div class="ln">${boardRow(n, W.ramp.name, plKg(kg) + " kg")}</div>`).join("")}</div>` : ""}</section>`; };
function planScreen(date, kind){
  const b = blockFor(date, kind);
  if (b){ const its = blockItems(date), tm = timesOf(blockInfo(b), its, date);
    return `<section class="screen">${topBar(midDate(date), "", b && date >= today() ? dayMore(date) : "")}${blockHeader(kind, date, blockInfo(b), its)}
      ${warmCard(its, tm.warm)}${blockSections(blockInfo(b), its, (it, i) => itemRow(it, i, date >= today() && blockDay(date) ? "future" : false, date), "Workout", null, null, tm.parts)}${coolCard(its, date, tm.cool)}${aheadBtns(date) ? `<div class="stick two">${aheadBtns(date)}</div>` : ""}</section>`; }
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
  if (s.kind !== "mobility"){ (s.items || []).forEach(it => ensureSets(s, it)); syncMax(s); if (!(s.status === "done" && s.rx === false)) syncRx(s); commitSession(s, true); }
  return `<section class="screen">${topBar(sessTitle(s), 'data-act="back-prep"')}
    <header class="head"><div><h1 class="title">Wynik</h1></div></header>
    ${s.block ? scoreCard(s) : strength ? timeCard(s) : ""}
    ${perfList(s)}
    ${s.kind !== "mobility" ? effHtml(effOf(s), "note", s.block ? EFF_TXT[s.block.effort] : null, effModeOf(s)) : ""}
    <div class="field note-field"><textarea id="sessionNote" data-note="1" rows="3" placeholder="Notatka" aria-label="Notatka dla trenera">${esc(s.note)}</textarea></div>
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
const noteOk = s => (s.block ? scoreOk(s) : timeOk(s)) && (s.kind === "mobility" || (effOf(s) != null));
// What still has to be filled in, said under the button instead of leaving it grey without a reason.
function needText(s){
  const m = []; if (s.block ? !scoreOk(s) : !timeOk(s)) m.push("wynik"); if (s.kind !== "mobility"){ if (effOf(s) == null) m.push("wysiłek"); }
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
  else if (t.k === "fortime") body = tim("time");
  else if (t.k === "ftornot" || t.k === "nft") body = `<label class="lab-row"><span>Na czas</span><input type="checkbox" class="sw" data-scft="1" ${sc.ft ? "checked" : ""} aria-label="Na czas"></label>` + (sc.ft ? tim("time") : "");
  else if (t.k === "intervals"){
    const tot = scoreMode(s) === "total";
    const mode = `<div class="choices sc-mode" style="grid-template-columns:1fr 1fr"><button class="choice ${tot ? "on" : ""}" data-act="sc-mode" data-v="total"><b>Łączny czas</b></button><button class="choice ${tot ? "" : "on"}" data-act="sc-mode" data-v="split"><b>Każda część</b></button></div>`;
    body = mode + (tot
      ? head("Czas od startu do końca") + tim("total")
      : head("Czasy części") + [...Array(t.n)].map((_, i) => tim("t" + i, String(i + 1))).join("")); }
  else if (t.k === "steady") body = head("Dystans") + `<div class="lab-ms">${num("dist", "m", 5)}</div>`;
  return (body ? `<div class="card">${body}</div>` : "");
}
function timeCard(s){
  const t = tmOf(s);
  return `<div class="card"><label class="lab-row"><span>Czas treningu<small>Z Warm-up</small></span><input type="checkbox" class="sw" data-timed="1" ${s.timed ? "checked" : ""} aria-label="Podaj czas treningu"></label>
    ${s.timed ? `<div class="lab-ms ${tmBad(s) ? "bad" : ""}"><label><input id="durM" data-tm="m" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="0" value="${t.m}" aria-label="Minuty">min</label><b>:</b><label><input id="durS" data-tm="s" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="00" value="${t.s}" aria-label="Sekundy">s</label></div>` : ""}</div>`;
}
const backHead = (title, to) => `<header class="head"><div style="flex-direction:row;align-items:center;gap:12px"><button class="icon-btn" ${to ? `data-act="go" data-v="${to}"` : `data-act="home"`} aria-label="Wróć">${BACK}</button><h1 class="title" style="font-size:34px">${title}</h1></div></header>`;
function doneSessions(){ return Object.values(S.sessions).filter(s => s.v === 2 && s.status === "done").sort((a, b) => (b.date + b.kind).localeCompare(a.date + a.kind)); }
