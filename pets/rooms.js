/* Kids Quiz House pets: the places. Each is one painted mesh (so it is quick to draw) plus a few things that move.
   new Room(id, {tall, calm}) -> .root, .spots, .step(dt), .poke(x, z, name). Ground is y = 0, the camera looks from +z. */
import {T, mat, put, ball, rod, ring, flat, SHAPES} from "../3d/kit.js";
import {Forge, fade, dice} from "../sea/forge.js";
const PI = Math.PI;
const S = (n = 14) => new T.SphereGeometry(1, n, Math.round(n * .65)), C = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), K = (r, h, n = 12) => new T.ConeGeometry(r, h, n), BX = (w, h, d) => new T.BoxGeometry(w, h, d);

export const OUT = {
  home: {n: "Home", sky: ["#ffe9d2", "#ffe9d2"], ground: "#ffdfc4", find: "toy box"},
  park: {n: "Park", sky: ["#8fd3ff", "#e4f7ff"], ground: "#cdeca0", find: "leaf pile"},
  beach: {n: "Beach", sky: ["#6cc8fb", "#d9f4ff"], ground: "#ffeec2", find: "sand pile"},
  snow: {n: "Snow", sky: ["#a7c4f2", "#f0f5ff"], ground: "#e3ecff", find: "snow pile"},
};
const cushion = (F, x, y, z, w, h, d, c) => F.add(S(18), c, [x, y, z], [w, h, d]);
function tree(F, x, z, s, a = "#58b04e", b = "#7fd06a") { F.add(C(.11, .17, 1.3, 10), "#94603a", [x, .65 * s, z], s); for (const [dx, dy, dz, r] of [[0, 1.75, 0, .72], [-.5, 1.4, .1, .5], [.52, 1.42, .05, .52], [.08, 1.35, .42, .48]]) F.add(S(14), fade(a, b, -.7, .8), [x + dx * s, dy * s, z + dz * s], r * s); }
function pine(F, x, z, s) { F.add(C(.09, .13, .5, 8), "#80553b", [x, .25 * s, z], s); for (let i = 0; i < 3; i++) { F.add(K(.72 - i * .17, .85, 12), "#3f8f74", [x, (.75 + i * .5) * s, z], s); F.add(K(.5 - i * .13, .46, 12), "#ffffff", [x, (.98 + i * .5) * s, z], s); } }
const flower = (F, x, y, z, c, s = 1) => { F.add(C(.012, .016, .2, 5), "#4fa04b", [x, y + .1 * s, z], s); for (let i = 0; i < 5; i++) F.add(S(7), c, [x + Math.cos(i * 1.257) * .055 * s, y + (.22 + Math.sin(i * 1.257) * .055) * s, z + .01], [.036 * s, .036 * s, .016 * s]); F.add(S(7), "#ffd84d", [x, y + .22 * s, z + .025 * s], .028 * s); };

