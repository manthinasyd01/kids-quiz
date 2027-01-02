/* Kids Quiz House celebrations: how things are made.
   A thing is drawn once with short helpers, then packed into a few meshes, so a garden full of decorations stays quick on an iPad.
   Colours take a finish in front: "*" glows, "~" shiny, "$" metal, "%" see-through, "-" chalky, "=" thin cloth (both sides). */
import {T, SHAPES, Bits, release} from "../3d/kit.js";
export {T, SHAPES, Bits, release};

const FINISH = {
  "": new T.MeshStandardMaterial({vertexColors: true, roughness: .55}), "-": new T.MeshStandardMaterial({vertexColors: true, roughness: .92}),
  "~": new T.MeshStandardMaterial({vertexColors: true, roughness: .2}), "$": new T.MeshStandardMaterial({vertexColors: true, roughness: .3, metalness: .6}),
  "%": new T.MeshStandardMaterial({vertexColors: true, roughness: .08, transparent: true, opacity: .42, depthWrite: false}),
  "=": new T.MeshStandardMaterial({vertexColors: true, roughness: .8, side: T.DoubleSide}), "*": new T.MeshBasicMaterial({vertexColors: true}),
};
for (const f in FINISH) FINISH[f].userData = {f};
const col = new T.Color(), M4 = new T.Matrix4(), V = new T.Vector3();
export const shade = (c, k) => "#" + new T.Color(c).multiplyScalar(k).getHexString();
export const mix = (a, b, k = .5) => "#" + new T.Color(a).lerp(new T.Color(b), k).getHexString();
export const dice = (n) => () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; };

/* joins every mesh in a group that has the same finish into one. Groups marked live keep moving on their own. */
export function pack(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), lives = [];
  const walk = (o) => { for (const c of [...o.children]) { if (c.userData.live) { lives.push(c); continue; } if (c.isMesh && c.userData.c) { const f = c.userData.f; if (!by.has(f)) by.set(f, []); by.get(f).push(c); } walk(c); } }; walk(root);
  const made = [];
  for (const [f, list] of by) {
    let nv = 0, ni = 0; for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0; const parts = list.map((o) => { const n = o.geometry.attributes.position.count; a += n; return [a - n, n, o.userData.dish ? 1 : 0, 0]; }); a = 0; // which points belong to which part, and is it a plate (for eat/food3.js)
    for (const o of list) {
      M4.multiplyMatrices(inv, o.matrixWorld); const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, flip = M4.determinant() < 0, e = M4.clone().invert().transpose().elements; col.set(o.userData.c);
      for (let i = 0; i < p.count; i++) { const q = (a + i) * 3; V.fromBufferAttribute(p, i).applyMatrix4(M4); P[q] = V.x; P[q + 1] = V.y; P[q + 2] = V.z; const x = n.getX(i), y = n.getY(i), z = n.getZ(i);
        V.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize(); N[q] = V.x; N[q + 1] = V.y; N[q + 2] = V.z; C[q] = col.r; C[q + 1] = col.g; C[q + 2] = col.b; }
      const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i += 3) for (let k = 0; k < 3; k++) { const q = i + (flip ? 2 - k : k); I[b++] = a + (g.index ? g.index.getX(q) : q); }
      a += p.count;
    }
    const g = new T.BufferGeometry(); g.userData.parts = parts; g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
    const o = new T.Mesh(g, FINISH[f]); o.castShadow = f !== "*" && f !== "%"; o.receiveShadow = f !== "*"; o.userData.packed = 1; made.push(o);
  }
  for (const [, list] of by) for (const o of list) { o.parent.remove(o); o.geometry.dispose(); }
  const empty = (o) => { for (const c of [...o.children]) if (c.isGroup && !c.userData.live) { empty(c); if (!c.children.length) o.remove(c); } }; empty(root);
  if (made.length) root.add(...made); lives.forEach(pack); return root;
}

