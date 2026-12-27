/* Kids Quiz House sea: hold a finger in the water and your character swims to it. Legs or a mermaid tail, friends to tap, five secret passages,
   and little toys to find and keep. No air to run out of, nothing to finish, nothing counted.
   Opened from My World: open(box, kit), close(). Keeps everything under S.sea: {who, tail, toys, out}. */
import {T, ball, Bits, release} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {U, wetAll, dropMats, clamp, ease} from "./forge.js";
import {makeWorld, hold, floorY, PASSAGES, X0, X1} from "./world.js";
import {makeTurtle, makeDolphin, makeOctopus, makePuffer, makeJelly, makeSeahorse, makeCrab, makeWhale, makeRay, Shoal} from "./creatures.js";
import {makeToy, toyOk, toyName, surprise} from "./toys.js";
import {Swimmer, swimSpec, tailOf, ownTail} from "./swimmer.js";
import {dice} from "./forge.js";

const ICON = {
  tail: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 5h14c3 11-1 18-5 25-1 2-1 3 0 5h-4c1-2 1-3 0-5C18 23 14 16 17 5Z" fill="#17c1b4"/><path d="M24 33C20 30 11 31 6 41c8 1 14 0 18-4 4 4 10 5 18 4-5-10-14-11-18-8Z" fill="#8ff0e4" stroke="#17c1b4" stroke-width="2" stroke-linejoin="round"/><path d="M18 12q3 4 6 0 3 4 6 0M18 19q3 4 6 0 3 4 5 0" fill="none" stroke="#8ff0e4" stroke-width="2"/></svg>`,
  legs: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5h22l-2 16h-7l-2-7-2 7h-7Z" fill="#ffc531"/><path d="M18 21v13M30 21v13" stroke="#dea377" stroke-width="6" stroke-linecap="round"/><path d="M15 33h6l1 10H7c0-5 5-6 8-10ZM27 33h6c3 4 8 5 8 10H26Z" fill="#ff8a5c"/></svg>`,
  toys: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 22C7 10 15 5 24 5s17 5 19 17Z" fill="#ffb648"/><path d="M5 22h38v18a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" fill="#c98a4c"/><path d="M5 22h38v5H5Z" fill="#8f5a33"/><path d="M14 8v14M34 8v14" stroke="#e0932f" stroke-width="3"/><rect x="19" y="19" width="10" height="12" rx="3" fill="#ffe27a"/></svg>`,
  big: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 19V8h11M29 8h11v11M40 29v11H29M19 40H8V29" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  small: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 8v11H8M40 19H29V8M29 40V29h11M8 29h11v11" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  down: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6v24M13 21l11 11 11-11" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 42h32" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`,
};
let live = null;
export function open(box, kit) { close(); live = new Sea(box, kit); window.KQSea = {close, sea: live}; return live.ready; }
export function close() { const s = live; live = null; if (s) s.end(); }

const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
class Sea {
  constructor(box, kit) {
    this.kit = kit; this.box = box; this.calm = kit.calm; this.off = [];
    const S = kit.S, d = S.sea && typeof S.sea === "object" ? S.sea : (S.sea = {}); if (!Array.isArray(d.toys)) d.toys = []; if (!Array.isArray(d.out)) d.out = []; if (!d.tail || typeof d.tail !== "object") d.tail = {}; this.d = d;
    if (!canDo3D()) { box.innerHTML = `<div class="start"><h1>The sea can't open here</h1><p>This device can't draw 3D pictures. Try it on another one.</p></div>`; this.ready = Promise.resolve(); return; }
    if (!document.getElementById("seaCss")) { const l = document.createElement("link"); l.id = "seaCss"; l.rel = "stylesheet"; l.href = new URL("./sea.css", import.meta.url).href; document.head.append(l); }
    box.innerHTML = `<div class="sea" id="seaRoot"><div class="seaview" id="seaView" tabindex="0" role="application" aria-label="The sea. Hold a finger in the water to swim, or use the arrow keys."></div>
      <div class="seabar"><button type="button" class="seab" id="seaWho" aria-label="Change who swims"></button><button type="button" class="seab" id="seaTail" aria-label="Legs or mermaid tail"></button><button type="button" class="seab" id="seaToys">${ICON.toys}<b>My toys</b></button></div>
      <button type="button" class="seab seabig" id="seaBig" aria-label="Fill the screen">${ICON.big}</button>
      <button type="button" class="seab seaput" id="seaPut" hidden>${ICON.down}<b>Put it here</b></button>
      <p class="seasay" id="seaSay" role="status"></p><div class="seahint" id="seaHint" hidden><i></i><span>Hold your finger in the water</span></div><div class="seasheet" id="seaSheet" hidden></div></div>`;
    this.$ = (id) => box.querySelector("#" + id); this.view = this.$("seaView");
    // let "Opening…" paint before the busy part
    this.ready = new Promise((ok, no) => setTimeout(() => { if (live !== this || !kit.alive()) return ok(); try { this.build(); ok(); } catch (e) { this.end(); no(e); } }, 30));
  }
  on(el, ev, fn, o) { el.addEventListener(ev, fn, o); this.off.push(() => el.removeEventListener(ev, fn, o)); }

  /* ---------- everybody who can swim: the child's own characters, their dress-up people, then the ready-made friends */
  people() { const k = this.kit, a = k.chars().map((c) => ({id: "c:" + c.id, c, n: c.name})), b = (Array.isArray(k.S.people) ? k.S.people : []).filter((p) => p && p.c).map((c) => ({id: "p:" + c.id, c, n: c.name, person: true})), f = k.friends.filter((x) => !a.some((y) => y.c.from === x.id)).map((c) => ({id: "f:" + c.id, c, n: c.name})); return [...a, ...b, ...f]; }
  who() { const l = this.people(), av = this.kit.P.avatar && this.kit.P.avatar.ch; return l.find((x) => x.id === this.d.who) || l.find((x) => x.id === "c:" + av) || l[0]; }
  swim(w, first) {
    const old = this.sw, on = this.d.tail[w.id] ?? ownTail(w.c); this.w = w; const s = new Swimmer(swimSpec(w.c, w.person), {calm: this.calm, tail: tailOf(w.c, w.person)}); s.setTail(on); this.scene.add(s.root); if (old) { s.root.position.copy(old.root.position); old.dispose(); } this.sw = s; s.happy(1.4); this.bar(); if (!first) this.puff(this.me.x, this.me.y, 14);
  }
  bar() { const w = this.w, on = this.sw.hasTail; this.$("seaWho").innerHTML = `<span class="seaface">${this.face(w)}</span><b>${this.kit.esc(w.n || "Me")}</b>`; this.$("seaWho").setAttribute("aria-label", `Swimming: ${w.n || "me"}. Change who swims`); this.$("seaTail").removeAttribute("aria-label"); this.$("seaTail").innerHTML = `${on ? ICON.legs : ICON.tail}<b>${on ? "Legs" : "Mermaid tail"}</b>`; }
  face(w) { if (!w.person) return this.kit.charSvg(w.c, "face"); const k = "p" + w.id + JSON.stringify(w.c).length; if (!this.st.icons[k]) { let s; this.st.icon(k, () => { s = new Swimmer(swimSpec(w.c, true), {calm: true}); s.p.J.legL.visible = s.p.J.legR.visible = false; const g = new T.Group(); g.add(s.p.J.head); s.p.J.head.rotation.set(0, 0, 0); s.p.J.head.position.set(0, 0, 0); return g; }); s && s.p.dispose(); this.st.size(); } return `<img src="${this.st.icons[k]}" alt="">`; }

  /* ---------- making the sea */
  build() {
    const kit = this.kit, calm = this.calm, scene = this.scene = new T.Scene(), st = this.st = new Stage(this.view, {calm, onLost: () => { if (live === this) { this.end(); live = null; kit.home(); } }}); st.r.shadowMap.enabled = false; st.scene = scene; st.camera = this.cam = new T.PerspectiveCamera(36, 1, .8, 90);
    st.light(scene, {at: [5, 12, 8], sunK: 2.1}); this.lamp = new T.PointLight("#ffffff", 0, 9, 1.4); scene.add(this.lamp); this.world = makeWorld(scene); U.uT.value = 40;
    this.me = {x: 10.6, y: -2.4, vx: 0, vy: 0, away: false}; this.t = 0; this.goal = null; this.keys = {}; this.held = null; this.swam = 0; this.sayT = 0; this.inn = -1; this.air = 0; this.doorT = 4;
    this.bub = new Bits(scene, ball(1, 10), new T.MeshStandardMaterial({color: "#ffffff", transparent: true, opacity: .55, roughness: .05, depthWrite: false}), 150); this.drops = new Bits(scene, ball(1, 7), new T.MeshStandardMaterial({color: "#dffcff", roughness: .1}), 110); this.spark = new Bits(scene, new T.OctahedronGeometry(1), new T.MeshBasicMaterial({color: "#ffffff"}), 90);
    this.creatures(); this.swim(this.who(), true); this.hide(); for (const o of this.d.out = this.d.out.filter((o) => o && toyOk(o.w) && isFinite(o.x) && isFinite(o.y))) this.place(o);
    this.lampT = 0; st.size(); this.fit(true); const ro = this.ro = new ResizeObserver(() => { st.size(); this.fit(); }); ro.observe(this.view); this.wire(); this.frame = this.frame.bind(this); st.start(this.frame);
    if (!this.d.seen) { this.$("seaHint").hidden = false; } kit.speak("Let's go for a swim!");
  }
  creatures() {
    const s = this.scene, add = (c, o) => { Object.assign(c, o); wetAll(c.g); s.add(c.g); this.cr.push(c); return c; }, r = dice(5); this.cr = [];
    this.turtle = add(makeTurtle(), {kind: "turtle", q: 0, dir: 1, x: 21, y: -4, z: -2.3}); this.whale = add(makeWhale(), {kind: "whale", x: 30, dir: 1, y: -5.2, z: -13}); add(makeRay(), {kind: "ray", x: 48, y: -5, z: -2.4, q: 1}); add(makeRay("#ff9fc0"), {kind: "ray", x: 66, y: -7, z: -3, q: 4});
    add(makeOctopus(), {kind: "octo", x: 43.6, y: floorY(43.6) - .05, z: -1.7}); [[15.5, -4.2, "#ffd75e"], [36.5, -5.2, "#a8e06c"], [57.8, -7, "#ffa6c9"]].forEach(([x, y, c], i) => add(makePuffer(c), {kind: "puffer", x, y, z: -.7, hx: x, hy: y, q: i * 2}));
    [[59.5, -5.6, "#ff9fd0"], [63.2, -8.2, "#a7b8ff"], [67, -5.2, "#8ff0e2"], [70.6, -8.6, "#d5a5ff"], [74, -5.8, "#ffc58f"], [34.4, -3.2, "#8fd8ff"]].forEach(([x, y, c], i) => add(makeJelly(c), {kind: "jelly", x, y, z: -.25, hx: x, hy: y, q: i * 1.4, vy: 0}));
    [[29.4, -5.8, "#ffb03d", "#ff6f9c"], [33.4, -6.4, "#7fe0c0", "#7b5cff"], [37.2, -7, "#ff9ac4", "#ffc531"]].forEach(([x, y, a, b], i) => add(makeSeahorse(a, b), {kind: "horse", x, y, z: -.8, hx: x, hy: y, q: i * 2}));
    [[20.6, "#ff6b57"], [41.6, "#ff9a3d"], [58.6, "#7b9cff"], [77.6, "#ff7ab8"]].forEach(([x, c]) => add(makeCrab(c), {kind: "crab", x, y: 0, z: .35, hx: x, to: x, wait: r(3)})); this.dolphins = [["#8fb7f2", 0], ["#c9a3ff", 1]].map(([c, i]) => add(makeDolphin(c), {kind: "dolphin", x: 14 + i * 26, y: -1.4, z: -1.3 - i * 1.1, dir: i ? -1 : 1, jump: -1, wait: 3 + i * 4}));
    this.shoals = [new Shoal(0, 13, [20, -3.6, -2.2], [6, 1.6], r), new Shoal(1, 11, [35, -4.4, -2.4], [7, 1.8], r), new Shoal(2, 14, [51, -5.4, -1.8], [7, 2], r), new Shoal(3, 11, [67, -8, -2.2], [6, 2.2], r), new Shoal(4, 12, [44, -3, -4], [30, 1.2], r)]; for (const q of this.shoals) s.add(q.m);
  }
  /* a surprise toy in each hiding place. Found ones wash in again later, somewhere the child isn't looking. */
  hide() { this.nooks = PASSAGES.flatMap((p) => p.nook.map(([x, y], j) => ({p: p.i, x, y, toy: null, bub: null, back: 0}))); for (const n of this.nooks) this.fill(n); }
  fill(n) { const w = surprise(this.d.toys, this.nooks.map((q) => q.toy && q.toy.word).filter(Boolean)), t = makeToy(w); wetAll(t.g); t.g.scale.setScalar(.78); t.g.position.set(n.x, n.y, -.1); t.g.rotation.y = -.35; if (!n.bub) { n.bub = new T.Mesh(ball(.62, 26), this.bubM = this.bubM || new T.MeshStandardMaterial({color: "#e8fbff", roughness: .04, transparent: true, opacity: .26, depthWrite: false, emissive: "#bff4ff", emissiveIntensity: .25})); n.bub.position.set(n.x, n.y, -.1); n.bub.renderOrder = 4; this.scene.add(n.bub); } n.bub.visible = true; this.scene.add(t.g); n.toy = t; }

  /* ---------- toys */
  have(w) { return this.d.toys.includes(w); }
  find(n) {
    const t = n.toy; n.toy = null; n.bub.visible = false; n.back = 100; this.scene.remove(t.g); this.kill(t); const fresh = !this.have(t.word); if (fresh) this.d.toys.push(t.word); this.kit.save(); this.carry(t.word); this.held.act(); this.sw.happy(2.4); if (!this.inn || !this.calm) this.sw.spin(); this.glitter(n.x, n.y, 26); this.puff(n.x, n.y, 10);
    [659, 784, 988, 1319].forEach((f, i) => this.kit.tone(f, .22, i * .09, "triangle", .09)); this.say(`You found ${/s$/.test(t.name) ? "some" : /^[aeiou]/i.test(t.name) ? "an" : "a"} ${t.name}! It's yours to keep.`, 5); this.kit.speak(`Surprise! A ${t.name}!`); const b = this.$("seaToys"); b.classList.remove("got"); void b.offsetWidth; b.classList.add("got");
  }
  kill(t) { t.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); t.g.parent && t.g.parent.remove(t.g); }
  carry(w) { if (this.held) this.kill(this.held); const o = this.out.findIndex((q) => q.toy.word === w); if (o >= 0) { this.kill(this.out[o].toy); this.out.splice(o, 1); this.keepOut(); } const t = this.held = makeToy(w); wetAll(t.g); t.g.scale.setScalar(.62); t.p = new T.Vector3(this.me.x, this.me.y, .8); t.g.position.copy(t.p); this.scene.add(t.g); this.$("seaPut").hidden = false; }
  get out() { return this._out = this._out || []; }
  keepOut() { this.d.out = this.out.map((o) => ({w: o.toy.word, x: +o.x.toFixed(2), y: +o.y.toFixed(2)})); this.kit.save(); }
  place(o) { const t = makeToy(o.w); wetAll(t.g); t.g.scale.setScalar(.85); t.g.rotation.y = -.4; const q = {toy: t, x: clamp(o.x, X0, X1), y: o.y, at: o.from ?? o.y, r: rnd(0, 6)}; t.g.position.set(q.x, q.at, .25); this.scene.add(t.g); this.out.push(q); return q; }
  /* let go of the toy: it sinks gently and stays there, also next time */
  putDown() { const t = this.held; if (!t) return; const x = clamp(this.me.x + this.sw.dir * .7, X0 + .5, X1 - .5); let y = Math.min(this.me.y, -.3), inn = this.inn; for (let i = 0; i < 500; i++) { const q = {x, y: y - .05}; hold(q, .42); if (q.y > y - .049 || Math.abs(q.x - x) > .02) break; y = q.y; } const w = t.word; this.kill(t); this.held = null; this.$("seaPut").hidden = true; if (this.out.length >= 16) { this.kill(this.out[0].toy); this.out.shift(); } this.place({w, x, y, from: this.me.y}); this.keepOut(); this.puff(x, this.me.y, 6); this.kit.tone(392, .16, 0, "sine", .06); this.kit.tone(294, .22, .1, "sine", .06); }
  play(t) { t.act(); (t.tune || []).forEach((f, i) => f && this.kit.tone(f, .16, i * .13, "triangle", .08)); }

  /* ---------- touch, mouse and keys */
  wire() {
    const v = this.view, P = (e) => { const b = v.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    this.on(v, "pointerdown", (e) => { e.preventDefault(); try { v.setPointerCapture(e.pointerId); } catch (x) {} v.focus({preventScroll: true}); const [x, y] = P(e); this.ptr = {id: e.pointerId, x, y, sx: x, sy: y, t: 0, hit: this.hit(x, y), move: false}; });
    this.on(v, "pointermove", (e) => { const p = this.ptr; if (!p || p.id !== e.pointerId) return; [p.x, p.y] = P(e); if (Math.hypot(p.x - p.sx, p.y - p.sy) > 14) p.move = true; });
    const up = (e) => { const p = this.ptr; if (!p || p.id !== e.pointerId) return; this.ptr = null; if (e.type === "pointercancel") return; if (p.hit && p.t < .32 && !p.move) return this.tap(p.hit); if (p.t < .3) { const [x, y] = this.water(p.x, p.y); this.go({x, y}); } else this.goal = null; };
    this.on(v, "pointerup", up); this.on(v, "pointercancel", up); this.on(v, "lostpointercapture", up); this.on(v, "contextmenu", (e) => e.preventDefault()); this.on(v, "touchstart", (e) => e.preventDefault(), {passive: false});
    const K = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}; this.on(v, "keydown", (e) => { if (K[e.key]) { e.preventDefault(); this.keys[e.key] = K[e.key]; this.goal = null; } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (this.held) this.play(this.held); else this.sw.wave(); } }); this.on(v, "keyup", (e) => { delete this.keys[e.key]; }); this.on(v, "blur", () => { this.keys = {}; }); this.on(window, "blur", () => { this.ptr = null; this.keys = {}; });
    this.$("seaWho").onclick = () => this.whoSheet(); this.$("seaToys").onclick = () => this.toySheet(); this.$("seaPut").onclick = () => this.putDown(); this.$("seaBig").onclick = () => this.big(!this.isBig);
    this.$("seaTail").onclick = () => { const on = !this.sw.hasTail; this.sw.setTail(on); wetAll(this.sw.root); this.d.tail[this.w.id] = on; this.kit.save(); this.bar(); this.sw.spin(); this.glitter(this.me.x, this.me.y - .4, 24); [523, 659, 784, 1047].forEach((f, i) => this.kit.tone(f, .2, i * .07, "sine", .08)); };
  }
  big(on) { this.isBig = on; document.body.classList.toggle("seafull", on); this.$("seaRoot").classList.toggle("full", on); const b = this.$("seaBig"); b.innerHTML = on ? ICON.small : ICON.big; b.setAttribute("aria-label", on ? "Make it smaller" : "Fill the screen"); this.st.size(); this.fit(); }
  water(x, y) { const r = this.st.aim(x, y).ray, k = -r.origin.z / r.direction.z; return [r.origin.x + r.direction.x * k, r.origin.y + r.direction.y * k]; }
  px(x, y, z) { const v = this.V = this.V || new T.Vector3(); v.set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.st.W, (1 - v.y) / 2 * this.st.H, v.z]; }
  /* what is under the finger? Things are a bit bigger to touch than they look */
  hit(x, y) {
    const k = this.unit, L = [], add = (o, X, Y, Z, r, what) => { const [a, b, c] = this.px(X, Y, Z); if (c > 1) return; const d = Math.hypot(a - x, b - y), R = Math.max(30, r * k * this.dist / (this.dist - Z)); if (d < R) L.push({o, what, s: d / R + Math.max(0, -Z) * .04}); };
    const seen = (px, py) => this.inn >= 0 ? py < floorY(px) + .3 : py > floorY(px) - .6; if (this.held) add(this.held, this.held.p.x, this.held.p.y, this.held.p.z, .5, "toy"); for (const o of this.out) if (seen(o.x, o.y)) add(o.toy, o.x, o.at, .25, .55, "toy"); add(this.sw, this.me.x, this.me.y, 0, .6, "me");
    if (this.inn < 0) { for (const c of this.cr) add(c, c.g.position.x, c.g.position.y + (c.kind === "octo" ? .8 : c.kind === "crab" ? .3 : 0), c.g.position.z, c.r, "friend"); for (const o of this.world.organ) add(o, o.x, o.y - .5, o.z, .3, "note"); this.world.seats.forEach((s, i) => add(s, s[0], s[1] - (s[2] === "sit" ? 0 : .5), s[2] === "sit" ? -.4 : -1.4, s[2] === "sit" ? 1.1 : 1.0, "seat")); for (const d of this.world.doors) add(d, d.x, d.y + .6, 0, 1.2, "door"); const l = this.world.lamp; add(l, l[0], l[1], l[2], 1.2, "lamp"); for (const s of this.shoals) add(s, s.at.x, s.at.y, s.at.z, .6, "shoal"); }
    L.sort((a, b) => a.s - b.s); return L[0] || null;
  }
  go(g) { this.goal = g; if (this.rest) this.leave(); }
  leave() { if (!this.rest) return; const r = this.rest; this.rest = null; this.me.vy = r.turtle ? 1.5 : r.seat && r.seat[2] === "sit" ? -1 : .8; this.me.vx = this.sw.dir * 1.2; }
  tap({o, what}) {
    const k = this.kit, me = this.me, near = (x, y) => Math.hypot(me.x - x, me.y - y);
    if (what === "toy") return this.play(o); if (what === "me") { this.sw.wave(); k.tone(660, .1); k.tone(880, .14, .09); return; }
    if (what === "note") return this.note(o); if (what === "lamp") { this.lampT = 5; [392, 523, 659].forEach((f, i) => k.tone(f, .4, i * .16, "sine", .07)); return; } if (what === "shoal") { o.play = 7; o.rest = 7; k.tone(988, .08); k.tone(1175, .08, .08); k.tone(1319, .1, .16); return; }
    if (what === "seat") return this.go({x: o[0], y: o[1], seat: o}); if (what === "door") { o.say(); this.puff(o.x, o.y + .8, 9); k.tone(330, .12, 0, "triangle", .08); k.tone(440, .16, .1, "triangle", .08); return this.go({x: o.x, y: o.y + 1.5}); }
    o.tap(); const p = o.g.position; if (o.kind === "turtle") { this.go({turtle: true, x: p.x, y: p.y}); k.tone(392, .16, 0, "sine", .08); k.tone(523, .2, .14, "sine", .08); } if (o.kind === "whale") { [98, 131, 165, 147, 196].forEach((f, i) => k.tone(f, .9, i * .55, "sine", .13)); for (let i = 0; i < 16; i++) setTimeout(() => live === this && this.puff(o.g.position.x + o.dir * 1.2, o.g.position.y + 1.6, 1, .2, -12.6), i * 170); }
    if (o.kind === "octo") { const n = o.tapN = (o.tapN || 0) + 1; [0, 4, 7].forEach((s, i) => k.tone(262 * Math.pow(2, (s + n % 5 * 2) / 12), .14, i * .09, "triangle", .08)); } if (o.kind === "puffer") { k.tone(220, .1, 0, "triangle", .08); k.tone(330, .12, .08, "triangle", .08); k.tone(494, .2, .16, "triangle", .08); this.puff(p.x + .4, p.y, 5); } if (o.kind === "jelly") this.boing(o); if (o.kind === "horse") { k.tone(784, .1); k.tone(988, .1, .09); k.tone(784, .12, .18); } if (o.kind === "crab") [523, 659, 523, 784].forEach((f, i) => k.tone(f, .09, i * .15, "square", .025)); if (o.kind === "dolphin") { k.tone(1400, .07, 0, "sine", .06); k.tone(1900, .08, .07, "sine", .06); k.tone(1600, .07, .16, "sine", .06); o.wait = 0; } if (o.kind === "ray") { k.tone(440, .3, 0, "sine", .06); k.tone(660, .3, .18, "sine", .06); }
  }
  note(o) { if (o.t > .25) return; o.t = 1; this.kit.tone(o.hz, .55, 0, "sine", .1); this.kit.tone(o.hz * 2, .3, 0, "sine", .025); this.puff(o.x, o.y + .1, 2, .1, o.z); }
  boing(o) { o.tap(); this.kit.tone(262, .12, 0, "sine", .09); this.kit.tone(523, .2, .07, "sine", .08); }

  /* ---------- little effects */
  puff(x, y, n, s = .5, z = .2) { for (let i = 0; i < n; i++) { const Y = y + rnd(-s, s) * .7, v = rnd(.9, 1.7); if (Y < 0) this.bub.add({x: x + rnd(-s, s), y: Y, z: z + rnd(-.3, .4), vx: rnd(-.3, .3), vy: v, g: 0, s: rnd(.035, .12), life: Math.min(3.4, (-Y) / v + .05), spin: 0}); } }
  glitter(x, y, n) { const C = ["#fff3a0", "#ffffff", "#ff9fd0", "#9fe8ff", "#c9ffb0"]; for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.8, 2.6); this.spark.add({x, y, z: .7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(0, .8), g: -.3, drag: 1.6, s: rnd(.03, .075), life: rnd(.8, 1.7), spin: 4, c: pick(C)}); } }
  splash(x, big) { const n = big ? 34 : 14; for (let i = 0; i < n; i++) this.drops.add({x: x + rnd(-.5, .5), y: .05, z: rnd(-.3, .9), vx: rnd(-1.6, 1.6), vy: rnd(1.5, big ? 5.4 : 3), vz: rnd(-.3, .7), g: -9, s: rnd(.035, .1), life: 1.3, floor: -.3}); if (big) this.puff(x, -.7, 16, .6); if (this.t - (this.spT || -9) < .12) return; this.spT = this.t; for (let i = 0; i < (big ? 11 : 5); i++) this.kit.tone(rnd(500, 2100) * (1 - i * .03), .07, i * .022, "triangle", big ? .045 : .025); }
  say(t, s = 3) { const e = this.$("seaSay"); e.textContent = t; e.classList.add("on"); this.sayT = s; }

  /* ---------- sheets */
  sheet(title, html) { const s = this.$("seaSheet"); s.hidden = false; s.innerHTML = `<div class="seapan" role="dialog" aria-label="${title}"><header><h3>${title}</h3><button type="button" class="seax" aria-label="Close">✕</button></header><div class="seagrid">${html}</div></div>`; const shut = () => { s.hidden = true; s.innerHTML = ""; this.view.focus({preventScroll: true}); }; s.onclick = (e) => { if (e.target === s) shut(); }; s.querySelector(".seax").onclick = shut; s.onkeydown = (e) => { if (e.key === "Escape") shut(); }; s.querySelector(".seax").focus({preventScroll: true}); this.ptr = null; this.keys = {}; return {s, shut}; }
  whoSheet() { const l = this.people(), {s, shut} = this.sheet("Who's swimming?", l.map((w, i) => `<button type="button" class="seait${w.id === this.w.id ? " on" : ""}" data-w="${i}" aria-pressed="${w.id === this.w.id}"><span>${this.face(w)}</span><b>${this.kit.esc(w.n || "Someone")}</b></button>`).join("")); s.querySelectorAll("[data-w]").forEach((b) => b.onclick = () => { const w = l[+b.dataset.w]; this.d.who = w.id; this.kit.save(); shut(); this.swim(w); this.sw.wave(); this.kit.tone(660, .12); this.kit.tone(880, .16, .1); }); }
  toySheet() { const l = [...this.d.toys].filter(toyOk).reverse(), pic = (w) => this.st.icon("t" + w, () => makeToy(w).g, [.15, -.45, 0]), {s, shut} = this.sheet("My sea toys", l.length ? l.map((w) => `<button type="button" class="seait" data-t="${w}"><span><img src="${pic(w)}" alt=""></span><b>${toyName(w)}</b></button>`).join("") : `<p class="seanone">No toys yet. They like to hide in secret passages under the sand. Look behind things!</p>`); this.st.size(); s.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { shut(); this.carry(b.dataset.t); this.play(this.held); this.glitter(this.me.x, this.me.y, 12); }); }

  /* ---------- every frame */
  fit(now) { const st = this.st, c = this.cam, tan = Math.tan(c.fov * Math.PI / 360), asp = st.W / st.H; c.aspect = asp; c.updateProjectionMatrix(); this.far = Math.max(8.3 / (2 * tan), 7.4 / (2 * tan * asp)); this.far = Math.min(this.far, 24); if (now) { this.dist = this.far; this.look = {x: this.me.x, y: this.me.y}; } }
  frame(dt) {
    if (!this.kit.alive() || !this.view.isConnected) { if (live === this) live = null; return this.end(); }
    const t = this.t += dt, me = this.me, calm = this.calm, sw = this.sw; U.uT.value += dt * (calm ? .35 : 1); const asleep = !this.$("seaSheet").hidden;
    // where to?
    let tx = null, ty = 0; const p = this.ptr; if (p) { p.t += dt; if (!p.hit || p.t > .32 || p.move) { [tx, ty] = this.water(p.x, p.y); this.goal = null; if (this.rest) { const q = Math.hypot(tx - me.x, ty - me.y); if (q > 1.4 && p.t > .3) this.leave(); else tx = null; } } } const ks = Object.values(this.keys); if (ks.length) { tx = me.x + ks.reduce((a, k) => a + k[0], 0) * 4; ty = me.y + ks.reduce((a, k) => a + k[1], 0) * 4; if (this.rest) this.leave(); }
    if (tx === null && this.goal) { const g = this.goal; if (g.turtle) { g.x = this.turtle.g.position.x; g.y = this.turtle.g.position.y + .7; } tx = g.x; ty = g.y; const q = Math.hypot(tx - me.x, ty - me.y); if (g.turtle && q < 1.1) { this.rest = {turtle: true}; this.goal = null; this.turtle.tap(); this.sw.happy(2); this.kit.tone(523, .14); this.kit.tone(784, .2, .12); } else if (g.seat && q < (g.seat[2] === "sit" ? 1.3 : .9)) { this.rest = {seat: g.seat}; this.goal = null; if (g.seat[2] === "sit") this.splash(me.x, false); this.sw.happy(2); this.kit.tone(440, .14); this.kit.tone(660, .2, .12); } else if (q < .3 || (g.t = (g.t || 0) + dt) > 9) this.goal = null; }
    if (asleep) tx = null;
    let air = false;
    if (this.rest) {
      const r = this.rest; let x, y; if (r.turtle) { const g = this.turtle.g.position; x = g.x - this.turtle.dir * .1; y = g.y + 1.2; } else { x = r.seat[0]; y = r.seat[1] + (r.seat[2] === "sit" ? .5 + this.bob(x) : .62); } const k = 1 - Math.exp(-dt * 7), ox = me.x; me.x += (x - me.x) * k; me.y += (y - me.y) * k; me.vx = r.turtle ? (me.x - ox) / Math.max(dt, .001) : 0; me.vy = 0; this.inn = -1;
    } else if (me.y > .12 && this.air) {
      air = true; me.vy -= 11 * dt; me.x += me.vx * dt; me.y += me.vy * dt; if (me.y < .05 && me.vy < 0) { this.air = 0; this.splash(me.x, true); me.vy *= .55; } const h = hold(me, .66); if (h.f > me.y - .02) { me.vx = -Math.sign(me.x - 42) * -2; me.vy = Math.max(me.vy, 0); this.air = 0; }
    } else {
      this.air = 0; let wx = 0, wy = 0; if (tx !== null) { const dx = tx - me.x, dy = ty - me.y, q = Math.hypot(dx, dy); if (q > .22) { const v = Math.min(5.9, q * 2.7); wx = dx / q * v; wy = dy / q * v; } }
      const inP = this.way; if (inP && tx !== null) { const s = Math.hypot(wx, wy), f = (wx * inP.tx + wy * inP.ty), kx = inP.tx * Math.sign(f) * Math.min(4.6, s) + (inP.x - me.x) * 1.2, ky = inP.ty * Math.sign(f) * Math.min(4.6, s) + (inP.y - me.y) * 1.2, A = Math.abs(f) > .3 && s > 2.2 ? .72 : 0; wx += (kx - wx) * A; wy += (ky - wy) * A; }
      const k = 1 - Math.exp(-dt * (tx !== null ? 4.2 : 1.9)); me.vx += (wx - me.vx) * k; me.vy += (wy - me.vy) * k; if (tx === null && !calm) me.vy += Math.sin(t * 1.4) * .12 * dt; const oy = me.y, ox = me.x; me.x += me.vx * dt; me.y += me.vy * dt;
      if (me.y > .02 && oy <= .02 + 1e-6 || me.y > .08) { if (me.vy > 2.6) { me.vy = Math.min(7.4, me.vy * 1.25 + 1.1); this.air = 1; me.y = Math.max(me.y, .13); this.splash(me.x, true); this.sw.happy(1.6); if (Math.random() < .5) this.sw.spin(); for (const d of this.dolphins) if (Math.abs(d.x - me.x) < 13) d.wait = Math.min(d.wait, .12); } else { me.y = Math.min(me.y, .05); me.vy = Math.min(0, me.vy); } }
      const bx = me.x, by = me.y, h = hold(me, .66); this.way = h.way; if (h.inn !== this.inn) this.enter(h.inn); if (me.x !== bx) me.vx *= .9; if (me.y > by + .001 && me.vy < 0) me.vy *= .4; this.swam += Math.hypot(me.x - ox, me.y - oy);
    }
    if (!this.d.seen && this.swam > 5) { this.d.seen = 1; this.kit.save(); this.$("seaHint").hidden = true; }
    sw.root.position.set(me.x, me.y, this.rest && this.rest.turtle ? this.turtle.g.position.z + .05 : this.rest ? (this.rest.seat[2] === "sit" ? -.35 : -1.2) : 0); sw.step(dt, {vx: me.vx, vy: me.vy, sit: !!this.rest, air, hold: !!this.held, look: tx === null ? 0 : (ty - me.y) * .1}); me.away = !!this.rest && !this.rest.turtle; if (this.rest && this.rest.turtle) sw.dir = this.turtle.dir;
    if (me.y < -.6 && Math.random() < dt * (1 + Math.hypot(me.vx, me.vy) * .5)) this.puff(me.x + sw.dir * .3, me.y + .45, 1, .1);
    if (this.held) { const q = this.held, k = 1 - Math.exp(-dt * 11); q.p.x += (me.x + sw.dir * (.38 + .35 * sw.k) - q.p.x) * k; q.p.y += (me.y - .08 + me.vy * .03 - q.p.y) * k; q.p.z += (.78 - q.p.z) * k; q.g.position.copy(q.p); q.g.rotation.y = -.4 + Math.sin(t) * .15; q.step(dt); }
    for (const o of this.out) { o.at += (o.y - o.at) * (1 - Math.exp(-dt * 1.7)); o.toy.g.position.set(o.x, o.at, .25); o.toy.g.rotation.z = calm ? 0 : Math.sin(t * .9 + o.r) * .05; o.toy.step(dt); }
    for (const n of this.nooks) { if (n.toy) { if (this.inn === n.p) { n.toy.g.position.y = n.y + (calm ? 0 : Math.sin(t * 1.6 + n.x) * .07); n.bub.position.y = n.toy.g.position.y; n.bub.scale.setScalar(1 + (calm ? 0 : Math.sin(t * 2.3 + n.x) * .03)); n.toy.g.rotation.y = -.35 + Math.sin(t * .7) * .4; n.toy.step(dt); if (Math.hypot(me.x - n.x, me.y - n.y) < 1.12) this.find(n); } } else if (this.inn !== n.p && (n.back -= dt) < 0) this.fill(n); }
    this.beasts(dt, t); this.doors(dt, t);
    this.world.step(dt, this.inn, calm, t); this.lamp.intensity += ((this.inn >= 0 ? 9 : 0) - this.lamp.intensity) * (1 - Math.exp(-dt * 4)); if (this.inn >= 0) this.lamp.color.set(PASSAGES[this.inn].c[2]); this.lamp.position.set(me.x, me.y + .3, 1.6); (this.world.rafts || []).forEach((m) => { m.position.y = .04 + this.bob(m.position.x); m.rotation.z = calm ? 0 : Math.sin(t * 1.1 + m.position.x) * .03; });
    for (const o of this.world.organ) { o.t = Math.max(0, o.t - dt * 2.6); const s = Math.sin(o.t * Math.PI); o.m.scale.set(1 + s * .16, 1 - s * .12, 1 + s * .16); if (Math.abs(me.x - o.x) < .16 && Math.abs(me.y - o.y) < .95 && Math.abs(me.vx) > .5) this.note(o); }
    this.lampT = Math.max(0, this.lampT - dt); this.beam(t); this.bub.step(dt); this.drops.step(dt); this.spark.step(dt); if (this.sayT > 0 && (this.sayT -= dt) <= 0) this.$("seaSay").classList.remove("on");
    // the camera keeps a little ahead, and never digs under the sea bed unless you do
    const zoom = this.far * (this.inn >= 0 ? .9 : 1), vh = 2 * zoom * Math.tan(this.cam.fov * Math.PI / 360); this.dist += (zoom - this.dist) * (1 - Math.exp(-dt * 2.2)); const vw = vh * this.cam.aspect, lx = clamp(me.x + (calm ? 0 : clamp(me.vx * .22, -1.1, 1.1)), Math.min(42, -5 + vw / 2), Math.max(42, 92 - vw / 2)), f = floorY(me.x), ly = this.inn >= 0 ? me.y + .1 : Math.max(Math.min(me.y + .2, 1.5), f + vh / 2 - vh * .2); const ck = 1 - Math.exp(-dt * 3.4); this.look.x += (lx - this.look.x) * ck; this.look.y += (ly - this.look.y) * ck; this.cam.position.set(this.look.x, this.look.y + this.dist * .075, this.dist); this.cam.lookAt(this.look.x, this.look.y, 0); this.cam.updateMatrixWorld(); U.uNear.value = this.dist + 1; this.unit = this.st.H / vh; this.world.back.position.x = this.look.x;
  }
  bob(x) { return this.calm ? 0 : Math.sin(U.uT.value * 1.3 + (x - 42) * .8) * .07 + Math.sin(U.uT.value * .9 - (x - 42) * .45) * .06; }
  enter(i) { const was = this.inn; this.inn = i; if (i >= 0) { if (was < 0) { [392, 494, 587, 784].forEach((f, j) => this.kit.tone(f, .3, j * .1, "sine", .06)); if (!this.met) { this.met = true; this.say("A secret passage!", 3); } } } else { this.way = null; if (was >= 0) [784, 988].forEach((f, j) => this.kit.tone(f, .2, j * .09, "sine", .05)); } }
  /* the doors open when you come close, and wriggle now and then so a curious child looks twice */
  doors(dt, t) { const me = this.me; this.doorT -= dt; const idle = this.doorT < 0; let best = null; for (const d of this.world.doors) { const q = Math.hypot(me.x - d.x, me.y - d.y - .6); if (q < 2.5 || (this.inn === d.p && q < 4)) { if (d.set(true)) { this.puff(d.x, d.y + .5, 12); this.kit.tone(294, .14, 0, "triangle", .07); this.kit.tone(440, .16, .1, "triangle", .07); } } else if (q > 3.3) d.set(false); if (idle && q > 2.5 && q < 11 && (!best || Math.random() < .5)) best = d; } if (idle) { this.doorT = rnd(4, 7); if (best && this.inn < 0) { best.say(); this.puff(best.x, best.y + .7, 6); } } }
  beam(t) { if (!this.ray) { const g = new T.ConeGeometry(2.6, 15, 24, 1, true); g.translate(0, -7.5, 0); this.ray = new T.Mesh(g, new T.MeshBasicMaterial({color: "#fff6bf", transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending})); const l = this.world.lamp; this.ray.position.set(l[0], l[1] + .3, l[2] + .2); this.scene.add(this.ray); } const k = Math.min(1, this.lampT); this.ray.visible = k > 0; this.ray.material.opacity = k * .34; this.ray.rotation.set(0, 0, -Math.PI / 2 - .12 + Math.sin(t * .9) * .18); }
  beasts(dt, t) {
    const me = this.me, calm = this.calm, face = (c, dir, k = 5, tilt = 0) => { const want = dir > 0 ? -.35 : Math.PI + .35; c.ry = c.ry === undefined ? want : c.ry + (want - c.ry) * (1 - Math.exp(-dt * k)); c.g.rotation.set(0, c.ry, tilt * (dir > 0 ? 1 : 1)); };
    for (const s of this.shoals) { s.step(dt, t, this.inn >= 0 ? null : me); s.m.visible = this.inn < 0 && Math.abs(s.at.x - this.look.x) < 17; }
    for (const c of this.cr) {
      const g = c.g.position, seen = Math.abs(g.x - this.look.x) < 16 + (c.kind === "whale" ? 14 : 0); c.g.visible = seen;
      if (c.kind === "turtle") { const ride = this.rest && this.rest.turtle, v = ride ? 2.5 : .75, hi = ride ? 76 : 46, lo = ride ? 11 : 13; if (c.x > hi) c.dir = -1; if (c.x < lo) c.dir = 1; c.v = (c.v || .7) + (v - (c.v || .7)) * (1 - Math.exp(-dt * 1.5)); c.x += c.dir * c.v * dt; const top = -2.4, y = Math.max(floorY(c.x) + 2.7, top - 1.9 + Math.sin(c.x * .3) * 1.5); c.y += (Math.min(y, -1.7) - c.y) * (1 - Math.exp(-dt * 1.2)); g.set(c.x, c.y + Math.sin(t * 1.2) * .08, c.z); face(c, c.dir, 2.5); }
      else if (c.kind === "whale") { if (c.x > 78) c.dir = -1; if (c.x < 8) c.dir = 1; c.x += c.dir * .55 * dt; g.set(c.x, c.y + Math.sin(t * .3) * .5, c.z); face(c, c.dir, .5); }
      else if (c.kind === "ray") { c.q += dt * .12; const nx = 50 + Math.sin(c.q) * 19, d = Math.cos(c.q) >= 0 ? 1 : -1; g.set(nx, Math.max(floorY(nx) + 3, c.y + Math.sin(c.q * 3) * 1.2), c.z); face(c, d, 1.6); c.g.rotation.x = .42; }
      else if (c.kind === "octo") { g.set(c.x, c.y, c.z); c.g.rotation.y = clamp((me.x - c.x) * .12, -.5, .5); }
      else if (c.kind === "puffer" || c.kind === "horse") { const near = Math.hypot(me.x - g.x, me.y - g.y) < 3.2 && this.inn < 0, k = 1 - Math.exp(-dt * .9), hx = near ? me.x - Math.sign(me.x - c.hx || 1) * 1.7 : c.hx + Math.sin(t * .25 + c.q) * 1.4, hy = near ? me.y + .4 : c.hy + Math.sin(t * .5 + c.q) * .5; c.x += (clamp(hx, c.hx - 5, c.hx + 5) - c.x) * k; c.y += (Math.max(hy, floorY(c.x) + 1) - c.y) * k; g.set(c.x, Math.min(c.y, -1), c.z); face(c, me.x > c.x ? 1 : -1, 3); if (c.kind === "puffer" && !this.rest && Math.hypot(me.x - g.x, me.y - g.y) < .8 && !(c.shy > t)) { c.shy = t + 6; this.tap({o: c, what: "friend"}); } }
      else if (c.kind === "jelly") { c.vy = (c.vy || 0) * Math.exp(-dt * 2); c.y += c.vy * dt; c.y += (c.hy + Math.sin(t * .45 + c.q) * .7 - c.y) * (1 - Math.exp(-dt * .6)); c.x = c.hx + Math.sin(t * .2 + c.q) * .8; g.set(c.x, c.y, c.z); c.g.rotation.y = clamp((me.x - c.x) * .1, -.4, .4); if (!this.rest && this.inn < 0 && !(c.shy > t)) { const dx = me.x - c.x, dy = me.y - c.y; if (Math.hypot(dx, dy * 1.1) < 1.2) { c.shy = t + .9; this.boing(c); me.vx += dx * 2.4; me.vy = dy > -.2 ? 5.6 : -3; c.vy = dy > -.2 ? -2.2 : 1.6; this.goal = null; sw(this); } } }
      else if (c.kind === "crab") { c.wait -= dt; const d = c.to - c.x; if (Math.abs(d) < .05) { c.go = 0; if (c.wait < 0) { c.to = c.hx + rnd(-1.5, 1.5); c.wait = rnd(2, 6); } } else { c.go = 1; c.x += Math.sign(d) * Math.min(Math.abs(d), dt * .9); } g.set(c.x, floorY(c.x), c.z); }
      else if (c.kind === "dolphin") { c.wait -= dt; if (Math.abs(c.x - me.x) > 15) c.dir = c.x < me.x ? 1 : -1; c.x += c.dir * dt * (c.jump >= 0 ? 4.4 : 2.1); if (c.x > 77) c.dir = -1; if (c.x < 10) c.dir = 1; if (c.jump < 0 && c.wait < 0 && c.x > 12 && c.x < 75) c.jump = 0; let y = -1.5 + Math.sin(t * .8 + c.z) * .25, tilt = 0; if (c.jump >= 0) { c.jump += dt / 1.5; const q = c.jump; y = -1.5 + Math.sin(q * Math.PI) * 3.1; tilt = Math.cos(q * Math.PI) * .85; const under = y < 0; if (seen && c.under !== undefined && under !== c.under) this.splash(c.x, false); c.under = under; if (q >= 1) { c.jump = -1; c.wait = rnd(7, 15); c.under = undefined; } } g.set(c.x, y, c.z); face(c, c.dir, 3, tilt); }
      if (seen) c.step(dt, calm ? t * .6 : t);
    }
  }
  end() {
    if (this.dead) return; this.dead = true; for (const f of this.off) f(); this.off = []; this.ro && this.ro.disconnect(); document.body.classList.remove("seafull"); if (!this.st) return; this.st.stop(); if (this.sw) this.sw.dispose(); if (this.scene) release(this.scene); dropMats(); this.st.end();
  }
}
const sw = (s) => s.sw.happy(1.2);