const BUILD = {
  home(R, F, o) {
    const w = o.tall ? 3.3 : 5.2, zb = -2.5, wall = o.wall || "#ffdcc0";
    F.add(BX(w * 2, .1, 11.4), (x, y, z, c) => { const i = Math.floor((x + 40) / .62), k = Math.sin(i * 91.7) * .5 + .5; c.set("#d99a63").lerp(new T.Color("#eab482"), k * .8); }, [0, -.05, 3.1]);
    for (let i = 0; i <= Math.ceil(w * 2 / .62); i++) F.add(BX(.018, .012, 11.4), "#bd7f4d", [-w + i * .62, .002, 3.1]);
    F.add(BX(w * 2, 4.4, .12), wall, [0, 2.2, zb]); for (let i = 0; i * .55 < w * 2; i++) F.add(BX(.2, 3.5, .01), "#ffe8d3", [-w + .3 + i * .55, 2.65, zb + .066]); F.add(BX(w * 2, .9, .05), "#fff8ee", [0, .45, zb + .08]); F.add(BX(w * 2, .07, .1), "#ffffff", [0, .92, zb + .1]);
    for (const s of [-1, 1]) F.add(BX(.12, 4.4, 11), s < 0 ? "#f6cfae" : "#f9d5b6", [s * w, 2.2, 3]);
    // window with a garden outside
    const wx = o.tall ? -.9 : -1.35; F.add(BX(1.75, 1.45, .06), "#ffffff", [wx, 2.05, zb + .09]); F.add(BX(1.55, 1.25, .02), fade("#d5f3ff", "#8fd3ff", -.6, .6), [wx, 2.05, zb + .125]); F.add(S(12), "#8bd46a", [wx - .35, 1.42, zb + .13], [.6, .32, .012]); F.add(S(12), "#6fc058", [wx + .35, 1.4, zb + .135], [.5, .26, .012]); F.add(BX(.06, 1.25, .04), "#ffffff", [wx, 2.05, zb + .145]); F.add(BX(1.55, .06, .04), "#ffffff", [wx, 2.05, zb + .145]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) F.add(S(10), i % 2 ? "#ff8fb1" : "#ff7aa3", [wx + s * (1.02 + (i - 1.5) * .09), 2.0, zb + .2], [.09, .95, .07]); F.add(C(.035, .035, 2.7, 8), "#c98b3c", [wx, 2.92, zb + .2], 1, [0, 0, PI / 2]);
    // rug
    for (const [r, c, y] of [[1.75, "#5fc6b6", .006], [1.55, "#fff6e4", .011], [1.32, "#5fc6b6", .016], [1.0, "#8adacb", .021]]) F.add(C(1, 1, .01, 40), c, [0, y, .35], [r, 1, r * .72]);
    // basket bed
    const bx = o.tall ? -1.35 : -2.55, bz = -1.35; R.spots.bed = [bx, bz]; F.at([bx, 0, bz], [0, .2, 0], 1, () => { F.add(new T.TorusGeometry(.78, .2, 10, 30), fade("#b9763f", "#dfa269", -.2, .2, 2), [0, .2, 0], [1, .86, 1], [-PI / 2, 0, 0]); cushion(F, 0, .14, 0, .76, .15, .64, "#ff9dbb"); for (let i = 0; i < 7; i++) F.add(S(8), "#ffffff", [Math.cos(i * 2.4) * .5 * Math.sqrt(i / 7), .28, Math.sin(i * 2.4) * .42 * Math.sqrt(i / 7)], [.05, .012, .05]); });
    // bowls on a mat, toy box, plant, picture
    const mx = o.tall ? 1.45 : 2.5; R.spots.bowl = [mx - .2, -.75]; F.add(BX(1.1, .02, .5), "#ffe08a", [mx - .1, .012, -1.0]); R.spots.find = [mx + .15, -1.85]; F.at([mx + .15, 0, -2.0], [0, 0, 0], 1, () => { F.add(BX(1.15, .6, .55), "#7b9cff", [0, .3, 0]); F.add(BX(1.2, .08, .6), "#ffffff", [0, .62, 0]); F.add(S(12), "#ff6b86", [-.3, .72, 0], .2); F.add(S(12), "#ffd84d", [.08, .74, .05], .18); F.add(S(12), "#5fd093", [.36, .7, -.03], .17); });
    if (!o.tall) { F.at([4.2, 0, -1.7], [0, 0, 0], 1, () => { F.add(C(.24, .18, .42, 16), "#ff8a5c", [0, .21, 0]); for (let i = 0; i < 9; i++) F.add(S(9), i % 2 ? "#4fae5a" : "#6cc873", [Math.cos(i * 2.4) * .24, .75 + (i % 3) * .22, Math.sin(i * 2.4) * .2], [.13, .36, .06], [0, i * 2.4, .4 * Math.cos(i * 2.4)]); }); }
    F.at([o.tall ? 1.45 : 1.75, 2.25, zb + .1], [0, 0, 0], 1, () => { F.add(BX(1.0, .85, .05), "#c98b3c", [0, 0, 0]); F.add(BX(.86, .71, .02), "#fff6e4", [0, 0, .03]); F.add(S(12), "#ff8fb1", [0, -.08, .04], [.17, .14, .012]); for (const [x, y] of [[-.2, .08], [-.07, .2], [.07, .2], [.2, .08]]) F.add(S(9), "#ff8fb1", [x, y, .04], [.062, .08, .012]); });
    R.box = [w - .7, -1.7, 1.75];
  },
  park(R, F, o) {
    const d = dice(5); ground(F, "#97d873", "#7cc65f"); for (const [x, z, r] of [[-7, -11, 4.6], [1.5, -13, 5.6], [8.5, -11, 4.4]]) F.add(S(22), fade("#7cc65f", "#a7e08a", -.2, .9), [x, -1.4, z], [r, 3.1, 2.4]);
    F.add(new T.TorusGeometry(5.2, .55, 4, 40, 1.8), "#f1dba9", [1.5, .0, -6.2], [1.2, 1, .02], [-PI / 2, 0, -2.4]); for (const [x, z, s] of [[-4.6, -3.4, 1.3], [4.7, -3.7, 1.5], [-2.2, -5.4, 1.1], [2.6, -6.2, 1.2]]) if (!o.tall || Math.abs(x) < 4.65) tree(F, x * (o.tall ? .62 : 1), z, s);
    R.spots.pond = [o.tall ? -1.5 : -2.5, -1.9]; F.add(C(1, 1, .02, 36), "#e6d6a2", [R.spots.pond[0], .005, -2.0], [1.28, 1, .74]); F.add(C(1, 1, .02, 36), fade("#58bdf0", "#8fdcff", -1, 1, 2), [R.spots.pond[0], .012, -2.0], [1.12, 1, .62]); for (const [x, z] of [[-.4, .1], [.45, -.2]]) F.add(C(.17, .17, .012, 16), "#58b56a", [R.spots.pond[0] + x, .03, -2 + z]);
    F.at([o.tall ? 0 : .3, 0, -3.2], [0, 0, 0], 1, () => { for (const y of [.45, .72, .92]) F.add(BX(1.7, .11, y < .5 ? .5 : .07), "#e0a35f", [0, y, y < .5 ? .1 : -.16]); for (const s of [-1, 1]) F.add(BX(.1, .9, .4), "#6d7686", [s * .68, .45, 0]); });
    R.spots.find = [o.tall ? 1.55 : 2.7, -1.5]; const p = R.spots.find; for (let i = 0; i < 46; i++) { const a = d() * 7, q = Math.sqrt(d()) * .8, h = (1 - q / .85) * .42; F.add(S(6), d.pick(["#ff9f4d", "#ffc531", "#e8693f", "#d9a441"]), [p[0] + Math.cos(a) * q, .05 + h * d(.6, 1.1), p[1] - .15 + Math.sin(a) * q * .7], [.13, .03, .09], [d(-.6, .6), d(6), d(-.6, .6)]); }
    for (let i = 0; i < 26; i++) { const x = d(-5.5, 5.5), z = d(-4.4, 2.4); if (Math.abs(x) < 1.7 && z > -1.5 || Math.hypot(x - R.spots.pond[0], z + 2) < 1.5 || Math.hypot(x - p[0], z - p[1]) < 1) continue; flower(F, x, 0, z, d.pick(["#ff8fc0", "#ffffff", "#c9a3ff", "#ffd1e6"]), 1.1); } tufts(F, d, "#6fba52"); clouds(F, d); R.box = [o.tall ? 1.9 : 3.4, -1.5, 1.7];
  },
  beach(R, F, o) {
    const d = dice(9); ground(F, "#ffe6a8", "#f6d68f"); F.add(BX(60, .02, 14), fade("#2fa8ee", "#7fe0ee", -5, 6.6, 2), [0, .012, -10.4]); R.sea = true;
    F.at([o.tall ? 1.55 : 3.0, 0, -2.0], [0, 0, .12], 1, () => { F.add(C(.035, .035, 2.6, 8), "#ffffff", [0, 1.3, 0]); for (let i = 0; i < 8; i++) { const g = new T.SphereGeometry(1, 6, 5, i * PI / 4, PI / 4, 0, PI / 2); F.add(g, i % 2 ? "#ffffff" : "#ff6b86", [0, 2.35, 0], [1.25, .5, 1.25]); } }); F.add(BX(.95, .03, 1.7), (x, y, z, c) => c.set(Math.floor((z + 9) / .24) % 2 ? "#17c1b4" : "#ffffff"), [o.tall ? 1.1 : 2.35, .02, -1.5], 1, [0, .15, 0]);
    const c = o.tall ? -1.5 : -2.9; F.at([c, 0, -2.3], [0, .3, 0], .8, () => { const q = "#eec878", e = "#f7d892"; F.add(BX(1.3, .5, .9), q, [0, .25, 0]); for (const [x, z] of [[-.62, .42], [.62, .42], [-.62, -.42], [.62, -.42]]) { F.add(C(.2, .25, .85, 12), e, [x, .42, z]); F.add(K(.24, .3, 12), q, [x, 1, z]); } F.add(C(.24, .3, .75, 12), e, [0, .7, 0]); F.add(K(.28, .34, 12), q, [0, 1.24, 0]); F.add(C(.012, .012, .4, 5), "#ffffff", [0, 1.55, 0]); F.add(BX(.24, .15, .01), "#ff6b86", [.12, 1.67, 0]); F.add(BX(.24, .3, .02), "#b98a45", [0, .15, .46]); });
    R.spots.find = [o.tall ? -.2 : .5, -1.95]; const p = R.spots.find; F.add(S(18), fade("#f3cf82", "#ffe6a8", -.3, 1), [p[0], 0, p[1] - .2], [.72, .4, .5]); F.at([p[0] + .5, .42, p[1] - .2], [0, 0, -.35], 1, () => { F.add(C(.022, .022, .75, 8), "#c98b3c", [0, .15, 0]); F.add(BX(.2, .26, .03), "#ff6b57", [0, -.28, 0]); F.add(BX(.2, .04, .04), "#ff6b57", [0, .53, 0]); });
    for (let i = 0; i < 18; i++) { const x = d(-5, 5), z = d(-2.8, 2.4); if (Math.abs(x) < 1.3 && z > -1.2) continue; if (i % 3) F.add(S(8), d.pick(["#ffd1dc", "#ffffff", "#ffc9a3"]), [x, .03, z], [.075, .04, .06], [0, d(6), 0]); else for (let k = 0; k < 5; k++) F.add(S(7), "#ff9f4d", [x + Math.cos(k * 1.257) * .07, .03, z + Math.sin(k * 1.257) * .07], [.07, .026, .032], [0, -k * 1.257, 0]); } clouds(F, d); R.box = [o.tall ? 1.9 : 3.4, -1.5, 1.7]; R.spots.pond = [o.tall ? -.9 : -1.4, -3.1];
  },
  snow(R, F, o) {
    const d = dice(3); ground(F, "#ffffff", "#e6edfb"); for (const [x, z, r] of [[-6, -10, 5], [2.5, -12, 6], [8, -9.5, 4]]) F.add(S(22), fade("#d5e2f8", "#ffffff", -.1, .8), [x, -1.2, z], [r, 3.4, 2.4]);
    for (const [x, z, s] of [[-4.5, -3.2, 1.3], [4.6, -3.4, 1.45], [-2.6, -5, 1.1], [3.2, -5.6, 1.2], [.4, -6.2, 1.1]]) pine(F, x * (o.tall ? .6 : 1), z, s);
    const s = o.tall ? -1.5 : -2.6; F.at([s, 0, -1.9], [0, .35, 0], 1, () => { for (const [y, r] of [[.42, .52], [1.08, .38], [1.6, .28]]) F.add(S(20), fade("#dfe9fb", "#ffffff", -.8, .3), [0, y, 0], r); for (const x of [-.1, .1]) F.add(S(8), "#2b2340", [x, 1.68, .25], .035); F.add(K(.05, .28, 10), "#ff8a1f", [0, 1.6, .38], 1, [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) F.add(S(8), "#2b2340", [0, .95 + i * .14, .365 - Math.abs(i - 1) * .015], .032); F.add(new T.TorusGeometry(.27, .07, 8, 24), "#e8392f", [0, 1.37, 0], 1, [PI / 2, 0, 0]); F.add(BX(.13, .42, .05), "#e8392f", [.18, 1.18, .27], 1, [-.15, 0, .15]); F.add(C(.25, .27, .3, 18), "#7b5cff", [0, 1.96, 0]); F.add(C(.38, .38, .04, 20), "#7b5cff", [0, 1.82, 0]); for (const q of [-1, 1]) F.add(C(.018, .024, .6, 6), "#80553b", [q * .55, 1.18, 0], 1, [0, 0, q * -1.0]); });
    R.spots.find = [o.tall ? 1.45 : 2.5, -1.5]; const p = R.spots.find; for (const [x, y, r] of [[0, .1, .55], [-.35, .05, .36], [.4, .05, .4], [.05, .38, .3]]) F.add(S(14), fade("#d6e3f8", "#ffffff", -.7, .4), [p[0] + x, y, p[1] - .25], [r, r * .75, r * .8]);
    R.snow = true; clouds(F, d); R.box = [o.tall ? 1.9 : 3.4, -1.5, 1.7];
  },
  vet(R, F, o) {
    const w = o.tall ? 3.8 : 7.4, zb = -2.7; F.add(BX(w * 2, .1, 11.6), "#eafaf4", [0, -.05, 3.1]); for (let i = -11; i < 12; i++) for (let j = 0; j < 14; j++) if ((i + j) % 2 && Math.abs(i * .7) < w + .3) F.add(BX(.7, .012, .7), "#c9ecdf", [i * .7, .002, -2.2 + j * .7]);
    F.add(BX(w * 2, 4.8, .12), "#fff4dc", [0, 2.4, zb]); F.add(BX(w * 2, 1.05, .05), "#8fd9c8", [0, .52, zb + .08]); F.add(BX(w * 2, .07, .1), "#ffffff", [0, 1.07, zb + .1]); const paw = (x, y, s, c, r = 0) => F.at([x, y, zb + .07], [0, 0, r], s, () => { F.add(S(9), c, [0, -.06, 0], [.12, .1, .012]); for (const [a, b] of [[-.14, .06], [-.05, .14], [.05, .14], [.14, .06]]) F.add(S(8), c, [a, b, 0], [.042, .055, .012]); }); const d = dice(4); for (let i = 0; i < 16; i++) { const x = -w + .5 + (i % 8) * (w * 2 - 1) / 7, y = i < 8 ? 3.75 : 1.6; if (i < 8 && Math.abs(x) < 1.4) continue; paw(x + d(-.2, .2), y + d(-.15, .15), .8, "#ffe2b5", d(-.4, .4)); }
    // sign
    const sx = o.tall ? 0 : 0; F.add(BX(1.9, .62, .08), "#ff7aa3", [sx, 3.86, zb + .12]); F.add(BX(1.78, .5, .02), "#ffffff", [sx, 3.86, zb + .17]); F.add(flat(SHAPES.heart(), .1, .05), "#e0457b", [sx, 3.86, zb + .2], .19); F.at([0, 0, .13], [0, 0, 0], 1, () => { paw(sx - .55, 3.84, 1.15, "#17b3a6"); paw(sx + .55, 3.84, 1.15, "#17b3a6"); });
    // picture screen for looking at bones
    const lx = 0; R.spots.screen = [lx, 2.78, zb + .14]; F.add(BX(1.62, 1.22, .1), "#5b6b86", [lx, 2.78, zb + .08]);
    // shelves
    const hx = o.tall ? -1.55 : -2.6; for (const y of [1.75, 2.45]) { F.add(BX(1.7, .07, .36), "#ffffff", [hx, y, zb + .22]); const cols = ["#ff8fb1", "#8fd0ff", "#ffd84d", "#8ed081", "#c9a3ff"]; for (let i = 0; i < 5; i++) { const x = hx - .62 + i * .31, c = cols[(i + (y > 2 ? 2 : 0)) % 5]; if ((i + (y > 2 ? 1 : 0)) % 3 === 0) { F.add(C(.1, .11, .26, 12), c, [x, y + .17, zb + .22]); F.add(C(.055, .07, .09, 10), "#ffffff", [x, y + .34, zb + .22]); } else if (i % 2) F.add(BX(.2, .3, .16), c, [x, y + .19, zb + .22]); else { F.add(C(.11, .11, .2, 14), "#ffffff", [x, y + .14, zb + .22]); F.add(C(.115, .115, .05, 14), c, [x, y + .26, zb + .22]); } } }
    if (!o.tall) { F.at([-4.3, 0, -1.9], [0, 0, 0], 1, () => { F.add(C(.26, .2, .5, 16), "#ffffff", [0, .25, 0]); for (let i = 0; i < 9; i++) F.add(S(9), i % 2 ? "#4fae5a" : "#6cc873", [Math.cos(i * 2.4) * .26, .85 + (i % 3) * .24, Math.sin(i * 2.4) * .2], [.14, .4, .06], [0, i * 2.4, .4 * Math.cos(i * 2.4)]); }); F.at([4.3, 0, -1.8], [0, -.3, 0], 1, () => { F.add(BX(1.1, .9, .6), "#ffffff", [0, .45, 0]); for (const y of [.25, .62]) { F.add(BX(.98, .3, .02), "#8fd9c8", [0, y, .31]); F.add(S(8), "#ffffff", [0, y, .34], .045); } F.add(S(14), "#ff8a5c", [-.25, 1.05, 0], [.22, .16, .18]); F.add(C(.12, .12, .22, 14), "#7b9cff", [.25, 1.01, 0]); }); }
    // the table: a big soft cushion on a round leg
    const y = R.tableY = .72; F.add(C(.34, .5, y - .2, 24), "#ffffff", [0, (y - .2) / 2, 0]); F.add(C(1, 1, .16, 40), "#ffffff", [0, y - .2, 0], [1.42, 1, .82]); F.add(S(36), fade("#33b8a6", "#7fe0d0", -.6, .8), [0, y - .11, 0], [1.44, .13, .84]); R.box = [w - .7, -1.7, 1.75];
  },
};
function ground(F, a, b) { F.add(C(1, 1, .1, 48), (x, y, z, c) => { c.set(a); }, [0, -.05, -2], [26, 1, 15]); const d = dice(11); for (let i = 0; i < 22; i++) F.add(C(1, 1, .01, 14), b, [d(-7, 7), .001 + i * .0002, d(-5, 3)], [d(.3, .9), 1, d(.12, .34)]); }
const tufts = (F, d, c) => { for (let i = 0; i < 34; i++) { const x = d(-6, 6), z = d(-4.6, 2.6); for (let k = -1; k < 2; k++) F.add(K(.022, .15, 4), c, [x + k * .04, .06, z], 1, [0, 0, -k * .35]); } };
const clouds = (F, d) => { for (const [x, y, z] of [[-6, 6.4, -15], [3, 7.4, -16], [9.5, 6, -15]]) for (let i = 0; i < 4; i++) F.add(S(12), "#ffffff", [x + (i - 1.5) * .95, y + (i % 2) * .3, z], [.95, .5 + (i % 2) * .14, .5]); };

export class Room {
  constructor(id, o = {}) {
    this.id = id; this.calm = o.calm; this.root = new T.Group(); this.spots = {}; this.t = 0; const F = new Forge(); BUILD[id](this, F, o); this.mat = new T.MeshStandardMaterial({vertexColors: true, roughness: .92}); const m = this.mesh = new T.Mesh(F.geo(), this.mat); m.receiveShadow = true; m.castShadow = false; this.root.add(m); this.inside = id === "home" || id === "vet";
    if (this.sea) { const g = this.foam = put(this.root, new T.PlaneGeometry(40, .5), mat("#ffffff", {a: .85, r: .8}), 0, .03, -3.6); g.rotation.x = -PI / 2; g.castShadow = false; }
    if (id === "vet") { this.screen = put(this.root, new T.PlaneGeometry(1.5, 1.1), new T.MeshStandardMaterial({color: "#22345c", roughness: .5}), ...this.spots.screen); this.screen.castShadow = false; }
  }
  /* a shape for soft shadows from the big things only */
  step(dt) { this.t += dt; if (this.foam) { this.foam.position.z = -3.55 + Math.sin(this.t * .8) * .22 * (this.calm ? .3 : 1); } }
}
