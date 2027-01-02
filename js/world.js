"use strict";
/* ---------- "World": where he stands among men of his weight and age ----------
   Data: FitnessVolt Strength Standards API (free with a visible link), its self-reported gym population.
   Sent: lift, set, body weight, sex and an age inside the 40–49 bracket. Nothing else, and nothing is stored in the repo: answers stay on this phone. */
const World = {
  url:"https://fitnessvolt.com/wp-json/fvss/v1", link:"https://fitnessvolt.com/strength-standards/", key:"trening:world", days:60, busy:{}, fail:{},
  lifts:{"bb-dl":"deadlift", "bb-back-squat":"back_squat", "bb-front-squat":"front_squat", "bb-strict-press":"overhead_press", "bb-push-press":"push_press", "power-clean":"power_clean"},
  all(){ try { return JSON.parse(localStorage.getItem(this.key) || "{}"); } catch(e){ return {}; } },
  save(k, v){ const a = this.all(); a[k] = {...v, d:today()}; Object.keys(a).forEach(x => { if (daysApart(a[x].d, today()) > this.days * 3) delete a[x]; }); try { localStorage.setItem(this.key, JSON.stringify(a)); } catch(e){} },
  async json(path, body){
    return netJson(this.url + path, body ? {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)} : {}, 15000);
  },
  async pct(lift, kg, reps, bw){ const j = await this.json("/percentile", {lift, weight:kg, reps:Math.min(12, reps), bodyweight:bw, sex:"male", unit:"kg", age:45}); if (!j.gym || typeof j.gym.percentile !== "number") throw new Error("brak danych"); return {p:j.gym.percentile, n:j.gym.sample_size}; },
  // Percentages for a few weights in his age group; the thresholds shown are read between them.
  async scale(lift, bw){
    const s = await this.json(`/standards/${lift}?sex=male&source=gym&bodyweight=${bw}&unit=kg&format=summary`), q = s.percentiles, pts = [];
    for (const kg of [q.p10 * .8, q.p10, q.p25, q.p50, q.p75, q.p90, q.p95].map(x => Math.round(x * 10) / 10)){ const r = await this.pct(lift, kg, 1, bw); pts.push([kg, r.p, r.n]); }
    const at = p => { for (let i = 1; i < pts.length; i++) if (pts[i][1] >= p && pts[i - 1][1] < p){ const [a, x] = pts[i - 1], [b, y] = pts[i]; return Math.round(a + (p - x) / (y - x) * (b - a)); } return null; };
    return {n:pts[0][2], t:[10, 25, 50, 75, 90].map(p => [p, at(p)]).filter(x => x[1])};
  },
  // His weight class has its numbers in the app (TOP); for another class it comes from here once fetched.
  top10(ex){ const w = lastWeight(), lift = this.lifts[ex === "hang-power-clean" ? "power-clean" : ex]; if (!lift || !w || w.kg > 82.9 && w.kg <= 93) return 0; const s = this.all()[[lift, Math.round(w.kg)].join("|")], m = s && s.t.find(q => q[0] === 90); return m ? m[1] : 0; },
  // Cached answer for an exercise, or null while it is being fetched.
  get(ex, now, top){
    const lift = this.lifts[ex], w = lastWeight(); if (!lift || !w || !now) return null;
    const bw = Math.round(w.kg), a = this.all(), ok = k => a[k] && daysApart(a[k].d, today()) <= this.days ? a[k] : null, kS = [lift, bw].join("|"), kP = r => [lift, bw, r.kg, r.reps].join("|");
    const s = ok(kS), n = ok(kP(now)), t = top && top.d !== now.d ? ok(kP(top)) : null, need = !s || !n || (top && top.d !== now.d && !t);
    if (need && !this.busy[ex] && !this.fail[ex]) this.load(ex, lift, bw, kS, s, [now, top && top.d !== now.d ? top : null].filter(r => r && !ok(kP(r))).map(r => [kP(r), r]));
    return s && n ? {s, now:n.p, top:t ? t.p : null} : null;
  },
  // One exercise after another, so opening Progres stays well under the limit of 60 questions a minute.
  load(ex, ...a){ this.busy[ex] = true; this.queue = (this.queue || Promise.resolve()).then(() => this.fetchOne(ex, ...a)); },
  async fetchOne(ex, lift, bw, kS, s, sets){
    try { for (const [k, r] of sets) this.save(k, await this.pct(lift, r.kg, r.reps, bw)); if (!s) this.save(kS, await this.scale(lift, bw)); }
    catch(e){ this.fail[ex] = true; }
    this.busy[ex] = false;
    // Only the chart itself is swapped, in a box of the same size: nothing on the screen moves.
    const el = document.querySelector("#world"); if (el && el.dataset.ex === ex) el.outerHTML = worldHtml(ex);
  }
};
// Percent → place on the bell curve, by bisection of the normal distribution.
const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), q = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; };
const zOf = p => { p = Math.max(.5, Math.min(99.5, p)); let a = -3, b = 3; for (let i = 0; i < 40; i++){ const m = (a + b) / 2; if (phi(m) * 100 < p) a = m; else b = m; } return (a + b) / 2; };
// One curve for every exercise: now, the old peak, and what each percentile takes.
const wX = z => 171 + z * 66, wY = z => 124 - 108 * Math.exp(-z * z / 2);
// His dot sits in a loose bandana, a nod to "Me Against the World": the whole of it behind the dot, its front with the knot before it.
const bandana = (part, x, y) => `<image href="img/bandana${part}.png" x="${(+x - 12).toFixed(1)}" y="${(y - 17.5).toFixed(1)}" width="24" height="21.6"/>`;
function curveSvg(label, d){
  const line = (a, b) => [...Array(61)].map((_, i) => { const z = a + (b - a) * i / 60; return wX(z).toFixed(1) + "," + wY(z).toFixed(1); }).join(" "), base = `<polyline points="${line(-2.58, 2.58)}" fill="none" style="stroke:var(--muted)" stroke-width="2"/><line x1="0" y1="124" x2="342" y2="124" style="stroke:var(--line)"/>`;
  if (!d) return `<svg viewBox="0 0 342 168" role="img" aria-label="${label}">${base}</svg>`;
  const none = d.z == null, z = none ? -9 : Math.max(-2.4, Math.min(2.4, d.z)), x = wX(z).toFixed(1), y = wY(z), next = d.t.find(q => zOf(q[0]) > z), left = z > -1.8, right = z > .2, oR = d.old && d.old.z > .2;   // labels stand outside the curve, on their own side
  return `<svg viewBox="0 0 342 168" role="img" aria-label="${label}"${d.scr && d.scr.q.length > 1 ? ` data-scr="${esc(JSON.stringify({k:"w", base:124, ...d.scr}))}"` : ""}>${none ? "" : `<polygon points="${wX(-2.58).toFixed(1)},124 ${line(-2.58, z)} ${x},124" style="fill:var(--acc)" opacity=".35"/>`}${base}
    ${d.t.map(([p, t]) => { const q = zOf(p), X = wX(q).toFixed(1); return `<line x1="${X}" y1="${wY(q).toFixed(1)}" x2="${X}" y2="130" style="stroke:var(--rule)" stroke-dasharray="3 3"/><text x="${X}" y="146" text-anchor="middle" class="wd-p">${p}%</text><text x="${X}" y="164" text-anchor="middle" class="wd-k${next && next[0] === p ? " on" : ""}">${t}</text>`; }).join("")}<text x="342" y="164" text-anchor="end">${d.unit}</text>
    ${d.old && d.old.z > z ? `<circle cx="${wX(d.old.z).toFixed(1)}" cy="${wY(d.old.z).toFixed(1)}" r="6" style="fill:var(--bg);stroke:var(--ink)" stroke-width="2"/><text x="${(wX(d.old.z) + (oR ? 12 : -12)).toFixed(1)}" y="${Math.min(wY(d.old.z) - 4, !none && !oR && wX(d.old.z) - x < 80 ? y - 28 : 999).toFixed(1)}" text-anchor="${oR ? "start" : "end"}" class="wd-o">${d.old.t}</text>` : ""}
    ${none ? "" : `<line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="124" style="stroke:var(--acc)" stroke-width="2"/>${bandana("", x, y)}<circle cx="${x}" cy="${y.toFixed(1)}" r="7" style="fill:var(--acc)"/>${bandana("-front", x, y)}<text x="${(wX(z) + (right ? 17 : left ? -17 : 0)).toFixed(1)}" y="${(y - (left ? 4 : 22)).toFixed(1)}" text-anchor="${right ? "start" : left ? "end" : "middle"}" class="wd-now">${d.now}</text>`}</svg>`;
}
const worldBox = (id, svg, line, src, cls = "") => `<section class="sec wd${cls}" id="world" data-ex="${id}"><h2 class="sec-h">Ja kontra świat</h2><output class="scr-o" aria-live="polite"></output><div class="wd-c">${svg}${line ? `<p>${line}</p>` : ""}</div>${src}</section>`;
/* Push-up: Cooper Institute norms (2013), men 40–49, one minute; 2,397 men of all ages from an employee wellness programme. New York State Park Police print the same norms: 18 reps = 40%, 26 = 70%.
   Row 2000 m: Concept2 online ranking, season 2026, men 40–49, 1,965 people. 25–90% are printed there; 10% (9:00) and 6% (9:31) come from positions 1,769 and 1,850. The 6% point only shapes the line, it is not written on the axis.
   Row 30 min (1,480 people) and Row 500 m (944): the same ranking, season and filter, read on 2 January 2027. */
