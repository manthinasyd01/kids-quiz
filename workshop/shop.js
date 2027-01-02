/* Kids Quiz House workshop: the 3D benches (rockets, bikes, electronics, machines).
   open(box, kit, kind) draws one bench into a place in My World; close() tidies everything away.
   This file is the part they all share: the stage, the tray of parts, colours, undo, the shelf of things already made, sounds and speaking.
   Each bench is its own file and only knows how its own thing is built and what it does. See README.md.
   Nothing here is counted, timed, priced or locked, and nothing a child builds can be wrong. */
import {T, mat, put, ball, rod, pill, ring, flat, soft, turned, SHAPES, COLOURS, RAINBOW, Bits, makeSounds, release} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {wrap, row, bake, mul, blend, clothTexture} from "../dressup/cloth.js";
import {makePerson, STARTERS, hairLike} from "../dressup/people.js";

const BENCHES = {rocket: () => import("./rocket.js"), bike: () => import("./bike.js"), circuit: () => import("./circuit.js"), machine: () => import("./machine.js")};
const MAX = 24;
export const lerp = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (k) => k * k * (3 - 2 * k), pick = (l) => l[Math.floor(Math.random() * l.length)], copy = (o) => JSON.parse(JSON.stringify(o));
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]));

/* ---------- colours and patterns: every bench paints with the same ones */
export const PAINTS = [["#e8392f", "Red"], ["#ff7ab8", "Pink"], ["#ff8a1f", "Orange"], ["#ffc531", "Yellow"], ["#8bd450", "Lime"], ["#2bb673", "Green"], ["#17c1b4", "Mint"], ["#7fd0ff", "Sky"], ["#1fa6e0", "Blue"], ["#2f49c8", "Navy"], ["#7b5cff", "Purple"], ["#c9a3ff", "Lilac"], ["#ffffff", "White"], ["#8d93a8", "Grey"], ["#2b2b3d", "Black"], ["#a86b3c", "Brown"], ["gold", "Gold"], ["silver", "Silver"]];
export const PATS = [["plain", "Plain"], ["stripes", "Stripes"], ["dots", "Dots"], ["stars", "Stars"], ["checks", "Squares"], ["zigzag", "Zigzag"], ["rainbow", "Rainbow"], ["hearts", "Hearts"], ["flowers", "Flowers"], ["scales", "Scales"], ["clouds", "Clouds"], ["glitter", "Sparkle"]];
const PAINT_SET = new Set(PAINTS.map((p) => p[0])), PAT_SET = new Set(PATS.map((p) => p[0]));
export const okPaint = (c, d) => PAINT_SET.has(c) ? c : d, okPat = (p) => PAT_SET.has(p) ? p : "plain";
export const hexOf = (c) => c === "gold" ? "#f5bd2e" : c === "silver" ? "#c4cddd" : c;
const secondFor = (c) => c === "#ffffff" ? "#ff8a1f" : c === "#ffc531" || c === "gold" ? "#ffffff" : c === "silver" ? "#ffffff" : ["#7fd0ff", "#c9a3ff", "#8bd450", "#ff7ab8"].includes(c) ? "#ffffff" : "#ffe08a";

/* ---------- little pictures for buttons */
export const SVG = {
  undo: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5M4.500 10H15a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  shelf: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18M3 20.500h18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M5 10V5h4v5ZM11 10l2.500-6 2.500 6ZM17 10V7h2.500v3ZM5 19.500V15h5.500v4.500ZM13 19.500a3 3 0 0 1 6 0Z" fill="currentColor"/></svg>`,
  dice: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="4.500" fill="currentColor"/><g fill="#fff"><circle cx="8" cy="8" r="1.700"/><circle cx="16" cy="8" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8" cy="16" r="1.700"/><circle cx="16" cy="16" r="1.700"/></g></svg>`,
  up: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  down: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  off: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  turn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 3.500V8h-4.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/></svg>`,
  brush: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 3.500 11 13" stroke="#a86b3c" stroke-width="3.400" stroke-linecap="round"/><path d="M11.500 12.500a3.600 3.600 0 0 0-5 .600C5 15 6.500 17 3.500 19.500c4 1.300 7.500.800 9-1.500a3.700 3.700 0 0 0-1-5.500Z" fill="#e0457b"/></svg>`,
  ear: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor"/><path d="M15 9a4 4 0 010 6M17.500 6.500a8 8 0 010 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};

/* the look of the buttons lives in shop.css, fetched the first time a bench opens */
let styled = null;
const style = () => styled || (styled = new Promise((done) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = new URL("./shop.css", import.meta.url).href; l.onload = done; l.onerror = () => { styled = null; l.remove(); done(); }; document.head.append(l); setTimeout(done, 2500); }));

