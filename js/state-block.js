"use strict";
/* ---------- state ---------- */
const S = {profile:defaultProfile(), sessions:{}, reviews:{}, kind:null, view:"home", sheet:null, loaded:false, busy:false, syncErr:null, notice:null, pending:{}, micHint:false, reviewing:null, reviewErr:null};
const slotsOf = g => S.profile.slots.filter(s => s.group === g);
const bbOn = () => eqOk("barbell");
const otherPlan = p => p === "A" ? "B" : "A";
// Which circuit a done session was: stored since circuits A and B, otherwise read from its items (older sessions have neither).
const planOfSession = x => x.plan || ((x.items || []).some(it => it.key === "bb-fs" || it.key === "sq-kb" || it.key === "core") ? "A"
  : (x.items || []).some(it => it.key === "bb-dl" || it.key === "dl-kb" || it.key === "vpull") ? "B" : null);
// Circuit for a Strength session on dateStr: the other one than the last done session before that day; A to begin with.
function nextPlan(dateStr){
  const last = Object.values(S.sessions).filter(x => x.v === 2 && x.kind === "strength" && x.status === "done" && x.date < dateStr && planOfSession(x))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  return last ? otherPlan(planOfSession(last)) : "A";
}
// Slots of one circuit, with the barbell lift in place of its KB counterpart.
function circuitFor(dateStr, plan){
  const all = slotsOf("circuit").filter(x => x.plan === (plan || nextPlan(dateStr))), base = all.filter(x => !x.bb);
  if (!bbOn()) return base;
  return base.map(x => all.find(b => b.bb === x.key) || x);
}
// Finisher: EMOM after the circuit, 2 min longer every week, from 4 min up to 10 (or less, if Claude caps it).
function finMin(dateStr){
  const start = S.profile.finStart || dateStr, wk = Math.max(0, Math.floor((parseYmd(dateStr) - parseYmd(start)) / (7 * 86400000)));
  return Math.min(S.profile.finMax || 10, 4 + 2 * wk);
}
function finFor(dateStr){
  const sl = slotByKey("fin"); if (!sl) return null;
  const m = finMin(dateStr); if (m <= 0) return null;
  return eqOk("rower") ? {ex:sl.ex, load:sl.load, reps:sl.reps, min:m} : {ex:"air-squat", load:"bw", reps:15, min:m};
}
const finDose = f => f.ex === "row-cal" ? f.reps + " cal" : "× " + f.reps;
const finRow = f => f ? `<section class="sec"><h2 class="sec-h">Finisher</h2><div class="card"><div class="row"><span class="main"><span class="name">EMOM ${roundsText(f.min)}</span><span class="sub">${esc(exOf(f.ex).name)} ${esc(finDose(f))} co minutę</span></span></div></div></section>` : "";
/* ---------- block: 4 weeks planned day by day (Linchpin, Nov 2026) ----------
   Mon–Fri with no day off in between, so fatigue is spread in the plan: Mon Heavy (legs), Tue Engine, Wed Heavy (upper body),
   Thu easy, Fri medium. Each day: type, planned effort 1–5 (EFF_TXT), estimate in minutes and parts. A part: how it is done (fmt),
   an optional note and items [exercise, load, reps]; "@row" takes the variant from that plan slot. Claude changes loads and reps
   of coming days (S.profile.over) and the variants in the slots; the structure stays. */
