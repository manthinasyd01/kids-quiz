/* The homes a celebration can dress up. The first five are the same homes the child has in My house, built in 3D with the colours she gave them.
   To add a home, see README.md: one entry in HOMES with its walls, its roof, its light lines and its door. */
import {T, Pen, pack, shade, mix, dice} from "./build.js";
const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;

/* ---------- parts */
function win(p, k, x, y, z, w = .62, h = .72, ry = 0, round = false) {
  const q = p.sub(x, y, z, 1, ry), pane = k.night ? "*#ffd88c" : "~#a5dcf8", f = k.trim;
  if (round) { q.rod(w * .5, w * .5, .05, pane, 0, 0, .0, 1, 24).rotation.x = PI / 2; q.ring(w * .5, .055, f, 0, 0, .03); q.box(w, .04, .04, f, 0, 0, .04, .015); q.box(.04, w, .04, f, 0, 0, .04, .015); }
  else { q.box(w, h, .05, pane, 0, 0, 0, .02); for (const s of [-1, 1]) { q.box(.08, h + .14, .11, f, s * w / 2, 0, .02, .03); q.box(w + .16, .08, .11, f, 0, s * h / 2, .02, .03); } q.box(w, .04, .06, f, 0, 0, .02, .015); q.box(.04, h, .06, f, 0, 0, .02, .015); q.box(w + .3, .07, .2, f, 0, -h / 2 - .06, .07, .03); }
  if (k.night) q.halo(0, 0, .12, "#ffb95c", Math.max(w, h) * 2.1);
}
function door(p, k, x, y, z, w = .86, h = 1.36, arch = true) {
  const s = new T.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); if (arch) { s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); } else { s.lineTo(r, h); s.lineTo(-r, h); } s.lineTo(-r, 0);
  p.flat(s, .06, k.trim, x, y, z, [1.18, 1.08, 1], .03); p.flat(s, .1, k.door, x, y, z + .05, 1, .02);
  for (const e of [-1, 1]) for (const q of [.2, .56]) p.box(w * .32, h * .24, .05, shade(k.door, .86), x + e * w * .22, y + h * q + .06, z + .12, .03);
  p.ball(.055, "$#ffc531", x + w * .32, y + h * .46, z + .16); p.box(w + .5, .12, .5, "-#d9cdbf", x, y + .02, z + .3, .05);
}
/* a slab of roof between a ridge and an edge */
function slab(p, k, a, b, c, d, t = .13) { // a,b ridge ends, c,d edge ends (same order)
  const n = V().subVectors(b, a).cross(V().subVectors(c, a)).normalize(); if (n.y < 0) n.negate(); const up = n.clone().multiplyScalar(t), P = [], I = [], N = [];
  const quad = (q, r, s, u) => { const m = V().subVectors(r, q).cross(V().subVectors(s, q)).normalize(), i = P.length / 3; for (const e of [q, r, s, u]) { P.push(e.x, e.y, e.z); N.push(m.x, m.y, m.z); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const A = a.clone().add(up), B = b.clone().add(up), C = c.clone().add(up), D = d.clone().add(up), flip = V().subVectors(B, A).cross(V().subVectors(C, A)).dot(n) < 0;
  const Q = (q, r, s, u) => flip ? quad(q, r, s, u) : quad(u, s, r, q); Q(A, C, D, B); Q(c, d, D, C); Q(b, a, c, d); Q(a, A, C, c); Q(B, b, d, D); Q(a, b, B, A);
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setIndex(I); p.add(g, k.roof);
  // rows of tiles: a raised line every so often
  const rows = 4; for (let i = 1; i < rows; i++) { const q = i / rows, m = A.clone().lerp(C, q), o = B.clone().lerp(D, q), l = m.distanceTo(o), r = p.pill(.022, l - .08, shade(k.roof, .86), 0, 0, 0, 1, 5); r.position.copy(m).lerp(o, .5); r.quaternion.setFromUnitVectors(V(0, 1, 0), V().subVectors(o, m).normalize()); }
  const l = C.distanceTo(D), e = p.pill(.06, l, shade(k.roof, 1.06), 0, 0, 0, 1, 7); e.position.copy(c).lerp(d, .5).addScaledVector(n, t * .5); e.quaternion.setFromUnitVectors(V(0, 1, 0), V().subVectors(d, c).normalize());
}
function gable(p, k, w, h, z, y, d = .1) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); p.flat(s, d, k.wall, 0, y, z, 1, 0); }
const snowcap = (p, k, x, y, z, w, d) => { if (k.snow) p.box(w, .1, d, "-#ffffff", x, y, z, .05); };