/* pictures of what's on the shelf stay on this device, outside the save, so a backup stays small */
const PICS = "kqhShop";
const readPics = () => { try { return JSON.parse(localStorage.getItem(PICS)) || {}; } catch (e) { return {}; } };
const writePics = (p) => { try { localStorage.setItem(PICS, JSON.stringify(p)); } catch (e) {} };
export const lastPic = (kind, id) => readPics()[kind + ":" + id] || "";

let now = null, turn = 0, ctx = null;
export function close() { turn++; const n = now; now = null; if (n) n.end(); if (ctx) { ctx.close().catch(() => {}); ctx = null; } }
/* only while something short is half done, like a rocket on its way up */
export const busy = () => !!(now && now.going && now.bench.busy && now.bench.busy());
window.KQShop = {close, busy};
export async function open(box, kit, kind) {
  close(); const mine = turn, gone = () => mine !== turn || (kit.alive && !kit.alive());
  const [m] = await Promise.all([BENCHES[kind](), style()]); if (gone()) return null;
  if (!canDo3D()) { box.innerHTML = `<div class="ws-plain"><h1>The workshop needs a newer iPad or computer</h1><p>This one can't draw the 3D bench. Cars and robots still work here.</p></div>`; return null; }
  return now = new Shop(box, kit, kind, m.default);
}

