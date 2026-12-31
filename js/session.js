"use strict";
/* ---------- planned vs performed (Rx / Modified) ---------- */
// What a part of the plan counts in: rounds (EMOM too: one round per minute). Performed value lives in s.pfmt[part index].
function partCount(fmt){
  let m;
  if ((m = fmt.match(/^(\d+) rounds?/))) return {n:+m[1], label:"Rundy", unit:""};
  // A fixed scheme with changing reps (15-10-5) has no round count to edit: each set has its own row instead.
  if ((m = fmt.match(/^(\d+(?:-\d+)+)(?: · .*)?$/))){ const a = m[1].split("-"); return a.every(x => x === a[0]) ? {n:a.length, label:"Serie", unit:""} : null; }
  if ((m = fmt.match(/EMOM (\d+) min/))) return {n:+m[1], label:"Rundy", unit:"", emom:true};
  return null;
}
const partDone = (s, pi) => { const c = partCount(s.block.parts[pi].fmt); return c ? (s.pfmt && s.pfmt[pi] != null ? s.pfmt[pi] : c.n) : null; };
const partMod = (s, pi) => { const c = s.block && s.block.parts[pi] ? partCount(s.block.parts[pi].fmt) : null; return !!c && partDone(s, pi) !== c.n; };
const partsMod = s => s.block ? s.block.parts.some((p, pi) => partMod(s, pi)) : false;
const cntField = (s, pi, c) => `<label class="pf pf-c"><input data-pfp="${pi}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="${c.label}" value="${partDone(s, pi)}"></label>`;
const pfRow = (key, chg, name, plan, fields, cls = "") => `<div class="row pf-row${chg ? " chg" : ""}${cls}" data-pfrow="${key}"><span class="main"><span class="name">${esc(name)}</span><span class="plan">${esc(plan)}</span></span>${fields}</div>`;
// Everything the review is based on; when any of it changes on save, the session is reviewed again.
const reviewKey = s => JSON.stringify([s.note || "", s.dur || 0, s.score || {}, s.eff ?? null, modsKey(s)]);
const modsKey = s => JSON.stringify([s.rx, s.pfmt || {}, (s.items || []).map(i => [i.ex, i.load, i.reps, i.sets, i.setReps])]);
const itemMod = it => it.ex !== it.planEx || it.load !== it.planLoad || it.reps !== it.planReps || !!(it.sets && it.planSets && it.sets.join() !== it.planSets.join()) || !!(it.setReps && it.scheme && it.setReps.join() !== it.scheme.join());
const sessionMod = s => s.rx === false || (s.items || []).some(itemMod) || partsMod(s);
const partLines = s => !s.block ? [] : s.block.parts.map((p, pi) => { const c = partCount(p.fmt); return c && partMod(s, pi) ? c.label + ": " + partDone(s, pi) + (c.unit ? " " + c.unit : "") + " (plan: " + c.n + (c.unit ? " " + c.unit : "") + "; " + fmtParts(p.fmt).main + ")" : null; }).filter(Boolean);
const itemLine = it => exOf(it.ex).name + " " + itemDose(it) + " (plan: " + exOf(it.planEx).name + " " + planDose(it) + ")";
const modLines = s => partLines(s).concat((s.items || []).filter(itemMod).map(itemLine));
// A single lift with equal sets keeps its number of sets in its own row: 2 × 7 × 70 kg.
const ownCount = (s, it) => { const pi = it.part || 0, p = s.block && s.block.parts[pi], c = p && partCount(p.fmt); return c && !c.emom && fmtKind(p.fmt).k === "load" && s.items.filter(x => (x.part || 0) === pi).length === 1 ? c : null; };
const isMaxItem = (s, it) => maxItems(s).includes(it);
const pfChanged = (s, it) => itemMod(it) || !!(ownCount(s, it) && partMod(s, it.part || 0));
function perfRow(it){
  const s = current(); if (s && s.items && s.items.includes(it)) ensureSets(s, it);
  const ex = exOf(it.ex);
  if (isMaxItem(s, it)) return pfRow(it.key, false, ex.name, "", `<span class="pf-in"><label class="pf"><input data-sc="x-${esc(it.key)}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="0" value="${(s.score || {})["x-" + it.key] ?? ""}" aria-label="${esc(ex.name)}, wynik"></label><i class="pf-u">${ex.timed ? "s" : ex.cm ? "cm" : "reps"}</i></span>`);
  if (it.sets && it.scheme) return pfRow(it.key, itemMod(it), ex.name, planDose(it), setsHtml(it), " pf-col");
  const ls = loadsOf(ex), unit = ex.timed ? "s" : ex.dist || ex.m ? "m" : ex.minutes ? "min" : ex.cal ? "cal" : "", c = ownCount(s, it), X = `<i class="pf-u">×</i>`;
  const ld = ex.bb ? `<label class="pf"><input data-pf="load" data-key="${it.key}" inputmode="decimal" autocomplete="off" aria-label="Ciężar w kg" value="${LOADS[it.load] && LOADS[it.load].bb != null ? plKg(LOADS[it.load].bb) : ""}"></label><i class="pf-u">kg</i>`
    : ls.length > 1 ? `<select class="pf" data-pf="load" data-key="${it.key}" aria-label="Ciężar">${ls.map(l => `<option value="${l}" ${l === it.load ? "selected" : ""}>${esc(LOADS[l].label)}</option>`).join("")}</select>` : "";
  const v = ex.side ? it.reps : shownReps(ex, it.reps), rp = ex.test || ex.deathby ? "" : `${ex.side ? `<i class="pf-u">2 ×</i>` : ""}<label class="pf${String(v).length > 3 ? " pf-w" : ""}"><input data-pf="reps" data-key="${it.key}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="${ex.side ? "Powtórzenia na stronę" : "Powtórzenia"}" value="${v}"></label>${unit ? `<i class="pf-u">${unit}</i>` : ld ? "" : `<i class="pf-u">reps</i>`}`;
  const plan = (it.planEx === it.ex ? "" : exOf(it.planEx).name + " ") + (c ? c.n + " × " : "") + [boardDose(it.planEx, it.planLoad, it.planReps)].map(b => [b.r.replace(/ ×$/, ""), b.rest].filter(Boolean).join(" × "))[0];
  return pfRow(it.key, pfChanged(s, it), ex.name, plan, `<span class="pf-in">${c ? cntField(s, it.part || 0, c) + X : ""}${rp}${rp && ld ? X : ""}${ld}</span>`);
}
// Swapping is rare, so it is one labelled button under the list; with more than one movement it first asks which.
const swappable = s => (s.items || []).filter(it => !isMaxItem(s, it));
const swapBtn = s => { const a = swappable(s); return a.length ? `<button class="btn outline pf-swap" data-act="pf-swap"${a.length === 1 ? ` data-key="${esc(a[0].key)}"` : ""}>Zamień ćwiczenie</button>` : ""; };
function whichSheetHtml(s){
  return `<div class="sheet move-sheet" role="dialog" aria-modal="true" aria-label="Zamień ćwiczenie">${SHEET_X}<header class="as-head"><h2>Co zamieniasz?</h2></header>
    <div class="card">${swappable(s).map(it => `<button class="row move-row" data-act="pf-swap" data-key="${esc(it.key)}"><span class="move-d"><b>${esc(exOf(it.ex).name)}</b></span><span class="move-what">${esc(itemDose(it))}</span>${CHEV}</button>`).join("")}</div></div>`;
}
// The result screen shows the workout once: every number is the planned one until he types over it. Rx or Modified follows from that.
function perfList(s){
  if (s.kind === "mobility") return "";
  const its = s.items || [], list = h => `<div class="lines pf-list">${h}</div>`;
  if (!s.block) return `<section class="sec">${list(its.map(perfRow).join(""))}${swapBtn(s)}</section>`;
  const many = s.block.parts.length > 1;
  return `<section class="sec">${s.block.parts.map((p, pi) => { const mine = its.filter(it => (it.part || 0) === pi), c = partCount(p.fmt), k = fmtKind(p.fmt).k, own = mine.length === 1 && ownCount(s, mine[0]);
    const head = many && k !== "max" && k !== "load" && !(c && !own) ? `<h3 class="pf-h">${esc(shortFmt(p.fmt, mine))}</h3>` : "";
    return head + list((c && !own ? pfRow("p" + pi, partMod(s, pi), c.emom ? "EMOM" : c.label, String(c.n), `<span class="pf-in">${cntField(s, pi, c)}${c.emom ? `<i class="pf-u">min</i>` : ""}</span>`) : "") + mine.map(perfRow).join("")); }).join("")}${swapBtn(s)}</section>`;
}
// Rx = everything as planned. An older session marked Modified only in words stays so until something in it is edited.
const syncRx = s => { s.rx = !((s.items || []).some(itemMod) || partsMod(s)); };
// The number typed for a max test is that movement's result, never a change to the plan.
const syncMax = s => maxItems(s).forEach(it => { const v = (s.score || {})["x-" + it.key]; if (v != null) it.reps = it.planReps = v; });
function markRows(s){ (s.items || []).forEach(it => { const r = document.querySelector(`[data-pfrow="${it.key}"]`); if (r) r.classList.toggle("chg", !isMaxItem(s, it) && pfChanged(s, it)); });
  if (s.block) s.block.parts.forEach((p, pi) => { const r = document.querySelector(`[data-pfrow="p${pi}"]`); if (r) r.classList.toggle("chg", partMod(s, pi)); }); }
