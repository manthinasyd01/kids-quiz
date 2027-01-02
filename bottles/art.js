/* Kids Quiz House: bottles. Every shape, lid, sticker, pen and lettering, and how a bottle is drawn. Flat pictures only, made with the house's own tools (houses/kinds.js), and nothing leaves the device.
   A bottle in the save is a small card: {k: shape, l: lid, lc: lid colour, c: colour, f: finish, p: pattern, c2: pattern colour or "rainbow",
   i: [what was drawn: [pen, colour, width, points]], t: [stickers: [id, x, y, colour, size, turn]], w: [words: {t, s: lettering, c, l: which way it runs, x, y, z: size, r: turn, b: 1 if it's the bottle's own name}], n: its name, x: 1 for one that was here at the start}. */
const K = window.KQHouses, {R, C, E, L, G, rows, star, heart, flower, okCol, xml, def, make} = K.T;
export const INK = "#14245c", BOW = K.BOW;
const mix = (a, b, t) => { const f = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), x = f(a), y = f(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
export const dk = (c, t = .2) => mix(c, "#0d1440", t), lt = (c, t = .4) => mix(c, "#ffffff", t);
const lum = (c) => [1, 3, 5].reduce((s, i, j) => s + parseInt(c.slice(i, i + 2), 16) * [.299, .587, .114][j], 0);
const two = (fn) => fn(-1) + fn(1), ln = (d, c, w = 2) => L(d, "none", c, w), n1 = (v) => Math.round(v * 10) / 10;
const lin = (stops, x2, y2, x1 = 0, y1 = 0) => def(`<linearGradient id="@" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`);
const soft = (p, r) => p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], to = (e) => { const d = Math.hypot(e[0] - q[0], e[1] - q[1]), t = Math.min(.5, r / d); return `${n1(q[0] + (e[0] - q[0]) * t)} ${n1(q[1] + (e[1] - q[1]) * t)}`; }; return `${i ? "L" : "M"}${to(a)}Q${n1(q[0])} ${n1(q[1])} ${to(b)}`; }).join("") + "Z";
const eyes = (x, y, r = 2.6, gap = 9) => two((s) => C(x + s * gap, y, r, INK) + C(x + s * gap - r * .3, y - r * .35, r * .38, "#fff"));

// ------------------------------------------------------------------ the shapes
/* x is measured from the middle, y from the table upwards (so it's negative). d: the bottle. nk: [top of the neck, half its width]. at: [y, width] where words sit best. b: [left, right]. under(q): what stands behind it. over(q): lines on it */
const STAR = (() => { const cy = -56.6, p = (i) => { const a = Math.PI * i / 5 - Math.PI / 2, r = i % 2 ? 41 : 70; return [Math.cos(a) * r, cy + Math.sin(a) * r]; }; return soft([[-17, -152], [17, -152], [19, -100], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(p), [-19, -100]], 8); })();
export const SHAPES = {
  classic: {n: "Water bottle", d: "M-38-9V-116C-38-138-21-141-21-156H21C21-141 38-138 38-116V-9Q38 0 29 0H-29Q-38 0-38-9Z", nk: [-156, 21], at: [-70, 68], b: [-38, 38]},
  sport: {n: "Sports bottle", d: "M-41-9V-58C-41-70-33-74-33-84S-41-98-41-108V-126C-41-142-26-145-26-156H26C26-145 41-142 41-126V-108C41-98 33-94 33-84S41-70 41-58V-9Q41 0 32 0H-32Q-41 0-41-9Z", nk: [-156, 26], at: [-36, 74], b: [-41, 41], over: () => ln("M-33-90Q0-84 33-90M-33-78Q0-72 33-78", "rgba(13,20,64,.16)", 2.4)},
  chunky: {n: "Big bottle", d: "M-51-12V-112Q-51-130-34-132L-25-134V-156H25V-134L34-132Q51-130 51-112V-12Q51 0 39 0H-39Q-51 0-51-12Z", nk: [-156, 25], at: [-66, 92], b: [-51, 51]},
  milk: {n: "Milk bottle", d: "M-43-9V-82C-43-112-21-118-21-140V-156H21V-140C21-118 43-112 43-82V-9Q43 0 34 0H-34Q-43 0-43-9Z", nk: [-156, 21], at: [-54, 76], b: [-43, 43]},
  cup: {n: "Smoothie cup", d: "M-35-9L-47-126Q-48-141-36-145L-24-149V-156H24V-149L36-145Q48-141 47-126L35-9Q34 0 26 0H-26Q-34 0-35-9Z", nk: [-156, 24], at: [-80, 78], b: [-48, 48]},
  wavy: {n: "Wavy bottle", d: "M-32-1C-48-4-52-32-38-46-52-58-52-84-38-95-50-107-46-132-22-141V-156H22V-141C46-132 50-107 38-95 52-84 52-58 38-46 52-32 48-4 32-1Q28 0 24 0H-24Q-28 0-32-1Z", nk: [-156, 22], at: [-70, 80], b: [-50, 50]},
  potion: {n: "Potion bottle", d: "M-17-156V-113C-45-106-60-84-60-57-60-24-36 0-16 0H16C36 0 60-24 60-57 60-84 45-106 17-113V-156Z", nk: [-156, 17], at: [-56, 98], b: [-60, 60]},
  drop: {n: "Raindrop bottle", d: "M-16-156V-141C-20-116-57-92-57-51-57-19-32 0-14 0H14C32 0 57-19 57-51 57-92 20-116 16-141V-156Z", nk: [-156, 16], at: [-48, 92], b: [-57, 57]},
  cloud: {n: "Cloud bottle", d: "M-34 0A26 26 0 0 1-48-44 26 26 0 0 1-44-90 28 28 0 0 1-18-124V-156H18V-124A28 28 0 0 1 44-90 26 26 0 0 1 48-44 26 26 0 0 1 34 0Z", nk: [-156, 18], at: [-60, 96], b: [-62, 62]},
  heart: {n: "Heart bottle", d: "M-15-152V-131C-21-139-32-141-42-137-61-130-69-108-61-84-52-56-27-24-13-7Q-7 0 0 0 7 0 13-7C27-24 52-56 61-84 69-108 61-130 42-137 32-141 21-139 15-131V-152Z", nk: [-152, 15], at: [-94, 98], b: [-64, 64], under: (q) => E(0, -3, 30, 7, dk(q.lc, .25)) + E(0, -5, 30, 7, q.lc)},
  star: {n: "Star bottle", d: STAR, nk: [-152, 17], at: [-60, 76], b: [-66, 66]},
  rocket: {n: "Rocket bottle", d: "M-35-10V-92C-35-118-23-136-17-152H17C23-136 35-118 35-92V-10Q35 0 26 0H-26Q-35 0-35-10Z", nk: [-152, 17], at: [-46, 62], b: [-60, 60], under: (q) => two((s) => L(`M${s * 30}-58Q${s * 61}-40 ${s * 60}-3 ${s * 59} 2 ${s * 54}-2 ${s * 46}-12 ${s * 30}-12Z`, q.lc) + ln(`M${s * 38}-44Q${s * 52}-32 ${s * 53}-12`, "rgba(255,255,255,.5)", 3))},
  robot: {n: "Robot bottle", d: "M-43-8V-112Q-43-124-31-124H-19V-152H19V-124H31Q43-124 43-112V-8Q43 0 35 0H-35Q-43 0-43-8Z", nk: [-152, 19], at: [-40, 74], b: [-64, 64], under: (q) => two((s) => ln(`M${s * 40}-92Q${s * 62}-90 ${s * 58}-58`, dk(q.lc, .12), 9) + C(s * 58, -52, 9, q.lc) + C(s * 58, -46, 5, "#fffdf5") + R(s * 47 - 4, -100, 8, 16, dk(q.lc, .3), 3)), over: () => two((s) => two((t) => C(s * 36, -62 + t * 54, 2.4, "rgba(13,20,64,.28)")))},
  dino: {n: "Dinosaur bottle", d: "M-41-10V-88C-41-116-21-126-19-152H19C21-126 41-116 41-88V-10Q41 0 31 0H-31Q-41 0-41-10Z", nk: [-152, 19], at: [-54, 72], b: [-54, 66], under: (q) => L("M34-34Q58-32 66-52 70-18 48-6 40-2 32-4Z", q.lc) + [[-22, -134, 30], [-34, -112, 16], [-41, -88, 4], [-42, -64, 0], [-42, -40, 0], [-41, -18, -6]].map(([x, y, a]) => `<path d="M5-13L-15-1Q-17 1-15 3L5 13Z" fill="${q.lc}" transform="translate(${x} ${y}) rotate(${a})"/>`).join("") + two((s) => E(s * 24, -1, 15, 6, q.lc))},
};
export const ORDER = Object.keys(SHAPES);

