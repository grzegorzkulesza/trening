"use strict";
/* Winter, until 10 January 2027: sparse snow behind the three main screens. A finger drags the air with it;
   snow gathers on the main button and on the tab bar, and falls off when touched.
   After WINTER_END nothing here runs. Off with "Ogranicz ruch" on the phone. */
const WINTER_END = "2027-01-10";
const Winter = (() => {
  const on = () => today() < WINTER_END && today() >= "2026-12-01" && !calm() && S.loaded && TAB_VIEWS.includes(S.view) && document.visibilityState === "visible";
  const LEDGES = [".home-go .btn", ".tabs"], CELL = 4, MAX = 7;
  let back, front, W = 0, H = 0, raf = 0, t0 = 0, wind = 0, flakes = [], bits = [], finger = null;
  // Settled snow is drawn inside the thing it lies on, not on a layer above it: when iOS drags or bounces the page, both move as one.
  const DEEP = 16, caps = {};   // selector → its canvas
  function cap(q, e, w){
    let c = caps[q]; if (!c){ c = caps[q] = document.createElement("canvas"); c.className = "snowcap"; c.setAttribute("aria-hidden", "true"); }
    if (c.parentNode !== e) e.append(c);   // the screen was redrawn
    const d = Math.min(3, devicePixelRatio || 1), W2 = Math.round(w * d); if (c.width !== W2){ c.width = W2; c.height = DEEP * d; }
    const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, DEEP); return g;
  }
  const heaps = {};   // selector → heights along its top edge; kept while he moves between screens
  const rnd = (a, b) => a + Math.random() * (b - a);
  function flake(top){ const z = Math.random(), star = Math.random() < .16;   // z: nearness; a few are drawn as crystals
    return {x:rnd(0, W), y:top ? -12 : rnd(0, H), star, r:star ? rnd(4.5, 7) : .8 + z * 1.6, v:14 + z * 22 + (star ? 6 : 0), a:star ? .5 : .25 + z * .45, p:rnd(0, 6.3), vx:0, vy:0, w:rnd(-.5, .5), s:rnd(0, 6.3)}; }
  function size(){
    const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    [back, front].forEach(c => { c.width = W * d; c.height = H * d; c.getContext("2d").setTransform(d, 0, 0, d, 0, 0); });
    flakes = Array.from({length:Math.round(W * H / 7500)}, () => flake());
  }
  function mount(){
    [back, front] = ["w-back", "w-front"].map(k => { const c = document.createElement("canvas"); c.className = "winter " + k; c.setAttribute("aria-hidden", "true"); document.body.append(c); return c; });
    document.documentElement.classList.add("winter-on"); size();
  }
  function ledges(){
    return LEDGES.map(q => { const e = document.querySelector("#app " + q); if (!e) return null;
      const r = e.getBoundingClientRect(), n = Math.max(4, Math.floor(r.width / CELL)); let h = heaps[q];
      if (!h || Math.abs(h.length - n) > 8)   /* a pressed button shrinks a little: same snow */ h = heaps[q] = Array.from({length:n}, (_, i) => Math.max(0, 1.6 + Math.sin(i * .21 + q.length) * 1.1 + Math.sin(i * .07) * .9) * Math.min(1, i / 4, (n - 1 - i) / 4));
      return {q, e, x:r.left, y:r.top, w:r.width, h}; }).filter(Boolean);
  }
  // Knock the snow off around a point.
  function shake(L, x, reach){
    const n = L.h.length, c = (x - L.x) / CELL;
    for (let i = 0; i < n; i++){ const k = 1 - Math.abs(i - c) / reach; if (k <= 0 || L.h[i] < .4) continue;
      if (Math.random() < .75 && bits.length < 160) bits.push({x:L.x + i * CELL, y:L.y - L.h[i], vx:rnd(-50, 50) + (i - c) * 2, vy:rnd(-110, -25) * (.4 + k), r:rnd(.9, 2.3), a:.95});
      L.h[i] *= 1 - Math.min(1, k * 1.6); }
  }
  function crystal(g, f){
    g.save(); g.translate(f.x, f.y); g.rotate(f.s); g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 6; i++){ const c = Math.cos(i * Math.PI / 3), s = Math.sin(i * Math.PI / 3), r = f.r; g.moveTo(0, 0); g.lineTo(c * r, s * r);
      const m = r * .55, e = r * .32; [-.9, .9].forEach(t => { const a = i * Math.PI / 3 + t; g.moveTo(c * m, s * m); g.lineTo(c * m + Math.cos(a) * e, s * m + Math.sin(a) * e); }); }
    g.stroke(); g.restore();
  }
  function frame(t){
    if (!on()) return stop();
    raf = requestAnimationFrame(frame);
    if (t - t0 < 30) return;                                     // about 30 frames a second is enough, and easy on the battery
    const dt = Math.min(.06, (t - t0) / 1000 || .03); t0 = t;
    if (innerWidth !== W || innerHeight !== H) size();
    const dark = document.documentElement.classList.contains("dark"), col = dark ? "#FFFFFF" : "#B4C3D3", g = back.getContext("2d"), f = front.getContext("2d"), Ls = ledges();
    g.clearRect(0, 0, W, H); f.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = f.fillStyle = col;
    wind *= Math.pow(.25, dt);
    flakes.forEach((k, i) => {
      if (finger){ const dx = k.x - finger.x, dy = k.y - finger.y, d = Math.hypot(dx, dy); if (d < 110){ const p = 1 - d / 110; k.vx += finger.vx * p * dt * 5; k.vy += finger.vy * p * dt * 5; } }
      k.vx *= Math.pow(.2, dt); k.vy *= Math.pow(.2, dt); k.p += dt * .9; k.s += k.w * dt;
      const y0 = k.y; k.x += (Math.sin(k.p) * 7 + wind * (.4 + k.a) + k.vx) * dt; k.y += (k.v + k.vy) * dt;
      for (const L of Ls){ if (k.x > L.x && k.x < L.x + L.w && y0 <= L.y && k.y >= L.y - 2){ const c = Math.floor((k.x - L.x) / CELL), edge = Math.min(1, c / 4, (L.h.length - 1 - c) / 4);
        [[-2, .3], [-1, .7], [0, 1], [1, .7], [2, .3]].forEach(([o, q]) => { if (L.h[c + o] != null) L.h[c + o] = Math.min(MAX * edge, L.h[c + o] + q * (k.star ? 1.4 : .8)); }); k.y = H + 20; break; } }
      if (k.y > H + 12 || k.y < -60) flakes[i] = k = flake(true);
      if (k.x < -10) k.x = W + 9; else if (k.x > W + 10) k.x = -9;
      g.globalAlpha = k.a; if (k.star) crystal(g, k); else { g.beginPath(); g.arc(k.x, k.y, k.r, 0, 6.3); g.fill(); }
    });
    if (finger){ finger.vx *= .8; finger.vy *= .8; }
    f.globalAlpha = 1;
    Ls.forEach(L => { const w = L.e.clientWidth || L.w, c = cap(L.q, L.e, w), n = L.h.length, step = w / (n - 1), y = DEEP - 1; c.fillStyle = col; c.beginPath(); c.moveTo(0, DEEP);
      for (let i = 0; i < n; i++){ const a = L.h[Math.max(0, i - 1)], b = L.h[i], d = L.h[Math.min(n - 1, i + 1)]; c.lineTo(i * step, y + .5 - (a + b * 2 + d) / 4); }
      c.lineTo(w, DEEP); c.closePath(); c.fill(); });
    bits = bits.filter(b => { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a -= dt * 1.1; if (b.a <= 0 || b.y > H) return false; f.globalAlpha = b.a; f.beginPath(); f.arc(b.x, b.y, b.r, 0, 6.3); f.fill(); return true; });
  }
  function stop(){ cancelAnimationFrame(raf); raf = 0; if (back) [back, front].forEach(c => c.getContext("2d").clearRect(0, 0, W, H)); Object.values(caps).forEach(c => c.remove()); if (today() >= WINTER_END && back){ back.remove(); front.remove(); back = front = null; document.documentElement.classList.remove("winter-on"); } }
  function sync(){ if (!on()) return raf ? stop() : undefined; if (!back) mount(); if (!raf){ t0 = 0; raf = requestAnimationFrame(frame); } }
  const at = e => { const p = e.touches ? e.touches[0] : e; return p ? {x:p.clientX, y:p.clientY} : null; };
  function down(e){ if (!raf) return; const p = at(e); if (!p) return; finger = {...p, vx:0, vy:0, t:performance.now()};
    if (S.sheet) return; ledges().forEach(L => { const e2 = document.querySelector("#app " + L.q).getBoundingClientRect(); if (p.x > L.x - 6 && p.x < L.x + L.w + 6 && p.y > L.y - 14 && p.y < e2.bottom) shake(L, p.x, 22); }); }
  function move(e){ if (!raf || !finger) return; const p = at(e); if (!p) return; const now = performance.now(), dt = Math.max(8, now - finger.t) / 1000, cl = v => Math.max(-900, Math.min(900, v));
    finger = {x:p.x, y:p.y, vx:cl((p.x - finger.x) / dt), vy:cl((p.y - finger.y) / dt), t:now}; wind = Math.max(-120, Math.min(120, wind + finger.vx * .03)); }
  const up = () => { finger = null; };
  if (today() < WINTER_END){
    const touch = "ontouchstart" in window, o = {passive:true, capture:true};
    addEventListener(touch ? "touchstart" : "mousedown", down, o); addEventListener(touch ? "touchmove" : "mousemove", move, o); addEventListener(touch ? "touchend" : "mouseup", up, o); addEventListener("touchcancel", up, o);
    document.addEventListener("visibilitychange", sync);
  }
  return {sync, heaps, state:() => ({raf:!!raf, n:flakes.length, bits:bits.length})};
})();