export const HOMES = {
  cottage: {n: "Cottage", wall: "#fff1b8", roof: "#e0457b", ground: "#86cf62", make(W, R, D, G, k) {
    W.box(4.9, 2.2, 3, k.wall, 0, 1.1, -1.5, .06); W.box(5, .3, 3.1, "-#c9b7a6", 0, .12, -1.5, .05); const y = 2.16, r = 3.55, e = 2.78;
    for (const s of [-1, 1]) { const q = new T.Shape(); q.moveTo(-1.5, 0); q.lineTo(1.5, 0); q.lineTo(0, 1.4); q.lineTo(-1.5, 0); const o = W.flat(q, .1, k.wall, s * 2.38, y, -1.5, 1, 0); o.rotation.y = PI / 2; }
    slab(R, k, V(-e, r, -1.5), V(e, r, -1.5), V(-e, y - .16, .32), V(e, y - .16, .32)); slab(R, k, V(-e, r, -1.5), V(e, r, -1.5), V(-e, y - .16, -3.32), V(e, y - .16, -3.32));
    W.box(1.7, 2.25, .5, k.wall, 0, 1.12, .12, .04); gable(W, k, 1.7, .95, .32, 2.2, .1); slab(R, k, V(0, 3.3, -.9), V(0, 3.3, .62), V(-1.12, 2.08, -.1), V(-1.12, 2.08, .62)); slab(R, k, V(0, 3.3, .62), V(0, 3.3, -.9), V(1.12, 2.08, .62), V(1.12, 2.08, -.1));
    door(D, k, 0, .1, .38); win(D, k, 0, 2.42, .38, .4, .4, 0, true); win(D, k, -1.68, 1.2, .02, .74, .8); win(D, k, 1.68, 1.2, .02, .74, .8);
    if (k.chimney) { R.box(.5, 1.3, .5, "-#c4705a", 1.6, 3.35, -1.7, .04); R.box(.62, .14, .62, "-#e8ddd2", 1.6, 4.0, -1.7, .04); }
    return {top: 3.6, lines: [[V(-2.78, 2.0, .42), V(-1.2, 2.0, .42)], [V(-1.16, 2.06, .72), V(0, 3.32, .74)], [V(0, 3.32, .74), V(1.16, 2.06, .72)], [V(1.2, 2.0, .42), V(2.78, 2.0, .42)]], door: [0, .1, .46, .86, 1.36], walls: [[-1.68, .5], [1.68, .5], [-2.2, 1.6], [2.2, 1.6], [-1.1, 1.5], [1.1, 1.5]], roofs: [[-1.7, -.9], [1.7, -.9], [-.9, -1.5], [.6, -1.5]]};
  }},
  beach: {n: "Beach house", wall: "#d6f5e3", roof: "#1fa6e0", ground: "#f4dfa6", make(W, R, D, G, k) {
    for (const x of [-2.4, -.9, .9, 2.4]) for (const z of [.7, -2.4]) W.rod(.09, .11, .6, "-#a87b52", x, .3, z); G.box(5.6, .14, 4, "-#cfa678", 0, .6, -.9, .04); for (let i = -8; i <= 8; i++) G.box(.02, .02, 4, "-#a9805a", i * .33, .675, -.9, .008);
    for (let i = 0; i < 3; i++) G.box(1.3, .12, .32, "-#cfa678", 0, .14 + i * .18, 1.95 - i * .3, .03);
    W.box(4.6, 1.8, 2.7, k.wall, 0, 1.55, -1.5, .05); for (let i = 0; i < 5; i++) W.box(4.62, .025, 2.72, shade(k.wall, .9), 0, .95 + i * .33, -1.5, .01);
    slab(R, k, V(-2.9, 3.0, -2.9), V(2.9, 3.0, -2.9), V(-2.9, 2.52, .75), V(2.9, 2.52, .75), .16); for (const x of [-2.6, 2.6]) W.rod(.06, .06, 1.85, k.trim, x, 1.6, .6);
    door(D, k, 0, .7, -.14, .84, 1.3, false); win(D, k, -1.45, 1.6, -.12, .95, .8); win(D, k, 1.45, 1.6, -.12, .95, .8);
    for (const s of [-1, 1]) { D.box(1.7, .06, .06, k.trim, s * 1.85, 1.16, 1.02, .02); for (let i = 0; i < 6; i++) D.rod(.025, .025, .46, k.trim, s * (1.05 + i * .32), .92, 1.02, 1, 6); }
    // a palm
    const P = D.sub(3.9, 0, -1.6); P.tube([[0, 0, 0], [.1, 1.2, 0], [-.15, 2.3, .1], [-.5, 3.2, .2]], .11, "-#b98a5b", 0, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; P.tube([[-.5, 3.2, .2], [-.5 + Math.cos(a) * .7, 3.5, .2 + Math.sin(a) * .7], [-.5 + Math.cos(a) * 1.35, 2.95, .2 + Math.sin(a) * 1.35]], .085, i % 2 ? "-#3fae63" : "-#57c078", 0, 0, 0, 8); } for (let i = 0; i < 3; i++) P.ball(.12, "-#8a5b36", -.5 + Math.cos(i * 2) * .16, 3.08, .2 + Math.sin(i * 2) * .16);
    return {top: 3.2, lines: [[V(-2.9, 2.56, .92), V(-1, 2.56, .92)], [V(-1, 2.56, .92), V(1, 2.56, .92)], [V(1, 2.56, .92), V(2.9, 2.56, .92)]], door: [0, .7, -.06, .84, 1.3], walls: [[-.68, 1.9], [.68, 1.9], [-1.45, 1.0], [1.45, 1.0], [-2.1, 1.9], [2.1, 1.9]], roofs: [[-1.8, -1], [1.8, -1], [0, -1], [-.9, -2]]};
  }},
  tree: {n: "Treehouse", wall: "#ffe0c2", roof: "#2bb673", ground: "#7cc65c", make(W, R, D, G, k) {
    W.turn([[.95, 0], [.62, .3], [.5, .9], [.52, 1.6], [.7, 1.75]], "-#93643f", 0, 0, -1.2, 1, 16); for (let i = 0; i < 5; i++) { const a = i * 1.3 - .4; W.pill(.16, .6, "-#93643f", Math.sin(a) * .8, .08, -1.2 + Math.cos(a) * .8).rotation.set(PI / 2, 0, -a); }
    G.box(5, .16, 3.7, "-#c08d5c", 0, 1.76, -1, .05); for (let i = -7; i <= 7; i++) G.box(.02, .02, 3.7, "-#9a6d43", i * .33, 1.845, -1, .008); for (const s of [-1, 1]) for (const z of [.5, -2.4]) W.tube([[s * .35, .75, -1.2], [s * 1.2, 1.2, (z - 1.2) / 2], [s * 2.1, 1.72, z]], .1, "-#93643f", 0, 0, 0, 8);
    W.box(3.5, 1.65, 2.3, k.wall, 0, 2.66, -1.45, .05); for (let i = 0; i < 4; i++) W.box(3.52, .025, 2.32, shade(k.wall, .88), 0, 2.2 + i * .34, -1.45, .01); gable(W, k, 3.5, 1.05, -.35, 3.46, .1); gable(W, k, 3.5, 1.05, -2.55, 3.46, .1);
    slab(R, k, V(0, 4.55, -2.9), V(0, 4.55, .15), V(-2.2, 3.26, -2.9), V(-2.2, 3.26, .15)); slab(R, k, V(0, 4.55, .15), V(0, 4.55, -2.9), V(2.2, 3.26, .15), V(2.2, 3.26, -2.9));
    door(D, k, 0, 1.84, -.28, .8, 1.22); win(D, k, -1.12, 2.8, -.28, .6, .62); win(D, k, 1.12, 2.8, -.28, .6, .62); win(D, k, 0, 3.75, -.27, .44, .44, 0, true);
    for (const s of [-1, 1]) { D.rod(.04, .04, 1.8, "-#c08d5c", 1.6 + s * .24, .9, 1.05).rotation.x = -.16; D.box(1.2, .06, .06, "-#c08d5c", s * 1.75 - (s > 0 ? -.35 : 0), 2.3, .78, .02); } for (let i = 0; i < 6; i++) D.rod(.03, .03, .5, "-#c08d5c", 1.6, .22 + i * .29, 1.16 - i * .05, 1, 6).rotation.z = PI / 2;
    const L = [[-2.3, 4.3, -2.6, 1.15], [2.4, 4.3, -2.7, 1.1], [0, 5.3, -2.9, 1.3], [-1.5, 5.1, -3, 1.0], [1.5, 5.1, -3, 1.05], [-2.9, 3.2, -2.9, .85], [2.9, 3.2, -2.9, .85]]; L.forEach(([x, y, z, r], i) => D.ball(r, ["-#54b35c", "-#65c26b", "-#48a453"][i % 3], x, y, z, 1, 14));
    return {top: 4.8, lines: [[V(-2.2, 3.3, .26), V(0, 4.6, .28)], [V(0, 4.6, .28), V(2.2, 3.3, .26)], [V(-2.4, 1.72, .92), V(0, 1.72, .92)], [V(0, 1.72, .92), V(1.2, 1.72, .92)]], door: [0, 1.84, -.2, .8, 1.22], walls: [[-.58, 3.2], [.58, 3.2], [-1.45, 2.3], [1.45, 2.3], [-.62, 2.5], [.62, 2.5]], roofs: [[-1, -.8], [1, -.8], [0, -1.4], [-1.3, -1.9]]};
  }},
  castle: {n: "Castle", wall: "#dfe3ff", roof: "#7b5cff", ground: "#86cf62", make(W, R, D, G, k) {
    const brick = shade(k.wall, .9), r = dice(5); W.box(3.7, 2.3, 2.6, k.wall, 0, 1.15, -1.5, .04); for (let i = 0; i < 26; i++) W.box(.3, .13, .03, brick, (r() - .5) * 3.2, .3 + r() * 1.7, -.19, .015);
    for (let i = 0; i < 6; i++) for (const z of [-.3, -2.7]) W.box(.38, .36, .26, k.wall, -1.55 + i * .62, 2.45, z, .03); R.box(3.5, .08, 2.3, mix(k.wall, "#8a7fae", .35), 0, 2.28, -1.5, .03);
    for (const s of [-1, 1]) { W.rod(.86, .9, 3.2, k.wall, s * 2.2, 1.6, -.95, 1, 28); W.rod(.98, .86, .26, k.wall, s * 2.2, 3.25, -.95, 1, 28); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; W.box(.26, .24, .2, k.wall, s * 2.2 + Math.sin(a) * .88, 3.48, -.95 + Math.cos(a) * .88, .03).rotation.y = a; } R.cone(.92, 1.45, k.roof, s * 2.2, 4.2, -.95, 1, 28); R.rod(.03, .03, .5, "$#ffc531", s * 2.2, 5.1, -.95); R.poly([[0, 0], [.42, .13], [0, .26]], .02, k.door, s * 2.2, 5.06, -.95, 1, .005);
      win(D, k, s * 2.2, 2.35, -.05, .36, .55); win(D, k, s * 2.2, 1.15, -.03, .36, .55); for (let i = 0; i < 8; i++) { const a = (r() - .5) * 2, y = .3 + r() * 2.6; W.box(.24, .12, .03, brick, s * 2.2 + Math.sin(a) * .885, y, -.95 + Math.cos(a) * .885, .015).rotation.y = a; } }
    door(D, k, 0, .05, -.18, 1.05, 1.5); win(D, k, -.98, 1.5, -.18, .34, .5); win(D, k, .98, 1.5, -.18, .34, .5);
    const ring = (s) => Array.from({length: 9}, (_, i) => { const a = -1.5 + i / 8 * 3; return V(s * 2.2 + Math.sin(a) * 1.05, 3.12, -.95 + Math.cos(a) * 1.05); });
    return {top: 5.2, lines: [ring(-1), [V(-1.4, 2.32, -.1), V(0, 2.32, -.1)], [V(0, 2.32, -.1), V(1.4, 2.32, -.1)], ring(1)], door: [0, .05, -.1, 1.05, 1.5], walls: [[0, 1.95], [-2.2, 1.75], [2.2, 1.75], [-.98, .8], [.98, .8], [-2.2, .5]], roofs: [[-.9, -1.3], [.9, -1.3], [0, -1.3], [0, -2.1]]};
  }},
  moon: {n: "Moon base", wall: "#ffffff", roof: "#7b5cff", ground: "#c9c9dc", space: true, make(W, R, D, G, k) {
    const dome = (p, r, x, z, c) => p.add(new T.SphereGeometry(r, 40, 18, 0, PI * 2, 0, PI / 2), c, x, .22, z); W.rod(2.65, 2.75, .3, "-#a7a9c4", 0, .15, -1.5, 1, 40); dome(R, 2.5, 0, -1.5, k.wall); W.rod(1.32, 1.4, .3, "-#a7a9c4", 3.1, .15, -2.0, 1, 28); dome(R, 1.2, 3.1, -2.0, k.wall);
    for (const a of [-1.05, -.5, .5, 1.05]) { const pts = Array.from({length: 12}, (_, i) => { const b = i / 11 * PI / 2; return V(Math.sin(a) * Math.cos(b) * 2.52, .22 + Math.sin(b) * 2.52, -1.5 + Math.cos(a) * Math.cos(b) * 2.52); }); D.tube(pts, .035, k.roof, 0, 0, 0, 16); }
    W.box(1.35, 1.5, .9, k.wall, 0, .9, .95, .12); door(D, k, 0, .16, 1.4, .8, 1.24); for (const a of [-.78, .78]) win(D, k, Math.sin(a) * 2.3, 1.35, -1.5 + Math.cos(a) * 2.28, .72, .72, a, true); win(D, k, 0, 1.95, .62, .5, .5, 0, true);
    R.rod(.03, .04, .7, "$#cfd6ea", 0, 3.0, -1.5); R.ball(.12, "*#ff8fb0", 0, 3.4, -1.5); D.halo(0, 3.4, -1.5, "#ff8fb0", .7); const q = R.sub(3.1, 1.6, -2); q.turn([[0, 0], [.35, .1], [.5, .32], [.46, .32], [.32, .16], [0, .06]], k.roof).rotation.z = -.5; q.rod(.02, .02, .4, "$#cfd6ea", .1, .3, 0).rotation.z = -.5;
    const arc = (y, r, a0, a1) => Array.from({length: 9}, (_, i) => { const a = a0 + (a1 - a0) * i / 8; return V(Math.sin(a) * r, y, -1.5 + Math.cos(a) * r); });
    return {top: 3.4, lines: [arc(1.75, 2.16, -1.4, 0), arc(1.75, 2.16, 0, 1.4), [V(-.72, 1.66, 1.44), V(.72, 1.66, 1.44)]], door: [0, .16, 1.5, .8, 1.24], walls: [[-.55, .5], [.55, .5], [-.55, 1.3], [.55, 1.3]], roofs: [[-1, -.6], [1, -.6], [0, -1.2], [-1.4, -1.5]]};
  }},
  arches: {n: "Arch house", wall: "#ffd6a8", roof: "#d8573f", ground: "#cdbb7c", make(W, R, D, G, k) {
    const c2 = mix(k.wall, "#ffffff", .5); W.box(5.4, 1.95, 2.8, k.wall, 0, .97, -1.6, .05); W.box(5.7, .16, 3.4, c2, 0, 2.0, -1.45, .04); W.box(3.2, 1.35, 2, k.wall, 0, 2.72, -1.8, .05); W.box(3.5, .16, 2.4, c2, 0, 3.44, -1.75, .04);
    R.box(5.5, .06, 3.1, "-#e6cfa6", 0, 2.1, -1.5, .02); R.box(3.3, .06, 2.1, "-#e6cfa6", 0, 3.54, -1.75, .02);
    // a row of arches along the front
    for (const x of [-2.55, -1.55, -.62, .62, 1.55, 2.55]) { W.rod(.09, .11, 1.35, c2, x, .72, .16); W.box(.28, .12, .28, c2, x, 1.42, .16, .03); W.box(.28, .12, .28, c2, x, .08, .16, .03); }
    for (const [x, r] of [[-2.05, .42], [-1.08, .4], [0, .55], [1.08, .4], [2.05, .42]]) { const s = new T.Shape(), w = r + .09; s.moveTo(-w, .5); s.lineTo(-w, 0); s.lineTo(-r, 0); const n = 5; for (let i = 0; i < n; i++) { const a = PI - i / n * PI, b = PI - (i + 1) / n * PI, m = (a + b) / 2; s.quadraticCurveTo(Math.cos(m) * r * 1.06, Math.sin(m) * r * .98 * .85, Math.cos(b) * r, Math.sin(b) * r * .85); } s.lineTo(w, 0); s.lineTo(w, .5); s.lineTo(-w, .5); W.flat(s, .16, c2, x, 1.46, .16, 1, .01); }
    door(D, k, 0, .05, -.18, .9, 1.36); win(D, k, -1.55, 1.0, -.18, .62, .74); win(D, k, 1.55, 1.0, -.18, .62, .74); for (const x of [-.95, 0, .95]) win(D, k, x, 2.8, -.78, .5, .7);
    for (let i = 0; i < 19; i++) { D.rod(.035, .035, .34, c2, -2.7 + i * .3, 2.26, .2, 1, 6); } D.box(5.6, .07, .1, k.roof, 0, 2.46, .2, .03);
    for (const s of [-1, 1]) { R.rod(.3, .22, .34, k.roof, s * 2.2, 2.3, -1.9, 1, 18); R.ball(.4, "-#4fae5c", s * 2.2, 2.75, -1.9, [1, .9, 1], 14); for (let i = 0; i < 7; i++) R.ball(.06, "#ff7ab8", s * 2.2 + Math.sin(i * 2.4) * .33, 2.62 + (i % 3) * .16, -1.9 + Math.cos(i * 2.4) * .33, 1, 7); } R.box(1.1, .1, .8, k.roof, 0, 3.66, -1.6, .04);
    return {top: 3.9, lines: [[V(-2.8, 1.96, .34), V(-.9, 1.96, .34)], [V(-.9, 1.96, .34), V(.9, 1.96, .34)], [V(.9, 1.96, .34), V(2.8, 1.96, .34)], [V(-1.75, 3.4, -.5), V(0, 3.4, -.5)], [V(0, 3.4, -.5), V(1.75, 3.4, -.5)]], door: [0, .05, -.08, .9, 1.36], walls: [[-.47, 2.6], [.47, 2.6], [-2.4, 1.1], [2.4, 1.1], [-.85, .9], [.85, .9]], roofs: [[-2.2, -.6], [2.2, -.6], [-.9, -1.6], [.9, -1.6]]};
  }},
  ginger: {n: "Gingerbread", wall: "#c98446", roof: "#a8622f", ground: "#ffe3ef", sweet: true, make(W, R, D, G, k) {
    const ice = "#ffffff", RB = ["#ff5c7a", "#ff9a3d", "#ffd23f", "#3ccf7e", "#2fa8ee", "#8a63ff"], bump = (p, a, b, n, r = .085, c = ice) => { for (let i = 0; i <= n; i++) p.ball(r, c, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, a.z + (b.z - a.z) * i / n, [1, .8, 1], 9); };
    W.box(4.2, 2.1, 2.8, "-" + k.wall, 0, 1.05, -1.5, .06); for (const z of [-.12, -2.88]) gable(W, {wall: "-" + k.wall}, 4.2, 1.9, z, 2.08, .12);
    const q = {...k, roof: "-" + k.roof}, e = 2.5; const S1 = (s) => { const g = s < 0 ? [V(0, 4.1, -3.15), V(0, 4.1, .3)] : [V(0, 4.1, .3), V(0, 4.1, -3.15)]; slab(R, {roof: k.roof}, g[0], g[1], V(s * e, 1.85, g[0].z), V(s * e, 1.85, g[1].z), .16); }; S1(-1); S1(1);
    for (const s of [-1, 1]) { bump(R, V(0, 4.22, .34), V(s * e, 1.92, .34), 20); bump(W, V(s * 2.1, .08, -.06), V(s * 2.1, 1.9, -.06), 12, .06); bump(R, V(s * (e + .03), 1.9, .3), V(s * (e + .03), 1.9, -3.1), 16, .08); for (let i = 0; i < 9; i++) R.ball(.07, "~" + RB[(i + (s > 0 ? 2 : 0)) % 6], s * (.28 + i * .27), 4.02 - i * .243, .44, 1, 9); }
    bump(R, V(0, 4.26, .3), V(0, 4.26, -3.1), 14, .1); door(D, {...k, door: k.door, trim: ice}, 0, .05, -.1, .9, 1.4); win(D, {...k, trim: ice}, -1.3, 1.15, -.08, .62, .66); win(D, {...k, trim: ice}, 1.3, 1.15, -.08, .62, .66); win(D, {...k, trim: ice}, 0, 2.7, .0, .52, .52, 0, true);
    for (const s of [-1, 1]) { const c = D.sub(s * 2.75, 0, .9); c.rod(.05, .05, 1.2, "-#ffffff", 0, .6, 0); c.rod(.42, .42, .12, "~" + (s > 0 ? "#ff7ab8" : "#7fd0ff"), 0, 1.5, 0, 1, 28).rotation.x = PI / 2; c.tube(Array.from({length: 26}, (_, i) => { const a = i / 25 * PI * 4.6, r = .03 + i / 25 * .36; return [Math.cos(a) * r, 1.5 + Math.sin(a) * r, .07]; }), .035, "#ffffff", 0, 0, 0, 50); }
    for (const [x, z, c] of [[-1.75, .35, "#ff5c7a"], [-1.0, .3, "#3ccf7e"], [1.0, .3, "#ffd23f"], [1.75, .35, "#8a63ff"]]) D.turn([[.24, 0], [.24, .1], [.18, .32], [.09, .4], [0, .42]], "~" + c, x, 0, z);
    if (k.chimney) { R.box(.46, 1.2, .46, "-" + shade(k.wall, .9), -1.25, 3.6, -1.9, .04); R.ball(1, ice, -1.25, 4.22, -1.9, [.36, .16, .36], 14); }
    return {top: 4.3, lines: [[V(-2.5, 1.72, .5), V(-1.25, 2.86, .52)], [V(-1.25, 2.86, .52), V(0, 4.0, .54)], [V(0, 4.0, .54), V(1.25, 2.86, .52)], [V(1.25, 2.86, .52), V(2.5, 1.72, .5)]], door: [0, .05, -.02, .9, 1.4], walls: [[-.7, 1.9], [.7, 1.9], [-1.9, .5], [1.9, .5], [-.62, 2.55], [.62, 2.55], [0, 3.35], [-1.75, 1.85], [1.75, 1.85]], roofs: [[-1, -.6], [1, -.6], [-1.7, -1.1], [1.7, -1.1], [-.6, -1.7], [.6, -1.7]]};
  }},
};
export const HOME_ORDER = ["cottage", "ginger", "arches", "beach", "tree", "castle", "moon"];