// ------------------------------------------------------------------ the lids, drawn for a neck 22 wide each way, sitting on 0 and going up
const cap = (c, h = 16) => R(-25, -h, 50, h + 11, c, 6) + R(-25, -h, 50, 5, "rgba(255,255,255,.38)", 3) + rows(7, (i) => R(-20 + i * 6.200, -h + 8, 2.600, h - 1, "rgba(13,20,64,.13)", 1.300)), face = (y, c) => eyes(0, y, 2.700, 10) + ln(`M-4 ${y + 6}q4 4 8 0`, INK, 1.900) + two((s) => E(s * 16, y + 5, 3.400, 2.200, "#ff6f91", `opacity=".6"`)), head = (c, y = -17) => E(0, y, 29, 23, c) + R(-23, -8, 46, 18, c, 6) + E(-9, y - 12, 9, 4.500, "rgba(255,255,255,.35)");
export const LIDS = {
  twist: ["Twist lid", (c) => cap(c)],
  straw: ["Bendy straw", (c, d) => ln("M5-10V-44Q5-49 10-51L26-58", d, 7.500) + ln("M5-22h.1M5-34h.1M14-53l.1 0", "#fffdf5", 7.500) + cap(c, 13) + R(-3, -17, 16, 6, dk(c, .15), 3)],
  sip: ["Sippy lid", (c, d) => R(-7, -47, 14, 16, dk(d, .16), 5) + R(-7, -42, 14, 3, "rgba(13,20,64,.16)") + L("M-13-14-11-34Q-10-37-7-37H7Q10-37 11-34L13-14Z", d) + cap(c)],
  loop: ["Carry loop", (c) => ln("M-17-12V-26a17 17 0 0 1 34 0V-12", dk(c, .16), 9) + ln("M-17-12V-26a17 17 0 0 1 34 0V-12", "rgba(255,255,255,.35)", 2.600) + cap(c)],
  cork: ["Cork", () => L("M-17 6-20-23Q-20-26-17-26H17Q20-26 20-23L17 6Z", "#d29a62") + E(0, -25, 19, 3.600, "#e8bb86") + [[-9, -14], [4, -8], [10, -17], [-3, -19], [-11, -4], [8, 0]].map(([x, y]) => E(x, y, 2.200, 1.400, "#a86f3c")).join("") + R(-23, 2, 46, 8, "rgba(255,255,255,.55)", 4)],
  crown: ["Crown", (c) => L("M-26 9-30-30Q-20-22-14-14-6-26 0-37 6-26 14-14 20-22 30-30L26 9Z", c, c, 2) + R(-26, -1, 52, 11, dk(c, .12), 4) + C(-30, -32, 4.200, "#ff5c7a") + C(0, -39, 4.800, "#2fa8ee") + C(30, -32, 4.200, "#3ccf7e") + rows(3, (i) => C(-14 + i * 14, 4.500, 3, ["#fffdf5", "#ff5c7a", "#fffdf5"][i])) + ln("M-22-16-20-6", "rgba(255,255,255,.6)", 3)],
  cat: ["Cat ears", (c) => two((s) => L(`M${s * 8}-34L${s * 26}-53Q${s * 29}-55 ${s * 29}-51L${s * 27}-20Z`, c, c, 2) + L(`M${s * 15}-36L${s * 25}-46 ${s * 25}-28Z`, "#ffb1c8")) + head(c) + face(-18) + L("M-2.500-15.500H2.500L0-12.500Z", "#e0567f") + two((s) => ln(`M${s * 20}-14L${s * 32}-17M${s * 20}-10L${s * 32}-9`, "rgba(13,20,64,.5)", 1.300))],
  bunny: ["Bunny ears", (c) => two((s) => E(s * 12, -50, 7.500, 20, c, `transform="rotate(${s * 9} ${s * 12} -30)"`) + E(s * 12, -49, 3.600, 14, "#ffb1c8", `transform="rotate(${s * 9} ${s * 12} -30)"`)) + head(c, -15) + face(-17) + R(-3, -9.500, 6, 5, "#fff", 1.500)],
  bear: ["Bear ears", (c) => two((s) => C(s * 21, -35, 10, c) + C(s * 21, -35, 5.500, lt(c, .5))) + head(c) + E(0, -11, 10, 7, lt(c, .55)) + eyes(0, -21, 2.700, 11) + E(0, -14, 3.600, 2.500, INK) + ln("M0-12V-9M-4-8q4 3 8 0", INK, 1.600)],
  frog: ["Frog eyes", (c) => two((s) => C(s * 14, -36, 10.500, c) + C(s * 14, -37, 7, "#fff") + C(s * 14, -36, 3.800, INK) + C(s * 14 - 1.200, -37.500, 1.300, "#fff")) + head(c, -14) + ln("M-13-11Q0 0 13-11", INK, 2.200) + two((s) => E(s * 19, -10, 3.600, 2.300, "#ff6f91", `opacity=".6"`))],
  uni: ["Unicorn horn", (c) => two((s) => L(`M${s * 12}-32L${s * 25}-47 ${s * 25}-26Z`, c, c, 2)) + L("M-7-34L0-66 7-34Z", "#ffc531", "#ffc531", 2) + ln("M-5-40 5-44M-3.500-48 3-52M-2-56 1.500-58", "#d98e00", 1.700) + head(c) + face(-18) + [["#ff5c7a", -26, -27], ["#ffd23f", -29, -18], ["#2fa8ee", -28, -8]].map(([k, x, y]) => C(x, y, 6, k)).join("")],
  nose: ["Rocket nose", (c, d) => L("M-25 9V-8Q-22-40 0-60 22-40 25-8V9Z", c) + L("M-12-42Q-6-53 0-60 6-53 12-42Q0-38-12-42Z", d) + ln("M-17-8Q-16-26-9-38", "rgba(255,255,255,.55)", 3.600) + R(-25, 1, 50, 8, dk(c, .2), 3)],
  flower: ["Flower", (c) => rows(8, (i) => E(0, -21, 8, 13, i % 2 ? c : lt(c, .22), `transform="rotate(${i * 45} 0 -22) translate(0 -11)"`)) + C(0, -22, 11, "#ffc531") + C(-3, -25, 3, "rgba(255,255,255,.6)") + R(-24, -2, 48, 12, "#3aa564", 5)],
  star: ["Shooting star", (c, d) => R(-24, -9, 48, 20, d, 6) + R(-24, -9, 48, 5, "rgba(255,255,255,.35)", 3) + star(0, -27, 24, c) + star(-1, -28, 13.500, lt(c, .5)) + eyes(0, -27, 2.200, 5) + ln("M-3-22q3 3 6 0", INK, 1.600)],
};
export const LID_IDS = Object.keys(LIDS), FINISH = {shiny: "Shiny", clear: "See-through", glit: "Sparkly"};
export const COLS = [["#ff4d6d", "Red"], ["#ff8fc6", "Pink"], ["#ff8a3d", "Orange"], ["#ffd23f", "Yellow"], ["#8fd943", "Lime"], ["#22b573", "Green"], ["#17c1b4", "Teal"], ["#6cc8ff", "Sky blue"], ["#2f7fe0", "Blue"], ["#8a63ff", "Purple"], ["#d9b3ff", "Lilac"], ["#fff1d6", "Cream"], ["#ffffff", "White"], ["#a5653a", "Brown"], ["#8b93a8", "Grey"], ["#14245c", "Midnight"]];
export const PATTERNS = ["", "stripes", "bands", "spots", "stars", "hearts", "zigzag", "waves", "flowers", "checks", "bolts", "bubbles", "confetti", "scales", "rainbows", "clouds", "swirls", "diamonds", "leaves", "crowns", "moons", "snow"], patName = (p) => p ? K.PATS[p][0] : "Plain";