const BLOCK_TITLE = {heavy:"Heavy", hr:"Heavy @ HR", engine:"Engine", cond:"Conditioning", workout:"Workout"};
const BLOCK_SUB = {hr:"Heavy @ HR"};   // only what the title does not already say
// Block 1 13.11–13.12, block 2 14.12–10.01 (Pat's method: one main piece a day, mostly 8–20 min). Holidays in `off` are rest days.
const BLOCK = {id:"b2", start:"2026-11-13", end:"2027-01-10", off:[], days:{
  // Start the day after the Row 2000 m test: legs and heart rate rest, upper body and midline work.
  "2026-11-13":{type:"workout", effort:3, min:15, parts:[{fmt:"AMRAP 15 min", items:[["kb-clean-press","kb16",5],["ring-row-box","bw",8],["@core","bw",12]]}]},
  "2026-11-16":{type:"heavy", effort:4, min:20, parts:[{fmt:"5-5-5-5-5", items:[["bb-back-squat","bb40",5]]}]},
  "2026-11-17":{type:"engine", effort:4, min:null, parts:[{fmt:"Death by Calories", items:[["row-death","bw",1]]}]},
  "2026-11-18":{type:"heavy", effort:3, min:25, parts:[{fmt:"5-5-5-5-5", items:[["bb-strict-press","bb20",5]]}, {fmt:"Potem EMOM 8 min", items:[["@vpull","bw",3]]}]},
  "2026-11-19":{type:"cond", effort:2, min:30, parts:[{fmt:"5 rounds, not for time", items:[["row-m","bw",750],["air-squat","bw",15],["@core","bw",15]]}]},
  "2026-11-20":{type:"workout", effort:3, min:10, parts:[{fmt:"6 rounds for time, or not", items:[["kb-swing","kb16",10],["@row","bw",8],["@push","bw",6]]}]},
  "2026-11-23":{type:"heavy", effort:4, min:20, parts:[{fmt:"5-5-5-5-5", items:[["bb-dl","bb60",5]]}]},
  "2026-11-24":{type:"engine", effort:3, min:20, parts:[{fmt:"3 × 1000 m · przerwa 3:00", items:[["row-m","bw",1000]]}]},
  "2026-11-25":{type:"heavy", effort:3, min:25, parts:[{fmt:"5-5-5-5-5", items:[["bb-push-press","bb35",5]]}, {fmt:"Potem EMOM 8 min", items:[["pullup-negative","bw",2],["ring-row","bw",5]]}]},
  "2026-11-26":{type:"cond", effort:2, min:30, parts:[{fmt:"5 rounds, not for time", items:[["run-m","bw",400],["farmer-carry","db15x2",40],["rev-lunge","bw",5]]}]},
  "2026-11-27":{type:"workout", effort:3, min:15, parts:[{fmt:"AMRAP 15 min", items:[["row-m","bw",250],["bss","kb8",5],["@core","bw",12]]}]},
  "2026-11-30":{type:"heavy", effort:4, min:20, parts:[{fmt:"5-5-5-5-5", items:[["bb-back-squat","bb50",5]]}]},
  "2026-12-01":{type:"engine", effort:4, min:20, parts:[{fmt:"3 × 800 m · przerwa wg potrzeby", items:[["run-m","bw",800]]}]},
  "2026-12-02":{type:"heavy", effort:3, min:25, parts:[{fmt:"3-3-3-3-3", items:[["bb-strict-press","bb30",3]]}, {fmt:"Potem EMOM 8 min", items:[["pullup-negative","bw",2],["ring-row","bw",5]]}]},
  "2026-12-03":{type:"cond", effort:2, min:30, parts:[{fmt:"4 rounds, not for time", items:[["row-m","bw",1000],["suitcase-carry","kb16",20]]}]},
  "2026-12-04":{type:"workout", effort:3, min:15, parts:[{fmt:"AMRAP 15 min", items:[["kb-clean-press","kb16",5],["ring-row","bw",8],["@core","bw",12]]}]},
  "2026-12-07":{type:"hr", effort:4, min:10, parts:[{fmt:"Część 1, for time", items:[["bb-front-squat","bb30",10],["row-cal","bw",12]]}, {fmt:"Część 2, for time · po 3:00 przerwy", items:[["bb-front-squat","bb30",10],["@push","bw",10]]}, {fmt:"Część 3, for time · po 3:00 przerwy", items:[["bb-front-squat","bb30",10],["@core","bw",20]]}]},
  "2026-12-08":{type:"engine", effort:4, min:20, parts:[{fmt:"10 × 125 m · pełna przerwa", items:[["row-m","bw",125]]}]},
  "2026-12-09":{type:"heavy", effort:4, min:25, parts:[{fmt:"3-3-3-3-3 · zapas 1–2 powtórzeń", items:[["bb-push-press","bb40",3]]}, {fmt:"Potem EMOM 8 min", items:[["pullup-negative","bw",3]]}]},
  "2026-12-10":{type:"cond", effort:2, min:45, parts:[{fmt:"Steady", items:[["row-steady","bw",40]]}, {fmt:"4 rounds, not for time", items:[["farmer-carry","db225x2",40]]}]},
  "2026-12-11":{type:"workout", effort:3, min:30, parts:[{fmt:"AMRAP 12 min", items:[["run-m","bw",200],["kb-swing","kb20",10],["@push","bw",5]]}, {fmt:"2 rounds · w 2. rundzie BSS do upadku, negatywy zawsze 3 · przerwa 2:00", items:[["bss","kb8",4],["pullup-negative","bw",3]]}]},
  // Block 2. W1: deadlift heavy, Row 2000 m retest (compare 12.11: 9:20), Hang Power Clean back, low-key Thursday, short press triplet.
  "2026-12-14":{type:"heavy", effort:4, min:20, parts:[{fmt:"3-3-3-3-3-3-3 · zapas 2 powtórzeń", items:[["bb-dl","bb70",3]]}]},
  "2026-12-15":{type:"engine", effort:5, min:10, parts:[{fmt:"For time · porównaj z 12.11 (9:20)", items:[["row-2k","bw",2000]]}]},
  "2026-12-16":{type:"workout", effort:3, min:12, parts:[{fmt:"EMOM 12 min · technika, lekko", items:[["hang-power-clean","bb30",3],["pullup-negative","bw",2]]}]},
  "2026-12-17":{type:"cond", effort:3, min:17, parts:[{fmt:"4 rounds for time, or not", items:[["row-m","bw",500],["air-squat","bw",20],["v-up","bw",12]]}]},
  "2026-12-18":{type:"workout", effort:3, min:12, parts:[{fmt:"AMRAP 12 min", items:[["bb-push-press","bb30",5],["@push","bw",5],["box-jump","bw",10]]}]},
  // W2: back squat 15-10-5, short sharp rows, Heavy @ HR for the press, light swings on 24.12, 25.12 to move to the weekend.
  "2026-12-21":{type:"heavy", effort:4, min:15, parts:[{fmt:"15-10-5 · każda seria ciężej, 5 na ok. 60 kg", items:[["bb-back-squat","bb40",15]]}]},
  "2026-12-22":{type:"engine", effort:4, min:18, parts:[{fmt:"10 × 250 m · przerwa 1:00", items:[["row-m","bw",250]]}]},
  // 23.12 changed on 22.12: legs rest after squat (21) and row (22). rev: earlier per-item changes for this date no longer apply.
  "2026-12-23":{type:"workout", rev:1, effort:3, min:14, parts:[{fmt:"5 rounds for time", items:[["bb-push-press","bb35",7],["ring-row","bw",10],["v-up","bw",14]]}]},
  "2026-12-24":{rev:2, type:"workout", effort:3, min:12, parts:[{fmt:"3 rounds for time, or not", items:[["row-m","bw",500],["kb-swing-am","kb16",15],["hollow-rock","bw",15]]}]},
  "2026-12-25":{type:"workout", effort:3, min:14, parts:[{fmt:"AMRAP 14 min", items:[["pullup-negative","bw",2],["lunge","bw",5],["burpee","bw",8]]}]},
  // W3: front squat doubles, double unders + push couplet, first Hang Power Clean metcon, long row on 31.12.
  "2026-12-28":{type:"heavy", effort:4, min:18, parts:[{fmt:"2-2-2-2-2-2-2", items:[["bb-front-squat","bb45",2]]}]},
  "2026-12-29":{type:"workout", effort:3, min:15, parts:[{fmt:"AMRAP 15 min", items:[["double-under","bw",30],["@push","bw",5],["situp","bw",10]]}]},
  "2026-12-30":{type:"workout", effort:4, min:9, parts:[{fmt:"21-15-9 for time, or not", items:[["hang-power-clean","bb30",21],["burpee","bw",21]]}]},
  "2026-12-31":{type:"engine", effort:3, min:30, parts:[{fmt:"Steady · na dystans", items:[["row-steady","bw",30]]}]},
  "2027-01-01":{type:"workout", effort:3, min:12, parts:[{fmt:"EMOM 12 min", items:[["bb-strict-press","bb30",5],["ring-row","bw",6]]}]},
  // W4: Power Clean from the floor, legs + press + pull triplet, 5 × 500 m, deadlift Heavy @ HR.
  "2027-01-04":{type:"heavy", effort:3, min:18, parts:[{fmt:"3-3-3-3-3-3-3 · technika przed ciężarem", items:[["power-clean","bb40",3]]}]},
  "2027-01-05":{type:"workout", effort:3, min:15, parts:[{fmt:"5 rounds for time", items:[["bss","kb8",5],["bb-push-press","bb30",7],["pullup-negative","bw",3]]}]},
  "2027-01-06":{type:"workout", effort:3, min:15, parts:[{fmt:"AMRAP 15 min", items:[["double-under","bw",30],["box-jump","bw",10],["v-up","bw",10]]}]},
  "2027-01-07":{type:"engine", effort:4, min:18, parts:[{fmt:"5 × 500 m · przerwa 2:00", items:[["row-m","bw",500]]}]},
  "2027-01-08":{type:"hr", effort:4, min:17, parts:[{fmt:"3 intervals for time · przerwa 3:00", items:[["bb-dl","bb70",10],["row-m","bw",500]]}]}
}};
const SLOT_EX = {row:"ring-row", vpull:"band-pullup", push:"pushup", core:"abmat-situp"};
// Moved days (profile.moved = {target date: original date}): the plan of the original day is done on the target day.
const movedMap = () => (S.profile && S.profile.moved) || {};
// A week accepted from the planner replaces the fixed block for that whole week.
const planWeek = date => { const p = S.profile && S.profile.plan; return p && p.weeks && p.weeks[ymd(mondayOf(date))] ? p : null; };
const planDay = date => { const p = planWeek(date); return (p ? p.days[date] : BLOCK.days[date]) || null; };
const movedAway = date => !movedMap()[date] && !!planDay(date) && Object.values(movedMap()).includes(date);
const srcOf = date => movedMap()[date] || (movedAway(date) ? null : planDay(date) ? date : null);
// A session built before the scheme got its own sets (e.g. today's) gets them when the item is opened.
function ensureSets(s, it){
  if (!s || !s.block || !exOf(it.ex).bb) return false;
  const p = s.block.parts[it.part || 0]; if (!p || fmtKind(p.fmt).k !== "load") return false;
  const nums = String(p.fmt).split(" · ")[0].split("-").map(Number); if (nums.length < 2 || new Set(nums).size < 2) return false;
  const tgt = schemeTarget(p.fmt);
  let changed = false;
  if (!it.sets){ it.scheme = nums; it.sets = schemeLoads(nums, it.load, tgt); it.planSets = it.sets.slice(); changed = true; }
  else if (tgt && it.planSets){   // already has sets: bring the plan in line with the target written in the description
    const fixed = schemeLoads(nums, it.planSets[0], tgt);
    if (fixed.join() !== it.planSets.join()){ if (it.sets.join() === it.planSets.join()) it.sets = fixed.slice(); it.planSets = fixed; changed = true; }
  }
  if (!it.planSets || !it.scheme) return changed;
  const now = topSet(it), plan = topSet(it, it.planSets, it.scheme);
  if (it.load !== now.load || it.reps !== now.reps || it.planLoad !== plan.load || it.planReps !== plan.reps){
    Object.assign(it, {load:now.load, reps:now.reps, planLoad:plan.load, planReps:plan.reps}); changed = true; }
  return changed;
}
// "15-10-5 · każda seria ciężej, 5 na ok. 60 kg" → 60: the load promised for the last set.
const schemeTarget = fmt => { const m = String(fmt).match(/na ok\. (\d+(?:[.,]\d+)?) kg/); return m ? parseFloat(m[1].replace(",", ".")) : null; };
// Reps actually done in each set (he may do 16 or only 4); the scheme until he changes them.
const setReps = it => it.setReps || it.scheme;
const setsText = it => setReps(it).map((n, k) => n + " × " + plKg(LOADS[it.sets[k]] ? LOADS[it.sets[k]].bb : BAR) + " kg").join(" · ");
const setLoadsText = it => it.sets.map(l => plKg(LOADS[l] ? LOADS[l].bb : BAR)).join(" · ") + " kg";
// load and reps of a scheme item always describe the same set: the heaviest one (the last of equals).
function topSet(it, sets = it.sets, reps = setReps(it)){ let k = 0; sets.forEach((l, i) => { if (LOADS[l].bb >= LOADS[sets[k]].bb) k = i; }); return {load:sets[k], reps:reps[k]}; }
const itemDose = it => it.sets && it.scheme ? setsText(it) : doseText(it.ex, it.load, it.reps);
const planDose = it => it.planSets && it.scheme ? setsText({...it, sets:it.planSets, setReps:null}) : doseText(it.planEx, it.planLoad, it.planReps);
// Per-set steppers: reps and the barbell loads he owns, shared by the edit sheet and the result screen.
function setsHtml(it){
  return `<div class="sets">${it.sets.map((l, k) => { const i = BB_LOADS.indexOf(l), kg = LOADS[l] ? LOADS[l].bb : BAR, r = setReps(it)[k];
    return `<div class="set-row"><span class="set-k">${k + 1}</span><div class="sm-step"><button data-act="setrp" data-key="${it.key}" data-i="${k}" data-d="-1" aria-label="Seria ${k + 1}: mniej powtórzeń" ${r <= 1 ? "disabled" : ""}>−</button><b>${r}</b><button data-act="setrp" data-key="${it.key}" data-i="${k}" data-d="1" aria-label="Seria ${k + 1}: więcej powtórzeń">+</button></div><span class="set-x">×</span><div class="sm-step"><button data-act="setbb" data-key="${it.key}" data-i="${k}" data-d="-1" aria-label="Seria ${k + 1}: lżej" ${i <= 0 ? "disabled" : ""}>−</button><b>${plKg(kg)}<small> kg</small></b><button data-act="setbb" data-key="${it.key}" data-i="${k}" data-d="1" aria-label="Seria ${k + 1}: ciężej" ${i >= BB_LOADS.length - 1 ? "disabled" : ""}>+</button></div></div>`; }).join("")}</div>`;
}
// Loads for a changing scheme: from the first set's load up to the target written in the plan (or ≈ by reps without one).
function schemeLoads(nums, first, tgt){ const kg0 = (LOADS[first] && LOADS[first].bb) || BAR, last = nums.at(-1);
  return nums.map((n, i) => "bb" + bbNear(i === nums.length - 1 && tgt ? tgt : tgt ? kg0 * Math.pow(tgt / kg0, Math.log(nums[0] / n) / Math.log(nums[0] / last)) : kg0 * Math.pow(nums[0] / n, 0.37))); }
