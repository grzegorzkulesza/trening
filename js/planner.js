"use strict";
/* ---------- planner: Claude programs the next week in Pat Sherwood's way, fitted to Grzegorz ----------
   The coach decides: the days go into profile.plan and replace the fixed block for that week. */
const PLAN_DAYS_DEFAULT = [1, 2, 3, 4, 5];
const trainDays = () => Array.isArray(S.profile.trainDays) && S.profile.trainDays.length ? S.profile.trainDays : PLAN_DAYS_DEFAULT;
const nextMonday = () => ymd(mondayOf(today(), 1));
const planAccepted = mon => !!((S.profile.plan || {}).weeks || {})[mon];
const planDraftFor = mon => S.profile.planDraft && S.profile.planDraft.mon === mon ? S.profile.planDraft : null;
const planDates = mon => trainDays().map(w => addDays(mon, (w + 6) % 7)).sort().filter(d => d >= today() && !(S.sessions[d] && S.sessions[d].status === "done"));
const PLAN_FROM = "2026-12-28";
const everPlanned = () => !!Object.keys((S.profile.plan || {}).weeks || {}).length;
// The week that needs a plan: this one if it was missed (app not opened over the weekend), otherwise the next.
const weekTarget = () => { const cur = ymd(mondayOf(today())); return cur >= PLAN_FROM && !planAccepted(cur) && planDates(cur).length ? cur : nextMonday(); };

const PAT_RULES = `Jesteś trenerem, który programuje jak Pat Sherwood (CrossFit Linchpin, „How to Program Workouts”), dla jednej osoby: Grzegorza (47 lat, wraca do formy, garażowa siłownia, CrossFit od 2016). Nie kopiujesz gotowych treningów: myślisz tą metodą i dopasowujesz do jego aktualnego stanu.

METODA (z e-booka):
- Planujesz w blokach po 4 tygodnie. Każdy trening musi pasować do dni przed nim i po nim. Patrzysz 12–16 tygodni wstecz i kilka dni w przód.
- Minimalizm: najmniejsza sesja, która daje największy efekt. Nic zbędnego.
- Ciężkie dni: klasyczny (np. 7×1, 5×5, 7×3, 2×7, 15-10-5) albo Heavy przy wysokim tętnie (trening mieszany z celowo ciężkim akcentem). Rotacja bojów i schematów; nie ten sam bój ani podobny schemat zbyt szybko.
- Engine: jedna modalność (wiosło, bieg). Kontrastujące bodźce (długo ciągle albo krótkie sprinty), nie dwa podobne obok siebie.
- Wzorce: ciąg z ziemi, pchanie, poniżej równoległej, przyciąganie, midline, lokomocja; zwykle ok. 2 razy w tygodniu. Przysiad na świeżych albo zmęczonych nogach to decyzja, nie przypadek. Osobny midline usuwasz, gdy przysiady i ciągi już go obciążają.
- Objętość: ciężko = mało powtórzeń; lekko = dużo; średnio = średnio. Najpierw łączna objętość, potem rundy i serie; serie takie, żeby nie stać przy sprzęcie.
- Czas: short do 7 min, medium 8–20 min, long ponad 20; najwięcej medium, ale short i long też. Struktury: single, couplet, triplet, chipper; żyj coupletami i tripletami. Sposób: for load, for time, AMRAP, EMOM, „for time, or not”.
- Zrównoważenie na lata: trening, nie test; modulujesz intensywność.

CO WIDAĆ W JEGO HISTORII (2020–2026, przybliżone liczby):
- ok. 1,3 ciężkiego dnia w tygodniu, w dowolnym dniu; ok. 90% dni to jeden główny trening, mediana ok. 14 min.
- ćwiczenia na nogi ze sztangą lub skoki w ok. 3 z 5 dni, ale pon-wt-śr wszystkie z nogami tylko w ok. 4% tygodni: nogi się przeplata.
- Back/Front Squat mniej więcej co drugi tydzień; sam engine mniej więcej co drugi tydzień.
- Pat ma rest w czwartek i niedzielę, więc najwyżej 3 dni z rzędu. Gdy u Grzegorza jest ich więcej, sam zarządzasz zmęczeniem w skali całego tygodnia (nogi, chwyt, pchanie, tętno), bez sztywnego szablonu dni.

USTALENIA Z GRZEGORZEM:
- Jeden główny trening dziennie. Rozgrzewkę i cool-down dodaje aplikacja, nie planujesz ich.
- Engine to głównie wiosło; bieg tylko przy dobrej pogodzie (listopad–luty raczej nie). Bez wall balls i rope climbs; box jump i skakanka są OK; lubi double unders.
- Pull-up: wyłącznie strict i jego skalowania, dopóki nie zrobi ok. 5 czystych strict; kipping dopiero potem.
- W głównych bojach ze sztangą zapas 1–2 powtórzeń, nigdy do upadku. Ciężary z jego ostatnich serii i poziomów, nie ze Scaled ani Rx.
- Kettlebell swing jak u Pata: podstawą jest amerykański (kb-swing-am, nad głowę); robił go latami, rosyjski (kb-swing) tylko od pierwszych treningów po przerwie. Rosyjski planujesz świadomie (nacisk na biodra, oszczędzanie barków). Wracaj do amerykańskiego od 16 kg, na 20 kg przejdź po czystych seriach. Hollow Rock × 15 jest dla niego łatwy.
- Nie ma „not for time”. Tempo zawsze jako trzy liczby (zejście-pauza-wejście), np. „tempo 3-0-1”.
- Ćwiczenia jednorącz i na jedną nogę podajesz łącznie (5 na stronę = 10).
- Ciężki dzień (effort 4–5) ma być naprawdę ciężki.
- Słabsze obszary (niższy poziom w aplikacji) dostają więcej uwagi, ale bez łamania metody.
`;

