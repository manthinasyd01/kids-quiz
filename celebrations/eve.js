/* The Christmas Eve game, inside Christmas. A family goes on holiday and takes the snowman by mistake instead of one of the children,
   who guards the house with silly traps until everyone is home again. Our own story and characters: Muddle the raccoon and Honk the goose
   only want a biscuit, every trap is soft, nobody gets hurt, and nothing can be lost. */
import {nibbles} from "./munch.js";
import {T, Pen, pack, mix} from "./build.js";
import {makeThing} from "./things.js";
const PI = Math.PI, S = Math.sin, r2 = (n) => Math.round(n * 100) / 100, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (l) => l[Math.floor(Math.random() * l.length)], ease = (q) => q * q * (3 - 2 * q), mixAll = (l) => l.slice().sort(() => Math.random() - .5);
const RB = ["#ff5c7a", "#ff9a3d", "#ffd23f", "#3ccf7e", "#2fa8ee", "#8a63ff"];

/* ---------- the two sneaks */
function legs(p, c, x, z = .04) { for (const k of [-1, 1]) { const f = p.part(k > 0 ? "footR" : "footL", k * x, .06, z); f.ball(1, c, 0, 0, .04, [.1, .06, .15], 10); } }
/* what the traps leave on them for a while: all of it brushes off */
function wear(p, y, w, hx, hy) {
  const fl = p.part("fluff"); for (let i = 0; i < 16; i++) { const a = i * 2.4, h = y * .4 + (i % 5) / 5 * y * 1.1; fl.ball(.07 + (i % 3) * .015, "-#ffffff", Math.cos(a) * w * 1.02, h, S(a) * w * .95, [1, .8, 1], 7); }
  const bt = p.part("boots"); for (const k of [-1, 1]) { bt.ball(1, "~#7be05a", k * w * .55, .1, .08, [.17, .13, .22], 12); bt.ball(1, "~#a5f07f", k * w * .55 + .05, .19, .12, [.04, .03, .04], 8); }
  const sn = p.part("snow"); sn.ball(1, "-#ffffff", hx, hy, 0, [.19, .1, .18], 12); sn.ball(.07, "-#ffffff", hx, hy + .12, 0, 1, 8); for (const k of [-1, 1]) sn.ball(1, "-#ffffff", k * w * .85, y * 1.05, 0, [.12, .07, .12], 8);
  const rb = p.part("bow"); rb.rod(w * 1.06, w * 1.06, .1, "#ff4f5e", 0, y * .8, 0, [1, 1, .97], 22); rb.rod(w * 1.03, w * 1.03, .03, "#ffd23f", 0, y * .8 + .07, 0, [1, 1, .97], 22); for (const k of [-1, 1]) rb.ball(1, "#ff4f5e", k * .12, y * .8 + .05, w * 1.05, [.12, .08, .05], 10).rotation.z = k * .4; rb.ball(.05, "#ffd23f", 0, y * .8 + .04, w * 1.1, 1, 8);
}
function raccoon() {
  const g = new T.Group(), p = new Pen(g), c = "-#8f93a8", d = "-#4a4c63"; legs(p, d, .13); const b = p.part("body"); b.ball(1, c, 0, .4, 0, [.27, .33, .25], 18); b.ball(1, "-#e9e6f0", 0, .37, .08, [.19, .25, .19], 14);
  b.rod(.275, .285, .2, "#f2b134", 0, .5, 0, [1, 1, .93], 20); b.ball(.03, "~#7b5cff", 0, .5, .265, 1, 8);
  const t = b.part("tail", 0, .22, -.2); for (let i = 0; i < 5; i++) t.ball(1, i % 2 ? d : c, .05 * i, .06 + i * .085, -.06 - i * .05, [.1 - i * .004, .07, .1 - i * .004], 10);
  for (const k of [-1, 1]) { const a = b.part(k > 0 ? "armR" : "armL", k * .25, .54, .03); a.pill(.055, .17, c, k * .03, -.1, .05).rotation.x = -.5; a.ball(.065, d, k * .04, -.2, .12, 1, 8); }
  const h = b.part("head", 0, .84, .03); h.ball(1, c, 0, 0, 0, [.27, .23, .23], 20); h.ball(1, "-#f5f3fa", 0, -.05, .13, [.17, .11, .12], 14); for (const k of [-1, 1]) { h.ball(1, d, k * .11, .02, .165, [.1, .075, .05], 12).rotation.z = -k * .35; h.ball(1, "-#f5f3fa", k * .12, .1, .15, [.09, .025, .04], 8).rotation.z = -k * .3; h.ball(1, c, k * .19, .19, 0, [.085, .085, .05], 10); h.ball(1, "-#ffc2cf", k * .19, .19, .025, [.05, .05, .035], 8); }
  h.eyes(.1, .025, .2, .62, .35); h.ball(1, "~#2b2340", 0, -.03, .255, [.04, .03, .03], 8); h.smile(-.1, .235, .05, .011); wear(b, .5, .27, 0, .84 + .22); return done(g);
}
function goose() {
  const g = new T.Group(), p = new Pen(g), c = "-#fdfbf6", o = "#ff9a2e"; legs(p, o, .11); const b = p.part("body"); b.ball(1, c, 0, .4, -.02, [.26, .28, .32], 18); b.cone(.1, .24, c, 0, .5, -.34).rotation.x = -1.1; b.pill(.085, .4, c, 0, .78, .12);
  for (const k of [-1, 1]) { const a = b.part(k > 0 ? "armR" : "armL", k * .24, .5, 0); a.ball(1, "-#ebe5da", k * .02, -.1, -.03, [.05, .17, .2], 12); }
  b.rod(.105, .115, .1, "#2fb8a8", 0, .72, .12, 1, 16); b.box(.09, .22, .04, "#2fb8a8", .07, .6, .22, .015).rotation.z = .2;
  const h = b.part("head", 0, 1.08, .14); h.ball(1, c, 0, 0, 0, [.16, .155, .17], 18); h.cone(.075, .2, o, 0, -.03, .22, [1.15, 1, .7]).rotation.x = PI / 2; h.eyes(.085, .035, .115, .58, .55);
  for (const k of [-1, 1]) h.ball(1, "-#ffc6b8", k * .12, -.05, .09, [.03, .022, .02], 8); h.ball(1, "#7b5cff", 0, .11, -.02, [.165, .1, .165], 14); h.rod(.165, .165, .045, "#b9a3ff", 0, .085, -.02, 1, 18); h.ball(.055, "-#ffffff", 0, .23, -.02, 1, 8); wear(b, .46, .27, 0, 1.08 + .26); return done(g);
}
function done(g) { pack(g); g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); return g; }

