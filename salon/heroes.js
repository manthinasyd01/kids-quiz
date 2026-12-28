/* Story customers: brave princesses, superheroes and funny animals. All of them were made up for this game.
   To add one: an entry in HEROES (who they are, clothes from the dress-up wardrobe, what they wear on their head), a personality in cast.js,
   and, for something new to wear or a new animal, a piece in GEAR or PARTS below. */
import {T, mat, put, ball, rod, pill, ring, flat, soft, SHAPES} from "../3d/kit.js";

const piece = (k, id, c, c2, p = "plain") => ({k, id, c, c2, p});
export const HEROES = [
  {id: "h_tansy", name: "Princess Tansy", way: "captain", g: "girl", age: 10, c: "#d99e6c", ec: "#7a4a24", h: "bunches", hc: "#6b2f78", fr: 1, gear: "skycrown", gc: "#ffc531", wear: {top: piece("top", "jacket", "#ff6f5e", "#ffe08a")}, look: {eye: 1.04, brow: 1.2, nose: .9}},
  {id: "h_wobble", name: "Captain Wobble", way: "wobbly", g: "boy", age: 8, c: "#f6d2b5", ec: "#4f8a4b", h: "spiky", hc: "#8bd450", mask: "#7b5cff", badge: "#8bd450", wear: {top: piece("top", "jumper", "#7b5cff", "#8bd450")}, look: {cheek: 1.6, chin: 1.4, jaw: .6, nose: 1.2, noseW: 1.2}},
  {id: "h_flumpet", name: "Flumpet", way: "raspberry", beast: "alpaca", g: "girl", age: 8, c: "#f3dfc4", ec: "#4a2c1c", h: "curly", hc: "#d9985a", gear: "bowtop", gc: "#17c1b4", wear: {top: piece("top", "jumper", "#17c1b4", "#fff0b8", "zigzag")}, look: {eye: 1.06, gap: .03, muzzle: 1.25, nose: 0, cheek: .6, brow: .8}},
  {id: "h_bramble", name: "Princess Bramble", way: "wild", g: "girl", age: 13, c: "#5b3421", ec: "#a5772c", h: "beads", hc: "#3a1620", bc: ["#e0457b", "#8bd450", "#ffc531"], gear: "twigs", gc: "#e0457b", wear: {dress: piece("dress", "petal", "#7a9a3c", "#e0457b")}, look: {eye: 1.02, nose: 1.1, noseW: 1.2, chin: .8}},
  {id: "h_whoosh", name: "Granny Whoosh", way: "whoosh", g: "girl", age: 74, c: "#a96b41", ec: "#4a2c1c", h: "bun", hc: "#f1eef6", hk: 1, mask: "#ff8a1f", badge: "#ff8a1f", wear: {top: piece("top", "jumper", "#1fa6e0", "#ff8a1f")}, look: {cheek: 1.5, chin: 1.3, nose: 1.15}},
  {id: "h_splodge", name: "Splodge", way: "splashy", beast: "axolotl", g: "boy", age: 5, c: "#ffc4ae", ec: "#2f6f8f", h: "spiky", hc: "#ffd23f", frill: "#17c1b4", wear: {top: piece("top", "hoodie", "#ffc531", "#ff6f5e")}, look: {eye: 1.0, gap: .05, muzzle: .25, nose: 0, cheek: 1.5, mouth: 1.35, brow: .7}},
];
export const FURS = {alpaca: [["#f3dfc4", "Cream"], ["#fff6ea", "White"], ["#d9a878", "Caramel"], ["#8a5232", "Brown"], ["#5a4a48", "Charcoal"], ["#c9a3ff", "Lilac"], ["#ffb3d1", "Pink"], ["#a9d8ff", "Sky"]], axolotl: [["#ffc4ae", "Peach"], ["#ffc4dc", "Pink"], ["#fff1b8", "Butter"], ["#b9efc9", "Mint"], ["#bfe3ff", "Sky"], ["#d3c1ff", "Lilac"], ["#8d93a8", "Grey"], ["#5a6a78", "Slate"]]};