const FMT_RULES = `FORMATY (pole fmt, dokładnie w tym stylu, bo aplikacja je czyta):
"5-5-5-5-5" albo "15-10-5 · każda seria ciężej, 5 na ok. 60 kg" (klasyczny ciężki dzień) | "AMRAP 15 min" | "EMOM 12 min" | "5 rounds for time" | "21-15-9 for time" | "4 rounds for time, or not" | "3 × 1000 m · przerwa 3:00" | "Steady · na dystans" (tylko row-steady, reps = minuty) | "Death by Calories" (tylko row-death) | "Max reps · strict" (test, jedno ćwiczenie w części, wynik wpisuje sam) | "For time" (tylko row-2k). Po " · " możesz dodać krótką wskazówkę.
type: heavy (klasyczny ciężki), hr (Heavy przy wysokim tętnie), engine, cond (lekki dzień), workout. effort 1–5. min = czas samego treningu.
why: jedno zdanie po polsku, konkretne: dlaczego ten trening w ten dzień (co obciąża, co oszczędza). Nazwy ćwiczeń i terminy treningowe po angielsku.
target: krótki cel po polsku, najwyżej 40 znaków, realny dla jego obecnego tempa: zakres czasu („10:30–12:00”), rund („5–6 rund”), ciężar najcięższej serii albo tempo wiosła. Bez motywowania.`;

