/* What happens after "Launch!": up through the clouds, out into space, down on the Moon, Mars or a planet nobody has seen, past Saturn, and home under parachutes.
   Nothing can go wrong and nothing is timed: the rocket waits in space until the child chooses where to go. */
import {T, mat, put, ball, rod, pill, ring, flat, soft, SHAPES, RAINBOW, Bits, release, bake, drop, lerp, ease, clamp, smooth, pick, SVG, hexOf, mul, blend} from "./shop.js";
import {tube} from "./rocket-parts.js";
import {suit} from "./rocket.js";
const TAU = Math.PI * 2, dice = (s) => () => (s = s * 16807 % 2147483647) / 2147483647, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const SPACE = ["#070a24", "#1f2766"];
/* gravity is in metres a second, each second: Earth 9.8, Moon 1.6, Mars 3.7 */
export const WORLDS = {
  moon: {n: "Moon", g: 1.62, sky: ["#05071c", "#1b2150"], dust: "#d5d7e2", ground: "#c3c6d4", dark: "#9ea2b6", stars: 1, say: "Touchdown on the Moon! You weigh much less here, so you can jump super high.", in: "the Moon"},
  mars: {n: "Mars", g: 3.71, sky: ["#d98a5b", "#f3cfa4"], dust: "#e39a63", ground: "#d9804a", dark: "#b5623a", stars: 0, say: "Welcome to Mars! It looks red because its dust is rusty.", in: "Mars"},
  dream: {n: "Mystery planet", g: 2.4, sky: ["#3c1f7a", "#ff9ccf"], dust: "#ffd1e6", ground: "#7fe0c8", dark: "#4fb9a8", stars: .5, say: "A planet nobody has ever seen before! Tap things to find out what they do.", in: "the mystery planet"},
};
/* a ball with a painted map wrapped round it */
function globe(kind, r, d) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d"), n = dice(kind.length * 91 + 7), spot = (px, py, rx, ry, col, a = 1) => { x.globalAlpha = a; x.fillStyle = col; for (const o of [-512, 0, 512]) { x.beginPath(); x.ellipse(px + o, py, rx, ry, 0, 0, 7); x.fill(); } x.globalAlpha = 1; };
  if (kind === "earth") { x.fillStyle = "#2b86d9"; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 9; i++) { const px = n() * 512, py = 60 + n() * 136; for (let j = 0; j < 9; j++) spot(px + (n() - .5) * 74, py + (n() - .5) * 46, 10 + n() * 20, 8 + n() * 15, j % 3 ? "#4fb463" : "#86c25a"); } spot(256, 0, 300, 20, "#f4fbff"); spot(256, 256, 300, 24, "#f4fbff"); for (let i = 0; i < 30; i++) spot(n() * 512, 30 + n() * 196, 18 + n() * 40, 3 + n() * 6, "#ffffff", .75); }
  if (kind === "moon") { x.fillStyle = "#cfd2de"; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 9; i++) spot(n() * 512, 50 + n() * 150, 22 + n() * 40, 16 + n() * 26, "#aeb2c4", .7); for (let i = 0; i < 46; i++) { const a = n() * 512, b = 20 + n() * 216, q = 3 + n() * 9; spot(a, b, q, q, "#e6e8f0"); spot(a + q * .12, b + q * .12, q * .75, q * .75, "#a9adc0"); } }
  if (kind === "mars") { x.fillStyle = "#d9743f"; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 26; i++) spot(n() * 512, 40 + n() * 176, 16 + n() * 50, 6 + n() * 16, n() > .5 ? "#b9572e" : "#e99a63", .6); x.strokeStyle = "#8f3f22"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(150, 138); x.quadraticCurveTo(220, 118, 300, 140); x.stroke(); spot(256, 0, 300, 16, "#fff6ee"); spot(256, 256, 300, 14, "#fff6ee"); }
  if (kind === "saturn") for (let y = 0; y < 256; y += 8) { x.fillStyle = ["#f0d59a", "#e6c27e", "#f6e2b4", "#d9b06b", "#eccf93"][Math.floor(y / 8 * 1.7) % 5]; x.fillRect(0, y, 512, 9); }
  if (kind === "dream") { const l = [hexOf(d.nose.c), hexOf(d.trim), "#7fe0c8", "#ff9ccf", "#ffe08a"]; for (let y = 0; y < 256; y += 4) for (let a = 0; a < 512; a += 8) { x.fillStyle = l[Math.floor((y + Math.sin(a / 512 * TAU * 3) * 22 + 300) / 30) % l.length]; x.fillRect(a, y, 9, 5); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; const g = new T.Group(), b = new T.Mesh(ball(r, 48), new T.MeshStandardMaterial({map: t, roughness: .9, fog: false})); g.add(b); g.globe = b;
  if (kind === "saturn") { g.rings = new T.Group(); for (const [a, b2, col, o] of [[1.3, 1.62, "#e8cf9c", .85], [1.68, 1.95, "#cfae78", .9], [2.0, 2.24, "#f1dfb6", .7]]) { const m = new T.Mesh(new T.RingGeometry(r * a, r * b2, 90), new T.MeshBasicMaterial({color: col, side: T.DoubleSide, transparent: true, opacity: o, fog: false})); m.rotation.x = -Math.PI / 2; g.rings.add(m); } g.add(g.rings); g.rotation.set(.42, 0, .3); }
  if (kind === "earth") { const a = new T.Mesh(ball(r * 1.025, 40), new T.MeshBasicMaterial({color: "#9fdcff", transparent: true, opacity: .16, side: T.BackSide, fog: false})); g.add(a); }
  return g;
}

export class Flight {
  constructor(bench) { this.b = bench; this.s = bench.s; this.scene = bench.scene; this.phase = "pad"; this.v = 0; this.y = 0; this.lean = 0; this.leanTo = 0; this.push = 0; this.gas = false; this.own = []; this.crew = []; this.t = 0; this.gone = []; this.floor = 0; this.base = bench.H; }
  add(o) { this.scene.add(o); this.own.push(o); return o; }
  clear() { for (const p of this.crew) p.dispose(); this.crew = []; for (const o of this.own) { o.traverse((m) => { if (m.material && m.material.map && !m.material.userData.keep) m.material.map.dispose(); }); drop(o); } this.own = []; this.things = []; this.planet = null; this.stars = null; this.chute = null; this.floorMesh = null; this.flag = null; }
  end() { this.clear(); this.s.snd.release(); }
  put(x, y, z = 0) { this.b.turn.position.set(x, y, z); this.y = y; const L = this.b.lights.d, k = 1; L.position.set(x + 5, y + 12 * k, z + 9); L.target.position.set(x, y + 4, z); L.target.updateMatrixWorld(); }

  /* ---------- countdown and lift-off */
  async start() {
    const s = this.s; this.put(0, .55); s.sky(["#7cc9f7", "#e4f6ff"], SPACE); s.skyMix(0); const n = s.d.crew.length; s.say(n ? "Everyone ready? Wave goodbye!" : "No one's aboard, so the robot rover will fly it!"); this.b.people.forEach((p) => p.act("wave")); await s.wait(1.9);
    for (const k of ["3", "2", "1"]) { s.count(k); s.kit.speak(k); s.tone(k === "1" ? 523 : 392, .22, 0, "triangle", .12); this.smoke(k === "1" ? 26 : 9); if (k === "1") this.push = .35; await s.wait(1); }
    s.count(""); this.phase = "up"; this.push = 1; s.shake = s.calm ? 0 : .06; s.say("Lift off!"); s.snd.hold(170, .22, 48); this.smoke(60);
    const can = this.b.rows[2].g.tubes; s.play([{n: "Faster!", big: 1, hold: (on) => { this.gas = on; }}, ...(can ? [{n: "Drop boosters", cls: "drop", do: () => this.shed()}] : [])]);
    await s.wait(1.4); if (this.phase === "up") s.say("Slide your finger to lean. Hold Faster to zoom!", true);
  }
  smoke(n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 2 + Math.random() * 4.5; this.b.puffs.add({x: Math.cos(a) * 1.2, y: .5, z: Math.sin(a) * 1.2, vx: Math.cos(a) * v, vy: .4 + Math.random() * 1.4, vz: Math.sin(a) * v, g: .15, s: .5 + Math.random() * .8, life: 1.6 + Math.random() * 1.8, c: ["#ffffff", "#eef2f8", "#dfe6f0"][i % 3], drag: 1.1, floor: .35}); } }
  shed() { const t = this.b.rows[2].g.tubes; if (!t || this.shedded) return; this.shedded = true; const s = this.s; t.forEach((q, i) => { q.gone = true; const w = q.getWorldPosition(V()), a = q.home; this.scene.attach(q); this.own.push(q); this.gone.push({q, v: V(a[0] * 1.6, this.v * .55, a[2] * 1.6), r: (Math.random() - .5) * 1.5 + (a[0] > 0 ? -.8 : .8)}); for (let j = 0; j < 8; j++) this.b.puffs.add({x: w.x, y: w.y + 2, z: w.z, vx: (Math.random() - .5) * 5, vy: this.v, vz: (Math.random() - .5) * 5, g: 0, s: .4, life: .7, c: "#ffffff", drag: 2}); }); s.snd.pop(); s.snd.hiss(.5, 700, .16); if (this.phase === "up") { s.say("The boosters are empty, so off they go! Now the rocket is lighter."); s.play([{n: "Faster!", big: 1, hold: (on) => { this.gas = on; }}]); } }

  /* ---------- space, and where to go next */
  async space(first) {
    const s = this.s; if (!this.shedded && this.b.rows[2].g.tubes) this.shed(); this.phase = "space"; this.push = 0; s.shake = 0; s.snd.release(); s.skyMix(1); s.play(null); if (!this.stars) this.sky3D(); this.b.ground.visible = false; this.scene.fog = null; this.floor = -9999;
    s.snd.sparkle(); s.say(first ? "You're in space! Look, there's Earth. Where shall we go?" : "Where shall we go next?"); await s.wait(.5); this.menu();
  }
  menu() { const s = this.s, pic = (k) => s.stage.icon("globe" + k + (k === "dream" ? s.d.nose.c + s.d.trim : ""), () => globe(k, 1, s.d), [.1, .5, 0], 132); s.play([["moon", "Moon"], ["mars", "Mars"], ["saturn", "Saturn"], ["dream", "Mystery"], ["earth", "Home"]].map(([k, n]) => ({n, pic: pic(k), do: () => { s.snd.pop(); this.trip(k); }}))); }
  sky3D() {
    const n = 420, q = new Float32Array(n * 3), r = dice(41); for (let i = 0; i < n; i++) { q[i * 3] = (r() - .5) * 150; q[i * 3 + 1] = (r() - .5) * 130; q[i * 3 + 2] = -40 - r() * 60; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(q, 3)); this.stars = this.add(new T.Points(g, new T.PointsMaterial({color: "#ffffff", size: .5, fog: false}))); this.stars.position.y = this.y;
    const e = this.earth = this.add(globe("earth", 58, this.s.d)); e.position.set(6, this.y - 66, -46); e.rotation.set(1.15, 0, .3);
  }
  async trip(k) {
    const s = this.s; if (this.phase !== "space") return; s.play(null); if (k === "earth") return this.home(); this.phase = "trip"; this.push = .9; s.snd.hold(240, .13, 62); s.say(k === "saturn" ? "To Saturn, a very, very long way away!" : `Off to ${WORLDS[k].in}!`); this.warp = 0;
    const p = this.planet = this.add(globe(k, 9, s.d)); p.position.set(7, this.y + 46, -46); const y0 = this.y; if (k === "saturn") return this.saturn();
    await s.run(s.calm ? 2.4 : 4, (e) => { this.warp = Math.sin(e * Math.PI) * 1; p.position.y = y0 + lerp(46, 15, e); p.scale.setScalar(lerp(.5, 1.7, e)); this.earth.position.y = y0 - 66 - e * 60; }); this.warp = 0;
    if (await s.veil(() => this.land(k))) this.touch(k);
  }
  /* ---------- Saturn has no hard ground to stand on, so the rocket flies through the ice of its rings */
  async saturn() {
    const s = this.s, p = this.planet, y0 = this.y; await s.run(s.calm ? 2.4 : 4, (e) => { this.warp = Math.sin(e * Math.PI); p.position.set(lerp(7, 2, e), y0 + lerp(46, 9, e), lerp(-46, -60, e)); p.scale.setScalar(lerp(.5, 1.75, e)); this.earth.position.y = y0 - 66 - e * 90; }); this.warp = 0; this.phase = "rings"; this.push = .25; s.snd.release();
    this.things = []; const ice = [mat("#eaf8ff", {r: .12}), mat("#cfeaf7", {r: .15}), mat("#d9c7a4", {r: .8}), mat("#ffffff", {r: .1})]; for (let i = 0; i < 26; i++) { const g = new T.Group(), k = .25 + Math.random() * .55; put(g, i % 2 ? new T.IcosahedronGeometry(k) : new T.DodecahedronGeometry(k), ice[i % 4], 0, 0, 0, [1, .8, .9]); g.position.set((Math.random() - .5) * 26, y0 + this.b.H / 2 + (Math.random() - .5) * 11, -1 + Math.random() * 5 - (i % 3) * 3); g.v = -(1 + Math.random() * 2); g.w = Math.random() * 2 - 1; g.tap = () => { s.tone(pick([784, 880, 988, 1175, 1319, 1568]), .5, 0, "sine", .1); this.sparkle(g.position, ["#ffffff", "#bfeaff", "#8fd3ff"]); g.position.x = 16; }; this.add(g); this.things.push(g); }
    s.say("Saturn's rings are made of chunks of ice and rock. Tap the ice to make it ring!"); s.play([{n: "Fly on", big: 1, do: () => this.leave()}]);
  }
  async leave() { const s = this.s; if (this.phase === "go") return; this.phase = "go"; s.play(null); s.snd.pop(); await s.veil(() => { this.clear(); this.b.turn.rotation.set(0, 0, 0); this.put(0, 200); this.space(); }); }

  /* ---------- landing on solid ground */
  land(k) {
    const s = this.s, W = WORLDS[k]; this.clear(); this.world = k; this.W = W; s.sky(W.sky, SPACE); s.skyMix(0, W.stars); s.root.classList.toggle("dark", !!W.stars); this.scene.fog = new T.Fog(W.sky[1], 34, 100); this.phase = "land"; this.put(0, 24); this.b.turn.rotation.z = 0; this.floor = 0; this.push = .8; s.snd.hold(150, .16, 50); this.things = []; const r = dice(k.length * 17 + 5);
    const still = new T.Group(), gm = mat(W.ground, {r: .97}), dm = mat(W.dark, {r: .97}); this.floorMesh = put(still, new T.CircleGeometry(110, 60), gm, 0, 0, -30); this.floorMesh.rotation.x = -Math.PI / 2; this.floorMesh.castShadow = false;
    for (let i = 0; i < 9; i++) put(still, ball(1, 18), i % 2 ? gm : dm, (i - 4) * 13 + r() * 5, -2.5, -44 - r() * 10, [9 + r() * 6, 5 + r() * 7, 7]).castShadow = false;
    if (k !== "dream") for (let i = 0; i < 15; i++) { const a = (r() - .5) * 46, z = -4 - r() * 26, q = .7 + r() * 1.9; if (Math.abs(a) < 3 + q && z > -8) continue; const o = put(still, new T.TorusGeometry(q, q * .2, 8, 26), gm, a, .03, z, [1, 1, .55]); o.rotation.x = Math.PI / 2; o.castShadow = false; const f = put(still, new T.CircleGeometry(q * .96, 26), dm, a, .035, z); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
    if (k === "mars") { const o = put(still, tube([[17, 0], [9, 5], [3.6, 9], [2.6, 9.3], [2, 8.5]], {n: 40}), mat("#a95532", {r: 1}), 20, -.5, -58); o.castShadow = false; }
    this.add(still); bake(still); still.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
    const spots = [[-4.6, 1.2], [4.9, .4], [-6.4, -3.2], [6.6, -3.8], [3.6, 3.6], [-3.4, 4.2], [8.2, 1.6], [-8, .8]]; spots.forEach(([x, z], i) => { const g = k === "dream" ? this.oddity(i, r) : this.rock(k, r); g.position.x = x + (r() - .5); g.position.z = z + (r() - .5); g.home = g.position.clone(); this.add(g); this.things.push(g); });
    if (k === "moon") { const e = this.add(globe("earth", 4.6, s.d)); e.position.set(-13, 25, -52); this.spin = e; }
    if (k === "dream") for (const [x, y, z, q, c] of [[-14, 24, -56, 4, "#ffe08a"], [15, 28, -60, 2.6, "#7fd0ff"]]) { const m = this.add(new T.Group()); put(m, ball(q, 24), new T.MeshStandardMaterial({color: c, roughness: .8, fog: false, emissive: c, emissiveIntensity: .25}), x, y, z); }
    if (k !== "moon") { const w = mat("#ffffff", {r: 1, a: k === "mars" ? .35 : .8}); for (let i = 0; i < 3; i++) { const c = this.add(new T.Group()); for (const [x, y, q] of [[-1.7, 0, 1.2], [0, .3, 1.7], [1.8, .05, 1.25]]) put(c, ball(q, 10), w, x, y, 0, [1.4, .4, .6]).castShadow = false; c.position.set(-18 + i * 17, 15 + i * 3, -40); } }
  }
  rock(k, r) {
    const s = this.s, g = new T.Group(), q = .4 + r() * .45, col = k === "mars" ? ["#b5623a", "#8f4a30"] : ["#b4b8c9", "#9498ad"]; put(g, new T.DodecahedronGeometry(q), mat(col[r() > .5 ? 0 : 1], {r: 1}), 0, q * .5, 0, [1.2, .85, 1]); put(g, new T.DodecahedronGeometry(q * .5), mat(col[1], {r: 1}), q * 1.1, q * .22, .2); const gem = new T.Group(), c = pick(["#8a63ff", "#17c1b4", "#ff7ab8", "#ffc531"]); put(gem, new T.OctahedronGeometry(.26), mat(c, {r: .12, glow: c, gi: .35}), 0, 0, 0, [1, 1.5, 1]); gem.position.y = q * .4; gem.visible = false; g.add(gem);
    g.tap = () => { if (g.open) { this.sparkle(g.position, RAINBOW); s.snd.sparkle(); return; } g.open = 1; s.snd.hiss(.12, 900, .2); s.run(.8, (e) => { g.children[0].position.x = -e * q * 1.1; g.children[0].rotation.z = e * .8; gem.visible = true; gem.position.y = lerp(q * .4, q * 1.7, e); gem.rotation.y = e * 6; }).then(() => { s.snd.sparkle(); this.sparkle(gem.getWorldPosition(V()), [c, "#ffffff"]); }); g.live = (t) => { gem.rotation.y = t * 1.6; }; if (!this.gemmed) { this.gemmed = 1; s.say("You found a space crystal under the rock!"); } }; return g;
  }
  oddity(i, r) {
    const s = this.s, g = new T.Group(), k = i % 4, c = pick(["#ff7ab8", "#ffc531", "#7b5cff", "#17c1b4", "#ff8a1f"]);
    if (k === 0) { const b = new T.Group(); g.add(b); put(b, ball(.62, 24), c, 0, .6, 0, [1, 1.05, .95]); for (const e of [-1, 1]) { put(b, ball(.17, 14), "#ffffff", e * .22, .78, .52, [1, 1, .6]); put(b, ball(.09, 10), "#1d2340", e * .22, .78, .62); put(b, rod(.03, .03, .4, 6), c, e * .22, 1.36, 0).rotation.z = -e * .3; put(b, ball(.1, 10), "#ffffff", e * .29, 1.58, 0); put(b, ball(.17, 10), mul(c, .85), e * .3, .08, .1, [1, .6, 1.3]); } const m = put(b, new T.TorusGeometry(.17, .04, 8, 16, Math.PI), "#1d2340", 0, .56, .58); m.rotation.z = Math.PI; g.tap = () => { g.j = 1.4; [523, 784, 659, 1047].forEach((f, n) => s.tone(f, .1, n * .1, "square", .035)); s.say(pick(["Blip blop! That means hello.", "Zub zub! It likes you.", "Meep! It wants to dance."])); }; g.live = (t, dt) => { g.j = Math.max(0, (g.j || 0) - dt); b.position.y = Math.abs(Math.sin(t * (g.j ? 9 : 2) + i)) * (g.j ? .7 : .1); b.rotation.y = g.j ? Math.sin(t * 9) * .7 : Math.sin(t * .7 + i) * .3; }; }
    if (k === 1) { put(g, rod(.16, .22, 1.5, 12), "#fff3df", 0, .75); const cap = put(g, tube([[.95, 0], [.9, .25], [.6, .55], [.02, .72]]), mat(c, {r: .5}), 0, 1.35); put(g, ball(.1, 9), "#ffffff", .4, 1.85, .4); put(g, ball(.12, 9), "#ffffff", -.3, 1.9, .42); put(g, ball(.1, 9), "#ffffff", 0, 1.62, .85); g.tap = () => { g.j = 1; s.tone(196, .3, 0, "sine", .14); s.tone(392, .3, .12, "sine", .12); this.sparkle(V(g.position.x, 2, g.position.z), [c, "#ffffff"]); }; g.live = (t, dt) => { g.j = Math.max(0, (g.j || 0) - dt * 1.4); const q = Math.sin(g.j * 16) * g.j * .3; g.scale.set(1 + q, 1 - q, 1 + q); }; }
    if (k === 2) { for (const [x, h, a] of [[0, 1.5, 0], [.4, 1, -.35], [-.4, 1.1, .3]]) put(g, new T.OctahedronGeometry(.32), mat(c, {r: .12, glow: c, gi: .4}), x, h * .45, 0, [1, h * 1.6, 1]).rotation.z = a; g.tap = () => { [523, 659, 784, 1047, 1319].forEach((f, n) => s.tone(f, .5, n * .09, "sine", .07)); this.sparkle(V(g.position.x, 1.4, g.position.z), RAINBOW); g.j = 1; }; g.live = (t, dt) => { g.j = Math.max(0, (g.j || 0) - dt); g.rotation.y = g.j * 3; }; }
    if (k === 3) { put(g, rod(.05, .07, 1.7, 8), "#3f9b46", 0, .85); const h = new T.Group(); h.position.y = 1.75; g.add(h); for (let n = 0; n < 7; n++) { const a = n / 7 * TAU; put(h, ball(1, 10), c, Math.cos(a) * .42, Math.sin(a) * .42, 0, [.26, .26, .1]); } put(h, ball(.26, 14), "#ffe08a", 0, 0, .06); for (const e of [-1, 1]) put(h, ball(.045, 8), "#1d2340", e * .09, .05, .31); g.tap = () => { g.j = 2; s.snd.giggle(); }; g.live = (t, dt) => { g.j = Math.max(0, (g.j || 0) - dt); h.rotation.z = g.j ? t * 5 : Math.sin(t + i) * .15; }; }
    return g;
  }
  async touch(k) {
    const s = this.s, y0 = 24, y1 = this.rest(); await s.run(s.calm ? 2.6 : 4.2, (e, q) => { const u = 1 - Math.pow(1 - q, 2.2); this.put(0, lerp(y0, y1, u)); if (this.y < 9) this.dust(this.y < 4 ? 3 : 1); }); this.push = 0; s.snd.release(); this.phase = "ground"; s.tone(110, .3, 0, "sine", .2); s.snd.hiss(.5, 300, .16); s.run(.5, (e, q) => { this.b.squash = -Math.sin(q * Math.PI) * .14; }); s.say(this.W.say); this.dust(26); await s.wait(1.5); this.out(k);
  }
  /* how high the rocket stands when it's on the ground */
  rest() { const F = this.s.d.fins.k; return F === "legs" ? .25 : .12; }
  dust(n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 3 + Math.random() * 5; this.b.puffs.add({x: Math.cos(a) * 1.1, y: .15, z: Math.sin(a) * 1.1, vx: Math.cos(a) * v, vy: .3 + Math.random() * .9, vz: Math.sin(a) * v, g: -this.W.g * .15, s: .25 + Math.random() * .5, life: .9 + Math.random(), c: this.W.dust, drag: 1.4, floor: .1}); } }
  sparkle(p, cols, n = 14) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; this.b.puffs.add({x: p.x, y: p.y, z: p.z + .2, vx: Math.cos(a) * 2.4 * Math.random(), vy: 1 + Math.random() * 2.6, vz: Math.sin(a) * 2 * Math.random(), g: -2.2, s: .05 + Math.random() * .07, life: .8 + Math.random() * .7, c: cols[i % cols.length]}); } }
  /* the crew climb down, or the rover rolls out when nobody came */
  out(k) {
    const s = this.s, d = s.d, ids = d.crew; for (const p of this.b.people) p.group.visible = false; const n = Math.max(1, ids.length);
    for (let i = 0; i < n; i++) { const p = ids.length ? s.person(ids[i], suit(i), {shadow: true}) : rover(s); const g = p.group; g.scale.setScalar(ids.length ? 1.25 : 1); g.position.set(.6, 1.1, 1.1); this.scene.add(g); this.crew.push(p); p.pos = V(.6, 0, 1.1); p.want = V(1.9 - i * 1.5, 0, 3 - (i === 1 ? .5 : 0)); p.up = 1.1; p.vy = 1.2; p.delay = i * .5; p.yaw = 0; p.update(.03); }
    s.play([{n: "Jump!", big: 1, do: () => this.jump()}, {n: "Dance", do: () => { this.crew.forEach((p) => { p.act(p.base2 === "dance" ? "idle" : "dance"); p.base2 = p.base2 === "dance" ? "idle" : "dance"; }); if (this.crew[0].base2 === "dance") this.tune(); }}, {n: "Flag", do: () => this.plant()}, {n: "Fly on", do: () => this.off()}]);
    s.after(() => { if (this.phase === "ground") s.say("Tap the ground to walk there. Tap anything to look closer!", true); }, 6500);
  }
  tune() { const s = this.s; [523, 659, 784, 659, 698, 880, 784, 1047].forEach((f, i) => s.tone(f, .16, i * .19, "triangle", .08)); }
  jump() { for (const [i, p] of this.crew.entries()) if (p.up <= .001) { p.vy = (p.rover ? 1.6 : 2.15) * (1 - i * .06); p.up = .002; } this.s.tone(330, .3, 0, "sine", .1); this.s.tone(520, .5, .12, "sine", .08); }
  plant() { const p = this.crew[0], s = this.s; if (!p) return; if (this.flag) { drop(this.flag); this.own = this.own.filter((o) => o !== this.flag); } const g = this.flag = this.add(new T.Group()), d = s.d; g.position.set(p.pos.x + .85, 0, p.pos.z - .1); put(g, rod(.04, .04, 2.6, 8), mat("#eef2fb", {r: .4}), 0, 1.3); put(g, ball(.08, 10), "#ffc531", 0, 2.62); const f = new T.PlaneGeometry(1.25, .78, 12, 4); f.translate(.63, 0, 0); this.cloth = put(g, f, s.skin(d.nose.c, d.nose.p === "plain" ? "stars" : d.nose.p, undefined, {two: 1}), .03, 2.16, 0); this.clothAt = f.attributes.position.array.slice(); s.run(.4, (e) => { g.position.y = lerp(1.2, 0, e); }).then(() => { s.snd.tada(); this.sparkle(V(g.position.x, 2.4, g.position.z), RAINBOW, 20); }); this.crew.forEach((q) => q.act("cheer")); }
  async off() {
    const s = this.s; if (this.phase !== "ground") return; this.phase = "board"; s.play(null); s.say("All aboard!"); for (const [i, p] of this.crew.entries()) { p.want = V(.5, 0, 1.4); p.delay = i * .3; } await s.wait(1.7); for (const p of this.crew) p.group.visible = false; this.b.people.forEach((p) => { p.group.visible = true; }); this.push = 1; this.phase = "takeoff"; s.snd.hold(170, .2, 48); this.dust(30); const y0 = this.y; await s.run(2.3, (e, q) => { this.put(0, y0 + q * q * 34); if (q < .3) this.dust(2); }); s.snd.release();
    await s.veil(() => { this.clear(); this.put(0, 200); this.space(); });
  }

  /* ---------- home, under parachutes */
  async home() {
    const s = this.s, b = this.b; this.phase = "go"; s.say("Home we go!"); this.push = .6; s.snd.hold(200, .12, 55); await s.wait(1.1); s.snd.release();
    if (!await s.veil(() => { this.clear(); this.push = 0; b.ground.visible = true; this.scene.fog = new T.Fog("#d5effb", 60, 210); s.sky(["#7cc9f7", "#e4f6ff"], SPACE); s.skyMix(0); this.floor = 0; this.phase = "chute"; this.put(0, 34); const c = this.chute = new T.Group(); b.ship.add(c); c.position.y = b.H; const d = s.d; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, g = new T.Group(); g.position.set(Math.sin(a) * 2.6, 5.2 + (i === 0 ? .5 : 0), Math.cos(a) * 2.6); g.rotation.set(Math.cos(a) * .3, 0, -Math.sin(a) * .3); put(g, tube([[2.1, 0], [2.0, .55], [1.5, 1.15], [.8, 1.5], [.01, 1.62]], {n: 40}), s.skin([d.nose.c, d.trim, "#ffffff"][i], ["stripes", "plain", "checks"][i], undefined, {two: 1})); c.add(g); for (let j = 0; j < 5; j++) { const q = j / 5 * TAU, p0 = V(Math.cos(q) * 2.05, 0, Math.sin(q) * 2.05).applyEuler(g.rotation).add(g.position), L = p0.length(), o = put(c, rod(.018, .018, L, 5), "#ffffff", p0.x / 2, p0.y / 2, p0.z / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), p0.clone().normalize()); } } })) return;
    s.say("The parachutes catch the air and slow the rocket down."); await s.run(s.calm ? 4 : 6.5, (e, q) => { this.put(s.calm ? 0 : Math.sin(q * 9) * 1.4 * (1 - q), lerp(34, .55, 1 - Math.pow(1 - q, 1.5))); b.turn.rotation.z = s.calm ? 0 : Math.sin(q * 11) * .09 * (1 - q); }); this.put(0, .55); b.turn.rotation.z = 0; this.phase = "down"; s.tone(120, .3, 0, "sine", .2); s.run(.6, (e, q) => { b.squash = -Math.sin(q * Math.PI) * .16; }); this.W = {dust: "#ffffff", g: 9.8}; this.dust(20); const c = this.chute; s.run(1.2, (e) => { if (!c.parent) return; c.scale.set(1 + e * .3, 1 - e * .93, 1 + e * .3); }).then(() => drop(c)); await s.wait(.7);
    s.snd.tada(); s.kit.confetti && s.kit.confetti(); s.say(`${s.d.name ? s.d.name + " is" : "You're"} home! What a trip.`); this.out2();
  }
  out2() { const s = this.s, ids = s.d.crew; for (const p of this.b.people) p.group.visible = false; ids.forEach((id, i) => { const p = s.person(id, suit(i)); p.group.scale.setScalar(1.25); p.pos = V(.6, 0, 1.4); p.want = V(2.3 - i * 1.9 - (i ? .6 : 0), .28, 3.1); p.up = 1.1; p.vy = 0; p.delay = i * .4; p.yaw = 0; p.cheer = 1; this.scene.add(p.group); this.crew.push(p); }); this.W = {g: 9.8, dust: "#ffffff"}; this.lift = .28; s.play([{n: "Fly again!", big: 1, do: () => { s.stop().then(() => { if (!s.over) s.start(); }); }}, {n: "Keep building", do: () => s.stop()}]); }

  /* ---------- fingers */
  down(x, y) {
    const s = this.s; if (this.phase === "up") { this.leanTo = 0; this.x0 = x; return; } if (!["ground", "rings"].includes(this.phase)) return; const h = s.stage.hit(x, y, [...(this.things || []), ...this.crew.map((p) => p.group)]); let o = h && h.object; while (o) { if (o.tap) { this.x0 = null; if (this.phase === "ground" && this.crew[0]) this.crew[0].lookAt = o.position; o.tap(); return; } const p = this.crew.find((q) => q.group === o); if (p) { p.act(pick(["wave", "cheer", "twirl"])); s.snd.giggle(); return; } o = o.parent; }
    if (this.phase === "ground" && this.crew.length) { const f = s.onFloor(x, y); if (f) { const L = this.crew[0]; f.x = clamp(f.x, -15, 15); f.z = clamp(f.z, -20, 5.2); if (Math.hypot(f.x, f.z) < 1.9) f.z = 2.1; this.crew.forEach((p, i) => { p.want = V(f.x - i * 1.15 * Math.sign(f.x - L.pos.x || 1), 0, f.z + (i % 2) * .7); p.delay = i * .22; }); s.tone(620, .05, 0, "sine", .06); this.mark(f); } }
  }
  mark(f) { if (!this.dot) { this.dot = new T.Mesh(new T.RingGeometry(.26, .36, 28), new T.MeshBasicMaterial({color: "#ffffff", transparent: true})); this.dot.rotation.x = -Math.PI / 2; } if (!this.own.includes(this.dot)) this.add(this.dot); this.dot.position.set(f.x, .05, f.z); this.dot.t = 0; }
  move(x) { if (this.phase === "up" && this.x0 !== undefined) this.leanTo = clamp((x - this.x0) / 120, -1, 1); }
  up() { this.leanTo = 0; }

  /* ---------- every frame */
  view() {
    const b = this.b, H = b.H, y = this.y, tall = this.s.stage.H > this.s.stage.W, fw = Math.max(6, b.W + 2.4);
    if (this.phase === "pad") return {look: [0, .55 + H / 2, 0], dir: [0, .1, 1], need: [fw, H + 3.2], fov: 28, k: 3};
    if (this.phase === "up") return {look: [b.turn.position.x * .6, y + H * .42 - 1.2, 0], dir: [0, .1, 1], need: [fw + 2, H + 6.5], fov: 28, k: 7};
    if (["space", "trip", "go", "rings"].includes(this.phase)) return {look: [0, y + H * .45, 0], dir: this.phase === "rings" ? [.12, .16, 1] : [0, .02, 1], need: [fw + 3, H + (tall ? 7 : 5)], fov: 28, k: 5};
    if (this.phase === "land" || this.phase === "takeoff") return {look: [0, Math.max(H * .4, y * .72 + H * .3), 0], dir: [0, .14, 1], need: [fw + 3, H + 6], fov: 28, k: 6};
    if (this.phase === "chute") return {look: [0, y + H * .55 + 1.6, 0], dir: [0, .06, 1], need: [9.5, H + 11], fov: 28, k: 6};
    if (this.phase === "down") return {look: [0, 2.5, 1], dir: [0, .16, 1], need: [8.5, 7], fov: 28, k: 2.4};
    const p = this.crew[0], x = p ? p.pos.x * .72 : 0, z = p ? p.pos.z * .75 : 0; return {look: [x, 2.7 + (p ? Math.min(2.2, p.up * .4) : 0), z], dir: [0, .13, 1], need: [tall ? 7.4 : 11, tall ? 9 : 7.6], fov: 30, k: 2.6};
  }
  step(dt) {
    const s = this.s, b = this.b, t = this.t += dt; if (this.push > 0) b.flame(dt, this.push * (this.gas ? 1.5 : 1), !this.shedded);
    if (this.phase === "up") {
      const top = (this.gas ? 27 : 14) * (s.calm ? .8 : 1); this.v = lerp(this.v, top, ease(dt, this.gas ? 1.1 : .42)); this.lean = lerp(this.lean, this.leanTo, ease(dt, 3)); const x = clamp(b.turn.position.x + this.lean * dt * 6, -3.4, 3.4); b.turn.rotation.z = -this.lean * .28; this.put(x, this.y + this.v * dt); if (this.y > 26) this.floor = -9999; s.shake = s.calm ? 0 : Math.max(0, .07 - this.y * .0007); s.skyMix(smooth(clamp((this.y - 38) / 62, 0, 1)), clamp((this.y - 60) / 40, 0, 1)); this.puffsBy(dt);
      if (this.y < 6 && Math.random() < dt * 40) this.smoke(1); if (this.y > 104) { b.turn.rotation.z = 0; this.space(true); }
    }
    b.squash = (this.phase === "up" ? .02 : b.squash) || 0; for (const g of this.gone) { g.v.y -= 7 * dt; g.q.position.addScaledVector(g.v, dt); g.q.rotation.z += g.r * dt; g.q.rotation.x += g.r * .4 * dt; } if (this.gone.length && this.gone[0].q.position.y < this.y - 60) { for (const g of this.gone) drop(g.q); this.gone = []; }
    if (this.stars) { const p = this.stars.geometry.attributes.position, a = p.array, v = (this.phase === "trip" ? 5 + 60 * (this.warp || 0) : .5) * dt * (s.calm ? .4 : 1); for (let i = 1; i < a.length; i += 3) { a[i] -= v; if (a[i] < -65) a[i] += 130; } p.needsUpdate = true; this.stars.position.y = this.y; }
    if (["space", "trip", "rings"].includes(this.phase)) { const w = s.calm ? 0 : Math.sin(t * .9) * .03; b.turn.rotation.z = lerp(b.turn.rotation.z, this.phase === "rings" ? -.34 : w, ease(dt, 2)); b.turn.position.x = lerp(b.turn.position.x, 0, ease(dt, 2)); } if (this.earth) this.earth.globe.rotation.y += dt * .02; if (this.planet) this.planet.globe.rotation.y += dt * .08; if (this.spin) this.spin.globe && (this.spin.globe.rotation.y += dt * .05);
    if (this.phase === "rings") for (const g of this.things) { g.position.x += g.v * dt * (s.calm ? .4 : 1); g.rotation.x += g.w * dt; g.rotation.y += dt * g.w; if (g.position.x < -15) g.position.x = 15; } else if (this.things) for (const g of this.things) if (g.live) g.live(s.calm ? t * .5 : t, dt);
    this.walk(dt); if (this.cloth && this.flag) { const p = this.cloth.geometry.attributes.position, o = this.clothAt; if (this.world !== "moon" && !s.calm) { for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(o[i * 3] * 4 - t * 5) * .09 * o[i * 3]); p.needsUpdate = true; } }
    if (this.dot && this.dot.parent) { this.dot.t += dt; this.dot.scale.setScalar(1 + this.dot.t * 1.2); this.dot.material.opacity = Math.max(0, 1 - this.dot.t * 1.6); }
  }
  /* wisps of cloud rush past on the way up */
  puffsBy(dt) { if (this.y > 14 && this.y < 78 && Math.random() < dt * (3 + this.v * .5)) { const side = Math.random() < .5 ? -1 : 1, x = side * (3.5 + Math.random() * 8), y = this.y + this.b.H + 13, z = -7 + Math.random() * 5; for (let i = 0; i < 5; i++) this.b.puffs.add({x: x + (i - 2) * 1.2, y: y + Math.random() * .8, z: z + Math.random(), g: 0, s: [1.4 + Math.random(), .8 + Math.random() * .5, 1], life: 3.2, c: "#ffffff", floor: -9999}); } }
  /* walking where gravity is weak is more like hopping */
  walk(dt) {
    for (const [i, p] of this.crew.entries()) {
      if (p.delay > 0) { p.delay -= dt; if (p.delay > 0 && this.phase !== "ground" && this.phase !== "down") { p.update(dt); continue; } if (p.delay > 0) { p.group.visible = p.seen || false; continue; } } p.group.visible = p.group.visible || !p.seen; p.seen = true;
      const g = this.W.g, dx = p.want.x - p.pos.x, dz = p.want.z - p.pos.z, far = Math.hypot(dx, dz), land = this.lift || 0, sp = p.rover ? 2.6 : g > 6 ? 2.6 : 3.1; if (far > .08) { const m = Math.min(far, sp * dt); p.pos.x += dx / far * m; p.pos.z += dz / far * m; p.yaw = Math.atan2(dx, dz); if (p.up <= .001 && !p.rover && g < 6) { p.vy = Math.min(1.5, .45 + far * .22) * Math.sqrt(g / 1.62) * .9; p.up = .002; this.print(p); } if (p.mode !== "go") { p.mode = "go"; p.base2 = ""; p.act(g > 6 ? "walk" : "jog"); p.pace = g > 6 ? 1 : .45; } } else if (p.mode === "go") { p.mode = ""; p.act("idle"); p.pace = 1; if (p.cheer) { p.act("cheer", 2.6); p.cheer = 0; } if (this.phase !== "board") p.yaw = 0; }
      if (p.up > 0) { p.vy -= g * 1.25 * dt; p.up += p.vy * dt; if (p.up <= 0) { p.up = 0; p.vy = 0; if (g < 6) for (let j = 0; j < 4; j++) { const a = Math.random() * TAU; this.b.puffs.add({x: p.pos.x, y: .08, z: p.pos.z, vx: Math.cos(a) * 1.2, vy: .6, vz: Math.sin(a) * 1.2, g: -g, s: .1, life: .6, c: this.W.dust, floor: .02}); } } }
      if (far <= .08 && p.lookAt) { p.yaw = Math.atan2(p.lookAt.x - p.pos.x, p.lookAt.z - p.pos.z); p.lookAt = null; } let a = p.yaw - p.group.rotation.y; while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; p.group.rotation.y += a * ease(dt, 8); p.group.position.set(p.pos.x, p.up + (Math.hypot(p.pos.x, p.pos.z) < 4.4 ? land : 0), p.pos.z); p.update(dt);
    }
  }
  print(p) { if (!this.prints) { this.prints = new T.InstancedMesh(new T.CircleGeometry(1, 14), new T.MeshBasicMaterial({color: "#000000", transparent: true, opacity: .16, depthWrite: false}), 80); this.prints.count = 0; this.pn = 0; } if (!this.own.includes(this.prints)) { this.prints.count = 0; this.pn = 0; this.add(this.prints); } const m = new T.Object3D(), i = this.pn++ % 80; m.rotation.set(-Math.PI / 2, 0, 0); m.position.set(p.pos.x + (i % 2 ? .1 : -.1), .025, p.pos.z); m.scale.set(.1, .17, 1); m.updateMatrix(); this.prints.setMatrixAt(i, m.matrix); this.prints.count = Math.min(80, this.pn); this.prints.instanceMatrix.needsUpdate = true; this.prints.frustumCulled = false; }
}

