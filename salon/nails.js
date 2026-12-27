/* The nail side of the salon: one big soft hand on a cushion. Nails are painted by touch, straight onto each nail. */
import {handOf} from "../3d/person.js";
import {isHuman, SKINS} from "./human.js";
import {personIcon, personTool} from "./people.js";
import {T, tool, Bits, mat, put, ball, rod, pill, ring, soft, turned, flat, SHAPES, RAINBOW, rainbowAt, release} from "../3d/kit.js";
const pickOne = (a) => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const seeded = (s) => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
export const NAIL_TOOLS = [["polish", "Polish"], ["shape", "Length"], ["pattern", "Patterns"], ["sticker", "Gems"], ["henna", "Henna"], ["jewel", "Rings"], ["bubble", "Bubbles"], ["wipe", "Remover"]];
const FINISH = [["shine", "Shiny"], ["glitter", "Glitter"], ["metal", "Metallic"], ["glow", "Pearly"]];
const LENGTHS = [["s", "Short"], ["m", "Medium"], ["l", "Long"], ["x", "Extra long"], ["round", "Round"], ["square", "Square"], ["point", "Pointy"]], EXTRA = {s: .02, m: .2, l: .42, x: .72};
const WIDE = {thin: .68, mid: 1, thick: 1.15}, LINE = {thin: .58, mid: 1, thick: 1.75};
const PATTERNS = [["stripes", "Stripes"], ["dots", "Dots"], ["french", "Tips"], ["zigzag", "Zigzag"], ["hearts", "Hearts"], ["checks", "Checks"], ["fade", "Fade"], ["swirl", "Swirl"]];
const GEMS = [["gem", "Gem"], ["heart", "Heart"], ["star", "Star"], ["flower", "Flower"], ["pearl", "Pearl"], ["butterfly", "Butterfly"], ["moon", "Moon"]];
const HENNA = [["draw", "Draw"], ["petal", "Flower"], ["sun", "Sun"], ["leaf", "Leaf"], ["swirls", "Swirl"], ["dotty", "Dots"]], JEWELS = [["gemring", "Gem ring"], ["heartring", "Heart ring"], ["flowerring", "Flower ring"], ["gold", "Gold ring"], ["beads", "Bead bracelet"], ["bangle", "Bangle"]];

/* fingers of a left hand seen from above: x across, z towards the wrist, y up. base, direction (degrees from straight ahead), length, thickness */
const F = [{b: [.84, -.02, .42], a: 50, n: 1.22, r0: .36, r1: .335}, {b: [.62, .02, -.52], a: 9, n: 1.5, r0: .325, r1: .3}, {b: [.2, .04, -.62], a: 2, n: 1.72, r0: .33, r1: .305}, {b: [-.23, .03, -.57], a: -6, n: 1.55, r0: .32, r1: .295}, {b: [-.64, -.01, -.38], a: -16, n: 1.18, r0: .285, r1: .262}]
  .map((f) => { const a = f.a * Math.PI / 180, d = [Math.sin(a), 0, -Math.cos(a)], at = (s, y) => [f.b[0] + d[0] * f.n * s, f.b[1] + y, f.b[2] + d[2] * f.n * s]; return {...f, d, p: [at(0, 0), at(.5, .05), at(1, -.02)]}; });
const cone = (p, a, b, r0, r1) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = p[0] - a[0], v = p[1] - a[1], w = p[2] - a[2], t = clamp((u * x + v * y + w * z) / (x * x + y * y + z * z), 0, 1), i = u - x * t, j = v - y * t, k = w - z * t; return Math.sqrt(i * i + j * j + k * k) - (r0 + (r1 - r0) * t); };
const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function palm(p) { const x = Math.abs(p[0] - .02) - .56, y = Math.abs(p[1] + .02) - .1, z = Math.abs(p[2] - .3) - .62; const box = Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(0, Math.max(x, y, z)) - .3; return melt(box, (cone([p[0], p[1] * 1.22, p[2]], [0, -.05, 1.1], [0, -.08, 3.6], .55, .62)), .35); }
const finger = (p, f) => melt(cone(p, f.p[0], f.p[1], f.r0, (f.r0 + f.r1) / 2 * 1.015), cone(p, f.p[1], f.p[2], (f.r0 + f.r1) / 2 * 1.015, f.r1), .06);
function hand(p) { let m = 9; for (let i = 1; i < 5; i++) m = melt(m, finger(p, F[i]), .11); return melt(melt(palm(p), m, .26), finger(p, F[0]), .34); }

/* turn the soft shape into a mesh: one point per cell the surface passes through, then nudged exactly onto it */
function skinMesh() {
  const lo = [-1.75, -.72, -2.75], c = .053, n = [69, 27, 113], [nx, ny, nz] = n, V = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), at = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), p = [0, 0, 0];
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { p[0] = lo[0] + i * c; p[1] = lo[1] + j * c; p[2] = lo[2] + k * c; V[at(i, j, k)] = hand(p); }
  const id = new Int32Array(nx * ny * nz).fill(-1), cell = (i, j, k) => i + nx * (j + ny * k), pos = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const v = []; let neg = 0; for (let q = 0; q < 8; q++) { const d = V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(d); if (d < 0) neg++; } if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, m = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; m++; }
    id[cell(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / m) * c, lo[1] + (j + y / m) * c, lo[2] + (k + z / m) * c);
  }
  const quad = (a, b, d, e, flip) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (flip) idx.push(a, d, b, a, e, d); else idx.push(a, b, d, a, d, e); };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const s = V[at(i, j, k)] < 0;
    if (j && k && i < nx && s !== V[at(i + 1, j, k)] < 0) quad(id[cell(i, j - 1, k - 1)], id[cell(i, j, k - 1)], id[cell(i, j, k)], id[cell(i, j - 1, k)], !s);
    if (i && k && s !== V[at(i, j + 1, k)] < 0) quad(id[cell(i - 1, j, k - 1)], id[cell(i, j, k - 1)], id[cell(i, j, k)], id[cell(i - 1, j, k)], s);
    if (i && j && s !== V[at(i, j, k + 1)] < 0) quad(id[cell(i - 1, j - 1, k)], id[cell(i, j - 1, k)], id[cell(i, j, k)], id[cell(i - 1, j, k)], !s); }
  const N = pos.length / 3, nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  for (let v = 0; v < N; v++) {
    const q = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], g = [0, 0, 0]; for (let r = 0; r < 3; r++) { const d = hand(q); let l = 0; const e = r < 2 ? .004 : .03; for (let k = 0; k < 3; k++) { const a = [...q]; a[k] += e; const b = [...q]; b[k] -= e; g[k] = hand(a) - hand(b); l += g[k] * g[k]; } l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) { g[k] /= l; if (r < 2) q[k] -= g[k] * d; } }
    pos.splice(v * 3, 3, ...q); nor.set(g, v * 3); uv[v * 2] = (q[0] + 1.8) / 4; uv[v * 2 + 1] = 1 - (q[2] + 2.8) / 6;
    let best = -1, bd = .2; F.forEach((f, i) => { const d = finger(q, f); if (d < bd) { bd = d; best = i; } }); let w1 = 0, w2 = 0; if (best >= 0) { const f = F[best], s = ((q[0] - f.p[0][0]) * f.d[0] + (q[2] - f.p[0][2]) * f.d[2]) / f.n; w1 = smooth(best ? .0 : .05, best ? .3 : .4, s) * (1 - smooth(.06, .2, bd)); w2 = w1 * smooth(.4, .6, s); }
    si.set([0, best < 0 ? 0 : 1 + best * 2, best < 0 ? 0 : 2 + best * 2, 0], v * 4); sw.set([1 - w1, w1 - w2, w2, 0], v * 4);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4)); g.setIndex(idx); return g;
}