/* ---------- the traps. All soft, all silly. */
export const TRAPS = {
  bells: {n: "Jingle string", make(p) { for (const k of [-1, 1]) { p.rod(.05, .06, .5, "#ffffff", k * .6, .25, 0); for (let i = 0; i < 3; i++) p.rod(.056, .058, .07, "#ff4f5e", k * .6, .1 + i * .15, 0); p.ball(.08, "~#ffd23f", k * .6, .54, 0, 1, 10); } p.tube([[-.6, .42, 0], [0, .3, 0], [.6, .42, 0]], .015, "#2bb673"); for (let i = 0; i < 5; i++) { const x = -.42 + i * .21, y = .24 + (x * x) * .33; p.ball(.062, "$#ffc531", x, y, 0, 1, 10); p.ball(.02, "#7a4a1f", x, y - .05, .035, 1, 6); } }},
  slime: {n: "Giggle slime", lay: 1, make(p) { for (const [x, z, r] of [[0, 0, .42], [.36, .12, .24], [-.34, .14, .26], [.12, -.24, .24], [-.2, -.2, .22]]) p.ball(1, "~#7be05a", x, .02, z, [r, .075, r * .8], 16); for (const [x, z, r] of [[.1, .12, .07], [-.22, .05, .05], [.32, .1, .045], [-.02, -.14, .05]]) p.ball(1, "~#b8f79a", x, .08, z, [r, r * .8, r], 10); }},
  fluff: {n: "Fluff pillow", make(p) { p.ball(1, "-#bfe3ff", 0, .15, 0, [.42, .16, .3], 18); for (const a of [-1, 1]) for (const b of [-1, 1]) p.ball(1, "-#bfe3ff", a * .33, .13, b * .2, [.12, .08, .1], 8); for (let i = 0; i < 7; i++) p.ball(.05, "-#ffffff", -.25 + (i * .37 % .52), .29 - Math.abs(i - 3) * .015, -.1 + (i * .23 % .22), [1.2, .8, 1], 7); p.star(.09, "#ff7ab8", 0, .27, .16).rotation.x = -.7; }},
  bubbles: {n: "Bubble maker", make(p) { p.box(.44, .3, .34, "#8a63ff", 0, .19, 0, .06); p.rod(.05, .05, .2, "#ffd23f", 0, .42, 0); p.ring(.15, .03, "#ff7ab8", 0, .62, 0); p.ball(.13, "%#bff0ff", 0, .62, 0, [1, 1, .4], 12); for (const [x, y, r] of [[.27, .72, .07], [-.24, .82, .05], [.1, .95, .045]]) p.ball(r, "%#d8f6ff", x, y, .05, 1, 10); for (const k of [-1, 1]) p.ball(.045, "#ffffff", k * .1, .2, .17, 1, 8); }},
  snow: {n: "Snow puffer", make(p) { p.ball(1, "#ff6b57", 0, .2, 0, [.26, .22, .3], 16); p.rod(.17, .1, .26, "#ffd23f", 0, .34, .22, 1, 18).rotation.x = 1.0; p.rod(.14, .14, .02, "-#ffffff", 0, .405, .34, 1, 16).rotation.x = 1.0; for (const k of [-1, 1]) p.ball(.075, "#2b2340", k * .2, .06, 0, [.6, 1, 1], 10); for (const [x, y, z, r] of [[0, .48, .44, .07], [.1, .55, .4, .045], [-.1, .56, .46, .05]]) p.ball(r, "-#ffffff", x, y, z, 1, 8); }},
  wrap: {n: "Gift wrapper", make(p) { for (const k of [-1, 1]) { p.box(.07, .5, .3, "#2bb673", k * .42, .25, 0, .03); p.ball(.07, "~#ffd23f", k * .42, .54, 0, 1, 8); } const r = p.rod(.14, .14, .74, "#ff4f5e", 0, .36, 0, 1, 20); r.rotation.z = PI / 2; for (const x of [-.25, 0, .25]) p.rod(.144, .144, .06, "#ffffff", x, .36, 0, 1, 20).rotation.z = PI / 2; p.box(.7, .02, .3, "#ff4f5e", 0, .1, .2, .008).rotation.x = .5; }},
  dance: {n: "Dance mat", lay: 1, make(p) { p.box(1.02, .06, 1.02, "#2b2340", 0, .03, 0, .03); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.box(.28, .03, .28, "*" + mix(RB[(i * 2 + j) % 6], "#2b2340", .12), -.32 + i * .32, .068, -.32 + j * .32, .012); }},
  cushion: {n: "Rude cushion", lay: 1, make(p) { p.ball(1, "#ff7ab8", 0, .11, 0, [.36, .13, .36], 18); p.ring(.33, .025, "#e0457b", 0, .11, 0).rotation.x = PI / 2; p.box(.12, .04, .2, "#ff7ab8", 0, .1, .42, .02); for (const k of [-1, 1]) p.ball(.03, "~#2b2340", k * .09, .22, .1, 1, 8); p.smile(.17, .2, .07, .012); }},
};
export const TRAP_ORDER = Object.keys(TRAPS), LANE = [[-3.7, 3.5], [-2.7, 4.1], [-1.7, 3.5], [-.7, 4.15], [.4, 3.6], [1.4, 4.1], [2.4, 3.5], [3.4, 3.9]];
export function makeTrap(id) { const g = new T.Group(); g.userData.halos = []; TRAPS[id].make(new Pen(g)); return pack(g); }
/* a round little bus on skis, with everyone's bags on the roof */
function makeBus() {
  const g = new T.Group(), p = new Pen(g); p.box(2.5, .85, 1.1, "#36cfc6", 0, .78, 0, .22); p.box(2.3, .5, 1.02, "#fff3da", 0, 1.32, 0, .2); for (let i = 0; i < 4; i++) for (const z of [-1, 1]) p.box(.38, .32, .04, "*#ffe9a8", -.78 + i * .52, 1.3, z * .52, .02); p.box(.04, .34, .7, "*#ffe9a8", 1.16, 1.3, 0, .02);
  p.box(.42, .8, .04, "#ff8a5c", .35, .82, .56, .02); p.ball(.03, "$#ffd23f", .48, .8, .6, 1, 8); for (const z of [-1, 1]) { p.box(2.5, .07, .18, "#8a5b36", 0, .1, z * .42, .03); p.ball(1, "#8a5b36", 1.28, .17, z * .42, [.1, .1, .09], 8); for (const x of [-.8, .8]) p.rod(.04, .04, .3, "#8a5b36", x, .26, z * .42); p.ball(.09, "*#fff3c4", 1.25, .72, z * .34, 1, 10); p.halo(1.32, .72, z * .34, "#ffe0a0", .7); }
  for (const [x, w, h, c] of [[-.75, .5, .28, "#e0457b"], [-.15, .42, .36, "#7b5cff"], [.4, .5, .24, "#ffc531"]]) { p.box(w, h, .5, c, x, 1.57 + h / 2, 0, .05); p.box(.07, h + .01, .52, "#fff3da", x - w * .2, 1.57 + h / 2, 0, .01); } for (let i = 0; i < 8; i++) p.ball(.045, "*" + RB[i % 6], -1.1 + i * .31, 1.06, .57, 1, 8); return pack(g);
}