const doneRow = it => { const b = it.sets && it.scheme ? {r:setReps(it).join("-"), rest:setLoadsText(it)} : boardDose(it.ex, it.load, it.reps);
  return `<div class="row">${boardRow(b.r, exOf(it.ex).name, b.rest, dotHtml(it.load), itemMod(it) ? `<span class="prev"><s>${esc((it.planEx === it.ex ? "" : exOf(it.planEx).name + " ") + planDose(it))}</s></span>` : "")}</div>`; };
// Estimated duration in minutes. Rough seconds per rep, carries ~1.2 s per metre, a short change between exercises,
// at most 20 s between rounds, 5 min Warm-up, 2 min barbell warm-up sets. Intervals: 5 min easy before, 4 min after.
function estSec(it){
  const ex = exOf(it.ex), sides = ex.side ? 2 : 1;
  if (ex.minutes) return it.reps * 60;
  if (ex.timed) return it.reps * sides;
  if (ex.dist) return it.reps * sides * 1.2;
  return it.reps * sides * ((ex.bb ? 4 : ex.pattern === "hinge" ? 2 : 3) + (parseInt(ex.hold) || 0)) + (ex.bb ? 10 : 0);
}
function estMin(kind, items, rounds, fin){
  if (!items.length) return 0;
  let min;
  if (kind === "cond"){ const it = items[0], ex = exOf(it.ex); min = ex.test ? 24 : ex.interval ? it.reps * (it.ex === "rope-int" ? 1 : 2) + 9 : it.reps; }
  else {
    const trans = kind === "mobility" ? 30 : 15, r = kind === "strength" ? (rounds || 1) : 1;
    let sec = r * items.reduce((a, it) => a + estSec(it) + trans, 0);
    if (kind === "strength") sec += (r - 1) * 20 + 300 + (items.some(it => exOf(it.ex).bb) ? 120 : 0) + (fin ? fin.min * 60 : 0);
    min = sec / 60;
  }
  return Math.max(1, min < 15 ? Math.round(min) : Math.round(min / 5) * 5);
}
const estText = (kind, items, rounds, fin) => "około " + estMin(kind, items, rounds, fin) + " min";
const sessOf = id => { const x = S.sessions[id]; return x && x.v === 2 ? x : null; };
const isDone = x => !!(x && x.status === "done");
function doneSub(x){
  const p = Sync.pendingReview();
  if (x.kind === "mobility") return "Zrobione.";
  return S.reviewing === x.id ? "Trener ocenia trening…" : reviewFor(x.id) ? "Ocena treningu jest gotowa." : p && p.id === x.id ? "Ocena przyjdzie, gdy uda się połączyć z arkuszem." : x.note ? "Notatka zapisana." : "Zapisane.";
}
const DONE_IC = `<span class="done-ic" aria-label="Zrobione"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></span>`;
// Mini whiteboard of a block day: format as the title, then reps, movement and load per line.
function dayBoard(date, b, done){
  const its = done ? done.items : blockItems(date), raw = String(b.parts[0].fmt).split(" · ")[0];
  const part = fmtKind(raw).k === "part", title0 = wodTitle(b, its);
  // One movement (a lift, row intervals): its name is the title, so the row keeps only the load.
  const p0 = its.filter(it => (it.part || 0) === 0), k0 = fmtKind(raw).k, solo = p0.length === 1 && (k0 === "load" || k0 === "intervals") ? p0[0] : null;
  const rows = its.map(it => { const mp = b.parts[it.part || 0]; if (!done && mp && fmtKind(mp.fmt).k === "max") return `<span class="db-row"><b>max</b><span>${esc(exOf(it.ex).name)}</span></span>`; if (k0 === "steady" && p0.length === 1 && it === p0[0]) return "";   // the title says it all
    if (it === solo){ const e = exOf(it.ex), l = it.sets && it.scheme ? setLoadsText(it) : LOADS[it.load] && it.load !== "bw" ? loadLabel(e, it.load) : ""; return l ? `<span class="db-row db-one">${esc(l)}</span>` : ""; }
    const ex = exOf(it.ex), d = it.sets && it.scheme ? {r:it.setReps ? it.setReps.join("-") : "", rest:setLoadsText(it)} : boardText(doseText(it.ex, it.load, it.reps));
    if (!d.r && /^\d+ (m|cal)$/.test(d.rest)){ d.r = d.rest; d.rest = ""; }
    // A lift next to other parts keeps its sets: 2 × 7.
    const c = !it.scheme && mp && fmtKind(mp.fmt).k === "load" && partCount(mp.fmt); if (c && d.r && !d.r.includes("× ") ) d.r = (done ? partDone(done, it.part || 0) : c.n) + " × " + d.r.replace(/ ×$/, "");
    return `<span class="db-row">${it.sets && it.scheme && !d.r ? "" : `<b>${esc(d.r.replace(/ ×$/, ""))}</b>`}<span>${esc(ex.name)}</span>${d.rest ? `<i>${esc(d.rest)}</i>` : ""}</span>`; }).join("");
  const title = (title0 + (b.parts.length > 1 && !part ? " +" + (b.parts.length - 1) : "")).replace(/ ([×+]) ?/g, (m, c) => "\u00a0" + c + (c === "×" ? "\u00a0" : ""));   // 3 × 5 +1 stays in one line
  // Above the title, before and after the workout alike: time in the garage, the goal, the result next to it. The check stands with the result, alone where nothing is scored.
  const val = done ? esc(scoreMain(done).replace("średnio", "śr.")) : "–", res = `<span><small>Wynik</small><b>${val}${done ? DONE_IC : ""}</b></span>`;
  const goal = goalText(b, its, date).split(" · ")[0];   // the pace per 500 m stays on the workout screen
  return {kick:BLOCK_SUB[b.type] || "", title, rows, facts:`<span class="facts f3"><span><small>W garażu</small><b>${minTxt(timesOf(b, its, date).total)}</b></span><span><small>Cel</small><b>${esc(goal)}</b></span>${res}</span>`};
}
// The same cards for every day: today they open the plan, a done session opens its details, a future day its plan.
function dayCardsHtml(date){
  const t = today(), isToday = date === t, past = date < t, w = parseYmd(date).getDay(), day = dayFor(date);
  const st = sessOf(date), cs = sessOf(date + "-cond"), mb = sessOf(date + "-mob");
  const anyDone = isDone(st) || isDone(cs), off = blockOff(date), bd = off || anyDone ? null : blockDayRaw(date), strengthDay = anyDone ? isDone(st) : bd ? blockKind(bd) === "strength" : !off && S.profile.schedule.includes(w), condDay = anyDone ? isDone(cs) : bd ? blockKind(bd) === "cond" : !off && (S.profile.condSchedule || []).includes(w);
  const card = (kind, title, sub, x, missed, optional, board) => {
    const done = isDone(x), off = past && !done;
    const act = done ? `data-act="detail" data-id="${esc(x.id)}"` : isToday ? `data-act="open" data-kind="${kind}"` : !past ? `data-act="plan-detail" data-date="${date}" data-kind="${kind}"` : "";
    // Every card shows its state the same way, as a chip next to the title; a missed one only has nothing to open.
    // Planned cards need no label; a done one gets a check in the corner, a missed or optional one keeps its chip.
    const chip = done ? (board ? "" : DONE_IC) : optional ? `<span class="status">Opcjonalnie</span>` : "";
    // T4: a planned block day shows type · time above, the format as the title and the movements like a small whiteboard.
    const inner = board && (done || !past)
      ? `<span class="day-main">${board.facts}<span class="day-kick">${esc(board.kick)}</span><span class="day-top"><span class="day-title">${esc(board.title)}</span>${chip}${act ? CHEV : ""}</span><span class="day-board">${board.rows}</span></span>`
      : `<span class="day-main"><span class="day-top"><span class="day-title">${title}</span>${chip}${act ? CHEV : ""}</span>${sub ? `<span class="day-sub">${esc(sub)}</span>` : ""}</span>`;
    const just = done && S.cheerCard && x && x.id === S.cheerCard ? " just" : "";
    return act ? `<button class="day-card${just}" ${act}>${inner}</button>` : `<div class="day-card off">${inner}</div>`;
  };
  const out = [];
  if (isDone(st) || (strengthDay && !past)){
    let sub;
    if (isDone(st)) sub = doneSub(st);
    else if (past) sub = "";
    else if (blockFor(date, "strength")){ const b = blockFor(date, "strength"); sub = BLOCK_SUB[b.type] || ""; }
    else if (isToday && st && st.status === "prep") sub = estText("strength", st.items, st.rounds, st.fin);
    else sub = estText("strength", dayPlanItems(day && day.kind === "strength" ? day : {date, kind:"strength", plan:null}), S.profile.rounds, finFor(date));
    const sb = isDone(st) ? (st.block && st.block.parts && st.block.parts.length ? st.block : null) : !past && blockFor(date, "strength");
    out.push(card("strength", "Circuit", sub, st, past && !isDone(st), false, sb ? dayBoard(date, sb, isDone(st) ? st : null) : null));
  }
  if (isDone(cs) || (!past && condDay && !strengthDay)){
    const ck = condKey(date), sl = slotByKey(ck);
    const cb = blockFor(date, "cond"), sub = isDone(cs) ? doneSub(cs) : cb ? BLOCK_SUB[cb.type] || "" : sl ? estText("cond", [sl]) : "";
    out.push(card("cond", isDone(cs) ? sessTitle(cs) : "Conditioning", sub, cs, false, !condDay && !isDone(cs), isDone(cs) ? (cs.block && cs.block.parts && cs.block.parts.length ? dayBoard(date, cs.block, cs) : null) : cb ? dayBoard(date, cb) : null));
  }
  // Mobility is the cool-down of each workout since 10.12; old Mobility sessions stay visible in history.
  if (isDone(mb)) out.push(card("mobility", "Mobility", "Zrobione.", mb, false, false));
  if (!out.length) out.push(`<p class="rest-day">${past ? "Bez treningu" : "Odpoczynek"}</p>${lateName(date) ? `<button class="note-row" data-act="late" data-date="${date}"><span><small>${esc(lateName(date))}</small>Wpisz wynik</span>${CHEV}</button>` : ""}`);
  return `<div class="day-list">${out.join("")}</div>`;
}
// A planned day of the last two weeks without a result: it can still be entered.
const lateB = date => date < today() && date >= addDays(today(), -14) ? blockDay(date) : null;
// An undone workout stays open to enter again, however old it is.
const undone = date => date < today() ? [sessOf(date), sessOf(date + "-cond")].find(x => x && !isDone(x) && x.block) || null : null;
const lateName = date => undone(date) ? sessTitle(undone(date)) : lateB(date) ? wodTitle(lateB(date), blockItems(date)) : "";
function lateSession(date){
  if (undone(date)) return undone(date);
  const b = lateB(date); if (!b) return null;
  const kind = blockKind(b), id = kind === "strength" ? date : date + "-cond", old = S.sessions[id];
  if (old && old.v === 2) return old;
  return S.sessions[id] = {v:2, id, date, kind, status:"prep", touched:false, rounds:1, plan:null, fin:null, block:blockInfo(b), finishedAt:null, note:"", items:blockItems(date).map(it => ({...it, swap:null, done:0}))};
}
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); };
// Row 2000 m test: not a plan slot. It takes the place of a Conditioning session when a test is due (none yet, or 8 weeks since the last).
const TEST_SLOT = {key:"c-test", group:"cond", pattern:"cond-test", ex:"row-2k", load:"bw", reps:2000};
const slotByKey = k => k === "c-test" ? TEST_SLOT : S.profile.slots.find(s => s.key === k);
// The test comes back 8 weeks after the last result, on the first Conditioning day from then on.
const TEST_EVERY = 56;
function testDue(){
  const last = Object.values(S.sessions).filter(x => x.v === 2 && x.bench && x.bench.row2000).map(x => x.date).sort().pop();
  if (!last) return today();
  const d = parseYmd(last); d.setDate(d.getDate() + TEST_EVERY); return ymd(d);
}
function testDate(){
  if (!eqOk("rower")) return null;
  const due = testDue(), d = parseYmd(due > today() ? due : today());
  for (let i = 0; i < 8; i++){ const w = d.getDay(); if ((S.profile.condSchedule || []).includes(w) && !S.profile.schedule.includes(w)) return ymd(d); d.setDate(d.getDate() + 1); }
  return null;
}
const today = () => ymd(new Date());
const isStrengthDay = dateStr => S.profile.schedule.includes(parseYmd(dateStr).getDay());
const sessionId = kind => kind === "strength" ? today() : today() + (kind === "cond" ? "-cond" : "-mob");
const isCondDay = dateStr => (S.profile.condSchedule || []).includes(parseYmd(dateStr).getDay());
// Wtorek: interwały, czwartek: spokojnie. W inny dzień: to, czego dawniej nie było. Gdy przypada test Row 2000 m: test.
function condKey(dateStr){
  const td = testDate(); if (td && (dateStr === td || (dateStr === today() && testDue() <= today()))) return "c-test";
  const sc = (S.profile.condSchedule || []).slice().sort(), d = parseYmd(dateStr).getDay();
  if (sc.includes(d)) return sc.indexOf(d) % 2 === 0 ? "c-int" : "c-steady";
  const last = Object.values(S.sessions).filter(x => x.v === 2 && x.kind === "cond" && x.status === "done" && x.date < dateStr).sort((a, b) => b.date.localeCompare(a.date))[0];
  return last && last.items && last.items[0] && last.items[0].key === "c-int" ? "c-steady" : "c-int";
}
function nextStrengthLabel(fromToday = false){
  const d = new Date();
  for (let i = fromToday ? 0 : 1; i <= 7; i++){ const n = new Date(d); n.setDate(d.getDate()+i); if (S.profile.schedule.includes(n.getDay())) return DAYS[n.getDay()] + ", " + n.getDate() + " " + MONTHS[n.getMonth()]; }
  return "brak w planie";
}
function fitLoad(ex, load){ const ls = loadsOf(ex); if (ls.includes(load)) return load;
  // A barbell load the plates can't make (e.g. 42,5 kg from before the 1,5 kg pair): the nearest one they can.
  if (LOADS[load] && LOADS[load].bb && ls.includes("bb" + bbNear(LOADS[load].bb))) return "bb" + bbNear(LOADS[load].bb);
  return ls.includes(ex.def[0]) ? ex.def[0] : ls[0] || "bw"; }