/* the whole outside: ground, house, garden bits. Everything a decoration can stand on or hang from is in `on`. */
export function makeHome(id, look, sky) {
  const def = HOMES[id] || HOMES.cottage, g = new T.Group(), k = {wall: look.wall || def.wall, roof: look.roof || def.roof, door: look.door || "#7b5cff", trim: "#fffaf2", night: sky.night, snow: sky.snow && !def.space, chimney: true};
  const sides = {}, mk = (s) => { const q = new T.Group(); q.userData = {s, halos: []}; g.add(q); return sides[s] = new Pen(q); }, G = mk("g"), W = mk("w"), R = mk("r"), D = mk("d");
  const info = def.make(W, R, D, G, k), land = k.snow ? "-#f4f8ff" : "-" + (sky.night ? mix(def.ground, "#6f7fae", .18) : def.ground);
  G.turn([[0, -.9], [5.4, -.8], [6.9, -.42], [7.15, -.12], [6.9, 0], [0, 0]], land, 0, 0, .2, [1, 1, .82], 56); G.turn([[0, -1.5], [4.6, -1.3], [6.4, -.75], [6.85, -.42]], "-#b98d63", 0, 0, .2, [1, 1, .82], 40);
  const r = dice(id.length * 7 + 3); // path stones, bushes, a fence at the back
  if (!def.space) {
    for (let i = 0; i < 7; i++) G.rod(.36 - r() * .08, .4, .05, k.snow ? "-#dfe6f2" : "-#e6d8c3", (i % 2 ? .2 : -.2) + (r() - .5) * .12, -.009, (info.door[1] > 1 ? 1.6 : info.door[1] > .5 ? 2.5 : 1.15) + i * .55, [1, 1, .72], 12);
    const leaf = k.snow ? ["-#e9f1ff", "-#7fb79a"] : id === "beach" ? ["-#7fcf8f", "-#57b06d"] : ["-#5cb85f", "-#49a553"]; for (const [x, z, s] of [[-5.3, -1.6, .75], [-5.9, .4, .5], [5.5, -.6, .55], [-4.7, -3, .9], [5.2, -2.9, .8]]) { if (id === "beach" && x > 5) continue; D.ball(s, leaf[1], x, s * .55, z, [1, .85, 1], 12); D.ball(s * .7, leaf[0], x + s * .4, s * .95, z + s * .2, [1, .8, 1], 12); }
    for (let i = -7; i <= 7; i++) { const a = i / 7 * 1.12, x = Math.sin(a) * 6.45, z = .1 - Math.cos(a) * 5.0; D.box(.2, .7, .08, k.trim, x, .33, z, .04).rotation.y = -a; } 
    if (id === "beach") { G.add(new T.RingGeometry(6.4, 13, 48, 1), "~#4fc3ea", 0, -.35, .2).rotation.x = -PI / 2; }
  } else for (const [x, z, s] of [[-4.4, 1.6, .7], [4.8, 1.2, .5], [-5.2, -1.2, .5], [2.9, 3.2, .35], [-2, 3.7, .3]]) { G.ring(s, .09, "-#b2b2c9", x, .01, z, [1, 1, .6]).rotation.x = PI / 2; G.rod(s * .95, s * .95, .02, "-#b9b9cf", x, .0, z); }
  if (k.snow) { for (const [x, z, s] of [[-4.2, 2.6, .6], [4.4, 2.4, .7], [0, -4, 1.2], [3.8, -3.2, .8]]) G.ball(s, "-#ffffff", x, -.12, z, [1.5, .5, 1], 14); const b = info.lines.slice(0, 4); for (const l of b) D.tube(l.length > 2 ? l.map((p) => p.clone().add(V(0, .16, -.06))) : [l[0].clone().add(V(0, .15, -.06)), l[0].clone().lerp(l[1], .5).add(V(0, .17, -.06)), l[1].clone().add(V(0, .15, -.06))], .1, "-#ffffff", 0, 0, 0, 10); }
  for (const s in sides) pack(sides[s].g); return {g, info, def, on: [sides.g.g, sides.w.g, sides.r.g], halos: [D.g, R.g]};
}