const gold = () => mat("#ffc531", {r: .25, m: .45});
/* things for the top of the head. They can be moved about or taken off like any bow. Drawn around the middle of the head, sized for a bare head. */
export const GEAR = {
  /* a sky captain's goggles, with a compass star between them */
  skycrown(c) { const g = new T.Group(), leather = mat("#7a3f2a", {r: .7}); const band = put(g, new T.TorusGeometry(1.13, .05, 10, 60, Math.PI * 1.16), leather, 0, 0, 0, [1, 1, 1]); band.rotation.set(Math.PI / 2, 0, -Math.PI * .08);
    for (const s of [-1, 1]) { const q = new T.Group(); q.position.set(s * .33, .06, 1.1); q.rotation.set(-.12, s * .3, 0); const r = put(q, rod(.24, .26, .16, 30), gold()); r.rotation.x = Math.PI / 2; const l = put(q, ball(1, 24), mat("#7fd8ff", {r: .05, m: .1}), 0, 0, .07, [.2, .2, .07]); l.castShadow = false; put(q, ball(1, 8), new T.MeshBasicMaterial({color: "#ffffff"}), .07, .08, .13, [.045, .03, .01]).castShadow = false; g.add(q); }
    put(g, flat(SHAPES.star(4, .4), .1, .04), mat(c, {r: .22, m: .4}), 0, .2, 1.2, .2); put(g, ball(.055, 14), mat("#ff5c6f", {r: .1}), 0, .2, 1.29); return g; },
  /* twigs, leaves, berries and one small snail */
  twigs(c) { const g = new T.Group(), bark = mat("#8a5a33", {r: .85}), leaf = [mat("#7fb83f", {r: .6}), mat("#4f9a45", {r: .6})]; for (const k of [0, 1, 2]) { const t = put(g, new T.TorusGeometry(1.1 + k * .02, .035, 8, 50), bark, 0, k * .035, 0); t.rotation.set(Math.PI / 2 + (k - 1) * .07, (k - 1) * .06, k); }
    for (let i = 0; i < 13; i++) { const a = -2.1 + i * .35, x = Math.sin(a) * 1.13, z = Math.cos(a) * 1.13, l = put(g, ball(1, 14), leaf[i % 2], x, .12 + (i % 3) * .03, z, [.07, .2, .03]); l.rotation.set(.25 * Math.cos(a), a, (i % 2 ? 1 : -1) * .5); if (i % 3 === 1) for (const [u, v] of [[-.05, 0], [.05, .01], [0, .08]]) put(g, ball(.065, 14), mat(c, {r: .2}), x * 1.06 + u, .06 + v, z * 1.06); }
    const s = new T.Group(); s.position.set(.4, .19, 1.13); s.scale.setScalar(1.7); put(s, pill(.035, .2, 10), mat("#ffe0a8", {r: .5}), 0, 0, 0).rotation.z = Math.PI / 2; put(s, ring(.055, .04, 18), mat("#ff8a1f", {r: .4}), -.02, .08, 0); for (const e of [0, 1]) { put(s, rod(.008, .008, .09, 6), mat("#ffe0a8"), .11 + e * .035, .07, 0); put(s, ball(.018, 8), "#2b2340", .11 + e * .035, .12, 0); } g.add(s); return g; },
  /* a floppy bow for a very woolly head */
  bowtop(c) { const g = new T.Group(), m = mat(c, {r: .5}); g.position.y = 0; const b = new T.Group(); b.position.set(.42, .86, .55); b.rotation.set(-.5, .3, -.35); for (const s of [-1, 1]) { const w = put(b, ball(1, 20), m, s * .2, 0, 0, [.2, .14, .08]); w.rotation.z = s * .25; } put(b, ball(.08, 14), mat("#fff0b8", {r: .5}), 0, 0, .04); g.add(b); return g; },
};

