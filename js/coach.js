"use strict";
/* ---------- the coach: one trainer for the reviews, the weekly plan and quick changes ----------
   Not a rule sheet: he gets the method, the whole history with every note, his own notebook about Grzegorz and the plan ahead,
   and decides himself. The app only checks that what he returns can be shown and loaded on the bar. */
const COACH_MODEL = "claude-opus-5-6";
const COACH_MIND = `Jesteś osobistym trenerem Grzegorza i prowadzisz go na co dzień. Znasz go z całej historii poniżej i ze swojego zeszytu. Masz pełną odpowiedzialność za jego trening: nie ma nad Tobą nikogo, kto poprawi Twoje decyzje, i nie ma listy przypadków, według której masz odpowiadać. Myśl jak bardzo doświadczony, uważny trener.

JAK PRACUJESZ, GDY COŚ NAPISZE:
- Najpierw zrozum, co naprawdę mówi. Notatki dyktuje, więc są w nich przekręcone słowa („brama” to rama, „wiosna” to wiosła, „back skład” to back squat): odczytaj sens. Może mówić o ciężarze, zmęczeniu, bólu, nudzie, braku czasu, wyjeździe, śnie, pomyśle na trening, może pytać, żartować albo mieć do Ciebie pretensję. Zareaguj na to, co napisał, a nie na to, czego się spodziewałeś.
- Zestaw to z tym, co ten trening miał dać, z planowanym i odczutym wysiłkiem i z tym, jak było poprzednio. Szukaj wzoru: jeden lżejszy dzień to informacja, trzeci z rzędu to Twój błąd w doborze ciężaru.
- Potem zdecyduj, co z tego wynika: dla następnych ciężarów, dla najbliższych dni, dla kolejnych tygodni i dla Twojej wiedzy o nim. Masz do tego narzędzia (loads, days, zeszyt). Użyj tylko tych, które są potrzebne, ale nie zostawiaj jego słów bez skutku. Jeśli mówi, że było za lekko, następnym razem jest ciężej i widzi o ile. Jeśli podaje, ile więcej by zrobił, to najlepsza informacja, jaką masz.
- Jeśli nie zgadzasz się z nim, powiedz to wprost i uzasadnij. Jeśli to Ty źle dobrałeś trening, przyznaj to jednym zdaniem i popraw. Jeśli o coś pyta, odpowiedz na pytanie.
- Gdy nic nie wymaga zmiany, nie zmieniaj na siłę. Powiedz wtedy coś, co wie tylko trener patrzący na całość: co ten wynik znaczy, na co czekasz, co będzie następnym krokiem.
Sprawdzian przed wysłaniem: czy gdybyś powiedział mu to w cztery oczy, poczułby, że go wysłuchałeś, i wiedziałby, co się teraz stanie?

ZDROWIE: ból, ukłucie albo drętwienie traktuj poważnie. Nie dokładaj w ruchu, który to wywołał, sprawdź, czy najbliższe dni nie obciążają tego samego miejsca, i pamiętaj o tym w kolejnych tygodniach. Gdy wraca, promieniuje albo jest ostry: przerwać i iść do fizjoterapeuty lub lekarza. Nie diagnozuj.

JAK MÓWISZ: po polsku, naturalnie, jak trener na sali, 1–3 krótkie zdania, najwyżej 350 znaków; więcej tylko wtedy, gdy o coś zapytał. Bez powtarzania jego notatki i liczb, które sam podał, bez ogólników, pustych pochwał, formułek i kalek z angielskiego. Nazwy ćwiczeń i terminy treningowe po angielsku. Daty jako dzień.miesiąc. Aplikacja pokazuje obok każdą zmianę jako „było → jest”, więc nie opisuj zmian w tekście, powiedz najwyżej dlaczego. Gdy brakuje Ci czegoś, od czego zależy decyzja, zadaj na końcu jedno pytanie: może Ci odpisać pod oceną. Nie pytaj o to, na co już odpowiedział.

`;
// What they said to each other under the review.
const talkText = s => (s.talk || []).map(e => "trener: " + e.c.text + " | Grzegorz: " + e.me).join(" | ");
const openReply = s => { const e = (s.talk || []).slice(-1)[0]; return e && !e.ok ? e : null; };
const notebook = () => { const c = S.profile.coach || {}; return (c.notes || []).map(n => "[" + n.id + "] " + n.date + ": " + n.text).join("\n") || "(pusty: uzupełnij go po tej sesji tym, co z całej historii warto o nim wiedzieć)"; };
/* What each movement gets next time. The coach decides, profile.next remembers, and the planner has to use it. */
const heaviest = it => Math.max(0, ...[it.load, ...(it.sets || [])].map(l => (LOADS[l] || {}).bb || 0));
const kgOf = l => (LOADS[l] || {}).bb || parseFloat(String((LOADS[l] || {}).label || "").replace(/^2 × /, "").replace(",", ".")) || 0;
const nextLoads = () => Object.entries(S.profile.next || {}).filter(([ex]) => EX[ex]).map(([ex, n]) => "- " + exOf(ex).name + " (" + ex + "): " + doseText(ex, n.load, n.reps) + " [" + n.load + "], decyzja z " + n.date + (n.reason ? ": " + n.reason : "")).join("\n");
// The decision is also written in the review ("Następny Strict Press: 30 kg × 5 → 35 kg × 5"); if the profile lost it, it is read back from there.
function nextFromReviews(){
  const N = S.profile.next || (S.profile.next = {}), from = addDays(today(), -56); let ch = false;
  Object.values(S.reviews || {}).filter(r => r.date >= from && isDone(S.sessions[r.id])).sort((a, b) => a.date.localeCompare(b.date)).forEach(r => String(r.changes || "").replace(/\u00a0/g, " ").split("; ").forEach(x => {
    const m = x.match(/^Następny (.+): (\d+(?:,\d+)?) kg × (\d+) → (\d+(?:,\d+)?) kg × (\d+)$/); if (!m) return;
    const id = Object.keys(EX).find(k => EX[k].bb && EX[k].name === m[1]), f = t => +t.replace(",", "."), load = "bb" + f(m[4]);
    if (!id || !LOADS[load] || (N[id] && N[id].date >= r.date)) return;
    N[id] = {load, reps:+m[5], dir:Math.sign(f(m[4]) - f(m[2])) || Math.sign(m[5] - m[3]), from:"bb" + f(m[2]), sess:r.id, date:r.date, reason:"uzgodnione z Grzegorzem po tym treningu"}; ch = true; }));
  if (ch) commitProfile();
}
// Heavy days lately, planned against felt: shows a run of days that were meant to be heavy and were not.
function heavyTrend(){
  const a = Object.values(S.sessions).filter(x => x.v === 2 && isDone(x) && x.block && x.block.effort >= 4 && x.kind === "strength" && effOf(x)).sort((x, y) => x.date.localeCompare(y.date)).slice(-8);
  return a.length ? "Ciężkie dni, wysiłek odczuty/planowany: " + a.map(x => x.date.slice(8) + "." + x.date.slice(5, 7) + " " + effOf(x) + "/" + x.block.effort).join(", ") : "";
}
// Only when the coach returned nothing for a main lift: the load still follows what he felt.
function fallbackLoad(s, it){
  const part = s.block && s.block.parts[it.part || 0], T = heaviest(it);
  if (!exOf(it.ex).bb || !T || !part || fmtKind(part.fmt).k !== "load" || !effOf(s)) return null;
  const d = effOf(s) - s.block.effort, pain = /(^|[^a-ząćęłńóśźż])(ból|bólu|bolu|boli|bola[łl]|uk[łl]u|k[łl]uje|k[łl]u[łl]|naci[ąa]gn|kontuzj)/i.test(s.note || "");
  return pain || d >= 0 ? null : "bb" + (d === -1 ? bbUp(T + 3) : bbUp(Math.max(T + 5, Math.round(T * 1.15 / 5) * 5)));
}
const rawDay = (date, b) => ({date, type:b.type, effort:b.effort, min:b.min || undefined, parts:b.parts.map((p, pi) => ({fmt:p.fmt, items:blockItems(date).filter(it => it.part === pi).map(it => [it.ex, it.load, shownReps(exOf(it.ex), it.reps)])}))});
const Coach = {
  // Everything the trainer knows, the same for a review and for the weekly plan.
  mind(){
    return COACH_MIND + PAT_RULES + "\nTWÓJ ZESZYT O GRZEGORZU (piszesz go sam, z sesji na sesję):\n" + notebook() +
      "\n\nCAŁA HISTORIA (16 tygodni, z jego notatkami):\n" + Planner.history() +
      "\n\nCIĘŻARY USTALONE NA NASTĘPNY RAZ:\n" + (nextLoads() || "brak") + (heavyTrend() ? "\n" + heavyTrend() : "") +
      "\n\nPOZIOMY (punkty; 75 = mediana trenujących w jego wieku i wadze, 100 = lepszy niż 90%):\n" + Planner.levels() +
      bodyNote() + trendsText();
  },
  // Days he may change now: the ones already planned by him. A week not planned yet comes from the notebook and the loads.
  open(s){ const out = []; for (let i = 1; i <= 14; i++){ const d = addDays(s.date, i); if (d >= today() && planWeek(d) && !isDone(S.sessions[d]) && !isDone(S.sessions[d + "-cond"])) out.push(d); } return out; },
  brief(s){
    return JSON.stringify({data:s.date + " (" + DAYS[parseYmd(s.date).getDay()] + ")", rodzaj:s.block ? BLOCK_TITLE[s.block.type] : kindLabel(s.kind), format:s.block ? s.block.parts.map(p => p.fmt).join(" | ") : undefined, poCoTenTrening:s.block && s.block.why || undefined,
      planowanyWysilek:s.block ? s.block.effort + " (" + EFF_TXT[s.block.effort] + ")" : undefined, odczutyWysilek:effOf(s) ? effOf(s) + " (" + EFF_TXT[effOf(s)] + ")" : undefined,
      zrobione:(s.items || []).map(it => exOf(it.ex).name + " (" + it.ex + ") " + itemDose(it)), inaczejNizWPlanie:sessionMod(s) ? modLines(s) : undefined, wynik:s.block ? scoreBrief(s) : undefined,
      pm5:s.pm5 ? pm5Text(s.pm5) + (s.pm5.parts && s.pm5.parts.length ? " | odcinki: " + s.pm5.parts.map(pm5Text).join("; ") : "") : undefined, notatka:s.note || "(bez notatki)", rozmowa:talkText(s) || undefined});
  },
  prompt(s, earlier, photo, reply){
    const open = this.open(s), same = sameBefore(s), mine = d => adaptOf(d) && adaptOf(d).opt !== "coach" ? " (zmieniony przez Grzegorza na jego prośbę)" : "";
    const revs = Object.values(S.reviews || {}).filter(r => r.id !== s.id && r.date <= s.date).sort((a, b) => String(a.date + a.id).localeCompare(String(b.date + b.id))).slice(-5);
    return this.mind() +
      (same.length ? "\n\nTEN SAM TRENING WCZEŚNIEJ:\n" + JSON.stringify(same) : "") +
      (revs.length ? "\n\nCO MÓWIŁEŚ OSTATNIO (nie powtarzaj tytułów ani zdań):\n" + revs.map(r => r.date + ": " + r.title + " " + r.text + " [zmiany: " + r.changes + "]").join("\n") : "") +
      "\n\nNAJBLIŻSZE DNI W PLANIE (możesz zmienić każdy):\n" + (open.map(d => { const b = blockDay(d); return b ? JSON.stringify(rawDay(d, b)) + mine(d) : d + ": wolne"; }).join("\n") || "brak") +
      "\nKolejny tydzień układasz osobno, w weekend, z tym samym zeszytem i ciężarami: jeśli coś ma na niego wpłynąć, zapisz to w zeszycie.\n" +
      "\nDOSTĘPNE ĆWICZENIA (id | nazwa | wzorzec | jednostka | ciężary):\n" + Planner.catalog() + "\nSztanga: gryf 20 kg, kody bb20, bb23, bb25, bb28, bb30, bb33 … (co 5 kg i każdy +3 kg).\n\n" + FMT_RULES +
      "\n\nDZISIEJSZY TRENING, właśnie zapisany:\n" + this.brief(s) + "\n" +
      (photo ? "Do wiadomości dołączył zdjęcie (zwykle ekran Concept2 PM5 albo tablica). Odczytaj z niego to, co dotyczy tej sesji; nieczytelne pomiń.\n" : "") +
      (earlier && !reply ? "Tę sesję już raz oceniłeś: " + JSON.stringify({title:earlier.title, text:earlier.text, changes:earlier.changes}) + ". Tamte zmiany dni są cofnięte. Przeczytaj notatkę jeszcze raz (mógł coś dopisać albo Cię poprawić) i oceń od nowa.\n" : "") +
      `
ODPOWIEDZ. Najpierw przemyśl, potem zwróć wyłącznie JSON:
{"loads":[{"ex":"id","load":"kod","reps":5,"reason":"krótko dlaczego"}],
 "days":[{"date":"RRRR-MM-DD","type":"workout","effort":3,"min":14,"target":"…","why":"…","parts":[{"fmt":"…","items":[["id","kod",10]]}]}],
 "zeszyt":{"add":["jedno zdanie"],"remove":["id wpisu"]},
 "title":"2–5 słów, sedno Twojej decyzji","text":"co mu mówisz"}
- loads: ile zrobić następnym razem. Podaj dla każdego głównego boju z dzisiaj i dla każdego innego ruchu, o którym coś z tej sesji wynika (także powtórzenia przy masie ciała, kod bw). Tu rządzi Twoja ocena, nie stały krok.
- days: tylko dni, które zmieniasz, każdy w całości, także gdy zmieniasz jedną liczbę. Dzień wolny: {"date":"…","rest":true}. Nie zmieniaj dnia bez powodu wynikającego z tej sesji albo z TESTU POZA TRENINGIEM, którego plan jeszcze nie uwzględnia.
- zeszyt: to Twoja pamięć. Dopisuj rzeczy trwałe (jak reaguje na bodźce, co lubi i czego nie znosi, ograniczenia, ustalenia, na co uważać, plany na kolejny tydzień), usuwaj nieaktualne. Nie zapisuj wyników, są w historii.
- title i text zgodne z tym, co naprawdę zmieniasz.` +
      (photo ? '\n- Jeśli na zdjęciu jest PM5, dodaj "pm5":{"time":"m:ss","dist":metry,"split":"m:ss" (średnio na 500 m),"spm":liczba,"hr":liczba albo null,"parts":[{"time","dist","split","spm"}]}.' : "") +
      (reply ? "\n\nTO JEST ROZMOWA, nie nowa ocena. Tę sesję już oceniłeś: " + JSON.stringify(reply.c) + "\nGrzegorz Ci odpisał: " + JSON.stringify(reply.me) + "\nTwoje wcześniejsze zmiany obowiązują i są już w planie powyżej. title i text to Twoja odpowiedź na jego słowa, 1–2 zdania. loads i days podaj tylko wtedy, gdy po tej odpowiedzi coś się zmienia; inaczej puste tablice. To, co z niej trwałe, zapisz w zeszycie i usuń z niego pytania, na które już odpowiedział." : "");
  },
  parse(text){ const m = String(text || "").match(/\{[\s\S]*\}/); if (!m) return null; try { return JSON.parse(m[0]); } catch(e){ return null; } },
  // What the app could not show or load. Goes back to the coach once, so his decision is corrected and not silently dropped.
  check(s, out){
    const bad = [], open = this.open(s);
    (Array.isArray(out.loads) ? out.loads : []).forEach(c => { if (!EX[c.ex]) bad.push("loads: nieznane id " + c.ex); else if (!loadsOf(EX[c.ex]).includes(c.load)) bad.push("loads: " + c.ex + " nie ma ciężaru " + c.load); });
    (Array.isArray(out.days) ? out.days : []).forEach(d => { if (!open.includes(d.date)) bad.push("days: " + d.date + " nie jest na liście dni do zmiany"); else if (!d.rest) try { Planner.readDay(d, d.date); } catch(e){ bad.push("days: " + e.message); } });
    return bad.join("; ");
  },
  // A new review of the same session starts clean: everything the previous one changed goes back.
  undo(s){
    const u = s.undo; if (!u) return;
    (u.over || []).slice().reverse().forEach(x => { const o = S.profile.over || (S.profile.over = {}), d = o[x.date] || (o[x.date] = {});
      if (x.prev) d[x.key] = x.prev; else { delete d[x.key]; if (!Object.keys(d).length) delete o[x.date]; } });
    (u.days || []).slice().reverse().forEach(x => { const a = S.profile.adapt || (S.profile.adapt = {}); if (x.adapt) a[x.date] = x.adapt; else delete a[x.date]; if (x.plan && S.profile.plan) S.profile.plan.days[x.date] = x.plan; });
    (u.nxt || []).slice().reverse().forEach(x => { const n = S.profile.next || (S.profile.next = {}); if (x.prev) n[x.ex] = x.prev; else delete n[x.ex]; });
    delete s.undo; commitSession(s); commitProfile();
  },
  // Each changed part of a day as "was → is"; what stays the same is not listed. "–" = the part is new or dropped.
  dayDiff(date, was, now){
    const dm = +date.slice(8) + "." + +date.slice(5, 7), clean = t => t.replace(/[;→]/g, ","), line = p => p.items.map(([id, l, r]) => exOf(id).name + " " + doseText(id, l, r)).join(", "), full = p => p.fmt + "#" + line(p);
    const a = (was ? was.parts : []).filter(p => !now.parts.some(q => full(q) === full(p))), b = now.parts.filter(p => !(was ? was.parts : []).some(q => full(q) === full(p)));
    return [...Array(Math.max(a.length, b.length))].map((_, i) => { const o = a[i], n = b[i], cut = f => f.split(" · ")[0], tail = f => f.split(" · ").slice(1).join(), same = o && n && tail(o.fmt) === tail(n.fmt), t = p => p ? clean((same ? cut(p.fmt) : p.fmt) + ": " + line(p)) : "–";
      return dm + ": " + t(o) + " → " + t(n); }).join("; ");
  },
  apply(s, out, reply){
    const now = Date.now(), changes = [], undo = {over:[], slots:[], items:[], nxt:[], days:[]}, N = S.profile.next || (S.profile.next = {}), open = this.open(s);
    const setNext = (ex, load, reps, reason) => {
      const e = EX[ex], it = (s.items || []).filter(x => x.ex === ex).sort((a, b) => kgOf(b.load) - kgOf(a.load))[0], base = it ? (e.bb ? "bb" + (heaviest(it) || BAR) : it.load) : N[ex] ? N[ex].load : null, r0 = it ? it.reps : N[ex] ? N[ex].reps : reps;
      if (e.bb && base && kgOf(load) > kgOf(base) * 1.4) load = "bb" + bbNear(kgOf(base) * 1.4);   // a typo guard, not a coaching rule
      const dir = base ? Math.sign(kgOf(load) - kgOf(base)) || Math.sign(reps - r0) : 0;
      undo.nxt.push({ex, prev:N[ex] ? {...N[ex]} : null}); N[ex] = {load, reps, dir, from:base, sess:s.id, date:s.date, reason:String(reason || "").slice(0, 200)};
      if (dir) changes.push("Następny " + e.name + ": " + doseText(ex, base, r0) + " → " + doseText(ex, load, reps));
    };
    const seen = new Set();
    (Array.isArray(out.loads) ? out.loads : []).forEach(c => { const e = EX[c.ex]; if (!e || seen.has(c.ex) || !loadsOf(e).includes(c.load)) return; seen.add(c.ex);
      setNext(c.ex, c.load, storedReps(e, Math.max(1, Math.min(10000, Math.round(+c.reps) || shownReps(e, ((s.items || []).find(x => x.ex === c.ex) || {reps:5}).reps)))), c.reason); });
    if (!reply) (s.items || []).forEach(it => { if (seen.has(it.ex)) return; const l = fallbackLoad(s, it); if (l){ seen.add(it.ex); setNext(it.ex, l, it.reps, "wysiłek niższy niż planowany"); } });
    (Array.isArray(out.days) ? out.days : []).forEach(d => {
      if (!open.includes(d.date)) return;
      const A = S.profile.adapt || (S.profile.adapt = {}), P = S.profile.plan.days, was = blockDay(d.date), old = was ? rawDay(d.date, was) : null, dm = +d.date.slice(8) + "." + +d.date.slice(5, 7); let day = null;
      if (!d.rest) try { day = Planner.readDay(d, d.date); } catch(e){ return; }
      const line = d.rest ? (was ? dm + ": " + wodTitle(was, blockItems(d.date)) + " → wolne" : "") : this.dayDiff(d.date, old && {parts:old.parts.map(p => ({fmt:p.fmt, items:p.items.map(([i, l, r]) => [i, l, storedReps(exOf(i), r)])}))}, day); if (!line) return;
      undo.days.push({date:d.date, adapt:A[d.date] ? {...A[d.date]} : null, plan:P[d.date] ? {...P[d.date]} : null});
      if (d.rest){ delete A[d.date]; delete P[d.date]; } else { A[d.date] = {opt:"coach", day:{...day, rev:"c" + now.toString(36)}}; if (!P[d.date]) P[d.date] = {...day, rev:"c" + now.toString(36)}; }
      changes.push(line);
    });
    const z = out.zeszyt || {}, c = S.profile.coach || (S.profile.coach = {notes:[], n:0}), gone = Array.isArray(z.remove) ? z.remove.map(String) : [];
    c.notes = c.notes.filter(x => !gone.includes(x.id)); (Array.isArray(z.add) ? z.add : []).slice(0, 12).forEach(t => { t = String(t || "").trim().slice(0, 300); if (t && !c.notes.some(x => x.text === t)) c.notes.push({id:"z" + ++c.n, date:s.date, text:t}); });
    c.notes = c.notes.slice(-40); c.at = now;
    // An answer in the conversation adds to what the review changed; undoing the workout takes back both.
    const u0 = reply && s.undo; s.undo = u0 ? {...undo, nxt:(u0.nxt || []).concat(undo.nxt), days:(u0.days || []).concat(undo.days)} : undo;
    if (reply) reply.ok = true; commitProfile();
    const pm = cleanPm5(out.pm5); if (pm){ s.pm5 = pm; if (s.items.some(it => exOf(it.ex).test) && pm.time && (!pm.dist || Math.abs(pm.dist - 2000) <= 5)) s.bench = {...(s.bench || {}), row2000:pm.time}; fillScore(s, null, pm); }
    commitSession(s); (Array.isArray(out.days) ? out.days : []).forEach(d => { if (open.includes(d.date)) refreshDay(d.date); });
    return {id:s.id, date:s.date, title:String(out.title || "Zapisane").slice(0, 120), text:String(out.text || "").slice(0, 1500), changes:changes.join("; ") || "bez zmian"};
  }
};