// ------------------------------------------------------------------ stickers, drawn round 0,0 about 10 units to the edge. The ones with a 1 take the chosen colour
const P = (d, f, m = "") => L(d, f, "", 0, m);
export const STICKERS = {
  star: ["Star", 1, (c) => star(0, .5, 10, c) + star(-.8, -.5, 5, lt(c, .5))], heart: ["Heart", 1, (c) => heart(0, 0, 10, c) + ln("M-5.500-4q1-2.500 3.500-2", "rgba(255,255,255,.75)", 2)], flower: ["Flower", 1, (c) => flower(0, 0, 10.500, c, c === "#ffd23f" ? "#ff8a3d" : "#ffd23f")],
  smile: ["Smile", 1, (c) => C(0, 0, 10, c) + eyes(0, -2, 1.700, 3.800) + ln("M-5 2.500Q0 7.500 5 2.500", INK, 1.800)], bolt: ["Lightning", 1, (c) => L("M2-11-7 2H-.5L-3 11 7-3H.5Z", c, c, 1.600)], moon: ["Moon", 1, (c) => P("M4-10A10 10 0 1 0 10 4 8.500 8.500 0 0 1 4-10Z", c) + star(6.500, -5, 2.600, lt(c, .3))],
  rainbow: ["Rainbow", 0, () => BOW.slice(0, 5).map((c, i) => ln(`M${-10 + i * 1.900} 5a${10 - i * 1.900} ${10 - i * 1.900} 0 0 1 ${20 - i * 3.800} 0`, c, 2.100)).join("") + two((s) => C(s * 7 - 2, 6, 2.800, "#fff") + C(s * 7 + 2, 6, 3.200, "#fff"))], sun: ["Sun", 0, () => rows(8, (i) => `<path d="M-1.900-7 0-11.500 1.900-7Z" fill="#ff9a3d" transform="rotate(${i * 45})"/>`) + C(0, 0, 6.800, "#ffd23f") + eyes(0, -1, 1.200, 2.600) + ln("M-2.600 1.800q2.600 2.400 5.200 0", INK, 1.200)],
  rocket: ["Rocket", 1, (c) => `<g transform="rotate(32)">${P("M-3 6Q0 15 3 6Z", "#ff9a2e") + two((s) => P(`M${s * 3.500} 0L${s * 7.500} 8 ${s * 3} 6Z`, dk(c, .2))) + P("M0-12Q6-4 4 7H-4Q-6-4 0-12Z", c) + C(0, -2, 2.600, "#fff") + C(0, -2, 1.700, "#6cc8ff")}</g>`], planet: ["Planet", 1, (c) => C(0, 0, 7.500, c) + ln("M-5-3.500Q0-1 5-3.500", lt(c, .4), 1.800) + `<ellipse rx="12" ry="3.600" fill="none" stroke="${c === "#ffd23f" ? "#ff8a3d" : "#ffd23f"}" stroke-width="2" transform="rotate(-18)" stroke-dasharray="37 14" stroke-dashoffset="0"/>`],
  ball: ["Football", 0, () => C(0, 0, 10, "#fff", `stroke="${INK}" stroke-width="1"`) + P("M0-4.500 4.300-1.400 2.600 3.600H-2.600L-4.300-1.400Z", INK) + rows(5, (i) => `<g transform="rotate(${i * 72})"><path d="M0-4.500V-8" stroke="${INK}" stroke-width="1.200"/><path d="M-3-9.300Q0-10.300 3-9.300L1.600-7.500H-1.600Z" fill="${INK}"/></g>`)], pad: ["Game controller", 1, (c) => P("M-6-5H6Q11-5 11.500 2 12 8 8.500 8 6.500 8 4.500 4H-4.500Q-6.500 8-8.500 8-12 8-11.500 2-11-5-6-5Z", c) + ln("M-6-2.500V2M-8.200-.2h4.400", "#fff", 1.600) + C(5, -1.800, 1.300, "#fff") + C(7.600, .800, 1.300, "#fff")],
  music: ["Music", 1, (c) => ln("M-4 6V-7L7-9.500V4", c, 2.200) + P("M-5-8 8-11V-6L-5-3Z", c) + E(-6.500, 6.500, 3.600, 2.800, c) + E(4.500, 4.500, 3.600, 2.800, c)], paw: ["Paw print", 1, (c) => E(0, 4, 5.600, 4.600, c) + [[-7.500, -1.500], [-3, -6], [3, -6], [7.500, -1.500]].map(([x, y]) => E(x, y, 2.300, 3, c)).join("")],
  dino: ["Dinosaur", 1, (c) => P("M-11 6Q-8 0-3-1 1-2 2-6 3-10 7-10 11-10 11-6.500 11-4 7-4 6 2 5 4V9H2V6H-2V9H-5V6Q-8 7-11 6Z", c) + [[-6, -1.500], [-2.500, -3], [.3, -6]].map(([x, y]) => P(`M${x - 1.800} ${y + 1}L${x - .3} ${y - 2.600} ${x + 1.600} ${y}Z`, dk(c, .25))).join("") + C(7.500, -7.500, 1.100, INK)], cat: ["Cat", 1, (c) => two((s) => P(`M${s * 2}-6L${s * 9}-11 ${s * 9}-1Z`, c)) + E(0, 1, 9.500, 8.200, c) + eyes(0, -.5, 1.500, 4) + P("M-1.300 2.200H1.300L0 3.800Z", "#e0567f") + ln("M0 4Q-1.500 6-3 5M0 4Q1.500 6 3 5", INK, 1)],
  fish: ["Fish", 1, (c) => P("M4 0 11-6.500Q9.500 0 11 6.500Z", dk(c, .15)) + E(-1.500, 0, 9, 6.600, c) + ln("M1-5Q4 0 1 5", lt(c, .5), 1.600) + C(-6, -1.500, 1.900, "#fff") + C(-6.300, -1.300, 1.100, INK)], octo: ["Octopus", 1, (c) => rows(5, (i) => ln(`M${-7 + i * 3.500} 2Q${-8.500 + i * 4.200} 7 ${-6.500 + i * 3.400} 9.500`, c, 2.900)) + P("M-8.500 3Q-10-10 0-10 10-10 8.500 3Z", c) + eyes(0, -2.500, 1.500, 3.500) + ln("M-2 .8q2 1.800 4 0", INK, 1.100)],
  fly: ["Butterfly", 1, (c) => two((s) => P(`M0-1Q${s * 4}-12 ${s * 10}-8 ${s * 12}-1 ${s * 1} 1 ${s * 9} 1 ${s * 8} 9 ${s * 2} 8 0 1Z`, c) + C(s * 6.500, -4.500, 2, lt(c, .6))) + R(-1, -5, 2, 11, INK, 1) + ln("M0-5Q-1-8-3-9M0-5Q1-8 3-9", INK, .9)], bug: ["Ladybird", 0, () => C(0, 0, 8.500, "#e8392f") + P("M-7.400-4.200A8.500 8.500 0 0 1 7.400-4.200Z", INK) + ln("M0-4V8.300", INK, 1.300) + [[-3.800, 0, 1.700], [3.800, 0, 1.700], [-3, 4.600, 1.400], [3, 4.600, 1.400]].map(([x, y, r]) => C(x, y, r, INK)).join("") + C(-2.800, -6, 1, "#fff") + C(2.800, -6, 1, "#fff")],
  crown: ["Crown", 1, (c) => L("M-9 7-10-5-4.500 0 0-8 4.500 0 10-5 9 7Z", c, c, 1.400) + [-5, 0, 5].map((x, i) => C(x, 4.300, 1.500, ["#ff5c7a", "#fff", "#2fa8ee"][i])).join("")], gem: ["Gem", 1, (c) => P("M-6-7H6L10.500-1 0 10-10.500-1Z", c) + P("M-6-7H6L3.500-1H-3.500Z", lt(c, .6)) + P("M-10.500-1H-3.500L0 10Z", lt(c, .28)) + P("M10.500-1H3.500L0 10Z", dk(c, .14))],
  berry: ["Strawberry", 0, () => P("M0 11Q-10 4-9-3-7-7 0-6 7-7 9-3 10 4 0 11Z", "#ff3f5e") + [[-4, 0], [0, 2.500], [4, 0], [-2, 6], [2.300, 6.300], [0, -2.200]].map(([x, y]) => E(x, y, .7, 1.100, "#ffe08a")).join("") + P("M-7-6Q-3-9 0-6.500 3-9 7-6 3-2.500 0-4-3-2.500-7-6ZM-1-7V-11H1.300V-7Z", "#2fa05a")], melon: ["Watermelon", 0, () => P("M-11-4A11 11 0 0 0 11-4Z", "#2fa05a") + P("M-9.300-4A9.300 9.300 0 0 0 9.300-4Z", "#eaffd9") + P("M-8-4A8 8 0 0 0 8-4Z", "#ff4d6d") + [[-4, -1.500], [0, .5], [4, -1.500]].map(([x, y]) => E(x, y, .8, 1.300, INK)).join("")],
  donut: ["Doughnut", 1, (c) => C(0, 0, 10, "#d99a55") + C(0, -.5, 8.700, c) + C(0, 0, 3.200, "#fffdf5") + [[-5, -3, 30], [0, -6.300, 80], [5, -2.500, -30], [4, 4, 60], [-4, 4.500, -20], [-6.500, 1, 90]].map(([x, y, a], i) => `<rect x="-1.500" y="-.6" width="3" height="1.200" rx=".6" fill="${["#fff", "#ffd23f", "#2fa8ee"][i % 3]}" transform="translate(${x} ${y}) rotate(${a})"/>`).join("")], ice: ["Ice cream", 1, (c) => P("M-5 0H5L0 11.500Z", "#e9ab5c") + ln("M-3 1.500 2 7M3 1.500-2 7", "#c98436", .9) + C(0, -4, 6.300, c) + ln("M-6-1q1.500 2 3 0t3 0 3 0 3 0", c, 2.400) + C(-2, -6.500, 1.500, "rgba(255,255,255,.65)") + C(1.500, -10, 1.900, "#e8283f")],
  shroom: ["Mushroom", 1, (c) => P("M-4 0H4L5 8Q5 10 3 10H-3Q-5 10-5 8Z", "#fff3dc") + P("M-10.500 1.500Q-11-10 0-10 11-10 10.500 1.500Z", c) + [[-5.500, -3, 2], [1, -6, 2.200], [6, -2, 1.700]].map(([x, y, r]) => C(x, y, r, "#fff")).join("") + eyes(0, 4.500, .9, 2)], alien: ["Alien", 1, (c) => two((s) => ln(`M${s * 3}-7L${s * 5}-11`, c, 1.300) + C(s * 5, -11, 1.500, c)) + P("M0 10Q-10 3-9-3-7-9 0-9 7-9 9-3 10 3 0 10Z", c) + two((s) => E(s * 3.800, -.5, 2.400, 3.300, INK, `transform="rotate(${s * -18} ${s * 3.800} -.5)"`) + C(s * 3.800 - .7, -1.600, .8, "#fff")) + ln("M-2 5q2 1.500 4 0", INK, 1)],
  wave: ["Wave", 1, (c) => P("M-11 8Q-10-8 3-8 11-8 11-2 7-5.500 4-3 1 0 5 3 8 5 11 4V8Z", c) + ln("M-8 4Q-6-5 2-5.500", "rgba(255,255,255,.75)", 1.700)], eyes: ["Googly eyes", 0, () => two((s) => C(s * 5.200, 0, 5.400, "#fff", `stroke="rgba(13,20,64,.35)" stroke-width=".8"`) + C(s * 5.200 + 1, 1.300, 2.700, INK))],
};
export const STICK_IDS = Object.keys(STICKERS), stickSvg = (id, c) => STICKERS[id][2](okCol(c, "#ffd23f")), stickPic = (id, c) => `<svg viewBox="-14 -14 28 28" aria-hidden="true">${make(() => stickSvg(id, c))}</svg>`;