/* Tests: the same thing done the same way, so progress is measured and not guessed. The coach books them himself. */
const rowSecs = s => (s.bench && s.bench.row2000) || (s.score || {}).time || 0;
const avgSecs = s => { const a = [...Array(10)].map((_, i) => (s.score || {})["t" + i]).filter(Boolean); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; };
const TESTS = [
  {n:"Pull-up strict", cat:"pull", how:'"Max reps · strict", pullup', every:42, hit:s => maxItems(s).find(it => it.ex === "pullup"), res:(s, it) => it.reps + " reps"},
  {n:"Push-up max", cat:"push", how:'"Max reps", pushup', every:42, hit:s => maxItems(s).find(it => it.ex === "pushup"), res:(s, it) => it.reps + " reps"},
  {n:"Row 2000 m", cat:"cond", how:'"For time", row-2k, reps 2000', every:42, hit:s => (s.items || []).find(it => it.ex === "row-2k") || (s.bench && s.bench.row2000 ? {} : null), res:s => scoreText(s) || (s.bench && s.bench.row2000 ? mmss(s.bench.row2000) : "bez czasu"), show:s => (n => n ? mmss(n) : "")(rowSecs(s)), num:s => rowSecs(s)},
  {n:"Row 30 min", cat:"cond", how:'"Steady · na dystans", row-steady, reps 30', every:42, hit:s => (s.items || []).find(it => it.ex === "row-steady" && it.reps === 30), res:s => scoreText(s), num:s => -((s.score || {}).dist || 0)},
  {n:"Row 500 m", cat:"cond", how:'"For time", row-m, reps 500 (jedyne ćwiczenie tej części, na maksa)', every:42, hit:s => s.block && s.block.parts.length === 1 && fmtKind(s.block.parts[0].fmt).k === "fortime" && (s.items || []).length === 1 && s.items[0].ex === "row-m" && s.items[0].reps === 500 ? s.items[0] : null, res:s => scoreText(s), show:s => (n => n ? mmss(n) : "")((s.score || {}).time), num:s => (s.score || {}).time || 0},
  {n:"Row 10 × 250 m", cat:"cond", how:'"10 × 250 m · przerwa 1:00", row-m, reps 250', every:42, hit:s => s.block && /^10 × 250 m/.test(s.block.parts[0].fmt) && s.items[0], res:s => scoreText(s), show:s => (n => n ? "śr. " + mmss(Math.round(n)) : "")(avgSecs(s)), num:s => avgSecs(s)},
  {n:"Dead Hang", how:'"Max reps · w sekundach", dead-hang', every:42, hit:s => maxItems(s).find(it => it.ex === "dead-hang"), res:(s, it) => it.reps + " s"},
  {n:"Double Unders", how:'"Max reps · unbroken", double-under', every:42, hit:s => maxItems(s).find(it => it.ex === "double-under"), res:(s, it) => it.reps + " z rzędu"},
  {n:"Knee-to-wall", how:'"Max reps · gorsza noga w cm", knee-wall', every:42, hit:s => maxItems(s).find(it => it.ex === "knee-wall"), res:(s, it) => it.reps + " cm"}
];
function testResults(t){ return Object.values(S.sessions).filter(s => s.v === 2 && (isDone(s) || s.status === "test") && t.hit(s)).sort((a, b) => a.date.localeCompare(b.date)).map(s => ({date:s.date, id:s.status === "test" ? null : s.id, r:t.res(s, t.hit(s)), show:(t.show || t.res)(s, t.hit(s)), num:t.num ? t.num(s) : 0, val:t.num ? Math.abs(t.num(s)) || null : (t.hit(s) || {}).reps ?? null})); }
function testsBrief(mon){
  const end = addDays(mon, 6), planned = d => { for (let x = today(); x < mon; x = addDays(x, 1)){ const b = isDone(S.sessions[x]) || isDone(S.sessions[x + "-cond"]) ? null : blockDay(x); if (b && d.hit({block:b, score:{}, items:blockItems(x)})) return x; } return null; };
  return TESTS.map(t => { const a = testResults(t), last = a[a.length - 1], p = planned(t), at = p || (last && last.date), due = !at || at <= addDays(end, -t.every);
    return "- " + t.n + " [" + t.how + "]: " + (a.length ? a.map(x => x.date + " " + x.r).join(", ") : "brak wyniku") + (p ? ", zaplanowane " + p : "") + (due ? " → NALEŻNY" : ""); }).join("\n");
}
const TEST_RULES = `TESTY (to samo, tak samo zrobione, żeby postęp był zmierzony, a nie zgadnięty):
- Testy wracają co 6–8 tygodni. Z oznaczonych NALEŻNY wstaw w tym tygodniu 1–2, nie więcej, w podanym formacie i nie dzień po dniu; resztę rozłóż na następne tygodnie.
- W jednym treningu najwyżej jeden test. Krótki test (Max reps) jest pierwszą częścią dnia, na świeżo, a po nim zwykły trening, który nie męczy tego samego.
- Nie wnioskuj o postępie ani jego braku z dwóch pomiarów ani z nieporównywalnych treningów. Gdy danych brakuje, zaplanuj pomiar.
- Pull-up mierz tylko strict, bez gumy. Czerwona guma (12–17 kg przy pełnym rozciągnięciu) pomaga na dole, a prawie wcale na górze, więc daje mu niewiele: nie planuj na niej testów ani głównej pracy. Skoro robi strict, buduj go krótkimi seriami strict daleko od upadku (np. EMOM 8 min × 1, potem × 2).
- Ćwiczenie pomocnicze (np. pullup-negative) ma prowadzić do testu. Bez wyniku testu z ostatnich 8 tygodni nie dawaj go dalej.
`;

