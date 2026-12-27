/* The kitchen wagon: a little kitchen on wheels with a big window. Customers come to the window, and on stage 4 it opens into the carnival. */
import {T, mat, put, ball, rod, pill, ring, turned, flat, soft, SHAPES, paper, bake, seeded, tint} from "./make.js";
export const SKY = "#bfe8ff";
export const stripes = (a, b, n = 8) => paper(256, 32, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * w / n, 0, w / n + 1, h); } });
export function hills(g, z = -16) { for (const [x, y, r, c] of [[-8, -6.6, 7.6, "#8fd07a"], [1.5, -8.8, 9.4, "#a4dc86"], [10, -6.6, 8, "#7cc470"]]) { const o = put(g, ball(1, 40), mat(c, {r: .95}), x, y, z, [r, r, 3]); o.castShadow = false; } }
export function cloud(g, x, y, z, s = 1) { const c = new T.Group(); for (const [a, b, r] of [[0, 0, .8], [.8, -.1, .6], [-.8, -.12, .55], [.3, .35, .55]]) { const o = put(c, ball(1, 18), mat("#ffffff", {r: 1, glow: "#ffffff", gi: .25}), a, b, 0, [r, r * .8, r * .5]); o.castShadow = false; } c.position.set(x, y, z); c.scale.setScalar(s); g.add(c); return c; }

export function wagon() {
  const g = new T.Group(), P = (geo, m, x, y, z, s) => { const o = put(g, geo, m, x, y, z, s); o.receiveShadow = true; return o; };
  // the counter
  const wood = new T.MeshStandardMaterial({roughness: .55, map: paper(256, 256, (x, w, h) => { x.fillStyle = "#f0c98d"; x.fillRect(0, 0, w, h); const R = seeded(9); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${R() > .5 ? "190,130,70" : "255,230,180"},${.05 + R() * .1})`; x.fillRect(0, R() * h, w, 1 + R() * 5); } x.fillStyle = "rgba(150,95,45,.35)"; for (let i = 0; i < 4; i++) x.fillRect(0, i * h / 4, w, 2); }, [.35, .5])});
  const top = P(soft(26, .3, 4.2, .12), wood, 0, -.15, .15); top.castShadow = false;
  P(new T.BoxGeometry(26, 6, .3), "#17b3a6", 0, -3.3, 1.9);
  for (let i = -6; i <= 6; i++) { P(soft(1.8, 2.1, .12, .1), "#23c7b8", i * 2.02, -1.7, 2.1); P(ball(.1, 14), mat("#ffc531", {r: .3, m: .4}), i * 2.02 + (i % 2 ? -.62 : .62), -1.35, 2.22); }
  P(soft(26, .14, .1, .04), "#fff6e4", 0, -.42, 2.12);
  // the wall round the window
  const tile = new T.MeshStandardMaterial({roughness: .35, map: paper(256, 256, (x, w, h) => { x.fillStyle = "#e9dcc6"; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? "#fffaf0" : "#fff1dc"; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); if ((i + j) % 2) { x.fillStyle = "#ffb9a6"; x.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; x.moveTo(i * 64 + 32, j * 64 + 32); x.arc(i * 64 + 32 + Math.cos(a) * 9, j * 64 + 32 + Math.sin(a) * 9, 6.5, 0, 7); } x.fill(); x.fillStyle = "#ffc531"; x.beginPath(); x.arc(i * 64 + 32, j * 64 + 32, 5, 0, 7); x.fill(); } } }, [1.1, 1.1])});
  const wall = "#ff8f7a", W = 3.9, Y1 = .35, Y2 = 4.35, Z = -2.1, box = (w, h, m, x, y) => { const geo = new T.BoxGeometry(w, h, .3), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2, uv.getY(i) * h / 2); const o = P(geo, m, x, y, Z); o.castShadow = false; return o; };
  for (const s of [-1, 1]) { box(9, 2.8, tile, s * (W + 4.5), .8); box(9, 8.5, wall, s * (W + 4.5), 6.4); }
  box(W * 2, .9, tile, 0, -.1); box(W * 2, 7, wall, 0, Y2 + 3.5);
  P(soft(W * 2 + .7, .2, .8, .08), "#fff6e4", 0, Y1 + .02, Z + .15); for (const s of [-1, 1]) P(soft(.26, Y2 - Y1 + .2, .5, .08), "#fff6e4", s * W, (Y1 + Y2) / 2, Z); P(soft(W * 2 + .5, .26, .5, .08), "#fff6e4", 0, Y2, Z);
  for (const s of [-1, 1]) P(soft(9, .1, .4, .04), "#ffc531", s * (W + 4.5), 2.22, Z + .15);
  // the striped awning outside, and a scalloped edge
  const aw = new T.MeshStandardMaterial({map: stripes("#ff6b57", "#fff6e4", 14), roughness: .8, side: T.DoubleSide}), a = P(new T.PlaneGeometry(W * 2 + 1, 1.9), aw, 0, Y2 - .1, Z - 1.0); a.rotation.x = -1.15;
  for (let i = 0; i < 14; i++) { const o = P(new T.CircleGeometry(.33, 18), mat(i % 2 ? "#ff6b57" : "#fff6e4", {r: .8, two: 1}), -W - .17 + (i + .5) * (W * 2 + 1) / 14, Y2 - .52, Z - 1.85); o.castShadow = false; }
  // shelves with jars, plates and pans
  const shelf = (x, y, w) => { P(soft(w, .12, .7, .05), wood, x, y, Z + .5); for (const s of [-1, 1]) P(soft(.1, .35, .5, .04), "#fff6e4", x + s * (w / 2 - .3), y - .2, Z + .4); };
  const jar = (x, y, c, k = 1) => { P(turned([[0, 0], [.26, 0], [.3, .06], [.3, .5], [.22, .6], [.22, .64]], 24), mat(c, {r: .35}), x, y, Z + .5, k); P(rod(.25, .25, .13, 24), "#fff6e4", x, y + .69 * k, Z + .5, k); P(soft(.34, .2, .02, .04), "#fff6e4", x, y + .28 * k, Z + .5 + .3 * k, k); };
  for (const s of [-1, 1]) { shelf(s * 6.1, 3.0, 3.4); shelf(s * 6.1, 4.6, 3.4); }
  [["#e8392f", -7.2], ["#ffc531", -6.5], ["#7cc142", -5.8], ["#b06a3a", -5.1]].forEach(([c, x]) => jar(x, 3.06, c)); [["#7b5cff", 5.0], ["#ff7ab8", 5.7], ["#1fa6e0", 6.4], ["#ff8a1f", 7.1]].forEach(([c, x]) => jar(x, 4.66, c));
  for (let i = 0; i < 5; i++) P(slabPlate(.42), i % 2 ? "#ffffff" : "#9fe3dc", 6.9, 3.07 + i * .07, Z + .5); for (let i = 0; i < 3; i++) { P(turned([[.2, 0], [.26, .04], [.32, .42], [.28, .42], [.2, .08], [0, .08]], 24), ["#ff7a59", "#ffc531", "#2bb673"][i], 5.0 + i * .7, 3.06, Z + .5); P(ring(.12, .035, 18), ["#ff7a59", "#ffc531", "#2bb673"][i], 5.34 + i * .7, 3.27, Z + .5); }
  { const x = -6.8; P(rod(.42, .36, .6, 28), mat("#d9e2ee", {r: .25, m: .7}), x, 4.96, Z + .5); P(rod(.45, .45, .06, 28), mat("#d9e2ee", {r: .25, m: .7}), x, 5.28, Z + .5); P(ball(.08), "#ff6b57", x, 5.36, Z + .5); P(turned([[0, 0], [.3, 0], [.42, .2], [.4, .22], [.28, .06], [0, .06]], 28), "#ff7ab8", -5.5, 4.66, Z + .5, 1.2); }
  // fairy lights along the top
  const bulbs = ["#ffd23f", "#ff7ab8", "#7fe0d6", "#ff9a3d"]; const pts = []; for (let i = 0; i <= 30; i++) { const x = -8 + i * .533, y = Y2 + .95 - .26 * Math.abs(Math.sin(i / 30 * Math.PI * 4)); pts.push(new T.Vector3(x, y, Z + .3)); if (i % 2) { const o = P(ball(.11, 12), mat(bulbs[(i >> 1) % 4], {r: .3, glow: bulbs[(i >> 1) % 4], gi: .55}), x, y - .14, Z + .32, [1, 1.3, 1]); o.castShadow = false; } }
  P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, .025, 6), "#7a4a3a").castShadow = false;
  const out = bake(g), far = new T.Group(); hills(far); put(far, new T.PlaneGeometry(70, 14), mat("#9bd883", {r: 1}), 0, -7.6, -12).castShadow = false; out.add(bake(far)); out.clouds = [cloud(out, -4, 5.4, -15, 1.1), cloud(out, 5, 4.2, -15.5, .9)]; return out;
}
export const slabPlate = (r) => turned([[0, 0], [r * .6, 0], [r * .95, .05], [r, .075], [r * .92, .08], [r * .6, .035], [0, .035]], 40);

/* eyes that match the other characters: big, dark and shiny */
export function eyes(g, dx, y, z, s = 1, white = false) {
  const hl = new T.MeshBasicMaterial({color: "#ffffff"}), list = [-1, 1].map((k) => { const e = new T.Group(); e.position.set(k * dx, y, z); g.add(e); const open = new T.Group(); e.add(open);
    if (white) put(open, ball(1, 24), "#ffffff", 0, 0, -.03 * s, [.27 * s, .33 * s, .08 * s]).castShadow = false; put(open, ball(1, 24), mat("#2b2340", {r: .16}), 0, 0, 0, [.17 * s, .22 * s, .08 * s]).castShadow = false;
    const h = new T.Group(); open.add(h); put(h, ball(1, 12), hl, .055 * s, .09 * s, .07 * s, [.06 * s, .066 * s, .016 * s]).castShadow = false; put(h, ball(1, 10), hl, -.055 * s, -.08 * s, .065 * s, [.028 * s, .03 * s, .012 * s]).castShadow = false;
    const shut = new T.Mesh(new T.TorusGeometry(.17 * s, .035 * s, 8, 20, Math.PI), mat("#2b2340", {r: .4})); shut.visible = false; e.add(shut); return {e, open, h, shut}; });
  list.t = 2; list.joy = 0; list.look = new T.Vector2(); list.now = new T.Vector2();
  list.step = (dt) => { list.t -= dt; list.joy = Math.max(0, list.joy - dt); if (list.t < 0) list.t = 2 + Math.random() * 3; list.now.lerp(list.look, 1 - Math.exp(-dt * 7)); for (const o of list) { o.shut.visible = list.joy > 0; o.open.visible = !o.shut.visible; o.open.scale.y = list.t < .13 ? .1 : 1; o.h.position.set(list.now.x * .05 * s, list.now.y * .05 * s, 0); o.open.position.set(list.now.x * .06 * s, list.now.y * .06 * s, 0); } };
  return list;
}

/* Big Bun: the giant hungry burger. The top half of the bun lifts up like a lid to eat. */
export class BigBun {
  constructor() {
    const g = this.root = new T.Group(), body = this.body = new T.Group(); g.add(body); const P = (p, geo, m, x, y, z, s) => { const o = put(p, geo, m, x, y, z, s); o.receiveShadow = true; return o; };
    P(body, turned([[0, 0], [1.6, 0], [1.95, .25], [2.0, .6], [1.9, .8]], 48), mat("#e09a45", {r: .45})); P(body, rod(1.93, 1.9, .5, 48), mat("#74412a", {r: .85}), 0, 1.0, 0);
    const wav = (a0, c, y, r0, f) => { const n = 96, V = [0, y, 0], I = []; for (let j = 1; j <= 3; j++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = r0 * [.5, .9, 1.04][j - 1]; V.push(Math.cos(a) * r, y + (j > 1 ? f * Math.sin(a * 14 + a0) * (j - 1) - (j - 1) * .07 : 0), Math.sin(a) * r); } for (let i = 0; i < n; i++) { const b = (i + 1) % n; I.push(0, 1 + b, 1 + i); for (let j = 0; j < 2; j++) I.push(1 + j * n + i, 1 + j * n + b, 1 + (j + 1) * n + i, 1 + j * n + b, 1 + (j + 1) * n + b, 1 + (j + 1) * n + i); } const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(V, 3)); q.setIndex(I); q.computeVertexNormals(); return P(body, q, mat(c, {r: .55, two: 1})); };
    wav(0, "#ffb81f", 1.3, 1.98, .02); wav(1, "#7cc142", 1.42, 2.12, .055); P(body, rod(1.7, 1.75, .12, 44), "#8f1f33", 0, 1.42, 0); const tongue = this.tongue = P(body, ball(1, 26), mat("#ff7f96", {r: .4}), 0, 1.5, .7, [.85, .13, 1.0]);
    const lid = this.lid = new T.Group(); lid.position.set(0, 1.5, -1.5); body.add(lid); const L = new T.Group(); L.position.z = 1.5; lid.add(L); this.face = L;
    const pts = [[1.86, .02], [2.02, .16]]; for (let i = 1; i <= 18; i++) { const a = i / 18 * Math.PI / 2; pts.push([Math.max(0, 2.04 * Math.cos(a)), .16 + 1.72 * Math.sin(a)]); } P(L, turned(pts, 56), mat("#e8a34e", {r: .4})); P(L, rod(1.86, 1.86, .06, 48), mat("#8f1f33", {r: .7}), 0, .02, 0);
    const R = seeded(12), geo = ball(1, 8), sm = mat("#fff3d2", {r: .5}); for (let i = 0; i < 40; i++) { const a = i * 2.4, k = Math.sqrt((i + 1) / 40) * .7, x = Math.cos(a) * 2.04 * k, z = Math.sin(a) * 2.04 * k; if (z > .85) continue; const o = P(L, geo, sm, x, .16 + 1.72 * Math.sqrt(1 - k * k), z, [.08, .05, .13]); o.rotation.set(z * .4, R() * 6, -x * .4); }
    this.eyes = eyes(L, .56, .98, 1.77, 1.5, true); for (const e of this.eyes) { e.e.rotation.x = -.42; } for (const s of [-1, 1]) { const c = P(L, new T.CircleGeometry(.26, 24), new T.MeshBasicMaterial({color: "#ff6f7d", transparent: true, opacity: .45, depthWrite: false}), s * 1.12, .52, 1.71); c.rotation.set(-.12, s * .6, 0); c.castShadow = c.receiveShadow = false; }
    const sm2 = new T.CatmullRomCurve3([[-.45, .5], [-.22, .38], [0, .34], [.22, .38], [.45, .5]].map(([x, y]) => new T.Vector3(x, y, Math.sqrt(2.05 ** 2 - x * x) * .985))); this.smile = P(L, new T.TubeGeometry(sm2, 24, .045, 8), mat("#4a2233", {r: .5}));
    // a spotty scarf and two bread-roll hands
    this.arms = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 1.95, .95, .3); P(a, pill(.17, .7), "#e09a45", s * .28, -.3, .15).rotation.z = s * .7; P(a, ball(.34, 20), mat("#f0b566", {r: .5}), s * .62, -.62, .3); g.add(a); a.s = s; return a; });
    this.open = 0; this.want = 0; this.t = 0; this.fat = 0; this.hop = 0; this.chew = 0; this.wave = 0;
  }
  mouth() { return this.body.localToWorld(new T.Vector3(0, 1.75, .3)); }
  step(dt, calm) {
    this.t += dt; const t = this.t; this.eyes.step(dt); this.chew = Math.max(0, this.chew - dt); this.hop = Math.max(0, this.hop - dt); this.wave = Math.max(0, this.wave - dt); this.fat = Math.max(0, this.fat - dt * .04);
    const w = this.chew > 0 ? .16 + .16 * Math.sin(t * 16) : this.want; this.open += (w - this.open) * Math.min(1, dt * 11); this.lid.rotation.x = -this.open; this.smile.visible = this.open < .1 || this.chew > 0; const k = calm ? 0 : 1;
    this.body.scale.set(1 + this.fat * .16, 1 + k * Math.sin(t * 1.8) * .012 - this.fat * .02, 1 + this.fat * .08); this.body.position.y = (calm ? 0 : Math.abs(Math.sin(t * 7)) * .3 * Math.min(1, this.hop)); this.body.rotation.z = k * (Math.sin(t * .9) * .015 + Math.sin(t * 7) * .06 * Math.min(1, this.hop));
    for (const a of this.arms) { const up = Math.min(1, this.wave + this.hop); a.position.x = a.s * (1.95 + this.fat * .35); a.rotation.z = a.s * (up * 1.9 + k * Math.sin(t * 2 + a.s) * .06 + up * Math.sin(t * 11) * .25); a.position.y = .95 + this.body.position.y; }
  }
}
