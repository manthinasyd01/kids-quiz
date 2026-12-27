/* Kids Quiz House airport: people, soft shadows, clouds and little helpers that every part of the trip shares. */
import {T, SHAPES, Bits, release, mat, RAINBOW, put, ball, rod, pill, soft} from "../3d/kit.js";
import {Pen, pack, Halos, dice, mix, shade, picture, droop} from "../celebrations/build.js";
import {makePerson, STARTERS, newPiece, slotOf} from "../dressup/people.js";
import {everybody, bodyOf} from "../cooking/guest.js";
export {T, SHAPES, Bits, release, mat, RAINBOW, put, ball, rod, pill, soft, Pen, pack, Halos, dice, mix, shade, picture, droop, makePerson, STARTERS, newPiece, slotOf, everybody, bodyOf};
export const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (l) => l[Math.floor(Math.random() * l.length)], ease = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;

/* one material for everything that was joined, with the colours in the shape itself */
const VC = new T.MeshStandardMaterial({vertexColors: true, roughness: .62, side: T.DoubleSide}), VT = new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: .42, depthWrite: false});
const shown = (o, top) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === top) break; } return true; };
/* joins these meshes into one shape per kind of material, placed inside `root` */
export function join(list, root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), M = new T.Matrix4(), v = new T.Vector3(), out = [];
  for (const o of list) { const m = o.material, k = m.map ? m : m.transparent && m.opacity < .95 ? VT : VC; if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
  for (const [m, l] of by) {
    let nv = 0, ni = 0; for (const o of l) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = m.map ? null : new Float32Array(nv * 3), U = m.map ? new Float32Array(nv * 2) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0;
    for (const o of l) {
      M.multiplyMatrices(inv, o.matrixWorld); const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, flip = M.determinant() < 0, e = M.clone().invert().transpose().elements, c = o.material.color;
      for (let i = 0; i < p.count; i++) { const q = (a + i) * 3; v.fromBufferAttribute(p, i).applyMatrix4(M); P[q] = v.x; P[q + 1] = v.y; P[q + 2] = v.z; const x = n.getX(i), y = n.getY(i), z = n.getZ(i); v.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize(); N[q] = v.x; N[q + 1] = v.y; N[q + 2] = v.z; if (C) { C[q] = c.r; C[q + 1] = c.g; C[q + 2] = c.b; } else if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); } }
      const n2 = g.index ? g.index.count : p.count; for (let i = 0; i < n2; i += 3) for (let k = 0; k < 3; k++) { const q = i + (flip ? 2 - k : k); I[b++] = a + (g.index ? g.index.getX(q) : q); } a += p.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); if (C) g.setAttribute("color", new T.BufferAttribute(C, 3)); else g.setAttribute("uv", new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(I, 1)); const o = new T.Mesh(g, m); root.add(o); out.push(o);
  }
  for (const o of list) { o.removeFromParent(); o.geometry.dispose(); } return out;
}
/* a moving person with far fewer pieces to draw: every still part of an arm, a leg or the body becomes one */
export function lean(f) {
  const joints = new Set(Object.values(f.J));
  for (const [k, j] of Object.entries(f.J)) { if (k === "head") continue; const l = [], gone = []; const walk = (o) => { for (const c of o.children) { if (joints.has(c) || c.userData.live) continue; if (c.isInstancedMesh) continue; if (c.isMesh) (shown(c, j) ? l : gone).push(c); walk(c); } }; walk(j); for (const o of gone) { o.removeFromParent(); o.geometry.dispose(); } if (l.length > 1) join(l, j); }
  return f;
}
/* somebody in the background: posed once, then joined into two or three shapes */
export function still(spec, act = "idle", {calm = true, mood = "", turn = 0, extra} = {}) {
  const f = makePerson(spec, {calm, shadow: false}); f.act(act); for (let i = 0; i < 40; i++) f.update(.05); if (mood) f.face.setMood(mood); if (turn) f.J.head.rotation.y += turn; if (extra) extra(f); const g = new T.Group(), l = [], ins = []; f.group.updateMatrixWorld(true); f.group.traverse((o) => { if (o.isInstancedMesh) ins.push(o); else if (o.isMesh && shown(o, f.group)) l.push(o); });
  g.add(f.group); join(l, g); for (const o of ins) if (shown(o, f.group)) g.attach(o); f.group.removeFromParent(); f.group.traverse((o) => o.geometry && o.geometry.dispose()); g.userData = {name: spec.name, H: f.height, hips: f.d.L, still: 1}; return g;
}
let shadowMat = null; const shadowGeo = () => new T.CircleGeometry(.36, 20);
export const blob = (s = 1) => { shadowMat = shadowMat || new T.MeshBasicMaterial({color: "#2b2340", transparent: true, opacity: .2, depthWrite: false}); const o = new T.Mesh(shadowGeo(), shadowMat); o.rotation.x = -PI / 2; o.position.y = .015; o.scale.set(s, s * .72, 1); o.renderOrder = 1; return o; };

