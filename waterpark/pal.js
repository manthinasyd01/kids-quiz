/* Kids Quiz House water park: somebody at the park. Walks, swims, jumps, rides, sits. Always in a swim top and shorts
   (or a top and a mermaid tail, which shows only in the water). The park tells them where to go; they work out how to get there. */
import {T, ball, pill, rod} from "../3d/kit.js";
import {Swimmer, swimSpec, tailOf, ownTail} from "../sea/swimmer.js";
import {clamp, ease} from "../sea/forge.js";
import {DECK, OUTER, POOLS, RIVER, under, floorAt, inside, ROUND, HIPPO} from "./plan.js";
import {ripple, waveY} from "./water.js";
import {dine} from "../eat/eat.js";

export const SIZE = 1.25, UP = new T.Vector3(0, 1, 0);
const q0 = new T.Quaternion(), q1 = new T.Quaternion(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4(), V = new T.Vector3();
const near = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const WET = {big: 1, waves: 1, river: 1, hot: 1};
export class Pal {
  constructor(park, w) {
    this.park = park; this.w = w; this.id = w.id; const s = this.sw = new Swimmer(swimSpec(w.c, w.person), {calm: park.calm, tail: tailOf(w.c, w.person), scale: SIZE}); s.feet.forEach((f) => { f.visible = false; }); const seaTail = park.kit.S.sea && park.kit.S.sea.tail ? park.kit.S.sea.tail[w.id] : undefined; this.mer = seaTail ?? ownTail(w.c); s.setTail(false);
    this.p = s.p; this.root = s.root; this.J = s.p.J; const d = s.p.d; this.mid = s.mid * SIZE; this.H = d.H * SIZE; this.neck = (d.H - d.hr * 1.75) * SIZE; this.x = 0; this.z = 0; this.y = DECK; this.vx = this.vy = this.vz = 0; this.yaw = .1; this.wantYaw = 0; this.mode = "free"; this.goal = null; this.bob = 0; this.bobV = 0; this.swim = 0; this.ph = Math.random() * 6; this.idle = 3 + Math.random() * 5; this.t = Math.random() * 9; this.flip = 0; this.wet = 0; this.up = UP.clone();
    this.bub = new T.Mesh(ball(1, 24), park.bubM); this.bub.scale.setScalar(this.H * .62); this.bub.visible = false; this.bub.renderOrder = 5; park.scene.add(this.root, this.bub);
  }
  get h() { return this.y + this.H; } headY() { return this.y + this.H * .85; }
  busy() { return this.mode !== "free" && this.mode !== "seat" && this.mode !== "float"; }
  /* let go of whatever they are sitting on */
  leave() { if (this.float) { this.float.rider = null; this.float = null; } if (this.raft) { this.raft.riders[this.seatN] = null; this.raft = null; } if (this.seat) { this.seat.who = null; this.seat = null; } this.bub.visible = false; this.then = null; this.flip = 0; }
  go(x, z) { if (this.mode === "float") { const f = this.float; if (f.s < 0 && WET[under(x, z)] && under(x, z) === under(f.x, f.z)) { f.goal = {x, z}; return; } this.jumpOff(x, z); return; } this.arrive = null; if (this.mode === "seat") { this.leave(); this.air(0, 3, 0); } this.goal = {x, z, t: 0}; }
  jumpOff(x, z) { const f = this.float, a = z === undefined ? Math.random() * 6 : Math.atan2(z - f.z, x - f.x); this.leave(); this.air(Math.cos(a) * 1.6, 3.2, Math.sin(a) * 1.6); this.goal = x === undefined ? null : {x, z, t: 0}; }
  air(vx, vy, vz) { this.mode = "air"; this.vx = vx; this.vy = vy; this.vz = vz; }
  /* a bubble comes and carries them there, then does `then` */
  bubble(to, then) { this.leave(); this.goal = null; this.mode = "bubble"; this.from = [this.x, this.y, this.z]; this.to = to; this.bt = 0; const d = Math.hypot(to[0] - this.x, to[1] - this.y, to[2] - this.z); this.bl = clamp(d / 8.5, .9, 2.3); this.then = then; this.bub.visible = true; this.park.sound.up(); }
  hold() { this.leave(); this.goal = null; this.mode = "held"; }
  slide(sl, s, v = 1.6, lane = -1) { this.leave(); this.goal = null; this.mode = "slide"; this.sl = sl; this.s = s; this.v = v; this.lane = lane; this.phi = 0; this.phV = 0; this.note = -1; this.p.face.happy(9); }
  sit(seat) { this.leave(); this.goal = null; this.mode = "seat"; this.seat = seat; seat.who = this; this.x = seat.x; this.y = seat.y; this.z = seat.z; this.wantYaw = seat.yaw; this.yaw = seat.yaw; this.bob = -.12; }
  ride(f) { if (f.rider && f.rider !== this) return false; this.leave(); this.goal = null; this.mode = "float"; this.float = f; f.rider = this; f.vy = -1.2; this.p.face.happy(2); return true; }
  happy(s = 1.8) { this.p.face.happy(s); } wave() { if (["free", "seat", "float", "raft"].includes(this.mode)) { this.waving = 1.8; this.happy(2); } }
  /* an ice lolly in the hand: lick, lick, and a bit less each time (eat/eat.js) */
  lolly(c) {
    if (this.ice) this.endLolly(); const g = this.ice = new T.Group(), top = new T.Group(); for (const [geo, m, y, par] of [[new T.CapsuleGeometry(.3, .55, 8, 18), c, .3, top], [new T.CapsuleGeometry(.31, .12, 6, 18), "#ffffff", .28, top], [new T.CylinderGeometry(.07, .07, .75, 8), "#e7b778", .3, g]]) { const o = new T.Mesh(geo, new T.MeshStandardMaterial({color: m, roughness: .25})); o.position.y = y; par.add(o); } top.children[1].scale.y = .55; top.position.y = .75; top.scale.set(1, 1, .6); g.add(top); this.park.scene.add(g); const s = this.J.hips.getWorldScale(V).x * this.p.d.hr * .82; g.scale.setScalar(s); this.root.getWorldPosition(g.position);
    this.p.meal && this.p.meal.stop(); dine(this.p, g, {scene: this.park.scene, calm: this.park.calm, manual: 1, carry: 1, left: 0, bites: 6, slow: 1.2, how: {tool: "hand", mode: "lick"}, tip: new T.Vector3(0, 1.45, 0), grip: new T.Vector3(0, .12, 0), onBite: (i) => { const k = 1 - (i + 1) / 6; top.scale.y = Math.max(.02, k); top.visible = k > .01; }, onDone: () => { this.endLolly(); this.happy(2); this.park.sound.yum(); }});
  }
  endLolly() { const m = this.p.meal; if (m) m.stop(); if (!this.ice) return; this.ice.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); this.ice.parent && this.ice.parent.remove(this.ice); this.ice = null; }

  step(dt) {
    const pk = this.park, calm = pk.calm, p = this.p, J = this.J, t = this.t += dt; let act = "idle", pose = null, tail = false; this.root.visible = true; let tilt = null;
    if (this.mode === "free") {
      const u = under(this.x, this.z), wet = !!WET[u] && !(u === "waves" && floorAt(this.x, this.z) > -.42); let gx = 0, gz = 0, sp = 0; const g = this.goal; if (g) { g.t += dt; gx = g.x - this.x; gz = g.z - this.z; const q = Math.hypot(gx, gz); if (q < .16 || g.t > 14) { this.goal = null; this.wantYaw = (Math.random() - .5) * .8; const th = this.arrive; this.arrive = null; if (th) th(); } else { const top = wet ? 2.7 : q > 2.2 || this.running ? 3.7 : 2.0; sp = Math.min(top, q * 4 + .35); gx = gx / q * sp; gz = gz / q * sp; } }
      if (u === "river" && !g) { const s = RIVER.near(this.x, this.z), r = RIVER.at(s); gx = r.tx * 1.0 + (r.x - this.x) * .8; gz = r.tz * 1.0 + (r.z - this.z) * .8; sp = 0; const f = pk.freeRing(this.x, this.z, 2.2); if (f) { this.air(0, 2.4, 0); this.aim = f; } }
      const k = 1 - Math.exp(-dt * (wet ? 4 : 11)); this.vx += (gx - this.vx) * k; this.vz += (gz - this.vz) * k;
      for (const o of pk.pals) if (o !== this && o.mode === "free") { const dx = this.x - o.x, dz = this.z - o.z, q = Math.hypot(dx, dz) || .01; if (q < .85) { this.vx += dx / q * (.85 - q) * 9 * dt * 4; this.vz += dz / q * (.85 - q) * 9 * dt * 4; } }
      if (wet) for (const f of pk.floats) if (f.s < 0) { const dx = f.x - this.x, dz = f.z - this.z, q = Math.hypot(dx, dz) || .01; if (q < 1.15) { f.vx += dx / q * dt * 5; f.vz += dz / q * dt * 5; } }
      let nx = this.x + this.vx * dt, nz = this.z + this.vz * dt; for (const [cx, cz, r] of ROUND) { const dx = nx - cx, dz = nz - cz, q = Math.hypot(dx, dz) || .01, R = r + .32; if (q < R && Math.abs(this.y) < 1) { nx = cx + dx / q * R; nz = cz + dz / q * R; if (g) { const e = Math.sign(dx * gz - dz * gx) || 1; nx += -dz / q * e * -sp * dt * .9; nz += dx / q * e * -sp * dt * .9; } } }
      const n = under(nx, nz), nw = !!WET[n] && !(n === "waves" && floorAt(nx, nz) > -.42);
      if (n === "grass") { const o = {x: nx, z: nz}; inside(OUTER, o, .3); nx = o.x; nz = o.z; }
      else if (wet && !nw && n === "deck") { if (g) { const q = Math.hypot(gx, gz) || 1; this.air(gx / q * 2.2, 4.3, gz / q * 2.2); } else { const o = {x: nx, z: nz}; inside(POOLS[u] || OUTER, o, .35); nx = o.x; nz = o.z; } } else if (!wet && nw && u === "deck") { if (g) { const q = Math.hypot(gx, gz) || 1; this.air(gx / q * 2.6, 3.4, gz / q * 2.6); } else { nx = this.x; nz = this.z; this.vx = this.vz = 0; } }
      else if (wet && !g && POOLS[u]) { const o = {x: nx, z: nz}; inside(POOLS[u], o, .42); nx = o.x; nz = o.z; }
      this.x = nx; this.z = nz; const v = Math.hypot(this.vx, this.vz); if (v > .45 && g) this.wantYaw = Math.atan2(this.vx, this.vz); this.turn(dt, g ? 9 : 4);
      if (wet) { tail = this.mer; this.wet = 1; this.spring(dt); const w = u === "waves" ? waveY(this.x, this.z) : 0, s = this.swim += ((v > .8 && g ? 1 : 0) - this.swim) * (1 - Math.exp(-dt * 5)); act = "float"; const fl = floorAt(this.x, this.z); this.y = Math.max(-this.neck * (1 - s) - (this.mid - .02) * s, u === "hot" ? -.62 : fl) + this.bob + w + (calm ? 0 : Math.sin(t * 1.9) * .03); pose = s; if (v > 1.2 && Math.random() < dt * 7) { pk.drip(this.x, this.z, 1); } if (v > 1 && (this.rp = (this.rp || 0) - dt) < 0) { this.rp = .42; ripple(this.x, this.z, .5); } }
      else { this.swim = 0; const fl = floorAt(this.x, this.z); this.y += (fl - this.y) * (1 - Math.exp(-dt * 14)); act = v > 2.6 ? "run" : v > .4 ? "walk" : this.cheerT > 0 ? "cheer" : "idle"; this.cheerT = (this.cheerT || 0) - dt; if (u === "waves" && v > .5 && Math.random() < dt * 9) pk.drip(this.x, this.z, 1); if (v > .5 && this.wet > 0) { this.wet -= dt * .25; } }
      if (!g && !pk.quiet) this.fidget(dt, wet, u);
    } else if (this.mode === "air") {
      this.vy -= 11 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; const f = this.aim; if (f && !f.rider) { this.x += (f.x - this.x) * (1 - Math.exp(-dt * 7)); this.z += (f.z - this.z) * (1 - Math.exp(-dt * 7)); if (this.vy < 0 && this.y < f.y + f.seat + .05) { this.aim = null; this.ride(f); pk.splash(this.x, this.z, .5); return this.step(0); } } else if (f) this.aim = null;
      const o = {x: this.x, z: this.z}; inside(OUTER, o, .35); this.x = o.x; this.z = o.z; const u = under(this.x, this.z), fl = floorAt(this.x, this.z), deepOne = WET[u] && fl < -.42; if (Math.hypot(this.vx, this.vz) > .5) this.wantYaw = Math.atan2(this.vx, this.vz); this.turn(dt, 8); act = "cheer"; pose = -1;
      const land = () => { const big = clamp(-this.vy / 7, .25, 1.4) * (this.ball ? 1.5 : 1), th = this.landed; this.ball = false; this.flip = 0; this.mode = "free"; this.vx *= .4; this.vz *= .4; this.landed = null; if (!this.goal) this.wantYaw = (Math.random() - .5) * .8; if (deepOne) { this.bob = -.1; this.bobV = this.vy * .55; this.wet = 1; pk.splash(this.x, this.z, big); this.swim = 0; } else { pk.sound.pat(); this.y = fl; if (this.vy < -4) p.act("bounce"); this.vx = this.vz = 0; } if (th) th(); };
      if (this.vy < 0 && (deepOne ? this.y < -.3 : this.y <= fl)) { if (!deepOne || !pk.catchFloat(this)) land(); }
    } else if (this.mode === "bubble") {
      this.bt += dt / this.bl; const k = ease(this.bt), a = this.from, b = this.to, h = Math.sin(k * Math.PI) * 1.1; this.x = a[0] + (b[0] - a[0]) * k; this.z = a[2] + (b[2] - a[2]) * k; this.y = a[1] + (b[1] - a[1]) * ease(Math.min(1, this.bt * 1.25)) + h; act = "float"; this.wantYaw = 0; this.turn(dt, 5); const g = Math.min(1, this.bt * 7), w = calm ? 0 : Math.sin(t * 7) * .035; this.bub.scale.set(this.H * .62 * g * (1 + w), this.H * .62 * g * (1 - w), this.H * .62 * g); if (this.bt >= 1) { this.bub.visible = false; pk.pop(this.x, this.y + this.H * .5, this.z, this.H * .55); const th = this.then; this.then = null; this.mode = "wait"; this.wt = 0; if (th) th(); else this.air(0, 0, 0); }
    } else if (this.mode === "wait") { if ((this.wt = (this.wt || 0) + dt) > 9) { this.wt = 0; this.air(0, 1, 1); } act = this.waitAct || "slide"; this.turn(dt, 6); if (act === "slide" && this.waitUp) { this.up.copy(this.waitUp); } }
    else if (this.mode === "slide") {
      const S = this.sl, o = this.o = S.at(this.s, this.o || {}), top = calm ? 3.4 : 7.6; this.v = clamp(this.v + (-o.t.y * 7.4 + .25 - this.v * .17) * dt, 1.5, top); this.s += this.v * dt; S.at(this.s, o);
      if (this.lane >= 0) { V.copy(o.p).addScaledVector(o.s, S.lane(this.lane)); this.x = V.x; this.y = V.y + .02; this.z = V.z; this.up.copy(o.u); const n = Math.floor(this.s / 1.15); if (n !== this.note) { this.note = n; if (n < 8) pk.kit.tone([523, 587, 659, 784, 880, 1047, 1175, 1319][n] * [1, 1.25, 1.5, 2][this.lane], .14, 0, "triangle", .05); } }
      else { const R = S.d.R * .97, want = clamp(Math.atan(o.k * this.v * this.v / 9.5) * (S.id === "raft" ? .5 : .62), -.95, .95); this.phV += ((want - this.phi) * 34 - this.phV * 5) * dt; this.phi += this.phV * dt; const a = this.phi; V.copy(o.p).addScaledVector(o.s, Math.sin(a) * R).addScaledVector(o.u, S.d.R - Math.cos(a) * R); this.x = V.x; this.y = V.y; this.z = V.z; this.up.copy(o.u).multiplyScalar(Math.cos(a)).addScaledVector(o.s, -Math.sin(a)); const n = Math.floor(this.s / 4.2); if (n !== this.note) { this.note = n; pk.kit.tone(392 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][n % 9] / 12), .16, 0, "sine", .055); } }
      Z.copy(o.t); act = "slide"; tail = this.mer; this.wet = 1; if (Math.random() < dt * 16) pk.spray(this.x, this.y + .1, this.z, o.t, this.v);
      Y.copy(this.up); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y).normalize(); M.makeBasis(X, Y, Z); q0.setFromRotationMatrix(M); this.root.quaternion.slerp(q0, 1 - Math.exp(-dt * 16)); tilt = this.up; this.yaw = this.wantYaw = Math.atan2(o.t.x, o.t.z);
      if (this.s >= S.L) { this.air(o.t.x * this.v * .75, 1.7, o.t.z * this.v * .75); this.landed = () => pk.offSlide(this); this.happy(2.4); }
    } else if (this.mode === "raft") { act = "sit"; const r = this.raft, s = r.seatAt(this.seatN); this.x = s.x; this.y = s.y; this.z = s.z; q0.copy(r.g.quaternion).multiply(q1.setFromAxisAngle(UP, s.yaw)); this.root.quaternion.slerp(q0, 1 - Math.exp(-dt * 18)); this.yaw = this.wantYaw = r.yaw + s.yaw; this.up.set(0, 1, 0).applyQuaternion(r.g.quaternion); tilt = this.up; tail = this.mer; if (r.moving && !calm) { act = "slide"; } }
    else if (this.mode === "float") { const f = this.float; act = "sit"; tail = this.mer; this.x = f.x; this.z = f.z; this.y = f.y + f.seat; this.wantYaw = f.yaw; this.yaw = f.yaw; if (f.back) { this.x += Math.sin(f.yaw) * f.back; this.z += Math.cos(f.yaw) * f.back; } this.wet = 1; }
    else if (this.mode === "seat") { act = "sit"; tail = this.mer && this.seat.wet; this.yaw += near(this.yaw, this.wantYaw) * (1 - Math.exp(-dt * 6)); this.spring(dt); this.y = this.seat.y + (this.seat.wet ? this.bob + (calm ? 0 : Math.sin(t * 2.1) * .025) : 0); }
    else if (this.mode === "held") { act = "float"; this.turn(dt, 5); this.wantYaw = 0; }
    /* the plank: three springy jumps, then off */
    else if (this.mode === "plank") { this.pt += dt; const n = Math.floor(this.pt / .52), q = this.pt / .52 - n, h = Math.sin(q * Math.PI) * (.25 + n * .22); act = "idle"; this.wantYaw = -Math.PI / 2; this.turn(dt, 9); const [px, py, pz] = pk.plankTip(q < .12 ? (.12 - q) * (n ? 2.5 : 0) : 0); this.x = px; this.z = pz; this.y = py + h; pose = -2; if (n !== this.pn) { this.pn = n; if (n) { pk.sound.boing(n); } } if (n >= 3) { this.air(-1.9, 6.4, .1); this.ball = true; if (!calm) this.flip = .001; this.landed = () => { this.wave(); pk.cheer(this); }; } }
    if (tail !== this.sw.hasTail) { this.sw.setTail(tail); this.sw.feet.forEach((f) => { f.visible = false; }); if (dt) pk.glitter(this.x, Math.max(.1, this.y + .5), this.z, 14); }
    /* move the joints */
    if (!["bounce", "jump", "twirl"].includes((p.now || {}).name)) p.now = null; p.base = act; if (this.waving > 0) { this.waving -= dt; } p.update(dt); if (!tilt) this.up.set(0, 1, 0); const B = this.sw.body; B.rotation.set(0, 0, 0);
    if (pose !== null && pose >= 0) this.stroke(dt, pose); else if (pose === -1) { const s = this.flip ? 1 : 0; if (s) { J.legL.rotation.set(-1.9, 0, 0); J.legR.rotation.set(-1.9, 0, 0); J.kneeL.rotation.x = J.kneeR.rotation.x = 2.0; J.armL.rotation.set(-1.2, 0, -.2); J.armR.rotation.set(-1.2, 0, .2); J.elbowL.rotation.x = J.elbowR.rotation.x = -.9; } else { J.legL.rotation.x = -.5; J.legR.rotation.x = .25; J.kneeL.rotation.x = .9; J.kneeR.rotation.x = .7; } } else if (pose === -2) { J.armL.rotation.set(0, 0, -1.4); J.armR.rotation.set(0, 0, 1.4); }
    if (this.flip) { this.flip = Math.min(1, this.flip + dt / .85); B.rotation.x = ease(this.flip) * Math.PI * 2; }
    if (this.mode === "held") { J.armL.rotation.z = -2.3 - Math.sin(t * 9) * .15; J.armR.rotation.z = 2.3 + Math.sin(t * 9) * .15; B.rotation.z = calm ? 0 : Math.sin(t * 5) * .14; }
    if (this.waving > 0) { J.armR.rotation.set(0, 0, 2.5); J.elbowR.rotation.set(-.2, 0, Math.sin(t * 13) * .5); }
    if (this.lookAt && this.mode !== "slide") { const a = clamp(near(this.yaw, Math.atan2(this.lookAt.x - this.x, this.lookAt.z - this.z)), -.9, .9); this.hl = (this.hl || 0) + (a - (this.hl || 0)) * (1 - Math.exp(-dt * 5)); J.head.rotation.y += this.hl; }
    if (act === "slide" || act === "sit") J.head.rotation.x -= this.mode === "slide" ? .42 : .26; // chin up, so we see their faces
    if (this.sw.hasTail) this.sw.tailM.step(calm ? dt * .6 : dt, this.mode === "free" ? .25 + this.swim * .75 : .1, act === "sit" || act === "slide");
    if (!tilt && this.mode !== "slide" && this.mode !== "raft") this.root.quaternion.setFromAxisAngle(UP, this.yaw); this.root.position.set(this.x, this.y, this.z).addScaledVector(this.up, this.mid); this.bub.position.set(this.x, this.y + this.H * .5, this.z);
    /* no lollies on slides or under water */
    if (this.ice) { if (this.swim > .3 || !["free", "seat"].includes(this.mode)) this.endLolly(); else if (this.p.meal) { this.root.updateMatrixWorld(true); this.p.meal.step(Math.min(dt, .06)); } }
  }
  turn(dt, k) { this.yaw += near(this.yaw, this.wantYaw) * (1 - Math.exp(-dt * k)); }
  spring(dt) { const n = 3; for (let i = 0; i < n; i++) { this.bobV += (-46 * this.bob - 6.5 * this.bobV) * dt / n; this.bob += this.bobV * dt / n; } this.bob = clamp(this.bob, -1.0, .35); }
  /* front crawl when going somewhere, treading water when not */
  stroke(dt, k) { const J = this.J, B = this.sw.body, a = this.ph += dt * (2 + k * 6.2); B.rotation.x = k * 1.32; B.rotation.z = Math.sin(a) * .16 * k; J.head.rotation.x = -k * 1.0; if (k > .05) { const m = (o, x, z) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; }; const w = (v) => ((v % 6.2832) + 6.2832) % 6.2832; m(J.armL, -w(a), -.14); m(J.armR, -w(a + Math.PI), .14); J.elbowL.rotation.x *= 1 - k * .6; J.elbowR.rotation.x *= 1 - k * .6; const s = Math.sin(a * 2.4) * .34; m(J.legL, s, -.03); m(J.legR, -s, .03); J.kneeL.rotation.x += (.15 + Math.max(0, -s) - J.kneeL.rotation.x) * k; J.kneeR.rotation.x += (.15 + Math.max(0, s) - J.kneeR.rotation.x) * k; } }
  /* little things people do when nobody has asked them for anything */
  fidget(dt, wet, u) {
    this.idle -= dt; if (this.idle > 0) return; this.idle = 4 + Math.random() * 7; const pk = this.park, o = pk.pals.find((q) => q !== this && Math.hypot(q.x - this.x, q.z - this.z) < 4.5), r = Math.random(); this.lookAt = o || null;
    if (wet && r < .4) { pk.splash(this.x + Math.sin(this.yaw) * .6, this.z + Math.cos(this.yaw) * .6, .22, true); this.waving = .8; this.happy(1.4); if (o && o.mode === "free") { this.wantYaw = Math.atan2(o.x - this.x, o.z - this.z); o.happy(1.6); o.lookAt = this; } } else if (r < .6) { this.wave(); if (!o) this.wantYaw = (Math.random() - .5) * .8; } else if (this !== pk.cur) { const a = Math.random() * 6.28, d = .8 + Math.random() * 1.4, x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d; if (under(x, z) === u && Math.hypot(x - HIPPO[0], z - HIPPO[1]) > 2) this.goal = {x, z, t: 0}; } else this.wantYaw = (Math.random() - .5) * .9;
  }
  dispose() { this.leave(); this.endLolly(); this.bub.geometry.dispose(); this.bub.parent && this.bub.parent.remove(this.bub); this.sw.dispose(); }
}
