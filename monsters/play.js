/* The rules of an outing: walking, monsters, ten hearts, treasure boxes and heart berries. No buttons and no words in here: it tells monsters.js what happened through on.*.
   Nothing is timed. When the child stops, the monsters stop and wait. Nobody gets hurt: monsters puff off home to bed, and with no hearts left a bubble carries you to camp. */
import {T, Clay, paint, ball, ring, rod, flat, SHAPES, TAU} from "../bakery/clay.js";
import {Beast, KINDS, NIGHT, MORNING} from "./beasts.js";
import {High, CAMP, HIDES, STOP, PLACES, FIND_IDS} from "./wood.js";
import {Hero} from "./hero.js";
export const FULL = 10;
const pick = (l) => l[Math.floor(Math.random() * l.length)], mixUp = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), turnTo = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };
/* the two speeds. tell: how long a monster wiggles before it bumps. wait: how long after the child last did something it still dares to */
const MODE = {
  gentle: {most: 2, turns: 1, speed: .95, tell: 2.4, hp: 1, big: 2, night: 5, morning: 2, gap: 3.2, wait: 6, rest: 2.6, auto: 1},
  brave: {most: 3, turns: 2, speed: 1.75, tell: 1.05, hp: 2, big: 5, night: 9, morning: 4, gap: 1.9, wait: 14, rest: 1.3, auto: 0},
  laugh: {most: 3, turns: 0, speed: 1.2, tell: 9, hp: 2, big: 3, night: 6, morning: 3, gap: 2.4, wait: 99, rest: 2, auto: 0},
};
export class Outing {
  constructor(g, on) { Object.assign(this, {g, on, wood: g.wood, scene: g.scene, calm: g.calm, beasts: [], shots: [], boxes: [], hearts: FULL, keys: {x: 0, z: 0}, since: 0, safe: 0, live: false, hold: false, gap: 1, t: 0, side: 0, steps: 0, flip: false}); this.marks(); }
  /* the ring under a monster that is about to bump, and the ring where a finger tapped */
  marks() {
    this.rings = Array.from({length: 4}, () => { const m = new T.Mesh(new T.RingGeometry(.86, 1, 40), new T.MeshBasicMaterial({color: "#ffb03a", transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide})); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; this.scene.add(m); return m; });
    const k = new Clay(); k.add(ring(.26, .035, 26), "#ffffff", 0, 0, 0, 1, [Math.PI / 2, 0, 0]); this.tapM = new T.MeshBasicMaterial({color: "#fff6c4", transparent: true, opacity: 0, depthWrite: false}); this.tap = new T.Mesh(k.geo(), this.tapM); this.tap.renderOrder = 2; this.scene.add(this.tap); this.tapK = 0;
    /* the shape a swing leaves in the air */
    this.arcs = [0, 1].map(() => { const n = 26, P = [], I = []; for (let i = 0; i <= n; i++) { const q = i / n, a = 1.5 - q * 2.9, w = Math.sin(q * Math.PI) ** .8 * .62; for (const r of [1.28, 1.28 - w - .01]) P.push(Math.sin(-a) * r, 0, Math.cos(a) * r); if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({color: "#fff3b0", transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false})); m.visible = false; m.frustumCulled = false; m.renderOrder = 3; m.rotation.order = "YXZ"; this.scene.add(m); m.k = 1; m.n = n; return m; });
    this.bubM = new T.MeshStandardMaterial({color: "#d8f6ff", roughness: .05, transparent: true, opacity: .34, depthWrite: false, emissive: "#8fd9ff", emissiveIntensity: .25}); this.bubG = ball(1, 26); this.big = new T.Mesh(this.bubG, this.bubM); this.big.visible = false; this.big.renderOrder = 4; this.scene.add(this.big);
  }
  get mode() { return MODE[this.g.D.mode]; }
  start(when, resume) {
    this.when = when; this.live = true; this.hold = false; this.hearts = FULL; this.safe = 1.5; this.since = 0; this.gap = when === "day" ? 99 : 2.2; this.to = null; this.said = false; const M = this.mode; if (!resume || !this.queue) { this.clearBeasts(); this.queue = when === "night" ? this.nightList(M) : when === "morning" && Math.random() < .6 ? Array.from({length: 1 + Math.floor(Math.random() * M.morning)}, (_, i) => MORNING[(i + 1) % 2]) : []; this.had = this.queue.length; this.box(); }
    else { this.queue = [...this.beasts.filter((b) => b.st !== "gone").map((b) => b.kind), ...this.queue]; this.clearBeasts(); if (!this.boxes.length) this.box(); } this.done = !this.queue.length; for (const b of this.wood.bushes) this.fill(b, true);
  }
  nightList(M) { const l = []; while (l.length < M.night - 1) l.push(...mixUp(NIGHT)); l.length = M.night - 1; return [...l, "mumble"]; }
  stop() { this.live = false; this.to = null; this.keys.x = this.keys.z = 0; this.shots.forEach((s) => s.o.removeFromParent()); this.shots = []; for (const r of this.rings) r.visible = false; }
  clearBeasts() { this.beasts.forEach((b) => b.dispose()); this.beasts = []; }
  touch() { this.since = 0; }
  fill(b, full) { b.full = full; b.fruit.visible = full; }

