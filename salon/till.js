/* The till: pretend shopping. Press the button for play money, hand it to Ira, and it always comes back. There are no prices and nothing runs out. */
import {T, mat, put, ball, rod, pill, ring, soft, turned, flat, SHAPES, RAINBOW, rainbowAt, Bits, release} from "../3d/kit.js";
import {Person} from "../3d/person.js";
import {Hair} from "./hair.js";
import {place} from "./places.js";
const TOP = -1.12, MAX = 6, pickOne = (a) => a[Math.floor(Math.random() * a.length)];

export class TillRoom {
  constructor(ctx, ch, saved, placeId) {
    this.ctx = ctx; this.stage = ctx.stage; this.snd = ctx.snd; this.calm = ctx.calm; this.t = 0; this.ptr = null; this.tools = []; this.cash = []; this.drawer = 0; this.wantDrawer = 0; this.press = 0; this.saidAt = -9; this.made = 0; this.bell = 0;
    const s = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(30, 1, .1, 90); this.placeG = place(placeId, this.calm); s.add(this.placeG); const L = this.placeG.look; this.stage.light(s, {sun: L.sun, ground: L.hemi, envK: L.env, at: [2.6, 6, 6.5]});
    this.ira = new Person({t: "unicorn", c: "#ffffff", e: "sparkle", m: "smile", h: "long", hc: "rainbow", oc: "#7b5cff", a: "none"}, this.calm); const g = this.seat = new T.Group(); g.position.set(0, .28, -1.35); g.add(this.ira.root); s.add(g); this.hair = new Hair(this.ira, g); this.hair.start(this.ira.ch); this.hair.settle(); this.hair.draw();
    // the counter
    const c = put(s, soft(5.4, 1.9, 1.7, .24), L.trim, 0, TOP - 1.12, .25); c.receiveShadow = true; const top = put(s, soft(5.8, 2.1, .22, .16), "#ffffff", 0, TOP - .1, .25); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; for (let i = 0; i < 9; i++) put(s, ball(.16, 14), i % 2 ? "#ffffff" : "#ffc531", -2.3 + i * .575, TOP - .55, 1.12, [1, 1, .4]);
    // the till
    const t = this.till = new T.Group(); t.position.set(1.42, TOP, -.02); t.rotation.y = -.32; put(t, soft(1.35, .42, 1.1, .14), "#1fa6e0", 0, .22, 0); const up = put(t, soft(1.2, .75, .55, .16), "#1fa6e0", 0, .78, -.22); up.rotation.x = -.25; put(t, soft(.86, .3, .06, .06), mat("#d9fff0", {r: .2, glow: "#8fe8c0", gi: .35}), 0, .98, .08).rotation.x = -.25; put(t, flat(SHAPES.heart(), .06, .04), "#ff5c93", 0, .98, .13, .1).rotation.x = -.25;
    this.keys = []; for (let i = 0; i < 8; i++) { const k = put(t, soft(.2, .16, .12, .05), RAINBOW[i % 7], -.36 + (i % 4) * .24, .7 - Math.floor(i / 4) * .19, .17 + Math.floor(i / 4) * .06); k.rotation.x = -.35; k.prop = "key"; k.n = i; this.keys.push(k); }
    const d = this.tray = new T.Group(); put(d, soft(1.15, .26, .8, .06), "#dff1ff", 0, .2, 0); put(d, soft(1.02, .05, .62, .02), "#8fb7d6", 0, .32, .02); put(d, ball(.07), "#ffc531", 0, .2, .44); t.add(d); t.prop = "till"; s.add(t);
    // the money machine
    const m = this.machine = new T.Group(); m.position.set(-1.45, TOP, -.02); m.rotation.y = .32; put(m, soft(1.15, 1.25, .8, .2), "#7b5cff", 0, .62, 0); put(m, soft(.8, .13, .1, .05), "#2b2340", 0, .4, .4); put(m, rod(.33, .36, .08, 36), "#ffffff", 0, .88, .41).rotation.x = Math.PI / 2; const b = this.button = put(m, rod(.26, .28, .2, 36), mat("#2bb673", {r: .25}), 0, .88, .5); b.rotation.x = Math.PI / 2; put(b, flat(SHAPES.star(), .04, .03), "#ffffff", 0, .11, 0, .13).rotation.x = -Math.PI / 2; m.prop = "machine"; s.add(m);
    const be = this.bellG = new T.Group(); be.position.set(.28, TOP, .72); put(be, rod(.2, .22, .05, 28), "#2b2340", 0, .03); put(be, turned([[.2, 0], [.19, .08], [.12, .16], [0, .19]], 28), mat("#ffc531", {r: .2, m: .6}), 0, .05); put(be, ball(.035), "#ffc531", 0, .26); be.prop = "bell"; s.add(be);
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; this.cv = cv; this.star = new Bits(s, flat(SHAPES.star(4, .36), .1, .02), new T.MeshBasicMaterial({color: "#ffffff"}), 60); this.star.m.castShadow = false; this.noteTex = ["#9be3b8", "#ffb8d6", "#a9d8ff"].map((c) => this.noteArt(c)); this.setTool(); this.touched = false;
  }
  noteArt(c) { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = c; x.fillRect(0, 0, 256, 128); x.strokeStyle = "#ffffff"; x.lineWidth = 8; x.strokeRect(12, 12, 232, 104); x.fillStyle = "#ffffff"; x.beginPath(); x.arc(128, 64, 36, 0, 7); x.fill(); x.fillStyle = "#7b5cff"; x.beginPath(); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 27; x.lineTo(128 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill(); for (const px of [48, 208]) { x.fillStyle = "#ffffff"; x.beginPath(); x.arc(px, 64, 12, 0, 7); x.fill(); } const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; }
  setTool() {} setColour() { return false; } options() { return {}; } choose() { return false; } load() {} save() { return null; } undo() { return false; } restart() {}
  /* ---------- money */
  print() {
    this.press = 1; this.ctx.tone(660, .08); this.ctx.tone(880, .1, .08); if (this.cash.length >= MAX) { this.ctx.say("Lots of money!"); const c = this.cash.find((x) => x.at === "idle"); if (c) c.hop = 1; return; }
    const coin = this.made++ % 3 === 2, g = new T.Group(); if (coin) { const m = mat("#ffc531", {r: .22, m: .5}); put(g, rod(.24, .24, .07, 32), m); put(g, flat(SHAPES.star(), .04, .03), mat("#fff0b0", {r: .3}), 0, .045, 0, .13).rotation.x = -Math.PI / 2; } else { const geo = new T.PlaneGeometry(.92, .46, 12, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / .92 + .5) * Math.PI) * .05); geo.computeVertexNormals(); const n = put(g, geo, new T.MeshStandardMaterial({map: this.noteTex[this.made % 3], roughness: .7, side: T.DoubleSide})); n.rotation.x = -Math.PI / 2; }
    this.machine.updateMatrixWorld(true); g.position.copy(this.machine.localToWorld(new T.Vector3(0, .4, .5))); this.scene.add(g); const used = this.cash.map((c) => c.slot); let slot = 0; while (used.includes(slot)) slot++; const c = {g, coin, slot, at: "out", t: 0, from: g.position.clone(), to: this.home(slot), hop: 0}; g.cash = c; this.cash.push(c); this.snd.hiss(.3, 1800, .05); this.touched = true;
  }
  home(i) { return new T.Vector3(-1.9 + i * .52 + (i > 3 ? .5 : 0), TOP + .05, .74 + (i % 2) * .26); }
  give(c) { c.at = "pay"; c.t = 0; c.from = c.g.position.clone(); c.to = this.till.localToWorld(new T.Vector3(0, .42, .55)); this.wantDrawer = 1; this.ira.look.set(.5, -.4); }
  /* ---------- touch */
  down(x, y) {
    const p = this.ptr = {x, y, far: 0, mode: "none"}, s = this.stage, m = s.hit(x, y, this.cash.filter((c) => c.at === "idle").map((c) => c.g)); if (m) { let g = m.object; while (g && !g.cash) g = g.parent; if (g) { p.mode = "cash"; p.c = g.cash; p.c.at = "held"; p.z = m.point.z + .3; this.snd.tap(); return; } }
    const h = s.hit(x, y, [this.till, this.machine, this.bellG]); if (h) { let g = h.object; while (g && !g.prop) g = g.parent; const k = g && g.prop; if (k === "machine") return this.print(); if (k === "bell") { this.bell = 1; this.ctx.tone(1760, .7, 0, "sine", .09); this.ctx.tone(2640, .5, 0, "sine", .04); this.ira.happy(1); if (!this.calm) this.ira.hop(); this.say(["Hello!", "Welcome!"]); return; } if (k === "key") { g.dip = 1; this.ctx.tone(523 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][g.n] / 12), .16, 0, "triangle", .08); return; } if (k === "till") { this.wantDrawer = this.wantDrawer ? 0 : 1; this.kaching(); return; } }
    if (s.hit(x, y, [this.ira.head])) { this.ira.happy(1.4); if (!this.calm) this.ira.hop(); this.snd.giggle(); this.say(["Tee hee!", "That tickles!"]); }
  }
  move(x, y) { const p = this.ptr; if (!p) return; p.far += Math.hypot(x - p.x, y - p.y); p.x = x; p.y = y; }
  up() { const p = this.ptr; this.ptr = null; if (!p || p.mode !== "cash") return; const c = p.c, v = c.g.position.clone().project(this.camera), t = this.till.position.clone().setY(TOP + .5).project(this.camera), i = this.seat.position.clone().project(this.camera), near = (a) => Math.hypot((v.x - a.x) * this.camera.aspect, v.y - a.y) < .5; if (p.far < 10 || near(t) || near(i)) this.give(c); else { c.at = "back"; c.t = 0; c.from = c.g.position.clone(); c.to = this.home(c.slot); } }
  say(l) { if (this.t - this.saidAt > 1.5) { this.saidAt = this.t; this.ctx.say(pickOne(l)); } }
  kaching() { this.ctx.tone(1319, .1, 0, "square", .03); this.ctx.tone(1760, .4, .1, "triangle", .1); this.snd.hiss(.12, 5000, .06); }
  /* ---------- every frame */
  layout() { this.want = this.stage.frame(this.camera, [0, -.5, 0], [0, .24, 1], [4.9, 4]); if (!this.placed) { this.placed = true; this.camera.position.copy(this.want.pos); } this.camera.lookAt(this.want.look); this.camera.updateProjectionMatrix(); }
  frame(dt) {
    this.t += dt; const p = this.ptr, c = this.camera, I = this.ira; if (this.want) { c.position.lerp(this.want.pos, 1 - Math.exp(-dt * 5)); c.lookAt(this.want.look); } c.updateMatrixWorld();
    if (p) I.look.set(Math.max(-1, Math.min(1, (p.x - this.stage.free.x - this.stage.free.w / 2) / 200)), Math.max(-1, Math.min(1, (this.stage.free.y + this.stage.free.h * .35 - p.y) / 200)));
    this.press = Math.max(0, this.press - dt * 4); this.button.position.z = .5 - Math.sin(this.press * Math.PI) * .1; this.bell = Math.max(0, this.bell - dt * 2.5); this.bellG.scale.set(1 + this.bell * .1, 1 - this.bell * .16 * Math.abs(Math.sin(this.bell * 14)), 1 + this.bell * .1); for (const k of this.keys) { k.dip = Math.max(0, (k.dip || 0) - dt * 5); k.scale.set(1, 1, 1 - .5 * k.dip); }
    this.drawer += (this.wantDrawer - this.drawer) * Math.min(1, dt * 9); this.tray.position.z = .1 + this.drawer * .62;
    for (const m of [...this.cash]) {
      const g = m.g; m.hop = Math.max(0, m.hop - dt * 1.6); if (m.at === "held" && p) { const r = this.stage.aim(p.x, p.y).ray, d = (p.z - r.origin.z) / r.direction.z, v = r.at(d, new T.Vector3()); v.y = Math.max(TOP + .12, v.y); g.position.lerp(v, 1 - Math.exp(-dt * 22)); g.rotation.x = .5; continue; } if (m.at === "held") { m.at = "back"; m.t = 0; m.from = g.position.clone(); m.to = this.home(m.slot); }
      if (["out", "back", "pay", "change"].includes(m.at)) { m.t = Math.min(1, m.t + dt / (m.at === "back" ? .35 : .75)); const e = m.t * m.t * (3 - 2 * m.t); g.position.lerpVectors(m.from, m.to, e); g.position.y += Math.sin(e * Math.PI) * (m.at === "back" ? .2 : .7); if (!this.calm) g.rotation.set(m.coin ? e * 6.283 : Math.sin(e * Math.PI) * .6, 0, m.coin ? 0 : Math.sin(e * 6.283) * .3); else g.rotation.set(0, 0, 0);
        if (m.t >= 1) { g.rotation.set(0, 0, 0); if (m.at === "pay") { m.at = "in"; m.wait = this.calm ? .6 : 1; this.kaching(); I.happy(1.8); if (!this.calm) I.hop(); this.say(["Thank you!", "Ka-ching!", "How lovely!"]); for (let i = 0; i < (this.calm ? 3 : 12); i++) this.star.add({x: 1.4 + (Math.random() - .5), y: TOP + .9, z: .6, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 1.6, g: -2.5, s: .06 + Math.random() * .06, life: 1, spin: 4, c: rainbowAt(Math.random())}); } else { m.at = "idle"; if (m.back) { m.back = 0; if (!this.cash.some((k) => ["pay", "in"].includes(k.at))) this.wantDrawer = 0; } this.snd.tap(); } } }
      else if (m.at === "in") { if ((m.wait -= dt) <= 0) { m.at = "change"; m.back = 1; m.t = 0; m.from = g.position.clone(); m.to = this.home(m.slot); this.say(["And here it is back!", "For you!"]); this.snd.swoosh(); } }
      else if (m.at === "idle") g.position.y = TOP + .05 + Math.abs(Math.sin(m.hop * Math.PI * 2)) * .25;
    }
    I.step(dt); this.hair.step(dt); this.hair.draw(); this.placeG.step(dt, this.t); this.star.step(dt);
  }
  tada(done) { done(); }
  end() { for (const t of this.noteTex) t.dispose(); release(this.scene); }
}
