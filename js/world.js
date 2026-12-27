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
// One curve for every exercise: now, the old peak, and what each percentile takes.
const wX = z => 171 + z * 66, wY = z => 124 - 108 * Math.exp(-z * z / 2);
function curveSvg(label, d){
  const line = (a, b) => [...Array(61)].map((_, i) => { const z = a + (b - a) * i / 60; return wX(z).toFixed(1) + "," + wY(z).toFixed(1); }).join(" "), base = `<polyline points="${line(-2.58, 2.58)}" fill="none" style="stroke:var(--muted)" stroke-width="2"/><line x1="0" y1="124" x2="342" y2="124" style="stroke:var(--line)"/>`;
  if (!d) return `<svg viewBox="0 0 342 168" role="img" aria-label="${label}">${base}</svg>`;
  const z = Math.max(-2.4, Math.min(2.4, d.z)), x = wX(z).toFixed(1), y = wY(z), next = d.t.find(q => zOf(q[0]) > z), left = z > -1.8;
  return `<svg viewBox="0 0 342 168" role="img" aria-label="${label}"><polygon points="${wX(-2.58).toFixed(1)},124 ${line(-2.58, z)} ${x},124" style="fill:var(--acc)" opacity=".35"/>${base}
    ${d.t.map(([p, t]) => { const q = zOf(p), X = wX(q).toFixed(1); return `<line x1="${X}" y1="${wY(q).toFixed(1)}" x2="${X}" y2="130" style="stroke:var(--rule)" stroke-dasharray="3 3"/><text x="${X}" y="146" text-anchor="middle" class="wd-p">${p}%</text><text x="${X}" y="164" text-anchor="middle" class="wd-k${next && next[0] === p ? " on" : ""}">${t}</text>`; }).join("")}<text x="342" y="164" text-anchor="end">${d.unit}</text>
    ${d.old && d.old.z > z ? `<circle cx="${wX(d.old.z).toFixed(1)}" cy="${wY(d.old.z).toFixed(1)}" r="6" style="fill:var(--bg);stroke:var(--ink)" stroke-width="2"/><text x="${(wX(d.old.z) - 12).toFixed(1)}" y="${(wY(d.old.z) - 4).toFixed(1)}" text-anchor="end" class="wd-o">${d.old.t}</text>` : ""}
    <line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="124" style="stroke:var(--acc)" stroke-width="2"/><circle cx="${x}" cy="${y.toFixed(1)}" r="7" style="fill:var(--acc)"/><text x="${(wX(z) + (left ? -13 : 0)).toFixed(1)}" y="${(y - (left ? 4 : 16)).toFixed(1)}" text-anchor="${left ? "end" : "middle"}" class="wd-now">${d.now}</text></svg>`;
}
const worldBox = (id, svg, line, src, cls = "") => `<section class="sec wd${cls}" id="world" data-ex="${id}"><h2 class="sec-h">Świat</h2><div class="wd-c">${svg}${line ? `<p>${line}</p>` : ""}</div>${src}</section>`;
/* US Navy Physical Readiness Test, Guide 5A, men 45–49 (a public US government document): the lowest pass is the 10th percentile, Good starts at the 25th, Excellent at the 75th, Outstanding at the 90th. */
const NORMS = {pushup:{unit:"reps", hi:true, p:[[10, 21], [25, 32], [75, 52], [90, 63]], f:String}, "row-2k":{unit:"", hi:false, p:[[10, 590], [25, 560], [75, 500], [90, 470]], f:s => fmtTime(s)}};
const NAVY = `<p class="note src"><a href="https://www.mynavyhr.navy.mil/Portals/55/Support/Culture%20Resilience/Physical/Guide-5A%20Physical%20Readiness%20Test.pdf" target="_blank" rel="noopener">US Navy, mężczyźni 45–49</a></p>`;
// Between the published points the place on the curve is read on a straight line; outside them the line goes on, and the label only says "under 10%" or "over 90%".
function normHtml(id, now, top, yr){
  const n = NORMS[id], q = n.p.map(([p, v]) => [zOf(p), n.hi ? v : -v]), z = v0 => { const v = n.hi ? v0 : -v0; let i = q.findIndex(a => v < a[1]); i = i < 0 ? q.length - 1 : Math.max(1, i); const [a, b] = [q[i - 1], q[i]]; return a[0] + (v - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); };
  const t = v => { const s = z(v); return s < zOf(10) ? "<10%" : s > zOf(90) ? ">90%" : Math.round(phi(s) * 100) + "%"; }, zz = z(now);
  return worldBox(id, curveSvg("Lepszy niż " + t(now) + " mężczyzn 45–49 z US Navy", {z:zz, now:t(now), t:n.p.map(([p, v]) => [p, n.f(v)]), unit:n.unit, old:top && top !== now ? {z:Math.min(2.4, z(top)), t:yr + ", " + t(top)} : null}), "", NAVY);
}
/* No percentiles by age exist for strict pull-ups, so this is a scale of pass marks for men of 46–50.
   Polish Army, Dz.U. 2024 poz. 396, table 3: 1 rep = 15,4 points, 9 needed. US Marines, MCO 6100.13A, table 2-2: 4 reps pass, 19 score 100. */
