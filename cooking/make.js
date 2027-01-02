/* Carnival Kitchen: the food, and small helpers the whole game uses. */
import {T, mat, put, ball, rod, pill, ring, turned, flat, soft, SHAPES, RAINBOW} from "../3d/kit.js";
export {T, mat, put, ball, rod, pill, ring, turned, flat, soft, SHAPES, RAINBOW};

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t), pick = (a) => a[Math.floor(Math.random() * a.length)], rand = (a, b) => a + Math.random() * (b - a);
export const back = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const tint = (c, to, k) => "#" + new T.Color(c).lerp(new T.Color(to), k).getHexString();
/* the same numbers every time, so a pattern of seeds never jumps about */
export const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

/* joins everything in a group that never moves, so an older iPad draws it in a few goes instead of hundreds. It keeps a note of where each part went (parts: first point, how many, is it a plate or a cup, which piece of several), so that eat/eat.js can take food away bit by bit */
const pieceOf = (o, top) => { while (o && o !== top) { if (o.userData.piece) return o.userData.piece; o = o.parent; } return 0; };
export function bake(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), sets = new Map(), m4 = new T.Matrix4(), v = new T.Vector3(), out = new T.Group(); out.position.copy(group.position); out.quaternion.copy(group.quaternion); out.scale.copy(group.scale);
  group.traverse((o) => { if (!o.isMesh || !o.visible) return; const k = o.material.uuid + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); });
  for (const list of sets.values()) {
    const P = [], N = [], U = [], I = [], parts = []; let base = 0;
    for (const o of list) {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; m4.multiplyMatrices(inv, o.matrixWorld); const nm = m4.clone().invert().transpose(), flip = m4.determinant() < 0;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).transformDirection(nm); N.push(v.x, v.y, v.z); if (u) U.push(u.getX(i), u.getY(i)); else U.push(0, 0); }
      const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i += 3) { const a = g.index ? g.index.getX(i) : i, b = g.index ? g.index.getX(i + 1) : i + 1, d = g.index ? g.index.getX(i + 2) : i + 2; flip ? I.push(base + a, base + d, base + b) : I.push(base + a, base + b, base + d); }
      parts.push([base, p.count, o.userData.dish ? 1 : 0, pieceOf(o, group)]); base += p.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.userData.parts = parts;
    const m = new T.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; out.add(m);
  }
  group.traverse((o) => o.geometry && o.geometry.dispose()); return out;
}
export function paper(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; if (rep) t.repeat.set(...rep); t.ctx = x; return t; }
/* a flat round thing whose edge can be any shape: r(angle) and y(angle, 0 to 1 from the middle) */
export function disc(rf, yf, n = 48, rings = 6) {
  const P = [0, yf(0, 0), 0], I = []; for (let j = 1; j <= rings; j++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = j / rings, r = rf(a) * k; P.push(Math.cos(a) * r, yf(a, k), Math.sin(a) * r); }
  for (let i = 0; i < n; i++) I.push(0, 1 + (i + 1) % n, 1 + i);
  for (let j = 0; j < rings - 1; j++) for (let i = 0; i < n; i++) { const a = 1 + j * n + i, b = 1 + j * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* a lumpy version of a round shape */
export function lumpy(g, k = .05, f = 5, s = 1) { const p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length() || 1, n = Math.sin(v.x * f + s) * Math.sin(v.y * f * 1.2 + s * 2) * Math.sin(v.z * f * .9 + s * 3); v.multiplyScalar(1 + n * k / l); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }

const BUN = "#e8a14c", BUN2 = "#f8d9a0";
function seeds(g, r, y0, h, n, s = 1) { const R = seeded(77), m = mat("#fff3d2", {r: .5}), geo = ball(1, 8); for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt((i + .6) / n) * .78, x = Math.cos(a) * r * k, z = Math.sin(a) * r * k, y = y0 + h * Math.sqrt(1 - k * k); const o = put(g, geo, m, x, y, z, [.05 * s, .028 * s, .085 * s]); o.rotation.set(z / r * .8, R() * 6, -x / r * .8); o.castShadow = false; } }
const slab = (r, h, e = .08) => turned([[0, 0], [r - e, 0], [r - e * .3, e * .3], [r, e], [r, h - e], [r - e * .3, h - e * .3], [r - e, h], [0, h]], 40);

/* every burger layer sits on y = 0, is about one unit in radius, and knows how tall it is (.h) */
export const LAYERS = [["patty", "Burger patty"], ["veg", "Veggie patty"], ["crispy", "Crispy chicken"], ["cheese", "Cheese"], ["lettuce", "Lettuce"], ["tomato", "Tomato"], ["onion", "Onion rings"], ["pickle", "Pickles"], ["egg", "Egg"], ["pine", "Pineapple"], ["avo", "Avocado"], ["corn", "Sweetcorn"], ["red", "Tomato sauce"], ["mus", "Mustard"], ["mid", "Middle bun"]];
export function layer(id) {
  const g = new T.Group(); let h = .1; const P = (geo, m, x, y, z, s) => { const o = put(g, geo, m, x, y, z, s); o.receiveShadow = true; return o; };
  if (id === "bottom") { h = .4; P(turned([[0, 0], [.86, 0], [1, .1], [1.04, .24], [1.0, .36]], 44), BUN); P(rod(1.0, 1.0, .05, 44), BUN2, 0, .375, 0); }
  if (id === "mid") { h = .32; P(turned([[.98, .04], [1.04, .16], [.98, .28]], 44), BUN); P(rod(.98, .98, .28, 44), BUN2, 0, .16, 0); }
  if (id === "top") { h = .85; const pts = [[0, 0], [.94, 0], [1.05, .1]]; for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push([Math.max(0, 1.06 * Math.cos(a)), .1 + .72 * Math.sin(a)]); } P(turned(pts, 48), mat("#e39a43", {r: .38})); P(rod(.94, .94, .03, 44), BUN2, 0, .0, 0); seeds(g, 1.06, .1, .73, 34); }
  if (id === "patty" || id === "raw") { h = .3; const c = id === "raw" ? "#d98079" : "#7a4527"; const o = P(lumpy(slab(1.02, .3, .13), .09, 9, 2), new T.MeshStandardMaterial({color: c, roughness: .8})); g.meat = o; if (id === "patty") for (let i = -2; i <= 2; i++) P(soft(1.7 - Math.abs(i) * .3, .05, .07, .02), "#5a301a", 0, .295, i * .3).castShadow = false; }
  if (id === "veg") { h = .3; P(lumpy(slab(1.02, .3, .13), .1, 8, 4), mat("#8aa04a", {r: .85})); const R = seeded(5); for (let i = 0; i < 26; i++) { const a = R() * 6.28, y = .06 + R() * .2; P(ball(.055, 8), pick2(R, ["#ffc531", "#ff8a1f", "#3e8f3e", "#d9443a"]), Math.cos(a) * 1.01, y, Math.sin(a) * 1.01).castShadow = false; } }
  if (id === "crispy") { h = .34; P(lumpy(slab(1.04, .32, .14), .09, 11, 1), mat("#dc9434", {r: .9})); crumbs(g, 70, 1.0, .3, 9, ["#f0b552", "#e39c35"]); }
  if (id === "cheese") { h = .07; const p = new T.PlaneGeometry(1.86, 1.86, 16, 16); p.rotateX(-Math.PI / 2); const a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z); a.setY(i, .06 - Math.max(0, r - .97) ** 1.25 * 1.15); if (r > 1.04) { const k = mix(1, 1.07 / r, .55); a.setX(i, x * k); a.setZ(i, z * k); } } p.computeVertexNormals(); P(p, mat("#ffb81f", {r: .35, two: 1})); }
  if (id === "lettuce") { h = .13; for (let k = 0; k < 2; k++) P(disc((a) => 1.13 - k * .08 + .07 * Math.sin(a * 5 + k) + .04 * Math.sin(a * 11), (a, r) => .06 + k * .035 + r ** 4 * (.075 * Math.sin(a * 13 + k * 2) - .05), 90, 7), mat(k ? "#a5dc6a" : "#6dbb3c", {r: .6, two: 1})); }
  if (id === "tomato") { h = .14; for (const [x, z] of [[-.42, .3], [.45, .25], [0, -.45]]) { P(slab(.52, .11, .04), "#e23a2e", x, .01, z); P(rod(.44, .44, .012, 30), "#f4695a", x, .125, z).castShadow = false; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; P(ball(1, 10), "#ffd27a", x + Math.cos(a) * .25, .13, z + Math.sin(a) * .25, [.07, .014, .05]).castShadow = false; } } }
  if (id === "onion") { h = .1; for (const [x, z, r] of [[-.3, .25, .55], [.35, .2, .5], [0, -.38, .5], [.1, .1, .3]]) P(ring(r, .055, 34), mat("#e6c4ea", {r: .3}), x, .055, z).rotation.x = Math.PI / 2; }
  if (id === "pickle") { h = .1; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, x = i ? Math.cos(a) * .68 : 0, z = i ? Math.sin(a) * .68 : 0; P(slab(.31, .08, .03), "#5f8f2c", x, .01, z); P(rod(.25, .25, .012, 20), "#b8d65e", x, .092, z).castShadow = false; } }
  if (id === "egg") { h = .12; P(disc((a) => 1.05 + .13 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 5), (a, r) => .09 - r ** 5 * .09, 60, 8), mat("#ffffff", {r: .4, two: 1})); P(ball(1, 24), mat("#ffb400", {r: .22}), .05, .09, .3, [.4, .16, .4]); }
  if (id === "pine") { h = .17; const o = P(ring(.62, .32, 40), mat("#ffd23f", {r: .45}), 0, .09, 0, [1, 1, .27]); o.rotation.x = Math.PI / 2; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; P(pill(.018, .3, 6), "#eeb31c", Math.cos(a) * .62, .175, Math.sin(a) * .62).rotation.set(Math.PI / 2, 0, a + Math.PI / 2); } }
  if (id === "avo") { h = .12; for (let i = 0; i < 6; i++) { const x = -.7 + i * .28, s = Math.sqrt(1 - Math.min(.9, x * x)); const c = new T.Group(); c.position.set(x, .07, 0); c.rotation.z = .3; put(c, ball(1, 18), "#b9d86a", 0, 0, 0, [.17, .045, s * .92]); put(c, ball(1, 18), "#4d7a2a", -.03, -.012, 0, [.175, .04, s * .96]); g.add(c); } }
  if (id === "corn") { h = .13; const R = seeded(31), geo = ball(1, 8); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60) * .98; P(geo, R() > .4 ? "#ffd12b" : "#ffbe0b", Math.cos(a) * r, .06, Math.sin(a) * r, [.095, .075, .08]); } }
  if (id === "red" || id === "mus") { h = .06; P(disc((a) => .92 + .15 * Math.sin(a * 4 + (id === "red" ? 0 : 2)) + .08 * Math.sin(a * 9), (a, r) => .055 - r ** 6 * .1, 72, 8), mat(id === "red" ? "#d8261c" : "#f2b90c", {r: .16, two: 1})); const d = [[1.02, .4], [.98, 2.2], [1.03, 4.4]]; for (const [r, a] of d) P(ball(1, 14), mat(id === "red" ? "#d8261c" : "#f2b90c", {r: .16}), Math.cos(a) * r, -.06, Math.sin(a) * r, [.08, .14, .06]); }
  g.h = h; g.kindId = id; return g;
}
const pick2 = (R, a) => a[Math.floor(R() * a.length)];
export function crumbs(g, n, r, h, s, c, up = true) { const R = seeded(s * 97 + 3), geo = new T.IcosahedronGeometry(1, 0); for (let i = 0; i < n; i++) { const a = R() * 6.28, top = up && R() < .45, q = top ? Math.sqrt(R()) * r * .92 : r * 1.0; const o = put(g, geo, mat(Array.isArray(c) ? pick2(R, c) : c, {r: .9}), Math.cos(a) * q, top ? h + .01 : .05 + R() * h * .8, Math.sin(a) * q, .035 + R() * .045); o.rotation.set(R() * 6, R() * 6, 0); o.castShadow = false; } }