/* Pull-up: FitnessVolt (CC BY 4.0), 10 226 logged sets of men aged 40–49, as the best single in kg of body plus added weight: 25% / 50% / 75% / 90%.
   Turned into strict reps at his own weight with the same Epley formula as the points. */
const PULL_KG = [[25, 95.6], [50, 108.2], [75, 121.6], [90, 132.1]];
const NORMS = {pullup:{unit:"reps", hi:true, get p(){ const w = lastWeight(); return w ? PULL_KG.map(([p, kg]) => [p, Math.max(1, Math.ceil((kg / w.kg - 1) * 30))]) : []; }, f:String, who:"mężczyzn 40–49 z siłowni"}, pushup:{unit:"reps", hi:true, p:[[5, 5], [25, 13], [50, 21], [75, 29], [95, 40]], f:String, who:"mężczyzn 40–49 (Cooper Institute)"}, "row-30":{unit:"m", hi:true, p:[[25, 6615], [50, 7104], [75, 7567], [90, 7892]], f:String, who:"mężczyzn 40–49 z rankingu Concept2"}, "row-500":{unit:"", hi:false, p:[[25, 107.6], [50, 98.5], [75, 91.6], [90, 85.4]], f:s => fmtTime(s), who:"mężczyzn 40–49 z rankingu Concept2"}, "row-2k":{unit:"", hi:false, mark:10, p:[[6, 571], [10, 540], [25, 491], [50, 458], [75, 429], [90, 408]], f:s => fmtTime(s), who:"mężczyzn 40–49 z rankingu Concept2"}};
const COOPER = `<p class="note src"><a href="https://fitnessnorms.com/strength/cooper-push-ups/" target="_blank" rel="noopener">Cooper Institute, mężczyźni 40–49</a></p>`;
const c2 = d => `<p class="note src"><a href="https://log.concept2.com/rankings/2026/rower/${d}?age=40-49&amp;gender=M" target="_blank" rel="noopener">Ranking Concept2, mężczyźni 40–49</a></p>`;
// Between the published points the place on the curve is read on a straight line; outside them the line goes on, and the label only says "under" the first or "over" the last of them.
function normHtml(id, now, top, yr){
  const n = NORMS[id], P = n.p, src = id === "pullup" ? srcLink() : id === "pushup" ? COOPER : c2({"row-30":30, "row-500":500}[id] || 2000);
  if (!P.length) return worldBox(id, curveSvg("Brak wagi"), `<button class="lnk" data-act="go" data-v="settings">Wpisz wagę</button>, żeby się porównać`, src, " wd-load");
  const lo = P[0][0], hi = P[P.length - 1][0], q = P.map(([p, v]) => [zOf(p), n.hi ? v : -v]), z = v0 => { const v = n.hi ? v0 : -v0; let i = q.findIndex(a => v < a[1]); i = i < 0 ? q.length - 1 : Math.max(1, i); const [a, b] = [q[i - 1], q[i]]; return a[0] + (v - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); };
  const t = v => { const s = z(v); return s < zOf(lo) ? "<" + lo + "%" : s > zOf(hi) ? ">" + hi + "%" : Math.round(phi(s) * 100) + "%"; }, has = now != null, marks = P.filter(q => q[0] >= (n.mark || 0)).map(([p, v]) => [p, n.f(v)]);
  return worldBox(id, curveSvg((has ? "Lepszy niż " + t(now) + " " + n.who + ". " : "") + "Progi: " + marks.map(m => m[0] + "% od " + m[1]).join(", "), {z:has ? z(now) : null, now:has ? t(now) : "", t:marks, unit:n.unit, scr:{u:n.unit || "time", b:[lo, hi], m:has ? [z(now), n.hi ? now : -now] : null, q:scrNodes(q, has ? [z(now), n.hi ? now : -now] : null)}, old:top && top !== now ? {z:Math.min(2.4, z(top)), t:yr + ", " + t(top)} : null}), "", src);
}
function worldHtml(id){
  const {now, top} = peakOf(id); if (!now) return "";
  if (!lastWeight()) return worldBox(id, curveSvg("Brak wagi"), `<button class="lnk" data-act="go" data-v="settings">Wpisz wagę</button>, żeby się porównać`, srcLink(), " wd-load");
  const w = World.get(id, now, top);
  if (!w) return World.fail[id] ? worldBox(id, curveSvg("Brak danych"), `Brak połączenia. <button class="lnk" data-act="world-retry" data-ex="${id}">Spróbuj ponownie</button>`, srcLink(), " wd-load") : worldBox(id, curveSvg("Pobieram dane"), "", srcLink(), " wd-load");
  return worldBox(id, curveSvg(`Dziś lepszy niż ${Math.round(w.now)}% mężczyzn w tym wieku i wadze. Progi: ${w.s.t.map(q => q[0] + "% od " + q[1] + " kg").join(", ")}`, {z:zOf(w.now), now:Math.round(w.now) + "%", t:w.s.t, unit:"kg × 1", scr:{u:"kg", m:[zOf(w.now), now.v], q:scrNodes(w.s.t.map(([p, kg]) => [zOf(p), kg]), [zOf(w.now), now.v])}, old:w.top != null && w.top > w.now ? {z:zOf(w.top), t:top.d.slice(0, 4) + ", " + Math.round(w.top) + "%"} : null}), "", srcLink());
}