/* the drawing helpers. Every one gives back the mesh, so it can be turned. */
const TAU = Math.PI * 2;
export class Pen {
  constructor(g = new T.Group(), c = "#ff7ab8", v = 0) { this.g = g; this.c = c; this.v = v; if (!g.userData.halos) g.userData.halos = []; this.root = g; }
  add(geo, c, x = 0, y = 0, z = 0, s = 1) { const f = FINISH[c[0]] ? c[0] : "", o = new T.Mesh(geo, FINISH[f]); o.userData = {c: f ? c.slice(1) : c, f}; o.position.set(x, y, z); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); this.g.add(o); return o; }
  ball(r, c, x, y, z, s, n = 14) { return this.add(new T.SphereGeometry(r, n, Math.max(6, Math.round(n * .7))), c, x, y, z, s); }
  rod(a, b, h, c, x, y, z, s, n = 14) { return this.add(new T.CylinderGeometry(a, b, h, n), c, x, y, z, s); }
  pill(r, h, c, x, y, z, s, n = 10) { return this.add(new T.CapsuleGeometry(r, h, 4, n), c, x, y, z, s); }
  cone(r, h, c, x, y, z, s, n = 14) { return this.add(new T.ConeGeometry(r, h, n), c, x, y, z, s); }
  ring(r, t, c, x, y, z, s, n = 24, arc = TAU) { return this.add(new T.TorusGeometry(r, t, 7, n, arc), c, x, y, z, s); }
  turn(pts, c, x, y, z, s, n = 20) { return this.add(new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n), c, x, y, z, s); }
  flat(shape, d, c, x, y, z, s, bevel = .04) { const g = new T.ExtrudeGeometry(typeof shape === "string" ? SHAPES[shape]() : shape, {depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8}); g.translate(0, 0, -d / 2); return this.add(g, c, x, y, z, s); }
  poly(pts, d, c, x, y, z, s, bevel = .03) { const q = new T.Shape(); pts.forEach(([a, b], i) => q[i ? "lineTo" : "moveTo"](a, b)); return this.flat(q, d, c, x, y, z, s, bevel); }
  box(w, h, d, c, x, y, z, r = .06) { r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const q = new T.Shape(), X = w / 2 - r, Y = h / 2 - r; q.moveTo(-X, -Y); q.lineTo(X, -Y); q.lineTo(X, Y); q.lineTo(-X, Y); const g = new T.ExtrudeGeometry(q, {depth: Math.max(.002, d - r * 2), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2}); g.translate(0, 0, -(d - r * 2) / 2); return this.add(g, c, x, y, z); }
  tube(pts, r, c, x, y, z, n = 20) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => p.isVector3 ? p : new T.Vector3(...p))), n, r, 6), c, x, y, z); }
  gem(r, c, x, y, z, s) { return this.add(new T.OctahedronGeometry(r), c, x, y, z, s); }
  star(r, c, x, y, z, n = 5) { return this.flat(SHAPES.star(n), .16, c, x, y, z, r, .08); }
  /* a part that moves by itself */
  part(name, x = 0, y = 0, z = 0) { const g = new T.Group(); g.name = name; g.userData = {live: 1}; g.position.set(x, y, z); this.g.add(g); return this.on(g); }
  sub(x = 0, y = 0, z = 0, s = 1, ry = 0) { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; this.g.add(g); return this.on(g); }
  on(g) { const p = Object.create(this); p.g = g; return p; }
  /* a soft glow in the air round a light */
  halo(x, y, z, c = "#ffcf70", s = .6) { const p = new T.Vector3(x, y, z); for (let o = this.g; o && o !== this.root; o = o.parent) { o.updateMatrix(); p.applyMatrix4(o.matrix); } this.root.userData.halos.push([p.x, p.y, p.z, c, s]); }
  flame(x, y, z, s = 1) { this.ball(1, "*#ffb52e", x, y + .07 * s, z, [.038 * s, .075 * s, .038 * s], 8); this.ball(1, "*#fff3c4", x, y + .05 * s, z + .012 * s, [.022 * s, .04 * s, .03 * s], 6); this.halo(x, y + .08 * s, z, "#ffb347", .62 * s); }
  /* the same big dark shiny eyes as everyone else in the game */
  eyes(dx, y, z, s = 1, turn = .25) { for (const k of [-1, 1]) { const e = this.sub(k * dx, y, z, s, k * turn); e.ball(1, "~#2b2340", 0, 0, 0, [.1, .13, .05], 12); e.ball(1, "*#ffffff", .032, .05, .043, [.035, .04, .012], 8); e.ball(1, "*#ffffff", -.032, -.045, .042, [.016, .018, .01], 6); } }
  smile(y, z, w = .1, s = .016, c = "#2b2340") { return this.tube([[-w, y + w * .45, z - w * .15], [0, y - w * .1, z], [w, y + w * .45, z - w * .15]], s, c, 0, 0, 0, 10); }
  /* round leaves on a stick, for trees and bushes */
  fluff(list, c) { for (const [x, y, z, r] of list) this.ball(r, c, x, y, z, 1, 12); }
}

/* all the glows in the air are one mesh that always faces the child */
let dot = null;
function glowDot() { if (dot) return dot; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.22, "rgba(255,255,255,.42)"); g.addColorStop(.55, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dot = new T.CanvasTexture(c); return dot; }
export class Halos {
  constructor(scene, max = 700) { this.max = max; this.list = []; this.k = 1; this.m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: glowDot(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false}), max); this.m.frustumCulled = false; this.m.count = 0; this.m.renderOrder = 5; this.m.raycast = () => {}; this.o = new T.Object3D(); this.c = new T.Color(); this.p = new T.Vector3(); this.m.setColorAt(0, this.c); scene.add(this.m); }
  /* groups: everything on show that has lights in it */
  collect(groups) { this.list.length = 0; for (const g of groups) { const H = g.userData.halos; if (!H || !H.length || !g.visible) continue; g.updateWorldMatrix(true, false); const s = g.scale.x; H.forEach(([x, y, z, c, r], i) => { if (this.list.length < this.max) this.list.push({p: new T.Vector3(x, y, z).applyMatrix4(g.matrixWorld), c, r: r * s, i: this.list.length * 1.7 + i}); }); } this.dirty = true; }
  step(t, cam, calm) {
    const n = this.list.length, o = this.o; this.m.count = n; if (!n) return; o.quaternion.copy(cam.quaternion);
    for (let i = 0; i < n; i++) { const h = this.list[i], b = calm ? 1 : 1 + .09 * Math.sin(t * 1.3 + h.i) + .04 * Math.sin(t * 2.7 + h.i * 2.1); this.p.copy(cam.position).sub(h.p).normalize().multiplyScalar(.09); o.position.copy(h.p).add(this.p); o.scale.setScalar(h.r * b * (.55 + .45 * this.k)); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); if (this.dirty) this.m.setColorAt(i, this.c.set(h.c).multiplyScalar(this.k)); }
    this.m.instanceMatrix.needsUpdate = true; if (this.dirty) this.m.instanceColor.needsUpdate = true; this.dirty = false;
  }
  bright(k) { if (k !== this.k) { this.k = k; this.dirty = true; } }
}
export const picture = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
/* points along a droopy string */
export function droop(a, b, dip, n) { const l = []; for (let i = 0; i <= n; i++) { const q = i / n; l.push(new T.Vector3(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - dip * 4 * q * (1 - q), a[2] + (b[2] - a[2]) * q)); } return l; }