// A day changed with a quick option (profile.adapt) comes before the plan.
const blockDayRaw = date => { const a = S.profile && S.profile.adapt && S.profile.adapt[date]; if (a && a.day) return a.day; const s = srcOf(date); return s ? planDay(s) : null; };
const blockOff = date => !movedMap()[date] && ((BLOCK.off || []).includes(date) || movedAway(date) || (!!planWeek(date) && !planDay(date)));
// No equipment for a day: same type, effort and time, the floor-only workout of that kind of day (Linchpin s. 49).
const noEqOn = date => !!(S.profile.noeq || {})[date];
function noEqDay(b){
  const heavy = b.type === "heavy" || b.type === "hr", upper = heavy && (EX[b.parts[0].items[0][0]] || {}).pattern === "vpush";
  // A day that spares the legs stays that way on the floor too.
  const legs = b.parts.some(p => p.items.some(([id]) => /squat|lunge|bss|thruster|clean|box-jump/.test(id)));
  const parts = b.type === "engine" ? [{fmt:"Death by Burpees", items:[["burpee","bw",1]]}]
    : heavy && upper ? [{fmt:"5 rounds · tempo 3-0-1", items:[["@push","bw",5]]}, {fmt:"Potem EMOM 8 min", items:[["superman","bw",12]]}]
    : heavy ? [{fmt:"5 rounds · tempo 3-0-1", items:[["lunge","bw",10],["glute-bridge","bw",15]]}]
    : !legs ? [{fmt:"AMRAP " + (b.min || 15) + " min", items:[["@push","bw",5],["superman","bw",12],["situp","bw",12],["plank","bw",30]]}]
    : b.type === "cond" ? [{fmt:"4 rounds for time, or not", items:[["air-squat","bw",20],["@push","bw",6],["situp","bw",15],["plank","bw",30]]}]
    : [{fmt:"AMRAP 15 min", items:[["air-squat","bw",10],["@push","bw",5],["lunge","bw",10],["situp","bw",10]]}];
  return {...b, parts, noeq:true, min:b.type === "engine" ? null : !legs && !heavy ? b.min || 15 : b.type === "cond" || upper ? 20 : 15};
}
const blockDay = date => { const b = blockDayRaw(date); return b && noEqOn(date) ? noEqDay(b) : b; };
const blockKind = b => b.type === "engine" || b.type === "cond" ? "cond" : "strength";
const blockFor = (date, kind) => { const b = blockDay(date); return b && blockKind(b) === kind ? b : null; };
const blockInfo = b => ({id:BLOCK.id, type:b.type, effort:b.effort, min:b.min, target:b.noeq ? "" : b.target || "", why:b.noeq ? "" : b.why || "", parts:b.parts.map(p => ({fmt:p.fmt, note:p.note || ""}))});
// What a block format measures. AMRAP, EMOM and Steady last as long as the format says, so their time says nothing
// about the effort: the score is the work done in it. Death by: the score is the last full minute, and minute n is n reps.
// Classic heavy days are scored by load, Not for time by effort alone. b.min is the workout without the warm-up.
function fmtKind(fmt){
  const f = String(fmt || "").trim(); let m;
  if ((m = f.match(/AMRAP\s*(\d+)/i))) return {k:"amrap", min:+m[1]};
  if (/death by/i.test(f)) return {k:"deathby"};
  if ((m = f.match(/EMOM\s*(\d+)/i))) return {k:"emom", min:+m[1]};
  if (/^steady/i.test(f)) return {k:"steady"};
  if (/^\d+(?:-\d+)+(?: · .*)?$/.test(f)) return {k:"load"};
  if (/not for time/i.test(f)) return {k:"nft"};
  if (/for time, or not/i.test(f)) return {k:"ftornot"};
  if ((m = f.match(/^(\d+)\s*(?:intervals?\b|×)/i))) return {k:"intervals", n:+m[1]};
  if (/^max reps/i.test(f)) return {k:"max"};
  if (/^część\s*\d/i.test(f)) return {k:"part"};
  if (/for time/i.test(f)) return {k:"fortime"};
  return {k:"other"};
}
function scoreType(s){
  if (!s || !s.block) return null;
  const ks = s.block.parts.map(p => fmtKind(p.fmt)), k = ks[0];
  if (ks.length > 1 && ks.every(x => x.k === "part")) return {k:"intervals", n:ks.length};
  return ["amrap", "deathby", "fortime", "ftornot", "nft", "intervals", "steady"].includes(k.k) ? k : null;
}
// Multi-part and interval days: one total time (start to finish) by default for "Część" days, piece by piece for intervals.
const scoreMode = s => { const sc = s.score || {}; if (sc.mode) return sc.mode; return s.block && s.block.parts.every(p => fmtKind(p.fmt).k === "part") ? "total" : "split"; };
// Tests: "Max reps" parts, one movement each. The number he types becomes the result of that movement.
const maxNote = fmt => String(fmt).split(" · ").slice(1).join(" · ");
// A test done outside any workout (status "test") counts as a result and never as a training day.
const offTests = () => Object.values(S.sessions).filter(x => x.v === 2 && x.status === "test");
const maxItems = s => s && s.status === "test" ? s.items || [] : s && s.block ? (s.items || []).filter(it => { const p = s.block.parts[it.part || 0]; return p && fmtKind(p.fmt).k === "max"; }) : [];
function scoreOk(s){
  if (maxItems(s).some(it => (s.score || {})["x-" + it.key] == null)) return false;
  const t = scoreType(s), sc = s.score || {};
  if (!t) return true;
  if (t.k === "amrap") return sc.rounds != null;
  if (t.k === "deathby") return sc.rounds != null;
  if (t.k === "fortime") return sc.time != null;
  // Rowing for distance: metres are the result; a photo of the PM5 will do, the coach reads them from it.
  if (t.k === "steady" && /na dystans/i.test(s.block.parts[0].fmt)) return sc.dist > 0 || !!photoOf(s.id);
  if (t.k === "ftornot" || t.k === "nft") return !sc.ft || sc.time != null;
  return true;
}
function scoreText(s){
  const t = scoreType(s), sc = s.score || {};
  if (!t) return "";
  if (t.k === "amrap") return sc.rounds != null ? roundsText(sc.rounds) + (sc.reps ? " + " + sc.reps : "") : "";
  if (t.k === "deathby") return sc.rounds != null ? roundsText(sc.rounds) + (sc.reps ? " + " + sc.reps + (/calor/i.test(s.block.parts[0].fmt) ? " cal" : "") : "") : "";
  if (t.k === "fortime" || t.k === "ftornot" || t.k === "nft") return sc.time ? mmss(sc.time) : "";
  if (t.k === "intervals" && scoreMode(s) === "total") return sc.total ? mmss(sc.total) + " łącznie" : "";
  if (t.k === "intervals") return [...Array(t.n)].map((_, i) => sc["t" + i]).filter(Boolean).map(mmss).join(" · ");
  if (t.k === "steady") return sc.dist ? sc.dist + " m" : "";
  return "";
}
// The same score in words for Claude.
function scoreBrief(s){
  const t = scoreType(s), sc = s.score || {};
  if (!t) return undefined;
  const none = "nie podał w polu; weź z notatki albo zdjęcia, jeśli tam jest";
  if (t.k === "amrap") return sc.rounds != null ? sc.rounds + " pełnych rund + " + (sc.reps || 0) + " powtórzeń w " + t.min + " min" + partialText(s, sc.reps) : none;
  if (t.k === "deathby"){ if (sc.rounds == null) return none; const n = sc.rounds, x = sc.reps || 0;
    return n + " pełnych rund (runda = minuta, runda n to n powtórzeń)" + (x ? ", w rundzie " + (n + 1) + " zrobił " + x : "") + "; łącznie " + (n * (n + 1) / 2 + x); }
  if (t.k === "fortime" || t.k === "ftornot" || t.k === "nft") return sc.time ? "czas " + mmss(sc.time) + " (bez Warm-up)" : "bez mierzenia czasu";
  if (t.k === "intervals" && scoreMode(s) === "total") return sc.total ? "łączny czas wszystkich części " + mmss(sc.total) + " od startu do końca, razem z tym, co robił między częściami (przerwy z planu są orientacyjne, mógł ich nie robić)" : none;
  if (t.k === "intervals"){ const ts = [...Array(t.n)].map((_, i) => sc["t" + i] ? mmss(sc["t" + i]) : "—"); return ts.some(x => x !== "—") ? "czasy odcinków: " + ts.join(", ") : none; }
  if (t.k === "steady") return sc.dist ? "dystans " + sc.dist + " m" : none;
}
// Where an AMRAP stopped: the movements go in order, so the extra reps say how far into the last round he got.
// CrossFit counting: a distance, calorie or timed piece (row 250 m, 12 cal) is 1 rep once finished. Movements go in order.
function partialText(s, reps){
  if (!reps) return "";
  let left = reps; const out = [];
  for (const it of s.items || []){
    if (left <= 0) break;
    const e = exOf(it.ex);
    if (e.dist || e.m || e.cal || e.timed){ out.push(e.name + " " + doseText(it.ex, it.load, it.reps)); left -= 1; continue; }
    const n = it.reps * (e.side ? 2 : 1); out.push(Math.min(left, n) + "/" + n + " " + e.name); left -= n;
  }
  return " (niepełna runda: " + out.join(", ") + ")";
}
// The same workout done before (same formats and movements): a benchmark to compare with.
const sigOf = x => x.block ? x.block.parts.map(p => p.fmt).join("|") + "#" + (x.items || []).map(it => it.ex).join(",") : null;
function sameBefore(s){
  const sig = sigOf(s); if (!sig) return [];
  return Object.values(S.sessions).filter(x => x.v === 2 && x.status === "done" && x.id !== s.id && x.date < s.date && sigOf(x) === sig)
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
    .map(x => ({data:x.date, wynik:scoreBrief(x), wysilek:effOf(x) ? effOf(x) + " (" + EFF_TXT[effOf(x)] + ")" : undefined, dawki:(x.items || []).map(it => exOf(it.ex).name + " " + doseText(it.ex, it.load, it.reps)).join(", ")}));
}
// Items of a block day, with Claude's changes for that day and today's variants from the slots.
function blockItems(date){
  const b = blockDay(date); if (!b) return [];
  const over = (S.profile.over || {})[date] || {};
  return b.parts.flatMap((p, pi) => p.items.map(([id, load, reps], i) => {
    const key = (b.noeq ? "n" : "p") + (b.rev ? b.rev + "." : "") + pi + "-" + i, slot = id[0] === "@" ? id.slice(1) : null, o = over[key] || {};
    const ex = o.ex || (slot ? (slotByKey(slot) || {}).ex || SLOT_EX[slot] : id), l = fitLoad(exOf(ex), o.load || load), r = o.reps || reps;
    const it = {key, ex, load:l, reps:r, planEx:ex, planLoad:l, planReps:r, part:pi};
    if (slot) it.slot = slot;
    if (fmtKind(p.fmt).k === "load") it.heavy = true;   // classic heavy day: warm-up with the empty bar, build-up sets are his own
    // A scheme with changing reps (15-10-5, 2-3-5-10): one load per set, heavier as the reps drop.
    if (it.heavy && exOf(ex).bb){ const nums = String(p.fmt).split(" · ")[0].split("-").map(Number);
      if (nums.length > 1 && new Set(nums).size > 1){ it.scheme = nums; it.planSets = schemeLoads(nums, l, schemeTarget(p.fmt)); it.sets = o.sets || it.planSets.slice(); if (o.setReps) it.setReps = o.setReps;
        const now = topSet(it), plan = topSet(it, it.planSets, nums); Object.assign(it, {load:now.load, reps:now.reps, planLoad:plan.load, planReps:plan.reps}); } }
    if (o.at){ it.claudeAt = o.at; it.claudeNote = o.note || ""; }
    if (o.user) it.userEdit = true;   // changed by Grzegorz ahead of the day
    return it;
  }));
}
// A future block day as an editable stand-in for a session; changes go to the plan overrides for that date.
const futureSession = date => { const b = blockDay(date); return b ? {id:"f:" + date, date, kind:blockKind(b), block:b, items:blockItems(date), status:"prep", future:true} : null; };
// Next Strength day after today (within a week): its date and plan items.
function nextStrength(){
  const d = parseYmd(today());
  for (let i = 1; i <= 7; i++){ d.setDate(d.getDate() + 1); const date = ymd(d); if (!isStrengthDay(date)) continue;
    const b = blockFor(date, "strength");
    return {date, block:b ? blockInfo(b) : null, items:b ? blockItems(date) : circuitFor(date).map(sl => ({key:sl.key, ex:sl.ex, load:sl.load, reps:sl.reps, planEx:sl.ex, planLoad:sl.load, planReps:sl.reps}))}; }
  return null;
}
// One week, Monday to Sunday (off: weeks from this one). Future Strength days take circuits A and B in turn, as if every session before them gets done.
const mondayOf = (dateStr, off = 0) => { const d = parseYmd(dateStr); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * off); return d; };
function weekDays(off = 0){
  const t = today(), mon = ymd(mondayOf(t, off)), start = mon < t ? mon : t, d = parseYmd(start), out = [];
  let k = null;
  for (let i = 0; i < 400; i++){
    const date = ymd(d), w = d.getDay();
    if (out.length === 7) break;
    const get = id => { const x = S.sessions[id]; return x && x.v === 2 ? x : null; };
    const st = get(date), cs = get(date + "-cond"), mb = get(date + "-mob");
    const bd = !st && !cs ? blockDayRaw(date) : null;
    let kind = isDone(st) ? "strength" : isDone(cs) ? "cond" : blockOff(date) && !st && !cs ? null : bd ? blockKind(bd) : S.profile.schedule.includes(w) ? "strength" : (S.profile.condSchedule || []).includes(w) || (cs && cs.status === "done") ? "cond" : null;
    const x = kind === "strength" ? st : kind === "cond" ? cs : null, done = !!(x && x.status === "done");
    if (kind === "cond" && !done && date < t) kind = null; // Conditioning is optional: a past day without it is not "missed"
    const day = {date, w, kind, done, today:date === t, past:date < t, session:done ? x : null, mob:!!(mb && mb.status === "done"), plan:null, condKey:null};
    if (kind === "strength" && !done && date >= t && !blockDay(date)){ k = k ? otherPlan(k) : nextPlan(date); day.plan = k; }
    if (kind === "cond") day.condKey = done && x.items && x.items[0] ? x.items[0].key : condKey(date);
    if (date >= mon) out.push(day);
    d.setDate(d.getDate() + 1);
  }
  return out;
}
function dayPlanItems(day){
  if (day.session) return day.session.items;
  if (blockFor(day.date, day.kind)) return blockItems(day.date);
  const slots = day.kind === "strength" ? circuitFor(day.date, day.plan) : [slotByKey(day.condKey)].filter(Boolean);
  return slots.map(sl => ({key:sl.key, ex:sl.ex, load:sl.load, reps:sl.reps, planEx:sl.ex, planLoad:sl.load, planReps:sl.reps}));
}
// ISO 8601 week number (weeks start on Monday, week 1 holds the first Thursday of the year).
function isoWeek(d){ const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() + 3 - (t.getDay() + 6) % 7);
  const w1 = new Date(t.getFullYear(), 0, 4); return 1 + Math.round(((t - w1) / 86400000 - 3 + (w1.getDay() + 6) % 7) / 7); }