function buildSession(kind){
  const b = blockFor(today(), kind);
  if (b) return {v:2, id:sessionId(kind), date:today(), kind, status:"prep", touched:false, rounds:1, plan:null, fin:null, block:blockInfo(b), finishedAt:null, note:"",
    items:blockItems(today()).map(it => ({...it, swap:null, done:0}))};
  const group = kind === "strength" ? "circuit" : kind === "cond" ? "cond" : "mobility";
  const slots = kind === "cond" ? [slotByKey(condKey(today()))].filter(Boolean) : kind === "strength" ? circuitFor(today()) : slotsOf(group);
  const plan = kind === "strength" ? nextPlan(today()) : null;
  return {v:2, id:sessionId(kind), date:today(), kind, status:"prep", touched:false, rounds: kind === "strength" ? S.profile.rounds : 1, plan, fin:kind === "strength" ? finFor(today()) : null,
    finishedAt:null, note:"",
    items: slots.map(s => { const ex = exOf(s.ex), load = fitLoad(ex, s.load);
      return {key:s.key, ex:s.ex, load, reps:s.reps, planEx:s.ex, planLoad:load, planReps:s.reps, swap:null, done:0}; })};
}
function current(){
  if (S.editId && S.sessions[S.editId]) return S.sessions[S.editId];
  const kind = S.kind || (isStrengthDay(today()) ? "strength" : "mobility");
  const id = sessionId(kind);
  let s = S.sessions[id];
  if (!s || s.v !== 2){ s = buildSession(kind); S.sessions[id] = s; }
  else if (s.status === "prep" && !s.touched){ const fresh = buildSession(kind); Object.assign(s, {items:fresh.items, rounds:fresh.rounds, plan:fresh.plan, fin:fresh.fin, block:fresh.block}); if (!fresh.block) delete s.block; }
  return s;
}