/* pizza toppings, about a quarter of a unit across, lying on y = 0 */
export const TOPS = [["pep", "Pepperoni"], ["mush", "Mushroom"], ["caps", "Capsicum"], ["olive", "Olives"], ["pinec", "Pineapple"], ["cornk", "Sweetcorn"], ["tom", "Tomato"], ["basil", "Basil"], ["broc", "Broccoli"], ["egg", "Egg"], ["star", "Cheese star"], ["heart", "Capsicum heart"]];
export function topping(id) {
  const g = new T.Group(), P = (geo, m, x, y, z, s) => put(g, geo, m, x, y, z, s);
  if (id === "pep") { P(slab(.25, .05, .02), mat("#c73a2b", {r: .45})); for (const [x, z] of [[.08, .07], [-.1, .02], [.02, -.12]]) P(ball(1, 8), "#e8705c", x, .05, z, [.035, .01, .03]); }
  if (id === "mush") { const s = new T.Shape(); s.moveTo(-.07, -.2); s.lineTo(.07, -.2); s.lineTo(.06, 0); s.quadraticCurveTo(.25, -.02, .24, .08); s.quadraticCurveTo(.2, .24, 0, .25); s.quadraticCurveTo(-.2, .24, -.24, .08); s.quadraticCurveTo(-.25, -.02, -.06, 0); const o = P(flat(s, .03, .015), "#f3e4cd", 0, .03, 0); o.rotation.x = -Math.PI / 2; const i = P(flat(s, .01, .004), "#d6bd9a", 0, .05, 0, .72); i.rotation.x = -Math.PI / 2; }
  if (id === "caps") { const c = "#2f9e44", o = P(new T.TorusGeometry(.17, .035, 8, 26, 5), mat(c, {r: .3}), 0, .035, 0); o.rotation.x = Math.PI / 2; }
  if (id === "olive") P(ring(.09, .05, 20), mat("#2b2230", {r: .3}), 0, .045, 0).rotation.x = Math.PI / 2;
  if (id === "pinec") { const s = new T.Shape(); s.absarc(0, 0, .3, .5, 1.6); s.absarc(0, 0, .12, 1.6, .5, true); const o = P(flat(s, .06, .02), mat("#ffd23f", {r: .4}), -.1, .05, .15); o.rotation.x = -Math.PI / 2; }
  if (id === "cornk") for (const [x, z] of [[0, 0], [.11, .05], [-.08, .09], [.02, -.11]]) P(ball(1, 8), "#ffd12b", x, .04, z, [.05, .042, .05]);
  if (id === "tom") { P(slab(.2, .05, .02), "#e23a2e"); P(rod(.16, .16, .01, 20), "#f4695a", 0, .055, 0); for (let i = 0; i < 4; i++) P(ball(1, 8), "#ffd27a", Math.cos(i * 1.57) * .09, .06, Math.sin(i * 1.57) * .09, [.028, .01, .02]); }
  if (id === "basil") for (const s of [-1, 1]) { const o = P(disc((a) => .17 * (1 - .4 * Math.abs(Math.sin(a))) , (a, r) => .05 + r * r * .05, 24, 4), mat("#3a9d3a", {r: .5, two: 1}), s * .1, .02, 0); o.rotation.y = s * .4; }
  if (id === "broc") { P(rod(.045, .06, .12, 10), "#9ccf6a", 0, .06, 0); for (const [x, y, z] of [[0, .17, 0], [.08, .13, .03], [-.08, .13, .02], [.01, .13, -.08], [.01, .12, .08]]) P(lumpy(ball(.075, 10), .02, 40), "#3f8f3a", x, y, z); }
  if (id === "egg") { P(disc((a) => .28 + .04 * Math.sin(a * 3), (a, r) => .05 - r ** 4 * .04, 30, 5), mat("#ffffff", {r: .4, two: 1})); P(ball(1, 14), mat("#ffb400", {r: .2}), 0, .045, 0, [.11, .05, .11]); }
  if (id === "star" || id === "heart") { const o = P(flat(id === "star" ? SHAPES.star() : SHAPES.heart(), .25, .1), mat(id === "star" ? "#ffd05a" : "#e8392f", {r: .35}), 0, .04, 0, id === "star" ? .2 : .17); o.rotation.x = -Math.PI / 2; }
  g.kindId = id; return g;
}

