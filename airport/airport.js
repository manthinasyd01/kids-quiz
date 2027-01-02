/* Kids Quiz House airport: pack a suitcase, get on a plane, pick a country and go there. Visit its famous places, eat there, and try (or make) ice creams from all over the world.
   Free play: nothing is scored, priced, locked, timed or counted. Everything a child makes is kept under S.trip. Photos stay on this device. */
import {T, Bits, pick, clamp, everybody, Walker, RAINBOW, makePerson, bodyOf, newPiece, slotOf} from "./parts.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {makeSounds} from "../3d/kit.js";
import {LANDS} from "./lands.js";

const I = (d) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  back: I(`<path d="M20 6 10 16l10 10"/>`), plane: I(`<path d="M28 5c-2-2-5-1-7 1l-4 4L6 7 4 9l9 5-5 5H4l-1 2 5 3 3 5 2-1v-4l5-5 5 9 2-2-3-11 4-4c2-2 4-5 2-7z" fill="currentColor" stroke="none"/>`),
  camera: I(`<rect x="3" y="9" width="26" height="18" rx="4" fill="#fff"/><circle cx="16" cy="18" r="5.500" fill="#7fd0ff"/><path d="M11 9l2-4h6l2 4"/>`), photos: I(`<rect x="7" y="4" width="21" height="18" rx="3" fill="#fff"/><path d="M4 10v15a3 3 0 0 0 3 3h16" /><path d="m10 19 5-6 4 4 3-3 3 5" stroke="#2bb673"/>`),
  bell: I(`<path d="M16 5a8 8 0 0 0-8 8v6l-2 4h20l-2-4v-6a8 8 0 0 0-8-8z" fill="#ffc531"/><path d="M13 27h6"/>`), type: I(`<rect x="3" y="8" width="26" height="17" rx="4" fill="#fff"/><path d="M8 14h1M13 14h1M18 14h1M23 14h1M10 20h12"/>`), globe: I(`<circle cx="16" cy="16" r="12" fill="#7fd0ff"/><path d="M9 9c4 0 5 3 3 5s-1 4-4 4M19 5c-1 4 5 3 4 8s-5 3-4 8 2 3 1 5" stroke="#2bb673"/>`), out: I(`<path d="M5 16h17M15 9l7 7-7 7"/>`),
};
const LABEL = {hall: "The airport hall, with the plane outside the window", case: "An open suitcase", globe: "A spinning globe with a flag for each country", plane: "Inside the plane", land: "A street in another country", eat: "A table in a restaurant", ice: "The ice cream shop"};
let now = null;
export function open(box, kit) {
  if (!document.getElementById("air-css")) { const l = document.createElement("link"); l.id = "air-css"; l.rel = "stylesheet"; l.href = new URL("./airport.css", import.meta.url).href; document.head.append(l); }
  if (!canDo3D()) { box.innerHTML = `<div class="air-none">This place needs a newer iPad or browser to draw it. Everything else in My World still works.</div>`; return; }
  close(); now = new Trip(box, kit); if (typeof window !== "undefined") window.KQAir = {close, now: () => now}; return now;
}
export function close() { if (now) { const n = now; now = null; n.end(); } }
const HEX = (c, d) => /^#[0-9a-f]{6}$/i.test(c || "") ? c : d;