// ------------------------------------------------------------------ what's drawn by hand
/* A line is kept as short text: two letters for each step, so a whole drawing takes about as much room as a page of writing. Points are in half units */
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", OX = 160, OY = 480;
export const PENS = {pen: "Pen", bow: "Rainbow pen", glit: "Glitter pen", dots: "Dotty pen", glow: "Glow pen"}, WIDE = [[2.500, "Thin"], [5, "Medium"], [9, "Thick"], [16, "Extra thick"]], INKMAX = 9000;
export function pack(pts) {
  const q = pts.map(([x, y]) => [Math.max(0, Math.min(319, Math.round(x * 2) + OX)), Math.max(0, Math.min(499, Math.round(y * 2) + OY))]); let [x, y] = q[0], s = A[x >> 6] + A[x & 63] + A[y >> 6] + A[y & 63];
  for (const [a, b] of q.slice(1)) { const n = Math.ceil(Math.max(Math.abs(a - x), Math.abs(b - y)) / 31), x0 = x, y0 = y; for (let i = 1; i <= n; i++) { const u = Math.round(x0 + (a - x0) * i / n), v = Math.round(y0 + (b - y0) * i / n); s += A[u - x + 32] + A[v - y + 32]; x = u; y = v; } } return s;
}
export function unpack(s) { const v = (i) => A.indexOf(s[i]); let x = v(0) * 64 + v(1), y = v(2) * 64 + v(3); const p = [[(x - OX) / 2, (y - OY) / 2]]; for (let i = 4; i + 1 < s.length; i += 2) { x += v(i) - 32; y += v(i + 1) - 32; p.push([(x - OX) / 2, (y - OY) / 2]); } return p; }
/* a smooth line through the points */
export function pathOf(p) { if (p.length < 2) return `M${p[0][0]} ${p[0][1]}h.01`; let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0]} ${p[i][1]} ${n1((p[i][0] + p[i + 1][0]) / 2)} ${n1((p[i][1] + p[i + 1][1]) / 2)}`; const e = p[p.length - 1]; return d + `L${e[0]} ${e[1]}`; }
export function lineSvg(pen, c, w, d, dot) {
  const s = (col, wd, m = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n1(wd)}" stroke-linejoin="round" ${m || 'stroke-linecap="round"'}/>`;
  if (pen === "bow") { const l = Math.max(5, w * .9); return dot ? s(BOW[0], w) : s(BOW[0], w) + BOW.map((k, i) => s(k, w, `stroke-dasharray="${n1(l + .4)} ${n1(l * 5 - .4)}" stroke-dashoffset="${n1(-l * i)}"`)).join(""); }
  if (pen === "glit") return s(c, w) + s(lt(c, .75), w * .24, `stroke-linecap="round" stroke-dasharray=".01 ${n1(w * .8 + 1)}"`) + s("#ffffff", w * .36, `stroke-linecap="round" stroke-dasharray=".01 ${n1(w * 2.300 + 3)}" stroke-dashoffset="${n1(w * .5)}"`);
  if (pen === "dots") return s(c, w, `stroke-linecap="round" stroke-dasharray=".01 ${n1(w * 1.550)}"`); if (pen === "glow") return s(c, w * 1.900, `stroke-linecap="round" opacity=".32"`) + s(c, w) + s("#ffffff", w * .4, `stroke-linecap="round" opacity=".9"`); return s(c, w);
}
const drawn = (l) => l.map(([pen, c, w, s]) => { const p = unpack(s); return lineSvg(pen, c, w, pathOf(p), p.length < 2); }).join("");
/* the rubber: takes out the part of each line it touches, and leaves the rest as shorter lines */
export function rub(list, x, y, r) {
  let hit = false; const out = []; for (const l of list) { const p = unpack(l[3]), k = r + l[2] / 2; if (!p.some((q) => Math.hypot(q[0] - x, q[1] - y) < k)) { out.push(l); continue; } hit = true; let run = []; const end = () => { if (run.length) out.push([l[0], l[1], l[2], pack(run)]); run = []; }; for (const q of p) if (Math.hypot(q[0] - x, q[1] - y) < k) end(); else run.push(q); end(); }
  return hit ? out : null;
}
export const inkOf = (c) => c.i.reduce((n, l) => n + l[3].length + 12, 0);