/* ---------- one nail: its shape, and the little canvas that gets painted */
const NW = 160, NH = 256;
class Nail {
  constructor(i) {
    this.i = i; this.f = F[i]; this.len = "m"; this.shape = "round"; this.ops = []; this.gems = []; this.now = EXTRA.m; this.sq = 0; this.pt = 0; this.wide = "mid"; this.wd = 1;
    const mk = () => { const c = document.createElement("canvas"); c.width = NW; c.height = NH; return c; }; this.c = mk(); this.x = this.c.getContext("2d"); this.m = mk(); this.y = this.m.getContext("2d");
    this.map = new T.CanvasTexture(this.c); this.map.colorSpace = T.SRGBColorSpace; this.rm = new T.CanvasTexture(this.m); this.map.anisotropy = 4;
    this.mat = new T.MeshPhysicalMaterial({map: this.map, roughnessMap: this.rm, metalnessMap: this.rm, roughness: 1, metalness: 1, clearcoat: .9, clearcoatRoughness: .12, side: T.DoubleSide}); this.mesh = new T.Mesh(new T.BufferGeometry(), this.mat); this.mesh.castShadow = true; this.mesh.nail = this; this.build(); this.redraw();
  }
  /* width along the nail: 0 at the cuticle, 1 at the tip */
  half(v, L) { const w = this.f.r1 * .8 * this.wd, base = Math.sqrt(1 - Math.pow(clamp(1 - v * L / .2, 0, 1), 2.4)); const e = (1 - v) * L, rd = Math.sqrt(1 - Math.pow(clamp(1 - e / (w * .95), 0, 1), 2)), sq = Math.pow(clamp(e / .07, 0, 1), .4) * (1 - .05 * v), pt = Math.pow(clamp(e / Math.min(L * .72, .62), 0, 1), .62) * 1.0; const tip = rd * (1 - this.sq) * (1 - this.pt) + sq * this.sq + Math.min(rd, pt) * this.pt; return w * base * tip * (.96 + .06 * v); }
  /* a point on the nail, in the finger's own space: x across, y up, z towards the tip */
  at(u, v) { const f = this.f, L = this.L = .5 + this.now, x = u * this.half(v, L), z = -.27 + v * L, R = f.r1 + .02, y = Math.sqrt(Math.max(.0004, R * R - x * x * .92)) - .05 * smooth(-.3, .5, z) + .045 * (1 - smooth(-.29, -.1, z)) - .09 * Math.max(0, z - .2) ** 2; return [x, y, z]; }
  build() {
    const A = 18, B = 26, pos = [], uv = [], idx = [], L = .5 + this.now, w = this.f.r1 * .8 * 1.02 * this.wd;
    for (const under of [0, 1]) for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const v = .0015 + .997 * (j / B < .15 ? (j / B) ** 1.5 / .15 ** .5 : j / B > .8 ? 1 - .2 * ((1 - j / B) / .2) ** 1.6 : j / B), q = this.at(i / A * 2 - 1, v); pos.push(q[0], q[1] - under * .035, q[2]); uv.push(q[0] / w * .5 + .5, v); }
    const n = (A + 1) * (B + 1), q = (a, b, c, d) => idx.push(a, b, c, b, d, c); for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; q(a, a + A + 1, a + 1, a + A + 2); q(a + n, a + 1 + n, a + A + 1 + n, a + A + 2 + n); }
    for (let j = 0; j < B; j++) { const a = j * (A + 1), b = a + A; q(a, a + n, a + A + 1, a + A + 1 + n); q(b, b + A + 1, b + n, b + A + 1 + n); } for (let i = 0; i < A; i++) { const a = B * (A + 1) + i; q(a, a + n, a + 1, a + 1 + n); } for (let a = 0; a < A; a++) q(a, a + 1, a + n, a + 1 + n);
    const g = this.mesh.geometry; g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); for (const k of this.gems) this.seat(k);
  }
  seat(k) { const v = k.v, q = this.at(clamp((k.u - .5) * 2 * this.f.r1 * .82 * this.wd / Math.max(.02, this.half(v, .5 + this.now)), -.8, .8), v), a = Math.atan2(q[0], this.f.r1), n = new T.Vector3(Math.sin(a), Math.cos(a), 0); k.g.position.set(q[0], q[1], q[2]).addScaledVector(n, .012); k.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-Math.cos(a), Math.sin(a), 0), new T.Vector3(0, 0, 1), n)); }
  step(dt) { const to = EXTRA[this.len], wt = WIDE[this.wide], s = this.shape === "square" ? 1 : 0, p = this.shape === "point" ? 1 : 0, d = Math.abs(to - this.now) + Math.abs(s - this.sq) + Math.abs(p - this.pt) + Math.abs(wt - this.wd); if (d < .002) { if (d) { this.now = to; this.wd = wt; this.sq = s; this.pt = p; this.build(); } return; } const k = 1 - Math.exp(-dt * 9); this.now += (to - this.now) * k; this.wd += (wt - this.wd) * k; this.sq += (s - this.sq) * k; this.pt += (p - this.pt) * k; this.build(); }
  /* ---------- painting */
  bare(x = this.x, y = this.y) { const g = x.createLinearGradient(0, NH, 0, 0); g.addColorStop(0, "#ffe9ea"); g.addColorStop(.16, "#ffc9cb"); g.addColorStop(.6, "#ffbfc3"); g.addColorStop(.8, "#ffd9d8"); g.addColorStop(1, "#fff6ee"); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.fillStyle = g; x.fillRect(0, 0, NW, NH); x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(NW / 2, NH + 6, NW * .3, 34, 0, 0, 7); x.fill(); y.globalAlpha = 1; y.fillStyle = "rgb(0,95,0)"; y.fillRect(0, 0, NW, NH); }
  fin(f) { return f === "metal" ? "rgb(0,72,150)" : f === "glitter" ? "rgb(0,105,60)" : f === "glow" ? "rgb(0,45,70)" : "rgb(0,40,0)"; }
  dab(op, a, b, n0) {   // one brush movement from a to b (0 to 1 across, 0 to 1 from cuticle to tip)
    const x = this.x, y = this.y, col = (k) => op.c === "rainbow" ? "#" + rainbowAt(k).getHexString() : op.c, X = (p) => p[0] * NW, Y = (p) => (1 - p[1]) * NH, r = NW * .2; let c = col((a[1] + b[1]) * .5 + a[0] * .15); if (op.f === "metal") c = "#" + new T.Color(c).lerp(new T.Color("#ffffff"), .28).getHexString();
    for (const [k, s] of [[x, c], [y, this.fin(op.f)]]) { k.globalAlpha = 1; k.strokeStyle = k.fillStyle = s; k.lineCap = "round"; k.lineWidth = r * 2; k.beginPath(); k.moveTo(X(a), Y(a)); k.lineTo(X(b) + .01, Y(b)); k.stroke(); }
    if (op.f === "glitter" || op.f === "glow") { const rand = seeded(1 + Math.floor((a[0] * 7919 + a[1] * 104729 + n0 * 31) * 97) % 2147480000), n = op.f === "glow" ? 5 : 26; for (let i = 0; i < n; i++) { const t = rand(), an = rand() * 6.28, q = Math.sqrt(rand()) * r, px = X(a) + (X(b) - X(a)) * t + Math.cos(an) * q, py = Y(a) + (Y(b) - Y(a)) * t + Math.sin(an) * q, s = op.f === "glow" ? 7 + rand() * 9 : 1.6 + rand() * 3.4; x.fillStyle = op.f === "glow" ? "rgba(255,255,255,.16)" : ["#ffffff", "#ffe9a0", "#ffffff", "#ffd0ea", "#c9ecff"][Math.floor(rand() * 5)]; x.beginPath(); if (op.f === "glow") x.arc(px, py, s, 0, 7); else x.rect(px - s / 2, py - s / 2, s, s); x.fill(); if (op.f === "glitter") { y.fillStyle = "rgb(0,38,235)"; y.fillRect(px - s / 2, py - s / 2, s, s); } } }
  }
  pattern(op) {
    const x = this.x, y = this.y, W = NW, H = NH, rb = op.c === "rainbow", col = (i) => rb ? RAINBOW[((i % 7) + 7) % 7] : op.c; x.globalAlpha = 1; const both = (i, draw) => { x.fillStyle = x.strokeStyle = col(i); draw(x); y.fillStyle = y.strokeStyle = this.fin("shine"); draw(y); };
    const P = (d) => { const L = .5 + EXTRA[this.len], sy = H / L, sx = W / (this.f.r1 * 1.63 * WIDE[this.wide]); return [sx * d, sy * d]; }, [ax, ay] = P(.06 * (LINE[op.z] || 1));
    if (op.id === "stripes") for (let i = 0; i * ay * 2.4 < H + ay; i++) both(i, (k) => { k.fillRect(0, i * ay * 2.4, W, ay * 1.15); });
    if (op.id === "dots") for (let j = 0; j * ay * 2.1 < H + ay; j++) for (let i = -1; i < 5; i++) both(i + j, (k) => { k.beginPath(); k.ellipse((i + (j % 2) * .5 + .25) * ax * 2.4, j * ay * 2.1 + ay * .7, ax * .62, ay * .62, 0, 0, 7); k.fill(); });
    if (op.id === "french") both(0, (k) => { k.beginPath(); k.moveTo(0, 0); k.lineTo(W, 0); k.lineTo(W, ay * 3.2); k.quadraticCurveTo(W / 2, ay * 5, 0, ay * 3.2); k.fill(); });
    if (op.id === "zigzag") for (let j = 0; j * ay * 3 < H + ay * 3; j++) both(j, (k) => { k.lineJoin = "miter"; k.lineWidth = ay * .85; k.beginPath(); for (let i = -1; i < 9; i++) k[i < 0 ? "moveTo" : "lineTo"](i * ax * .95, j * ay * 3 + (i & 1 ? ay * .7 : -ay * .7)); k.stroke(); });
    if (op.id === "checks") for (let j = 0; j * ay * 1.6 < H; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2) both(i + j, (k) => k.fillRect(i * ax * 1.6, j * ay * 1.6, ax * 1.62, ay * 1.62));
    if (op.id === "hearts") for (let j = 0; j * ay * 2.9 < H + ay; j++) for (let i = -1; i < 4; i++) both(i + j, (k) => { k.save(); k.translate((i + (j % 2) * .5 + .3) * ax * 3, j * ay * 2.9 + ay * 1.1); k.scale(ax * 1.05, ay * 1.05); k.beginPath(); k.moveTo(0, .9); k.bezierCurveTo(-1.3, 0, -.9, -1.1, 0, -.35); k.bezierCurveTo(.9, -1.1, 1.3, 0, 0, .9); k.fill(); k.restore(); });
    if (op.id === "fade") { const g = x.createLinearGradient(0, 0, 0, H * .85), q = new T.Color(rb ? "#ff5cab" : op.c).getHexString(), c = "#" + q; if (rb) RAINBOW.forEach((r, i) => g.addColorStop(i / 7, r)); else g.addColorStop(0, c); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(0, 0, W, H); y.fillStyle = this.fin("shine"); y.globalAlpha = .7; y.fillRect(0, 0, W, H); y.globalAlpha = 1; }
    if (op.id === "swirl") both(0, (k) => { k.lineCap = "round"; k.lineWidth = ay * .62; for (const [cx, cy, s] of [[.36, .3, 1], [.66, .68, -1]]) { k.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * 13 * s, r = i / 44 * 2.4; k[i ? "lineTo" : "moveTo"](W * cx + Math.cos(a) * r * ax, H * cy + Math.sin(a) * r * ay); } k.stroke(); } });
  }
  run(op) { if (op.k === "s") { const p = op.p; if (p.length === 1) this.dab(op, p[0], p[0], 0); for (let i = 1; i < p.length; i++) this.dab(op, p[i - 1], p[i], i); } else if (op.k === "p") this.pattern(op); else if (op.k === "w") for (let i = 0; i < op.p.length; i++) this.rub(op.p[Math.max(0, i - 1)], op.p[i]); }
  rub(a, b) { if (!Nail.clean) { const c = document.createElement("canvas"), d = document.createElement("canvas"); c.width = d.width = NW; c.height = d.height = NH; this.bare(c.getContext("2d"), d.getContext("2d")); Nail.clean = [c, d]; } [this.x, this.y].forEach((k, i) => { const r = NW * .3; k.save(); k.globalAlpha = 1; for (let t = 0; t <= 1; t += .25) { k.beginPath(); k.arc((a[0] + (b[0] - a[0]) * t) * NW, (1 - a[1] - (b[1] - a[1]) * t) * NH, r, 0, 7); k.closePath(); } k.clip(); k.drawImage(Nail.clean[i], 0, 0); k.restore(); }); }
  redraw() { this.bare(); for (const op of this.ops) this.run(op); this.dirty(); }
  dirty() { this.map.needsUpdate = this.rm.needsUpdate = true; }
  add(op) { this.ops.push(op); let n = 0; for (const o of this.ops) n += (o.p || [0]).length; while ((this.ops.length > 60 || n > 700) && this.ops.length > 1) n -= (this.ops.shift().p || [0]).length; }
  save() { const e = (v) => Math.round(clamp(v, 0, 1) * 35).toString(36); return {l: this.len, s: this.shape, w: this.wide === "mid" ? undefined : this.wide, o: this.ops.map((o) => o.k === "p" ? {k: "p", id: o.id, c: o.c, z: o.z} : {k: o.k, c: o.c, f: o.f, p: o.p.map((q) => e(q[0]) + e(q[1])).join("")}), g: this.gems.map((k) => ({k: k.k, c: k.c, u: +k.u.toFixed(2), v: +k.v.toFixed(2)}))}; }
}
function gem(k, c) {
  const g = new T.Group(), col = c === "rainbow" ? "#ff7ab8" : c, m = mat(col, {r: .22}), lite = "#" + new T.Color(col).lerp(new T.Color("#ffffff"), .45).getHexString();
  if (k === "gem") { const s = new T.MeshPhysicalMaterial({color: lite, roughness: .04, metalness: .15, flatShading: true, emissive: col, emissiveIntensity: .28, clearcoat: 1}); const q = put(g, new T.CylinderGeometry(.036, .066, .04, 8), s, 0, 0, .022); q.rotation.x = Math.PI / 2; put(g, new T.CylinderGeometry(.075, .075, .014, 24), mat("#ffc531", {r: .3, m: .5}), 0, 0, .004).rotation.x = Math.PI / 2; }
  if (k === "heart") put(g, flat(SHAPES.heart(), .5, .22), m, 0, 0, .02, .062); if (k === "star") put(g, flat(SHAPES.star(), .4, .16), m, 0, 0, .018, .078); if (k === "moon") put(g, flat(SHAPES.moon(), .4, .14), m, 0, 0, .018, .07);
  if (k === "flower") { put(g, flat(SHAPES.flower(), .3, .16), m, 0, 0, .016, .08); put(g, ball(.026, 12), mat("#ffc531", {r: .3}), 0, 0, .036); }
  if (k === "pearl") put(g, ball(.055, 20), mat("#fff8f0", {r: .12, m: .12}), 0, 0, .028); if (k === "butterfly") { for (const s of [-1, 1]) put(g, flat(SHAPES.wing(), .16, .08), m, s * .008, 0, .022, [s * .078, .078, .07]).rotation.y = -s * .35; put(g, pill(.012, .07, 8), "#3b2a55", 0, 0, .03); }
  return g;
}
function jewel(k, c) {
  const g = new T.Group(), gold = mat("#ffc531", {r: .24, m: .55}), col = c === "rainbow" ? "#7b5cff" : c, m = mat(col, {r: .2}); g.scale.setScalar(1);
  const band = () => put(g, ring(1.04, .13, 44), gold);
  if (k === "gemring") { band(); const q = put(g, new T.OctahedronGeometry(.34, 0), new T.MeshPhysicalMaterial({color: col, roughness: .05, flatShading: true, emissive: col, emissiveIntensity: .3, clearcoat: 1}), 0, 1.22, 0, [1, .75, 1]); q.rotation.y = .6; put(g, rod(.24, .3, .16), gold, 0, 1.06); }
  if (k === "heartring") { band(); put(g, flat(SHAPES.heart(), .4, .2), m, 0, 1.17, 0, .34).rotation.x = -Math.PI / 2; } if (k === "flowerring") { band(); put(g, flat(SHAPES.flower(), .3, .16), m, 0, 1.15, 0, .42).rotation.x = -Math.PI / 2; put(g, ball(.13, 14), gold, 0, 1.26); } if (k === "gold") { put(g, ring(1.03, .13, 44), gold); put(g, ring(1.05, .05, 44), m, 0, 0, .1); put(g, ring(1.05, .05, 44), m, 0, 0, -.1); }
  if (k === "beads") for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; put(g, ball(.135, 16), i % 3 ? (c === "rainbow" ? mat(RAINBOW[i % 7], {r: .25}) : m) : mat("#ffffff", {r: .25}), Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0); }
  if (k === "bangle") { put(g, ring(1.08, .12, 60), m); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; put(g, ball(.06, 10), gold, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0); } }
  return g;
}