class Trip {
  constructor(box, kit) {
    this.kit = kit; this.box = box; this.calm = kit.calm; this.tw = []; this.t = 0; this.cam = {}; this.jobs = [];
    const S = kit.S, p = S.trip && typeof S.trip === "object" && !Array.isArray(S.trip) ? S.trip : {}; this.p = S.trip = p; p.v = 1; p.who = Array.isArray(p.who) ? p.who.map(String).slice(0, 3) : []; p.been = Array.isArray(p.been) ? p.been.filter((k) => LANDS.some((l) => l.id === k)) : []; p.ice = Array.isArray(p.ice) ? p.ice.filter((i) => i && typeof i === "object").slice(0, 12) : [];
    const b = p.bag && typeof p.bag === "object" ? p.bag : {}; p.bag = {c: HEX(b.c, "#ff7ab8"), p: String(b.p || "plain"), k: Array.isArray(b.k) ? b.k.map(String).slice(0, 18) : [], st: Array.isArray(b.st) ? b.st.map(String).slice(0, 8) : []}; p.pl = HEX(p.pl, "#ff7ab8");
    this.api = {chars: S.chars || [], friends: kit.friends || [], people: () => S.people || [], face: (c) => kit.charSvg(c, "face")}; this.data = {people: (S.cook && S.cook.people) || []};
    this.snd = makeSounds({tone: (...a) => kit.tone(...a), audio: () => this.audio()});
    box.innerHTML = `<div class="air"><div class="air-stage"><div class="air-top"><button type="button" class="air-back" data-a="back" hidden></button><span></span><div class="air-side"></div></div><div class="air-say off" role="status"></div><div class="air-acts"></div><div class="air-list" role="group" aria-label="People and things to touch"></div><div class="air-shot off" hidden></div><div class="air-veil"></div></div><div class="air-tray"></div><div class="air-sheet" hidden></div></div>`;
    this.root = box.firstElementChild; const q = this.q = (s) => this.root.querySelector(s); this.host = q(".air-stage"); this.trayBox = q(".air-tray"); this.acts = q(".air-acts"); this.sayBox = q(".air-say"); this.side = q(".air-side"); this.backBtn = q(".air-back"); this.sheet = q(".air-sheet"); this.veil = q(".air-veil"); this.list = q(".air-list"); this.listKey = "";
    this.root.addEventListener("keydown", (e) => { if (e.key === "Escape" && !this.sheet.hidden) { e.preventDefault(); const x = this.sheet.querySelector(".air-x[data-shut]"); x && x.click(); } });
    const st = this.st = this.stage = new Stage(this.host, {calm: this.calm, onLost: () => { if (now === this && kit.alive()) { close(); open(box, kit); } }}); st.r.shadowMap.autoUpdate = false; st.canvas.setAttribute("role", "img"); this.camera = st.camera = new T.PerspectiveCamera(30, 1.4, .2, 260);
    this.backBtn.onclick = () => { this.snd.tap(); this.backFn && this.backFn(); };
    st.canvas.addEventListener("pointerdown", (e) => this.down(e)); this.move = (e) => this.onMove(e); this.up = (e) => this.onUp(e); document.addEventListener("pointermove", this.move, {passive: false}); document.addEventListener("pointerup", this.up); document.addEventListener("pointercancel", this.up);
    this.resize = () => this.fit(); addEventListener("resize", this.resize); if (typeof ResizeObserver !== "undefined") { this.ro = new ResizeObserver(() => { const r = this.host.getBoundingClientRect(); if (Math.abs(r.width - st.W) > 1 || Math.abs(r.height - st.H) > 1) this.sized(); }); this.ro.observe(this.host); }
    this.fit(); st.start((dt) => this.frame(dt)); this.ready = this.go("hall");
  }
  audio() { if (!this.kit.S.settings || this.kit.S.settings.sounds === false) return null; try { const A = window.AudioContext || window.webkitAudioContext; this.ac = this.ac || (A && new A()); if (this.ac && this.ac.state === "suspended") this.ac.resume(); return this.ac || null; } catch (e) { return null; } }
  alive() { return now === this && this.kit.alive(); }
  end() { this.over = true; this.kit.hush(); this.snd.release(); clearTimeout(this.sayT); clearTimeout(this.shotT); removeEventListener("resize", this.resize); this.ro && this.ro.disconnect(); document.removeEventListener("pointermove", this.move); document.removeEventListener("pointerup", this.up); document.removeEventListener("pointercancel", this.up); if (this.at) this.at.end(); this.at = null; if (this.ac) { try { this.ac.close(); } catch (e) {} } this.kit.save(); this.st.end(); if (this.root.isConnected) this.root.remove(); }
  shade() { this.st.r.shadowMap.needsUpdate = true; }
  save() { this.kit.save(); }
  /* ---------- everybody who can come */
  all() { return everybody(this); }
  crew() { const all = this.all(), own = this.p.who.map((id) => all.find((o) => String(o.id) === id)).filter(Boolean); if (!own.length) own.push(all[0]); return own.slice(0, 3); }
  party(x = 0, z = 0) { return this.crew().map((o, i) => this.walker(o, x + [0, -.95, .95][i], z - (i ? .35 : 0))); }
  /* what somebody is wearing on this trip: their own clothes, and anything they took out of the suitcase */
  dressed(o) { const b = bodyOf(o), w = (this.on2 = this.on2 || {})[o.id]; if (!w) return b; const wear = {...(b.wear || {})}; for (const [k, id, c, p] of w) { const q = newPiece(k, id); if (c) q.c = c; if (p) q.p = p; const s = slotOf(k, id); if (s === "dress") { delete wear.top; delete wear.bottom; } if (s === "top" || s === "bottom") { if (wear.dress) { delete wear.dress; if (s === "top") wear.bottom = newPiece("bottom", "jeans"); else wear.top = newPiece("top", "tee"); } } wear[s] = q; } return {...b, wear}; }
  putOn(w, list) { const m = this.on2 = this.on2 || {}, had = m[w.id] || []; m[w.id] = [...had, ...list].slice(-12); w.change(this.dressed(w.o)); }
  takeOff(w) { if (this.on2) delete this.on2[w.id]; w.change(this.dressed(w.o)); }
  walker(o, x, z) { return new Walker(this, o, x, z); }
  /* ---------- going from one part of the trip to the next */
  async go(name, arg) {
    const run = this.run = (this.run || 0) + 1; this.kit.hush(); this.veil.classList.add("on"); if (this.at) await new Promise((r) => setTimeout(r, this.calm ? 0 : 230)); if (this.over || run !== this.run) return;
    if (this.at) { this.at.end(); this.at = null; } this.tw = []; this.jobs = []; this.free3(); this.sheetOff(); this.tray([]); this.act([]); this.sides([]); this.back(null); this.say(""); this.q(".air-shot").hidden = true; let made;
    try { const m = await import(({hall: "./hall.js", case: "./suitcase.js", globe: "./globe.js", plane: "./plane.js", land: "./land.js", eat: "./eat.js", ice: "./ice.js"})[name]); if (this.over || run !== this.run) return; made = await m.make(this, arg); }
    catch (e) { if (this.over || run !== this.run) return; if (typeof console !== "undefined") console.warn("airport", e); this.veil.classList.remove("on"); this.say("That didn't open. Check the internet, then try again.", 0); this.act([{n: "Try again", main: 1, tap: () => this.go(name, arg)}, name === "hall" ? null : {n: "Back to the airport", tap: () => this.go("hall")}]); return; }
    if (this.over || run !== this.run) { made.end(); return; } this.at = made; this.label(made.label || LABEL[name]); this.st.scene = made.scene; this.host.style.background = made.sky || "linear-gradient(#8fd3ff,#e9f7ff)"; this.cam.pos = null; made.start && made.start(); this.view(); this.st.r.shadowMap.needsUpdate = true; this.veil.classList.remove("on"); return made;
  }
  free3() { this.bits = this.dust = null; }
  /* ---------- for keyboards, switches and screen readers.
     label: what the picture shows. listSoon: everything in the picture that can be touched, as buttons that show up when they are reached. hold: after buttons are redrawn, the same one (or the main one) has the focus again. */
  label(t) { this.st.canvas.setAttribute("aria-label", t || ""); }
  listSoon() { if (this.listT) return; this.listT = setTimeout(() => { this.listT = 0; if (this.over) return; const l = (this.at && this.at.touches && !this.riding ? this.at.touches() : []).filter(Boolean), key = l.map((q) => q.n).join("|"); this.listNow = l; if (key === this.listKey) return; this.hold(this.list); this.listKey = key; this.list.innerHTML = ""; l.forEach((q, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "air-pill"; e.dataset.k = "do" + i; e.textContent = q.n; e.onclick = () => { const now2 = this.listNow[i]; now2 && now2.tap(); this.listSoon(); }; this.list.append(e); }); }, 60); }
  hold(box) { const e = document.activeElement; if (!e || e === document.body || !box.contains(e)) return; const k = e.dataset.k || ""; if (!this.held) setTimeout(() => this.refocus(), 90); this.held = {k, box}; }
  refocus() { const h = this.held; this.held = null; const e = document.activeElement; if (this.over || !h || (e && e !== document.body && e.isConnected) || !this.sheet.hidden) return; const ok = (b) => b && !b.hidden, all = [...this.root.querySelectorAll(".air-tray button,.air-acts button,.air-side button,.air-list button")], to = all.find((b) => b.dataset.k === h.k) || this.acts.querySelector("button.main") || this.acts.querySelector("button") || this.trayBox.querySelector("button") || (ok(this.backBtn) ? this.backBtn : null); if (to) to.focus({preventScroll: true}); else { this.held = h; setTimeout(() => this.refocus(), 400); } }
  /* ---------- the bits of screen round the picture */
  say(t, secs = 3.4, aloud = true) { clearTimeout(this.sayT); if (t) this.sayBox.textContent = t; this.sayBox.classList.toggle("off", !t); if (t && secs) this.sayT = setTimeout(() => this.sayBox.classList.add("off"), secs * 1000); if (t && aloud) this.kit.speak(t); }
  back(n, fn) { if (!n && document.activeElement === this.backBtn) this.hold(this.root); this.backBtn.hidden = !n; this.backFn = fn; if (n) this.backBtn.innerHTML = `${ICON.back}${this.kit.esc(n)}`; }
  sides(l) { this.hold(this.side); this.listSoon(); this.side.innerHTML = ""; for (const b of l.filter(Boolean)) { const e = document.createElement("button"); e.type = "button"; e.className = "air-pill"; e.innerHTML = `${b.icon || ""}<span>${this.kit.esc(b.n)}</span>`; e.dataset.k = b.k || b.n; e.onclick = () => { this.snd.tap(); b.tap(e); }; this.side.append(e); } }
  act(l) { this.hold(this.acts); this.listSoon(); this.acts.innerHTML = ""; for (const b of l.filter(Boolean)) { const e = document.createElement("button"); e.type = "button"; e.className = b.main ? "main" : ""; e.dataset.k = b.k || b.n; e.innerHTML = `${b.icon || ""}<span>${this.kit.esc(b.n)}</span>`; e.onclick = () => { this.snd.tap(); b.tap(e); }; this.acts.append(e); } }
  /* pictures to tap. it: {n: words, pic: html, or model: () => 3D thing, on, tap, dab: colour, head: "Title"} */
  tray(l, keep) {
    const x = keep ? this.trayBox.scrollLeft : 0; this.hold(this.trayBox); this.listSoon(); this.trayBox.innerHTML = ""; this.jobs = []; for (const it of l.filter(Boolean)) this.trayBox.append(this.card(it)); this.trayBox.scrollLeft = x; if (!keep) this.sizeSoon(); }
  sizeSoon() { const r = this.host.getBoundingClientRect(); if (Math.abs(r.height - this.st.H) > 1 || Math.abs(r.width - this.st.W) > 1) this.sized(); }
  card(it) {
    if (it.head) { const h = document.createElement("h4"); h.setAttribute("aria-level", "3"); h.textContent = it.head; return h; } const e = document.createElement("button"); e.type = "button"; e.dataset.k = it.k || it.n; e.className = "air-card" + (it.dab ? " dab" : "") + (it.wide ? " wide" : "") + (it.hot ? " hot" : ""); if (it.on !== undefined) e.setAttribute("aria-pressed", String(!!it.on)); if (it.dab) { e.setAttribute("aria-label", it.n); e.innerHTML = `<span style="background:${it.dab === "rainbow" ? "conic-gradient(#ff5c7a,#ffd23f,#3ccf7e,#2fa8ee,#8a63ff,#ff5c7a)" : it.dab}"></span>`; } else { e.innerHTML = `<span class="pic${it.flag ? " flag" : ""}">${it.pic || "<i></i>"}</span><span>${this.kit.esc(it.n)}</span>`; if (it.model) { const got = this.st.icons[it.pk || it.n]; if (got) e.firstChild.innerHTML = `<img alt="" src="${got}">`; else this.jobs.push(() => { if (e.isConnected) e.firstChild.innerHTML = `<img alt="" src="${this.icon(it.pk || it.n, it.model, it.rot)}">`; }); } }
    e.onclick = () => { this.snd.tap(); it.tap(e); }; it.el = e; return e;
  }
  icon(k, make, rot = [.35, -.45, 0], n = 164) { return this.st.icon(k, make, rot, n); }
  face(o) { return o.kind === "ch" ? this.kit.charSvg(o.c, "face") : null; }
  whoCard(o, on, tap) { return {n: o.name, k: "w" + o.id, on, tap, ...(o.kind === "ch" ? {pic: this.face(o)} : {pk: "hd-" + o.id, rot: [0, .15, 0], model: () => this.headOf(o)})}; }
  headOf(o) { const f = makePerson(bodyOf(o), {shadow: false, calm: true}); f.update(.05); const q = new T.Group(); q.add(f.J.head); f.J.head.position.set(0, 0, 0); return q; }
  sheetOn(title, fill, done = "Done", fn) { const e0 = document.activeElement; this.from = e0 && this.root.contains(e0) ? {k: e0.dataset.k || "", box: this.root} : null; this.sheet.hidden = false; this.sheet.setAttribute("role", "dialog"); this.sheet.setAttribute("aria-modal", "true"); this.sheet.setAttribute("aria-label", title); this.host.inert = this.trayBox.inert = true; this.sheet.innerHTML = `<header><h3 tabindex="-1"></h3><button type="button" class="air-x" data-shut="1">${done}</button></header>`; this.sheet.querySelector("h3").textContent = title; const b = document.createElement("div"); this.sheet.append(b); this.sheet.querySelector(".air-x").onclick = () => { this.snd.tap(); this.sheetOff(); fn && fn(); }; fill(b); if (!this.sheet.contains(document.activeElement)) this.sheet.querySelector("h3").focus({preventScroll: true}); this.sheet.scrollTop = 0; }
  sheetOff() { const was = !this.sheet.hidden; this.sheet.hidden = true; this.sheet.innerHTML = ""; this.host.inert = this.trayBox.inert = false; if (was && this.from) { this.held = this.from; this.from = null; setTimeout(() => this.refocus(), 90); } }
  /* ---------- size and camera */
  fit() { if (this.over) return; const r = this.root.getBoundingClientRect(), bar = (document.getElementById("tabs") || {}).offsetHeight || 0; this.root.style.height = Math.round(clamp(innerHeight - Math.max(0, r.top + (window.scrollY || 0)) - bar - 18, 470, 940)) + "px"; this.sized(); }
  sized() { this.st.size(); this.view(); }
  view() { if (!this.at || !this.at.view) return; const st = this.st, v = this.at.view(st.W / st.H); st.free = {x: 0, y: v.top ?? 58, w: st.W, h: Math.max(110, st.H - (v.top ?? 58) - (v.low ?? 60))}; this.camera.fov !== (v.fov || 30) && (this.camera.fov = v.fov || 30, this.camera.updateProjectionMatrix()); this.cam.to = st.frame(this.camera, v.look, v.dir, v.need); this.cam.k = v.k || 5; if (v.snap) this.cam.pos = null; }
  /* ---------- every frame */
  tween(len, fn, done, wait = 0) { if (this.calm) len = Math.min(len, .01); const w = {t: -wait, len, fn, done}; this.tw.push(w); return w; }
  after(secs, fn) { return this.tween(.001, null, fn, secs); }
  frame(dt) {
    if (!this.alive()) { if (now === this && !this.kit.alive()) close(); return; } const at = this.at; if (!at) { this.st.scene = this.st.scene || new T.Scene(); return; } this.t += dt;
    for (const w of [...this.tw]) { w.t += dt; if (w.t < 0) continue; const q = Math.min(1, w.t / w.len); let bad = false; if (w.fn) try { w.fn(q, dt); } catch (e) { bad = true; setTimeout(() => { throw e; }); } if (q >= 1 || bad) { const i = this.tw.indexOf(w); if (i >= 0) this.tw.splice(i, 1); w.done && w.done(); } if (this.at !== at) return; }
    at.step && at.step(dt, this.t); if (this.at !== at) return;
    const to = this.cam.to, c = this.camera; if (to) { if (!this.cam.pos) { this.cam.pos = to.pos.clone(); this.cam.look = to.look.clone(); } else { const k = this.calm ? 1 : 1 - Math.exp(-dt * this.cam.k); this.cam.pos.lerp(to.pos, k); this.cam.look.lerp(to.look, k); } c.position.copy(this.cam.pos); c.lookAt(this.cam.look); c.updateMatrixWorld(); }
    this.bits && this.bits.step(dt); if (this.jobs.length && !this.finger) { this.jobs.shift()(); }
  }
  burst(p, n = 14, cols = RAINBOW, o = {}) { if (!this.at) return; if (!this.bits) this.bits = new Bits(this.at.scene, new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({color: "#ffffff"}), 220); const k = o.k || 1; if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (.5 + Math.random()) * (o.v || 1.5) * k; this.bits.add({x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * v, vy: (o.up ?? 2) * k * (.5 + Math.random() * .7), vz: Math.sin(a) * v * .6, g: (o.g ?? -5) * k, s: (o.s || .05) * k * (.6 + Math.random() * .7), life: o.life || 1.1, c: pick(cols), spin: 3}); } }
  /* ---------- touch */
  pt(e) { const b = this.st.canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  down(e) { e.preventDefault(); if (this.finger || !this.at) return; const [x, y] = this.pt(e); this.finger = {id: e.pointerId, x, y, x0: x, y0: y, moved: false}; this.at.down && this.at.down(x, y); }
  onMove(e) { const f = this.finger; if (!f || f.id !== e.pointerId || !this.at) return; e.preventDefault && e.preventDefault(); const [x, y] = this.pt(e); if (!f.moved && Math.hypot(x - f.x0, y - f.y0) > 9) f.moved = true; if (f.moved && this.at.drag) this.at.drag(x - f.x, y - f.y, x, y); f.x = x; f.y = y; }
  onUp(e) { const f = this.finger; if (!f || f.id !== e.pointerId) return; this.finger = null; if (!this.at || this.over) return; const [x, y] = this.pt(e); if (f.moved) this.at.drop && this.at.drop(x, y); else if (e.type === "pointerup") this.at.tap && this.at.tap(x, y); }
  /* what is under the finger: the nearest thing with a name tag (userData.hit) */
  hitTag(x, y, list) { const h = this.st.aim(x, y).intersectObjects(list, true).filter((q) => { for (let p = q.object; p; p = p.parent) if (!p.visible) return false; return true; })[0]; if (!h) return null; let o = h.object; while (o && !o.userData.hit) o = o.parent; return o ? {hit: o.userData.hit, o, p: h.point} : null; }
  /* ---------- photos: kept only on this device, a small picture each */
  key() { return "kqhTrips:" + String((this.kit.P && (this.kit.P.id || this.kit.P.name)) || "me"); }
  photos() { try { const l = JSON.parse(localStorage.getItem(this.key())); return Array.isArray(l) ? l.filter((p) => p && /^data:image\/jpeg;base64,[\w+/=]+$/.test(p.u || "")) : []; } catch (e) { return []; } }
  keepPhotos(l) { for (let n = Math.min(12, l.length); n >= 0; n--) { try { localStorage.setItem(this.key(), JSON.stringify(l.slice(0, n))); return true; } catch (e) {} } return false; }
  photo(name) {
    const st = this.st, W = 460, H = 345, c = document.createElement("canvas"); c.width = W; c.height = H; st.r.render(st.scene, st.camera); const x = c.getContext("2d"), cols = (this.host.style.background.match(/#[0-9a-f]{6}|rgb\([^)]*\)/gi) || ["#8fd3ff", "#e9f7ff"]), g = x.createLinearGradient(0, 0, 0, H); cols.forEach((q, i) => g.addColorStop(cols.length > 1 ? i / (cols.length - 1) : 0, q)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const k = st.canvas.width / st.W, f = st.free, r = W / H, w = Math.min(f.w, f.h * r), h = w / r; x.drawImage(st.canvas, (f.x + (f.w - w) / 2) * k, (f.y + (f.h - h) / 2) * k, w * k, h * k, 0, 0, W, H); const u = c.toDataURL("image/jpeg", .72); this.keepPhotos([{u, n: name}, ...this.photos()]);
    const s = this.q(".air-shot"); s.innerHTML = `<img alt="" src="${u}"><span></span>`; s.lastChild.textContent = name; s.hidden = false; requestAnimationFrame(() => s.classList.remove("off")); s.classList.remove("off"); this.snd.clip(); this.snd.hiss(.12, 3000, .1); clearTimeout(this.shotT); this.shotT = setTimeout(() => { s.classList.add("off"); setTimeout(() => { s.hidden = true; }, 320); }, 2600); return u;
  }
  album() {
    const draw = (b) => { const l = this.photos(); b.innerHTML = l.length ? `<div class="air-grid photos"></div>` : `<p class="air-note">Take a photo on your trip and it goes in here.</p>`; l.forEach((p, i) => { const d = document.createElement("div"); d.className = "air-photo"; d.innerHTML = `<img alt="" src="${p.u}"><div></div><button type="button">Throw away</button>`; d.children[1].textContent = p.n || ""; d.lastChild.setAttribute("aria-label", `Throw away the photo of ${p.n || "my trip"}`); const x = d.lastChild; x.onclick = () => { this.snd.tap(); if (x.dataset.sure) { const now2 = this.photos(); now2.splice(i, 1); this.keepPhotos(now2); draw(b); this.sheet.querySelector("h3").focus({preventScroll: true}); this.kit.speak("The photo is gone."); } else { x.dataset.sure = 1; x.textContent = "Yes, throw it away"; x.setAttribute("aria-label", "Yes, throw it away"); this.kit.speak("Throw it away?"); } }; b.firstChild.append(d); }); }; this.sheetOn("My trip photos", draw);
  }
}