// ------------------------------------------------------------------ words
export const LETTERS = {bubble: "Bubbly", neat: "Neat", bow: "Rainbow", line: "Outline", pop: "Pop-out", gold: "Gold", hand: "Handwriting", neon: "Glowing"}, WAYS = {flat: "Straight", arch: "Curved", wave: "Wavy", down: "Downwards"}, WORDMAX = 6, TEXTMAX = 18;
const FONT = `Fredoka,'Arial Rounded MT Bold',system-ui,sans-serif`, HAND = `'Chalkboard SE','Comic Sans MS','Comic Neue','Marker Felt',Fredoka,cursive`, RTL = /[\u0590-\u08ff\ufb1d-\ufefc]/, seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, {granularity: "grapheme"}) : null, split = (t) => seg ? [...seg.segment(t)].map((s) => s.segment) : [...t];
const wide = (g) => /^[iljI.,'’!|:;]$/.test(g) ? 6.400 : /^[ftr\-()]$/.test(g) ? 8.800 : /^[mwMW@%]$/.test(g) ? 17.800 : g === " " ? 6 : /^[A-Z&]$/.test(g) ? 13.600 : /^[a-z0-9?*+=\u00c0-\u024f]/.test(g) ? 11.800 : 17;
/* where every letter goes, and how big the word is before it's stretched */
function lay(w) {
  const g = RTL.test(w.t) ? [w.t] : split(w.t), ws = RTL.test(w.t) ? [[...w.t].length * 10] : g.map(wide), W = ws.reduce((a, b) => a + b, 0), l = RTL.test(w.t) ? "flat" : w.l; let at = -W / 2;
  if (l === "down") return {W: 17, H: g.length * 17.500, one: g.map((c, i) => [c, 0, (i - (g.length - 1) / 2) * 17.500, 0])};
  const mid = ws.map((x) => { const m = at + x / 2; at += x; return m; }); if (l === "arch") { const r = Math.max(26, W / 2.100), sag = r - r * Math.cos(Math.min(1.500, W / 2 / r)); return {W: 2 * r * Math.sin(Math.min(1.500, W / 2 / r)) + 8, H: 20 + sag, one: g.map((c, i) => { const a = mid[i] / r; return [c, r * Math.sin(a), r - r * Math.cos(a) - sag / 2, a * 57.300]; })}; }
  if (l === "wave") return {W, H: 28, one: g.map((c, i) => [c, mid[i], Math.sin(i * 1.150) * 4, Math.cos(i * 1.150) * 9])}; return {W, H: 20, one: g.map((c, i) => [c, mid[i], 0, 0]), flat: 1};
}
export const boxOf = (w) => { const {W, H} = lay(w); return [W * w.z / 2, H * w.z / 2]; };
/* as big as will fit across the bottle */
export const fitWord = (w, room) => { const {W, H} = lay({...w, z: 1}); return Math.max(.5, Math.min(1.500, room / W, 96 / H)); };
function wordSvg(w) {
  const {one, flat} = lay(w), c = okCol(w.c, "#ffffff"), pale = lum(c) > 215, el = (g, x, y, r, a) => `<text x="0" y="0" text-anchor="middle" transform="translate(${n1(x)} ${n1(y + 7)})${r ? ` rotate(${n1(r)})` : ""}" ${a}>${xml(g)}</text>`, font = w.s === "hand" ? `font-family="${HAND}" font-weight="700"` : w.s === "neat" ? `font-family="Nunito,system-ui,sans-serif" font-weight="800"` : `font-family="${FONT}" font-weight="700"`, st = (k, b) => `fill="${k}" stroke="${k}" stroke-width="${b}" stroke-linejoin="round"`;
  const all = (f, dx = 0, dy = 0) => flat && typeof f === "string" ? el(w.t, dx, dy, 0, f) : one.map(([g, x, y, r], i) => el(g, x + dx, y + dy, r, typeof f === "string" ? f : f(i))).join("");
  const S = {bubble: () => all(st(pale ? INK : "#ffffff", 5.500)) + all(`fill="${c}"`), neat: () => all(`fill="${c}"`), bow: () => all(st("#ffffff", 5.500)) + all((i) => `fill="${dk(BOW[i % 6], .06)}"`), line: () => all(st(pale ? INK : c, 5)) + all(`fill="#ffffff"`), pop: () => all(st(dk(c, .55), 1.600), 2, 2.200) + all(st(dk(c, .55), 1.600), 1, 1.100) + all(`fill="${c}"`), gold: () => all(st("#7a4300", 4.600)) + all(`fill="${lin([[0, "#fff3b0"], [.45, "#ffc531"], [.55, "#e79a12"], [1, "#ffe27a"]], 0, 1, 0, -15)}"`), hand: () => all(`fill="${c}"`), neon: () => all(`${st(c, 8)} opacity=".35"`) + all(st(c, 3.400)) + all(`fill="#ffffff"`)};
  return `<g font-size="20" ${font}>${(S[w.s] || S.bubble)()}</g>`;
}

// ------------------------------------------------------------------ the whole bottle
const BOXES = {full: [-80, -232, 160, 244], near: [-70, -182, 140, 190], fit: [-70, -186, 140, 194]};
export const boxFor = (near) => near ? BOXES.near : BOXES.full;
function body(q, o) {
  const s = q.S, [l, r] = s.b, W = r - l, inside = [Math.max(l, -62), Math.min(r, 62)], clip = def(`<clipPath id="@"><path d="${s.d}"/></clipPath>`), all = (f, m = "") => R(-80, -160, 160, 164, f, 0, m), clear = q.f === "clear", top = -118, pc = q.c2 === "rainbow" ? q.c2 : okCol(q.c2, "#ffffff");
  const paint = q.p && Object.hasOwn(K.PATS, q.p) ? K.fill({c: q.c, p: q.p, k: pc}, q.c, .75) : q.c; let f;
  if (!clear) f = all(paint); else { f = all("#e6f7ff", `opacity=".78"`) + L(`M-80 ${top}q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0V4H-80Z`, lin([[0, lt(q.c, .3)], [1, q.c]], 0, 0, 0, top), "", 0, `opacity=".9"`) + E(0, top + 1, 60, 3.500, lt(q.c, .65), `opacity=".7"`) + rows(9, (i) => C(-34 + (i * 29 % 71), -12 - (i * 41 % 96), 1.600 + i % 3 * 1.100, "rgba(255,255,255,.65)")); if (q.p && Object.hasOwn(K.PATS, q.p)) f += all(def(`<pattern id="@" patternUnits="userSpaceOnUse" width="30" height="30" viewBox="0 0 40 40">${K.tile({p: q.p, k: pc})}</pattern>`)); }
  const spark = q.f !== "glit" ? "" : rows(70, (i) => { const x = n1(inside[0] + 2 + (i * 47 % 101) / 101 * (inside[1] - inside[0] - 4)), y = n1(-153 + (i * 67 % 103) / 103 * 150); return i % 5 ? C(x, y, 1 + i % 3 * .5, i % 2 ? "rgba(255,255,255,.85)" : lt(q.c, .6)) : P(`M${x} ${y - 4.500}q.8 3.700 4.500 4.500-3.700.8-4.500 4.500-.8-3.700-4.500-4.500 3.700-.8 4.500-4.500Z`, "#fff"); });
  const [ny, nw] = s.nk, k = Math.max(.78, Math.min(1.120, nw / 22)), art = (o.noart ? "" : `<g class="btink">${drawn(q.i)}</g>` + q.t.map(([b, x, y, c, z, a], i) => `<g data-it="t${i}" transform="translate(${x} ${y}) rotate(${a}) scale(${z})">${stickSvg(b, c)}</g>`).join("") + q.w.map((w, i) => `<g data-it="w${i}" transform="translate(${w.x} ${w.y}) rotate(${w.r}) scale(${w.z})">${wordSvg(w)}</g>`).join(""));
  return E(3, .500, W * .52, 6, "rgba(13,20,64,.2)") + (s.under ? s.under(q) : "") + L(s.d, clear ? "#ffffff" : dk(q.c, .1), clear ? "#9ccbe6" : dk(q.c, .28), 2.600) + `<g clip-path="${clip}">${f}${spark}${s.over ? s.over(q) : ""}${art}${all(lin([[0, "#0d1440", .26], [.1, "#0d1440", .08], [.24, "#ffffff", 0], [.7, "#0d1440", 0], [1, "#0d1440", .26]], inside[1], 0, inside[0], 0), `pointer-events="none"`)}${R(-80, ny, 160, 14, "rgba(13,20,64,.13)")}</g>`
    + `<g pointer-events="none">${ln(gloss(q), "rgba(255,255,255,.62)", 4.600)}</g>` + G(0, ny + 2, n1(k * 100) / 100, LIDS[q.l][1](q.lc, dk(q.lc, .22) === q.lc ? "#fff" : lum(q.lc) > 200 ? "#ff5c7a" : lt(q.lc, .55)));
}
/* a streak of light down the left side */
const SHINE = {classic: "M-30-22V-104", sport: "M-33-20V-50M-33-114V-122", chunky: "M-42-22V-106", milk: "M-35-22V-78", cup: "M-31-26L-39-120", wavy: "M-43-28Q-43-22-41-18M-43-70Q-43-76-41-80", potion: "M-50-46Q-52-72-36-90", drop: "M-47-42Q-49-62-36-82", cloud: "M-52-22Q-52-30-46-35M-48-68Q-46-76-40-79", heart: "M-54-94Q-56-116-42-126", star: "M-46-72L-28-72", rocket: "M-27-22V-88", robot: "M-34-20V-108", dino: "M-32-22V-84"};
const gloss = (q) => SHINE[q.k];
const ready = (c) => ({...c, S: SHAPES[c.k]});
/* o.fit: cut close, for buttons. o.near: just the bottle, for drawing on. o.noart: without what the child put on it */
export function pic(c, o = {}) { const v = o.near ? BOXES.near : o.fit ? BOXES.fit : BOXES.full; return `<svg class="btpic" viewBox="${v.join(" ")}" aria-hidden="true">${make(() => body(ready(c), o))}</svg>`; }
export const lidPic = (l, c) => `<svg viewBox="-36 -72 72 88" aria-hidden="true">${make(() => R(-22, 0, 44, 30, "#dcebf7") + LIDS[l][1](c, lum(c) > 200 ? "#ff5c7a" : lt(c, .55)))}</svg>`, patPic = (p, c, c2) => K.swatch({c, p, k: c2}), wordPic = (w) => { const [x, y] = boxOf({...w, z: 1}); return `<svg viewBox="${n1(-x - 6)} ${n1(-y - 6)} ${n1(x * 2 + 12)} ${n1(y * 2 + 12)}" aria-hidden="true">${make(() => wordSvg(w))}</svg>`; };
export const penPic = (pen, c, w = 7) => `<svg viewBox="0 0 60 30" aria-hidden="true">${lineSvg(pen, c, w, "M7 20Q18 2 30 15T53 10")}</svg>`;

// ------------------------------------------------------------------ cards
export const fresh = (o = {}) => ({k: "classic", l: "twist", lc: "#2f7fe0", c: "#6cc8ff", f: "shiny", p: "", c2: "#ffffff", i: [], t: [], w: [], ...o});
const num = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== "" ? n1(Math.max(a, Math.min(b, +v)) * 10) / 10 : d, own = (o, k, d) => typeof k === "string" && Object.hasOwn(o, k) ? k : d, txt = (t, n) => split(String(t).replace(/\s+/g, " ").trim()).slice(0, n).join("");
/* whatever is in the save becomes a bottle that draws */
export function tidy(c) {
  if (!c || typeof c !== "object" || !Object.hasOwn(SHAPES, c.k)) return null; const l = (x) => Array.isArray(x) ? x : []; let ink = 0;
  return {k: c.k, l: own(LIDS, c.l, "twist"), lc: okCol(c.lc, "#2f7fe0"), c: okCol(c.c, "#6cc8ff"), f: own(FINISH, c.f, "shiny"), p: PATTERNS.includes(c.p) ? c.p : "", c2: c.c2 === "rainbow" ? c.c2 : okCol(c.c2, "#ffffff"),
    i: l(c.i).filter((s) => Array.isArray(s) && Object.hasOwn(PENS, s[0]) && okCol(s[1], "") && s[2] > 0 && s[2] <= 24 && typeof s[3] === "string" && s[3].length >= 4 && /^[\w-]+$/.test(s[3]) && (ink += s[3].length + 12) <= INKMAX + 2000).map((s) => [s[0], s[1], +s[2], s[3]]),
    t: l(c.t).filter((t) => Array.isArray(t) && typeof t[0] === "string" && Object.hasOwn(STICKERS, t[0])).slice(0, 30).map((t) => [t[0], num(t[1], -66, 66, 0), num(t[2], -158, 0, -70), okCol(t[3], "#ffd23f"), num(t[4], .5, 5, 1.300), num(t[5], -360, 360, 0)]),
    w: l(c.w).filter((w) => w && typeof w.t === "string" && w.t.trim()).slice(0, WORDMAX).map((w) => ({t: txt(w.t, TEXTMAX), s: own(LETTERS, w.s, "bubble"), c: okCol(w.c, "#ffffff"), l: own(WAYS, w.l, "flat"), x: num(w.x, -60, 60, 0), y: num(w.y, -152, -4, -70), z: num(w.z, .3, 4, 1), r: num(w.r, -360, 360, 0), ...(w.b ? {b: 1} : {})})),
    ...(typeof c.n === "string" && c.n.trim() ? {n: txt(c.n, TEXTMAX)} : {}), ...(c.x ? {x: 1} : {})};
}
export const copy = (c) => JSON.parse(JSON.stringify(c)), nameOf = (c) => c.n || SHAPES[c.k].n;
/* where the next sticker goes when it's added with a button: spread over the bottle, away from the others */
export function spotFor(c) { const [y, w] = SHAPES[c.k].at, n = c.t.length; let best = null; for (let i = 0; i < 16; i++) { const j = n * 5 + i + 1, x = ((j * .618 % 1) - .5) * w * .74, v = y + ((j * .4142 % 1) - .5) * 68, d = Math.min(60, ...c.t.map((t) => Math.hypot(t[1] - x, t[2] - v)), ...c.w.map((t) => Math.abs(t.y - v) * 1.6)); if (!best || d > best[2] + .5) best = [x, v, d]; } return [Math.round(best[0]), Math.round(best[1])]; }
export const inkFor = (c) => c.f === "clear" || lum(c.c) > 150 ? "#2f7fe0" : "#ffffff";
/* a word finds a free line: the middle, then above it, then below */
export function lineFor(c) { const [y] = SHAPES[c.k].at, t = [y, y - 28, y + 26, y - 50, y + 44, y - 14].filter((v) => v < -10 && v > -140); return t.find((v) => c.w.every((w) => Math.abs(w.y - v) > 20)) ?? y; }

/* in the save: S.bottles = {shelf: [cards], now: {c: card, at: step, of: place on the shelf}} */
export const MAX = 36; let last = null;
export function store(S) {
  const d = S.bottles = S.bottles && typeof S.bottles === "object" && !Array.isArray(S.bottles) ? S.bottles : {}; if (d === last) return d; d.shelf = Array.isArray(d.shelf) ? d.shelf.map(tidy).filter(Boolean).slice(0, MAX) : starters();
  const c = d.now && tidy(d.now.c); if (c) d.now = {c, at: Math.max(0, Math.min(5, d.now.at | 0)), ...(Number.isInteger(d.now.of) && d.now.of >= 0 && d.now.of < d.shelf.length ? {of: d.now.of} : {})}; else delete d.now; return last = d;
}
/* a few on the shelf the first time, to show what can be made */
const arc = (cx, cy, r, a, b, n = 14) => Array.from({length: n + 1}, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
const starters = () => [
  fresh({k: "classic", l: "straw", lc: "#ff4d6d", c: "#ffd23f", i: [["pen", "#14245c", 5, pack([[-14, -88]])], ["pen", "#14245c", 5, pack([[14, -88]])], ["pen", "#14245c", 4, pack(arc(0, -76, 17, 20, 160))]], t: [["heart", -25, -76, "#ff8fc6", .8, 0], ["heart", 25, -76, "#ff8fc6", .8, 0]], w: [{t: "Sunny", s: "bubble", c: "#ff4d6d", l: "flat", x: 0, y: -28, z: 1.100, r: 0, b: 1}], n: "Sunny", x: 1}),
  fresh({k: "rocket", l: "nose", lc: "#ff4d6d", c: "#14245c", p: "stars", c2: "#ffd23f", t: [["planet", 0, -98, "#8a63ff", 1.700, 0]], w: [{t: "Zoom!", s: "neon", c: "#17c1b4", l: "arch", x: 0, y: -44, z: .9, r: 0, b: 1}], n: "Zoom!", x: 1}),
  fresh({k: "potion", l: "uni", lc: "#ffffff", c: "#ff8fc6", f: "clear", t: [["star", -30, -40, "#ffd23f", 1.300, -14], ["star", 31, -74, "#ffd23f", 1.100, 12]], i: [["bow", "#ff4d6d", 5, pack(arc(0, -44, 30, 200, 340, 16))]], w: [{t: "Magic", s: "bow", c: "#8a63ff", l: "wave", x: 0, y: -34, z: 1.050, r: 0, b: 1}], n: "Magic", x: 1}),
];