/* ---------- the game */
export class Eve {
  constructor(g) {
    this.g = g; this.kit = g.kit; this.calm = g.calm; const p = g.p, e = p.eve = p.eve && Array.isArray(p.eve.t) ? p.eve : {k: "", f: [], t: []}; e.f = Array.isArray(e.f) ? e.f : []; e.t = e.t.filter((x) => TRAPS[x[0]]); if (!this.ok(e.k)) e.k = ""; e.f = e.f.filter((x) => this.ok(x) && x !== e.k);
    this.e = e; this.phase = "who"; this.actors = []; this.traps = []; this.t = 0; this.run = null; this.cur = null; this.focus = null;
  }
  everyone() { return [...this.kit.chars().map((c) => "who:c:" + c.id), ...this.kit.friends.map((c) => "who:f:" + c.id)]; }
  ok(id) { return !!id && !!this.g.char(id); }
  name(id) { const c = this.g.char(id); return c && c.name || "you"; }
  /* called each time the outside has been built */
  setup() {
    const g = this.g, d = g.home.info.door || [0, 0, 1]; this.actors = []; this.traps = []; this.kid = this.bus = this.busA = this.snowy = null; this.fam = []; this.two = []; this.spot = [d[0] + .05, d[2] + (d[1] > .5 ? 2.0 : .95)];
    if (d[1] > .5) this.spot[1] = Math.max(this.spot[1], 2.1); this.shape = this.shape || new T.CircleGeometry(.34, 22); this.dark = this.dark || new T.MeshBasicMaterial({color: "#1d1440", transparent: true, opacity: .2, depthWrite: false});
    this.own = g.items.find((i) => i.id === "snowman" && i.d[2] < .3) || null; if (this.own) this.own.o.visible = false; for (const it of g.items) if (it.id === this.e.k || this.e.f.includes(it.id)) it.o.visible = false;
    for (const x of this.e.t) this.lay(x); g.shine();
  }
  glow() { return [...this.traps.map((t) => t.o), ...(this.bus && this.bus.visible ? [this.bus] : [])]; }
  lay(d) { const o = makeTrap(d[0]); o.position.set(d[1], 0, d[2]); const t = {d, o, def: TRAPS[d[0]]}; o.userData.trap = t; this.g.scene.add(o); this.traps.push(t); return t; }
  lift(t) { this.traps.splice(this.traps.indexOf(t), 1); this.e.t = this.e.t.filter((x) => x !== t.d); this.g.scene.remove(t.o); this.trashIt(t.o); this.g.shine(); this.g.save(); }
  trashIt(o) { o.traverse((m) => { if (m.geometry && !m.userData.shared) m.geometry.dispose(); }); }
  actor(o, x, z, kind) { const a = {o, kind, x, y: 0, z, hop: 0, tilt: 0, sx: 1, sy: 1, face: null, walk: 0, parts: {}}; o.traverse((c) => { if (c.name) a.parts[c.name] = c; }); if (kind !== "bus" && kind !== "who") { const sh = new T.Mesh(this.shape.clone(), this.dark); sh.rotation.x = -PI / 2; sh.position.y = .02; o.add(sh); a.shadow = sh; } for (const k of ["fluff", "boots", "snow", "bow"]) if (a.parts[k]) a.parts[k].visible = false; this.g.scene.add(o); this.actors.push(a); this.set(a); return a; }
  who(id, x, z) { return this.actor(this.g.guest(id), x, z, "who"); }
  gone(a) { const i = this.actors.indexOf(a); if (i >= 0) this.actors.splice(i, 1); this.g.scene.remove(a.o); this.trashIt(a.o); if (a.kind === "who") a.o.traverse((m) => m.material && m.material.dispose()); }
  set(a) {
    const c = this.g.camera.position, o = a.o; o.position.set(a.x, 0, a.z); const turn = a.kind === "who" ? Math.atan2(c.x - a.x, c.z - a.z) : a.face === null ? Math.atan2(c.x - a.x, c.z - a.z) * .8 : a.face; if (a.kind === "bus") { o.rotation.y = a.face || 0; o.position.y = a.hop; return; }
    let dr = turn - o.rotation.y; dr = Math.atan2(S(dr), Math.cos(dr)); o.rotation.y += this.calm || a.kind === "who" ? dr : dr * .22; const b = a.parts.body; if (!b) return; const base = a.kind === "who" ? .66 : 0; b.position.y = base + a.hop; b.rotation.z = a.tilt; b.scale.set(a.sx, a.sy, a.kind === "who" ? 1 : a.sx); if (a.parts.footL) { const w = a.walk; for (const [n, k] of [["footL", 0], ["footR", PI]]) { const f = a.parts[n]; f.position.z = .04 + (w ? S(w + k) * .13 : 0); f.position.y = .06 + a.hop + (w ? Math.max(0, Math.cos(w + k)) * .1 : 0); } }
    for (const [n, k] of [["armL", -1], ["armR", 1]]) if (a.parts[n]) { a.parts[n].rotation.z = a.reach ? -k * .62 : k * (a.arms || 0); a.parts[n].rotation.x = a.reach ? -a.reach : a.walk ? S(a.walk + (k > 0 ? 0 : PI)) * .5 : 0; } if (a.parts.head) a.parts.head.rotation.z = a.nod || 0; if (a.shadow) a.shadow.scale.setScalar(Math.max(.5, 1 - a.hop * .4));
  }