// A planned heavy part never repeats a load he has already called too light. Everything else is the coach's call.
function keepNext(fmt, id, load, n, effort){
  const d = (S.profile.next || {})[id], kg = kgOf(load); if (!d || !d.from || d.dir <= 0 || !EX[id].bb || fmtKind(fmt).k !== "load" || effort < 4 || n > d.reps || kg > kgOf(d.from)) return load;
  return "bb" + bbNear(kgOf(d.load) * (1 + d.reps / 30) / (1 + n / 30));
}
const Planner = {
  catalog(){
    return Object.entries(EX).filter(([id, e]) => !/^mob-|^shoulder$|^cond-test$/.test(e.pattern || "") && !e.test && !e.interval && exAvailable(e))
      .map(([id, e]) => { const ls = loadsOf(e); return [id, e.name + (e.tag ? " (" + e.tag + ")" : ""), e.pattern,
        e.m ? "reps=metry" : e.cal ? "reps=cal" : e.minutes ? "reps=minuty" : e.timed ? "reps=sekundy" : "reps=powtórzenia",
        e.bb ? "bb" + BAR + " … bb128 (sztanga, kg w kodzie)" : ls.join("/")].join(" | "); }).join("\n");
  },
  levels(){
    const H = levelHistory();
    return AREAS.map(c => { const l = H[c.id][H[c.id].length - 1]; return c.name + ": " + (l ? l.level + " pkt (" + l.text + ", " + l.on + ")" : "brak danych"); }).join("\n");
  },
  history(){
    const from = addDays(today(), -112);
    return Object.values(S.sessions).filter(x => x.v === 2 && x.status === "done" && x.kind !== "mobility" && x.date >= from).sort((a, b) => a.date.localeCompare(b.date))
      .map(x => [x.date + " " + DAYS_SHORT[parseYmd(x.date).getDay()], x.block ? BLOCK_TITLE[x.block.type] + " · " + x.block.parts.map(p => p.fmt).join(" | ") : kindLabel(x.kind),
        (x.items || []).map(it => exOf(it.ex).name + " " + (it.sets && it.scheme ? setsText(it) : doseText(it.ex, it.load, it.reps))).join(", "),
        x.block ? scoreText(x) : "", effOf(x) ? "wysiłek " + effOf(x) + "/5" + (x.block ? " (plan " + x.block.effort + ")" : "") : "", x.note ? "notatka: " + String(x.note).replace(/\s+/g, " ").slice(0, 900) : "", x.talk && x.talk.length ? "rozmowa: " + talkText(x).slice(0, 1200) : ""].filter(Boolean).join(" ; "))
      .concat(offTests().filter(x => x.date >= from).map(x => x.date + " TEST POZA TRENINGIEM ; " + x.items.map(it => exOf(it.ex).name + ": max " + it.reps).join(", ") + (x.note ? " ; " + x.note : ""))).sort().join("\n");
  },
  // The days just before the new week that are planned but not done yet.
  ahead(mon){
    const out = [];
    for (let d = today(); d < mon; d = addDays(d, 1)){ const b = blockDay(d); if (b && !(S.sessions[d] && S.sessions[d].status === "done"))
      out.push(d + ": " + b.parts.map(p => p.fmt + ": " + p.items.map(([id, load, reps]) => (EX[id] ? EX[id].name : id) + " " + reps).join(", ")).join(" | ")); }
    return out.join("\n");
  },
  prompt(mon, comment, previous){
    const dates = planDates(mon);
    return Coach.mind() +
      (histRecords().length ? "\n\nREKORDY SPRZED PRZERWY (BTWB, 2015–2026; tylko tło: co już umie i do czego wraca, nigdy podstawa obecnych ciężarów):\n" + histRecords().map(x => x.n + " " + x.kg + " kg × " + x.reps + ", " + x.date).join("\n") : "") +
      "\n\n" + TEST_RULES + testsBrief(mon) +
      "\n\nJESZCZE PRZED NOWYM TYGODNIEM (zaplanowane):\n" + (this.ahead(mon) || "nic") +
      "\n\nDOSTĘPNE ĆWICZENIA (tylko te id):\n" + this.catalog() + "\nrow-2k | Row 2000 m | test | reps=metry | bw" +
      "\n\nZADANIE: ułóż tydzień od " + mon + ". Dni treningowe (dokładnie te daty): " + dates.map(d => d + " (" + DAYS[parseYmd(d).getDay()] + ")").join(", ") +
      ". Użyj ciężarów ustalonych na następny raz (inna liczba powtórzeń: przelicz; w metconie możesz dać lżej) i tego, co masz w zeszycie. Wolne: pozostałe. Dzień tygodnia bez treningu to dla ciebie rest.\n" +
      (previous ? "Poprzednia propozycja: " + JSON.stringify(previous.days) + "\n" : "") +
      (comment ? "Uwagi Grzegorza (uwzględnij je): " + comment + "\n" : "") +
      `
${FMT_RULES}
summary: 2–3 zdania po polsku o logice tygodnia.
Odpowiedz wyłącznie JSON-em:
{"summary":"…","days":[{"date":"YYYY-MM-DD","type":"workout","effort":3,"min":14,"target":"…","why":"…","parts":[{"fmt":"AMRAP 14 min","items":[["ring-row","bw",10]]}]}]}
Każda pozycja to [id, kod ciężaru, reps].`;
  },
  async ask(prompt, effort, ms){
      const j = await netJson(Sync.url, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify({sessions:[], claude:{prompt, effort, model:COACH_MODEL}})}, ms);
      if (!j.ok || !j.claude || j.claude.error) throw new Error((j.claude && j.claude.error) || j.error || "brak odpowiedzi");
      const out = Coach.parse(j.claude.text); if (!out) throw new Error("nieczytelna odpowiedź (" + (j.claude.stop || "?") + ")");
      return out;
  },
  readDay(d, date){
    const parts = (Array.isArray(d.parts) ? d.parts : []).map(p => {
      const fmt = String(p.fmt || "").slice(0, 80);
      if (fmtKind(fmt).k === "other" || !Array.isArray(p.items) || !p.items.length) throw new Error(date + ": nieznany format „" + fmt + "”");
      return {fmt, items:p.items.map(([id, load, reps]) => {
        const e = EX[id]; if (!e || !exAvailable(e)) throw new Error(date + ": nieznane ćwiczenie " + id);
        const n = Math.round(+reps); if (!(n > 0 && n <= 10000)) throw new Error(date + ": złe powtórzenia przy " + e.name);
        if (e.dist && n < 10) throw new Error(date + ": " + e.name + " podaje się w metrach");
        return [id, keepNext(fmt, id, fitLoad(e, load), n, +d.effort || 3), storedReps(e, n)];
      })};
    });
    if (!parts.length) throw new Error(date + ": pusty dzień");
    if (parts.reduce((n, p) => n + (fmtKind(p.fmt).k === "max" ? p.items.length : p.items.some(([id]) => id === "row-2k") ? 1 : 0), 0) > 1) throw new Error(date + ": więcej niż jeden test w treningu");
    return {type:BLOCK_TITLE[d.type] ? d.type : "workout", effort:Math.max(1, Math.min(5, Math.round(+d.effort) || 3)), min:Math.round(+d.min) || null, why:String(d.why || "").slice(0, 240), target:String(d.target || "").slice(0, 60), parts};
  },
  // Only what the app can show gets through; anything else is an error to retry, not a silently different workout.
  read(out, mon){
    const want = planDates(mon), days = {};
    for (const d of (out && Array.isArray(out.days) ? out.days : [])){
      if (!want.includes(d.date)) continue;
      days[d.date] = this.readDay(d, d.date);
    }
    const missing = want.filter(d => !days[d]); if (missing.length) throw new Error("brakuje dni: " + missing.map(ddmm).join(", "));
    return {mon, days, summary:String(out.summary || "").slice(0, 600), at:Date.now()};
  },
  async generate(mon, comment){
    if (S.planning) return;
    if (!Sync.url){ S.planErr = "Najpierw połącz arkusz Google w ustawieniach."; render(); return; }
    if (!planDates(mon).length) return;
    S.planning = true; S.planErr = null; render();
    try {
      const prev = comment && planAccepted(mon) ? {days:Object.fromEntries(Object.entries(S.profile.plan.days).filter(([d]) => ymd(mondayOf(d)) === mon))} : null;
      const q = this.prompt(mon, comment, prev), out = await this.ask(q, "medium", 280000); let dr;
      try { dr = this.read(out, mon); } catch(e){ dr = this.read(await this.ask(q + "\n\nTwoja poprzednia odpowiedź:\n" + JSON.stringify(out) + "\n\nAplikacja nie może jej użyć: " + e.message + ". Popraw to i zwróć cały JSON.", "medium", 280000), mon); }
      S.profile.planDraft = dr; S.planNote = ""; commitProfile();
      this.accept();   // the coach decides: the week goes straight in
    } catch(e){ S.planErr = e.name === "AbortError" ? "Układanie trwa za długo. Spróbuj jeszcze raz." : "Nie udało się ułożyć tygodnia: " + e.message; }
    S.planning = false; render();
  },
  accept(){
    const dr = S.profile.planDraft; if (!dr) return;
    const plan = S.profile.plan || {days:{}, weeks:{}};
    const old = addDays(today(), -42);
    Object.keys(plan.weeks).filter(m => m < old).forEach(m => { delete plan.weeks[m]; if (plan.summaries) delete plan.summaries[m]; for (let i = 0; i < 7; i++) delete plan.days[addDays(m, i)]; });
    for (let i = 0; i < 7; i++){ const d = addDays(dr.mon, i); if (d >= today() && !(S.sessions[d] && S.sessions[d].status === "done")){ delete plan.days[d]; if (S.profile.over) delete S.profile.over[d]; if (S.profile.moved){ delete S.profile.moved[d]; Object.keys(S.profile.moved).forEach(k => { if (S.profile.moved[k] === d && (k !== today() || isDone(S.sessions[k]) || isDone(S.sessions[k + "-cond"]))) delete S.profile.moved[k]; }); } if (S.profile.adapt) delete S.profile.adapt[d]; } }
    Object.entries(dr.days).forEach(([d, b]) => { plan.days[d] = {...b, rev:dr.at.toString(36)}; });
    plan.weeks[dr.mon] = dr.at; plan.log = plan.log || {}; plan.log[dr.mon] = Object.keys(plan.days).filter(d => ymd(mondayOf(d)) === dr.mon).map(d => parseYmd(d).getDay()); plan.summaries = plan.summaries || {}; plan.summaries[dr.mon] = dr.summary; S.profile.plan = plan; S.profile.planDraft = null; commitProfile();
  },
  // Runs whenever the app opens or syncs: no tapping. After a failure it waits half an hour before trying again.
  auto(){
    const t = today(), w = parseYmd(t).getDay(), mon = weekTarget();
    const due = !everPlanned() || mon <= t || w === 6 || w === 0 || (w === 5 && S.sessions[t] && S.sessions[t].status === "done");
    const waiting = planDraftFor(mon); if (waiting && !S.planning){ this.accept(); render(); return; }
    if (!due || !Sync.url || planAccepted(mon) || S.planning) return;
    try { if (Date.now() - +localStorage.getItem("trening:plan-auto") < 1800000) return; localStorage.setItem("trening:plan-auto", Date.now()); } catch(e){}
    this.generate(mon);
  }
};