const PULL = [[1, "Wojsko Polskie", "zalicza"], [4, "Marines", "zalicza"], [19, "Marines", "maksimum"]];
function pullHtml(now){
  const X = r => (6 + Math.min(20, r) * 16.5).toFixed(1), has = now != null, next = PULL.find(p => p[0] > (now || 0));
  const lab = ([r, who, what], i) => { const up = i === 0, a = i === 2 ? "end" : "start", x = i === 2 ? 342 : X(r), y = up ? 132 : 82; return `<line x1="${X(r)}" y1="52" x2="${X(r)}" y2="${y - 15}" style="stroke:var(--rule)" stroke-dasharray="3 3"/><text x="${x}" y="${y}" text-anchor="${a}" class="wd-k${next && next[0] === r ? " on" : ""}">${r}</text><text x="${i === 2 ? 320 : +x + 14}" y="${y}" text-anchor="${a}">${who}, ${what}</text>`; };
  const svg = `<svg viewBox="0 0 342 140" role="img" aria-label="${has ? "Twój wynik: " + now + " reps. " : ""}${PULL.map(p => p[1] + " " + p[2] + ": " + p[0]).join(", ")}"><line x1="6" y1="46" x2="336" y2="46" style="stroke:var(--line)" stroke-width="8"/>${has ? `<line x1="6" y1="46" x2="${X(now)}" y2="46" style="stroke:var(--acc)" stroke-width="8"/>` : ""}${PULL.map(lab).join("")}${PULL.map(p => `<circle cx="${X(p[0])}" cy="46" r="5" style="fill:var(--bg);stroke:var(--ink)" stroke-width="2"/>`).join("")}${has ? `<circle cx="${X(now)}" cy="46" r="8" style="fill:var(--acc)"/><text x="${X(now)}" y="26" text-anchor="${now < 1 ? "start" : "middle"}" class="wd-now">${now}</text>` : ""}</svg>`;
  return worldBox("pullup", svg, "", `<p class="note src"><a href="https://www.dziennikustaw.gov.pl/D2024000039601.pdf" target="_blank" rel="noopener">Dz.U. 2024/396</a>, <a href="https://www.fitness.marines.mil/Portals/211/Docs/PFT_CFT/PFT_CFT%20Standards/Table%202-2%20Hybrid%20Pull-up%20Push-up%20Test%20Scoring%20Tables.pdf" target="_blank" rel="noopener">US Marines</a>, mężczyźni <span style="white-space:nowrap">46–50</span></p>`);
}
function worldHtml(id){
  const {now, top} = peakOf(id); if (!now) return "";
  if (!lastWeight()) return worldBox(id, curveSvg("Brak wagi"), `<button class="lnk" data-act="go" data-v="settings">Wpisz wagę</button>, żeby się porównać`, srcLink(), " wd-load");
  const w = World.get(id, now, top);
  if (!w) return World.fail[id] ? worldBox(id, curveSvg("Brak danych"), `Brak połączenia. <button class="lnk" data-act="world-retry" data-ex="${id}">Spróbuj ponownie</button>`, srcLink(), " wd-load") : worldBox(id, curveSvg("Pobieram dane"), "", srcLink(), " wd-load");
  return worldBox(id, curveSvg(`Dziś lepszy niż ${Math.round(w.now)}% mężczyzn w tym wieku i wadze. Progi: ${w.s.t.map(q => q[0] + "% od " + q[1] + " kg").join(", ")}`, {z:zOf(w.now), now:Math.round(w.now) + "%", t:w.s.t, unit:"kg × 1", old:w.top != null && w.top > w.now ? {z:zOf(w.top), t:top.d.slice(0, 4) + ", " + Math.round(w.top) + "%"} : null}), "", srcLink());
}
