"use strict";
// Skin: 1 light (default), 2 black and white. Kept on this phone only.
// Look: the sport skin only. Light or dark follows the phone unless set in Settings (kept on this phone only).
const KEY_THEME = "trening:theme";
const skinOf = () => "2";
const DARK_MQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function themeOf(){ try { const v = localStorage.getItem(KEY_THEME); return v === "light" || v === "dark" ? v : "auto"; } catch(e){ return "auto"; } }
function applyTheme(){ const t = themeOf(), dark = t === "dark" || (t === "auto" && !!(DARK_MQ && DARK_MQ.matches));
  const h = document.documentElement; h.classList.add("skin2"); h.classList.toggle("dark", dark);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dark ? "#000000" : "#FFFFFF"; }
applyTheme();
if (DARK_MQ) (DARK_MQ.addEventListener ? DARK_MQ.addEventListener("change", applyTheme) : DARK_MQ.addListener(applyTheme));
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// A request with a hard deadline. On iPhone a request can neither answer nor react to abort(), so the clock ends the wait, not the network.
function netJson(url, opts, ms, ctrl = new AbortController()){
  let t; const dead = () => new DOMException("deadline", "AbortError");
  return Promise.race([
    (async () => { const r = await fetch(url, {...opts, signal:ctrl.signal}); if (r.ok === false) throw new Error("HTTP " + r.status); return r.json(); })(),
    new Promise((_, no) => { ctrl.signal.addEventListener("abort", () => no(dead())); t = setTimeout(() => { no(dead()); ctrl.abort(); }, ms); })
  ]).finally(() => clearTimeout(t));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DAYS = ["niedziela","poniedziałek","wtorek","środa","czwartek","piątek","sobota"];
const DAYS_SHORT = ["ndz","pon","wt","śr","czw","pt","sob"];
const MONTHS = ["stycznia","lutego","marca","kwietnia","maja","czerwca","lipca","sierpnia","września","października","listopada","grudnia"];
const ymd = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parseYmd = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const dayLabel = d => cap(DAYS[d.getDay()]) + ", " + d.getDate() + " " + MONTHS[d.getMonth()];
const shortDate = s => { const d = parseYmd(s); return DAYS_SHORT[d.getDay()]+" "+d.getDate()+"."+(d.getMonth()+1); };
const plural = (n, one, few, many) => n === 1 ? one : (n%10 >= 2 && n%10 <= 4 && (n%100 < 10 || n%100 >= 20)) ? few : many;
const roundsText = n => n + " " + (n === 1 ? "round" : "rounds");
const CHEV = `<svg class="chev" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"/></svg>`;
const XICON = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13"/></svg>`;
const TODAY_ICON = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="13" height="12" rx="1"/><path d="M2.5 7h13M6 2v3M12 2v3"/><circle cx="9" cy="11.25" r="1.6" fill="currentColor" stroke="none"/></svg>`;
const BACK = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3L5 8l5 5"/></svg>`;
const GEAR = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`;
const DOTS = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><circle cx="3.5" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="14.5" cy="9" r="1.6"/></svg>`;
const MIC = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="1.5" width="6" height="10" rx="3"/><path d="M3 8.5a6 6 0 0 0 12 0M9 14.5v2.5"/></svg>`;

/* ---------- equipment & loads ---------- */
const EQUIP = [
  {id:"kb4", label:"Kettlebell 4 kg"}, {id:"kb8", label:"Kettlebell 8 kg"}, {id:"kb16", label:"Kettlebell 16 kg"}, {id:"kb20", label:"Kettlebell 20 kg"},
  {id:"db15", label:"Hantle 2 × 15 kg"}, {id:"db225", label:"Hantle 2 × 22,5 kg"}, {id:"mb9", label:"Piłka lekarska 9 kg"},
  {id:"rings", label:"Kółka gimnastyczne"}, {id:"pullbar", label:"Drążek"}, {id:"bands", label:"Gumy oporowe"},
  {id:"box", label:"Skrzynia 50 / 60 / 75 cm"}, {id:"rower", label:"Wioślarz"}, {id:"rope", label:"Skakanka"}, {id:"broom", label:"PVC pipe"}, {id:"abmat", label:"AbMat"},
  {id:"barbell", label:"Sztanga i stojaki", note:"Gryf 20 kg, bumpery 2 × 20 / 15 / 10 / 5 / 2,5 / 1,5 kg."}
];
const DEFAULT_EQUIP = Object.fromEntries(EQUIP.map(e => [e.id, true]));
// Barbell: 20 kg bar + one pair of each plate. Only loads the plates can make: 20, 23, 25, 28, 30, 33 … 128 kg
// (5 kg steps, each also +3 kg with the 1,5 kg pair). Load codes: bb20, bb23 … bb128.
const BAR = 20, PLATES = [20, 15, 10, 5, 2.5, 1.5];
const BB_KG = [...PLATES.reduce((acc, p) => new Set([...acc, ...[...acc].map(x => x + p)]), new Set([0]))].map(x => Math.round((BAR + 2 * x) * 10) / 10).sort((a, b) => a - b).filter((x, i, a) => a.indexOf(x) === i);
const BB_LOADS = BB_KG.map(kg => "bb" + kg);
// The nearest load the plates make (ties go lighter); up = the lightest one at least this heavy.
const bbNear = kg => BB_KG.reduce((a, b) => Math.abs(b - kg) < Math.abs(a - kg) - 1e-9 ? b : a);
const bbUp = kg => BB_KG.find(x => x >= kg - 1e-9) || BB_KG[BB_KG.length - 1];
const plKg = n => String(n).replace(".", ",");
const LOADS = {
  bw:{label:"Bodyweight"},
  kb4:{label:"4 kg", color:"#A3ABB4", eq:"kb4"}, kb8:{label:"8 kg", color:"#E98FB8", eq:"kb8"},
  kb16:{label:"16 kg", color:"#E8B923", eq:"kb16"}, kb20:{label:"20 kg", color:"#7B4DB0", eq:"kb20"},
  db15:{label:"15 kg DB", color:"#2A2D32", eq:"db15"}, db15x2:{label:"2 × 15 kg", color:"#2A2D32", eq:"db15"},
  db225:{label:"22,5 kg DB", color:"#2A2D32", eq:"db225"}, db225x2:{label:"2 × 22,5 kg", color:"#2A2D32", eq:"db225"},
  mb9:{label:"9 kg ball", color:"#7B5639", eq:"mb9"},
  band:{label:"Band", eq:"bands"}, barbell:{label:"Barbell", eq:"barbell"}
};
// Old results may hold loads from the earlier plate list (every 2,5 kg): they keep a label for history, but are not offered.
for (let kg = BAR; kg <= 127.5; kg += 2.5) if (!LOADS["bb" + kg]) LOADS["bb" + kg] = {label:plKg(kg) + " kg", eq:"barbell", bb:kg};
BB_LOADS.forEach(l => { LOADS[l] = {label:plKg(+l.slice(2)) + " kg", eq:"barbell", bb:+l.slice(2)}; });

/* ---------- exercises ---------- */
const PATTERNS = {shoulder:"Shoulder Prep", vpush:"Vertical Push", hpull:"Pull", hinge:"Hinge", squat:"Squat", carry:"Core & Carry", "cond-int":"Intervals", "cond-steady":"Steady", "cond-test":"Test", core:"Core", "cond-fin":"Finisher", hpush:"Horizontal Push", lunge:"Single Leg",
  "mob-squat":"Deep Squat", "mob-hip":"Hips", "mob-ankle":"Ankles & Calves", "mob-back":"Posterior Chain", "mob-tspine":"T-Spine & Shoulders"};
const EX = {};
const X = (id, o) => { EX[id] = Object.assign({id, loads:["bw"], side:false, timed:false, req:[]}, o); };
// circuit (plan)
X("kb-halo", {name:"KB Halo", pattern:"shoulder", loads:["kb4","kb8","kb16"], side:true, def:["kb8",5], cue:"Kettel blisko głowy, żebra w dół, brzuch napięty."});
X("kb-clean-press", {name:"KB Clean & Press", pattern:"vpush", loads:["kb8","kb16","kb20"], side:true, def:["kb16",5], cue:"Opuszczaj przez 3 sekundy. Push press dozwolony."});
X("kb-strict-press", {name:"KB Clean & Strict Press", pattern:"vpush", loads:["kb8","kb16","kb20"], side:true, def:["kb16",3], cue:"Bez pomocy nóg. Opuszczanie 3 sekundy."});
X("ring-row", {name:"Ring Row", pattern:"hpull", req:["rings"], def:["bw",8], cue:"Ringi na wysokości bioder. Ciało w jednej linii, łopatki ściągnięte."});
X("ring-row-box", {name:"Ring Row", tag:"Feet on box", pattern:"hpull", req:["rings","box","off"] /* wycofane 20.11: nie do wykonania u Grzegorza; zostaje dla historii */, def:["bw",8], cue:"Stopy na skrzyni, ciało poziomo."});
X("pullup-negative", {name:"Pull-up Negative", pattern:"hpull", req:["pullbar"], def:["bw",3], cue:"Wskakujesz nad drążek, schodzisz przez 5 sekund."});
X("band-pullup", {name:"Band-assisted Pull-up", pattern:"hpull", req:["pullbar","bands"], def:["bw",5], cue:"Guma pod kolanem albo stopą, pełny zakres."});
X("pullup", {name:"Pull-up", pattern:"hpull", req:["pullbar"], def:["bw",3], cue:"Pełny zwis na dole, broda nad drążkiem."});
X("archer-ring-row", {name:"Archer Ring Row", pattern:"hpull", req:["rings","off"] /* wycofane 20.11 */, side:true, def:["bw",5], cue:"Jedna ręka ciągnie, druga prowadzi bokiem."});
X("sa-ring-row", {name:"Single-arm Ring Row", pattern:"hpull", req:["rings","off"] /* wycofane 20.11 */, side:true, def:["bw",5], cue:"Bez rotacji tułowia."});
X("kb-swing-am", {name:"KB Swing", pattern:"hinge", loads:["kb16","kb20"], def:["kb16",10], cue:"Do końca nad głowę, ręce proste, żebra w dół. Ruch z bioder."});
X("kb-swing", {name:"Russian KB Swing", pattern:"hinge", loads:["kb16","kb20"], def:["kb20",15], cue:"Ruch idzie z bioder. Ramiona tylko prowadzą kettla."});
X("kb-swing-1a", {name:"One-arm KB Swing", pattern:"hinge", loads:["kb16","kb20"], side:true, def:["kb20",8], cue:"Barki równo, bez skrętu tułowia."});
X("incline-pushup-75", {name:"Incline Push-up", tag:"Box 75 cm", pattern:"hpush", req:["box"], def:["bw",10], cue:"Dłonie na krawędzi skrzyni, ciało prosto."});
X("knee-pushup", {name:"Knee Push-up", pattern:"hpush", def:["bw",8], cue:"Ciało prosto od kolan do głowy."});
X("pushup-negative", {name:"Push-up Negative", pattern:"hpush", def:["bw",5], cue:"3 sekundy w dół, wracasz z kolan."});
X("incline-pushup-50", {name:"Incline Push-up", tag:"Box 50 cm", pattern:"hpush", req:["box"], def:["bw",8], cue:"Dłonie na krawędzi skrzyni, ciało prosto."});
X("pushup", {name:"Push-up", pattern:"hpush", def:["bw",5], cue:"Łokcie około 45° od tułowia."});
X("ring-dip", {name:"Ring Dip", pattern:"hpush", req:["rings"], def:["bw",3], cue:"Kółka przy biodrach, barki w dół."});
X("bss", {name:"Bulgarian Split Squat", pattern:"lunge", loads:["bw","kb8","kb16","kb20","db15x2","db225x2"], side:true, def:["kb16",6], cue:"Tylna stopa na skrzyni 50 cm, tułów lekko w przód."});
X("bb-dl", {name:"Deadlift", pattern:"hinge", loads:BB_LOADS, bb:true, def:["bb60",5], cue:"Sztanga nad środkiem stopy, plecy płasko, gryf przy nogach. Odkładasz kontrolowanie, bez upuszczania."});
X("bb-front-squat", {name:"Front Squat", pattern:"squat", loads:BB_LOADS, bb:true, def:["bb30",5], cue:"Ze stojaków. Łokcie wysoko, tułów pionowo, pełny przysiad. Chwyt na palcach albo skrzyżowany."});
X("bb-push-press", {name:"Push Press", pattern:"vpush", loads:BB_LOADS, bb:true, def:["bb30",5], cue:"Ze stojaków. Krótki dip w kolanach, wypchnięcie nogami, łokcie zablokowane nad głową."});
X("suitcase-carry", {name:"Suitcase Carry", pattern:"carry", loads:["kb8","kb16","kb20"], side:true, dist:true, def:["kb16",20], cue:"Kettlebell w jednej ręce. Tułów prosto, bez przechylania, bark w dół."});
X("farmer-carry", {name:"Farmer's Carry", pattern:"carry", loads:["db15x2","db225x2"], dist:true, def:["db15x2",30], cue:"Ciężar w obu rękach, barki w dół, krótkie kroki."});
X("row-int", {name:"Row Intervals", pattern:"cond-int", req:["rower"], interval:"1 min mocno / 1 min spokojnie", def:["bw",8], cue:"Mocno: szybki oddech, nie da się mówić. Spokojnie: luźne wiosłowanie."});
X("run-int", {name:"Run Intervals", pattern:"cond-int", interval:"1 min mocno / 1 min spokojnie", def:["bw",8], cue:"Mocno: szybki bieg, nie da się mówić. Spokojnie: trucht albo marsz."});
X("rope-int", {name:"Jump Rope Intervals", pattern:"cond-int", req:["rope"], interval:"30 s skakania / 30 s przerwy", def:["bw",10], cue:"Nisko nad ziemią, na przodostopiu, nadgarstki kręcą skakanką."});
// No equipment (Linchpin's "at-home no-equipment" version): only the floor, only basic moves.
X("lunge", {name:"Lunge", pattern:"lunge", side:true, def:["bw",10], cue:"Krok w tył, kolano tuż nad podłogą, tułów prosto."});
X("glute-bridge", {name:"Glute Bridge", pattern:"hinge", def:["bw",15], cue:"Pięty blisko pośladków, biodra w górę, sekunda na górze."});
X("situp", {name:"Sit-up", pattern:"core", def:["bw",15], cue:"Stopy na podłodze, pełny zakres."});
X("plank", {name:"Plank", pattern:"core", timed:true, def:["bw",30], cue:"Łokcie pod barkami, ciało w jednej linii."});
X("hang-power-clean", {name:"Hang Power Clean", pattern:"hinge", loads:BB_LOADS, bb:true, def:["bb30",3], cue:"Start nad kolanami, mocne wyprostowanie bioder, szybkie łokcie, łapiesz wysoko w półprzysiadzie."});
X("power-clean", {name:"Power Clean", pattern:"hinge", loads:BB_LOADS, bb:true, def:["bb40",3], cue:"Z ziemi jak martwy ciąg do kolan, potem wybicie biodrami i szybkie łokcie. Plecy płasko przez cały ruch."});
X("v-up", {name:"V-up", pattern:"core", def:["bw",12], cue:"Ręce i nogi proste, spotykają się nad biodrami."});
X("single-under", {name:"Single Under", pattern:"rope", req:["rope"], def:["bw",50], cue:"Jeden obrót na jeden podskok, nisko nad ziemią."});
X("dead-hang", {name:"Dead Hang", pattern:"vpull", req:["pullbar"], timed:true, def:["bw",30], cue:"Pełny zwis, ręce proste, barki aktywne. Koniec, gdy puszcza chwyt."});
X("knee-wall", {name:"Knee-to-wall", pattern:"mob-ankle", cm:true, def:["bw",8], cue:"Największa odległość palców od ściany, przy której kolano jej dotyka, a pięta leży na podłodze. Mierz obie nogi, wpisz gorszą."});
X("double-under", {name:"Double Under", pattern:"rope", req:["rope"], def:["bw",30], cue:"Dwa obroty na jeden podskok. Wyżej z nadgarstków, nie z kolan; przy rozpadzie 2 single za 1 double."});
X("box-jump", {name:"Box Jump", pattern:"plyo", req:["box"], def:["bw",10], cue:"Skrzynia 50 cm. Lądujesz miękko całą stopą, schodzisz krokiem."});
X("burpee", {name:"Burpee", pattern:"burpee", def:["bw",10], cue:"Klatka do podłogi, na górze wyskok z klaśnięciem nad głową."});
X("abmat-situp", {name:"AbMat Sit-up", pattern:"core", req:["abmat"], def:["bw",15], cue:"Stopy razem, kolana na boki, pełny zakres."});
X("row-cal", {name:"Row", pattern:"cond-fin", req:["rower"], cal:true, def:["bw",10], cue:"Kalorie na wyświetlaczu PM5; reszta minuty to odpoczynek."});
X("air-squat", {name:"Air Squat", pattern:"squat", def:["bw",15], cue:"Pełny zakres, pięty przy podłodze."});
X("row-2k", {name:"Row 2000 m", pattern:"cond-test", req:["rower"], test:true, def:["bw",2000], cue:"Na maksa, po 5 minutach spokojnego wiosłowania."});
X("row-steady", {name:"Steady Row", pattern:"cond-steady", req:["rower"], minutes:true, def:["bw",30], cue:"Tempo, przy którym mówisz pełnymi zdaniami."});
X("run-steady", {name:"Steady Run", pattern:"cond-steady", minutes:true, def:["bw",30], cue:"Tempo, przy którym mówisz pełnymi zdaniami."});
// Distances and Death by for the block (reps = metres; Death by has none).
// Distance equivalents between modalities (CrossFit / Linchpin): 400 m Run = 500 m Row.
const M_FACTOR = {"run-m":1, "row-m":1.25};
const convertM = (fromId, toId, m) => M_FACTOR[fromId] && M_FACTOR[toId] ? Math.round(m / M_FACTOR[fromId] * M_FACTOR[toId] / 50) * 50 : null;
X("row-m", {name:"Row", pattern:"cond-m", req:["rower"], m:true, def:["bw",500], cue:"Dystans na PM5."});
X("run-m", {name:"Run", pattern:"cond-m", m:true, def:["bw",400], cue:"Płasko, równym krokiem."});
X("row-death", {name:"Row", pattern:"cond-m", req:["rower"], deathby:true, def:["bw",1], cue:"Minuta 1: 1 cal, minuta 2: 2 cal i tak dalej. Koniec, gdy nie zdążysz w minucie."});
// alternatives
const A = (id, o) => X(id, Object.assign({alt:true}, o));
A("band-pull-apart", {name:"Band Pull-Apart", pattern:"shoulder", loads:["band"], def:["band",15], rel:"podobnie", why:"Otwiera barki i budzi łopatki bez ciężaru."});
A("band-dislocate", {name:"Band Shoulder Dislocate", pattern:"shoulder", loads:["band"], def:["band",10], rel:"podobnie", why:"Pełny zakres w barkach."});
A("scap-pullup", {name:"Scapular Pull-up", pattern:"shoulder", req:["pullbar"], def:["bw",8], rel:"podobnie", why:"Zwis i praca samymi łopatkami."});
A("kb-arm-bar", {name:"KB Arm Bar", pattern:"shoulder", loads:["kb8","kb16"], side:true, def:["kb8",3], rel:"trudniej", why:"Stabilizacja barku z rotacją tułowia."});
A("tgu", {name:"Turkish Get-up", pattern:"shoulder", loads:["kb8","kb16"], side:true, def:["kb8",1], rel:"trudniej", why:"Cały łańcuch i stabilność barku, wolno."});
A("db-push-press", {name:"DB Push Press", pattern:"vpush", loads:["db15x2","db225x2"], def:["db15x2",6], rel:"podobnie", why:"Ten sam wzorzec, obie ręce naraz."});
A("db-strict-press", {name:"DB Strict Press", pattern:"vpush", loads:["db15x2","db225x2"], def:["db15x2",5], rel:"trudniej", why:"Bez pomocy nóg."});
A("suitcase-march", {name:"Suitcase March", pattern:"carry", loads:["kb8","kb16","kb20"], side:true, timed:true, def:["kb16",30], rel:"podobnie", why:"Marsz w miejscu, gdy nie ma gdzie chodzić."});
A("hk-kb-press", {name:"Half-kneeling KB Press", pattern:"vpush", loads:["kb8","kb16","kb20"], side:true, def:["kb16",5], rel:"trudniej", why:"Klęk nie pozwala odchylać lędźwi."});
A("bottoms-up", {name:"Bottoms-up KB Press", pattern:"vpush", loads:["kb8"], side:true, def:["kb8",5], rel:"łatwiej", why:"Lekki ciężar, dużo kontroli barku i chwytu."});
A("pike-pushup", {name:"Pike Push-up", tag:"Feet on box", pattern:"vpush", req:["box"], def:["bw",6], rel:"podobnie", why:"Wyciskanie nad głowę masą ciała."});
A("mb-thruster", {name:"Med Ball Thruster", pattern:"vpush", loads:["mb9"], def:["mb9",10], rel:"łatwiej", why:"Przysiad i wypchnięcie; więcej kondycji niż siły."});
A("bb-strict-press", {name:"Strict Press", pattern:"vpush", loads:BB_LOADS, bb:true, def:["bb25",5], rel:"trudniej", why:"Sztanga bez pomocy nóg."});
A("db-row", {name:"DB Bent-over Row", pattern:"hpull", loads:["db15x2","db225x2"], def:["db15x2",10], rel:"podobnie", why:"Wiosłowanie oburącz w opadzie, plecy płasko."});
A("sa-db-row", {name:"Single-arm DB Row", pattern:"hpull", loads:["db15","db225"], side:true, def:["db225",8], rel:"trudniej", why:"Ręka na skrzyni, duży ciężar."});
A("sa-kb-row", {name:"Single-arm KB Row", pattern:"hpull", loads:["kb16","kb20"], side:true, def:["kb20",10], rel:"podobnie", why:"Gdy kółka nie są zawieszone."});
A("band-row", {name:"Band Row", pattern:"hpull", loads:["band"], def:["band",15], rel:"łatwiej", why:"Lekkie przyciąganie na gorszy dzień."});
A("neg-chinup", {name:"Chin-up Negative", pattern:"hpull", req:["pullbar"], def:["bw",3], rel:"trudniej", why:"Wskakujesz na górę, schodzisz przez 5 sekund."});
A("bb-row", {name:"Barbell Bent-over Row", pattern:"hpull", loads:BB_LOADS, bb:true, def:["bb30",8], rel:"podobnie", why:"Wiosłowanie sztangą w opadzie, plecy płasko."});
A("kb-dl", {name:"KB Deadlift", pattern:"hinge", loads:["kb16","kb20"], def:["kb20",10], rel:"łatwiej", why:"Ten sam zawias bez dynamiki."});
A("db-rdl", {name:"DB Romanian Deadlift", pattern:"hinge", loads:["db15x2","db225x2"], def:["db225x2",8], rel:"podobnie", why:"Wolna praca tyłu ud."});
A("sl-rdl", {name:"Single-leg KB RDL", pattern:"hinge", loads:["kb8","kb16"], side:true, def:["kb16",6], rel:"trudniej", why:"Zawias i równowaga naraz."});
A("row-sprint", {name:"Row Sprint", pattern:"hinge", req:["rower"], timed:true, def:["bw",20], rel:"podobnie", why:"Gdy chodzi o tętno, nie o sam zawias."});
A("bb-rdl", {name:"Romanian Deadlift", pattern:"hinge", loads:BB_LOADS, bb:true, def:["bb40",8], rel:"łatwiej", why:"Zawias bez odkładania na podłogę, cicho."});
A("incline-pushup-60", {name:"Incline Push-up", tag:"Box 60 cm", pattern:"hpush", req:["box"], def:["bw",10], rel:"łatwiej", why:"Mniej masy na rękach."});
A("db-floor", {name:"DB Floor Press", pattern:"hpush", loads:["db15x2","db225x2"], def:["db225x2",8], rel:"podobnie", why:"Odciąża nadgarstki."});
A("ring-pushup", {name:"Ring Push-up", pattern:"hpush", req:["rings"], def:["bw",8], rel:"trudniej", why:"Niestabilność dokłada pracy barkom."});
A("band-pushup", {name:"Band-resisted Push-up", pattern:"hpush", req:["bands"], def:["bw",6], rel:"trudniej", why:"Etap po pełnych pompkach."});
A("bb-floor", {name:"Barbell Floor Press", pattern:"hpush", loads:BB_LOADS, bb:true, def:["bb30",6], rel:"podobnie", why:"Wyciskanie leżąc z podłogi, bez ławki."});
A("rev-lunge", {name:"Reverse Lunge", pattern:"lunge", loads:["bw","kb8","kb16","db15x2","db225x2"], side:true, def:["db15x2",8], rel:"podobnie", why:"Łagodniejszy dla kolan niż wykrok w przód."});
A("step-up", {name:"Goblet Box Step-up", tag:"Box 50 cm", pattern:"lunge", loads:["kb8","kb16","kb20"], req:["box"], side:true, def:["kb16",8], rel:"podobnie", why:"Kontrolowane zejście, bez odbicia."});
A("goblet-squat", {name:"KB Goblet Squat", pattern:"lunge", loads:["kb16","kb20"], def:["kb20",10], rel:"łatwiej", why:"Obie nogi, gdy równowaga przeszkadza."});
A("cossack", {name:"Cossack Squat", pattern:"lunge", loads:["bw","kb8","kb16"], side:true, def:["kb8",5], rel:"podobnie", why:"Do tego mobilność bioder."});
A("split-squat", {name:"Split Squat", pattern:"lunge", loads:["bw","kb8","kb16","kb20"], side:true, def:["kb16",8], rel:"łatwiej", why:"Ten sam ruch, tylna stopa na podłodze."});
A("dead-bug", {name:"Dead Bug", pattern:"core", side:true, def:["bw",8], rel:"łatwiej", why:"Lędźwie przy podłodze."});
A("hollow-rock", {name:"Hollow Rock", pattern:"core", def:["bw",15], rel:"trudniej", why:"Napięty brzuch w ruchu."});
A("bb-back-squat", {name:"Back Squat", pattern:"squat", loads:BB_LOADS, bb:true, def:["bb40",5], rel:"łatwiej", why:"Ze stojaków, gdy front rack przeszkadza."});
A("goblet-sq", {name:"KB Goblet Squat", pattern:"squat", loads:["kb16","kb20"], def:["kb20",10], rel:"łatwiej", why:"Bez sztangi, ten sam przysiad."});
// mobility (plan)
X("deep-squat-hold", {name:"Deep Squat Hold", pattern:"mob-squat", timed:true, def:["bw",90], cue:"Możesz trzymać się framugi albo kółek."});
X("z-sit", {name:"Z-Sit", pattern:"mob-hip", timed:true, side:true, def:["bw",45], cue:"Ręce mogą podpierać."});
X("down-dog-press", {name:"Downward Dog Press", pattern:"mob-ankle", hold:"3 s w psie", def:["bw",10], cue:"Pięty w stronę podłogi, bez wymuszania."});
X("superman", {name:"Superman", pattern:"mob-back", hold:"3 s w górze", def:["bw",12], cue:"Ręce i nogi nisko nad podłogą, szyja długa."});
X("crab-sit", {name:"Crab Sit", pattern:"mob-tspine", def:["bw",30], timed:true, cue:"Biodra w górę, klatka otwarta, barki z dala od uszu."});
X("crab-press", {name:"Crab Press", pattern:"mob-tspine", side:true, hold:"3 s w górze", def:["bw",8], cue:"Biodra wysoko, sięgasz ręką za siebie."});
A("goblet-hold", {name:"Goblet Squat Hold", pattern:"mob-squat", loads:["kb8","kb16"], timed:true, def:["kb8",90], rel:"podobnie", why:"Ciężar z przodu ułatwia zejście."});
A("ankle-rocks", {name:"Ankle Rocks", pattern:"mob-ankle", side:true, hold:"2 s z przodu", def:["bw",10], rel:"łatwiej", why:"Kolano nad palcami, pięta przy podłodze."});
A("calf-box", {name:"Calf Stretch", tag:"Box", pattern:"mob-ankle", req:["box"], timed:true, side:true, def:["bw",45], rel:"podobnie", why:"Palce na krawędzi skrzyni, pięta w dół."});
A("hip-switch", {name:"90/90 Hip Switch", pattern:"mob-hip", side:true, def:["bw",8], rel:"podobnie", why:"Rotacje bioder, dynamicznie."});
A("couch", {name:"Couch Stretch", pattern:"mob-hip", timed:true, side:true, def:["bw",45], rel:"podobnie", why:"Zginacze bioder po siedzeniu."});
A("pigeon", {name:"Pigeon", pattern:"mob-hip", timed:true, side:true, def:["bw",45], rel:"łatwiej", why:"Rotacja zewnętrzna biodra."});
A("superman-hold", {name:"Superman Hold", pattern:"mob-back", timed:true, def:["bw",30], rel:"trudniej", why:"Ta sama pozycja, utrzymana."});
A("bird-dog", {name:"Bird Dog", pattern:"mob-back", side:true, hold:"3 s w wyproście", def:["bw",8], rel:"łatwiej", why:"Stabilizacja lędźwi."});
A("ytw", {name:"Prone Y-T-W", pattern:"mob-back", hold:"2 s w każdej literze", def:["bw",6], rel:"podobnie", why:"Tył barków, przeciw zgarbieniu."});
A("open-book", {name:"Open Book", pattern:"mob-tspine", side:true, hold:"2 s otwarty", def:["bw",8], rel:"podobnie", why:"Rotacja odcinka piersiowego w leżeniu."});
A("thread", {name:"Thread the Needle", pattern:"mob-tspine", side:true, hold:"2 s w skręcie", def:["bw",8], rel:"podobnie", why:"Rotacja z klęku podpartego."});
A("hang", {name:"Passive Hang", pattern:"mob-tspine", req:["pullbar"], timed:true, def:["bw",45], rel:"podobnie", why:"Rozciąga barki i odcinek piersiowy."});
A("wall-slide", {name:"Wall Slide + Chin Tuck", pattern:"mob-tspine", def:["bw",10], rel:"łatwiej", why:"Wprost na głowę wysuniętą do przodu."});

const UNKNOWN = {id:"?", name:"Nieznane ćwiczenie", pattern:"", loads:["bw"], side:false, timed:false, req:[], def:["bw",5]};
const EX_ALIAS = {"ring-row-60":"ring-row", "ring-row-45":"ring-row", "ring-row-30":"ring-row", "ring-row-flat":"ring-row"};
const ladderOf = sl => sl.block || sl.bb ? [sl.ex] : (LADDERS[sl.pattern] || [sl.ex]);
const LADDERS = {
  hpull:["ring-row","pullup-negative","band-pullup","pullup"],
  hpush:["incline-pushup-75","knee-pushup","pushup-negative","pushup"],
  vpush:["kb-clean-press","kb-strict-press"],
  hinge:["kb-swing","kb-swing-1a"],
  squat:["bb-front-squat"],
  carry:["suitcase-carry","farmer-carry"],
  core:["abmat-situp"],
  "cond-fin":["row-cal"],
  "cond-int":["row-int","run-int","rope-int"],
  "cond-steady":["row-steady","run-steady"]
};
function exOf(id){
  if (EX_ALIAS[id]) id = EX_ALIAS[id];
  if (EX[id]) return EX[id];
  if (id && id.startsWith("c:")){ const c = (S.profile.custom || {})[id.slice(2)]; if (c) return Object.assign({id, loads:[c.load], side:!!c.side, timed:!!c.timed, req:[], def:[c.load, c.reps], alt:true}, c); }
  return UNKNOWN;
}
const eqOk = e => !!S.profile.equip[e];
const loadsOf = ex => ex.loads.filter(l => LOADS[l] && (!LOADS[l].eq || eqOk(LOADS[l].eq)));
const exAvailable = ex => ex.req.every(eqOk) && loadsOf(ex).length > 0;
const loadLabel = (ex, load) => load === "bw" ? (ex.tag || "Bodyweight") : (ex.tag ? ex.tag + " · " : "") + (LOADS[load]?.label || load);
// One-arm, one-leg and per-side exercises are written as totals (5 per side = 10); the plan stores reps per side.
const sideTxt = ex => "";
const shownReps = (ex, reps) => ex.side ? reps * 2 : reps;
// Per-side exercises are written "2 × N" (N per side), like "2 × 15 kg" for two dumbbells.
const repTxt = (ex, reps) => ex.side ? "2 × " + reps : String(reps);
const storedReps = (ex, total) => ex.side ? Math.max(1, Math.round(total / 2)) : total;
function doseText(exId, load, reps){
  const ex = exOf(exId);
  if (ex.interval) return reps + " × (" + ex.interval + ")";
  if (ex.test) return "na czas"; if (ex.cm) return reps + " cm";
  if (ex.m) return reps + " m";
  if (ex.deathby) return "runda 1: 1 cal, każda kolejna +1 cal";
  if (ex.cal) return reps + " cal";
  if (ex.minutes) return reps + " min";
  if (ex.side){ const lb = load === "bw" ? ex.tag || "" : loadLabel(ex, load);
    return (lb ? lb + " · " : "") + repTxt(ex, reps) + (ex.timed ? " s" : ex.dist ? " m" : "") + (ex.hold ? " · " + ex.hold : ""); }
  reps = shownReps(ex, reps);
  if (ex.timed) return (load === "bw" && !ex.tag ? "" : loadLabel(ex, load) + " · ") + reps + " s" + sideTxt(ex);
  const lbl = load === "bw" ? ex.tag || "" : loadLabel(ex, load);
  return (lbl ? lbl + " × " : "× ") + reps + (ex.dist ? " m" : "") + sideTxt(ex) + (ex.hold ? " · " + ex.hold : "");
}
// Plan written like the whiteboard: reps first ("5 ×"), then the name, then the load or dose. Empty reps when the dose is not a count.
function boardDose(exId, load, reps){
  const ex = exOf(exId);
  if (ex.interval) return {r:reps + " ×", rest:ex.interval};
  if (ex.test || ex.m || ex.deathby || ex.cal || ex.minutes) return {r:"", rest:doseText(exId, load, reps)};
  const lbl = load === "bw" ? ex.tag || "" : loadLabel(ex, load);
  if (ex.side && !ex.timed && !ex.dist) return {r:repTxt(ex, reps), rest:lbl + (ex.hold ? (lbl ? " · " : "") + ex.hold : "")};
  if (ex.side) return {r:"", rest:(lbl ? lbl + " · " : "") + repTxt(ex, reps) + (ex.timed ? " s" : " m")};
  reps = shownReps(ex, reps);
  if (ex.timed) return {r:"", rest:(lbl ? lbl + " · " : "") + reps + " s"};
  if (ex.dist) return {r:"", rest:(lbl ? lbl + " · " : "") + reps + " m"};
  return {r:reps + " ×", rest:lbl + (ex.hold ? (lbl ? " · " : "") + ex.hold : "")};
}
// Same split for warm-up doses written as text ("× 8", "30 kg × 5", "3 × 10 s", "2 min").
function boardText(dose){
  let m = /^(?:(.*?) · )?(2 × \d+)$/.exec(dose); if (m) return {r:m[2], rest:m[1] || ""};
  m = /^(\d+) × (.+)$/.exec(dose); if (m) return {r:m[1] + " ×", rest:m[2]};
  m = /^(.*?)\s*× (\d+)(.*)$/.exec(dose); if (m) return {r:m[2] + " ×", rest:(m[1] + m[3]).replace(/^\s*·\s*/, "").trim()};
  return {r:"", rest:dose};
}
// "×" stays only where the number means sets of a hold ("2 × … 60 s"); everywhere else the count stands alone, like on a whiteboard.
const boardRow = (r, name, rest, dot, extra) => { if (!r && /^\d+ (m|cal)$/.test(rest || "")){ r = rest; rest = ""; } return `<span class="rp">${esc(/^\d+ s$/.test(rest || "") ? r : String(r).replace(/ ×$/, ""))}</span><span class="main bd"><span class="name">${esc(name)}</span>${rest || dot ? `<span class="ld">${dot || ""}${esc(rest)}</span>` : ""}${extra || ""}</span>`; };
const shortDose = (exId, reps) => { const ex = exOf(exId); if (ex.side) return ex.name + " " + repTxt(ex, reps) + (ex.timed ? " s" : ex.dist ? " m" : ""); reps = shownReps(ex, reps); if (ex.interval || ex.minutes) return ex.name + " · " + doseText(exId, "bw", reps); return ex.timed ? `${ex.name} · ${reps} s${sideTxt(ex)}` : `${ex.name} × ${reps}${ex.dist ? " m" : ""}${sideTxt(ex)}`; };
const dotHtml = load => LOADS[load]?.color ? `<span class="dot" style="background:${LOADS[load].color}"></span>` : "";

/* ---------- plan ---------- */
const DEFAULT_SLOTS = [
  // Strength: two circuits in turn (Nov 2026). A: squat and push. B: hinge and pull.
  // One barbell lift in each; without a barbell the KB slot named in `bb` is done instead.
  {key:"sq-kb", group:"circuit", plan:"A", pattern:"squat", ex:"goblet-sq", load:"kb16", reps:8},
  {key:"bb-fs", group:"circuit", plan:"A", pattern:"squat", ex:"bb-front-squat", load:"bb30", reps:5, bb:"sq-kb"},
  {key:"bss", group:"circuit", plan:"A", pattern:"lunge", ex:"bss", load:"kb8", reps:5},
  {key:"cp", group:"circuit", plan:"A", pattern:"vpush", ex:"kb-clean-press", load:"kb16", reps:5},
  {key:"push", group:"circuit", plan:"A", pattern:"hpush", ex:"pushup", load:"bw", reps:6},
  {key:"core", group:"circuit", plan:"A", pattern:"core", ex:"abmat-situp", load:"bw", reps:15},
  {key:"dl-kb", group:"circuit", plan:"B", pattern:"hinge", ex:"kb-dl", load:"kb20", reps:10},
  {key:"bb-dl", group:"circuit", plan:"B", pattern:"hinge", ex:"bb-dl", load:"bb60", reps:5, bb:"dl-kb"},
  {key:"swing", group:"circuit", plan:"B", pattern:"hinge", ex:"kb-swing", load:"kb20", reps:15},
  {key:"vpull", group:"circuit", plan:"B", pattern:"hpull", ex:"band-pullup", load:"bw", reps:5},
  {key:"row", group:"circuit", plan:"B", pattern:"hpull", ex:"ring-row", load:"bw", reps:8},
  {key:"carry", group:"circuit", plan:"B", pattern:"carry", ex:"suitcase-carry", load:"kb16", reps:20},
  // Finisher after the circuit: EMOM, longer every week (see finMin).
  {key:"fin", group:"fin", pattern:"cond-fin", ex:"row-cal", load:"bw", reps:10},
  {key:"c-int", group:"cond", pattern:"cond-int", ex:"row-int", load:"bw", reps:8},
  {key:"c-steady", group:"cond", pattern:"cond-steady", ex:"row-steady", load:"bw", reps:40},
  {key:"m-squat", group:"mobility", pattern:"mob-squat", ex:"deep-squat-hold", load:"bw", reps:90},
  {key:"m-zsit", group:"mobility", pattern:"mob-hip", ex:"z-sit", load:"bw", reps:45},
  {key:"m-dog", group:"mobility", pattern:"mob-ankle", ex:"down-dog-press", load:"bw", reps:10},
  {key:"m-super", group:"mobility", pattern:"mob-back", ex:"superman", load:"bw", reps:12},
  {key:"m-crab", group:"mobility", pattern:"mob-tspine", ex:"crab-press", load:"bw", reps:8}
];
// Warm-up, about 5 minutes. General first (Row), then every movement of the day in its order:
// the body area it loads gets primed and the movement itself is rehearsed light (barbell ~50%, KB 8 kg, bodyweight half the reps).
// Engine days warm up in the same modality; a Steady session is its own warm-up.
// Cool-down (from 10.12, in place of separate Mobility days): 3 easy moves at the end of every workout, for the three areas that
// worked most that day; within an area the move rotates by date. No strength moves here (Superman went out on 1.01.2027).
A("dragon", {name:"Dragon", pattern:"mob-front", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Niski wykrok, kolano z tyłu na podłodze, biodra w dół."});
A("lizard", {name:"Lizard", pattern:"mob-hip", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Wykrok, obie dłonie wewnątrz przedniej stopy, łokcie w dół, jeśli wchodzą."});
A("saddle", {name:"Saddle", pattern:"mob-front", timed:true, def:["bw",90], rel:"podobnie", why:"Klęk, siad między piętami, odchylasz się na dłonie, łokcie albo do leżenia."});
A("supine-twist", {name:"Supine Twist", pattern:"mob-rot", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Leżysz, ręce w bok, jedno kolano zgięte przenosisz na drugą stronę."});
// Added 1.01.2027 to fill the gaps: forearms, lats, upper back, chest, hamstrings, front of the thigh, groin, calves.
A("forearm-stretch", {name:"Forearm Stretch", pattern:"mob-grip", timed:true, def:["bw",60], rel:"podobnie", why:"Klęk podparty, palce dłoni do kolan, biodra powoli w tył."});
A("lat-stretch", {name:"Child's Pose Lat Stretch", pattern:"mob-lat", timed:true, def:["bw",60], rel:"podobnie", why:"Siad na piętach, ręce daleko przed siebie, klatka w dół."});
A("thread-needle", {name:"Thread the Needle", pattern:"mob-tspine", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Klęk podparty, jedną rękę wsuwasz pod klatką na drugą stronę."});
A("pec-stretch", {name:"Doorway Pec Stretch", pattern:"mob-chest", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Dłoń na framudze za sobą, ręka prosta, krok w przód."});
A("forward-fold", {name:"Seated Forward Fold", pattern:"mob-ham", timed:true, def:["bw",60], rel:"podobnie", why:"Siad, nogi prosto, pochylasz się z bioder."});
A("couch-stretch", {name:"Couch Stretch", pattern:"mob-front", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Tylne kolano blisko ściany, stopa oparta o ścianę, tułów prosto."});
A("frog-stretch", {name:"Frog Stretch", pattern:"mob-hip", timed:true, def:["bw",60], rel:"podobnie", why:"Na przedramionach, kolana szeroko, biodra powoli w tył."});
A("calf-stretch", {name:"Calf Stretch", pattern:"mob-ankle", timed:true, side:true, def:["bw",60], rel:"podobnie", why:"Dłonie na ścianie, tylna noga prosta, pięta na podłodze."});
// How to do each cool-down move: 3 steps, where it should be felt, and a page with a picture (no YouTube).
const COOL_HOW = {
  "z-sit": {steps:["Siadasz, obie nogi zgięte pod kątem prostym, jedna przed tobą, druga z boku.","Kolana i stopy leżą na podłodze, tułów prosto.","Możesz podeprzeć się rękami; po czasie zmieniasz strony."], feel:"Biodra, z przodu i z tyłu", url:"https://health.clevelandclinic.org/90-90-stretch/"},
  "pigeon": {steps:["Z podporu przednie kolano za dłoń, goleń w poprzek.","Tylna noga prosto do tyłu, biodra w dół.","Tułów powoli pochylasz nad przednią nogę."], feel:"Pośladek przedniej nogi", url:"https://spotebi.com/exercise-guide/pigeon-pose/"},
  "lizard": {steps:["Duży wykrok, tylne kolano na podłodze.","Obie dłonie po wewnętrznej stronie przedniej stopy.","Schodzisz na łokcie, jeśli wchodzą."], feel:"Pachwina i przód biodra", url:"https://spotebi.com/exercise-guide/lizard-pose/"},
  "saddle": {steps:["Klęk, stopy szerzej niż kolana.","Siadasz między piętami, dłonie za sobą.","Odchylasz się na dłonie, łokcie albo do leżenia. Kolano nie może boleć."], feel:"Przód ud i bioder", url:"https://spotebi.com/exercise-guide/reclining-hero-pose/"},
  "dragon": {steps:["Niski wykrok, tylne kolano na podłodze.","Dłonie po obu stronach przedniej stopy.","Biodra powoli w dół i w przód."], feel:"Przód biodra tylnej nogi", url:"https://spotebi.com/exercise-guide/anjaneyasana/"},
  "down-dog-press": {steps:["Start w podporze na dłoniach.","Pchasz biodra w górę i do tyłu, do litery V.","Pięty w stronę podłogi, 3 s, wracasz."], feel:"Łydki i tył nóg", url:"https://spotebi.com/exercise-guide/downward-facing-dog-pose/"},
  "deep-squat-hold": {steps:["Stopy trochę szerzej niż biodra, palce lekko na zewnątrz.","Schodzisz w najgłębszy przysiad, pięty na podłodze.","Łokcie rozpychają kolana, tułów w górę."], feel:"Pachwiny i kostki", url:"https://spotebi.com/exercise-guide/garland-pose/"},
  "supine-twist": {steps:["Leżysz na plecach, ręce w bok jak litera T.","Jedno kolano zginasz.","Przenosisz je na drugą stronę, barki zostają na podłodze."], feel:"Dół pleców i pośladek", url:"https://spotebi.com/exercise-guide/supine-spinal-twist-pose/"},
  "crab-sit": {steps:["Siad, dłonie za sobą palcami do stóp, stopy na podłodze.","Unosisz biodra, aż tułów i uda tworzą stół.","Trzymasz, klatka otwarta, oddychasz spokojnie."], feel:"Przód barków i klatka", url:"https://www.spotebi.com/exercise-guide/reverse-tabletop-pose/"},
  "crab-press": {steps:["Siad, dłonie za sobą, stopy na podłodze.","Unosisz biodra w górę.","Jedną ręką sięgasz nad głową na drugą stronę, 3 s."], feel:"Barki i odcinek piersiowy", url:"https://spotebi.com/exercise-guide/reverse-tabletop-pose/"},
  "forearm-stretch": {steps:["Klękasz na czworakach, dłonie płasko na podłodze.","Obracasz dłonie tak, żeby palce patrzyły na kolana. Łokcie proste.","Powoli cofasz biodra, aż poczujesz ciągnięcie. Nadgarstek nie może boleć."], feel:"Wewnętrzna strona przedramion"},
  "lat-stretch": {steps:["Klęk, siadasz na piętach.","Wyciągasz obie ręce jak najdalej przed siebie, dłonie na podłodze.","Klatkę opuszczasz w stronę podłogi, biodra zostają na piętach."], feel:"Boki pleców, od pach w dół"},
  "thread-needle": {steps:["Klękasz na czworakach.","Jedną rękę wsuwasz pod klatką na drugą stronę, dłonią do góry.","Kładziesz na podłodze bark i bok głowy. Biodra zostają nad kolanami."], feel:"Góra pleców, między łopatkami"},
  "pec-stretch": {steps:["Stajesz tyłem do framugi albo słupka i opierasz o nią dłoń na wysokości barku. Ręka prosta.","Robisz krok w przód, ręka zostaje za plecami.","Lekko odwracasz klatkę od ręki."], feel:"Klatka i przód barku"},
  "forward-fold": {steps:["Siadasz, nogi prosto przed sobą, palce stóp w górę.","Pochylasz się z bioder, plecy długie.","Chwytasz golenie albo stopy. Kolana możesz lekko ugiąć."], feel:"Tył ud"},
  "couch-stretch": {steps:["Klękasz tyłem do ściany, jedno kolano blisko niej, na czymś miękkim.","Stopę tej nogi opierasz wysoko o ścianę, druga stoi z przodu.","Napinasz pośladek i prostujesz tułów. Im bliżej ściany kolano, tym mocniej."], feel:"Przód uda tylnej nogi"},
  "frog-stretch": {steps:["Klękasz na czworakach i schodzisz na przedramiona.","Rozsuwasz kolana szeroko, stopy na szerokość kolan, palce na zewnątrz.","Powoli cofasz biodra w stronę pięt."], feel:"Wewnętrzna strona ud"},
  "calf-stretch": {steps:["Stajesz przodem do ściany, dłonie na ścianie.","Jedna noga z tyłu: kolano proste, pięta na podłodze, palce do przodu.","Uginasz przednie kolano i pochylasz się do ściany."], feel:"Łydka tylnej nogi"},
  "superman": {steps:["Leżysz na brzuchu, ręce przed sobą.","Unosisz ręce i nogi nisko nad podłogę.","3 s na górze, szyja długa, wzrok w podłogę."], feel:"Plecy i pośladki", url:"https://spotebi.com/exercise-guide/locust-pose/"},
};
const COOL_POOL = {grip:["forearm-stretch"], lat:["lat-stretch"], upper:["thread-needle","supine-twist"], chest:["pec-stretch","crab-sit"], ham:["forward-fold","down-dog-press"],
  front:["couch-stretch","saddle","dragon"], hip:["pigeon","z-sit"], groin:["frog-stretch","lizard","deep-squat-hold"], calf:["calf-stretch","down-dog-press"], back:["supine-twist","pigeon"]};
// How much each kind of movement loads an area. The three areas that worked most today get a move each.
const COOL_LOAD = {squat:{front:3,groin:2,hip:1}, lunge:{front:2,groin:2,hip:2}, hinge:{ham:3,hip:2,back:1}, vpull:{lat:3,grip:2,upper:1}, hpull:{lat:2,upper:2,grip:1}, hpush:{chest:3,upper:1}, vpush:{chest:2,upper:2,lat:1},
  carry:{grip:4,upper:1}, burpee:{chest:1,front:1,hip:1}, plyo:{calf:3,front:1}, rope:{calf:4,hip:1,upper:1}, core:{back:1,front:1}, row:{front:2,ham:2,lat:1,upper:1}, run:{calf:3,ham:2,front:2}};
const coolKinds = id => { const p = (EX[id] || {}).pattern || "", k = /^row(-|$)/.test(id) ? ["row"] : /^run/.test(id) ? ["run"] : /^(rope|du-|double|single)/.test(id) ? ["rope"] : COOL_LOAD[p] ? [p] : /^cond/.test(p) ? ["row"] : []; return /swing/.test(id) ? k.concat("gripOnly") : k; };
function coolIds(items, date, prev){
  const sc = {}, last = prev.slice(-1).flat(), two = prev.slice(-2).flat(); (items || []).forEach(it => coolKinds(it.ex).forEach(k => { for (const [a, n] of Object.entries(k === "gripOnly" ? {grip:1} : COOL_LOAD[k])) sc[a] = (sc[a] || 0) + n; }));
  const day = Math.floor(Date.parse(date + "T12:00:00Z") / 86400000), out = [], order = Object.keys(COOL_POOL).map((a, i) => [a, sc[a] || 0, i]).sort((a, b) => b[1] - a[1] || (a[2] + day) % 10 - (b[2] + day) % 10);
  const take = (list, used) => list.forEach(([a]) => { if (out.length === 3 || order.find(o => o[0] === a)[3]) return; const pool = COOL_POOL[a].filter(x => !used.includes(x) && !out.includes(x)); if (pool.length){ out.push(pool[day % pool.length]); order.find(o => o[0] === a)[3] = true; } });
  const worked = order.filter(o => o[1]); take(worked, two); take(worked, last); take(order, two);   // an area that worked today comes before one that did not
  return out;
}
// A move does not come back for two workouts, or for one when the area has nothing else. Those are counted day by day from two weeks back, so every screen gives the same answer.
function cooldownFor(items, date){
  const d1 = date || today(), prev = [];
  for (let i = 14; i > 0; i--){ const d = addDays(d1, -i), s = [S.sessions[d], S.sessions[d + "-cond"]].find(x => x && x.v === 2 && x.status === "done"), its = s ? s.items : d >= today() && blockDay(d) ? blockItems(d) : null;
    if (its && its.length) prev.push(coolIds(its, d, prev)); }
  return coolIds(items, d1, prev).map(id => {
    const ex = EX[id], r = ex.timed ? Math.min(ex.def[1], 60) : ex.def[1];
    return {id:ex.id, name:ex.name, dose:(ex.timed ? (ex.side ? "2 × " : "") + r + " s" : (ex.side ? "2 × " + r : "× " + r)) + (ex.hold ? " · " + ex.hold : "")};
  });
}
// Warm-up after Pat Sherwood (Linchpin, BTWB 09–12.2026): 2 rounds, not for time, about 5 min. Each round: a minute of
// engine with rising pace, activation of the areas the day loads, then every movement of the day light (empty bar).
// Engine days build the pace in steps (60 → 70 → 80 %) with a couple of drills. After a barbell warm-up: build-up sets to the working load.
function warmupFor(items){
  const out = [], seen = new Set(), add = w => { if (w && !seen.has(w.name)){ seen.add(w.name); out.push(w); } };
  const exs = (items || []).map(it => ({it, ex:exOf(it.ex)})).filter(x => x.ex.id !== "?");
  const cardio = x => /^cond-/.test(x.ex.pattern);
  if (!exs.length) return out;
  if (exs.every(cardio)){
    if (exs.some(x => x.ex.minutes)) return out;   // an easy steady piece is its own warm-up
    if (exs.some(x => /^run/.test(x.ex.id))) { const r = [{name:"Easy Run", dose:"3 min"}, {name:"High Knees", dose:"20 m"}, {name:"Butt Kicks", dose:"20 m"}, {name:"Walking Lunge", dose:"× 10"}, {name:"Strides", dose:"3 × 100 m, coraz szybciej"}]; return r; }
    const r = [{name:"Row", dose:"2 min, łatwo"}, {name:"Air Squat", dose:"× 10"}, {name:"Row", dose:"1 min, mocniej"}, {name:"Hip Hinge", dose:"× 8"}, {name:"Row Sprint", dose:"3 × 10 s"}];
    return r;
  }
  const half = it => Math.max(3, Math.min(6, Math.ceil(it.reps / 2)));
  // No equipment: only the floor.
  if ((items || []).every(it => /^n\d/.test(it.key || ""))){
    add({name:"Jumping Jacks", dose:"× 30"}); add({name:"Inchworm Push-up", dose:"× 3"});
    exs.forEach(x => add({name:x.ex.name, dose:x.ex.timed ? Math.max(10, Math.round(x.it.reps / 3)) + " s" : (x.ex.side ? repTxt(x.ex, Math.max(2, Math.ceil(x.it.reps / 4))) : "× " + half(x.it))}));
    out.rounds = 2; return out;
  }
  const P = new Set(exs.map(x => x.ex.pattern)), has = (...ps) => ps.some(p => P.has(p));
  add(eqOk("rower") ? {name:"Row", dose:"1 min, coraz szybciej"} : {name:"Jumping Jacks", dose:"30 s"});
  // Activation, one or two moves per area the day loads.
  if (has("squat", "lunge", "hinge", "plyo")) add(eqOk("bands") ? {name:"Banded Lateral Walk", dose:"20 s"} : {name:"Glute Bridge", dose:"× 10"});
  if (has("hinge")) add(eqOk("broom") ? {name:"PVC Good Morning", dose:"× 8"} : {name:"Hip Hinge", dose:"× 8"});
  if (has("squat", "hinge") && exs.some(x => x.ex.bb)) add({name:"Glute Bridge", dose:"× 10"});
  if (has("squat", "lunge")) add({name:"Air Squat", dose:"× 8 · tempo 0-2-0"});
  if (has("vpush", "hpull") && eqOk("broom")) add({name:"PVC Pass-through", dose:"× 5"});
  if (has("hpull", "vpush") && eqOk("bands")) add({name:"Band Pull-apart", dose:"× 5"});
  if (has("hpull") && eqOk("pullbar")) add({name:"Scapular Pull-up", dose:"× 5"});
  if (has("hpush")) add({name:"Inchworm Push-up", dose:"× 3"});
  if (has("core")) add({name:"Hollow Rock", dose:"× 10"});
  if (has("plyo")) add({name:"Box Step-up", dose:"× 8"});
  if (has("rope") && eqOk("rope")) add({name:"Single Under", dose:"30 s"});
  // Then every movement of the day, light.
  let bar = false;
  for (const x of exs){
    const {it, ex} = x, p = ex.pattern;
    if (cardio(x) || p === "carry" || p === "shoulder" || p === "rope") continue;
    if (ex.bb){ bar = true; if (/clean/.test(ex.id)) add({name:"Hang Muscle Clean", dose:"20 kg × 3"}); add({name:ex.name, dose:"20 kg × 5"}); }
    else if (it.load !== "bw" && LOADS[it.load]){ const k = /^kb/.test(it.load) && eqOk("kb8") ? "8 kg" : LOADS[it.load].label; add({name:ex.name, dose:ex.side ? k + " · " + repTxt(ex, 3) : k + " × " + shownReps(ex, 5)}); }
    else if (p === "hpull" && !/ring/.test(ex.id)) add({name:"Ring Row", dose:"× 5"});
    else add({name:ex.name, dose:ex.side ? repTxt(ex, Math.max(2, Math.ceil(it.reps / 4))) : ex.timed ? Math.max(10, Math.round(it.reps / 3)) + " s" : "× " + half(it)});
  }
  out.rounds = 2;
  if (bar && exs.some(x => x.it.heavy || x.ex.bb)) { const top = exs.filter(x => x.ex.bb && LOADS[x.it.load] && LOADS[x.it.load].bb > BAR).sort((a, b) => LOADS[b.it.load].bb - LOADS[a.it.load].bb)[0];
    // Sets up to the working weight, written out: at least 5 kg apart, fewer reps as it gets heavier. Round fives only: quick to load, no 1,5 kg plates.
    if (top){ const T = LOADS[top.it.load].bb, five = kg => BB_KG.filter(x => x % 5 === 0).reduce((a, b) => Math.abs(b - kg) < Math.abs(a - kg) - 1e-9 ? b : a); let was = BAR; const st = [[5, .6], [3, .75], [2, .88]].map(([n, q]) => [n, five(T * q)]).filter(([, kg]) => kg - was >= 5 && kg < T && (was = kg));
      if (st.length){ out.ramp = {name:top.ex.name, sets:st}; } } }
  return out;
}

const MIG = 6; // 1: barbell switched on; 2: Steady at least 40 min; 3: circuits A and B, 3 rounds, finisher (Nov 2026); 4: longer mobility
function defaultProfile(){
  return {v:2, mig:MIG, schedule:[1,3,5], condSchedule:[2,4], mobSchedule:[], rounds:3, rest:120, warmStart:"rope", equip:{...DEFAULT_EQUIP}, slots:DEFAULT_SLOTS.map(s => ({...s})), custom:{}, analysis:null, over:{}};
}
function mergeProfile(p){
  const d = defaultProfile();
  if (!p || typeof p !== "object") return d;
  const out = {...d, schedule:Array.isArray(p.schedule) ? p.schedule : d.schedule, condSchedule:Array.isArray(p.condSchedule) ? p.condSchedule : d.condSchedule, mobSchedule:[], rounds:p.rounds || d.rounds, rest:p.rest || d.rest,
    warmStart:p.warmStart || d.warmStart, equip:{...d.equip, ...(p.equip || {})}, custom:p.custom || {}, analysis:p.analysis || null, over:p.over && typeof p.over === "object" ? p.over : {}, noeq:p.noeq && typeof p.noeq === "object" ? p.noeq : {}, moved:p.moved && typeof p.moved === "object" ? p.moved : {}, adapt:p.adapt && typeof p.adapt === "object" ? p.adapt : {}, body:p.body || null, next:p.next && typeof p.next === "object" ? p.next : {}, coach:p.coach && Array.isArray(p.coach.notes) ? p.coach : null, health:p.health && Array.isArray(p.health.m) ? p.health : null, weight:Array.isArray(p.weight) ? p.weight : [], plan:p.plan || null, planDraft:p.planDraft || null, trainDays:Array.isArray(p.trainDays) ? p.trainDays : null, finStart:p.finStart || null, finMax:p.finMax || 10, lastBackup:p.lastBackup || null, updatedAt:p.updatedAt || 0, v:2, mig:MIG};
  if ((p.mig || 0) < 1) out.equip.barbell = true;
  if (p.v === 2 && Array.isArray(p.slots)){
    const byKey = Object.fromEntries(p.slots.map(s => [s.key, s]));
    // What the plan is made of comes from the defaults; exercise, load and reps from the stored plan.
    out.slots = d.slots.map(s => byKey[s.key] && byKey[s.key].ex ? {...s, ex:byKey[s.key].ex, load:byKey[s.key].load, reps:byKey[s.key].reps} : s);
    out.slots.forEach(sl => { if (EX_ALIAS[sl.ex]) sl.ex = EX_ALIAS[sl.ex]; });
    if ((p.mig || 0) < 2){ const st = out.slots.find(x => x.key === "c-steady"); if (st && st.reps < 40) st.reps = 40; }
    if ((p.mig || 0) < 3){ out.rounds = 3; out.finStart = ymd(mondayOf(today())); }
    if ((p.mig || 0) < 5) out.slots.forEach(sl => { if (sl.ex === "ring-row-box") sl.ex = "ring-row"; });
    // 27 Dec 2026: the week already on the phone gets tests that can be compared, instead of work that leaves no number.
    if ((p.mig || 0) < 6 && out.plan && out.plan.days){ const D = out.plan.days, is = d => D[d] && D[d].rev === "mxyvsxo5";
      if (is("2026-12-28")) D["2026-12-28"] = {type:"heavy", effort:4, min:22, rev:"test1", why:"Miesiąc negatywów bez pomiaru: sprawdzamy, ile jest strict i ile na tej samej gumie co 18.11. Potem Deadlift.", parts:[{fmt:"Max reps · strict", items:[["pullup","bw",3]]}, {fmt:"Max reps · czerwona guma, po 3:00 przerwy", items:[["band-pullup","bw",5]]}, {fmt:"7-7 · zapas 1–2 powtórzeń", items:[["bb-dl","bb65",7]]}]};
      if (is("2026-12-29")) D["2026-12-29"] = {type:"engine", effort:3, min:30, rev:"test1", why:"Te same 30 minut co 10.12 (5504 m), żeby było z czym porównać.", target:"więcej niż 5504 m", parts:[{fmt:"Steady · na dystans", items:[["row-steady","bw",30]]}]};
      if (is("2026-12-30")) D["2026-12-30"] = {type:"heavy", effort:4, min:22, rev:"test1", why:"Strict Press 5 × 30 kg jak 18.11, a Barbell Row zamiast Ring Row, bo Ring Row jest już za łatwy.", parts:[{fmt:"5-5-5 · zapas 1–2 powtórzeń", items:[["bb-strict-press","bb30",5]]}, {fmt:"8-8-8 · zapas 2 powtórzeń", items:[["bb-row","bb35",8]]}]};
      if (is("2027-01-01")) D["2027-01-01"] = {...D["2027-01-01"], rev:"test1", parts:D["2027-01-01"].parts.map(q => ({...q, items:q.items.map(([e, l, n]) => [e, l, e === "farmer-carry" && n < 10 ? 40 : n])}))};
    }
    if ((p.mig || 0) < 4) out.slots.forEach(sl => { if (sl.group === "mobility") sl.reps = Math.max(sl.reps, exOf(sl.ex).def[1]); });
  }
  return out;
}


/* ---------- Motion: springs ----------
   Every movement is a damped spring (stiffness k, damping c), sampled into Web Animations keyframes, so it overshoots and settles like a real object.
   With reduced motion on, nothing moves and screens simply show their final state. */
// iOS "Reduce Motion" switches movement off, unless he turned animations back on for this app in Settings.
const KEY_MOTION = "trening:motion";
const sysCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const calm = () => sysCalm() && localStorage.getItem(KEY_MOTION) !== "on";
document.documentElement.classList.toggle("motion-on", localStorage.getItem(KEY_MOTION) === "on");
function springKeys(k, c, v0){ let x = 0, v = v0 || 0; const out = [0];
  for (let i = 1; i < 720; i++){ const a = -k * (x - 1) - c * v; v += a / 240; x += v / 240; if (i % 4 === 0) out.push(x); if (Math.abs(x - 1) < 8e-4 && Math.abs(v) < .01) break; }
  out.push(1); return out; }
function spring(el, fn, o){ o = o || {}; if (!el || calm()) return null; const s = springKeys(o.k || 170, o.c || 20, o.v);
  return el.animate(s.map(fn), {duration:s.length * 1000 / 60, delay:o.d || 0, fill:o.fill || "both", easing:"linear"}); }
// The same spring as a CSS easing, for plain transitions (switches, small state changes).
(() => { const s = springKeys(520, 25), pts = s.filter((_, i) => i % 2 === 0 || i === s.length - 1), lin = `linear(${pts.map(v => v.toFixed(3)).join(",")})`;
  // Older iOS has no linear(): fall back to an overshooting curve so the transition still happens.
  document.documentElement.style.setProperty("--spring", CSS.supports("transition-timing-function", lin) ? lin : "cubic-bezier(.34,1.56,.64,1)");
  document.documentElement.style.setProperty("--spring-t", Math.round(s.length * 1000 / 60) + "ms"); })();
// Confetti with gravity, drag and tumbling, drawn once on a canvas.
function confetti(cv, x, y, colors, n, delay, power){
  if (!cv || calm()) return; const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight, pw = power || 1; cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
  const ps = [...Array(n)].map((_, i) => { const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.7, sp = (6 + Math.random() * 9) * pw;
    return {x, y, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, w:(5 + Math.random() * 6) * Math.sqrt(pw), h:(9 + Math.random() * 8) * Math.sqrt(pw), rot:Math.random() * 6, vr:(Math.random() - .5) * .4, ph:Math.random() * 6, col:colors[i % colors.length], round:i % 5 === 0}; });
  const t0 = performance.now() + (delay || 0);
  const step = now => { if (!cv.isConnected) return; const t = now - t0; if (t < 0) return requestAnimationFrame(step);
    ctx.clearRect(0, 0, W, H); const life = 1 - Math.max(0, (t - 1300) / 700);
    for (const p of ps){ p.vx *= .985; p.vy = p.vy * .985 + .32; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.ph += .18;
      ctx.save(); ctx.globalAlpha = Math.max(0, life); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.ph)); ctx.fillStyle = p.col;
      if (p.round){ ctx.beginPath(); ctx.arc(0, 0, p.w / 1.6, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
    if (life > 0) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H); };
  requestAnimationFrame(step);
}
const centerIn = (el, box) => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };
