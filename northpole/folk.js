/* The North Pole's people: Santa, Mrs. Claus, elves and reindeer, all our own designs, and the costumes that turn anybody into one of them.
   dress(figure, role, look) puts a costume on any Figure from dressup/people.js. One unit is a metre, feet at the origin, facing +z. */
import {T, Pen, pack, mix, shade} from "../celebrations/build.js";
import {makePerson, newPiece, slotOf} from "../dressup/people.js";
import {wrap, row} from "../dressup/cloth.js";
import {sculpt, egg, limb, both} from "../animals/sculpt.js";

const PI = Math.PI, TAU = PI * 2, S = Math.sin, C = Math.cos, FUR = "-#fffaf2", GOLD = "$#ffc531", clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/* a horn, a curly hat, a tail: a round tube that gets thinner along a line of points */
export function taper(pts, rad, n = 18, m = 12) {
  const cv = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), F = cv.computeFrenetFrames(n), P = [], N = [], I = [], W = m + 1, v = new T.Vector3();
  for (let i = 0; i <= n; i++) { const o = cv.getPointAt(i / n), r = rad(i / n); for (let j = 0; j <= m; j++) { const a = j / m * TAU; v.copy(F.normals[i]).multiplyScalar(C(a)).addScaledVector(F.binormals[i], S(a)); P.push(o.x + v.x * r, o.y + v.y * r, o.z + v.z * r); N.push(v.x, v.y, v.z); if (i < n && j < m) { const q = i * W + j; I.push(q, q + 1, q + W, q + 1, q + W + 1, q + W); } } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
/* fluffy trim: one soft lumpy roll */
export function furRoll(rx, rz, r, n = 36, m = 9) {
  const P = [], I = [], W = m + 1, w = Math.max(3, Math.round(n / 6)); for (let i = 0; i <= n; i++) { const a = i / n * TAU; for (let j = 0; j <= m; j++) { const b = j / m * TAU, q = r * (1 + .07 * S(a * w + b * 2) + .06 * S(a * (w + 4) - b * 3 + 1)), k = C(b) * q; P.push(S(a) * (rx + k), S(b) * q, C(a) * (rz + k)); if (i < n && j < m) { const o = i * W + j; I.push(o, o + W, o + 1, o + W, o + W + 1, o + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal, V = new T.Vector3(), U = new T.Vector3(), same = (a, b) => { V.fromBufferAttribute(N, a).add(U.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, V.x, V.y, V.z); N.setXYZ(b, V.x, V.y, V.z); }; for (let i = 0; i <= n; i++) same(i * W, i * W + m); for (let j = 0; j <= m; j++) same(j, n * W + j); return g;
}
const fluffRing = (p, rx, rz, y, r, n = 20, z = 0, c = FUR) => p.add(furRoll(rx, rz, r, Math.max(20, Math.round(n * 2))), c, 0, y, z);
const bell = (p, x, y, z, r) => { p.ball(r, GOLD, x, y, z, 1, 10); p.box(r * 1.1, r * .22, r * .3, "-#6b4a12", x, y - r * .25, z + r * .82, r * .08); };

/* ---------- the costumes */
export const ROLES = [["me", "Myself"], ["elf", "Elf"], ["santa", "Santa"], ["mrs", "Mrs. Claus"]];
export const LOOKS = {me: {c: "#1fa6e0", c2: "#ffffff", p: "stars"}, elf: {c: "#2bb673", c2: "#e8392f", p: "plain"}, santa: {c: "#d8283a", c2: "#ffc531", p: "plain", beard: 1}, mrs: {c: "#b3295f", c2: "#ffc531", p: "hearts"}};
const wearOf = (role, L) => {
  const w = {}, add = (k, id, c, c2, p) => { const q = newPiece(k, id); q.c = c; q.c2 = c2; q.p = p; w[slotOf(k, id)] = q; };
  if (role === "me") { add("top", "hoodie", L.c, L.c2, L.p); add("bottom", "leggings", shade(L.c, .6), L.c2, "plain"); add("shoes", "snow", L.c2 === "#ffffff" ? "#ffc531" : L.c2, "#ffffff", "plain"); add("hat", "beanie", L.c, L.c2, "zigzag"); add("extra", "scarf", L.c2 === "#ffffff" ? "#ff7ab8" : L.c2, "#ffffff", "stripes"); }
  if (role === "elf") { add("top", "jumper", L.c, L.c, L.p); w.top.c2 = L.p === "plain" ? L.c : mix(L.c, "#ffffff", .6); add("bottom", "leggings", L.c2, "#ffffff", "stripes"); }
  if (role === "santa") { add("top", "jumper", L.c, L.c, L.p); w.top.c2 = L.p === "plain" ? L.c : mix(L.c, "#ffffff", .5); add("bottom", "leggings", L.c, L.c, "plain"); add("shoes", "wellies", "#3a2c46", "#2b2136", "plain"); }
  if (role === "mrs") { add("dress", "cosy", L.c, L.c, L.p); w.dress.c2 = L.p === "plain" ? L.c : mix(L.c, "#ffffff", .55); add("bottom", "leggings", "#ffffff", "#ffffff", "plain"); add("shoes", "wellies", "#7a4a2d", GOLD.slice(1), "plain"); }
  return w;
};
/* the hat: a curly cone with a fluffy brim. tip is a bell, a star or a pompom */
function hat(p, c, {tip = "star", trim = FUR, lean = 1, tall = 1, brim = 1, band} = {}) {
  p.add(wrap([[.62, 1.42], [.84, 1.2], [1.05, .88], [1.17, .56], [1.2, .28]], {n: 28, zs: .98}), c); const q = [[0, 1.12, 0], [.02, 1.62 * tall, -.04], [.22 * lean, 1.98 * tall, -.1], [.62 * lean, 2.06 * tall, -.08], [.88 * lean, 1.78 * tall, .02]];
  p.add(taper(q, (t) => .82 * Math.pow(1 - t, .72) + .1, 18, 16), c); const e = q[4];
  if (band) p.add(wrap([[1.13, .8], [1.21, .66], [1.23, .5]], {n: 30, zs: .98}), band);
  if (brim) p.add(furRoll(1.17, 1.15, .2, 48, 10), trim, 0, .36, 0);
  if (tip === "star") { p.halo(e[0], e[1] - .1, e[2], "#ffd75a", .5); p.star(.24, GOLD, e[0], e[1] - .16, e[2] + .04).rotation.z = .3; } else if (tip === "bell") bell(p, e[0], e[1] - .14, e[2], .2); else p.ball(.24, trim, e[0], e[1] - .1, e[2], 1, 12);
}
/* a curly beard made of rounded locks, joined to a moustache */
function beard(p, c = "-#fffdf8") {
  const L = [[-.8, -.3, .4, .22, -.3], [.8, -.3, .4, .22, .3], [-.72, -.6, .56, .27, -.2], [.72, -.6, .56, .27, .2], [-.48, -.86, .76, .3, -.12], [.48, -.86, .76, .3, .12], [0, -.98, .84, .34, 0], [-.26, -1.2, .8, .28, 0], [.26, -1.2, .8, .28, 0], [0, -1.42, .8, .25, 0]];
  for (const [x, y, z, r, t] of L) p.ball(1, c, x, y, z, [r, r * 1.08, r * .85], 12).rotation.z = t;
  p.add(taper([[0, -1.5, .84], [.05, -1.72, .88], [.2, -1.76, .92], [.24, -1.62, .95], [.14, -1.58, .96]], (t) => .15 * (1 - t) + .045, 12, 8), c);
  for (const k of [-1, 1]) { p.add(taper([[0, -.34, 1.02], [k * .22, -.36, 1.05], [k * .46, -.42, .95], [k * .66, -.3, .8], [k * .62, -.18, .8]], (t) => .115 * S(.5 + t * 2.3) + .035, 12, 8), "-#ffffff"); }
}
const JOINT = ["head", "chest", "skirt", "armL", "armR", "elbowL", "elbowR", "handL", "handR", "footL", "footR", "kneeL", "kneeR"];
export function undress(f) { for (const g of f.cos || []) { g.parent && g.parent.remove(g); g.traverse((o) => o.isMesh && o.geometry.dispose()); } f.cos = []; }
/* turn anyone into someone. f: a Figure. role: me, elf, santa, mrs. L: {c, c2, p, beard} */
export function dress(f, role, L = LOOKS[role]) {
  undress(f); const wear = wearOf(role, L), hide = role !== "me" && !(role === "mrs" && f.spec.age > 40); if (hide) wear.hat = newPiece("hat", "beanie"); f.set({...f.spec, wear, dressed: 1}); if (hide && f.worn.hat) for (const g of f.worn.hat.groups) g.visible = false; const d = f.d, u = d.tr, H = {}, on = (j) => { if (!H[j]) { const g = new T.Group(); H[j] = new Pen(g); } return H[j]; }, R = (t) => d.bodyR(t), kid = (f.spec.t || "kid") === "kid" || f.spec.t === "robot" ? 1 : 0;
  const zs = (y) => d.zAt(y / d.Th), cuffs = (c, r = .13, fur = FUR) => { for (const s of ["L", "R"]) { const e = on("elbow" + s), q = d.armR + u * .12; fluffRing(e, q, q, -d.armB * .8, u * r, 11, 0, fur); const h = on("hand" + s); h.ball(1, c, 0, -d.armR * .35, 0, [d.armR * 1.24, d.armR * 1.45, d.armR * 1.35], 12); h.ball(d.armR * .72, c, (s === "L" ? 1 : -1) * d.armR * .5, -d.armR * .1, d.armR * .95, 1, 9); } };
  if (role === "elf") {
    const h = on("head"), c = "-" + L.c, skin = f.spec.c || "#f1c39b"; hat(h, c, {tip: "bell", brim: 0, band: "-" + L.c2, lean: 1.15, tall: 1.12});
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; h.cone(.19, .34, "-" + L.c2, S(a) * 1.2, .44, C(a) * 1.17, [1, 1, .5], 5).rotation.set(PI, a, 0, "YXZ"); }
    if (kid) for (const k of [-1, 1]) { const e = h.add(taper([[k * .9, -.1, .02], [k * 1.18, 0, -.03], [k * 1.52, .24, -.1]], (t) => .2 * (1 - t) + .012, 10, 9), skin); e.scale.z = .75; h.add(taper([[k * .98, -.08, .1], [k * 1.2, .02, .06], [k * 1.4, .15, .0]], (t) => .1 * (1 - t) + .008, 8, 7), mix(skin, "#ff7a7a", .35)); }
    // a pointed leaf collar with bells, and a jagged tunic
    const b = on("chest"); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = R(.9) + u * .24; b.ball(1, "-" + L.c2, S(a) * r * .82, d.Th * .93, C(a) * r * .8 * d.zs, [u * .34, u * .1, u * .34], 8).rotation.set(C(a) * .5, 0, -S(a) * .5); bell(b, S(a) * r * 1.16, d.Th * .85, C(a) * r * 1.12 * d.zs, u * .085); }
    const k = on("skirt"), y0 = d.Th * .4, n = 10; k.add(wrap([[R(.42) + u * .17, y0], [R(.2) + u * .3, y0 - d.Th * .24], [R(.2) + u * .5, y0 - d.Th * .5]], {n: 40, zs: .92}), "=" + L.c); for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, r = R(.2) + u * .53; k.cone(u * .36, u * .55, "-" + L.c, S(a) * r, y0 - d.Th * .5 - u * .2, C(a) * r * .92, [1, 1, .3], 4).rotation.set(PI, a, 0, "YXZ"); bell(k, S(a) * (r + u * .02), y0 - d.Th * .5 - u * .5, C(a) * (r + u * .02) * .92, u * .07); }
    const bl = b.ring(R(.42) + u * .2, u * .085, "-#6b4128", 0, y0, 0, [1, d.zAt(.42), 1.6], 30); bl.rotation.x = PI / 2; b.box(u * .5, u * .4, u * .1, GOLD, 0, y0, (R(.42) + u * .27) * d.zAt(.42), u * .06);
    for (const s of ["L", "R"]) { const q = on("foot" + s), r = d.legR; q.ball(1, "-" + L.c, 0, r * .3, r * .5, [r * 1.12, r * .85, r * 1.75], 14); q.add(taper([[0, r * .2, r * 1.5], [0, r * .25, r * 2.5], [0, r * .9, r * 3], [0, r * 1.45, r * 2.7], [0, r * 1.3, r * 2.35]], (t) => r * (.78 * (1 - t) + .1), 14, 10), "-" + L.c); bell(q, 0, r * 1.2, r * 2.25, r * .28); fluffRing(on("knee" + s), r * 1.02, r * 1.02, -d.legB * .82, r * .26, 9, 0, "-" + L.c2); }
    cuffs("-" + L.c2, .1, "-" + L.c2);
  }
  if (role === "santa") {
    const c = "-" + L.c, h = on("head"); hat(h, c, {tip: "star", lean: 1}); if (L.beard) beard(h);
    const b = on("chest"), grown = d.age > 15 ? 1 : .55, bel = (t) => u * (.24 + .62 * grown * Math.exp(-Math.pow((t - .32) / .3, 2)));
    b.add(wrap(row(12, (i) => { const t = 1 - i * 1.06; return [R(t) + bel(t) * .8, t * d.Th, 0, bel(t) * .22, d.zAt(t) + .06]; }), {n: 34}), c);
    const k = on("skirt"), r0 = R(-.02) + bel(-.02) * .8, len = d.L * .34; k.add(wrap([[r0 - u * .02, 0, 0, bel(0) * .2], [r0 + u * .12, -len * .5, 0, u * .06], [r0 + u * .24, -len, 0, u * .02]], {n: 34, zs: .92}), "=" + L.c); fluffRing(k, r0 + u * .25, (r0 + u * .25) * .92, -len, u * .19, 22);
    fluffRing(b, R(.95) + u * .22, (R(.95) + u * .22) * d.zs, d.Th * .98, u * .2, 14); const zf = (t) => (R(t) + bel(t) * .8) * (d.zAt(t) + .06) + bel(t) * .22;
    for (let i = 0; i < 22; i++) { const t = .92 - i * .045; b.ball(1, FUR, (i % 2 - .5) * u * .03, t * d.Th, zf(t) - u * .05, [u * (.17 + (i % 3) * .012), u * .13, u * .12], 8); } for (const t of [.78, .56]) for (const s of [-1, 1]) { b.ball(u * .1, GOLD, s * u * .34, t * d.Th, zf(t) - u * .04, 1, 9); }
    const t = .3, r = R(t) + bel(t) * .8 + u * .03, bl = b.ring(r, u * .13, "-#3a2c46", 0, t * d.Th, bel(t) * .22, [1, d.zAt(t) + .06, 1.3], 36); bl.rotation.x = PI / 2; b.star(u * .4, GOLD, 0, t * d.Th, zf(t) + u * .12); b.star(u * .2, "-#3a2c46", 0, t * d.Th, zf(t) + u * .2);
    // snowflakes stitched round the hem
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .5, rr = r0 + u * .17; for (let j = 0; j < 3; j++) { const q = k.box(u * .3, u * .035, u * .03, GOLD, S(a) * rr, -len * .55, C(a) * rr * .92, .002); q.rotation.set(0, a, j * PI / 3, "YXZ"); } }
    cuffs("-#2f7a55", .15); for (const s of ["L", "R"]) fluffRing(on("knee" + s), d.legR * 1.2, d.legR * 1.2, -d.legB * .3, u * .15, 10);
  }
  if (role === "mrs") {
    const h = on("head"), old = d.age > 40; if (old) { const w = "-#f4f1f8"; h.ball(.46, w, 0, 1.12, -.2, [1, .88, 1], 18); h.add(taper([[-.3, 1.0, .12], [0, 1.36, .22], [.34, 1.18, .02], [.2, .9, -.5], [-.3, 1, -.52], [-.42, 1.2, -.1]], () => .1, 18, 8), "-#ffffff"); }
    else hat(h, "-" + L.c, {tip: "pom", lean: .4, tall: .8});
    // flying goggles pushed up on her forehead: she looks after the sleigh
    const gx = old ? .7 : .52, gz = old ? .9 : 1.28; for (const s of [-1, 1]) { const q = h.sub(s * .34, gx, gz, 1, s * .3); q.g.rotation.x = -.5; q.ring(.23, .07, GOLD, 0, 0, 0, 1, 20); q.rod(.2, .2, .05, "~#8fe3ff", 0, 0, -.01, 1, 18).rotation.x = PI / 2; } const st = h.ring(old ? 1.0 : 1.24, .055, "-#7a4a2d", 0, gx - .02, old ? -.06 : 0, [1, .98, 1.4], 30); st.rotation.x = PI / 2 - (old ? .08 : 0);
    if (old) for (const s of [-1, 1]) { const q = h.sub(s * .36, -.08, 1.02, 1, s * .32); q.ring(.23, .026, GOLD, 0, 0, 0, 1, 22); } if (old) h.add(taper([[-.14, -.02, 1.07], [0, .03, 1.09], [.14, -.02, 1.07]], () => .026, 6, 6), GOLD);
    if (!old || 1) { h.ball(.07, "~#e8392f", .6, old ? .92 : .5, old ? .66 : 1.12, 1, 8); h.ball(.07, "~#e8392f", .73, old ? .86 : .46, old ? .56 : 1.04, 1, 8); for (const [x, t] of [[.5, .9], [.86, -.7]]) h.ball(1, "-#2f9e5a", x, old ? .9 : .48, old ? .62 : 1.06, [.17, .075, .05], 8).rotation.z = t; }
    const b = on("chest"); fluffRing(b, R(.95) + u * .16, (R(.95) + u * .16) * d.zs, d.Th * .97, u * .17, 14); b.gem(u * .17, "~#6fe0ff", 0, d.Th * .86, (R(.86) + u * .24) * d.zAt(.86), [1, 1.2, .7]);
    // a big apron with a heart pocket and a golden spanner in it
    const w = "=#fffaf0", k = on("skirt"); { const r = R(.42) + u * .12, n = d.L * .84; k.add(wrap(row(6, (i) => [r + u * .95 * Math.pow(i, .7), d.Th * .42 - n * i, i]), {n: 44, zs: .92, wave: 11, amp: .035}), "=" + L.c); fluffRing(k, r + u * .95, (r + u * .95) * .92, d.Th * .42 - n, u * .13, 30); } const y0 = d.Th * .42, sk = d.L * .56; b.add(wrap(row(5, (i) => { const t = .74 - i * .34; return [R(t) + u * .22, t * d.Th, 0, 0, d.zAt(t)]; }), {from: -.62, to: .62, n: 14}), w);
    k.add(wrap(row(4, (i) => [R(.42) + u * (.26 + .86 * Math.pow(i, .7)), y0 - sk * i]), {from: -.95, to: .95, n: 18, zs: .93}), w); for (let i = 0; i < 9; i++) { const a = (i - 4) * .235, r = R(.42) + u * 1.14; k.ball(u * .15, "-" + mix(L.c, "#ffffff", .55), S(a) * r, y0 - sk - u * .02, C(a) * r * .93, [1, 1, .5], 8); }
    const by = b.ring(R(.42) + u * .23, u * .08, "-" + mix(L.c, "#ffffff", .55), 0, y0, 0, [1, d.zAt(.42), 1.5], 30); by.rotation.x = PI / 2; const ps = k.sub(u * .42, y0 - sk * .45, (R(.42) + u * .82) * .92, 1, .32); ps.g.rotation.x = -.12; ps.flat("heart", .02, "-" + L.c, 0, 0, 0, u * .3, .015); ps.pill(u * .055, u * .4, GOLD, -u * .06, u * .36, 0); ps.ring(u * .12, u * .05, GOLD, -u * .06, u * .68, 0, 1, 12, 4.6).rotation.z = -.7;
    cuffs("-#fff3e2", .12);
  }
  f.cos = []; for (const j in H) { pack(H[j].g); H[j].g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); f.J[j].add(H[j].g); f.cos.push(H[j].g); } f.role = role; return f;
}
/* Joins the plain cloth and skin of each body part into one mesh. Do this once somebody is fully dressed; to change clothes, make them again. */
function solid(f) {
  const parts = Object.values(f.J), stop = new Set([...parts, f.face.root]), V = f.group; V.updateMatrixWorld(true);
  for (const j of parts) {
    const take = [], drop = []; const walk = (o) => { for (const c of o.children) { if (stop.has(c) || c.userData.live) continue; if (c.isMesh) { if (!c.visible) { drop.push(c); continue; } const m = c.material; if (m.map || m.transparent || Array.isArray(m)) continue; if (!c.userData.packed) { c.userData.c = "#" + m.color.getHexString(); c.userData.f = m.metalness > .2 ? "$" : m.side === T.DoubleSide ? "=" : "-"; take.push(c); } else if (c.geometry.attributes.color) take.push(c); } if (c.visible) walk(c); } }; walk(j);
    for (const o of drop) { o.parent.remove(o); o.geometry.dispose(); }
    const g = new T.Group(); j.add(g); g.updateMatrixWorld(true); const fresh = take.filter((o) => !o.userData.packed); for (const o of fresh) g.attach(o); pack(g);
    // costume pieces that were packed earlier join in, finish by finish
    for (const o of take) if (o.userData.packed) { const mate = g.children.find((x) => x.isMesh && x.material === o.material); if (mate) join(mate, o); }
    if (!g.children.length) j.remove(g);
  }
}
function join(a, b) {
  b.updateWorldMatrix(true, false); a.updateWorldMatrix(true, false); const m = a.matrixWorld.clone().invert().multiply(b.matrixWorld), G = [a.geometry, b.geometry.clone().applyMatrix4(m)], n = G.map((g) => g.attributes.position.count), out = new T.BufferGeometry();
  for (const k of ["position", "normal", "color"]) { const x = new Float32Array((n[0] + n[1]) * 3); x.set(G[0].attributes[k].array, 0); x.set(G[1].attributes[k].array, n[0] * 3); out.setAttribute(k, new T.BufferAttribute(x, 3)); }
  const i0 = G[0].index.array, i1 = G[1].index.array, I = new Uint32Array(i0.length + i1.length); I.set(i0, 0); for (let i = 0; i < i1.length; i++) I[i0.length + i] = i1[i] + n[0]; out.setIndex(new T.BufferAttribute(I, 1));
  a.geometry.dispose(); b.geometry.dispose(); G[1].dispose(); a.geometry = out; b.parent.remove(b);
}
/* the real ones */
export const SANTA = {id: "np-santa", name: "Santa", g: "boy", age: 68, t: "kid", c: "#e9ad84", e: "happy", m: "smile", ec: "#5b8a6a", h: "wavy", hc: "#f7f4fa", hk: 1};
export const MRS = {id: "np-mrs", name: "Mrs. Claus", g: "girl", age: 64, t: "kid", c: "#a96f48", e: "round", m: "smile", ec: "#4a6fa8", h: "bob", hc: "#f1edf6", hk: 1};
export const person = (spec, role, calm, look) => { const f = makePerson({...spec, wear: {}}, {calm, shadow: false}); f.cos = []; dress(f, role, look || LOOKS[role]); solid(f); f.group.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  f.dispose = () => { for (const s in f.worn) for (const m of f.worn[s].k.own) { if (m.map) m.map.dispose(); m.dispose(); } f.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); f.group.parent && f.group.parent.remove(f.group); }; return f; };

/* ---------- a little workshop elf: light to draw, so there can be several */
const ELVES = [["Tinsel", "#f6cfa8", "#ff8a3d", "#2bb673", "#ffc531"], ["Bramble", "#8a5636", "#3a2418", "#7b5cff", "#8bd450"], ["Pip", "#dea377", "#7a4526", "#1fa6e0", "#ff7ab8"], ["Nutmeg", "#5f3a26", "#241712", "#e0457b", "#17c1b4"], ["Button", "#fbe0c8", "#e0b04f", "#ff8a1f", "#7b5cff"]];
export const ELF_NAMES = ELVES.map((e) => e[0]);
export class Elf {
  constructor(i, calm) {
    const [n, skin, hair, c, c2] = ELVES[i % ELVES.length]; this.name = n; this.calm = calm; this.t = i * 1.7; this.g = new T.Group(); this.what = "idle"; this.k = 0; this.hopT = 0; const p = new Pen(this.g), s = "-" + skin, a = "-" + c, b = "-" + c2;
    this.legs = [-1, 1].map((k) => { const q = p.part("leg", k * .085, .34, 0); q.pill(.058, .22, "-#ffffff", 0, -.15, 0); for (const y of [-.07, -.16, -.25]) q.rod(.064, .064, .04, b, 0, y, 0, 1, 10); q.ball(1, a, 0, -.29, .04, [.075, .06, .12], 10); q.add(taper([[0, -.3, .1], [0, -.29, .18], [0, -.22, .22], [0, -.17, .19]], (t) => .05 * (1 - t) + .012, 8, 7), a); q.ball(.022, GOLD, 0, -.165, .18, 1, 7); return q.g; });
    p.turn([[.21, .27], [.2, .34], [.155, .48], [.125, .6], [.06, .65]], a, 0, 0, 0, 1, 20); for (let j = 0; j < 9; j++) { const q = j / 9 * TAU; p.cone(.075, .12, a, S(q) * .19, .25, C(q) * .19, [1, 1, .4], 4).rotation.set(PI, q, 0, "YXZ"); } const w = p.ring(.172, .02, "-#6b4128", 0, .43, 0, [1, 1, 1.5], 22); w.rotation.x = PI / 2; p.box(.08, .07, .02, GOLD, 0, .43, .18, .01); for (let j = 0; j < 7; j++) { const q = j / 7 * TAU; p.ball(1, b, S(q) * .11, .61, C(q) * .11, [.065, .022, .065], 8).rotation.set(C(q) * .6, 0, -S(q) * .6); }
    this.arms = [-1, 1].map((k) => { const q = p.part("arm", k * .135, .57, 0); q.pill(.043, .15, a, 0, -.1, 0); q.ring(.045, .017, b, 0, -.19, 0, 1, 12).rotation.x = PI / 2; q.ball(.05, s, 0, -.235, 0, 1, 10); return q.g; });
    const h = p.part("head", 0, .66, 0); this.head = h.g; const v = h.sub(0, .19, 0, .235); v.ball(1, s, 0, 0, 0, [1.04, .96, .97], 22); v.eyes(.36, 0, .88, 1.25, .36); v.smile(-.4, .93, .2, .032); for (const k of [-1, 1]) { v.ball(1, "-" + mix(skin, "#ff6f7f", .4), k * .62, -.26, .72, [.17, .12, .08], 10); v.add(taper([[k * .9, -.05, 0], [k * 1.2, .05, -.04], [k * 1.62, .32, -.1]], (t) => .2 * (1 - t) + .012, 9, 8), s); } v.ball(.1, "-" + mix(skin, "#ff7a6a", .25), 0, -.14, .98, 1, 10);
    for (let j = 0; j < 9; j++) { const q = (j / 8 - .5) * 3.4 + PI; v.ball(.3, "-" + hair, S(q) * .84, .12 - (j % 2) * .16, C(q) * .82, 1, 10); } for (const x of [-.5, -.17, .17, .5]) v.ball(1, "-" + hair, x, .5, .78 - Math.abs(x) * .25, [.24, .2, .16], 9); hat(v, a, {tip: "bell", brim: 0, band: b, lean: i % 2 ? -1 : 1});
    pack(this.g); this.g.traverse((o) => { o.castShadow = false; }); this.g.userData.elf = this;
  }
  hop() { this.hopT = .5; }
  /* idle, hammer, paint, carry, cheer, walk */
  step(dt) {
    this.t += dt; const t = this.t, A = this.arms, w = this.what, e = 1 - Math.exp(-dt * 12); let l = [0, 0, .15], r = [0, 0, .15], y = 0, leg = 0;
    if (w === "hammer") { r = [-1.5 - Math.abs(S(t * 7)) * .9, 0, 0]; l = [-1.0, 0, 0]; } if (w === "paint") { r = [-1.4 + S(t * 4) * .25, 0, S(t * 2.3) * .4]; l = [-.8, 0, 0]; } if (w === "carry") l = r = [-1.45, 0, -.1]; if (w === "cheer") { l = r = [0, 0, 2.5 + S(t * 14) * .2]; y = Math.abs(S(t * 8)) * .05; } if (w === "wave") r = [0, 0, 2.4 + S(t * 12) * .35]; if (w === "walk" || w === "carry") leg = S(t * 10) * .5;
    if (this.hopT > 0) { this.hopT -= dt; y += S((.5 - this.hopT) / .5 * PI) * .16; } if (this.calm) y *= .4;
    A[0].rotation.x += (l[0] - A[0].rotation.x) * e; A[1].rotation.x += (r[0] - A[1].rotation.x) * e; A[0].rotation.z += (-l[2] - A[0].rotation.z) * e; A[1].rotation.z += (r[2] - A[1].rotation.z) * e; this.legs[0].rotation.x = leg; this.legs[1].rotation.x = -leg;
    this.head.rotation.z = this.calm ? 0 : S(t * 1.3) * .06; this.head.rotation.y = this.calm ? 0 : S(t * .7) * .16; for (const o of [this.head, ...A, ...this.legs]) { if (o.y0 === undefined) o.y0 = o.position.y; o.position.y = o.y0; } this.lift = y; if (this.base !== undefined) this.g.position.y = this.base + y;
  }
  at(x, y, z, ry = 0) { this.g.position.set(x, y, z); this.base = y; this.g.rotation.y = ry; return this; }
}