  /* ---- treasure boxes: three each time, in places that change */
  box() {
    this.boxes.forEach((b) => this.dropBox(b)); const near = mixUp(HIDES).slice(0, 3); this.boxes = near.map(([x, z]) => { const g = new T.Group(), k = new Clay(), l = new Clay(), c = "#b8763e", d = "#ffd45c"; k.add(new T.BoxGeometry(.56, .3, .38), c, 0, .17, 0); for (const y of [.06, .28]) k.add(new T.BoxGeometry(.6, .05, .42), "#8a5228", 0, y, 0); for (const e of [-1, 1]) k.add(new T.BoxGeometry(.06, .32, .41), d, e * .2, .17, 0); l.add(rod(.2, .2, .56, 22), c, 0, 0, .19, [1, 1, 1], [0, 0, Math.PI / 2]); for (const e of [-1, 1]) l.add(rod(.212, .212, .06, 22), d, e * .2, 0, .19, 1, [0, 0, Math.PI / 2]); l.add(flat(SHAPES.star(), .3, .1), d, 0, 0, .4, .075); const lid = new T.Group(), a = k.mesh(paint(.55), false), b = l.mesh(paint(.55), false); lid.position.set(0, .31, -.19); lid.add(b); g.add(a, lid); g.position.set(x, High(x, z), z); g.rotation.y = -x * .02; this.scene.add(g); return {g, lid, x, z, own: [a, b], open: 0, t: Math.random() * 5}; });
  }
  dropBox(b) { b.own.forEach((m) => m.geometry.dispose()); b.g.removeFromParent(); }
  openBox(b) { b.open = .001; const D = this.g.D, left = FIND_IDS.filter((i) => !D.found.includes(i)); const id = left.length ? pick(left) : null; if (!id) this.heal(FULL); this.on.box(b, id); }

