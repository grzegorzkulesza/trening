"use strict";
/* ---------- sync with Google Sheets (Apps Script web app) ---------- */
const KEY_URL = "trening:sync:url", KEY_Q = "trening:sync:queue", KEY_PR = "trening:pending-review";
const addDays = (dateStr, n) => { const d = parseYmd(dateStr); d.setDate(d.getDate() + n); return ymd(d); };
// PM5 numbers as Claude read them from the photo: times "m:ss(.d)" to seconds, the rest to whole numbers within sane ranges.
function cleanPm5(p){
  if (!p || typeof p !== "object") return null;
  const t = v => { const m = String(v || "").match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[.,]\d)?$/); return m ? (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3] : null; };
  const n = (v, lo, hi) => { const x = Math.round(+v); return x >= lo && x <= hi ? x : null; };
  const one = q => q && typeof q === "object" ? {time:t(q.time), dist:n(q.dist, 1, 100000), split:t(q.split), spm:n(q.spm, 10, 60), hr:n(q.hr, 40, 220)} : null;
  const r = one(p); if (!r || !(r.time || r.dist)) return null;
  r.parts = (Array.isArray(p.parts) ? p.parts : []).slice(0, 30).map(one).filter(x => x && (x.time || x.dist));
  return r;
}
// Score that was only in the note or on the PM5 photo goes into the empty fields; what he typed stays.
function fillScore(s, w, pm){
  const t = scoreType(s); if (!t) return false;
  const sc = s.score || (s.score = {}), sec = v => { const m = String(v || "").match(/^(\d{1,2}):(\d{2})/); return m && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
  const int = (v, hi) => { const n = parseInt(v, 10); return n >= 0 && n <= hi ? n : null; };
  let ch = false; const set = (k, v) => { if (v != null && sc[k] == null){ sc[k] = v; ch = true; } };
  w = w && typeof w === "object" ? w : {};
  if (t.k === "amrap" || t.k === "deathby"){ set("rounds", int(w.rounds, 99)); if (w.rounds != null) set("reps", int(w.reps, 999) || 0); }
  if (t.k === "fortime" || t.k === "ftornot" || t.k === "nft"){ const v = sec(w.time); if (v){ set("time", v); if ((t.k === "ftornot" || t.k === "nft") && sc.time === v) sc.ft = true; } }
  if (t.k === "intervals"){ const ts = Array.isArray(w.times) ? w.times.map(sec) : [], cardio = (s.items || []).every(it => /^cond-/.test(exOf(it.ex).pattern));
    const parts = cardio && pm && pm.parts && pm.parts.length === t.n ? pm.parts.map(p => p.time) : [];
    for (let i = 0; i < t.n; i++) set("t" + i, ts[i] || parts[i] || null); }
  if (t.k === "steady") set("dist", int(w.dist, 30000) || (pm && pm.dist) || null);
  return ch;
}
const Sync = {
  url:null, q:new Set(), timer:null, busy:false, last:null, err:null,
  init(){
    try { this.url = localStorage.getItem(KEY_URL) || null; (JSON.parse(localStorage.getItem(KEY_Q) || "[]")).forEach(x => this.q.add(x)); } catch(e){}
    window.addEventListener("online", () => this.flush());
    document.addEventListener("visibilitychange", () => { if (document.hidden){ this.hid = Date.now(); return; }
      // The phone froze the app for a while: a request from before is dead, start it again.
      if (S.reviewing && this.ctrl && Date.now() - (this.hid || Date.now()) > 15000) this.ctrl.abort(); else { this.flush(); this.retryReview(); } });
  },
  // One request with a deadline. On a weak network a request can hang for good without an error.
  async post(body, ms){
    const c = this.ctrl = new AbortController();
    try { const j = await netJson(this.url, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify(body)}, ms, c); if (!j.ok) throw new Error(j.error || "błąd arkusza"); return j; }
    finally { if (this.ctrl === c) this.ctrl = null; }
  },
  async tries(body, ms, n){ for (let i = 1; ; i++){ try { return await this.post(body, ms); } catch(e){ if (i >= n) throw e; await sleep(1000 * i); } } },
  saveQ(){ try { localStorage.setItem(KEY_Q, JSON.stringify([...this.q])); } catch(e){} },
  queue(id){ if (!this.url) return; this.q.add(id); this.saveQ(); clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 1500); },
  row(x){
    return {session:x, items:(x.items || []).map(it => exOf(it.ex).name + " " + itemDose(it) + (it.swap ? " [zamiast " + exOf(it.swap.from).name + "]" : "")).join("; ")};
  },
  async flush(){
    if (!this.url || this.busy || !this.q.size || !navigator.onLine) return;
    this.busy = true;
    const ids = [...this.q];
    const body = {sessions: ids.filter(id => id !== "profile" && S.sessions[id] && S.sessions[id].touched).map(id => this.row(S.sessions[id])),
      reviews: ids.filter(id => id.startsWith("rv:")).map(id => S.reviews[id.slice(3)]).filter(Boolean)};
    if (ids.includes("profile")){ body.profile = S.profile; body.planText = this.planText(); }
    try {
      await this.post(body, 30000);
      ids.forEach(id => this.q.delete(id)); this.saveQ(); this.last = Date.now(); this.err = null;
    } catch(e){ this.err = "Nie udało się wysłać do arkusza. Spróbuję ponownie."; }
    this.busy = false;
    if (S.view === "settings") render();
    if (this.q.size && !this.err) this.flush();
  },
  async pull(){
    if (!this.url || !navigator.onLine) return false;
    try {
      const j = await netJson(this.url, {method:"GET"}, 30000);
      if (!j.ok) throw new Error("bad");
      let changed = false;
      for (const [id, r] of Object.entries(j.sessions || {})){
        const l = S.sessions[id];
        if (!l || (r.updatedAt || 0) > (l.updatedAt || 0)){ S.sessions[id] = r; changed = true; }
      }
      for (const [id, l] of Object.entries(S.sessions)){
        const r = (j.sessions || {})[id];
        if (l.v === 2 && l.touched && (!r || (l.updatedAt || 0) > (r.updatedAt || 0))) this.q.add(id);
      }
      if (Array.isArray(j.reviews)){
        const rv = {}; j.reviews.forEach(r => { if (r && r.id) rv[r.id] = r; });
        for (const k of this.q) if (k.startsWith("rv:") && S.reviews[k.slice(3)]) rv[k.slice(3)] = S.reviews[k.slice(3)];
        if (JSON.stringify(rv) !== JSON.stringify(S.reviews)){ S.reviews = rv; changed = true; try { localStorage.setItem("trening:reviews", JSON.stringify(rv)); } catch(e){} }
      }
      if (j.profile && (j.profile.updatedAt || 0) > (S.profile.updatedAt || 0)){ S.profile = mergeProfile(j.profile); changed = true; this.q.add("profile"); }
      else if (!j.profile || (S.profile.updatedAt || 0) > (j.profile.updatedAt || 0)) this.q.add("profile");
      this.saveQ();
      if (changed) Store.replaceAll(S.profile, S.sessions);
      nextFromReviews();
      this.last = Date.now(); this.err = null;
      this.flush();
      this.retryReview();
      return changed;
    } catch(e){ this.err = "Nie mogę połączyć się z arkuszem. Sprawdź adres i internet."; return false; }
  },
  async connect(url){
    this.url = url; try { localStorage.setItem(KEY_URL, url); } catch(e){}
    const before = this.err; await this.pull();
    if (!this.err){ Object.keys(S.sessions).forEach(id => { if (S.sessions[id].touched) this.q.add(id); }); this.q.add("profile"); this.saveQ(); this.flush(); }
    return !this.err;
  },
  pendingReview(){ try { return JSON.parse(localStorage.getItem(KEY_PR) || "null"); } catch(e){ return null; } },
  setPendingReview(p){ try { p ? localStorage.setItem(KEY_PR, JSON.stringify(p)) : localStorage.removeItem(KEY_PR); } catch(e){} },
  retryReview(){
    const p = this.pendingReview();
    if (!p || !this.url || S.reviewing) return;
    const r = S.reviews[p.id], s = S.sessions[p.id];
    if (!s || s.status !== "done" || (r && (r.title + r.text) !== p.prev)){ this.setPendingReview(null); return; }
    this.review(p.id, p.force);
  },
  async review(id, force){
    const s = S.sessions[id];
    if (!this.url || !s || S.reviewing) return;
    const redraw = () => { if (["home", "prep", "detail"].includes(S.view)) render(); };
    if (!navigator.onLine){ S.reviewErr = "Brak internetu. Ocena przyjdzie, gdy telefon złapie sieć."; redraw(); return; }
    S.reviewing = id; S.reviewErr = null; redraw();
    for (let i = 0; i < 60 && this.busy; i++) await sleep(250);
    this.busy = true; clearTimeout(this.timer);
    let got = false, relay = false, saved = false;
    try {
      const reply = openReply(s);
      if (force && s.block && !reply) Coach.undo(s);
      const photo = photoOf(id);
      const body = {sessions:[this.row(s)], review:id, force:!!force, claude:{prompt:Coach.prompt(s, force ? reviewFor(id) : null, !!photo, reply), effort:"medium", model:COACH_MODEL}};
      if (photo) body.claude.images = [{media_type:"image/jpeg", data:photo.split(",")[1]}];
      if (this.q.has("profile")){ body.profile = S.profile; body.planText = this.planText(); }
      // The result goes first, on its own and quickly: it is safe in the sheet even when the review fails.
      const save = {sessions:body.sessions}; if (body.profile){ save.profile = body.profile; save.planText = body.planText; }
      await this.tries(save, 15000, 3); saved = true;
      let j = await this.tries(body, 150000, 2);
      this.q.delete(id); if (body.profile) this.q.delete("profile");
      if (j.claude){
        relay = true;
        let out = j.claude.error ? null : Coach.parse(j.claude.text);
        const bad = out ? Coach.check(s, out) : "";
        if (bad) try {   // he gets one chance to correct what the app cannot show
          const j2 = await this.tries({sessions:[], claude:{...body.claude, prompt:body.claude.prompt + "\n\nTwoja poprzednia odpowiedź:\n" + j.claude.text + "\n\nAplikacja nie może jej użyć: " + bad + ". Popraw to i zwróć cały JSON jeszcze raz."}}, 150000, 1), o2 = j2.claude && !j2.claude.error && Coach.parse(j2.claude.text);
          if (o2) out = o2;
        } catch(e){}
        // An older sheet script drops the photo: keep it, and say so on the session.
        if (photo){ if (j.claude.img) { setPhoto(id, null); delete s.photoLost; } else s.photoLost = true; }
        if (out){
          const rv = Coach.apply(s, out, reply); got = true; S.reviews[rv.id] = rv; this.q.add("rv:" + rv.id); this.setPendingReview(null);
          try { localStorage.setItem("trening:reviews", JSON.stringify(S.reviews)); if (S.view === "prep") localStorage.setItem("trening:seen-review", rv.id); } catch(e){}
        } else S.reviewErr = j.claude.error || "Nieczytelna odpowiedź Claude (" + (j.claude.stop || "?") + ").";
        this.saveQ();
      } else {
      if (j.profile){ S.profile = mergeProfile(j.profile); Store.saveProfile(); this.q.add("profile"); }
      this.saveQ();
      if (j.review){
        got = true; S.reviews[j.review.id] = j.review; this.setPendingReview(null);
        try { localStorage.setItem("trening:reviews", JSON.stringify(S.reviews)); if (S.view === "prep") localStorage.setItem("trening:seen-review", j.review.id); } catch(e){}
      } else S.reviewErr = j.reviewError || "Claude nie odpowiedział.";
      }
      this.last = Date.now(); this.err = null;
    } catch(e){
      S.reviewErr = ["AbortError", "TypeError"].includes(e.name) && !/undefined|function|null/.test(e.message) ? (saved ? "Trener nie odpowiedział. Wynik jest już w arkuszu." : "Słaba sieć. Wynik jest zapisany w telefonie.") : "Błąd aplikacji: " + e.message;
    }
    this.busy = false; S.reviewing = null; redraw();
    if (got && !relay) { await this.pull(); redraw(); }
    else if (this.q.size) await this.flush();
    if (got) Planner.auto();
  },
  planText(){ const blk = [];
    for (let i = 0; i < 14; i++){ const date = addDays(today(), i), b = blockDay(date); if (b) blk.push(["Blok " + ddmm(date) + ": " + BLOCK_TITLE[b.type] + " · " + b.parts.map(p => p.fmt).join(" | "), blockItems(date).map(it => exOf(it.ex).name + " " + doseText(it.ex, it.load, it.reps)).join("; ")]); }
    return blk.concat(this.planText0()); },
  planText0(){ return S.profile.slots.filter(sl => sl.bb ? bbOn() : !(bbOn() && S.profile.slots.some(b => b.bb === sl.key))).map(sl => [(sl.group === "circuit" ? "Circuit " + sl.plan + ": " : sl.group === "fin" ? "Finisher (EMOM, co minutę): " : sl.group === "cond" ? "Conditioning: " : "Mobility: ") + exOf(sl.ex).name, doseText(sl.ex, sl.load, sl.reps)]); },
  disconnect(){ this.url = null; this.q.clear(); this.err = null; try { localStorage.removeItem(KEY_URL); localStorage.removeItem(KEY_Q); } catch(e){} }
};