/* ---------- reindeer */
export const DEER = [["Pudding", "#a8683c", "#4a3026"], ["Juniper", "#7d4c2f", "#f08a9b"], ["Biscuit", "#d9a566", "#6b4128"], ["Moonbeam", "#efe3d6", "#8a7bb8"]];
export const DEER_LOOK = {coat: "", nose: "", ant: "#f0d9b0", rug: "#7b5cff", trim: "#ffc531", bells: 1, scarf: ""};
const hides = new Map(); let hide = null;
const hideMat = () => hide || (hide = new T.MeshStandardMaterial({vertexColors: true, roughness: .88}));
export function dropDeer() { for (const g of hides.values()) g.dispose(); hides.clear(); }
function skin(c, part) {
  const k = c + part; if (hides.has(k)) return hides.get(k); const pale = mix(c, "#fff3e2", .72), dark = shade(c, .55); let g;
  if (part === "body") g = sculpt([egg([0, .82, -.12], [.215, .235, .36], c), egg([0, .84, .16], [.2, .24, .2], c), limb([0, .9, .22], [0, 1.2, .4], .15, .105, c), egg([0, .98, .33], [.15, .19, .12], pale), egg([0, .7, -.05], [.16, .13, .3], pale), egg([0, .98, -.47], [.075, .1, .06], pale), ...both((s) => [egg([s * .12, .72, .2], [.085, .15, .1], c), egg([s * .13, .74, -.32], [.1, .17, .14], c)])], {k: .1, fine: 27});
  if (part === "head") g = sculpt([egg([0, .12, .02], [.17, .165, .18], c), egg([0, .05, .19], [.125, .105, .16], pale), egg([0, .035, .3], [.095, .08, .07], pale), ...both((s) => [limb([s * .13, .21, -.04], [s * .275, .29, -.07], .05, .034, c), egg([s * .215, .258, -.032], [.055, .03, .02], pale, [0, 0, s * .5])])], {k: .06, fine: 30});
  if (part === "leg") g = sculpt([limb([0, .02, 0], [0, -.2, .01], .078, .054, c), limb([0, -.2, .01], [0, -.38, 0], .052, .048, pale), egg([0, -.425, .015], [.064, .052, .075], dark)], {k: .04, fine: 18});
  hides.set(k, g); return g;
}
export class Deer {
  constructor(i, L, calm) { this.i = i; this.name = DEER[i % DEER.length][0]; this.calm = calm; this.t = i * 1.3; this.g = new T.Group(); this.run = 0; this.nod = 0; this.paint(L); }
  paint(L = DEER_LOOK) {
    for (const o of [...this.g.children]) { this.g.remove(o); o.traverse((x) => { if (x.isMesh && x.userData.packed) x.geometry.dispose(); }); }
    const c = L.coat || DEER[this.i % DEER.length][1], add = (g, part) => { const m = new T.Mesh(skin(c, part), hideMat()); g.add(m); return m; }; add(this.g, "body");
    this.legs = [[-.115, .27], [.115, .27], [-.115, -.33], [.115, -.33]].map(([x, z]) => { const g = new T.Group(); g.position.set(x, .635, z); add(g, "leg"); this.g.add(g); return g; });
    const h = this.head = new T.Group(); h.position.set(0, 1.19, .4); h.scale.setScalar(1.18); add(h, "head"); const hg = new T.Group(), p = new Pen(hg); h.add(hg); this.g.add(h);
    p.eyes(.112, .165, .135, .52, .75); p.smile(.0, .355, .05, .008); const nose = L.nose || DEER[this.i % DEER.length][2]; if (L.nose) p.halo(0, .09, .42, L.nose, .5); p.ball(1, (L.nose ? "" : "~") + nose, 0, .09, .358, [.05, .04, .032], 14); if (!L.nose) p.ball(1, "*#ffffff", .014, .105, .386, [.012, .007, .005], 6); const A = "-" + L.ant;
    for (const s of [-1, 1]) { p.add(taper([[s * .07, .26, -.02], [s * .13, .42, -.07], [s * .28, .54, -.1], [s * .29, .74, -.06]], (t) => .03 * (1 - t * .6), 14, 8), A); p.add(taper([[s * .125, .4, -.06], [s * .1, .5, .04], [s * .13, .58, .08]], (t) => .022 * (1 - t * .6), 8, 7), A); p.add(taper([[s * .24, .515, -.09], [s * .38, .58, -.05], [s * .42, .68, -.03]], (t) => .022 * (1 - t * .6), 8, 7), A); if (L.bells) bell(p, s * .29, .7, -.03, .03); p.ball(.012, "-#ffffff", s * .05, .2, .2, .01); }
    if (L.scarf) { /* a woolly hat */ p.add(wrap([[.15, .235], [.145, .29], [.09, .36], [.01, .385]], {n: 20}), "-" + L.scarf, 0, 0, -.02); p.ball(.045, FUR, 0, .4, -.02, 1, 9); fluffRing(p, .15, .15, .235, .03, 14, -.02); }
    pack(hg);
    const bg = new T.Group(), b = new Pen(bg), cq = b.sub(0, 1.03, .29); cq.g.rotation.x = .5; cq.ring(.168, .024, "-" + L.trim, 0, 0, .01, [1, 1.05, 1.5], 28).rotation.x = PI / 2; if (L.bells) for (let j = -3; j < 4; j++) bell(cq, S(j * .42) * .178, -.03, .01 + C(j * .42) * .19, .032);
    if (L.rug) { const m = b.add(wrap(row(1, (i) => [.262, .2 - i * .4]), {from: PI - 1.75, to: PI + 1.75, n: 22, zs: .95}), "=" + L.rug, 0, .815, -.1); m.rotation.x = PI / 2; for (const z of [-.29, .09]) for (let j = -5; j <= 5; j++) { const a = j * .34; b.ball(.026, "-" + L.trim, S(a) * .264, .815 + C(a) * .252, z, 1, 7); } b.star(.075, GOLD, .245, .87, -.1).rotation.y = PI / 2; b.star(.075, GOLD, -.245, .87, -.1).rotation.y = PI / 2; }
    pack(bg); this.g.add(bg); this.halos = hg; this.g.position.y = 0; this.g.traverse((o) => { o.castShadow = false; }); this.g.userData.deer = this; return this;
  }
  hello() { this.nod = 1.4; }
  step(dt) { this.t += dt * (1 + this.run); const t = this.t, r = this.run; this.legs.forEach((l, i) => { l.rotation.x = r ? S(t * 5.2 + (i < 2 ? 0 : 2.4) + (i % 2) * .5) * .75 * r : 0; }); if (this.nod > 0) this.nod -= dt; const n = this.nod > 0 ? S(this.nod * 9) * .22 : 0; this.head.rotation.x = n + (this.calm ? 0 : S(t * .9) * .05); this.head.rotation.y = this.calm || r ? 0 : S(t * .5 + this.i) * .22; }
}
