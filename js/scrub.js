"use strict";
/* ---------- Reading a chart with a finger ----------
   Tap or drag on a curve: a marker follows, and the line next to the heading says what is there and how far it is from his level today.
   The chart carries its own data in data-scr. "w": nodes [z, value] of the bell curve, m = his own node; "j": points of the line since 2015. */
const SCR = {on:null};
const scrDelta = (u, d) => { const r = u === "time" ? Math.round(d) : Math.round(Math.abs(d)) * Math.sign(d); if (!r) return "teraz"; const a = Math.abs(r); return u === "time" ? (r > 0 ? "−" : "+") + fmtTime(a) : (r > 0 ? "+" : "−") + a + (u === "kg" ? " kg" : a === 1 ? " rep" : " reps"); };
const scrVal = (u, v) => u === "time" ? fmtTime(-v) : u === "kg" ? Math.round(v) + " kg × 1" : v + (v === 1 ? " rep" : " reps");
// Nodes that rise in both directions, his own always among them, so his spot on the curve reads exactly his result.
const scrNodes = (q, m) => { const a = m ? q.filter(n => (n[0] - m[0]) * (n[1] - m[1]) > 0).concat([m]) : q.slice(); return a.sort((x, y) => x[0] - y[0]); };
const scrOut = (p, v, d) => `<b>${p}</b><span>${v}</span>${d ? `<i class="${d[0] === "+" || d[0] === "−" ? "" : "now"}">${d}</i>` : ""}`;
function scrubAt(svg, clientX){
  const box = svg.getBoundingClientRect(), X = (clientX - box.left) / box.width * 342, D = JSON.parse(svg.dataset.scr), out = svg.closest(".wd").querySelector(".scr-o");
  let g = svg.querySelector(".scr"); if (!g){ g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "scr"); svg.append(g); svg.classList.add("scr-on"); }
  const dot = (x, y) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${D.base}" class="scr-l"/><circle cx="${x}" cy="${y}" r="8" class="scr-d"/>`, f = n => n.toFixed(1);
  // Level and fat: the header above becomes that day, the date stands under the finger, fat changes in its place.
  if (D.k === "b"){
    const p = D.p.reduce((a, b) => Math.abs(b[0] - X) < Math.abs(a[0] - X) ? b : a), t = svg.querySelector("[data-t]"), x = Math.max(20, Math.min(322, p[0]));
    g.innerHTML = `${(t ? [[p[1], 122], [166, D.base]] : [[p[1], D.base]]).map(l => `<line x1="${p[0]}" y1="${l[0]}" x2="${p[0]}" y2="${l[1]}" class="scr-l"/>`).join("")}<circle cx="${p[0]}" cy="${p[1]}" r="8" class="scr-d"/>` + (p[4] == null ? "" : `<circle cx="${p[0]}" cy="${p[4]}" r="8" class="scr-d"/>`) + `<text x="${x}" y="${D.base + 22}" text-anchor="middle" class="scr-t">${p[2]}</text>`;
    if (t) t.textContent = p[5]; headLevel(p[3]); return;
  }
  if (D.k === "j"){
    const p = D.p.reduce((a, b) => Math.abs(b[0] - X) < Math.abs(a[0] - X) ? b : a);
    g.innerHTML = `<line x1="0" y1="${D.now}" x2="342" y2="${D.now}" class="scr-n"/>` + dot(p[0], p[1]); out.innerHTML = scrOut(p[2], esc(p[3]), p[4]); return;
  }
  const n = D.q, a = n[0], b = n[n.length - 1], z = Math.max(a[0], Math.min(b[0], (X - 171) / 66)), read = (t, i, j) => { let k = n.findIndex(e => t <= e[i]); k = k < 0 ? n.length - 1 : Math.max(1, k); const [p, q] = [n[k - 1], n[k]]; return p[j] + (t - p[i]) / (q[i] - p[i]) * (q[j] - p[j]); };
  const own = D.m && Math.abs(D.m[0] - z) * 66 < 5, v = own ? D.m[1] : D.u === "kg" || D.u === "reps" ? Math.max(Math.ceil(a[1] - 1e-9), Math.min(b[1], Math.round(read(z, 0, 1)))) : Math.round(read(z, 0, 1)), Z = own ? D.m[0] : Math.max(a[0], Math.min(b[0], read(v, 1, 0))), x = wX(Z);
  const pc = D.b && Z < zOf(D.b[0]) - .001 ? "<" + D.b[0] + "%" : D.b && Z > zOf(D.b[1]) + .001 ? ">" + D.b[1] + "%" : Math.round(phi(Z) * 100) + "%";
  let area = ""; if (D.m && !own){ const l = Math.min(Z, D.m[0]), h = Math.max(Z, D.m[0]); area = `<polygon points="${f(wX(l))},124 ${[...Array(31)].map((_, i) => { const t = l + (h - l) * i / 30; return f(wX(t)) + "," + f(wY(t)); }).join(" ")} ${f(wX(h))},124" class="scr-a"/>`; }
  g.innerHTML = area + dot(f(x), f(wY(Z))); out.innerHTML = scrOut(pc.replace("<", "&lt;"), scrVal(D.u, v), D.m ? scrDelta(D.u, v - D.m[1]) : "");
}
// The Progres header for a given level: animal, name, number.
function headLevel(lv){
  const h = $(".title-btn"), n = h && h.querySelector(".pr-ov"), g = groupOf(lv); if (!n || n.textContent === String(lv)) return;
  n.textContent = lv; const t = h.querySelector(".title"); if (t.textContent !== g.name){ t.textContent = g.name; h.querySelector(".badge").outerHTML = badge(g, 56); }
}
function scrubClear(but){ document.querySelectorAll("svg .scr").forEach(g => { const s = g.closest("svg"); if (s !== but){ s.closest(".wd").querySelector(".scr-o").innerHTML = ""; s.querySelectorAll("[data-t]").forEach(t => { t.textContent = t.dataset.t; }); const D = JSON.parse(s.dataset.scr); if (D.k === "b") headLevel(D.now); g.remove(); s.classList.remove("scr-on"); } }); }
document.addEventListener("pointerdown", e => {
  const svg = e.target.closest && e.target.closest("svg[data-scr]"); scrubClear(svg); if (!svg || !e.isPrimary) return;
  SCR.on = svg; try { svg.setPointerCapture(e.pointerId); } catch(_){} scrubAt(svg, e.clientX);
});
document.addEventListener("pointermove", e => { if (SCR.on && e.isPrimary && SCR.on.isConnected) scrubAt(SCR.on, e.clientX); });
// The header must not stay in the past: its chart lets go together with the finger.
document.addEventListener("pointerup", () => { if (SCR.on && JSON.parse(SCR.on.dataset.scr).k === "b") scrubClear(); SCR.on = null; });
// The finger went up or down: the page scrolls, so the reading goes away.
document.addEventListener("pointercancel", () => { if (SCR.on) scrubClear(); SCR.on = null; });