  /* ---------- the clock: a story is a list of [seconds, what happens as it goes from 0 to 1] */
  step(dt) {
    this.t += dt; const t = this.t; if (!this.calm) for (const a of this.actors) if (a.kind !== "bus" && !a.busy) { a.sy = 1 + S(t * 2.2 + a.x) * .012; if (a.nod !== undefined || a.parts.head) a.nod = S(t * 1.3 + a.x * 2) * .05; }
    if (this.run) { if (!this.cur) this.next(); else { this.cur.t += dt; const q = Math.min(1, this.cur.t / this.cur.len); if (!this.calm && this.cur.fn) this.cur.fn(q, dt); if (q >= 1) this.next(); } } for (const a of this.actors) this.set(a);
  }
  next() { const r = this.run.next(); if (r.done) { this.cur = null; this.run = null; const f = this.after; this.after = null; f && f(); return; } const [len, fn] = r.value; this.cur = {t: 0, len: Math.max(.02, len), fn}; if (this.calm && fn) fn(1, .02); }
  play(gen, after) { this.run = gen; this.cur = null; this.after = after; }
  say(t, tell = 1) { this.g.say(t, 0); if (tell) this.kit.speak(t); return Math.max(2.4, 1.1 + t.length * .062); }
  look(x, z, w, h = 3.4) { this.focus = [x, z, w, h]; this.g.view(); }
  tone(...a) { this.kit.tone(...a); }

  /* ---------- picking who is who. Everything can be picked, or left to the surprise button. */
  sheet() {
    const g = this.g, e = this.e, kid = this.phase === "who", all = this.everyone().filter((id) => kid || id !== e.k); this.buttons([]);
    if (!kid && !e.f.length) e.f = all.slice(0, 3);
    g.sheet.innerHTML = `<header><h3>${kid ? "Who gets left behind?" : "Who is in the family?"}</h3><div class="pty-pair"><button type="button" class="pty-x soft" data-g="leave">Stop</button></div></header><p class="pty-note">${kid ? "Pick who will guard the house on Christmas Eve." : "Pick everyone who goes on holiday. You can pick up to five."}</p><div class="pty-people">${all.map((id) => { const c = g.char(id); return `<button type="button" data-g="${kid ? "kid" : "fam"}" data-id="${this.kit.esc(id)}" aria-pressed="${kid ? id === e.k : e.f.includes(id)}">${this.kit.charSvg(c, 80)}<span>${this.kit.esc(c.name || "")}</span></button>`; }).join("")}</div><footer><button type="button" class="pty-x soft" data-g="lucky">Surprise me</button>${kid ? "" : `<button type="button" class="pty-x" data-g="start">Start the story</button>`}</footer>`; g.sheet.hidden = false;
  }
  lucky() { const e = this.e, all = mixAll(this.everyone()); e.k = all[0]; e.f = all.slice(1, 4 + Math.floor(Math.random() * 2)); this.scatter(); this.begin(); }
  scatter() { const L = mixAll(LANE), n = 5 + Math.floor(Math.random() * 2); this.e.t = mixAll(TRAP_ORDER).slice(0, n).map((id, i) => [id, ...L[i]]); }
  begin() { this.g.sheet.hidden = true; this.g.save(); this.g.build(); this.g.fit(); this.phase = "story"; this.tray(); this.play(this.leaving(), () => this.setTraps()); }
  buttons(list) { this.g.q(".pty-acts").innerHTML = list.map(([a, n, main]) => `<button type="button" data-g="${a}"${main ? ` class="main"` : ""}>${n}</button>`).join(""); }
  tray() {
    this.g.root.classList.toggle("story", this.phase === "story");     const g = this.g, on = new Set(this.traps.map((t) => t.d[0])); if (this.phase !== "traps") { g.tray.innerHTML = `<p>${this.phase === "sneaks" ? "Tap the sneaks to make them jump!" : this.phase === "end" ? "Play again as often as you like. You can change the people and the traps." : "It's Christmas Eve, and the snow bus is ready to go."}</p>`; return; }
    g.tray.innerHTML = TRAP_ORDER.map((id) => g.btn(`data-g="trap" data-id="${id}"`, "x:" + id, TRAPS[id].n, on.has(id))).join("") + `<button type="button" data-g="scatter"><img alt="" data-pic="t:parcel"><span>Surprise me</span></button>`; g.pics2(g.tray);
  }