export class Shop {
  constructor(box, kit, kind, Bench) {
    this.box = box; this.kit = kit; this.kind = kind; this.S = kit.S; this.calm = !!kit.calm; this.over = false; this.going = false; this.jobs = new Set(); this.timers = new Set(); this.skins = new Map(); this.time = 0; this.seq = 0;
    const all = this.S.shop = this.S.shop && typeof this.S.shop === "object" ? this.S.shop : {}; this.store = all[kind] = all[kind] && typeof all[kind] === "object" ? all[kind] : {};
    const st = this.store; if (!Array.isArray(st.list)) st.list = []; st.list = st.list.filter((d) => d && typeof d === "object");
    this.quiet = () => !this.S.settings || this.S.settings.sounds === false;
    this.audio = () => { if (this.quiet()) return null; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; } catch (e) { return null; } };
    this.tone = kit.tone; this.snd = makeSounds({audio: this.audio, tone: kit.tone});
    const root = this.root = el("div", "ws ws-" + kind + (Bench.live ? " live" : "")); root.setAttribute("role", "region"); root.setAttribute("aria-label", Bench.title);
    root.innerHTML = `<div class="ws-sky a"></div><div class="ws-sky b" style="opacity:0"></div><div class="ws-stars" style="opacity:0"></div>
      <div class="ws-top"><button type="button" class="ws-pill" data-act="shelf">${SVG.shelf}<span>My ${Bench.plural}</span></button><button type="button" class="ws-round" data-act="undo" aria-label="Undo">${SVG.undo}</button><button type="button" class="ws-round" data-act="dice" aria-label="Surprise me">${SVG.dice}</button></div>
      <div class="ws-say" aria-live="polite"></div><div class="ws-tools" role="group" aria-label="This part" hidden></div>
      <button type="button" class="ws-go" data-act="go"><span>${Bench.go}</span></button>
      <div class="ws-tray"><div class="ws-tabs" role="tablist"></div><div class="ws-items"></div></div>
      <div class="ws-play" hidden></div><div class="ws-count" aria-hidden="true"></div><div class="ws-shelf" hidden></div><div class="ws-veil on"></div>`;
    this.q = (s) => root.querySelector(s); box.textContent = ""; box.append(root);
    this.skyA = this.q(".ws-sky.a"); this.skyB = this.q(".ws-sky.b"); this.starsEl = this.q(".ws-stars");
    this.fit();
    this.stage = new Stage(root, {calm: this.calm, onLost: () => this.say("The bench needs a little rest. Go back to the map, then come in again.", true)}); this.stage.ratio = Math.min(this.stage.ratio, 1.75); root.insertBefore(this.stage.canvas, this.q(".ws-top"));
    this.stage.camera = this.cam = new T.PerspectiveCamera(30, 1, .1, 600); this.canvas = this.stage.canvas; this.goal = null; this.eye = null;
    this.brush = {c: "#e8392f", p: "plain"}; this.past = [];
    this.bench = new Bench(this); this.B = Bench;
    if (!st.list.length) st.list = [this.stamp(this.bench.fresh())]; if (!(st.at >= 0 && st.at < st.list.length)) st.at = 0; st.list = st.list.map((d) => { const f = this.bench.fix(d); f.id = d.id || this.newId(); return f; });
    this.wire(); this.drawTabs(); this.load(st.at, true); this.resize(); this.snapView();
    this.stage.start((dt) => this.tick(dt)); this.after(() => this.q(".ws-veil").classList.remove("on"), 60); this.say(this.bench.hello());
  }
  newId() { return Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  stamp(d) { d.id = this.newId(); return d; }

  /* ---------- time: waits and moves stop by themselves when the child leaves or something new starts */
  after(fn, ms) { const i = setTimeout(() => { this.timers.delete(i); if (!this.over) fn(); }, ms); this.timers.add(i); return i; }
  run(secs, fn) { return new Promise((res) => { this.jobs.add({t: 0, secs, fn, res, seq: this.seq}); }); }
  wait(secs) { return this.run(secs, null); }
  stopJobs() { this.seq++; this.jobs.clear(); }
  runJobs(dt) { for (const j of [...this.jobs]) { if (j.seq !== this.seq) { this.jobs.delete(j); continue; } j.t += dt; const k = Math.min(1, j.t / j.secs); let bad = false; if (j.fn) try { j.fn(smooth(k), k); } catch (e) { bad = true; setTimeout(() => { throw e; }); } if (k >= 1 || bad) { this.jobs.delete(j); j.res(); } } }
  say(t, quiet) { const s = this.q(".ws-say"); if (!t) return s.classList.add("off"); s.textContent = t; s.classList.remove("off"); clearTimeout(this.sayT); this.timers.delete(this.sayT); this.sayT = this.after(() => s.classList.add("off"), 3200 + t.length * 80); if (!quiet) Promise.resolve(this.kit.speak(t)).catch(() => {}); }
  hush() { this.kit.hush && this.kit.hush(); }

  /* a sound that keeps going until it's told to stop: ring("buzz1", 440, .05, "square"), ring("buzz1", 0) */
  ring(k, f, vol = .04, type = "triangle") { const R = this.rings = this.rings || {}; let r = R[k]; if (!f) { if (r) { delete R[k]; try { r.g.gain.setTargetAtTime(0, r.a.currentTime, .015); r.o.stop(r.a.currentTime + .12); } catch (e) {} } return; } const a = this.audio(); if (!a) return; try { if (!r) { const o = a.createOscillator(), g = a.createGain(); o.type = type; g.gain.value = 0; o.connect(g); g.connect(a.destination); o.frequency.value = f; o.start(); r = R[k] = {a, o, g}; } r.o.frequency.setTargetAtTime(f, a.currentTime, .02); r.g.gain.setTargetAtTime(vol, a.currentTime, .02); } catch (e) {} }
  quietRings() { for (const k of Object.keys(this.rings || {})) this.ring(k, 0); }

  /* ---------- the sky behind everything: two layers that fade into each other, and stars */
  sky(a, b) { this.skyA.style.background = `linear-gradient(${a[0]},${a[1]})`; if (b) this.skyB.style.background = `linear-gradient(${b[0]},${b[1]})`; }
  skyMix(k, stars = k) { k = Math.round(clamp(k, 0, 1) * 100) / 100; stars = Math.round(clamp(stars, 0, 1) * 100) / 100; if (this.mixK === k && this.mixS === stars) return; this.mixK = k; this.mixS = stars; this.skyB.style.opacity = k; this.starsEl.style.opacity = stars; this.root.classList.toggle("dark", k > .55); }

  /* ---------- size: a side tray when there's room beside the thing being built, otherwise a tray along the bottom */
  fit() {
    const r = this.root.getBoundingClientRect(), nav = document.getElementById("tabs"), n = nav && !nav.hidden && nav.offsetHeight ? nav.offsetHeight + 30 : 10, w = r.width || 700;
    const h = Math.round(clamp(innerHeight - Math.max(0, r.top + (window.scrollY || 0)) - n, w > 600 ? 470 : 500, 1000)); this.root.style.height = h + "px"; this.root.classList.toggle("wide", w >= 700 && w > h * 1.04); this.wide = w >= 700 && w > h * 1.04;
  }
  resize() { if (this.over) return; this.fit(); this.stage.size(); this.free(); this.bench.sized && this.bench.sized(); }
  free() {
    const W = this.stage.W, H = this.stage.H, t = this.q(".ws-tray"), r = t.hidden ? null : t.getBoundingClientRect(), pad = this.going ? [...(this.bench.playPad || [70, 120])] : this.B && this.B.live && W < 560 ? [66, 12] : [74, 92]; if (this.going) { const p = this.q(".ws-play"), ph = p.hidden ? 0 : p.getBoundingClientRect().height; if (ph < H * .45) pad[1] = Math.max(pad[1], ph + 26); }
    const side = r && this.wide ? r.width + 12 : 0, low = r && !this.wide ? r.height + 4 : 0; this.root.style.setProperty("--tray", low + "px");
    this.area = {x: 8, y: pad[0], w: Math.max(120, W - side - 16), h: Math.max(140, H - low - pad[0] - pad[1])};
  }
  snapView() { const g = this.bench.view(); this.eye = {look: new T.Vector3(...g.look), dir: new T.Vector3(...g.dir).normalize(), w: g.need[0], h: g.need[1], x: this.area.x, y: this.area.y, fw: this.area.w, fh: this.area.h, fov: g.fov || 30}; this.placeCam(); }
  placeCam() { const e = this.eye; this.cam.fov = e.fov; this.stage.free = {x: e.x, y: e.y, w: e.fw, h: e.fh}; const f = this.stage.frame(this.cam, e.look.toArray(), e.dir.toArray(), [e.w, e.h]); this.cam.position.copy(f.pos); if (this.shake) this.cam.position.add(new T.Vector3((Math.random() - .5) * this.shake, (Math.random() - .5) * this.shake, 0)); this.cam.lookAt(f.look); this.cam.updateMatrixWorld(); }
  moveCam(dt) {
    const g = this.bench.view(), e = this.eye, k = g.snap ? 1 : ease(dt, g.k || 4), a = this.area; e.look.x = lerp(e.look.x, g.look[0], k); e.look.y = lerp(e.look.y, g.look[1], k); e.look.z = lerp(e.look.z, g.look[2], k); const d = Math.hypot(...g.dir); e.dir.set(lerp(e.dir.x, g.dir[0] / d, k), lerp(e.dir.y, g.dir[1] / d, k), lerp(e.dir.z, g.dir[2] / d, k)).normalize();
    e.w = lerp(e.w, g.need[0], k); e.h = lerp(e.h, g.need[1], k); e.fov = lerp(e.fov, g.fov || 30, k); const q = ease(dt, 6); e.x = lerp(e.x, a.x, q); e.y = lerp(e.y, a.y, q); e.fw = lerp(e.fw, a.w, q); e.fh = lerp(e.fh, a.h, q); this.placeCam();
  }
  tick(dt) { if (this.over) return; this.time += dt; this.runJobs(dt); if (this.over) return; this.bench.step(dt); this.moveCam(dt); }

  /* ---------- things children made: a shelf of them, and undo */
  load(i, first) { const st = this.store; st.at = i; this.d = st.list[i]; this.past = []; this.sel(null); this.bench.show(this.d, first); this.drawItems(); this.marks(); this.kit.save(); }
  /* call before changing the design */
  mark() { this.past.push(JSON.stringify(this.d)); if (this.past.length > 40) this.past.shift(); this.marks(); }
  marks() { const u = this.q("[data-act=undo]"); u.disabled = !this.past.length; }
  /* call after changing it */
  changed(soft) { this.kit.save(); this.dirty = true; if (!soft) this.drawItems(); }
  undo() { const p = this.past.pop(); if (!p) return; const was = JSON.parse(p); for (const k of Object.keys(this.d)) delete this.d[k]; Object.assign(this.d, this.bench.fix(was), {id: was.id}); this.sel(null); this.bench.show(this.d); this.drawItems(); this.marks(); this.kit.save(); this.dirty = true; this.tone(520, .08); this.tone(390, .1, .07); }
  photo() { if (!this.dirty && lastPic(this.kind, this.d.id)) return; try { const g = this.bench.model(this.d); if (!g) return; const u = this.stage.shot(g, this.bench.shotTurn || [0, 0, 0], 132); g.traverse((o) => o.geometry && o.geometry.dispose()); const p = readPics(), keep = new Set(); for (const k in this.S.shop) { keep.add(k); for (const d of (this.S.shop[k].list || [])) keep.add(k + ":" + d.id); } for (const k of Object.keys(p)) if (!keep.has(k)) delete p[k]; p[this.kind + ":" + this.d.id] = u; p[this.kind] = u; writePics(p); if (this.kit.pic) this.kit.pic(this.kind + ":" + this.d.id, u); this.dirty = false; } catch (e) { console.warn(e); } }
  shelf(open) {
    const s = this.q(".ws-shelf"); if (!open) { s.hidden = true; s.innerHTML = ""; return; }
    this.photo(); const pics = readPics(), st = this.store, B = this.B, card = (attr, img, n, extra = "") => `<div class="ws-card ${extra}"><button type="button" ${attr}>${img}<b>${esc(n)}</b></button></div>`;
    const pic = (d) => pics[this.kind + ":" + d.id] ? `<img alt="" src="${pics[this.kind + ":" + d.id]}">` : `<span class="ws-nopic">${SVG.shelf}</span>`;
    s.innerHTML = `<div class="ws-shead"><h3>My ${B.plural}</h3><button type="button" class="ws-round" data-close aria-label="Close">${SVG.off}</button></div><div class="ws-cards">
      ${st.list.length < MAX ? `<div class="ws-card new"><button type="button" data-new>${SVG.plus}<b>New ${B.one}</b></button></div>` : ""}
      ${st.list.map((d, i) => `<div class="ws-card ${i === st.at ? "on" : ""}"><button type="button" data-open="${i}">${pic(d)}<b>${esc(d.name || B.One + " " + (i + 1))}</b></button>${st.list.length > 1 ? `<button type="button" class="ws-bin" data-bin="${i}" aria-label="Take ${esc(d.name || B.One + " " + (i + 1))} apart">${SVG.off}</button>` : ""}</div>`).join("")}</div>
      ${this.bench.ideas ? `<h4 aria-level="3">Start from an idea</h4><div class="ws-cards">${this.bench.ideas.map((x, i) => card(`data-idea="${i}"`, `<img alt="" src="${this.ideaPic(i)}">`, x.n)).join("")}</div>` : ""}`;
    s.hidden = false; s.scrollTop = 0; const on = (sel, fn) => s.querySelectorAll(sel).forEach((b) => b.onclick = () => fn(b));
    on("[data-close]", () => this.shelf(false)); on("[data-open]", (b) => { this.shelf(false); if (+b.dataset.open !== st.at) this.load(+b.dataset.open); this.snd.pop(); });
    const add = (d) => { st.list.push(this.stamp(d)); this.shelf(false); this.dirty = true; this.load(st.list.length - 1); this.snd.tada(); };
    on("[data-new]", () => { add(this.bench.fresh(true)); this.say(`A brand new ${B.one}! Let's build it.`); }); on("[data-idea]", (b) => { if (st.list.length >= MAX) return this.say("Your shelf is full. Take an old one apart first."); const x = this.bench.ideas[+b.dataset.idea]; add(this.bench.fix(copy(x.d))); this.say(x.say || `${x.n}! Change anything you like.`); });
    on("[data-bin]", (b) => { const i = +b.dataset.bin; if (!b.dataset.sure) { s.querySelectorAll("[data-sure]").forEach((x) => { delete x.dataset.sure; x.innerHTML = SVG.off; x.classList.remove("sure"); }); b.dataset.sure = 1; b.classList.add("sure"); b.textContent = "Take apart?"; return; } st.list.splice(i, 1); let at = st.at; if (i < at) at--; at = clamp(at, 0, st.list.length - 1); this.snd.swoosh(); if (i === st.at || st.list[at] !== this.d) this.load(at); else { st.at = at; this.kit.save(); } this.shelf(true); });
  }
  ideaPic(i) { return this.stage.icon("idea" + i, () => this.bench.model(this.bench.fix(copy(this.bench.ideas[i].d))), this.bench.shotTurn || [0, 0, 0], 132); }

  /* ---------- the tray */
  drawTabs() { const t = this.q(".ws-tabs"); this.tab = this.tab || this.bench.tabs[0].id; t.innerHTML = this.bench.tabs.map((x) => `<button type="button" role="tab" data-tab="${x.id}" aria-selected="${x.id === this.tab}">${esc(x.n)}</button>`).join(""); t.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => this.goTab(b.dataset.tab)); }
  goTab(id) { this.tab = id; this.sel(null); this.q(".ws-tabs").querySelectorAll("[data-tab]").forEach((b) => { const on = b.dataset.tab === id; b.setAttribute("aria-selected", on); if (on) try { b.scrollIntoView({inline: "center", block: "nearest"}); } catch (e) {} }); this.drawItems(true); this.tone(660, .06); this.bench.tabbed && this.bench.tabbed(id); }
  drawItems(fresh) {
    const box = this.q(".ws-items"), keep = fresh ? 0 : box.scrollLeft, keepY = fresh ? 0 : box.scrollTop, list = this.bench.items(this.tab); box.dataset.kind = this.tab;
    box.innerHTML = list.map((x) => x.head ? `<div class="ws-h">${esc(x.head)}</div>` : x.html ? x.html : `<button type="button" class="ws-item ${x.kind || ""}" data-item="${esc(x.id)}" ${x.on !== undefined ? `aria-pressed="${!!x.on}"` : ""}>${x.c ? `<i style="background:${x.c}"></i>` : x.svg ? `<span class="ws-svg">${x.svg}</span>` : `<img alt="" src="${this.stage.icon(this.tab + ":" + (x.key || x.id), x.pic, x.rot || [0, 0, 0], 132)}">`}<span>${esc(x.n)}</span></button>`).join("");
    for (const m of this.temp || []) { if (m.map) m.map.dispose(); m.dispose(); } this.temp = []; box.scrollLeft = keep; box.scrollTop = keepY;
    box.querySelectorAll("[data-item]").forEach((b) => this.wireItem(b)); this.bench.wireItems && this.bench.wireItems(box, this.tab);
  }
  wireItem(b) {
    const id = b.dataset.item, tab = this.tab; let from = null, dragged = false;
    b.onclick = () => { if (dragged) { dragged = false; return; } this.bench.pick(tab, id); };
    if (!this.bench.canDrag || !this.bench.canDrag(tab, id)) return; b.classList.add("drag");
    b.onpointerdown = (e) => { if (e.button > 0 || this.finger !== undefined) return; from = {x: e.clientX, y: e.clientY, id: e.pointerId}; dragged = false; };
    b.onpointermove = (e) => { if (!from || e.pointerId !== from.id) return; const dx = e.clientX - from.x, dy = e.clientY - from.y, out = this.wide ? -dx : -dy, along = Math.abs(this.wide ? dy : dx); if (!dragged && out > 12 && out > along * .8) { dragged = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} this.finger = e.pointerId; const p = this.local(e); this.bench.grab(tab, id, p.x, p.y); } else if (dragged) { const p = this.local(e); this.bench.drag(p.x, p.y); } };
    const end = (e, ok) => { if (!from) return; from = null; if (dragged && this.finger !== undefined) { this.finger = undefined; const p = this.local(e); this.bench.drop(p.x, p.y, ok); } };
    b.onpointerup = (e) => end(e, true); b.onpointercancel = (e) => end(e, false);
  }
  /* the colours tab is the same on every bench */
  paintItems() { return [...PAINTS.map(([c, n]) => ({id: "c:" + c, n, c: c === "gold" ? "linear-gradient(135deg,#ffe48a,#e8a90f)" : c === "silver" ? "linear-gradient(135deg,#f4f7fc,#9aa6bd)" : c, on: this.brush.c === c, kind: "dot"}))]; }
  patItems() { return PATS.map(([p, n]) => ({id: "p:" + p, n, key: p + this.brush.c, on: this.brush.p === p, kind: "pat", pic: () => { const g = new T.Group(); put(g, wrap(row(20, (i) => [Math.sin(.02 + i * 3.1), Math.cos(.02 + i * 3.1)]), {n: 40, tile: 1.57}), this.skinNow(this.brush.c, p)); return g; }})); }
  setBrush(id) { const v = id.slice(2); if (id[0] === "c") this.brush.c = v; else this.brush.p = v; this.snd.pop(); this.drawItems(); }
  /* a painted surface. Same colour and pattern, same material. */
  skin(c, p = "plain", c2, o = {}) {
    const k = [c, p, c2, o.r, o.two].join(); if (this.skins.has(k)) return this.skins.get(k); const m = this.newSkin(c, p, c2, o); this.skins.set(k, m); if (this.skins.size > 70) this.after(() => this.sweep(), 0); return m;
  }
  /* one for a button picture, thrown away straight after */
  skinNow(c, p) { const m = this.newSkin(c, p); (this.temp = this.temp || []).push(m); return m; }
  /* let go of paint that nothing on the bench wears any more */
  sweep() { if (this.skins.size < 60) return; const used = new Set(); for (const r of new Set([this.stage.scene, this.bench.scene, this.bench.shed])) if (r) r.traverse((o) => { if (o.material) used.add(o.material); }); for (const [k, m] of [...this.skins]) if (!used.has(m)) { if (m.map) m.map.dispose(); m.dispose(); this.skins.delete(k); } }
  newSkin(c, p = "plain", c2, o = {}) {
    const metal = c === "gold" || c === "silver", base = {roughness: metal ? .24 : o.r ?? .42, metalness: metal ? .78 : 0, side: o.two ? T.DoubleSide : T.FrontSide};
    const m = p === "plain" ? new T.MeshStandardMaterial({color: hexOf(c), ...base}) : new T.MeshStandardMaterial({map: clothTexture({c: hexOf(c), c2: c2 || secondFor(c), p}), ...base, metalness: metal ? .35 : p === "glitter" ? .15 : 0, roughness: p === "glitter" ? .3 : metal ? .32 : base.roughness});
    return m;
  }

  /* ---------- the little bar for the part that was tapped */
  sel(list) { const t = this.q(".ws-tools"); if (!list || !list.length) { t.hidden = true; t.innerHTML = ""; return; } t.innerHTML = list.map((x, i) => `<button type="button" data-t="${i}" aria-label="${esc(x.n)}">${x.svg}<span>${esc(x.n)}</span></button>`).join(""); t.hidden = false; t.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => list[+b.dataset.t].do()); }
  goText(t, on) { const b = this.q(".ws-go"); b.firstElementChild.textContent = t; b.classList.toggle("on", !!on); }
  /* the big buttons while the thing is doing something: [{n, svg, do, hold, big}] */
  play(list) {
    const p = this.q(".ws-play"); if (!list || !list.length) { p.hidden = true; p.innerHTML = ""; return; }
    p.innerHTML = list.map((x, i) => `<button type="button" class="${x.big ? "big" : ""} ${x.cls || ""}" data-p="${i}" ${x.on !== undefined ? `aria-pressed="${!!x.on}"` : ""}>${x.pic ? `<img alt="" src="${x.pic}">` : x.svg || ""}<span>${esc(x.n)}</span></button>`).join(""); p.hidden = false;
    p.querySelectorAll("[data-p]").forEach((b) => { const x = list[+b.dataset.p]; if (x.hold) { const go = (on) => (e) => { e.preventDefault(); if (b.dataset.on === String(on)) return; b.dataset.on = on; x.hold(on); }; b.onpointerdown = (e) => { try { b.setPointerCapture(e.pointerId); } catch (y) {} go(true)(e); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = go(false); b.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") go(true)(e); }; b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") go(false)(e); }; b.oncontextmenu = (e) => e.preventDefault(); } else b.onclick = () => x.do(b); }); if (this.going) this.free();
  }
  count(t) { const c = this.q(".ws-count"); c.textContent = t || ""; c.classList.remove("pop"); if (t) { void c.offsetWidth; c.classList.add("pop"); } }
  async veil(fn) { const v = this.q(".ws-veil"), my = this.seq; v.classList.add("on"); await new Promise((r) => this.after(r, this.calm ? 120 : 330)); if (this.over || my !== this.seq) return false; await fn(); await new Promise((r) => this.after(r, 60)); if (this.over || my !== this.seq) return false; v.classList.remove("on"); return true; }

  /* ---------- from building to doing, and back */
  start() {
    if (this.B.live) return this.bench.main(); if (this.going) return; this.photo(); this.shelf(false); this.sel(null); this.going = true; this.root.classList.add("going"); this.q(".ws-tray").hidden = true; this.q(".ws-go").hidden = true; this.q(".ws-top").innerHTML = `<button type="button" class="ws-pill" data-act="stop">${SVG.back}<span>Back to building</span></button>`; this.focus(true); this.resize(); this.bench.go();
  }
  async stop() {
    if (!this.going) return; this.stopJobs(); this.hush(); this.snd.release(); this.play(null); this.count(""); this.shake = 0; const v = this.q(".ws-veil"); v.classList.add("on"); this.going = false; await new Promise((r) => this.after(r, this.calm ? 100 : 300)); if (this.over) return;
    this.bench.back(); this.root.classList.remove("going"); this.q(".ws-tray").hidden = false; this.q(".ws-go").hidden = false; this.drawTop(); this.focus(false); this.resize(); this.snapView(); this.drawItems(); this.after(() => v.classList.remove("on"), 60);
  }
  drawTop() { this.q(".ws-top").innerHTML = `<button type="button" class="ws-pill" data-act="shelf">${SVG.shelf}<span>My ${this.B.plural}</span></button><button type="button" class="ws-round" data-act="undo" aria-label="Undo">${SVG.undo}</button><button type="button" class="ws-round" data-act="dice" aria-label="Surprise me">${SVG.dice}</button>`; this.marks(); }
  /* while something is going, the row of benches steps aside so there's more to see */
  focus(on) { const b = document.querySelector(".benches"); if (b) b.hidden = on; }

  /* ---------- fingers */
  local(e) { const r = this.stage.box = this.canvas.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
  /* where a finger is, on an upright sheet (z = depth) facing the child */
  onSheet(x, y, z = 0) { const r = this.stage.aim(x, y).ray, k = (z - r.origin.z) / r.direction.z; return new T.Vector3(r.origin.x + r.direction.x * k, r.origin.y + r.direction.y * k, z); }
  /* where a finger is, on the floor */
  onFloor(x, y, h = 0) { const r = this.stage.aim(x, y).ray; if (r.direction.y > -.01) return null; const k = (h - r.origin.y) / r.direction.y; return new T.Vector3(r.origin.x + r.direction.x * k, h, r.origin.z + r.direction.z * k); }
  wire() {
    const c = this.canvas, B = this.bench; this.offs = []; const on = (t, e, fn, o) => { t.addEventListener(e, fn, o); this.offs.push(() => t.removeEventListener(e, fn, o)); };
    on(c, "pointerdown", (e) => { if (e.button > 0 || this.finger !== undefined) return; e.preventDefault(); this.finger = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch (x) {} const p = this.local(e); this.downAt = p; this.moved = false; B.down(p.x, p.y); });
    on(c, "pointermove", (e) => { if (e.pointerId !== this.finger) return; const p = this.local(e); if (!this.moved && Math.hypot(p.x - this.downAt.x, p.y - this.downAt.y) > 9) this.moved = true; B.move(p.x, p.y, this.moved); });
    const up = (ok) => (e) => { if (e.pointerId !== this.finger) return; this.finger = undefined; const p = this.local(e); B.up(p.x, p.y, this.moved, ok); }; on(c, "pointerup", up(true)); on(c, "pointercancel", up(false));
    on(this.root, "click", (e) => { const b = e.target.closest && e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act; if (a === "go") this.start(); if (a === "stop") this.stop(); if (a === "undo") this.undo(); if (a === "shelf") this.shelf(true); if (a === "dice") { this.mark(); const id = this.d.id, d = this.bench.surprise(); for (const k of Object.keys(this.d)) delete this.d[k]; Object.assign(this.d, this.bench.fix(d), {id}); this.sel(null); this.bench.show(this.d); this.changed(); this.snd.sparkle(); } });
    on(window, "resize", () => this.resize()); on(this.root, "contextmenu", (e) => e.preventDefault());
    on(document, "visibilitychange", () => { if (document.hidden) { this.snd.release(); this.quietRings(); this.bench.hidden && this.bench.hidden(); } });
  }

  /* ---------- who can fly, ride and wave: the child's own characters, people they made in Dress-up, then ready-made ones */
  crewList() {
    if (this.folk) return this.folk; const from = (c, id) => ({id, n: c.name || "Friend", spec: {t: c.t || "kid", c: c.c, e: c.e, m: c.m, ec: c.ec, h: hairLike(c.h), hc: /^#/.test(c.hc || "") ? c.hc : "#4d2c1a", age: 8, a: c.a}});
    const own = (this.kit.chars() || []).slice(-8).reverse().map((c, i) => from(c, "c:" + (c.id || i))), made = (Array.isArray(this.S.people) ? this.S.people : []).slice(-6).reverse().map((p) => ({id: "p:" + p.id, n: p.name || "Friend", spec: p})), pals = (this.kit.friends || []).slice(0, 6).map((c) => from(c, "f:" + c.id)), ready = STARTERS.map((p) => ({id: "s:" + p.id, n: p.name, spec: p}));
    return this.folk = [...own, ...made, ...ready, ...pals];
  }
  who(id) { const l = this.crewList(); return l.find((x) => x.id === id) || l[0]; }
  person(id, wear, o = {}) { const w = this.who(id), s = {...w.spec, wear: wear || w.spec.wear || {}}; return makePerson(s, {calm: this.calm, ...o}); }
  facePic(id) { return this.stage.icon("face" + id, () => { const p = this.person(id, null, {shadow: false}), h = p.J.head; p.update(.03); h.parent.remove(h); const g = new T.Group(); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); g.add(h); return g; }, [0, 0, 0], 132); }

  end() {
    if (this.over) return; this.over = true; for (const i of this.timers) clearTimeout(i); this.timers.clear(); this.jobs.clear(); for (const f of this.offs) f(); this.snd.release(); this.quietRings(); this.hush(); this.focus(false);
    try { this.stage.stop(); this.photo(); } catch (e) {} try { this.bench.end(); } catch (e) { console.warn(e); } for (const m of this.skins.values()) { if (m.map) m.map.dispose(); m.dispose(); } this.skins.clear(); this.stage.end(); this.kit.save(); this.root.remove();
  }
}
/* free the shapes in a group, and leave shared materials alone */
export function drop(g) { if (!g) return; g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (g.parent) g.parent.remove(g); }
export {T, mat, put, ball, rod, pill, ring, flat, soft, turned, SHAPES, COLOURS, RAINBOW, Bits, release, wrap, row, bake, mul, blend, clothTexture};