// Home: from Friday (and before the first plan) the way to look at the coming week.
function planCard(){
  const mon = weekTarget(), w = parseYmd(today()).getDay();
  if (!(S.planning || S.planErr)) return "";   // nothing to say while it simply waits for its turn
  const sub = S.planning ? "Trener układa…" : "Nie udało się ułożyć";
  return `<section class="sec"><div class="card"><button class="row" data-act="go" data-v="week" style="min-height:64px"><span class="main"><span class="name">Tydzień od ${ddmm(mon)}</span><span class="sub">${sub}</span></span>${CHEV}</button></div></section>`;
}
function renderWeek(){
  const mon = weekTarget(), plan = S.profile.plan || {};
  const day = ([d, b]) => `<section class="sec"><h2 class="sec-h">${esc(DAYS[parseYmd(d).getDay()])} ${ddmm(d)}</h2><div class="card wp">
    ${b.parts.map(p => `<p class="wp-f">${esc(p.fmt)}</p>${p.items.map(([id, load, reps]) => `<p class="wp-i">${esc(EX[id].name)} <span>${esc(doseText(id, load, reps))}</span></p>`).join("")}`).join("")}</div></section>`;
  const body = S.planning ? `<p class="note">Układam tydzień. To może potrwać kilka minut, nie zamykaj aplikacji.</p>`
    : planAccepted(mon) ? `${Object.entries(plan.days).filter(([d]) => ymd(mondayOf(d)) === mon).sort().map(day).join("")}
      <section class="sec"><textarea class="input" id="planNote" rows="3" placeholder="Uwaga dla trenera" aria-label="Uwaga dla trenera">${esc(S.planNote || "")}</textarea>
        <button class="btn outline" data-act="plan-redo">Ułóż ponownie</button></section>`
    : `<p class="note">Trener ułoży go sam przed poniedziałkiem.</p><section class="sec"><button class="btn outline" data-act="plan-make">Ułóż teraz</button></section>`;
  return `<section class="screen">${backHead("Tydzień od " + ddmm(mon), "settings")}${S.planErr ? `<p class="banner">${esc(S.planErr)}</p>` : ""}${body}</section>`;
}