/* chicken pieces before coating; .skin is the part that changes colour */
export function chicken(kind = 0) {
  const g = new T.Group(), m = g.skin = new T.MeshStandardMaterial({color: "#f3bfa6", roughness: .5}), P = (geo, x, y, z, s) => { const o = put(g, geo, m, x, y, z, s); return o; };
  if (kind === 0) { P(lumpy(ball(1, 26), .05, 5, 1), 0, .3, .05, [.4, .34, .46]); P(lumpy(ball(1, 20), .04, 5, 2), 0, .24, -.42, [.2, .2, .36]); put(g, pill(.075, .36), "#fff6e6", 0, .22, -.86).rotation.x = Math.PI / 2; for (const s of [-1, 1]) put(g, ball(.1, 14), "#fff6e6", s * .07, .22, -1.08); g.pts = [[0, .3, .05, .44], [0, .24, -.42, .24]]; }
  if (kind === 1) { P(lumpy(ball(1, 26), .06, 4, 3), 0, .24, 0, [.62, .25, .34]); P(lumpy(ball(1, 20), .04, 5, 2), .32, .24, .05, [.3, .22, .26]); g.pts = [[0, .24, 0, .4], [-.36, .24, 0, .26], [.36, .24, .04, .28]]; }
  if (kind === 2) { P(lumpy(ball(1, 22), .06, 4, 5), -.24, .24, .1, [.33, .24, .24]).rotation.y = .7; P(lumpy(ball(1, 22), .05, 5, 7), .2, .24, .08, [.36, .2, .2]).rotation.y = -.6; P(ball(1, 16), .5, .22, -.14, [.17, .12, .1]).rotation.y = -.6; g.pts = [[-.24, .24, .1, .28], [.2, .24, .08, .28], [.45, .22, -.1, .14]]; }
  if (kind === 3) { P(lumpy(ball(1, 26), .07, 5, 9), 0, .28, 0, [.42, .3, .4]); g.pts = [[0, .28, 0, .38]]; }
  g.coat = new T.Group(); g.add(g.coat); g.kind = kind; return g;
}
export const CRUMBS = [["gold", "Golden crumbs", ["#e9c27a", "#f3d79a", "#dcae5c"]], ["spicy", "Spicy red", ["#e2552d", "#f07a3c", "#c93a22"]], ["herb", "Green herbs", ["#7fae4a", "#e9c27a", "#5b9440"]], ["corn", "Cornflakes", ["#ffb52e", "#ffcb57", "#f39a1a"]], ["rainbow", "Rainbow", RAINBOW]];
export function coatCrumbs(g, id) {
  while (g.coat.children.length) { const c = g.coat.children[0]; c.geometry.dispose(); g.coat.remove(c); }
  const cols = CRUMBS.find((c) => c[0] === id)[2], R = seeded(g.kind * 31 + 7), geo = new T.IcosahedronGeometry(1, 0), n = 230, m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({color: "#ffffff", roughness: .85}), n), o = new T.Object3D(), c = new T.Color(); g.crumbCols = [];
  for (let i = 0; i < n; i++) { const p = g.pts[i % g.pts.length], a = R() * 6.28, y = R() * 1.7 - .7, q = Math.sqrt(1 - Math.min(1, y * y)); o.position.set(p[0] + Math.cos(a) * q * p[3] * .98, p[1] + y * p[3] * .8, p[2] + Math.sin(a) * q * p[3]); o.rotation.set(R() * 6, R() * 6, 0); const s = .028 + R() * .036; o.scale.set(s, s * (id === "corn" ? .4 : .8), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.set(pick2(R, cols)); g.crumbCols.push(c.getHex()); m.setColorAt(i, c); }
  m.castShadow = true; g.coat.add(m); g.crumb = id; g.inst = m;
}
/* k: 0 just coated, 1 golden, 2 deep brown (it never burns) */
export function fryColour(g, k) {
  const c = new T.Color(), gold = new T.Color(g.crumb === "rainbow" ? "#ffffff" : g.crumb === "spicy" ? "#c2431c" : "#d98a2b"), deep = new T.Color("#9a5420");
  if (g.inst) { for (let i = 0; i < g.crumbCols.length; i++) { c.setHex(g.crumbCols[i]).lerp(gold, g.crumb === "rainbow" ? 0 : Math.min(1, k) * .62).lerp(deep, Math.max(0, k - 1) * .5); g.inst.setColorAt(i, c); } g.inst.instanceColor.needsUpdate = true; }
  g.skin.color.set(g.skinBase || "#f3bfa6").lerp(gold, Math.min(1, k) * .85).lerp(deep, Math.max(0, k - 1) * .5);
}
export const CHIPS = [["straight", "Straight"], ["wavy", "Wavy"], ["star", "Stars"], ["smile", "Smiles"]];
export function chip(kind, m) {
  let geo; if (kind === "star") geo = flat(SHAPES.star(), .3, .12).scale(.2, .2, .2);
  else if (kind === "smile") { const s = new T.Shape(); s.absarc(0, 0, 1, 0, Math.PI * 2); for (const x of [-.35, .35]) { const h = new T.Path(); h.absarc(x, .3, .16, 0, Math.PI * 2, true); s.holes.push(h); } const h = new T.Path(); h.absarc(0, -.05, .6, 3.3, 6.12, false); h.absarc(0, -.05, .42, 6.12, 3.3, true); s.holes.push(h); geo = flat(s, .3, .08).scale(.21, .21, .21); }
  else if (kind === "wavy") { geo = new T.BoxGeometry(.13, .85, .13, 2, 24, 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + .045 * Math.sin(p.getY(i) * 22)); geo.computeVertexNormals(); }
  else geo = soft(.13, .85, .13, .04);
  const o = new T.Mesh(geo, m); o.castShadow = true; return o;
}

/* ready-made copies: each food is built and joined once, then copied */
const made = new Map();
export function copy(kind, id) { const k = kind + ":" + id; if (!made.has(k)) { const src = kind === "layer" ? layer(id) : topping(id), b = bake(src); b.h = src.h; made.set(k, b); } const b = made.get(k), o = b.clone(); o.h = b.h; o.kindId = id; return o; }
export function forget() { for (const b of made.values()) b.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); made.clear(); }