/* the party room inside */
export function makeRoom(id, look, sky) {
  const def = HOMES[id] || HOMES.cottage, g = new T.Group(), k = {trim: "#fffaf2", night: sky.night || def.space, door: look.door || "#7b5cff"}, wall = look.in || mix(look.wall || def.wall, "#ffffff", .15), wood = id === "castle" ? "-#b9b4cf" : id === "moon" ? "-#cfd3e6" : "-#d8a873", roof = look.roof || def.roof;
  const sides = {}, mk = (s) => { const q = new T.Group(); q.userData = {s, halos: []}; g.add(q); return sides[s] = new Pen(q); }, G = mk("g"), W = mk("w"), D = mk("d");
  G.box(8.4, .3, 6.4, wood, 0, -.15, -.3, .04); for (let i = -9; i <= 9; i++) G.box(.018, .012, 6.3, shade(wood.slice(1), .82), i * .44, .002, -.3, .005);
  W.box(8.4, 3.9, .24, "-" + wall, 0, 1.95, -3.4, .02); for (const s of [-1, 1]) W.box(.24, 3.9, 6.2, "-" + shade(wall, .95), s * 4.2, 1.95, -.4, .02);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) W.ball(.045, "-" + shade(wall, .87), -3.7 + i * .93, .95 + j * .62, -3.275, [1, 1, .1], 8);
  D.box(8.3, .3, .1, k.trim, 0, .16, -3.24, .03); for (const s of [-1, 1]) D.box(.1, .3, 6.1, k.trim, s * 4.05, .16, -.4, .03); D.box(8.4, .14, .3, roof, 0, 3.86, -3.3, .04); for (const s of [-1, 1]) D.box(.3, .14, 6.2, roof, s * 4.15, 3.86, -.4, .04);
  if (id === "moon") win(D, {...k, night: false}, -1.9, 2.1, -3.22, 1.4, 1.4, 0, true); else win(D, {...k, night: false}, -1.9, 2.05, -3.24, 1.3, 1.35);
  if (k.night) { if (id !== "moon") D.box(1.2, 1.22, .03, "*#26337a", -1.9, 2.05, -3.19, .01); else D.rod(.66, .66, .02, "*#26337a", -1.9, 2.1, -3.18, 1, 28).rotation.x = PI / 2; for (const [x, y] of [[-2.3, 2.45], [-1.6, 2.55], [-2.1, 1.75], [-1.5, 1.95]]) D.ball(.022, "*#fff6d0", x, y, -3.16, 1, 6); }
  // a hearth with a shelf, warm at night
  const h = D.sub(1.75, 0, -3.05); h.box(1.9, 1.35, .5, "-#f1dfcf", 0, .67, 0, .05); h.box(1.1, .82, .1, "-#4a3345", 0, .46, .24, .04); for (const s of [-1, 0, 1]) h.pill(.07, .5, "-#8a5b36", s * .16, .14, .34).rotation.z = PI / 2 + s * .4; for (const [x, s] of [[-.16, .85], [0, 1.3], [.17, .95]]) { h.ball(1, "*#ff9d3a", x, .32 * s, .33, [.1 * s, .2 * s, .05], 10); h.ball(1, "*#ffe08a", x, .27 * s, .37, [.055 * s, .12 * s, .04], 8); } h.halo(0, .45, .55, "#ff9a4a", 1.9);
  G.box(2.2, .13, .72, "-#b9845a", 1.75, 1.42, -2.95, .04);
  // a long low table and a rug
  const t = G.sub(-1.75, 0, -1.55); t.box(2.5, .12, 1.15, "-#e9bd86", 0, .78, 0, .05); for (const x of [-1, 1]) for (const z of [-.4, .4]) t.rod(.07, .05, .74, "-#c9945f", x, .38, z);
  D.rod(1.9, 1.9, .03, "-" + roof, .3, .012, .75, [1, 1, .62], 40).castShadow = false; D.rod(1.65, 1.65, .032, "-" + mix(roof, "#ffffff", .72), .3, .014, .75, [1, 1, .62], 40);
  for (const s in sides) pack(sides[s].g);
  const line = [[V(-4, 3.55, -3.15), V(-1.4, 3.55, -3.15)], [V(-1.4, 3.55, -3.15), V(1.4, 3.55, -3.15)], [V(1.4, 3.55, -3.15), V(4, 3.55, -3.15)]];
  return {g, def, info: {top: 3.9, lines: line, door: [-1.9, 1.36, -3.14, 1.3, 1.36, 1], walls: [[.05, 2.4], [1.75, 2.5], [3.3, 2.2], [-3.4, 2.3], [.9, 2.9], [2.6, 2.9], [-3.1, 3.1]], roofs: []}, on: [sides.g.g, sides.w.g], halos: [D.g], table: [[-2.4, -1.5], [-1.1, -1.5], [-1.75, -1.3], [-2.7, -1.8], [-.85, -1.85]]};
}