/* where each piece sits. Returns its size */
export function seatGear(g, k) { const [y, z, r, s] = {skycrown: [.5, -.04, -.12, .98], twigs: [.52, -.04, -.1, .98], bowtop: [.12, .04, 0, 1.1]}[k]; g.position.set(0, y, z); g.rotation.x = r; g.scale.setScalar(s); return s; }
/* beads in their own colours */
export const threads = (h, c) => { if (c.bc) h.bead.forEach((b, l) => { for (let i = 0; i < b.length; i++) b[i] = c.bc[(l + i) % c.bc.length]; }); };
/* what makes an animal an animal, and a superhero a superhero. H is the person (human.js) */
export function fit(H) {
  const c = H.ch, head = H.head, S = H.skin, two = (f) => [-1, 1].forEach(f);
  if (c.beast === "alpaca") {
    H.ears = []; const inner = mat("#ffb3c1", {r: .7}); two((s) => { const e = new T.Group(); e.position.set(s * .56, .96, .12); e.scale.set(1.15, 1.02, 1.15); e.s = s; const shape = (k, z) => { const g = new T.SphereGeometry(1, 18, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * .17 * k * (1 - .25 * y) - s * .16 * y * y, .45 + y * .46 * (.6 + .4 * k), p.getZ(i) * .09 * k + z); } g.computeVertexNormals(); return g; }; put(e, shape(1, 0), S); put(e, shape(.6, .055), inner); head.add(e); H.ears.push(e); });
    const y = -.355, n = H.front(0, y); put(head, ball(1, 22), mat("#5a3a3a", {r: .3}), 0, y, n.z + .005, [.1, .062, .045]); put(head, ball(1, 8), new T.MeshBasicMaterial({color: "#ffffff"}), .03, y + .03, n.z + .045, [.022, .012, .006]).castShadow = false;
    // two proud front teeth
    two((s) => { const q = H.front(s * .043, -.63); const t = put(head, soft(.08, .11, .035, .018), mat("#fffdf4", {r: .25}), s * .043, -.645, q.z + .012); t.rotation.x = .15; H.teeth = [...(H.teeth || []), t]; });
  }
  if (c.beast === "axolotl") {
    const f = mat(c.frill || "#17c1b4", {r: .5}), tip = mat("#8ff0e4", {r: .5}); H.ears = []; two((s) => { for (const [i, a] of [[0, .62], [1, .08], [2, -.42]]) { const e = new T.Group(); e.position.set(s * .93, .12 - i * .2, -.02); e.rotation.z = s * a; e.s = 0; const w = new T.Group(); e.add(w); w.s = s; w.i = i; const L = .68 - Math.abs(i - 1) * .06; put(w, new T.CapsuleGeometry(.055, L, 5, 12), S, s * L * .55, 0, 0).rotation.z = Math.PI / 2; for (let k = 0; k < 6; k++) for (const u of [-1, 1]) { const o = put(w, ball(1, 10), k % 2 ? tip : f, s * (.2 + k * L * .17), u * (.1 + .02 * k), 0, [.05, .11, .04]); o.rotation.z = -s * u * .5; } put(w, ball(.075, 12), tip, s * (L + .1), 0, 0); head.add(e); H.frills = [...(H.frills || []), w]; } });
    two((s) => put(head, ball(1, 8), H.skin2, s * .04, -.33, H.front(s * .04, -.33).z, [.013, .013, .008])); for (const [x, y, r] of [[-.55, .42, .07], [-.42, .52, .045], [.6, .36, .06], [.5, .48, .035], [-.68, -.12, .045], [.7, -.16, .05]]) { const q = H.front(x, y), o = put(head, ball(1, 14), mat("#ff8f7d", {r: .6}), q.x, q.y, q.z, [r, r, .02]); o.lookAt(q.clone().multiplyScalar(3)); o.castShadow = false; }
  }
}
/* a mask across the eyes, cut to the face. It goes on before the eyes do. */
export function mask(H) {
  const m = mat(H.ch.mask, {r: .45}); m.side = T.DoubleSide; const e = (t) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 5)), .5), top = (t) => -.03 + (.255 + .1 * G(Math.abs(t) - .8, .22) - .09 * G(t, .16)) * e(t), low = (t) => -.03 - (.27 - .15 * G(t, .2)) * e(t); const o = H.patch(0, .8, top, low, m, {bulge: .006, off: .012, nx: 56, ny: 14}); o.castShadow = false; H.head.add(o);
}
const G = (x, w) => Math.exp(-(x * x) / (w * w));
/* a badge on the chest and a collar of cape, worn by superheroes */
export function suit(H) {
  const c = H.ch, f = H.fig; if (!f || !c.badge) return; const d = f.d, J = f.J.chest, g = new T.Group(), m = mat(c.badge, {r: .35}), w = mat("#ffffff", {r: .4}); H.badge = g; J.add(g); const k = d.hr; g.scale.setScalar(k);
  const y = d.Th / k - .78, z = d.tr * d.zs / k + .06; const b = new T.Group(); b.position.set(0, y, z); g.add(b); put(b, rod(.34, .34, .05, 36), w).rotation.x = Math.PI / 2; put(b, rod(.29, .29, .07, 36), m).rotation.x = Math.PI / 2;
  // a short cape, spread out behind the shoulders
  const N = 18, M = 12, pos = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, u = i / N * 2 - 1, w = .62 + v * .95, fold = Math.cos(u * 9) * .06 * v; pos.push(u * w, d.Th / k + .02 - v * 2.3 - (1 - u * u) * .02, -d.tr * d.zs / k * (.75 + .25 * (1 - u * u)) - .05 - v * .22 + fold - (1 - Math.abs(u)) * .05); if (i < N && j < M) { const a = j * (N + 1) + i; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } }
  const cg = new T.BufferGeometry(); cg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals(); const cm = new T.MeshStandardMaterial({color: c.badge, roughness: .6, side: T.DoubleSide}); put(g, cg, cm); for (const s of [-1, 1]) put(g, ball(.1, 16), gold(), s * .5, d.Th / k - .06, d.tr * d.zs / k * .62, [1, 1, .6]);
  if (c.id === "h_wobble") { put(b, ball(1, 20), mat("#7b5cff", {r: .15}), 0, -.02, .05, [.17, .13, .06]); put(b, rod(.2, .2, .03, 24), w, 0, -.13, .06, [1, 1, .3]); put(b, ball(.035, 10), "#ff5c93", 0, .13, .07); } else for (const i of [0, 1, 2]) put(b, pill(.028, .2 + i * .05, 10), w, .02 - i * .02, .1 - i * .1, .06).rotation.z = Math.PI / 2 - .15;
}