  /* ---- monsters */
  spawn() {
    const kind = this.queue.shift(), h = this.hero, b = new Beast(kind, {calm: this.calm}), M = this.mode, ok = (x, z) => Math.hypot(x, z) > CAMP + 2; const L = this.wood.hedge.filter((q) => ok(q.x, q.z)).map((q) => ({q, d: Math.abs(far(q, h) - (this.g.D.mode === "brave" ? 5.6 : 6.4))})).sort((a, c) => a.d - c.d); let x, z; if (L[0] && L[0].d < 2.6) { const q = L[Math.min(L.length - 1, Math.floor(Math.random() * 2))].q; x = q.x; z = q.z; } else for (let i = 0; i < 20; i++) { const a = Math.random() * TAU; x = h.x + Math.sin(a) * 6.2; z = h.z + Math.cos(a) * 6.2; if (ok(x, z)) break; }
    [x, z] = this.wood.clear(x, z, b.r, true); Object.assign(b, {x, z, H: Math.atan2(h.x - x, h.z - z), st: "pop", c: 0, hp: b.K.big ? M.big : M.hp, vx: 0, vz: 0, nap: 0}); b.mood("pop"); b.pace = M.speed / 1.3; this.scene.add(b.g); this.beasts.push(b); this.gap = M.gap; this.on.meet(b); return b;
  }
  set(b, st, mood) { b.st = st; b.c = 0; if (mood) b.mood(mood); }
  think(b, dt) {
    const M = this.mode, h = this.hero, d = far(b, h), r = b.r + .42, home = Math.hypot(h.x, h.z) < CAMP + .2, spd = M.speed * (b.K.big ? .55 : b.K.fly ? 1.1 : 1), brave = this.since < M.wait && !home && this.live && !this.hold && !this.down; b.c += dt; let go = 0, dir = b.H; const aim = Math.atan2(h.x - b.x, h.z - b.z);
    b.look.set(Math.max(-1, Math.min(1, Math.sin(aim - b.H) * 1.6)), 0);
    switch (b.st) {
      case "pop": if (b.c > .8) this.set(b, "chase", "walk"); break;
      case "chase": { const want = b.kind === "kettle" && this.g.D.mode === "brave" && b.shot !== false ? 3.6 : b.K.big ? 1.75 : r + .55; if (!brave) { if (d > want + 1.2 && !home) { go = spd * .7; dir = aim; } else if (b.m !== "sit" && b.c > .8) { b.mood("sit"); } if (b.m === "sit") { go = 0; } b.H = turnTo(b.H, aim, dt * 3); break; } if (b.m === "sit") b.mood("walk"); if (d > want) { go = spd; dir = aim; if (b.m !== "walk") b.mood("walk"); } else { b.H = turnTo(b.H, aim, dt * 6); if (b.m !== "idle") b.mood("idle"); const n = this.beasts.filter((q) => q.st === "tell" || q.st === "lunge").length; if (n < M.turns && b.c > .5) { this.set(b, "tell", "tell"); this.on.tell(b); } } break; }
      case "tell": { b.H = turnTo(b.H, aim, dt * (this.g.D.mode === "brave" ? 5 : 3)); if (!brave) { this.set(b, "chase", "idle"); break; } if (d > (b.kind === "kettle" ? 6 : 3.4)) { this.set(b, "chase", "walk"); break; } const T0 = M.tell * (b.K.big ? 1.3 : 1); if (b.c > T0) { if (b.kind === "kettle" && this.g.D.mode === "brave" && d > 2) { this.steam(b); this.set(b, "rest", "idle"); b.shot = Math.random() < .5; } else { this.set(b, "lunge", "lunge"); b.ang = b.H; b.land = false; if (M.auto && !h.shield && (this.flip = !this.flip) && d < 2.6) { h.shield = 1; h.free = .9; this.lucky = true; } } } break; }
      case "lunge": { const len = b.K.roll ? .55 : .38; if (b.c < len) { if (!b.K.big) { const v = b.K.roll ? 3.6 : 3.4; b.vx = Math.sin(b.ang) * v; b.vz = Math.cos(b.ang) * v; } if (!b.K.big && d < r + .12 && !b.land) this.bump(b); } else { b.vx = b.vz = 0; if (b.K.big && !b.land) { this.on.stomp(b); if (d < 2.15) this.bump(b); } if (b.st === "lunge") this.set(b, "rest", "idle"); } break; }
      case "rest": if (b.c > M.rest) this.set(b, "chase", "walk"); else if (d < 1.5 && !b.K.big && b.c > .3) { go = -spd * .5; dir = aim; } break;
      case "dizzy": if (b.c > 2.4) this.set(b, "chase", "walk"); break;
      case "hit": if (b.c > .55) this.set(b, "rest", "idle"); break;
      case "laugh": if (b.c > (b.hp > 0 ? 1.7 : 2.2)) { if (b.hp > 0) this.set(b, "chase", "walk"); else { this.set(b, "leave", "wave"); this.on.joined(b); } } break;
      case "leave": { const a = Math.atan2(b.x - h.x, b.z - h.z); if (b.c > 1.4) { if (b.m !== "walk") { b.mood("walk"); b.glad = true; b.show("ha"); } go = 1.7; dir = a; b.H = turnTo(b.H, a, dt * 5); } if (b.c > 3.2) this.set(b, "gone", "gone"); break; }
      case "float": { b.up = (b.up || 0) + dt * .9; b.H += dt * 1.4; if (b.c > (this.calm ? .7 : 1.25)) { this.pop(b); } break; }
    }
    if (go) { b.H = turnTo(b.H, go < 0 ? aim : dir, Math.min(1, dt * 6)); b.x += Math.sin(dir) * go * dt; b.z += Math.cos(dir) * go * dt; } b.x += b.vx * dt; b.z += b.vz * dt; const fr = Math.exp(-dt * (b.st === "lunge" ? 0 : 5)); b.vx *= fr; b.vz *= fr;
    for (const q of this.beasts) if (q !== b && q.st !== "gone") { const e = far(b, q), m = b.r + q.r; if (e < m && e > .001) { b.x += (b.x - q.x) / e * (m - e) * .5; b.z += (b.z - q.z) / e * (m - e) * .5; } } if (b.st !== "float" && b.st !== "gone") [b.x, b.z] = this.wood.clear(b.x, b.z, Math.min(.5, b.r) * (b.fly ? .5 : 1), b.st !== "leave");
  }
  bump(b) {
    b.land = true; const h = this.hero; if (this.safe > 0 || this.down) return; const a = Math.atan2(h.x - b.x, h.z - b.z);
    if (h.shield) { const lucky = this.lucky; this.lucky = false; b.vx = -Math.sin(a) * 3.4; b.vz = -Math.cos(a) * 3.4; this.set(b, "dizzy", "dizzy"); h.act; this.safe = .5; this.on.block(b, lucky); return; }
    this.lose(a); b.vx = b.vz = 0; this.set(b, "rest", "idle");
  }
  lose(a) { const h = this.hero; if (this.safe > 0 || this.down) return; this.hearts--; this.safe = this.g.D.mode === "brave" ? 1.5 : 3; h.hurt = .8; this.kx = Math.sin(a) * 3; this.kz = Math.cos(a) * 3; h.f.face && h.f.face.surprise && h.f.face.surprise(); this.on.lost(this.hearts); if (this.hearts <= 0) this.ride(true); }
  heal(n) { const was = this.hearts; this.hearts = Math.min(FULL, this.hearts + n); if (this.hearts !== was) this.on.gained(this.hearts); return this.hearts - was; }
  steam(b) { const o = new T.Mesh(this.bubG, this.puffM = this.puffM || new T.MeshStandardMaterial({color: "#ffffff", roughness: 1, transparent: true, opacity: .85})); const a = b.H, s = {o, x: b.x + Math.sin(a) * .6, z: b.z + Math.cos(a) * .6, y: .75, vx: Math.sin(a) * 2.5, vz: Math.cos(a) * 2.5, t: 0, life: 2.6, foe: true, r: .24}; this.scene.add(o); this.shots.push(s); this.on.toot(b); }
  hitBy(b, n, a, who) {
    if (["gone", "float", "leave"].includes(b.st) || (b.st === "laugh" && b.hp <= 0)) return false; if (who && who.tool === "feather") { b.hp -= 1; this.set(b, "laugh", "laugh"); b.bump(3); this.on.laugh(b); return true; }
    b.hp -= n; b.bump(-5); b.vx = Math.sin(a) * (b.K.big ? 1.2 : 4.2); b.vz = Math.cos(a) * (b.K.big ? 1.2 : 4.2); if (b.hp <= 0) this.pop(b); else { this.set(b, "hit", "hit"); this.on.hit(b); } return true;
  }
  pop(b) { if (b.st === "gone") return; if (b.bub) { b.bub.removeFromParent(); b.bub = null; } this.set(b, "gone", "gone"); this.on.puff(b); }
  gone(b) { const i = this.beasts.indexOf(b); if (i >= 0) this.beasts.splice(i, 1); b.dispose(); if (this.live && !this.queue.length && !this.beasts.length && !this.done) { this.done = true; this.on.quiet(); } }
  foes() { return this.beasts.filter((b) => !["gone", "float", "leave"].includes(b.st) && !(b.st === "laugh" && b.hp <= 0)); }
  nearest(h = this.hero, most = 99) { let m = null, e = most; for (const b of this.foes()) { const d = far(b, h) - b.r; if (d < e) { e = d; m = b; } } return m; }