/* the present shop: shelves, a counter and the present maker with its big button */
export function makeShop(pal) {
  const g = new T.Group(); g.userData.halos = []; const p = new Pen(g), [a, b, c, d] = pal;
  p.box(9.4, .3, 6, "-#eec795", 0, -.15, 0, .04); for (let i = -10; i <= 10; i++) p.box(.018, .012, 6, "-#cf9f68", i * .45, .002, 0, .005); p.box(9.4, 5, .24, "-" + mix(b, "#ffffff", .66), 0, 2.5, -2.4, .02);
  for (let i = 0; i < 12; i++) p.box(.38, 5, .02, "-" + mix(b, "#ffffff", .78), -4.3 + i * .78, 2.5, -2.27, .008);
  // shelves full of wrapped boxes
  const r = dice(17); for (const y of [1.1, 2.3, 3.4]) for (const s of [-1, 1]) { p.box(2.5, .12, .7, "-#c88f5a", s * 3.15, y, -1.95, .04); let x = s * 3.15 - 1.02; for (let i = 0; i < 4; i++) { const w = .36 + r() * .2, h = .3 + r() * .38, e = pal[Math.floor(r() * 4)], f = r() > .5 ? "#fffaf0" : pal[Math.floor(r() * 4)]; const q = p.sub(x + w / 2, y + .06, -1.95 + (r() - .5) * .1); q.box(w, h, .4, e, 0, h / 2, 0, .03); q.box(w * .2, h + .012, .412, f, 0, h / 2, 0, .02); for (const z of [-1, 1]) q.ball(1, f, z * .07, h + .05, 0, [.075, .05, .04], 8); x += w + .1; } }
  // stripy awning and little lights
  for (let i = 0; i < 16; i++) { const e = i % 2 ? "=#fffaf0" : "=" + a, o = p.box(.59, .05, 1.1, e, -4.42 + i * .59, 4.55, -1.6, .02); o.rotation.x = .5; p.rod(.29, .29, .05, e, -4.42 + i * .59, 4.27, -1.12, 1, 14).rotation.x = PI / 2; }
  for (let i = 0; i < 13; i++) { const x = -4.2 + i * .7, y = 3.98 - .14 * Math.sin(i / 12 * PI * 3) ** 2; p.ball(.07, "*" + pal[i % 4], x, y, -1.05, 1, 10); p.halo(x, y, -1.05, pal[i % 4], .55); }
  // the counter
  p.box(4.6, .95, 1.5, "-" + c, 0, .47, 0, .08); p.box(4.9, .14, 1.75, "-#fff3df", 0, 1.0, 0, .05); for (let i = 0; i < 5; i++) p.flat("star", .04, "-" + mix(c, "#ffffff", .4), -1.8 + i * .9, .5, .78, .2, .03);
  // the present maker
  const m = p.part("maker", -.75, 1.07, -.1); m.box(1.9, 1.75, 1.05, a, 0, .9, 0, .16); m.box(2.0, .18, 1.12, d, 0, .1, 0, .07); m.box(1.5, .7, .06, "~" + mix(b, "#26337a", .55), 0, 1.24, .53, .05); m.rod(.32, .4, .3, d, 0, 1.9, 0, 1, 20); m.turn([[0, 0], [.3, .1], [.42, .35], [.36, .36], [.24, .16], [0, .08]], b, 0, 2.0, 0);
  for (let i = 0; i < 5; i++) { m.ball(.06, "*" + pal[i % 4], -.6 + i * .3, 1.72, .5, 1, 10); m.halo(-.6 + i * .3, 1.72, .5, pal[i % 4], .4); } m.box(.9, .62, .1, "-#4a3345", 0, .46, .5, .05); for (let i = 0; i < 5; i++) m.box(.15, .5, .04, "=" + (i % 2 ? "#fffaf0" : a), -.32 + i * .16, .5, .57, .01);
  const gears = m.part("gears", 0, 1.24, .58); for (const [x, s, e] of [[-.42, .2, d], [0, .24, "#fffaf0"], [.44, .19, b]]) { const q = gears.part("gear", x, 0, 0); q.rod(s, s, .05, e, 0, 0, 0, 1, 20).rotation.x = PI / 2; for (let i = 0; i < 8; i++) { const w = i / 8 * PI * 2; q.box(.07, .07, .05, e, Math.cos(w) * s, Math.sin(w) * s, 0, .015).rotation.z = w; } q.rod(.05, .05, .07, "-#4a3345", 0, 0, .01).rotation.x = PI / 2; }
  // the big button, on its own stand so little hands find it
  p.box(1.0, .5, .95, "-#fffaf0", 1.45, 1.3, .12, .1); p.rod(.42, .44, .1, "$#ffc531", 1.45, 1.6, .12, 1, 28); const bt = p.part("button", 1.45, 1.63, .12); bt.turn([[0, .24], [.2, .22], [.32, .13], [.35, 0], [0, 0]], "~#f0364f", 0, 0, 0, 1, 28); bt.halo(0, .2, .1, "#ff7f8f", 1.1);
  pack(g); return {g, info: {}, on: []};
}