const LETTERS = ["N", "P", "W", "Ś", "C", "P", "S"];
const WK_MAX = 4;
// The strip is also the history: it goes back to the week of the first done session.
function wkMin(){ const first = Object.values(S.sessions).filter(x => x.v === 2 && x.status === "done").map(x => x.date).sort()[0];
  return first ? Math.min(0, Math.round((mondayOf(first) - mondayOf(today())) / (7 * 86400000))) : 0; }
const selDate = () => S.sel || today();
// Previous / next week, and back to today when away from this week.
function weekArrowsHtml(){
  const off = S.weekOff || 0;
  return `<span class="wk-arrows">${off !== 0 ? `<button class="wk-today" data-act="wk-today" aria-label="Wróć do dziś">${TODAY_ICON}</button>` : ""}<button data-act="wk" data-d="-1" aria-label="Poprzedni tydzień" ${off <= wkMin() ? "disabled" : ""}>${BACK}</button><button data-act="wk" data-d="1" aria-label="Następny tydzień" ${off >= WK_MAX ? "disabled" : ""}><span style="display:inline-flex;transform:scaleX(-1)">${BACK}</span></button></span>`;
}
function weekStripHtml(){
  const off = S.weekOff || 0, days = weekDays(off), sel = selDate(), a = parseYmd(days[0].date), z = parseYmd(days[6].date);
  const label = "Tydzień " + isoWeek(a);
  const cell = d => {
    const dot = d.done ? "done" : d.kind && !d.past ? "plan" : "";
    const dt = parseYmd(d.date), name = DAYS[d.w] + ", " + dt.getDate() + " " + MONTHS[dt.getMonth()] + (d.done ? ", zrobione" : d.kind ? ", " + "trening" : "");
    return `<button class="wk-c ${d.date === sel ? "on" : ""} ${d.today ? "today" : ""} ${d.past ? "past" : ""}" role="tab" aria-selected="${d.date === sel}" aria-label="${esc(name)}" data-act="pick-day" data-date="${d.date}"><span class="l">${LETTERS[d.w]}</span><span class="n">${dt.getDate()}${dot ? `<i class="dot ${dot}" aria-hidden="true"></i>` : ""}</span></button>`;
  };
  return `<section class="wk">
    <div class="wk-strip" role="tablist" aria-label="${esc(label)}">${days.map(cell).join("")}</div></section>`;
}
function dayFor(date){
  const t = today(), off = Math.round((mondayOf(date) - mondayOf(t)) / (7 * 86400000));
  return weekDays(off).find(x => x.date === date);
}