  /* ---------- the story */
  *go(list, len, how = {}) { const from = list.map((a) => [a.x, a.z]), step = how.step || 11; let beat = 0; const items = how.round ? this.g.items.filter((i) => i.o.visible && !i.def.flat && i.d[2] < .3) : [];
    yield [len, (q, dt) => { list.forEach((a, i) => { const [x, z] = how.to[i], e = how.ease ? ease(q) : q; a.x = from[i][0] + (x - from[i][0]) * e; a.z = from[i][1] + (z - from[i][1]) * e; for (const it of items) { const dx = a.x - it.d[1], dz = a.z - it.d[3], d = Math.hypot(dx, dz) || .01, R = .62 * Math.max(1, it.d[5]); if (d < R) a.z += (dz >= 0 ? 1 : -1) * Math.sqrt(R * R - dx * dx) * S(q * PI) * .9 - 0; } if (a.kind === "bus") { a.hop = Math.abs(S(q * len * 5)) * .03; return; } a.busy = 1; a.walk = q * len * step + i * 1.2; a.face = Math.atan2(x - from[i][0], z - from[i][1]); a.hop = Math.abs(S(a.walk)) * (a.kind === "who" ? .1 : .05); a.tilt = S(a.walk) * .06; if (q >= 1) { a.walk = 0; a.hop = 0; a.tilt = 0; a.face = null; a.busy = 0; } });
      if (how.follow && q < 1) { const a = list[0]; this.look(clamp(a.x + .5, -3.4, 3.4), a.z - .6, 5.4, 3.2); } beat -= dt; if (beat < 0 && how.pad) { beat = .3; this.tone(this.padN = this.padN === 196 ? 165 : 196, .09, 0, "triangle", .05); } }]; }
  *leaving() {
    const g = this.g, e = this.e, n = e.f.length; this.look(1.1, 2.6, 7.4, 3.7); this.bus = makeBus(); g.scene.add(this.bus); const bus = this.busA = this.actor(this.bus, 2.7, 2.7, "bus"); g.shine(); this.fam = e.f.map((id, i) => this.who(id, -1.5 + i * .72 - (n > 4 ? .3 : 0), 3.9 + (i % 2) * .35)); const sm = this.snowy = this.actor(this.snowman(), .45, 2.8, "snowman"); if (this.own) sm.o.children[0].children[0].scale.setScalar(Math.min(1.2, this.own.d[5]));
    [523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, i * .14, "triangle", .07)); yield [this.say(`The family is off on holiday. Everyone on the snow bus!`)];
    for (const a of [...this.fam]) { yield* this.go([a], .55, {to: [[2.7, 3.45]]}); this.pop(2.7, .9, 3.5); this.gone(a); } this.fam = []; yield* this.hopTo(sm, 2.7, 3.6, 1.2); this.pop(2.7, .9, 3.5); this.gone(sm); this.snowy = null;
    [392, 523].forEach((f, i) => this.tone(f, .2, i * .2, "square", .03)); yield* this.go([bus], 2.2, {to: [[11, 2.4]], ease: 1}); bus.o.visible = false; g.shine();
    const kid = this.kid = this.who(e.k, ...this.spot); this.look(this.spot[0], this.spot[1] - .3, 4.6, 3); this.jump(kid, .3); yield [this.say(`Oops! They took the snowman and forgot ${this.name(e.k)}!`), (q) => { kid.hop = Math.abs(S(q * PI * 3)) * .2 * (1 - q); }]; kid.hop = 0;
    for (const f of [0, .16, .5, .66]) this.tone(1175, .12, f, "sine", .06); yield [this.say("Ring ring! We're coming straight back. Home very soon. We love you!") + .5];
  }
  /* the snowman out of the garden, if there is one */
  home() { return this.own ? [this.own.d[1], this.own.d[3]] : [-.2, 2.9]; }
  snowman() { const o = makeThing("snowman", this.own && this.own.d[6] || "#e0457b", this.own ? this.own.d[7] || 0 : 0), g = new T.Group(), b = new T.Group(); b.name = "body"; b.add(o); g.add(b); g.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.shared = 1; } }); return g; }
  *hopTo(a, x, z, len) { const X = a.x, Z = a.z; yield [len, (q) => { a.x = X + (x - X) * q; a.z = Z + (z - Z) * q; a.hop = Math.abs(S(q * PI * 3)) * .3; if (q >= 1) a.hop = 0; }]; }
  setTraps() { this.phase = "traps"; if (!this.kid) this.kid = this.who(this.e.k, ...this.spot); this.look(0, 2.0, this.wide() ? 9.8 : 8.2, 4.6); this.tray(); this.say("Two sneaks want the biscuits! Put out some silly traps."); this.buttons([["ready", "I'm ready!", 1]]); }
  wide() { return this.g.st.W > this.g.st.H * 1.1; }
  ready() { this.phase = "sneaks"; this.g.save(); this.tray(); this.buttons([]); this.play(this.sneaking(), () => this.sorryNow()); }
  route() { const L = this.traps.slice(), out = []; let x = -5.4, z = 3.6; while (L.length) { L.sort((a, b) => Math.hypot(a.d[1] - x, a.d[2] - z) - Math.hypot(b.d[1] - x, b.d[2] - z)); const t = L.shift(); out.push(t); x = t.d[1]; z = t.d[2]; } return out; }
  *sneaking() {
    const m = this.muddle = this.actor(raccoon(), -5.6, 3.5, "sneak"), h = this.honk = this.actor(goose(), -6.3, 3.9, "sneak"); this.two = [m, h]; this.look(-3.7, 3, 6.4, 3.4); this.say("Shh! Here come Muddle and Honk."); yield* this.go(this.two, 2.4, {to: [[-4.4, 3.5], [-5.1, 3.9]], pad: 1});
    yield [.5]; for (const t of this.route()) { const [id, x, z] = t.d; yield* this.go(this.two, clamp(Math.hypot(x - m.x, z - m.z) / 1.35, .5, 3.4), {to: [[x + .3, z], [x - .32, z + .12]], pad: 1, follow: 1, round: 1}); this.look(clamp(x, -3.4, 3.4), z - .5, 4.4, 2.9); for (const a of this.two) { a.busy = 1; a.face = null; } yield* this[id](t); for (const a of this.two) { Object.assign(a, {busy: 0, hop: 0, tilt: 0, arms: 0, sx: 1, sy: 1, face: null, walk: 0}); } yield [.25]; }
    const [kx, kz] = this.spot; yield* this.go(this.two, clamp(Math.hypot(kx - m.x, kz + 1.3 - m.z) / 1.4, .8, 3.6), {to: [[kx - 1.0, kz + 1.25], [kx + 1.0, kz + 1.35]], pad: 1, follow: 1, round: 1});
    this.look(kx, kz + .4, 5, 3.2); this.jump(this.kid, .4); this.tone(523, .1); this.tone(784, .16, .1); for (const a of this.two) { a.arms = 2; } const k = this.say(`Boo! It's ${this.name(this.e.k)}!`); yield [Math.min(k, 2.6), (q) => { this.kid.hop = Math.abs(S(q * PI * 3)) * .25 * (1 - q); for (const a of this.two) a.hop = S(Math.min(1, q * 2) * PI) * .35; }]; for (const a of this.two) { a.arms = 0; a.hop = 0; }
    yield [this.say("Sorry! We only wanted a biscuit."), (q) => { for (const a of this.two) { a.nod = S(q * PI) * .3; a.busy = q < 1 ? 1 : 0; } }];
  }
  sorryNow() { this.phase = "sorry"; this.buttons([["biscuit", "Give them a biscuit", 1], ["bye", "Wave goodbye"]]); this.g.say("What will you do?", 0); }
  *finish(treat) {
    const g = this.g, [kx, kz] = this.spot, all = this.two; this.buttons([]);
    if (treat) { const L = all.map((a) => { const o = makeThing("gingerman", "#c98446"); o.traverse((m) => { if (m.isMesh) m.geometry = m.geometry.clone(); }); o.scale.setScalar(.34); g.scene.add(o); return [a, o]; }); /* it comes into their paws, and goes up to the mouth three times: open wide, bite, chew */
      const held = (a, h) => { const r = a.o.rotation.y; return new T.Vector3(a.x + S(r) * (.36 + h * .03), .4 + h * .2, a.z + Math.cos(r) * (.36 + h * .03)); }, eat = L.map(([, o]) => nibbles(g, o, "#c98446"));
      yield [1, (q) => { for (const [a, o] of L) { const e = ease(q), h = held(a, 0); o.position.set(kx + (h.x - kx) * e, .7 + (h.y - .7) * e + S(q * PI) * .4, kz + .2 + (h.z - kz - .2) * e); o.rotation.y = q * PI * 2 + a.o.rotation.y; a.reach = .01 + 1.1 * e; } }];
      for (let i = 0; i < 3; i++) { yield [.45, (q) => { for (const [a, o] of L) { o.position.copy(held(a, ease(q))); a.reach = 1.1 + .8 * ease(q); a.nod = 0; } }]; eat.forEach((f) => f()); yield [.65, (q) => { for (const [a, o] of L) { const e = 1 - Math.min(1, q * 1.6); if (i < 2) o.position.copy(held(a, e)); a.reach = 1.1 + .8 * e; a.nod = S(q * PI * 6) * .07; } }]; }
      for (const [a] of L) a.reach = 0; for (const [a, o] of L) { if (o.parent) { g.scene.remove(o); o.traverse((m) => m.isMesh && m.geometry.dispose()); } this.hearts(a.x, 1.2, a.z + .2, 6); } yield [this.say("Yum! Thank you! Merry Christmas!"), (q) => { for (const a of all) { a.arms = .6 + S(q * 20) * .5; a.hop = Math.abs(S(q * PI * 4)) * .12; } }]; }
    else yield [this.say("Bye bye! Merry Christmas!"), (q) => { for (const a of all) { a.arms = .9 + S(q * 22) * .5; } this.kid.tilt = S(q * 18) * .08; }];
    for (const a of all) Object.assign(a, {arms: 0, hop: 0}); this.kid.tilt = 0; this.look(-1.2, kz + 1, 6, 3.4); yield* this.go(all, 2.6, {to: [[-7.4, 3.4], [-7.6, 4.1]], pad: 1}); for (const a of all) this.gone(a); this.two = [];
    if (!this.busA) { this.bus = makeBus(); g.scene.add(this.bus); this.busA = this.actor(this.bus, 9.5, 2.9, "bus"); } const b = this.busA; b.o.visible = true; b.x = 9.5; b.z = 2.9; b.face = PI; this.look(1.1, 2.6, 6.8, 3.6); g.shine(); this.tone(392, .2, 0, "square", .03); this.tone(523, .3, .22, "square", .03); this.say("Here's the snow bus! Everyone is home!"); yield* this.go([b], 2.4, {to: [[3.1, 2.7]], ease: 1}); g.shine();
    const f = this.fam = this.e.f.map((id) => this.who(id, 3, 3.5)), n = f.length, place = (i) => { const k = i - (n - 1) / 2; return [kx + (k >= 0 ? .55 : -.55) + k * .52, kz + .25 + Math.abs(k) * .16]; }; for (const [i, a] of f.entries()) { a.o.visible = false; } for (const [i, a] of f.entries()) { a.o.visible = true; yield* this.go([a], .75, {to: [place(i)]}); } const sm = this.snowy = this.actor(this.snowman(), 3, 3.5, "snowman"), to = this.own ? this.home() : [kx + 2.1, kz + .6]; yield* this.hopTo(sm, ...to, 1.1); this.tone(392, .16, 0, "square", .03); this.tone(392, .16, .22, "square", .03); b.face = 0; yield* this.go([b], 1.7, {to: [[11, 2.7]], ease: 1}); b.o.visible = false; g.shine();
    this.look(kx, kz, 4.8, 3.1); const hug = [this.kid, ...f]; [523, 659, 784, 1047, 1319].forEach((q, i) => this.tone(q, .3, i * .12, "triangle", .08)); let beat = 0; const L = this.say("Big family hug! Merry Christmas!"); yield [L + .8, (q, dt) => { for (const a of hug) { const s = Math.sign(kx - a.x) || 0, e = Math.min(1, q * 4) * (q > .85 ? (1 - q) / .15 : 1); a.tilt = -s * .16 * e; a.hop = Math.abs(S(q * PI * 6 + a.x)) * .05; } beat -= dt; if (beat < 0) { beat = .35; this.hearts(kx + (Math.random() - .5) * 1.6, 1.1, kz + .5, 3); } }]; for (const a of hug) { a.tilt = 0; a.hop = 0; } this.kit.confetti && g.confetti(new T.Vector3(kx, 1.5, kz + .5), 26, 1.7);
  }
  ended() { this.phase = "end"; this.look(0, 1.9, this.wide() ? 8.6 : 7, 4.4); this.tray(); this.g.say("The house is safe, and so are the biscuits!", 4); this.buttons([["again", "Play again", 1], ["change", "Change people"], ["leave", "Back to decorating"]]); }

  /* ---------- what each trap does. Nothing pushes, drops or hurts anyone. */
  jump(a, h = .3) { this.tone(600, .1); this.tone(860, .12, .1); }
  pop(x, y, z) { this.tone(660, .07); this.g.burst(new T.Vector3(x, y, z), 5, .7); }
  hearts(x, y, z, n) { for (let i = 0; i < (this.calm ? 1 : n); i++) this.g.sparks.add({x: x + (Math.random() - .5) * .5, y, z, vx: (Math.random() - .5) * .4, vy: .6 + Math.random() * .4, vz: .1, g: 0, s: .05, life: 1.4, c: pick(["#ff7ab8", "#ff5c7a", "#ffc2d9"]), spin: 1}); }
  wearing(k) { for (const a of this.two) a.parts[k].visible = true; }
  *bells(t) { [1568, 2093, 1760, 2349, 1568, 2093].forEach((f, i) => this.tone(f, .14, i * .11, "sine", .05)); this.g.burst(new T.Vector3(t.d[1], .5, t.d[2] + .2), 10, .9, ["#ffd23f", "#ffffff"]); this.say("Jingle jangle!"); yield [2, (q) => { t.o.rotation.z = S(q * PI * 10) * .05 * (1 - q); this.two.forEach((a, i) => { a.hop = Math.abs(S(q * PI * 3 + i)) * .3 * (1 - q); a.arms = 1.8 * (1 - q); }); }]; t.o.rotation.z = 0; }
  *slime(t) { [180, 150, 190, 140].forEach((f, i) => this.tone(f, .16, i * .28, "sine", .12)); this.wearing("boots"); this.g.puff(new T.Vector3(t.d[1], .1, t.d[2]), "#a5f07f", 8, .1); this.say("Squelch! That tickles!"); yield [2.3, (q) => { this.two.forEach((a, i) => { const k = S(q * PI * 4 + i * PI) * .13; a.sy = 1 + k; a.sx = 1 - k * .5; a.tilt = S(q * PI * 6 + i) * .08; }); }]; }
  *fluff(t) { this.tone(260, .1, 0, "sine", .1); this.wearing("fluff"); this.floaty(t, ["#ffffff", "#f2f8ff"], 26, .05); this.say("Achoo! So much fluff!"); this.tone(900, .08, .9, "triangle", .06); yield [2.4, (q) => { this.two.forEach((a, i) => { const k = (q * 2 + i * .5) % 1; a.nod = k < .5 ? -k * .5 : .35 * (1 - k); a.hop = k > .5 && k < .7 ? .1 : 0; }); }]; }
  floaty(t, cols, n, s) { for (let i = 0; i < (this.calm ? 4 : n); i++) this.g.bits.add({x: t.d[1] + (Math.random() - .5) * .8, y: .4 + Math.random() * .8, z: t.d[2] + .1 + Math.random() * .4, vx: (Math.random() - .5) * 1.2, vy: .9 + Math.random() * .8, vz: (Math.random() - .2) * .6, g: -.9, drag: 1.2, s, life: 2.4 + Math.random(), c: pick(cols), spin: 1, floor: .03}); }
  *bubbles(t) { const B = this.two.map((a) => { const o = new T.Group(), p = new Pen(o); p.ball(.72, "%#c8f3ff", 0, 0, 0, 1, 22); p.ball(1, "*#ffffff", -.28, .38, .5, [.09, .06, .03], 8); done(o); this.g.scene.add(o); return o; }); [523, 659, 784, 988].forEach((f, i) => this.tone(f, .3, i * .22, "sine", .05)); this.say("Whee! We're floating!");
    yield [3, (q) => { this.two.forEach((a, i) => { a.hop = S(q * PI) * .75; a.tilt = S(q * PI * 3 + i) * .12; a.arms = .8; B[i].position.set(a.x, .58 + a.hop, a.z + .02); B[i].scale.setScalar(Math.min(1, q * 8)); }); }]; for (const o of B) { this.g.burst(o.position.clone(), 8, .9, ["#c8f3ff", "#ffffff"]); this.g.scene.remove(o); this.trashIt(o); } this.tone(1200, .05); this.tone(1400, .05, .08); }
  *snow(t) { this.tone(140, .5, 0, "sine", .1); this.floaty(t, ["#ffffff"], 30, .045); this.g.puff(new T.Vector3(t.d[1], .7, t.d[2] + .2), "#ffffff", 12, .2); this.wearing("snow"); this.say("Brr! We look like snowmen!"); yield [2.3, (q) => { this.two.forEach((a, i) => { a.tilt = S(q * 60 + i) * .025 * (1 - q * .5); a.sx = .97; }); }]; }
  *wrap(t) { [440, 554, 659, 880].forEach((f, i) => this.tone(f, .12, i * .13)); this.say("Oh! Now we're presents!"); let on = 0; yield [2.4, (q) => { this.two.forEach((a, i) => { const e = Math.min(1, q * 1.6); a.o.rotation.y = 0; a.face = e < 1 ? ease(e) * PI * 4 * (i ? -1 : 1) : null; if (e < 1) a.o.rotation.y = a.face; a.hop = q > .7 ? Math.abs(S(q * PI * 6)) * .1 : 0; }); if (!on && q > .35) { on = 1; this.wearing("bow"); this.g.burst(new T.Vector3(t.d[1], .8, t.d[2] + .3), 10, .9, ["#ff4f5e", "#ffd23f"]); } }]; }
  *dance(t) { const L = [0, 4, 7, 4, 9, 7, 12, 7, 9, 4, 7, 0]; L.forEach((s, i) => { this.tone(392 * 2 ** (s / 12), .16, i * .24, "triangle", .07); if (i % 2 === 0) this.tone(98, .12, i * .24, "sine", .1); }); this.say("We can't stop dancing!"); yield [3, (q) => { this.two.forEach((a, i) => { const k = q * 3 / .48 * PI + i * PI; a.hop = Math.abs(S(k)) * .16; a.tilt = S(k) * .2; a.arms = 1.2 + S(k) * .7; }); }]; }
  *cushion(t) { yield [.45, (q) => { this.two[0].hop = S(q * PI) * .25; }]; for (let i = 0; i < 9; i++) this.tone(120 - i * 5 + (i % 2) * 24, .07, i * .055, "sawtooth", .055); this.say("Pffft! That wasn't me!"); yield [2.2, (q) => { t.o.scale.y = 1 - S(Math.min(1, q * 2) * PI) * .6; this.two.forEach((a, i) => { a.sy = 1 + S(q * PI * 12) * .035 * (1 - q); a.tilt = (i ? -1 : 1) * S(q * PI) * .12; }); }]; t.o.scale.y = 1; }

  /* ---------- fingers */
  hitTrap(x, y) { const g = this.g, h = g.st.aim(x, y).intersectObjects(this.traps.map((t) => t.o), true)[0]; if (h) { let o = h.object; while (o && !o.userData.trap) o = o.parent; if (o) return o.userData.trap; } let best = null, bd = 44; const v = new T.Vector3(); for (const t of this.traps) { v.set(t.d[1], .2, t.d[2]).project(g.camera); const d = Math.hypot((v.x + 1) / 2 * g.st.W - x, (1 - v.y) / 2 * g.st.H - y); if (d < bd) { bd = d; best = t; } } return best; }
  down(x, y) { this.drag = this.phase === "traps" ? {t: this.hitTrap(x, y), x, y} : null; if (this.phase === "sneaks" || this.phase === "sorry") { const v = new T.Vector3(); for (const a of this.two || []) { v.set(a.x, .6, a.z).project(this.g.camera); if (Math.hypot((v.x + 1) / 2 * this.g.st.W - x, (1 - v.y) / 2 * this.g.st.H - y) < 70) { this.tone(a === this.honk ? 330 : 620, .1, 0, a === this.honk ? "square" : "triangle", a === this.honk ? .04 : .08); this.g.burst(new T.Vector3(a.x, 1.1, a.z + .2), 6, .8); const p = a.parts.head; if (p && !this.calm) this.g.tween(.4, (q) => { p.position.y = p.userData.y0 = p.userData.y0 || p.position.y; p.position.y = p.userData.y0 + S(q * PI) * .12; }); } } } }
  move(x, y) { const d = this.drag; if (!d || !d.t) return; if (!d.go && Math.hypot(x - d.x, y - d.y) < 7) return; d.go = 1; const r = this.g.st.aim(x, y).ray, q = -r.origin.y / r.direction.y; if (q > 0) { const p = r.origin.clone().addScaledVector(r.direction, q); let X = clamp(p.x, -4.4, 4.6), Z = clamp(p.z, this.spot[1] + 1.1, 4.7); d.t.d[1] = r2(X); d.t.d[2] = r2(Z); d.t.o.position.set(X, 0, Z); this.g.st.r.shadowMap.needsUpdate = true; } const out = y > this.g.st.H + 26; if (out !== d.out) { d.out = out; this.g.say(out ? "Let go to put it away" : "", 0); } }
  up(x, y, real) { const d = this.drag; this.drag = null; if (!d || !d.t) return; if (d.go) { if (real && y > this.g.st.H + 26) { this.lift(d.t); this.tone(330, .12); this.g.say("", 0); this.tray(); } else { this.g.shine(); this.g.save(); this.tone(520, .07); } return; } this.tone(700, .08); const o = d.t.o; this.g.tween(.5, (q) => { o.rotation.z = S(q * PI * 4) * .1 * (1 - q); }, () => { o.rotation.z = 0; }); }
  click(D) {
    const a = D.g, e = this.e; if (a === "leave") return this.g.eveOff(); if (a === "kid") { e.k = D.id; e.f = e.f.filter((x) => x !== D.id); this.tone(660, .09); this.phase = "family"; return this.sheet(); }
    if (a === "fam") { e.f = e.f.includes(D.id) ? e.f.filter((x) => x !== D.id) : [...e.f, D.id].slice(-5); this.tone(620, .07); const l = this.g.sheet.scrollTop, none = !e.f.length; if (none) e.f = [D.id]; this.sheet(); this.g.sheet.scrollTop = l; return; } if (a === "lucky") return this.lucky(); if (a === "start") return this.begin();
    if (a === "skip") { const keep = this.phase; this.run = null; this.cur = null; this.g.kit.hush(); if (keep === "story") { this.g.build(); this.setTraps(); } return; }
    if (a === "trap") { const t = this.traps.find((x) => x.d[0] === D.id); if (t) { this.lift(t); this.tone(330, .1); } else { const [x, z] = LANE.find(([x, z]) => !this.traps.some((t) => Math.hypot(t.d[1] - x, t.d[2] - z) < .7)) || pick(LANE), d = [D.id, x, z]; e.t.push(d); const n = this.lay(d); this.g.shine(); this.g.save(); this.tone(660, .09); this.tone(880, .1, .07); this.g.burst(new T.Vector3(x, .4, z), 6, .7); this.g.tween(.35, (q) => { n.o.scale.setScalar(Math.max(.01, q < .7 ? q / .7 * 1.12 : 1.12 - (q - .7) / .3 * .12)); }, () => { n.o.scale.setScalar(1); this.g.shine(); }); } return this.g.keep(() => this.tray()); }
    if (a === "scatter") { for (const t of [...this.traps]) this.lift(t); this.scatter(); for (const d of e.t) this.lay(d); this.g.shine(); this.g.save(); this.tone(523, .1); this.tone(784, .14, .1); return this.g.keep(() => this.tray()); }
    if (a === "ready") return this.ready(); if (a === "biscuit" || a === "bye") { this.phase = "home"; return this.play(this.finish(a === "biscuit"), () => this.ended()); }
    if (a === "again") return this.begin(); if (a === "change") { this.phase = "who"; return this.sheet(); }
  }
}
