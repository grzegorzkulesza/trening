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
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch(this.url + path, body ? {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body), signal:c.signal} : {signal:c.signal}); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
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
function worldHtml(id){
  const {now, top} = peakOf(id); if (!now) return "";
  const box = (svg, line, cls = "") => `<section class="sec wd${cls}" id="world" data-ex="${id}"><h2 class="sec-h">Świat</h2><div class="wd-c">${svg}${line ? `<p>${line}</p>` : ""}</div>${srcLink()}</section>`;
  const X = z => 171 + z * 66, Y = z => 124 - 108 * Math.exp(-z * z / 2), line = (a, b) => [...Array(61)].map((_, i) => { const z = a + (b - a) * i / 60; return X(z).toFixed(1) + "," + Y(z).toFixed(1); }).join(" ");
  const curve = (under, over, label) => `<svg viewBox="0 0 342 168" role="img" aria-label="${label}">${under}<polyline points="${line(-2.58, 2.58)}" fill="none" style="stroke:var(--muted)" stroke-width="2"/><line x1="0" y1="124" x2="342" y2="124" style="stroke:var(--line)"/>${over}</svg>`;
  if (!lastWeight()) return box(curve("", "", "Brak wagi"), `<button class="lnk" data-act="go" data-v="settings">Wpisz wagę</button>, żeby się porównać`, " wd-load");
  const w = World.get(id, now, top);
  if (!w) return World.fail[id] ? box(curve("", "", "Brak danych"), `Brak połączenia. <button class="lnk" data-act="world-retry" data-ex="${id}">Spróbuj ponownie</button>`, " wd-load") : box(curve("", "", "Pobieram dane"), "", " wd-load");
  const z = zOf(w.now), x = X(z).toFixed(1), nx = w.s.t.find(q => q[0] > w.now), old = w.top != null && w.top > w.now ? zOf(w.top) : null, yr = top.d.slice(0, 4);
  return box(curve(`<polygon points="${X(-2.58).toFixed(1)},124 ${line(-2.58, z)} ${x},124" style="fill:var(--acc)" opacity=".35"/>`, `
      ${w.s.t.map(([p, kg]) => { const q = X(zOf(p)), on = nx && nx[0] === p; return `<line x1="${q.toFixed(1)}" y1="${Y(zOf(p)).toFixed(1)}" x2="${q.toFixed(1)}" y2="130" style="stroke:var(--rule)" stroke-dasharray="3 3"/><text x="${q.toFixed(1)}" y="146" text-anchor="middle" class="wd-p">${p}%</text><text x="${q.toFixed(1)}" y="164" text-anchor="middle" class="wd-k${on ? " on" : ""}">${kg}</text>`; }).join("")}<text x="342" y="164" text-anchor="end">kg × 1</text>
      ${old != null ? `<circle cx="${X(old).toFixed(1)}" cy="${Y(old).toFixed(1)}" r="6" style="fill:var(--bg);stroke:var(--ink)" stroke-width="2"/><text x="${(X(old) - 12).toFixed(1)}" y="${(Y(old) - 4).toFixed(1)}" text-anchor="end" class="wd-o">${yr}, ${Math.round(w.top)}%</text>` : ""}
      <line x1="${x}" y1="${Y(z).toFixed(1)}" x2="${x}" y2="124" style="stroke:var(--acc)" stroke-width="2"/><circle cx="${x}" cy="${Y(z).toFixed(1)}" r="7" style="fill:var(--acc)"/><text x="${(X(z) - 13).toFixed(1)}" y="${(Y(z) - 4).toFixed(1)}" text-anchor="end" class="wd-now">${Math.round(w.now)}%</text>`, `Dziś lepszy niż ${Math.round(w.now)}%${old != null ? ", w " + yr + " roku " + Math.round(w.top) + "%" : ""}. Progi: ${w.s.t.map(q => q[0] + "% od " + q[1] + " kg").join(", ")}`), "");
}