  /* ---- the big button. It turns to the nearest monster by itself, and walks there first if it has to */
  use(quiet) {
    const h = this.hero; this.touch(); if (this.hold || this.down || h.busy) return; const reach = h.tool === "bubbles" ? 5.5 : h.tool === "hammer" ? 1.5 : 1.35, b = this.nearest(); if (b && far(b, h) - b.r > reach) { this.to = {b, reach: reach - .2, then: () => this.use(true)}; return "walk"; }
    this.to = null; if (b) h.face(b.x, b.z); h.shield = 0; h.free = 0; h.swing(); h.due = Hero.LAND[h.tool]; this.on.swing(h); return "swing";
  }
  whoosh(h, c, hammer) { const m = this.arcs[h === this.pal ? 1 : 0]; m.k = 0; m.who = h; m.flat = hammer; m.material.color.set(c); }
  land(h) {
    const T0 = h.tool, a = h.want ?? h.h; if (T0 === "bubbles") { const b = this.nearest(h, 8), s = {o: new T.Mesh(this.bubG, this.bubM), x: h.x + Math.sin(a) * .5, z: h.z + Math.cos(a) * .5, y: .85, vx: Math.sin(a) * 4.6, vz: Math.cos(a) * 4.6, t: 0, life: 2.2, r: .3, b}; this.scene.add(s.o); this.shots.push(s); return; }
    let n = 0; for (const b of this.foes()) { const d = far(b, h) - b.r, q = Math.atan2(b.x - h.x, b.z - h.z), w = Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))); if (T0 === "hammer" ? d < 1.9 : d < 1.65 && w < 1.25) if (this.hitBy(b, 1, q, h)) n++; } for (const s of this.shots) if (s.foe && Math.hypot(s.x - h.x, s.z - h.z) < 1.8) { s.t = s.life; this.on.fizz(s); } this.on.landed(h, n);
  }
  shield(on) { const h = this.hero; this.touch(); if (this.hold || this.down) return; h.shield = on ? 1 : 0; h.free = 0; this.lucky = false; if (on) { const b = this.nearest(h, 5); if (b) h.face(b.x, b.z); this.to = null; } this.on.guard(!!on); }
  /* walk to a spot, a place on the map, a box, a bush, camp */
  walk(x, z, o = {}) { this.touch(); if (this.hold || this.down) return; this.to = {x, z, near: .12, ...o}; this.side = 0; if (!o.quiet) { this.tapK = 1; this.tap.position.set(x, High(x, z) + .07, z); } }
  go(id) { const [x, z] = STOP[id], h = this.hero, via = []; if (id === "pond" || id === "tower") { if (h.z > -5.5 && id === "tower") via.push([7.9, -9.5]); } if (id === "hill" && h.z > -5.5) via.push([-3.2, -11.8]); if (id === "camp") via.push([0, -4.4]); this.walk(...(via[0] || [x, z]), {quiet: true, place: id, near: .5, next: via[0] ? [x, z] : null}); }

  /* the bubble that carries you back to camp */
  ride(lost) { if (this.down) return; this.down = {t: 0, lost, x: this.hero.x, z: this.hero.z}; this.hero.shield = 0; this.to = null; this.keys.x = this.keys.z = 0; this.on.ride(lost); }

  step(dt) {
    const h = this.hero, p = this.pal; if (!h) return; this.t += dt; this.since += dt; this.safe = Math.max(0, this.safe - dt);
    if (h.free > 0 && (h.free -= dt) <= 0) { h.shield = 0; this.on.guard(false); }
    /* the ride */
    if (this.down) { const d = this.down; d.t += dt; const secs = this.calm ? .7 : 2.1, q = Math.min(1, d.t / secs); this.big.visible = true; const s = h.tall * .72 * Math.min(1, d.t * 4); this.big.scale.setScalar(s); h.sp = 0; h.hop = (this.calm ? .25 : 3.4) * q * q; h.base = this.calm ? "idle" : "float"; this.big.position.set(h.x, High(h.x, h.z) + h.hop + h.tall * .52, h.z); if (q >= 1) { this.down = null; this.big.visible = false; h.hop = 0; h.base = "idle"; this.on.landedHome(d.lost); } }
    /* walking */
    let vx = 0, vz = 0; const top = h.shield ? 1.4 : 3.0; if (this.live && !this.hold && !this.down) {
      const K = this.keys; if (K.x || K.z) { const l = Math.hypot(K.x, K.z); vx = K.x / l * top; vz = K.z / l * top; this.to = null; this.touch(); }
      else if (this.to) { const g = this.to; if (g.b && !this.foes().includes(g.b)) this.to = null; else { const x = g.b ? g.b.x : g.x, z = g.b ? g.b.z : g.z, d = Math.hypot(x - h.x, z - h.z), stop = g.b ? g.b.r + g.reach : g.near; if (d <= stop) { this.to = null; if (g.next) { this.to = {...g, x: g.next[0], z: g.next[1], next: null}; } else { g.then && g.then(); if (g.place) this.on.there(g.place); } } else { let a = Math.atan2(x - h.x, z - h.z); if (this.side) a += this.side * 1.25; const v = Math.min(top, Math.max(1.2, d * 4)); vx = Math.sin(a) * v; vz = Math.cos(a) * v; if (g.b || g.place) this.touch(); } } }
      if (h.busy && h.tool !== "bubbles") { vx *= .25; vz *= .25; }
    }
    if (this.kx || this.kz) { h.x += (this.kx || 0) * dt; h.z += (this.kz || 0) * dt; const f = Math.exp(-dt * 7); this.kx *= f; this.kz *= f; if (Math.abs(this.kx) + Math.abs(this.kz) < .05) this.kx = this.kz = 0; }
    const ox = h.x, oz = h.z; h.x += vx * dt; h.z += vz * dt; if (this.live || this.kx) { [h.x, h.z] = this.wood.clear(h.x, h.z, .3); for (const b of this.beasts) if (!["gone", "float"].includes(b.st)) { const d = far(b, h), m = b.r * .85 + .24; if (d < m && d > .001 && b.st !== "lunge") { h.x += (h.x - b.x) / d * (m - d); h.z += (h.z - b.z) / d * (m - d); } } }
    const want = Math.hypot(vx, vz), got = Math.hypot(h.x - ox, h.z - oz) / Math.max(dt, .001); h.sp += ((want > .1 ? Math.min(want, Math.max(got, .9)) : 0) - h.sp) * Math.min(1, dt * 10); if (want > .1 && !h.busy) h.want = Math.atan2(vx, vz);
    /* stuck behind a tree? go round it */
    if (this.to && want > .5) { if (got < want * .45) { this.stuck = (this.stuck || 0) + dt; if (this.stuck > .16) { this.side = this.side || (Math.random() < .5 ? -1 : 1); this.sideT = .7; this.stuck = 0; this.turns = (this.turns || 0) + 1; if (this.turns % 4 === 0) this.side = -this.side; if (this.turns > 14) { this.to = null; this.turns = 0; } } } else this.stuck = 0; if (this.side && (this.sideT -= dt) < 0) this.side = 0; } else { this.side = 0; if (!this.to) this.turns = 0; }
    if (h.due > 0 && h.sw >= h.due) { h.due = 0; this.land(h); }
    /* the friend comes along, and has a go now and then */
    if (p) { const back = Math.max(1.15, (p.f.wide || .4) + (h.f.wide || .4) + .35), a = h.h + Math.PI + .75, tx = h.x + Math.sin(a) * back, tz = h.z + Math.cos(a) * back, d = Math.hypot(tx - p.x, tz - p.z); if (this.live && !this.down) { if (d > 9) { p.put(tx, tz); this.on.catchUp(p); } const go = d > (p.going ? .25 : .8); p.going = go; if (go && !p.busy && !this.hold) { const v = Math.min(3.5, 1.1 + d * 1.5), q = Math.atan2(tx - p.x, tz - p.z) + (p.side || 0) * 1.2, px = p.x, pz = p.z; p.x += Math.sin(q) * v * dt; p.z += Math.cos(q) * v * dt; p.want = q; p.sp += (v - p.sp) * Math.min(1, dt * 8); [p.x, p.z] = this.wood.clear(p.x, p.z, .25); if (Math.hypot(p.x - px, p.z - pz) < v * dt * .5) { p.stuck = (p.stuck || 0) + dt; if (p.stuck > .15) { p.side = p.side ? -p.side : 1; p.sideT = .6; p.stuck = 0; } } else p.stuck = 0; if (p.side && (p.sideT -= dt) < 0) p.side = 0; } else { p.sp *= Math.exp(-dt * 8); const b = this.nearest(p, 5); if (b) p.face(b.x, b.z); } const e = far(p, h), m = .75; if (e < m && e > .001) { p.x += (p.x - h.x) / e * (m - e); p.z += (p.z - h.z) / e * (m - e); }
        p.wait = (p.wait ?? 6) - dt; if (p.wait < 0 && !this.hold && this.since < 8) { const b = this.nearest(p, p.tool === "bubbles" ? 4 : 1.7); if (b) { p.wait = this.g.D.mode === "brave" ? 4.5 : 7; p.face(b.x, b.z); p.swing(); p.due = Hero.LAND[p.tool]; this.on.swing(p); } } if (p.due > 0 && p.sw >= p.due) { p.due = 0; this.land(p); } } else p.sp *= Math.exp(-dt * 8); }
    /* monsters */
    if (this.live && !this.hold && !this.down) { const camp = Math.hypot(h.x, h.z) < CAMP + .4; if (this.queue.length && this.beasts.length < this.mode.most && !camp && this.since < 20 && (this.gap -= dt) < 0) this.spawn(); if (camp && !this.wasCamp) this.on.camp(); this.wasCamp = camp; if (camp && this.hearts < FULL && (this.healT = (this.healT || 0) + dt) > .55) { this.healT = 0; this.heal(1); } }
    let ringN = 0; for (const b of [...this.beasts]) {
      if (!this.hold || ["gone", "float"].includes(b.st)) this.think(b, dt); if (b.st === "gone" && b.c === 0) b.c = .001; b.step(dt); if (b.st === "gone") { b.c += this.hold ? dt : 0; if (b.k > .36) { this.gone(b); continue; } }
      if (b.K.roll && b.st === "lunge") { const th = Math.min(1, b.c / .55) * TAU * (this.calm ? 0 : 1), c = .45; b.b.rotation.x = th; b.b.position.y += c - c * Math.cos(th); b.b.position.z = -c * Math.sin(th); } else b.b.position.z = 0;
      b.g.position.set(b.x, High(b.x, b.z) + (b.up || 0), b.z); b.g.rotation.y = b.H; if (b.bub) { b.bub.position.set(b.x, b.g.position.y + b.h * .52 + b.fly * .9, b.z); b.bub.scale.setScalar(b.h * .74 + .1); }
      if (b.st === "tell" && ringN < 4) { const o = this.rings[ringN++], q = Math.min(1, b.c / this.mode.tell); o.visible = true; o.position.set(b.x, High(b.x, b.z) + .06, b.z); o.scale.setScalar(b.K.big ? 2.1 : b.r + .55); o.material.opacity = .25 + .6 * q; }
    }
    for (let i = ringN; i < 4; i++) this.rings[i].visible = false;
    /* bubbles and steam */
    for (const s of [...this.shots]) { if (!this.hold) { s.t += dt; if (s.b && this.foes().includes(s.b)) { const a = Math.atan2(s.b.x - s.x, s.b.z - s.z); s.vx += (Math.sin(a) * 4.6 - s.vx) * dt * 4; s.vz += (Math.cos(a) * 4.6 - s.vz) * dt * 4; } s.x += s.vx * dt; s.z += s.vz * dt; } const k = Math.min(1, s.t * 6) * (s.life - s.t < .3 ? Math.max(0, (s.life - s.t) / .3) : 1); s.o.scale.setScalar(Math.max(.001, s.r * k * (1 + Math.sin(s.t * 9) * .06))); s.o.position.set(s.x, High(s.x, s.z) + s.y + Math.sin(s.t * 3) * .06, s.z); let end = s.t >= s.life;
      if (!end && s.foe) { const d = Math.hypot(s.x - h.x, s.z - h.z); if (d < .62 && !this.down) { end = true; if (h.shield) this.on.fizz(s); else this.lose(Math.atan2(s.vx, s.vz)); } } else if (!end) for (const b of this.foes()) if (Math.hypot(b.x - s.x, b.z - s.z) < b.r + .3) { end = true; b.hp -= b.K.big ? 1 : 2; if (b.hp > 0) { b.hp += 0; this.set(b, "hit", "hit"); this.on.hit(b); } else { b.bub = new T.Mesh(this.bubG, this.bubM); b.bub.renderOrder = 4; this.scene.add(b.bub); b.vx = b.vz = 0; this.set(b, "float", "dizzy"); this.on.caught(b); } break; }
      if (end) { s.o.removeFromParent(); this.shots.splice(this.shots.indexOf(s), 1); if (!s.foe) this.on.fizz(s); } }
    for (const m of this.arcs) { if (m.k >= 1) { m.visible = false; continue; } m.k = Math.min(1, m.k + dt / .34); const q = m.k, o = m.who, s = Math.max(.9, Math.min(1.3, o.k)); m.visible = q < 1; m.geometry.setDrawRange(0, Math.ceil(Math.min(1, q * 2.6) * m.n) * 6); m.material.opacity = .82 * Math.min(1, (1 - q) * 1.9); m.position.set(o.x, High(o.x, o.z) + .62 * s, o.z); m.rotation.set(.12, o.h, 0); m.scale.setScalar(s * (1 + q * .12)); }
    /* things to find */
    for (const b of this.boxes) { b.t += dt; if (b.open) { b.open = Math.min(1, b.open + dt * 2.2); const q = b.open; b.lid.rotation.x = -1.9 * (1 - Math.pow(1 - q, 3)); } else { b.g.scale.y = 1 + (this.calm ? 0 : Math.max(0, Math.sin(b.t * 2.2) - .8) * .35); if (this.live && !this.down && far(b, h) < 1.15) this.openBox(b); } }
    if (this.live && !this.down) for (const b of this.wood.bushes) { if (b.full && this.hearts < FULL && far(b, h) < 1.25) { this.fill(b, false); b.j = 1; b.wait = 45; this.heal(3); this.on.berries(b); } else if (!b.full && (b.wait -= dt) < 0) this.fill(b, true); }
    if (this.tapK > 0) { this.tapK = Math.max(0, this.tapK - dt * 1.7); this.tapM.opacity = this.tapK * .9; this.tap.scale.setScalar(1.25 - this.tapK * .45); }
  }
  /* what is near enough to walk to, for the map menu */
  spots() { const h = this.hero, box = this.boxes.filter((b) => !b.open).sort((a, b) => far(a, h) - far(b, h))[0], bush = this.wood.bushes.filter((b) => b.full).sort((a, b) => far(a, h) - far(b, h))[0]; return {box, bush}; }
  shadows() { const l = [], h = this.hero, p = this.pal; if (h) l.push([h.x, h.z, h.f.wheels ? .42 : .3 + h.f.wide * .2]); if (p) l.push([p.x, p.z, p.f.wheels ? .42 : .3 + p.f.wide * .2]); for (const b of this.beasts) l.push([b.x, b.z, b.r * (b.fly ? .75 : .92)]); for (const b of this.boxes) l.push([b.x, b.z, .34]); return l; }
  end() { this.clearBeasts(); this.boxes.forEach((b) => this.dropBox(b)); this.boxes = []; for (const r of this.rings) { r.geometry.dispose(); r.material.dispose(); } for (const r of this.arcs) { r.geometry.dispose(); r.material.dispose(); } this.tap.geometry.dispose(); this.tapM.dispose(); this.bubG.dispose(); this.bubM.dispose(); if (this.puffM) this.puffM.dispose(); }
}
export {PLACES, KINDS};