export class NailRoom {
  constructor(ctx, ch, saved, placeId) {
    this.ctx = ctx; this.ch = ch; this.stage = ctx.stage; this.snd = ctx.snd; this.calm = ctx.calm; this.t = 0; this.ptr = null; this.undoList = []; this.tools = isHuman(ch) ? [["skin", "Skin"], ...NAIL_TOOLS] : NAIL_TOOLS; this.colour = "#ff7ab8"; this.finish = "shine"; this.lenPick = "l"; this.pat = "stripes"; this.line = "mid"; this.gemPick = "gem"; this.hen = "draw"; this.jew = "gemring"; this.saidAt = -9; this.wave = 0; this.lift = [0, 0, 0, 0, 0]; this.close = null; this.turnY = 0; this.turnV = 0; this.placeId = placeId;
    Nail.clean = null; const s = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(28, 1, .1, 60);
    const L = {garden: ["#bfe9ff", "#ffe9cf", "#e0457b"], beach: ["#a8e9f5", "#ffeec2", "#17c1b4"], trees: ["#ffdca0", "#e6b37e", "#2bb673"], moon: ["#3a2f86", "#d9d5f7", "#7b5cff"]}[placeId] || ["#bfe9ff", "#ffe9cf", "#e0457b"]; s.background = new T.Color(L[0]); const l = this.stage.light(s, {size: 3.6, at: [-2.2, 6, 1.2], look: [0, 0, -.2], envK: .62, skyK: .7}); l.d.shadow.normalBias = .02;
    const top = put(s, new T.CircleGeometry(4.6, 64), L[1], 0, -.86, .1); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; put(s, new T.TorusGeometry(4.6, .14, 10, 90), L[2], 0, -.9, .1).rotation.x = Math.PI / 2;
    const cu = put(s, soft(3.5, 4.4, .42, .4), "#ffffff", .12, -.66, .1); cu.rotation.x = -Math.PI / 2; cu.receiveShadow = true; const cu2 = put(s, soft(3.1, 4, .3, .4), L[2], .12, -.54, .1); cu2.rotation.x = -Math.PI / 2; cu2.receiveShadow = true;
    this.props = []; const cols = ["#ff5c93", "#ffc531", "#1fa6e0", "#2bb673", "#7b5cff"]; cols.forEach((c, i) => { const b = new T.Group(), a = -.95 + i * .47; b.position.set(Math.sin(a) * 3.6 + .1, -.86, -Math.cos(a) * 3.3 + .2); put(b, turned([[0, 0], [.26, 0], [.3, .08], [.3, .36], [.16, .48], [.14, .54]], 28), mat(c, {r: .1}), 0, 0, 0); put(b, rod(.12, .15, .5, 24), "#2b2340", 0, .78); b.prop = "bottle"; b.note = i; b.wig = 0; s.add(b); this.props.push(b); });
    const bug = new T.Group(); put(bug, ball(.15, 18), "#ef3e4a", 0, .07, 0, [1, .75, 1.2]); put(bug, ball(.085, 12), "#2b2340", 0, .07, .16); for (const [x, z] of [[.07, .03], [-.07, .05], [.05, -.08], [-.06, -.07]]) put(bug, ball(.032, 8), "#2b2340", x, .165, z); put(bug, ball(.4, 8), new T.MeshBasicMaterial({visible: false})); bug.prop = "bug"; s.add(bug); this.bug = bug; this.fly = 0; this.props.push(bug);
    this.sides = [this.makeHand(false), this.makeHand(true)]; this.side = 0; this.sides.forEach((h) => s.add(h.g));
    this.star = new Bits(s, flat(SHAPES.star(4, .36), .1, .02), new T.MeshBasicMaterial({color: "#ffffff"}), 80); this.star.m.castShadow = false; this.bub = []; this.bubM = new T.InstancedMesh(ball(1, 18), new T.MeshPhysicalMaterial({color: "#e8f7ff", roughness: .03, transparent: true, opacity: .42, clearcoat: 1}), 60); this.bubM.count = 0; this.bubM.frustumCulled = false; s.add(this.bubM); this.o = new T.Object3D(); this.drop = new Bits(s, ball(1, 8), new T.MeshStandardMaterial({roughness: .2}), 80); this.drop.m.castShadow = false;
    this.hold = new T.Group(); s.add(this.hold); this.setTool("polish"); this.load(saved); this.show2();
  }
  /* ---------- the hand */
  makeHand(right) {
    const g = new T.Group(), H = {g, right, rings: [], henna: []}; if (right) g.scale.x = -1; const geo = this.geo || (this.geo = skinMesh()); const c = document.createElement("canvas"); c.width = 512; c.height = 768; H.c = c; H.x = c.getContext("2d"); H.tex = new T.CanvasTexture(c); H.tex.colorSpace = T.SRGBColorSpace; H.tex.anisotropy = 4;
    const bones = [new T.Bone()]; F.forEach((f, i) => { const a = new T.Bone(), b = new T.Bone(); a.position.set(...f.p[0]); a.rotation.order = "YXZ"; a.userData.y = Math.atan2(f.d[0], f.d[2]); a.rotation.y = a.userData.y; b.position.set(0, .05, f.n * .5); bones[0].add(a); a.add(b); bones.push(a, b); });
    const m = H.mesh = new T.SkinnedMesh(geo, new T.MeshStandardMaterial({map: H.tex, roughness: .6, metalness: 0})); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); H.bones = bones;
    H.pick = new T.Mesh(geo, new T.MeshBasicMaterial({visible: false})); g.add(H.pick);
    H.nails = F.map((f, i) => { const n = new Nail(i), b = bones[2 + i * 2]; n.mesh.position.set(0, -.07, f.n * .5); n.mesh.rotation.x = .045; b.add(n.mesh);
      // sit each nail just clear of the skin under it
      m.updateMatrixWorld(true); const L = m.matrixWorld.clone().invert().multiply(n.mesh.matrixWorld), v = new T.Vector3(); let near = 1; for (let j = 0; j <= 8; j++) for (const u of [-.98, -.7, 0, .7, .98]) { v.set(...n.at(u, .01 + j * .08)); v.y -= .035; v.applyMatrix4(L); near = Math.min(near, hand([v.x, v.y, v.z])); } n.mesh.position.y += Math.max(0, .006 - near) * .8; return n; });
    const cuff = put(g, rod(.86, .95, .5, 40), ((w) => (w.dress || w.top || {}).c)(this.ch.wear || {}) || (/^#/.test(this.ch.oc || "") && this.ch.oc !== "#ffffff" ? this.ch.oc : "#8fd3ff"), 0, -.08, 2.75, [1, 1, .9]); cuff.rotation.x = Math.PI / 2; const sl = put(g, rod(.9, 1.15, 4, 40), cuff.material, 0, -.1, 4.9, [1, 1, .9]); sl.rotation.x = Math.PI / 2; const fr = put(g, ring(.86, .11, 40), "#ffffff", 0, -.08, 2.5, [1, .9, 1]); void fr;
    this.skin(H); return H;
  }
  skin(H) { const x = H.x; x.globalAlpha = 1; x.fillStyle = handOf(this.ch); x.fillRect(0, 0, 512, 768); const w = new T.Color(handOf(this.ch)).lerp(new T.Color("#ff6f7f"), .22).getHexString(); for (const f of F) for (const [s, r] of [[.5, 30], [1, 34], [.02, 34]]) { const px = (f.p[0][0] + f.d[0] * f.n * s + 1.8) / 4 * 512, py = (f.p[0][2] + f.d[2] * f.n * s + 2.8) / 6 * 768, g = x.createRadialGradient(px, py, 2, px, py, r * 1.5); g.addColorStop(0, "#" + w + "88"); g.addColorStop(1, "#" + w + "00"); x.fillStyle = g; x.fillRect(px - 60, py - 60, 120, 120); } for (const o of H.henna) this.ink(H, o); H.tex.needsUpdate = true; }
  get h() { return this.sides[this.side]; }
  show2() { this.sides.forEach((s, i) => { s.g.visible = i === this.side; }); }
  swap() { this.sw = {t: 0, to: 1 - this.side}; this.snd.swoosh(); }
  hennaIcon(k) { return (this.hi = this.hi || {})[k + handOf(this.ch)] || (this.hi[k + handOf(this.ch)] = (() => { const c = document.createElement("canvas"); c.width = c.height = 110; const x = c.getContext("2d"); x.fillStyle = handOf(this.ch); x.beginPath(); x.arc(55, 55, 52, 0, 7); x.fill(); x.save(); x.scale(1.25, 1.25); this.ink({x, flat: 1}, {k, c: "#7d2f12", p: k === "draw" ? [[14, 56], [22, 36], [36, 52], [50, 30], [62, 50], [74, 34]] : [[44, 44]]}); x.restore(); return c.toDataURL("image/png"); })()); }
  nailIcons() {
    const out = {}, st = this.stage, one = (fn, w = 1.05) => { const n = new Nail(2); n.len = n.shape; const g = new T.Group(); n.len = "m"; fn(n); n.now = EXTRA[n.len]; n.sq = n.shape === "square" ? 1 : 0; n.pt = n.shape === "point" ? 1 : 0; n.build(); n.redraw(); g.add(n.mesh); const u = st.shot(g, [Math.PI / 2 - .25, Math.PI, 0], 110, {at: [0, .05, 0], w}); n.map.dispose(); n.rm.dispose(); n.mat.dispose(); n.mesh.geometry.dispose(); return u; }, full = (f, c = "#ff5cab") => ({k: "s", c, f, p: [[.15, 0], [.15, 1], [.5, 1], [.5, 0], [.85, 0], [.85, 1]]});
    // seen from above, the tip points up
    const top = (fn, dz = .12, w = .95) => { const n = new Nail(2); n.len = "m"; fn(n); n.now = EXTRA[n.len]; n.sq = n.shape === "square" ? 1 : 0; n.pt = n.shape === "point" ? 1 : 0; n.build(); n.redraw(); const a = new T.Group(), b = new T.Group(); b.add(n.mesh); n.mesh.rotation.set(0, 0, 0); n.mesh.position.set(0, -.25, -.27 + .5 * 0 - (n.now - .2) * .5 + .15 - dz * 0); b.rotation.x = -Math.PI / 2 + .3; b.rotation.y = 0; a.add(b); const u = st.shot(a, [0, 0, 0], 110, {at: [0, 0, 0], w}); n.map.dispose(); n.rm.dispose(); n.mat.dispose(); n.mesh.geometry.dispose(); return u; }; void one;
    for (const [k] of FINISH) out[k] = top((n) => n.ops.push(full(k))); for (const [k] of LENGTHS) out[k] = top((n) => { if (EXTRA[k] !== undefined) n.len = k; else { n.shape = k; n.len = "l"; } n.ops.push(full("shine", "#8a63ff")); }, 0, 1.45); for (const [k] of PATTERNS) out[k] = top((n) => { n.len = "l"; n.ops.push(full("shine", "#fff1f7"), {k: "p", id: k, c: "#e0457b"}); }, 0, 1.12);
    return out;
  }
  icon(k, c) { if (HENNA.some((g) => g[0] === k)) return this.hennaIcon(k); return GEMS.some((g) => g[0] === k) ? this.stage.icon("g" + k + c, () => gem(k, c), [-.35, .3, 0]) : JEWELS.some((g) => g[0] === k) ? this.stage.icon("j" + k + c, () => jewel(k, c), [.55, -.45, 0]) : null; }
  toolIcon(id) { if (id === "skin") return personIcon("skin", this.ch); const t = tool(id); return this.stage.icon("t" + id, () => t, t.icon); }
  /* ---------- choosing */
  setTool(id) { this.id = id; if (this.held) this.hold.remove(this.held); const g = this.held = id === "skin" ? personTool() : tool(id); g.scale.setScalar(.72); g.rotation.set(-.25, 0, .55); this.hold.add(g); this.tint(); this.handAt = null; }
  tint() { this.held.tint.color.set(this.id === "henna" && !this.hennaC ? "#7d2f12" : this.colour === "rainbow" ? "#ff7ab8" : this.colour); }
  setColour(c) { if (this.id === "skin") { this.ch.c = c; this.sides.forEach((h) => this.skin(h)); this.wave = Math.max(this.wave, .6); this.ctx.tone(660, .1); return this.ctx.person(); }
    this.colour = c; this.hennaC = this.id === "henna" ? c : this.hennaC; this.tint(); return this.id === "sticker" || this.id === "jewel"; }
  options() { if (this.id === "skin") return {swatches: SKINS, picked: this.ch.c}; const o = (list, on, colours) => ({list, on, colours}); return {polish: o(FINISH, this.finish, true), shape: {list: LENGTHS, on: this.lenPick, sizes: [["thin", "Skinny"], ["mid", "Medium"], ["thick", "Wide"]], size: this.lenPick}, pattern: {...o(PATTERNS, this.pat, true), sizes: [["thin", "Thin"], ["mid", "Medium"], ["thick", "Thick"]], size: this.line}, sticker: o(GEMS, this.gemPick, true), henna: o(HENNA, this.hen, true), jewel: o(JEWELS, this.jew, true)}[this.id] || {}; }
  setSize(k) { if (this.id === "shape") this.lenPick = k; else this.line = k; return false; }
  choose(id) { if (this.id === "polish") this.finish = id; if (this.id === "shape") this.lenPick = id; if (this.id === "pattern") this.pat = id; if (this.id === "sticker") this.gemPick = id; if (this.id === "henna") this.hen = id; if (this.id === "jewel") this.jew = id; return false; }
  /* ---------- henna: drawn on the skin in the hand's own picture */
  ink(H, o) {
    const x = H.x, c = o.c === "rainbow" ? "#e0457b" : o.c; x.save(); x.strokeStyle = x.fillStyle = c; x.lineCap = x.lineJoin = "round"; x.globalAlpha = .92; const R = 27;
    if (o.k === "draw") { x.lineWidth = 6.5; x.beginPath(); o.p.forEach((p, i) => { if (!i) x.moveTo(...p); else { const q = o.p[i - 1]; x.quadraticCurveTo(q[0], q[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } }); const e = o.p[o.p.length - 1]; x.lineTo(e[0] + .1, e[1]); x.stroke(); }
    else for (const [px, py] of o.p) { x.save(); x.translate(px, py); x.lineWidth = 3.2; const dot = (a, r, s) => { x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, s, 0, 7); x.fill(); };
      if (o.k === "petal") { for (let i = 0; i < 8; i++) { x.save(); x.rotate(i / 8 * 6.283); x.beginPath(); x.moveTo(0, -7); x.quadraticCurveTo(9, -16, 0, -R); x.quadraticCurveTo(-9, -16, 0, -7); x.stroke(); x.restore(); dot((i + .5) / 8 * 6.283, R + 1, 2.4); } dot(0, 0, 5); }
      if (o.k === "sun") { x.beginPath(); x.arc(0, 0, 12, 0, 7); x.stroke(); dot(0, 0, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(Math.cos(a) * 16, Math.sin(a) * 16); x.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); x.stroke(); dot(a, 29, 2.2); } }
      if (o.k === "leaf") { x.rotate(-.5); x.beginPath(); x.moveTo(0, 24); x.bezierCurveTo(-26, 12, -20, -18, 6, -26); x.bezierCurveTo(-2, -14, 22, -2, 0, 24); x.stroke(); x.beginPath(); x.moveTo(0, 16); x.quadraticCurveTo(-8, 0, 0, -12); x.stroke(); for (let i = 0; i < 4; i++) dot(-2.4 + i * .42, 30, 2); }
      if (o.k === "swirls") { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 12.6, r = 1 + i / 40 * 22; x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); dot(0, 30, 2.6); dot(.5, 31, 2); dot(1, 31, 1.6); }
      if (o.k === "dotty") { dot(0, 0, 4); for (let i = 0; i < 6; i++) dot(i / 6 * 6.283, 11, 2.8); for (let i = 0; i < 12; i++) dot(i / 12 * 6.283, 21, 2); } x.restore(); }
    x.restore();
  }
  /* ---------- looks */
  load(d) {
    this.sides.forEach((H, s) => { const o = d && d.hands && d.hands[s]; H.henna = []; for (const r of H.rings) r.g.parent.remove(r.g); H.rings = [];
      H.nails.forEach((n, i) => { const v = o && o.n && o.n[i]; for (const k of n.gems) n.mesh.remove(k.g); n.gems = []; n.ops = []; n.len = v && EXTRA[v.l] !== undefined ? v.l : "m"; n.shape = v && ["round", "square", "point"].includes(v.s) ? v.s : "round"; n.wide = v && WIDE[v.w] ? v.w : "mid"; if (v) { for (const q of v.o || []) if (q.k === "p") n.ops.push(q); else if (typeof q.p === "string") { const p = []; for (let j = 0; j + 1 < q.p.length; j += 2) p.push([parseInt(q.p[j], 36) / 35, parseInt(q.p[j + 1], 36) / 35]); if (p.length) n.ops.push({...q, p}); } for (const q of v.g || []) this.addGem(n, q.k, q.c, q.u, q.v, true); } n.redraw(); });
      if (o) { for (const q of o.h || []) { const p = []; const z = String(q.p).split(","); for (let j = 0; j + 1 < z.length; j += 2) p.push([+z[j], +z[j + 1]]); if (p.length) H.henna.push({k: q.k, c: q.c, p}); } for (const r of o.r || []) this.addRing(H, r.k, r.c, r.f, true); } this.skin(H); });
  }
  save() { return {hands: this.sides.map((H) => ({n: H.nails.map((n) => n.save()), h: H.henna.map((o) => ({k: o.k, c: o.c, p: o.p.map((q) => q.map(Math.round).join(",")).join(",")})), r: H.rings.map((r) => ({k: r.k, c: r.c, f: r.f}))}))}; }
  mark() { this.undoList.push(this.save()); if (this.undoList.length > 20) this.undoList.shift(); this.touched = true; }
  undo() { const d = this.undoList.pop(); if (!d) return false; this.load(d); this.snd.swoosh(); return true; }
  restart() { this.mark(); this.load(null); this.bub = []; this.snd.swoosh(); }
  addGem(n, k, c, u, v, quiet) { if (n.gems.length >= 9) { const o = n.gems.shift(); n.mesh.remove(o.g); } const g = gem(k, c), q = {k, c, u, v, g, pop: quiet ? 1 : 0}; n.mesh.add(g); n.gems.push(q); n.seat(q); g.updateMatrixWorld(true); }
  addRing(H, k, c, f, quiet) { const wrist = k === "beads" || k === "bangle"; if (wrist) f = 9; const old = H.rings.find((r) => r.f === f); if (old) { old.g.parent.remove(old.g); H.rings = H.rings.filter((r) => r !== old); if (old.k === k && old.c === c && !quiet) { this.snd.pop(); return; } } const g = jewel(k, c); if (wrist) { g.position.set(0, -.08, 1.62); g.userData.s = .62; g.scale.set(.62, .54, .62); H.g.add(g); } else { g.position.set(0, .025, F[f].n * .3); g.userData.s = F[f].r0 * 1.0; g.scale.setScalar(g.userData.s); H.bones[1 + f * 2].add(g); } H.rings.push({k, c, f, g}); if (!quiet) this.snd.clip(); }
  /* ---------- touch */
  hitNail(x, y) { const H = this.h, a = this.stage.hit(x, y, H.nails.map((n) => n.mesh), true); if (!a) return null; let o = a.object; if (!o.nail) { while (o && !o.nail) o = o.parent; if (!o) return null; const b = this.stage.hit(x, y, [o], false); return {n: o.nail, uv: b ? b.uv : new T.Vector2(.5, .5), p: a.point, d: a.distance, gem: true}; } return {n: o.nail, uv: a.uv, p: a.point, d: a.distance}; }
  hitSkin(x, y) { const a = this.stage.hit(x, y, [this.h.pick], false); if (!a) return null; const l = this.h.g.worldToLocal(a.point.clone()), q = l.toArray(); let f = -1, bd = .1; F.forEach((k, i) => { const d = finger(q, k); if (d < bd && (i ? q[2] < k.p[0][2] - .12 : (q[0] - k.p[0][0]) * k.d[0] + (q[2] - k.p[0][2]) * k.d[2] > .25)) { bd = d; f = i; } }); return {p: a.point, f, px: a.uv.x * 512, py: (1 - a.uv.y) * 768}; }
  down(x, y) {
    const p = this.ptr = {x, y, px: x, py: y, far: 0, mode: "spin"}, id = this.id; if (this.sw) { p.mode = "none"; return; }
    const b = this.popAt(x, y); if (b) { p.mode = "pop"; return; }
    const n = this.hitNail(x, y), s = n ? null : this.hitSkin(x, y); p.near = n ? n.p : s ? s.p : null; if (n) this.closeOn = n.n.i; else if (s && s.f >= 0) this.closeOn = s.f;
    if (n && ["polish", "wipe"].includes(id)) { this.mark(); p.mode = "paint"; this.stroke(p, n); return; }
    if (n && id === "shape") { this.mark(); p.mode = "shape"; this.trim(n.n, p); return; }
    if (n && id === "pattern") { this.mark(); p.mode = "pattern"; this.print(n.n, p); return; }
    if (n && id === "sticker") { this.mark(); p.mode = "gem"; this.addGem(n.n, this.gemPick, this.colour, clamp(n.uv.x, .08, .92), clamp(n.uv.y, .06, .94)); this.snd.clip(); this.nudge(n.n.i); this.twinkle(n.p, 3); return; }
    if ((s || n) && id === "jewel") { const f = n ? n.n.i : s.f; if (f >= 0 || ["beads", "bangle"].includes(this.jew)) { this.mark(); this.addRing(this.h, this.jew, this.colour, f); if (f >= 0) this.nudge(f); p.mode = "none"; this.say(["Fancy!", "So shiny!"]); return; } }
    if (s && id === "henna") { this.mark(); p.mode = "henna"; const c = this.hennaC || "#7d2f12", o = p.op = {k: this.hen, c, p: [[s.px, s.py]]}; this.h.henna.push(o); this.trimHenna(); this.skin(this.h); this.ctx.tone(620, .08, 0, "sine", .05); return; }
    if (id === "bubble") { p.mode = "bubble"; this.say(["Bubbles!", "Pop them!"]); return; }
    if (s && id === "wipe") { this.mark(); p.mode = "clean"; this.clean(s); return; }
    if (s && ["polish", "shape", "pattern"].includes(id)) { p.mode = {polish: "paint", shape: "shape", pattern: "pattern"}[id]; p.late = s; return; }   // a stroke can start on the skin and run onto a nail
    if (n || s) return this.tickle(p, n ? n.n.i : s.f);
    if (["polish", "wipe", "shape", "pattern"].includes(id)) for (let i = 0; i < 8; i++) if (this.hitNail(x + Math.cos(i * .785) * 44, y + Math.sin(i * .785) * 44)) { p.mode = {polish: "paint", wipe: "paint", shape: "shape", pattern: "pattern"}[id]; p.late = {f: -1}; return; }   // starting just beside a nail counts too
    const q = this.stage.hit(x, y, this.props); if (q) { let g = q.object; while (g && !g.prop) g = g.parent; if (g) { p.mode = "none"; if (g.prop === "bottle") { g.wig = 1; this.ctx.tone([523, 587, 659, 784, 880][g.note], .35, 0, "triangle", .1); } else if (this.fly <= 0) { this.fly = 3; this.ctx.tone(980, .1); this.ctx.tone(1300, .12, .1); } } }
  }
  tickle(p, f) { p.mode = "tickle"; if (f >= 0) this.nudge(f, 1); else this.wave = 1; this.snd.giggle(); this.say(["Tee hee!", "That tickles!"]); }
  say(l) { if (this.t - this.saidAt > 6) { this.saidAt = this.t; this.ctx.say(pickOne(l)); } }
  nudge(i, k = .55) { this.lift[i] = Math.max(this.lift[i], k); }
  trimHenna() { const h = this.h.henna; let n = 0; for (const o of h) n += o.p.length; while ((n > 900 || h.length > 70) && h.length > 1) n -= h.shift().p.length; }
  move(x, y) { const p = this.ptr; if (!p) return; p.far += Math.hypot(x - p.x, y - p.y); if (p.mode === "spin") { this.turnY = clamp(this.turnY + (x - p.x) * .005, -.75, .75); this.slide = (this.slide || 0) + (x - p.x); } p.x = x; p.y = y; if (["paint", "shape", "pattern", "henna"].includes(p.mode)) this.work(p, 0); }   // drawing follows every touch, not just every picture
  up() { const p = this.ptr; this.ptr = null; if (!p) return; if (p.late && p.far < 12) return this.tickle(p, p.late.f); if (p.mode === "paint" && p.far > 60 && this.id === "polish") { this.say(["Ooh, pretty!", "Lovely!", "So shiny!"]); } if (p.mode === "spin" && this.close !== null && Math.abs(this.slide || 0) > 50) { this.close = clamp(this.close + (this.slide > 0 ? 1 : -1) * (this.h.right ? -1 : 1) * (1), 0, 4); this.turnY = 0; this.snd.tap(); } this.slide = 0; if (p.mode !== "spin") this.ctx.changed(); }
  stroke(p, n) { const q = [clamp(n.uv.x, 0, 1), clamp(n.uv.y, 0, 1)], w = this.id === "wipe"; if (!p.op || p.n !== n.n) { p.n = n.n; p.op = w ? {k: "w", p: [q]} : {k: "s", c: this.colour, f: this.finish, p: [q]}; n.n.add(p.op); if (w) { n.n.rub(q, q); this.unGem(n.n, q); } else n.n.dab(p.op, q, q, 0); n.n.dirty(); this.nudge(n.n.i, .25); return; } const a = p.op.p[p.op.p.length - 1]; if (Math.hypot(a[0] - q[0], (a[1] - q[1]) * 1.4) < .05) return; p.op.p.push(q); if (w) { n.n.rub(a, q); this.unGem(n.n, q); } else n.n.dab(p.op, a, q, p.op.p.length - 1); n.n.dirty(); this.snd.every("polish", 150, () => this.snd.hiss(.14, w ? 3600 : 2200, .025)); if (!w && this.finish === "glitter" && Math.random() < .4) this.twinkle(n.p, 1); }
  unGem(n, q) { for (const k of [...n.gems]) if (Math.hypot(k.u - q[0], (k.v - q[1]) * 1.4) < .24) { n.mesh.remove(k.g); n.gems = n.gems.filter((o) => o !== k); this.snd.pop(); } }
  trim(n, p) { p.done = p.done || new Set(); if (p.done.has(n)) return; p.done.add(n); if (WIDE[this.lenPick]) { n.wide = this.lenPick; n.redraw(); } else if (EXTRA[this.lenPick] !== undefined) n.len = this.lenPick; else n.shape = this.lenPick; for (let i = 0; i < 4; i++) this.snd.hiss(.08, 4300, .05, i * .1); this.nudge(n.i); const v = n.mesh.localToWorld(new T.Vector3(0, .3, .3)); for (let i = 0; i < 8; i++) this.drop.add({x: v.x + (Math.random() - .5) * .2, y: v.y, z: v.z, vx: (Math.random() - .5) * 1.2, vy: .8, vz: -.4 - Math.random(), g: -4, s: .016, life: .6, c: "#fff3f3"}); }
  print(n, p) { p.done = p.done || new Set(); if (p.done.has(n)) return; p.done.add(n); const o = {k: "p", id: this.pat, c: this.colour, z: this.line === "mid" ? undefined : this.line}; n.add(o); n.run(o); n.dirty(); this.ctx.tone(560 + n.i * 70, .12, 0, "triangle", .08); this.nudge(n.i); this.twinkle(n.mesh.localToWorld(new T.Vector3(0, .35, .1)), 3); }
  clean(s) { const H = this.h, n = H.henna.length; H.henna = H.henna.filter((o) => !o.p.some((q) => Math.hypot(q[0] - s.px, q[1] - s.py) < 34)); if (H.henna.length !== n) { this.skin(H); this.snd.pop(); } this.snd.every("clean", 160, () => this.snd.hiss(.14, 3600, .025)); }
  twinkle(v, n) { for (let i = 0; i < (this.calm ? 1 : n); i++) this.star.add({x: v.x + (Math.random() - .5) * .3, y: v.y + .08, z: v.z + (Math.random() - .5) * .3, vx: (Math.random() - .5) * .5, vy: .7, vz: (Math.random() - .5) * .3, g: -.6, s: .04 + Math.random() * .04, life: .7, spin: 3, c: rainbowAt(Math.random())}); }
  popAt(x, y) { const r = this.stage.aim(x, y).ray; let best = null; for (const b of this.bub) { const c = new T.Vector3(b.x, b.y, b.z); if (r.distanceToPoint(c) < b.s * 1.15) { best = b; } } if (best) { this.bub = this.bub.filter((b) => b !== best); this.snd.pop(); this.twinkle(new T.Vector3(best.x, best.y, best.z), 4); } return best; }
  /* ---------- every frame */
  layout() {
    let look = [.12, -.1, -.42], need = [4.3, 4.6], dir = [0, 1, .62]; if (this.close !== null) { const f = F[this.close], x = (f.p[2][0] + f.d[0] * .1) * (this.h.right ? -1 : 1); look = [x, .1, f.p[2][2] + f.d[2] * .1]; need = [1.75, 1.75]; dir = [0, 1, .5]; }
    this.want = this.stage.frame(this.camera, look, dir, need); if (!this.placed) { this.placed = true; this.camera.position.copy(this.want.pos); this.lookAt = this.want.look.clone(); this.camera.lookAt(this.lookAt); } this.camera.updateProjectionMatrix();
  }
  zoom() { this.close = this.close === null ? (this.closeOn ?? 2) : null; this.turnY = 0; this.layout(); this.snd.swoosh(); return this.close !== null; }
  frame(dt) {
    this.t += dt; const p = this.ptr, H = this.h, c = this.camera, k = 1 - Math.exp(-dt * 5); if (this.close !== this.wasClose) { this.wasClose = this.close; this.layout(); }
    if (this.want) { const pos = this.want.pos.clone(); if (this.show) pos.sub(this.want.look).multiplyScalar(1 - .08 * Math.sin(Math.min(1, this.show.t / 2.6) * Math.PI)).add(this.want.look); c.position.lerp(pos, k); this.lookAt.lerp(this.want.look, k); c.lookAt(this.lookAt); } c.updateMatrixWorld();
    if (!p) this.turnY *= Math.exp(-dt * 1.2); let slide = 0; if (this.sw) { const s = this.sw; s.t += dt * (this.calm ? 6 : 2.6); if (s.t >= .5 && this.side !== s.to) { this.side = s.to; this.show2(); this.layout(); } slide = (s.t < .5 ? s.t : s.t - 1) * 2; if (s.t >= 1) { this.sw = null; slide = 0; } }
    if (this.show) { const s = this.show; s.t += dt; if (s.t > .35 && !s.w) { s.w = 1; this.wave = 1; } if (!this.calm && Math.random() < .35) this.twinkle(new T.Vector3((Math.random() - .5) * 3, .5, -1 + (Math.random() - .5) * 2), 1); if (s.t > (this.calm ? .6 : 2.6)) { const f = s.done; this.show = null; f(); } }
    this.wave = Math.max(0, this.wave - dt * .55); const G = this.h.g, w = this.calm ? 0 : 1; G.rotation.y = this.turnY + (this.show ? Math.sin(this.show.t * 5) * .12 * w : 0); G.position.set(slide * 6 * (this.sw && this.sw.to ? 1 : -1), w * Math.sin(this.t * 1.3) * .012 + (this.show ? .12 * w : 0), Math.abs(slide) * 1.5);
    F.forEach((f, i) => { this.lift[i] = Math.max(0, this.lift[i] - dt * 1.4); const L = this.lift[i], a = H.bones[1 + i * 2], b = H.bones[2 + i * 2], ph = this.wave > 0 ? Math.max(0, Math.sin((1 - this.wave) * 9 - i * .7)) * Math.min(1, this.wave * 3) : 0, idle = w * Math.sin(this.t * 1.1 + i * .9) * .012, up = (Math.sin(Math.min(1, L * 1.6) * Math.PI) * .2 * (L > 0 ? 1 : 0) + ph * .3) * (w || .4); a.rotation.y = a.userData.y; a.rotation.x = -up + idle; b.rotation.x = -up * .35 + idle; for (const s of this.sides) s.nails[i].step(dt); for (const q of H.nails[i].gems) { q.pop = Math.min(1, q.pop + dt * 4); q.g.scale.setScalar(Math.max(.01, q.pop) * (1 + Math.sin(q.pop * Math.PI) * .5)); } }); G.updateMatrixWorld(true);
    if (p && !this.show) this.work(p, dt); this.props.forEach((b) => { if (b.prop === "bottle") { b.wig = Math.max(0, b.wig - dt * 1.3); b.rotation.z = Math.sin(b.wig * 18) * b.wig * .22; b.position.y = -.86 + Math.sin(b.wig * Math.PI) * .22 * w; } });
    const B = this.bug; if (this.fly > 0) { this.fly -= dt; const q = 1 - Math.max(0, this.fly) / 3; B.position.set(Math.sin(this.bugA + q * 8) * 3.7, -.8 + Math.sin(q * Math.PI) * 2.6, Math.cos(this.bugA + q * 8) * 3.2); B.rotation.y = this.bugA + q * 8 + 1.6; if (this.fly <= 0) this.bug0 = (this.bug0 || 0) + 8; } else { this.bugA = 1.15 + (this.bug0 || 0) + (this.calm ? 0 : Math.sin(this.t * .1) * .35); B.position.set(Math.sin(this.bugA) * 3.7, -.85, Math.cos(this.bugA) * 3.2); B.rotation.y = this.bugA + (Math.cos(this.t * .1) > 0 ? 1.57 : -1.57); }
    this.star.step(dt); this.drop.step(dt); this.bubbles(dt); this.moveHand(dt, p);
  }
  begun(p) { if (p.late) { p.late = null; this.mark(); } }
  work(p, dt) {
    const m = p.mode; if (m === "paint") { const steps = Math.min(8, Math.ceil(Math.hypot(p.x - p.px, p.y - p.py) / 7) || 1); for (let i = 1; i <= steps; i++) { const n = this.hitNail(p.px + (p.x - p.px) * i / steps, p.py + (p.y - p.py) * i / steps); if (n) { this.begun(p); p.near = n.p; this.stroke(p, n); } else p.op = null; } }
    if (m === "shape" || m === "pattern") { const n = this.hitNail(p.x, p.y); if (n) { this.begun(p); p.near = n.p; if (m === "shape") this.trim(n.n, p); else this.print(n.n, p); } }
    if (m === "henna") { const s = this.hitSkin(p.x, p.y); if (s) { p.near = s.p; const l = p.op.p[p.op.p.length - 1], d = Math.hypot(l[0] - s.px, l[1] - s.py), far = p.op.k === "draw" ? 7 : 66; if (d > far) { p.op.p.push([s.px, s.py]); this.skin(this.h); this.snd.every("henna", 120, () => this.ctx.tone(520 + Math.random() * 200, .06, 0, "sine", .035)); } } }
    if (m === "clean") { const s = this.hitSkin(p.x, p.y); if (s) { p.near = s.p; this.clean(s); } }
    if (m === "bubble") { p.wait = (p.wait || 0) - dt; const n = this.hitSkin(p.x, p.y), r = this.stage.aim(p.x, p.y).ray, v = n ? n.p : r.at((this.camera.position.y - .3) / -r.direction.y, new T.Vector3()); p.near = v; if (p.wait <= 0 && this.bub.length < 56) { p.wait = .09; this.bub.push({x: v.x + (Math.random() - .5) * .3, y: v.y + .1, z: v.z + (Math.random() - .5) * .3, s: 0, to: .09 + Math.random() * .16, a: Math.random() * 6, up: .12 + Math.random() * .16}); this.snd.every("bub", 130, () => this.ctx.tone(700 + Math.random() * 500, .05, 0, "sine", .04)); } }
    p.px = p.x; p.py = p.y;
  }
  bubbles(dt) { const o = this.o; let n = 0; this.bub = this.bub.filter((b) => b.y < 2.4); for (const b of this.bub) { b.a += dt; b.s += (b.to - b.s) * Math.min(1, dt * 6); b.y += b.up * dt * (this.calm ? .3 : 1); b.x += Math.sin(b.a * 1.7) * dt * .07; o.position.set(b.x, b.y, b.z); o.scale.setScalar(b.s); o.updateMatrix(); this.bubM.setMatrixAt(n++, o.matrix); } this.bubM.count = n; if (n) this.bubM.instanceMatrix.needsUpdate = true; }
  moveHand(dt, p) {
    const s = this.stage, f = s.free, c = this.camera, to = new T.Vector3(), use = p && p.near && !["spin", "none", "pop", "tickle"].includes(p.mode); this.hold.visible = !this.show; const dist = c.position.distanceTo(this.lookAt), sc = dist / 9.5;
    if (use) to.copy(p.near).add(new T.Vector3(0, .1 * sc, .02)); else { s.aim(f.x + f.w - Math.min(80, f.w * .13), f.y + f.h * .78).ray.at(dist * .8, to); if (!this.calm) to.y += Math.sin(this.t * 1.8) * .04; }
    if (!this.handAt) this.handAt = to.clone(); this.handAt.lerp(to, 1 - Math.exp(-dt * (use ? 28 : 8))); this.hold.position.copy(this.handAt); this.hold.quaternion.copy(c.quaternion); this.hold.scale.setScalar(sc); if (use && ["shape", "wipe"].includes(this.id) && !this.calm) this.hold.rotateZ(Math.sin(this.t * 20) * .08);
  }
  tada(done) { this.show = {t: 0, done}; this.ptr = null; this.close = null; this.snd.tada(); }
  end() { for (const H of this.sides) for (const n of H.nails) { n.map.dispose(); n.rm.dispose(); } this.geo.dispose(); release(this.scene); }
}
