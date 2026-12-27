/* Kids Quiz House water park: the plan of the park. Where every pool, slide and thing to play with stands.
   One unit is about one metre. The water is y = 0, the ground is y = DECK, the camera stands on the +z side. */
export const DECK = .32, DEEP = -1.12;
/* how far (x, z) is from the edge of a rounded rectangle: below 0 is inside */
export const rr = (x0, z0, x1, z1, r) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2 - r, hz = (z1 - z0) / 2 - r; const f = (x, z) => { const a = Math.abs(x - cx) - hx, b = Math.abs(z - cz) - hz; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }; f.box = [x0, z0, x1, z1, r]; return f; };
/* the edge itself as points, going round */
export function edge([x0, z0, x1, z1, r], n = 10) { const o = [], c = [[x1 - r, z0 + r, -Math.PI / 2], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, Math.PI / 2], [x0 + r, z0 + r, Math.PI]]; for (const [x, z, a] of c) for (let i = 0; i <= n; i++) { const q = a + i / n * Math.PI / 2; o.push([x + Math.cos(q) * r, z + Math.sin(q) * r]); } return o; }

export const OUTER = rr(-17.3, -10.7, 17.3, 8.6, 5), ISLAND = rr(-14.6, -8.1, 14.6, 6, 3), BIG = rr(-12.4, .6, 3.3, 5.35, 2), WAVES = rr(5.9, .2, 14, 5.4, 1), HOT = rr(11.3, -7.1, 14.1, -4.3, 1.4);
export const POOLS = {big: BIG, waves: WAVES, hot: HOT};
/* what is under (x, z)? */
export function under(x, z) { if (OUTER(x, z) > 0) return "grass"; if (ISLAND(x, z) > 0) return "river"; if (BIG(x, z) < 0) return "big"; if (WAVES(x, z) < 0) return "waves"; if (HOT(x, z) < 0) return "hot"; return "deck"; }
/* the wave pool gets shallow towards its beach on the left */
export const beach = (x) => { const k = Math.max(0, Math.min(1, (x - 5.9) / 3.2)); return DECK + (DEEP - DECK) * k * k * (3 - 2 * k); };
export function floorAt(x, z) { const u = under(x, z); return u === "deck" || u === "grass" ? DECK : u === "waves" ? beach(x) : u === "river" ? -.8 : u === "hot" ? -.75 : DEEP; }
/* keep a point inside a pool, r from its edge */
export function inside(f, p, r) { for (let i = 0; i < 4; i++) { const d = f(p.x, p.z) + r; if (d <= 0) return; const e = .02, gx = (f(p.x + e, p.z) - f(p.x - e, p.z)) / (2 * e), gz = (f(p.x, p.z + e) - f(p.x, p.z - e)) / (2 * e); p.x -= gx * d; p.z -= gz * d; } }

/* the lazy river: one loop, clockwise seen from above, so the front flows to the right */
const RB = [-15.95, -9.4, 15.95, 7.3, 4];
export const RIVER = (() => { const e = edge(RB, 14), p = []; let L = 0; for (let i = 0; i <= e.length; i++) { const q = e[(e.length - i) % e.length]; if (p.length) L += Math.hypot(q[0] - p[p.length - 1].x, q[1] - p[p.length - 1].z); p.push({x: q[0], z: q[1], s: L}); }
  return {L, at(s) { s = ((s % L) + L) % L; let i = 1; while (p[i].s < s) i++; const a = p[i - 1], b = p[i], k = (s - a.s) / (b.s - a.s || 1), d = b.s - a.s || 1; return {x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, tx: (b.x - a.x) / d, tz: (b.z - a.z) / d}; },
    near(x, z) { let best = 0, bd = 1e9; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l)), d = Math.hypot(a.x + dx * k - x, a.z + dz * k - z); if (d < bd) { bd = d; best = a.s + (b.s - a.s) * k; } } return best; }}; })();

/* the slides. pts: the middle of the bottom of the slide, from the top to the splash */
const spin = (() => { const cx = -5.2, cz = -3.7, r = 2, o = [[-7.9, 6.72, cz - r], [-6.6, 6.55, cz - r]], n = 27, a0 = -Math.PI / 2, a1 = Math.PI * 4; for (let i = 0; i <= n; i++) { const k = i / n, a = a0 + (a1 - a0) * k; o.push([cx + Math.cos(a) * r, 6.45 - 5.35 * k, cz + Math.sin(a) * r]); } o.push([cx + r, .72, -1.9], [cx + r, .42, -.3], [cx + r, .4, 1.15]); return o; })();
export const SLIDES = {
  twist: {n: "Twisty slide", R: .66, arc: 1.95, pts: spin, hub: [-5.2, -3.7]},
  raft: {n: "Raft ride", R: 1.5, arc: 1.12, pts: [[-11.0, 5.42, -6.1], [-12.4, 5.3, -6.15], [-14.2, 4.95, -6.3], [-16.1, 4.4, -5.7], [-16.75, 3.75, -4.0], [-15.7, 3.15, -2.75], [-13.6, 2.55, -2.65], [-11.4, 1.75, -2.2], [-9.95, 1.0, -.95], [-9.6, .5, .3], [-9.6, .42, 1.3]]},
  rainbow: {n: "Rainbow slide", lanes: 4, w: 1.04, pts: [[.5, 4.95, -7.0], [.5, 4.82, -6.3], [.5, 4.2, -5.5], [.5, 3.2, -4.7], [.5, 2.75, -3.8], [.5, 2.3, -3.1], [.5, 1.45, -2.2], [.5, 1.12, -1.35], [.5, .72, -.5], [.5, .42, .4], [.5, .42, 1.3]]},
};
export const TOWER = [-9.5, -6.1], BUCKET = [8.7, -5.6], SHROOM = [5.9, -5.3], HIPPO = [12.55, 2.9], CHAIR = [4.6, -.5], CART = [-13.5, 2.6], BOARD = [3.75, 3.6], FALL = [15.95, -2.2];
export const FROGS = [[6.2, -2.6, .5], [8.1, -2.35, 0]], JETS = Array.from({length: 6}, (_, i) => [11 + Math.cos(i / 6 * Math.PI * 2) * 1.05, -2.75 + Math.sin(i / 6 * Math.PI * 2) * .75]);
/* posts and stalls that walkers go round: [x, z, how wide] */
export const ROUND = [[TOWER[0], TOWER[1], 1.75], [SLIDES.twist.hub[0], SLIDES.twist.hub[1], .45], [SHROOM[0], SHROOM[1], .4], [CHAIR[0], CHAIR[1], .55], [CART[0], CART[1], .85], [FROGS[0][0], FROGS[0][1], .5], [FROGS[1][0], FROGS[1][1], .5], [HIPPO[0], HIPPO[1], 1.5], [.5, -7, 2]];