/* a little robot car for when nobody is aboard. It answers to the same calls as a person. */
function rover(s) {
  const g = new T.Group(), b = new T.Group(); g.add(b); put(b, soft(1.1, .4, 1.3, .1), "#ffffff", 0, .55); put(b, soft(1.3, .05, 1.0, .02), mat("#2f49c8", {r: .2, m: .3}), 0, .82, -.15); const w = []; for (const x of [-.62, .62]) for (const z of [-.5, 0, .5]) { const q = put(g, rod(.24, .24, .2, 18), "#3b4460", x, .24, z); q.rotation.z = Math.PI / 2; w.push(q); }
  const h = new T.Group(); h.position.set(0, .8, .45); b.add(h); put(h, rod(.05, .05, .5, 8), "#aeb8cb", 0, .25); put(h, soft(.6, .32, .28, .08), "#ff8a1f", 0, .62); for (const e of [-1, 1]) { put(h, ball(.11, 14), "#ffffff", e * .15, .64, .15); put(h, ball(.055, 10), "#1d2340", e * .15, .64, .24); }
  let t = 0, mode = "", until = 0; return {rover: 1, group: g, J: {}, act(n, secs) { mode = n; until = ["idle", "jog", "walk", "dance"].includes(n) ? 1e9 : t + (secs || 1.6); return this; }, update(dt) { t += dt; if (t > until) mode = "idle"; const go = mode === "jog" || mode === "walk"; for (const q of w) if (go) q.rotation.x += dt * 9; const k = mode === "dance" || mode === "cheer" || mode === "twirl"; h.rotation.y = k ? Math.sin(t * 8) * .8 : Math.sin(t * .9) * .4; b.position.y = k ? Math.abs(Math.sin(t * 8)) * .16 : go ? Math.sin(t * 22) * .015 : 0; }, dispose() { drop(g); }};
}