/* a traveller who can walk about, sit down, and hold or wear things */
export class Walker {
  constructor(a, o, x = 0, z = 0) { this.a = a; this.o = o; this.name = o.name; this.id = o.id; this.spec = a.dressed ? a.dressed(o) : bodyOf(o); this.f = lean(makePerson(this.spec, {calm: a.calm, shadow: false})); this.g = new T.Group(); this.g.add(this.f.group); this.sh = blob(.62 + this.f.height * .2); this.g.add(this.sh); this.g.position.set(x, 0, z); this.speed = 2.6; this.f.face.blinkAt = .6 + Math.random() * 3; this.path = []; this.face = 0; this.chew = 0; this.g.userData.walker = this; this.H = this.f.height; }
  /* go to a spot, then do something. No long waits: the further it is, the faster they run. */
  go(x, z, then, y = 0) { const p = this.g.position, d = Math.hypot(x - p.x, z - p.z); this.path = [[x, z]]; this.then = then; this.speed = clamp(d / 1.7, 2.4, 9); this.f.act(this.speed > 4 ? "run" : "walk"); this.f.pace = clamp(this.speed / (this.speed > 4 ? 5 : 2.4), .8, 1.7); if (this.a.calm || d < .05) { p.set(x, y, z); this.stop(); } }
  stop() { this.path = []; this.f.act("idle"); this.face = 0; const t = this.then; this.then = null; if (t) t(); }
  halt() { this.path = []; this.then = null; this.f.act("idle"); }
  step(dt) {
    const p = this.g.position; if (this.path.length) { const [x, z] = this.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), s = this.speed * dt; if (d <= s) { p.x = x; p.z = z; this.path.shift(); if (!this.path.length) this.stop(); } else { p.x += dx / d * s; p.z += dz / d * s; this.face = Math.atan2(dx, dz); } }
    if (!this.seated) { let r = this.face - this.f.group.rotation.y; while (r > PI) r -= PI * 2; while (r < -PI) r += PI * 2; this.f.group.rotation.y += r * Math.min(1, dt * 10); }
    if (this.chew > 0) { this.chew -= dt; this.f.face.setMood(Math.sin(this.f.t * 24) > 0 ? "oh" : "smile", .15); if (this.chew <= 0) this.f.face.happy(1.2); }
    this.f.update(dt);
  }
  /* sit in something that moves, and get off again */
  sit(parent, x, y, z, turn = 0, act = "sit") { this.path = []; this.then = null; this.seated = true; parent.add(this.g); this.g.position.set(x, y, z); this.g.rotation.y = turn; this.f.group.rotation.y = 0; this.sh.visible = false; this.f.act(act); return this; }
  stand(scene, x, z) { this.seated = false; scene.add(this.g); this.g.position.set(x, 0, z); this.g.rotation.set(0, 0, 0); this.sh.visible = true; this.f.act("idle"); this.face = 0; }
  /* only the head shows: for looking out of a small window */
  headOnly(on) { const keep = this.f.J.head; this.f.group.traverse((o) => { if (!o.isMesh) return; let h = false; for (let p = o; p; p = p.parent) if (p === keep) { h = true; break; } if (!h) { if (on) { o.userData.was = o.visible; o.visible = false; } else if (o.userData.was !== undefined) o.visible = o.userData.was; } }); }
  /* how high the head is, before any scaling */
  get headY() { return this.f.J.hips.position.y + this.f.J.head.position.y; }
  hold(o) { this.drop(); this.held = o; this.f.J.handR.add(o); }
  /* put on clothes from the suitcase: a new body in the same place */
  change(spec) { const old = this.f, r = old.group.rotation.y; this.drop(); this.spec = spec; this.f = lean(makePerson(spec, {calm: this.a.calm, shadow: false})); this.f.group.rotation.y = r; this.g.add(this.f.group); old.group.removeFromParent(); try { old.dispose(); } catch (e) {} this.H = this.f.height; if (this.seated) this.f.act("sit"); this.f.update(.03); }
  drop() { if (this.held) { this.held.removeFromParent(); this.held = null; } }
  head(v = new T.Vector3()) { return this.f.J.head.getWorldPosition(v); }
  end() { try { this.f.dispose(); } catch (e) {} }
}

/* puffy clouds: one shape drawn many times */
export class Clouds {
  constructor(scene, n, put, c = "#ffffff") { const f = new Pen(); for (const [x, y, z, r] of [[0, 0, 0, 1], [1, -.18, .1, .75], [-1.05, -.2, 0, .8], [.45, .45, -.1, .7], [-.5, .35, .15, .72], [1.75, -.35, 0, .48], [-1.8, -.38, 0, .5]]) f.ball(r, c, x, y * .8, z, [1, .74, .8], 12); pack(f.g); this.geo = f.g.children[0].geometry; this.m = new T.InstancedMesh(this.geo, new T.MeshStandardMaterial({color: c, roughness: 1, emissive: c, emissiveIntensity: .22, fog: false}), n); this.m.frustumCulled = false; this.o = new T.Object3D(); this.l = Array.from({length: n}, (_, i) => put(i)); scene.add(this.m); this.set(); }
  set() { this.l.forEach((c, i) => { this.o.position.set(c.x, c.y, c.z); this.o.scale.setScalar(c.s); this.o.rotation.y = c.r || 0; this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
  drift(vx, lo, hi, vz = 0) { for (const c of this.l) { c.x += vx * (c.k || 1); c.z += vz; if (c.x < lo) c.x += hi - lo; if (c.x > hi) c.x -= hi - lo; } this.set(); }
}
/* small flags, drawn simply and in the right colours. w by h pixels. */
const FL = {
  in: (x, w, h) => { bars(x, w, h, ["#ff9933", "#ffffff", "#138808"]); x.strokeStyle = "#000080"; x.lineWidth = h * .02; x.beginPath(); x.arc(w / 2, h / 2, h * .13, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(w / 2 - Math.cos(i * PI / 12) * h * .13, h / 2 - Math.sin(i * PI / 12) * h * .13); x.lineTo(w / 2 + Math.cos(i * PI / 12) * h * .13, h / 2 + Math.sin(i * PI / 12) * h * .13); x.lineWidth = h * .008; x.stroke(); } },
  fr: (x, w, h) => cols(x, w, h, ["#0055a4", "#ffffff", "#ef4135"]), it: (x, w, h) => cols(x, w, h, ["#009246", "#ffffff", "#ce2b37"]),
  jp: (x, w, h) => { fill(x, w, h, "#ffffff"); dot(x, w / 2, h / 2, h * .3, "#bc002d"); },
  eg: (x, w, h) => { bars(x, w, h, ["#ce1126", "#ffffff", "#000000"]); x.fillStyle = "#c09300"; x.beginPath(); x.moveTo(w * .5, h * .36); x.lineTo(w * .56, h * .44); x.lineTo(w * .54, h * .62); x.lineTo(w * .46, h * .62); x.lineTo(w * .44, h * .44); x.fill(); },
  au: (x, w, h) => { fill(x, w, h, "#012169"); jack(x, w / 2, h / 2); star(x, w * .25, h * .76, h * .14, 7); for (const [a, b, r] of [[.75, .18, .07], [.64, .44, .07], [.87, .38, .07], [.75, .82, .07]]) star(x, w * a, h * b, h * r, 7); star(x, w * .81, h * .54, h * .035, 5); },
  nz: (x, w, h) => { fill(x, w, h, "#012169"); jack(x, w / 2, h / 2); for (const [a, b, r] of [[.75, .2, .075], [.65, .43, .075], [.85, .4, .07], [.75, .78, .085]]) { star(x, w * a, h * b, h * r, 5); star(x, w * a, h * b, h * r * .68, 5, "#c8102e"); } },
  gb: (x, w, h) => { fill(x, w, h, "#012169"); jack(x, w, h); },
  us: (x, w, h) => { bars(x, w, h, Array.from({length: 13}, (_, i) => i % 2 ? "#ffffff" : "#b22234")); x.fillStyle = "#3c3b6e"; x.fillRect(0, 0, w * .4, h * 7 / 13); for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) dot(x, w * .4 * ((c * 2 + 1 + (r % 2)) / 12), h * 7 / 13 * ((r + 1) / 10), h * .014, "#ffffff"); },
  cn: (x, w, h) => { fill(x, w, h, "#ee1c25"); star(x, w * .167, h * .25, h * .15, 5, "#ffff00"); for (const [a, b] of [[10, 2], [12, 4], [12, 7], [10, 9]]) star(x, w * a / 30, h * b / 20, h * .05, 5, "#ffff00", Math.atan2(h * (b / 20 - .25), w * (a / 30 - .167)) + PI / 2); },
  br: (x, w, h) => { fill(x, w, h, "#009c3b"); x.fillStyle = "#ffdf00"; x.beginPath(); x.moveTo(w / 2, h * .09); x.lineTo(w * .92, h / 2); x.lineTo(w / 2, h * .91); x.lineTo(w * .08, h / 2); x.fill(); dot(x, w / 2, h / 2, h * .25, "#002776"); x.strokeStyle = "#ffffff"; x.lineWidth = h * .035; x.save(); x.beginPath(); x.arc(w / 2, h / 2, h * .25, 0, 7); x.clip(); x.beginPath(); x.arc(w * .43, h * .98, h * .53, 0, 7); x.stroke(); x.restore(); },
  ke: (x, w, h) => { fill(x, w, h, "#ffffff"); x.fillStyle = "#000000"; x.fillRect(0, 0, w, h * .3); x.fillStyle = "#bb0000"; x.fillRect(0, h * .35, w, h * .3); x.fillStyle = "#006600"; x.fillRect(0, h * .7, w, h * .3); x.strokeStyle = "#ffffff"; x.lineWidth = h * .025; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 - s * h * .2, h * .16); x.lineTo(w / 2 + s * h * .2, h * .84); x.stroke(); } x.fillStyle = "#bb0000"; x.beginPath(); x.ellipse(w / 2, h / 2, h * .13, h * .3, 0, 0, 7); x.fill(); x.fillStyle = "#000000"; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * h * .13, h / 2, h * .06, h * .2, 0, 0, 7); x.fill(); } x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(w / 2, h / 2, h * .025, h * .16, 0, 0, 7); x.fill(); },
};
const fill = (x, w, h, c) => { x.fillStyle = c; x.fillRect(0, 0, w, h); }, bars = (x, w, h, l) => l.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, h * i / l.length, w, h / l.length + 1); }), cols = (x, w, h, l) => l.forEach((c, i) => { x.fillStyle = c; x.fillRect(w * i / l.length, 0, w / l.length + 1, h); }), dot = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const star = (x, a, b, r, n, c = "#ffffff", turn = 0) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const q = turn - PI / 2 + i * PI / n, k = i % 2 ? r * (n === 5 ? .39 : .5) : r; x.lineTo(a + Math.cos(q) * k, b + Math.sin(q) * k); } x.fill(); };
/* the union flag, w by h from the top left corner */
const jack = (x, w, h) => { x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); const X = (c, k) => { x.strokeStyle = c; x.lineWidth = h * k; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); }; X("#ffffff", .2); x.strokeStyle = "#c8102e"; x.lineWidth = h * .067; const L = Math.hypot(w, h); for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { const ux = a * w / L, uy = b * h / L, ox = uy * h * .034, oy = -ux * h * .034; x.beginPath(); x.moveTo(w / 2 + ox, h / 2 + oy); x.lineTo(w / 2 + ux * L / 2 + ox, h / 2 + uy * L / 2 + oy); x.stroke(); } x.fillStyle = "#ffffff"; x.fillRect(w / 2 - h * .167, 0, h * .333, h); x.fillRect(0, h * .333, w, h * .333); x.fillStyle = "#c8102e"; x.fillRect(w / 2 - h * .1, 0, h * .2, h); x.fillRect(0, h * .4, w, h * .2); x.restore(); };
export const flagOn = (x, id, w, h) => { x.save(); (FL[id] || ((q) => fill(q, w, h, "#fff")))(x, w, h); x.restore(); };
const flagUrls = {};
export const flagUrl = (id) => { if (flagUrls[id]) return flagUrls[id]; const c = document.createElement("canvas"); c.width = 96; c.height = 64; flagOn(c.getContext("2d"), id, 96, 64); return flagUrls[id] = c.toDataURL("image/png"); };
export const flagMap = (id) => picture(192, 128, (x, w, h) => flagOn(x, id, w, h));
/* a flag on a pole, waving */
export function flagPole(id, h = 3.4) { const g = new T.Group(), p = new Pen(g); p.rod(.035, .05, h, "$#dfe6f3", 0, h / 2, 0); p.ball(.08, "$#ffc531", 0, h + .04, 0); pack(g); const geo = new T.PlaneGeometry(1.35, .9, 14, 1); geo.translate(.7, 0, 0); const o = new T.Mesh(geo, new T.MeshStandardMaterial({map: flagMap(id), side: T.DoubleSide, roughness: .8})); o.position.set(.03, h - .5, 0); g.add(o); const P = geo.attributes.position, x0 = Float32Array.from(P.array); g.step = (t) => { for (let i = 0; i < P.count; i++) { const x = x0[i * 3]; P.setZ(i, Math.sin(x * 4 - t * 4) * .09 * x); } P.needsUpdate = true; }; g.step(0); return g; }
/* words on a sign */
export function sign(text, w, h, bg = "#2f49c8", fg = "#ffffff", extra) { const W = 512, H = Math.round(W * h / w); const m = new T.MeshStandardMaterial({roughness: .6, map: picture(W, H, (x) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); if (extra) extra(x, W, H); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; let s = H * .62; x.font = `600 ${s}px Fredoka, sans-serif`; const k = x.measureText(text).width; if (k > W * .88) { s *= W * .88 / k; x.font = `600 ${s}px Fredoka, sans-serif`; } x.fillText(text, W / 2, H * .53); })}); const o = new T.Mesh(new T.PlaneGeometry(w, h), m); return o; }

/* a colour in words, so nobody has to tell them apart by eye */
export function colourName(c) { const m = /^#(..)(..)(..)$/.exec(c || ""); if (!m) return "Rainbow"; const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo; if (d < .09) return l > .85 ? "White" : l < .25 ? "Black" : "Grey"; let h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (l < .3 && h < 45) return "Brown"; const n = h < 12 || h >= 346 ? (l > .72 ? "Pink" : "Red") : h < 42 ? "Orange" : h < 66 ? "Yellow" : h < 160 ? "Green" : h < 188 ? "Sea green" : h < 250 ? "Blue" : h < 290 ? "Purple" : "Pink"; return (l > .8 && n !== "Pink" ? "Light " + n.toLowerCase() : l < .36 ? "Dark " + n.toLowerCase() : n); }
