/* Kids Quiz House characters: everything that draws a character, shared by the character maker, the homes, the town and the games.
   KQChars.svg(character, size, options) gives an <svg> string. size is a number (a whole character), or "face" for the head alone.
   options: {arms: "up"} raises the arms, {swim: true} turns the character on its side, swimming to the right.
   A character is plain data: t type, c skin or main colour, e eyes, ec eye colour, m mouth, h hair, hc hair colour, k hair clip, kc clip colour, k2 clips on both sides,
   o outfit, oc outfit colour, mk own clothes (when o is "mine"), a item, ai own look for the item, l "tail" for a mermaid tail, tc tail colour, tp tail pattern, ts sparkly.
   Anything missing gets its usual look, so characters saved by earlier versions always draw. Nothing here ever draws a character without clothes. */
window.KQChars = (() => {
const INK = "#2b2340", JEANS = "#3b4370";
const okCol = (x, d) => /^#[0-9a-f]{6}$/i.test(x || "") ? x : d;
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hexOf = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const shade = (hex, k) => hexOf(rgb(hex).map((v) => v * k));
const tint = (hex, k) => hexOf(rgb(hex).map((v) => v + (255 - v) * k));
const f1 = (n) => +(+n).toFixed(1);
let uid = 0;

// ------------------------------------------------------------------ little shapes: clips, stickers and patterns (drawn around 0,0, about 10 wide)
const starPath = (x, y, R, r, n = 5) => "M" + Array.from({length: n * 2}, (_, i) => { const q = i % 2 ? r : R, t = (i * 180 / n - 90) * Math.PI / 180; return `${f1(x + q * Math.cos(t))} ${f1(y + q * Math.sin(t))}`; }).join("L") + "Z";
const petals = (n, r, rx, ry, f) => Array.from({length: n}, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${i * 360 / n})"/>`).join("");
const SHAPES = {
  star: (k) => `<path d="${starPath(0, 0, 5.6, 2.8)}" fill="${k}" stroke="${shade(k, .82)}" stroke-width="1" stroke-linejoin="round"/>`,
  heart: (k) => `<path d="M0 5.2 C-8 -.5 -5 -6 -1.8 -5 Q-.4 -4.5 0 -3 Q.4 -4.5 1.8 -5 C5 -6 8 -.5 0 5.200Z" fill="${k}" stroke="${shade(k, .82)}" stroke-width=".8"/><ellipse cx="-2.2" cy="-2.5" rx="1.1" ry=".8" fill="#fff" opacity=".7"/>`,
  flower: (k) => petals(5, 3.4, 2.4, 3, k) + `<circle r="2.2" fill="#ffd34d"/>`,
  daisy: (k) => petals(8, 3.6, 1.4, 2.6, "#fff") + `<circle r="2.3" fill="${k}"/>`,
  bow: (k) => `<path d="M0 0 C-3 -5 -8 -5.5 -8 -3 V3 C-8 5.5 -3 5 0 0 C3 -5 8 -5.5 8 -3 V3 C8 5.5 3 5 0 0Z" fill="${k}" stroke="${shade(k, .82)}" stroke-width=".8"/><path d="M-6.5 -1.5 Q-4 0 -6.5 1.8 M6.5 -1.5 Q4 0 6.5 1.8" stroke="${shade(k, .8)}" stroke-width=".8" fill="none"/><circle r="2" fill="${shade(k, .86)}"/>`,
  butterfly: (k) => `<path d="M0 0 C-3 -7 -9 -6 -7.5 -1.5 C-7 0 -3 1 0 0 C-4 1 -7 3 -4.5 5.5 C-2 6.5 -.5 3 0 0 C3 -7 9 -6 7.5 -1.5 C7 0 3 1 0 0 C4 1 7 3 4.5 5.5 C2 6.5 .5 3 0 0Z" fill="${k}" stroke="${shade(k, .8)}" stroke-width=".7"/><circle cx="-5" cy="-3" r="1.2" fill="#fff" opacity=".8"/><circle cx="5" cy="-3" r="1.2" fill="#fff" opacity=".8"/><path d="M0 -3V4" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`,
  moon: (k) => `<path d="M2 -5.5 A5.6 5.6 0 1 0 5 3 A5 5 0 0 1 2 -5.500Z" fill="${k}" stroke="${shade(k, .82)}" stroke-width=".8"/>`,
  rainbow: () => ["#ff6b8b", "#ffb347", "#ffe066", "#6fd08c", "#5cb8f0"].map((c, i) => `<path d="M${-6.5 + i * 1.2} 3 A${6.5 - i * 1.2} ${6.5 - i * 1.2} 0 0 1 ${6.5 - i * 1.2} 3" fill="none" stroke="${c}" stroke-width="1.350"/>`).join("") + `<ellipse cx="-5.5" cy="3.6" rx="2.6" ry="1.6" fill="#fff"/><ellipse cx="5.5" cy="3.6" rx="2.6" ry="1.6" fill="#fff"/>`,
  berry: () => `<path d="M0 6 C-6 2 -6 -3 -2.5 -3.5 Q0 -3 2.5 -3.5 C6 -3 6 2 0 6Z" fill="#f0465e"/><path d="M0 -2 L-4 -4.5 L-1 -4.8 L0 -6.5 L1 -4.8 L4 -4.5Z" fill="#5cb85b"/><g fill="#ffe9a8"><circle cx="-2" cy="0" r=".6"/><circle cx="2" cy="0" r=".6"/><circle cx="0" cy="2.5" r=".6"/></g>`,
  shell: (k) => `<path d="M0 5 L-6 -1 Q-5.5 -6 0 -6 Q5.5 -6 6 -1Z" fill="${k}" stroke="${shade(k, .82)}" stroke-width=".8" stroke-linejoin="round"/><path d="M0 4.500V-5.5 M0 4.500L-3.4 -4.7 M0 4.500L3.4 -4.7" stroke="${shade(k, .82)}" stroke-width=".8"/>`,
  snow: (k) => `<g stroke="${k}" stroke-width="1.3" stroke-linecap="round">${[0, 60, 120].map((r) => `<path d="M0 -5.500V5.5 M-1.8 -4.500L0 -3L1.8 -4.5 M-1.8 4.500L0 3L1.8 4.5" transform="rotate(${r})" fill="none"/>`).join("")}</g>`,
  bug: () => `<circle r="4.8" fill="#ee4b4b"/><path d="M0 -4.800V4.8" stroke="${INK}" stroke-width=".9"/><circle cy="-4.6" r="2.2" fill="${INK}"/><g fill="${INK}"><circle cx="-2.4" cy="-.6" r="1"/><circle cx="2.4" cy="-.6" r="1"/><circle cx="-1.9" cy="2.6" r=".9"/><circle cx="1.9" cy="2.6" r=".9"/></g>`,
  gem: (k) => `<path d="M-5 -2 L-2.5 -5 H2.5 L5 -2 L0 5.500Z" fill="${k}" stroke="${shade(k, .8)}" stroke-width=".8" stroke-linejoin="round"/><path d="M-5 -2H5 M-1.8 -2L0 5 L1.8 -2" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/>`,
  bolt: (k) => `<path d="M1.5 -6 L-4 1 H-.5 L-1.5 6 L4 -1.2 H.6Z" fill="${k}" stroke="${shade(k, .82)}" stroke-width=".8" stroke-linejoin="round"/>`,
  smile: (k) => `<circle r="5.2" fill="${k}" stroke="${shade(k, .82)}" stroke-width=".8"/><circle cx="-1.8" cy="-1.3" r=".8" fill="${INK}"/><circle cx="1.8" cy="-1.3" r=".8" fill="${INK}"/><path d="M-2.5 1.2 Q0 3.8 2.5 1.2" stroke="${INK}" stroke-width=".9" fill="none" stroke-linecap="round"/>`,
  paw: (k) => `<g fill="${k}"><ellipse cy="2" rx="3.2" ry="2.7"/><circle cx="-3.7" cy="-1" r="1.4"/><circle cx="-1.4" cy="-3.3" r="1.5"/><circle cx="1.4" cy="-3.3" r="1.5"/><circle cx="3.7" cy="-1" r="1.4"/></g>`,
  leaf: (k) => `<path d="M-5 4 C-6 -4 2 -6 5.5 -5 C6 1 2 6 -5 4Z" fill="${k}" stroke="${shade(k, .8)}" stroke-width=".8"/><path d="M-5 4 L3 -3" stroke="${shade(k, .75)}" stroke-width=".8"/>`,
  music: (k) => `<path d="M-1.5 4 V-5 L4.5 -6 V2.5" stroke="${k}" stroke-width="1.4" fill="none"/><ellipse cx="-3" cy="4" rx="2" ry="1.5" fill="${k}"/><ellipse cx="3" cy="2.7" rx="2" ry="1.5" fill="${k}"/>`,
};
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const put = (name, x, y, s, k, r = 0) => has(SHAPES, name) ? `<g transform="translate(${f1(x)} ${f1(y)})${r ? ` rotate(${r})` : ""} scale(${s})">${SHAPES[name](k)}</g>` : "";

// ------------------------------------------------------------------ fabrics
const PATS = {
  plain: null,
  stripes: (k) => [6, 6, `<rect width="6" height="3" fill="${k}"/>`],
  lines: (k) => [5, 5, `<rect width="2" height="5" fill="${k}"/>`],
  spots: (k) => [7, 7, `<circle cx="1.8" cy="1.8" r="1.4" fill="${k}"/><circle cx="5.3" cy="5.3" r="1.4" fill="${k}"/>`],
  checks: (k) => [8, 8, `<rect width="4" height="8" fill="${k}" opacity=".5"/><rect width="8" height="4" fill="${k}" opacity=".5"/>`],
  hearts: (k) => [10, 10, put("heart", 2.7, 2.7, .42, k) + put("heart", 7.7, 7.7, .42, k)],
  stars: (k) => [10, 10, put("star", 2.7, 2.7, .45, k) + put("star", 7.7, 7.7, .45, k)],
  flowers: (k) => [11, 11, put("flower", 3, 3, .46, k) + put("flower", 8.5, 8.5, .46, k)],
  zigzag: (k) => [6, 6, `<path d="M-1 4 L1.5 1 L4.5 5 L7 2" fill="none" stroke="${k}" stroke-width="1.3"/>`],
  waves: (k) => [8, 6, `<path d="M-1 3 Q1 0 3 3 T7 3 T11 3" fill="none" stroke="${k}" stroke-width="1.3"/>`],
  scales: (k) => [7, 7, `<path d="M0 0 A3.5 3.5 0 0 0 7 0 M-3.5 3.5 A3.5 3.5 0 0 0 3.5 3.5 A3.5 3.5 0 0 0 10.5 3.5" fill="none" stroke="${k}" stroke-width="1"/>`],
  leopard: (k) => [10, 10, `<g fill="none" stroke="${k}" stroke-width="1.3" stroke-linecap="round"><path d="M1.5 3 Q1 .8 3 1 M4.5 2.5 Q4.5 4.5 2.5 4.3"/><path d="M6.5 7.5 Q6 5.5 8 5.8 M9.3 7.2 Q9.5 9 7.5 9"/></g>`],
  rainbow: () => [40, 15, ["#ff8fa3", "#ffc078", "#ffe680", "#8fdca4", "#86cdf5"].map((c, i) => `<rect y="${i * 3}" width="40" height="3" fill="${c}"/>`).join("")],
};
class Ink {   // collects the gradients, patterns and clips one drawing needs, with names nobody else on the page uses
  constructor() { this.id = "kq" + (uid = (uid + 1) % 1e6) + "_"; this.n = 0; this.defs = ""; }
  add(fn) { const id = this.id + this.n++; this.defs += fn(id); return id; }
  fab(col, pat, pc) { const p = has(PATS, pat) && PATS[pat] && PATS[pat](okCol(pc, "#ffffff")); if (!p) return col;
    return `url(#${this.add((id) => `<pattern id="${id}" width="${p[0]}" height="${p[1]}" patternUnits="userSpaceOnUse"><rect width="${p[0]}" height="${p[1]}" fill="${col}"/>${p[2]}</pattern>`)})`; }
  round(col, hi = .16, lo = .9) { return `url(#${this.add((id) => `<radialGradient id="${id}" cx=".42" cy=".3" r=".78"><stop offset="0" stop-color="${tint(col, hi)}"/><stop offset=".62" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, lo)}"/></radialGradient>`)})`; }
  down(a, b) { return `url(#${this.add((id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`)})`; }
  bow() { return `url(#${this.add((id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="80" y2="0">${["#ff7a9c", "#ffb05c", "#ffe066", "#78d694", "#6cc3f5", "#b48cff"].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join("")}</linearGradient>`)})`; }
  clip(d) { return this.add((id) => `<clipPath id="${id}">${[].concat(d).map((x) => `<path d="${x}"/>`).join("")}</clipPath>`); }
}

// ------------------------------------------------------------------ hair. Everything is drawn round a head whose middle is 50,44 and top is y 18
// back: behind the body. over: in front of the shoulders. top: on the head. lines: strands. shine: a soft light band.
const curls = (list, r) => list.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q || r}"/>`).join("");
const curlLines = (list, r) => list.map(([x, y, q]) => { const s = (q || r) * .5; return `M${f1(x - s)} ${f1(y + s * .3)} A${f1(s)} ${f1(s)} 0 1 1 ${f1(x + s * .6)} ${f1(y + s * .8)}`; }).join(" ");
const plait = (x0, y0, x1, y1, w, n) => Array.from({length: n}, (_, i) => { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, h = (y1 - y0) / n; return `<ellipse cx="${f1(x - w * .26)}" cy="${f1(y)}" rx="${f1(w * .42)}" ry="${f1(h * .72)}" transform="rotate(-32 ${f1(x - w * .26)} ${f1(y)})"/><ellipse cx="${f1(x + w * .26)}" cy="${f1(y + h * .3)}" rx="${f1(w * .42)}" ry="${f1(h * .72)}" transform="rotate(32 ${f1(x + w * .26)} ${f1(y + h * .3)})"/>`; }).join("") + `<path d="M${x1 - w * .3} ${y1} Q${x1 - w * .7} ${y1 + 7} ${x1} ${y1 + 9} Q${x1 + w * .7} ${y1 + 7} ${x1 + w * .3} ${y1}Z"/>`;
const tie = (x, y, r = 2.6, k) => ({x, y, r, k});
const P = (d) => `<path d="${d}"/>`;
const TOP = {
  side: ["M22.5 48 C18 22 32 10 51 10 C69 10 82 22 77.5 48 C76 40 73 35 69 31 C58 33 47 30 40 22 C37 29 32 34 27 36 C24 40 23 43 22.5 48Z", "M41 21 C49 14 61 14 69 21 M45 24 C56 21 67 25 73 34 M36 16 C30 21 27 28 26 35"],
  mid: ["M22 53 C17 22 32 10 50 10 C68 10 83 22 78 53 C77 40 68 30 50 20 C32 30 23 40 22 53Z", "M50 11V20 M45 14 C35 19 28 28 25 41 M55 14 C65 19 72 28 75 41"],
  fringe: ["M22 51 C17 22 32 10 50 10 C68 10 83 22 78 51 C77 43 76 39 74 34 Q62 38 50 37 Q38 38 26 34 C24 39 23 43 22 51Z", "M37 19 C33 25 32 30 32 35 M45 17 C42 24 42 30 42 36 M55 17 C58 24 58 30 58 36 M63 19 C67 25 68 30 68 35"],
  back: ["M23 44 C19 20 33 11 50 11 C67 11 81 20 77 44 C74 33 64 25 50 25 C36 25 26 33 23 44Z", "M29 32 C34 23 41 17 47 13 M71 32 C66 23 59 17 53 13 M50 24V13"],
  neat: ["M24 43 C20 20 32 11 50 11 C68 11 80 20 76 43 C75 36 73 32 70 29 C60 32 44 31 34 26 C29 31 26 36 24 43Z", "M35 25 C44 17 58 16 68 23 M40 27 C50 23 62 24 71 31"],
  buzz: ["M25 40 C23 23 36 16 50 16 C64 16 77 23 75 40 C72 30 64 25.5 50 25.5 C36 25.5 28 30 25 40Z", ""],
};
const LONG = "M24 30 C15 56 16 82 21 100 C34 106 66 106 79 100 C84 82 85 56 76 30 C70 14 30 14 24 30Z", LONGL = "M25 60 C23 76 24 88 27 100 M33 72 C32 84 33 94 35 102 M75 60 C77 76 76 88 73 100 M67 72 C68 84 67 94 65 102";
const RING = [[23, 46], [20, 35], [23, 24], [30, 15], [40, 10], [50, 8], [60, 10], [70, 15], [77, 24], [80, 35], [77, 46]], TOPCURLS = [[27, 33], [32, 23], [41, 18], [50, 16], [59, 18], [68, 23], [73, 33]];
const HAIR = {
  none: {},
  // longer styles
  long: {back: P(LONG), backLines: LONGL, top: P(TOP.side[0]), lines: TOP.side[1]},
  curtains: {back: P(LONG), backLines: LONGL, top: P(TOP.mid[0]), lines: TOP.mid[1]},
  fringe: {back: P(LONG), backLines: LONGL, top: P(TOP.fringe[0]), lines: TOP.fringe[1]},
  wavy: {back: P("M25 28 C13 38 20 48 14 58 C9 68 18 76 13 86 C12 97 22 103 30 99 C40 105 60 105 70 99 C78 103 88 97 87 86 C82 76 91 68 86 58 C80 48 87 38 75 28Z"), backLines: "M22 50 C18 60 25 70 20 82 M30 74 C27 82 33 88 30 97 M78 50 C82 60 75 70 80 82 M70 74 C73 82 67 88 70 97", top: P(TOP.mid[0]), lines: TOP.mid[1]},
  longcurly: {back: curls([[22, 34], [17, 46], [20, 58], [16, 70], [22, 82], [32, 90], [44, 88], [56, 88], [68, 90], [78, 82], [84, 70], [80, 58], [83, 46], [78, 34], [35, 78], [65, 78], [50, 80]], 10), backLines: curlLines([[17, 46], [20, 58], [16, 70], [22, 82], [32, 90], [68, 90], [78, 82], [84, 70], [80, 58], [83, 46]], 10), top: curls(TOPCURLS, 9), lines: curlLines(TOPCURLS, 9)},
  bob: {back: P("M23 30 C14 46 15 64 21 73 C32 76 68 76 79 73 C85 64 86 46 77 30Z"), backLines: "M21 52 C20 60 21 66 23 72 M79 52 C80 60 79 66 77 72", top: P("M20 62 C13 26 30 9 50 10 C70 9 87 26 80 62 C75 58 75 44 71 33 C60 36 48 32 40 23 C36 31 31 35 28 37 C25 46 25 57 20 62Z"), lines: TOP.side[1]},
  ponytail: {back: P("M70 26 C88 26 94 46 88 66 C86 76 80 82 75 86 C78 72 78 58 72 46Z"), backLines: "M76 32 C88 42 86 62 79 78 M73 38 C82 50 81 62 78 72", top: P(TOP.back[0]), lines: TOP.back[1], ties: [tie(75, 32, 3)]},
  highpony: {behind: P("M46 14 C44 -6 66 -14 80 2 C92 16 90 40 84 58 C82 40 78 22 58 14Z"), behindLines: "M56 6 C70 -2 80 14 83 36 M54 10 C66 6 74 16 78 28", top: P(TOP.back[0]), lines: TOP.back[1], ties: [tie(52, 10.5, 3.4)]},
  sidepony: {top: P(TOP.side[0]), lines: TOP.side[1], over: P("M72 58 C84 56 90 70 86 84 C84 94 78 100 73 104 C74 92 67 84 67 72 C67 64 69 60 72 58Z"), overLines: "M75 62 C83 70 82 86 77 97 M71 66 C74 76 78 82 77 90", ties: [tie(74, 60, 3, "over")]},
  bunches: {back: P("M20 40 C4 38 4 60 12 70 C18 72 26 62 25 50Z M80 40 C96 38 96 60 88 70 C82 72 74 62 75 50Z"), backLines: "M19 44 C10 48 9 58 13 67 M81 44 C90 48 91 58 87 67", top: P(TOP.mid[0].replace("22 53", "23 47").replace("78 53", "77 47").replace("22 53Z", "23 47Z")), lines: TOP.mid[1], ties: [tie(21.5, 44), tie(78.5, 44)]},
  plaits: {top: P(TOP.mid[0]), lines: TOP.mid[1], over: plait(25, 60, 24, 96, 11, 5) + plait(75, 60, 76, 96, 11, 5), overLines: " ", ties: [tie(24, 97, 2.6, "over"), tie(76, 97, 2.6, "over")]},
  sidebraid: {top: P(TOP.side[0]), lines: TOP.side[1], back: P("M24 34 C18 50 22 64 32 70 L68 72 C80 64 82 50 76 34Z"), over: plait(73, 62, 70, 102, 13, 5), overLines: " ", ties: [tie(70, 103, 3, "over")]},
  crownbraid: {back: P(LONG), backLines: LONGL, top: P(TOP.mid[0]) + `<g data-braid="1">${Array.from({length: 11}, (_, i) => { const a = (190 + i * 16) * Math.PI / 180, x = 50 + 27.5 * Math.cos(a), y = 40 + 25 * Math.sin(a); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="5.4" ry="3.6" transform="rotate(${190 + i * 16 + (i % 2 ? 60 : 118)} ${f1(x)} ${f1(y)})"/>`; }).join("")}</g>`, lines: ""},
  beads: {beads: true, back: Array.from({length: 9}, (_, i) => `<rect x="${17 + i * 7.3}" y="32" width="5.6" height="${[52, 60, 64, 62, 62, 62, 64, 60, 52][i]}" rx="2.8"/>`).join(""), backLines: Array.from({length: 9}, (_, i) => Array.from({length: 7}, (_, j) => `M${f1(17.6 + i * 7.3)} ${54 + j * 5}l2.2 2l2.2 -2`).join(" ")).join(" "), top: P(TOP.back[0]), lines: "M29 33 C31 24 36 18 42 13 M37 27 C39 21 42 17 46 12 M45 25 C45 20 47 16 49 11 M55 25 C55 20 53 16 51 11 M63 27 C61 21 58 17 54 12 M71 33 C69 24 64 18 58 13"},
  bun: {behind: `<circle cx="50" cy="5" r="11.5"/>`, behindLines: "M42 7 A8.5 8.5 0 0 1 57 1 M44 10 A7 7 0 0 0 57 6 M47 5 A4 4 0 0 1 54 4", top: P(TOP.back[0]), lines: TOP.back[1], ties: [tie(50, 14, 2.8)]},
  spacebuns: {behind: `<circle cx="28" cy="13" r="10.5"/><circle cx="72" cy="13" r="10.5"/>`, behindLines: "M21 14 A7 7 0 0 1 34 9 M24 18 A6 6 0 0 0 34 14 M79 14 A7 7 0 0 0 66 9 M76 18 A6 6 0 0 1 66 14", top: P(TOP.mid[0].replace("22 53", "23 47").replace("78 53", "77 47").replace("22 53Z", "23 47Z")), lines: TOP.mid[1]},
  halfup: {back: P(LONG), backLines: LONGL, behind: `<ellipse cx="50" cy="7" rx="11" ry="9"/>`, behindLines: "M42 8 A8 6 0 0 1 57 4 M45 11 A6 5 0 0 0 56 8", top: P(TOP.back[0].replace("23 44", "22 52").replace("77 44", "78 52").replace("23 44Z", "22 52Z")), lines: TOP.back[1], ties: [tie(50, 13.5, 2.8)]},
  puffs: {behind: curls([[22, 18, 13], [78, 18, 13], [12, 14, 7], [16, 25, 7], [22, 7, 7], [30, 10, 6], [88, 14, 7], [84, 25, 7], [78, 7, 7], [70, 10, 6]], 8), behindLines: curlLines([[22, 18, 11], [78, 18, 11], [14, 14, 6], [86, 14, 6], [22, 8, 6], [78, 8, 6]], 8), top: P(TOP.back[0]), lines: "M50 12V25 M44 14 C36 19 30 26 27 35 M56 14 C64 19 70 26 73 35", ties: [tie(30, 23, 2.6), tie(70, 23, 2.6)]},
  afro: {behind: curls([[50, 32, 33], ...RING.map(([x, y]) => [50 + (x - 50) * 1.18, 32 + (y - 32) * 1.12, 9]), [18, 54, 9], [82, 54, 9]], 9), behindLines: curlLines(RING.map(([x, y]) => [50 + (x - 50) * 1.18, 32 + (y - 32) * 1.12, 8]), 8), top: P(TOP.buzz[0]) + curls(TOPCURLS.map(([x, y]) => [x, y + 1, 6.5]), 6), lines: curlLines(TOPCURLS.map(([x, y]) => [x, y + 1, 5]), 5)},
  // shorter styles
  short: {top: P(TOP.neat[0]), lines: TOP.neat[1]},
  sidepart: {top: P("M23.5 45 C19 21 30 9 48 9 C68 7 82 19 76.5 45 C75.5 37 74 33 71 29 C62 31 46 31 34 20 C32 28 28 33 26 37 Q24 41 23.5 45Z"), lines: "M34 20 C44 12 60 11 71 21 M38 23 C50 21 64 22 73 32"},
  buzz: {soft: true, top: P(TOP.buzz[0]), lines: ""},
  quiff: {top: P("M25 41 C22 26 26 17 32 13 C38 0 62 -4 73 7 C80 14 79 29 75 41 C74 34 71 30 67 27 C56 31 42 30 33 25 C29 29 27 34 25 41Z"), lines: "M34 24 C38 10 54 3 68 9 M42 27 C46 15 58 9 72 14 M53 28 C57 20 65 16 74 20"},
  tousled: {top: P("M22 45 C18 31 21 23 26 18 C24 12 32 7 38 10 C42 3 54 3 58 9 C66 5 75 11 74 18 C81 23 82 34 78 45 C76 39 74 35 71 31 L66 37 L60 30 L52 38 L46 30 L38 37 L33 30 C28 34 25 39 22 45Z"), lines: "M38 11 C36 18 38 24 43 30 M57 10 C54 18 56 24 58 29 M27 20 C28 26 30 29 32 31 M73 19 C70 24 70 28 71 31"},
  spiky: {top: P("M24 42 C22 34 23 28 25 22 L20 12 L32 17 L33 4 L43 13 L50 -1 L57 13 L67 4 L68 17 L80 12 L75 22 C77 28 78 34 76 42 C74 35 71 31 67 28 L60 32 L54 27 L47 32 L40 27 L33 30 C28 33 26 37 24 42Z"), lines: "M33 8 L38 22 M50 5 V20 M67 8 L62 22 M24 16 L31 25 M76 16 L69 25"},
  curly: {top: curls(TOPCURLS, 9), lines: curlLines(TOPCURLS, 9)},
  curlyfade: {under: `<g opacity=".55">${P(TOP.buzz[0])}</g>`, top: curls([[34, 19], [42, 12], [51, 9], [60, 12], [67, 19], [46, 20], [56, 20]], 7.5), lines: curlLines([[34, 19], [42, 12], [51, 9], [60, 12], [67, 19], [46, 20], [56, 20]], 7.5)},
  flattop: {top: P("M25 41 C23 30 22.5 18 24 9 Q25 5 30 4.5 Q50 1 70 4.5 Q75 5 76 9 C77.5 18 77 30 75 41 C73 31 66 27 50 27 C34 27 27 31 25 41Z"), lines: "M33 7V24 M42 4V22 M50 3.500V22 M58 4V22 M67 7V24"},
  bowl: {back: P("M23 34 C18 46 20 56 24 60 H76 C80 56 82 46 77 34Z"), top: P("M21 47 C17 20 32 9 50 9 C68 9 83 20 79 47 C76 43 76 39 75 35.5 Q50 41 25 35.5 C24 39 24 43 21 47Z"), lines: "M50 10V37 M41 12 C36 20 35 28 35 36 M59 12 C64 20 65 28 65 36"},
  mohawk: {under: `<g opacity=".5">${P(TOP.buzz[0])}</g>`, top: P("M41 28 C36 18 36 6 40 -2 L44 4 L47 -10 L51 1 L56 -8 L57 4 L62 -1 C64 8 64 18 59 28 Q50 33 41 28Z"), lines: "M44 6 L46 24 M50 2 V25 M57 5 L54 24"},
  swept: {top: P("M22.5 48 C17 21 33 8 53 9 C72 10 83 24 77.5 48 C76 41 75 36 73 32 C64 41 44 41 29 32 C25 38 24 42 22.5 48Z"), lines: "M66 14 C60 26 46 33 32 33 M73 21 C68 32 56 38 45 38 M54 11 C46 20 36 26 27 30"},
  cornrows: {top: P(TOP.back[0]), lines: "M28 35 C28 26 32 19 38 14 M35 28 C36 22 39 17 43 12 M43 26 C43 20 45 16 47 11 M50 25V11 M57 26 C57 20 55 16 53 11 M65 28 C64 22 61 17 57 12 M72 35 C72 26 68 19 62 14"},
  locs: {under: `<g>${P(TOP.back[0])}</g>`, back: Array.from({length: 8}, (_, i) => `<rect x="${18.5 + i * 8}" y="30" width="6.6" height="${[40, 46, 48, 46, 46, 48, 46, 40][i]}" rx="3.3"/>`).join(""), backLines: Array.from({length: 8}, (_, i) => `M${f1(19.5 + i * 8)} 60h4.6 M${f1(19.5 + i * 8)} 66h4.6 M${f1(19.5 + i * 8)} 72h4.6`).join(" "), top: [[24, 24, 26, 20], [31, 16, 19, 8], [39, 11, 19, 2], [47, 10, 20, -4], [55, 11, 19, -8], [62, 15, 19, -14], [69, 22, 26, -20]].map(([x, y, h, r]) => `<rect x="${x}" y="${y}" width="7.5" height="${h}" rx="3.7" transform="rotate(${r} ${x + 3.7} ${y + h / 2})"/>`).join(""), lines: "M27 30l5 2 M35 24l5 1 M43 20h5 M51 20h5 M59 23l5 -1 M68 31l5 -2"},
  topknot: {under: `<g opacity=".5">${P(TOP.buzz[0])}</g>`, behind: `<circle cx="50" cy="5" r="8.5"/>`, behindLines: "M44 6 A6 6 0 0 1 55 2 M46 9 A5 5 0 0 0 55 6", top: P("M31 28 C32 15 41 10 50 10 C59 10 68 15 69 28 C63 24 57 23.5 50 23.5 C43 23.5 37 24 31 28Z"), lines: "M37 23 C40 17 44 13 48 11 M63 23 C60 17 56 13 52 11 M50 22V12", ties: [tie(50, 11.5, 2.4)]},
  shaggy: {back: P("M23 32 C15 48 18 62 14 72 L25 70 L27 78 L38 73 L50 78 L62 73 L73 78 L75 70 L86 72 C82 62 85 48 77 32Z"), backLines: "M21 50 C19 58 21 64 19 70 M79 50 C81 58 79 64 81 70", top: P("M20 58 C14 24 31 8 50 9 C69 8 86 24 80 58 C76 52 75 42 72 33 L66 39 L59 31 L50 39 L42 31 L34 39 L28 33 C25 42 24 52 20 58Z"), lines: "M50 10 C46 18 44 24 43 30 M56 12 C58 20 58 26 59 31 M38 14 C32 22 30 28 29 33 M64 15 C69 22 71 28 72 33"},
};
const GIRL_HAIR = ["long", "curtains", "fringe", "wavy", "longcurly", "bob", "ponytail", "highpony", "sidepony", "bunches", "plaits", "sidebraid", "crownbraid", "beads", "bun", "spacebuns", "halfup", "puffs", "afro"];
const BOY_HAIR = ["short", "sidepart", "buzz", "quiff", "tousled", "spiky", "curly", "curlyfade", "flattop", "bowl", "mohawk", "swept", "cornrows", "locs", "topknot", "shaggy"];
const HAIR_NAMES = {none: "No hair", long: "Long", curtains: "Middle part", fringe: "Long with a fringe", wavy: "Wavy", longcurly: "Long curls", bob: "Bob", ponytail: "Ponytail", highpony: "High ponytail", sidepony: "Side ponytail", bunches: "Bunches", plaits: "Two plaits", sidebraid: "Side plait", crownbraid: "Plait crown", beads: "Braids with beads", bun: "Bun", spacebuns: "Space buns", halfup: "Half up", puffs: "Puffs", afro: "Afro",
  short: "Short", sidepart: "Side part", buzz: "Buzz cut", quiff: "Quiff", tousled: "Messy", spiky: "Spiky", curly: "Curly", curlyfade: "Curly top", flattop: "Flat top", bowl: "Bowl cut", mohawk: "Mohawk", swept: "Swept fringe", cornrows: "Cornrows", locs: "Locs", topknot: "Top knot", shaggy: "Shaggy"};
function hairParts(c, k) {
  const H = has(HAIR, c.h) ? HAIR[c.h] : {}, rain = c.hc === "rainbow", hc = okCol(c.hc, "#6b3e1f"), col = rain ? k.bow() : hc, dark = rain ? "rgba(60,30,90,.35)" : shade(hc, .72), tc = okCol(c.kc, "#ff7ab8");
  const wrap = (shapes, lines, w = 1.1) => !shapes ? "" : `<g fill="${col}" stroke="${dark}" stroke-width=".9" stroke-linejoin="round">${shapes}</g>${lines && lines.trim() ? `<path d="${lines}" fill="none" stroke="${dark}" stroke-width="${w}" stroke-linecap="round" opacity=".6"/>` : ""}`;
  const ties = (which) => (H.ties || []).filter((t) => t.k === which).map((t) => `<ellipse cx="${t.x}" cy="${t.y}" rx="${t.r * 1.25}" ry="${t.r}" fill="${tc}" stroke="${shade(tc, .8)}" stroke-width=".7"/>`).join("");
  const beads = H.beads ? Array.from({length: 9}, (_, i) => { const x = 19.8 + i * 7.3, y = 32 + [52, 60, 64, 62, 62, 62, 64, 60, 52][i]; return ["#ffc531", "#ff6fa5", "#5cc8f0"].map((b, j) => `<circle cx="${f1(x)}" cy="${y - 10 + j * 4.4}" r="2.5" fill="${[b, "#8f6bff", "#59c987"][(i + j) % 3]}"/>`).join(""); }).join("") : "";
  const shine = H.top && !H.soft && !/<circle|<rect/.test(H.top) ? `<path d="M30 27 Q37 16.5 48 15.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="${rain ? .5 : .3}"/>` : "";
  return {back: wrap(H.back, H.backLines) + beads, behind: wrap(H.behind, H.behindLines), top: (H.under ? `<g fill="${col}">${H.under}</g>` : "") + (H.soft ? `<g fill="${col}" opacity=".72">${H.top}</g>` : wrap(H.top, H.lines)) + shine + ties(undefined), over: wrap(H.over, H.overLines) + ties("over")};
}

// ------------------------------------------------------------------ hair clips
const CLIPS = [["none", "None"], ["bow", "Bow"], ["bigbow", "Big bow"], ["butterfly", "Butterfly"], ["flower", "Flower"], ["daisy", "Daisy"], ["heart", "Heart"], ["star", "Star"], ["moon", "Moon"], ["rainbow", "Rainbow"], ["berry", "Strawberry"], ["shell", "Shell"], ["snow", "Snowflake"], ["bug", "Ladybird"], ["gem", "Jewel"], ["leaf", "Leaf"],
  ["snaps", "Snap clips"], ["pearls", "Pearl slide"], ["stars3", "Three stars"], ["butterflies", "Butterflies"], ["claw", "Claw clip"], ["band", "Headband"], ["bowband", "Bow headband"], ["pearlband", "Pearl headband"], ["catband", "Cat-ear headband"], ["bunnyband", "Bunny-ear headband"], ["scarf", "Hair scarf"]];
function clipSvg(id, k, both) {
  k = okCol(k, "#ff7ab8"); const dk = shade(k, .8);
  const band = (extra) => `<path d="M24 38 C24 16 36 13.5 50 13.5 C64 13.5 76 16 76 38" fill="none" stroke="${dk}" stroke-width="5"/><path d="M24 38 C24 16 36 13.5 50 13.5 C64 13.5 76 16 76 38" fill="none" stroke="${k}" stroke-width="3.6"/>${extra || ""}`;
  const ear = (s, long) => long ? `<path d="M${50 + s * 13} 16 C${50 + s * 8} 2 ${50 + s * 12} -12 ${50 + s * 17} -11 C${50 + s * 23} -10 ${50 + s * 24} 6 ${50 + s * 20} 18Z" fill="${k}" stroke="${dk}" stroke-width="1"/><path d="M${50 + s * 16} 12 C${50 + s * 13} 2 ${50 + s * 15} -6 ${50 + s * 17} -6 C${50 + s * 20} -5 ${50 + s * 20} 6 ${50 + s * 19} 13Z" fill="#ffd9e6"/>` : `<path d="M${50 + s * 11} 15 L${50 + s * 20} -1 L${50 + s * 25} 22Z" fill="${k}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"/><path d="M${50 + s * 15} 14 L${50 + s * 19.5} 5 L${50 + s * 22} 18Z" fill="#ffd9e6"/>`;
  switch (id) {
    case "band": return band(); case "bowband": return band(put("bow", 62, 13, 1.25, k, 18));
    case "pearlband": return band(Array.from({length: 9}, (_, i) => { const a = (196 + i * 18.5) * Math.PI / 180; return `<circle cx="${f1(50 + 26 * Math.cos(a))}" cy="${f1(38 + 24.5 * Math.sin(a))}" r="2.3" fill="#fffaf0" stroke="#e3d6c2" stroke-width=".6"/>`; }).join(""));
    case "catband": return ear(-1) + ear(1) + band(); case "bunnyband": return ear(-1, 1) + ear(1, 1) + band();
    case "scarf": return `<path d="M22.5 36 C24 12 37 9 50 9 C63 9 76 12 77.5 36 C74 24 63 20 50 20 C37 20 26 24 22.5 36Z" fill="${k}" stroke="${dk}" stroke-width=".9"/><g fill="#fff" opacity=".85"><circle cx="31" cy="21" r="1.6"/><circle cx="41" cy="14.5" r="1.6"/><circle cx="53" cy="14.5" r="1.6"/><circle cx="71" cy="23" r="1.6"/></g><path d="M63 14 L72 3 L75 12 L84 12 L70 19Z" fill="${k}" stroke="${dk}" stroke-width=".9" stroke-linejoin="round"/>`;
  }
  const one = (s) => { const x = 50 + s * 18.5, y = 25, r = s * 24;
    if (id === "bigbow") return put("bow", 50 + s * 16, 17, 1.7, k, s * 14);
    if (id === "snaps") return [[0, 0, k], [3.5, 5, tint(k, .4)]].map(([dx, dy, f]) => `<g transform="translate(${x + s * dx} ${y + dy}) rotate(${s * 38})"><path d="M-6 0 Q0 -3.6 6 -1 Q7 0 6 1 Q0 3.6 -6 0Z" fill="${f}" stroke="${shade(f, .8)}" stroke-width=".7"/><path d="M-3 0 Q1 -1.4 4 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".8"/></g>`).join("");
    if (id === "pearls") return `<g transform="translate(${x} ${y}) rotate(${s * 40})"><rect x="-7" y="-1.3" width="14" height="2.6" rx="1.3" fill="#e2b64a"/>${[-5, -1.7, 1.7, 5].map((q) => `<circle cx="${q}" r="2" fill="#fffaf0" stroke="#e3d6c2" stroke-width=".5"/>`).join("")}</g>`;
    if (id === "stars3") return put("star", x - s * 6, y - 6, .6, k) + put("star", x + s * 1, y, .75, tint(k, .3)) + put("star", x + s * 5, y + 8, .55, k);
    if (id === "butterflies") return put("butterfly", x - s * 7, y - 7, .7, k, r) + put("butterfly", x + s * 2, y, .8, tint(k, .35), -r) + put("butterfly", x + s * 6, y + 10, .6, k, r);
    if (id === "claw") return `<g transform="translate(${x} ${y - 2}) rotate(${s * 32})"><path d="M-7 -1 Q0 -7 7 -1 L6 5 L4 1 L2.5 5.5 L0 1 L-2.5 5.5 L-4 1 L-6 5Z" fill="${k}" stroke="${dk}" stroke-width=".9" stroke-linejoin="round"/></g>`;
    return put(id, x, y, 1.05, k, r); };
  return one(1) + (both ? one(-1) : "");
}

// ------------------------------------------------------------------ faces
const FUR = {cat: 1, bear: 1, bunny: 1, puppy: 1, fox: 1, koala: 1, panda: 1, unicorn: 1, dragon: 1};
function eyesSvg(c, k) {
  const human = c.t === "kid", ec = okCol(c.ec, human ? "#6b4226" : "#5a3d2e"), robot = c.t === "robot", mine = okCol(c.hc, "#4a3326");
  const lash = (x, s, n) => Array.from({length: n}, (_, i) => `M${f1(x + s * (4 + i * 1.5))} ${f1(40.2 + i * 1.3)}l${s * 2.2} ${-1.6 + i * .5}`).join(" ");
  const open = (x, s, big, lashes) => { const w = big ? 7 : 6.1, h = big ? 6.7 : 5.7, i = big ? 5.8 : 4.9;
    return `<g class="ey">` + (human ? `<ellipse cx="${x}" cy="44.5" rx="${w}" ry="${h}" fill="#fff"/><path d="M${x - w} 44 A${w} ${h} 0 0 1 ${x + w} 44 Q${x} 39.5 ${x - w} 44Z" fill="#2b2340" opacity=".14"/>` : "")
      + `<circle cx="${x}" cy="45" r="${human ? i : i + .9}" fill="${human ? k.down(shade(ec, .55), tint(ec, .12)) : k.down("#1d1630", ec)}"/><circle cx="${x}" cy="45" r="${human ? i * .52 : i * .6}" fill="#17112a"/><circle cx="${x + 1.9}" cy="42.6" r="${big ? 2.1 : 1.6}" fill="#fff"/><circle cx="${x - 1.9}" cy="47.2" r="${big ? 1.1 : .8}" fill="#fff" opacity=".85"/>${big ? `<circle cx="${x - 2.3}" cy="42.8" r=".8" fill="#fff" opacity=".9"/>` : ""}`
      + (human ? `<path d="M${x - s * (w - .3)} 43.4 Q${x} ${44.5 - h - 2.2} ${x + s * (w - .1)} 42.9" fill="none" stroke="#4a3140" stroke-width="1.5" stroke-linecap="round"/>` : "") + (lashes ? `<path d="${lash(x, s, 3)}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` : "") + "</g>"; };
  const arc = (x, up) => `<path d="M${x - 5.5} ${up ? 46 : 44} Q${x} ${up ? 38.5 : 49.5} ${x + 5.5} ${up ? 46 : 44}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const ticks = (x, s) => `<path d="M${x + s * 5} 45.500l${s * 2.2} 1.2" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`;
  const L = 40, R = 60;
  const E = {round: () => open(L, -1) + open(R, 1), sparkle: () => open(L, -1, 1) + open(R, 1, 1), lashes: () => open(L, -1, 1, 1) + open(R, 1, 1, 1), happy: () => arc(L, 1) + arc(R, 1), sleepy: () => arc(L) + arc(R) + ticks(L, -1) + ticks(R, 1), wink: () => open(L, -1) + arc(R, 1)};
  const browC = human ? (c.h === "none" ? shade(okCol(c.c, "#f1c39b"), .5) : shade(mine, .62)) : "";
  const lift = c.e === "happy" || c.e === "sparkle" ? -1.2 : c.e === "sleepy" ? .8 : 0;
  const brows = human ? `<path d="M34.5 ${35.2 + lift} Q39 ${32 + lift} 45 ${34.2 + lift} M65.5 ${35.2 + lift} Q61 ${32 + lift} 55 ${34.2 + lift}" fill="none" stroke="${browC}" stroke-width="1.9" stroke-linecap="round" opacity=".85"/>` : "";
  return (has(E, c.e) ? E[c.e] : E.round)() + brows + (robot ? "" : "");
}
function mouthSvg(c) {
  const y = {bear: 4, cat: 4, bunny: 4, puppy: 4, fox: 4, koala: 5, panda: 4, unicorn: 2, dragon: 4}[c.t] || 0, lip = c.t === "kid" ? "#8f4a45" : INK;
  const M = {
    smile: `<path d="M43 57 Q50 63.5 57 57" stroke="${lip}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M42 56.3 q-.6 .4 -.9 1.2 M58 56.3 q.6 .4 .9 1.2" stroke="${lip}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".6"/>`,
    grin: `<path d="M41 55.5 Q50 57.5 59 55.5 Q57.5 66 50 66 Q42.5 66 41 55.500Z" fill="#6d1f35" stroke="${lip}" stroke-width="1.2" stroke-linejoin="round"/><path d="M42.3 56.6 Q50 58.4 57.7 56.6 L56.8 59.6 Q50 61 43.2 59.600Z" fill="#fff"/><path d="M45 64 Q50 60.5 55 64 Q50 66.8 45 64Z" fill="#ff7f96"/>`,
    oh: `<ellipse cx="50" cy="59.5" rx="3.8" ry="4.6" fill="#6d1f35" stroke="${lip}" stroke-width="1.1"/><ellipse cx="50" cy="62" rx="2.2" ry="1.5" fill="#ff7f96"/>`,
    tongue: `<path d="M42 56 Q50 63.5 58 56" stroke="${lip}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M47 60 Q47 67 50.5 67 Q54 67 53.8 59.4 Q50.5 61 47 60Z" fill="#ff7f96" stroke="#d95673" stroke-width=".7"/><path d="M50.5 61.500v3" stroke="#d95673" stroke-width=".7"/>`,
    cat: `<path d="M42 57 Q46 61.5 50 57 Q54 61.5 58 57" stroke="${lip}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    laugh: `<path d="M39.5 54.5 Q50 57 60.5 54.5 Q60 68.5 50 68.5 Q40 68.5 39.5 54.5Z" fill="#6d1f35" stroke="${lip}" stroke-width="1.2" stroke-linejoin="round"/><path d="M41 55.8 Q50 58 59 55.8 L58.2 58.8 Q50 60.5 41.8 58.800Z" fill="#fff"/><path d="M43.5 65.5 Q50 60 56.5 65.5 Q50 70 43.5 65.500Z" fill="#ff7f96"/>`,
    gap: `<path d="M42 55.5 Q50 57.5 58 55.5 Q57 64.5 50 64.5 Q43 64.5 42 55.500Z" fill="#6d1f35" stroke="${lip}" stroke-width="1.2" stroke-linejoin="round"/><path d="M44 56.9 L48.6 57.5 V60.5 L44.6 60Z M51.4 57.5 L56 56.9 L55.4 60 L51.4 60.500Z" fill="#fff"/>`,
  };
  return `<g transform="translate(0 ${y})">${M[c.m] || M.smile}</g>`;
}

// ------------------------------------------------------------------ heads
const NEWCH = {
  flower: (c) => ({back: Array.from({length: 10}, (_, i) => `<ellipse cx="50" cy="17" rx="10.5" ry="14" fill="${i % 2 ? c : shade(c, .94)}" stroke="${shade(c, .82)}" stroke-width=".7" transform="rotate(${i * 36} 50 45)"/><path d="M50 8V20" stroke="${shade(c, .85)}" stroke-width=".9" stroke-linecap="round" transform="rotate(${i * 36} 50 45)"/>`).join(""),
    head: `<circle cx="50" cy="45" r="26" fill="#ffd95e"/><circle cx="50" cy="45" r="24.7" fill="none" stroke="#f0b52e" stroke-width="2.6" stroke-dasharray="1.5 4.2" stroke-linecap="round"/>`}),
  cupcake: (c) => ({back: `<circle cx="50" cy="-2" r="5.5" fill="#e8384f"/><circle cx="48.2" cy="-4" r="1.4" fill="#fff" opacity=".7"/><path d="M50 -7 Q52 -13 58 -13" stroke="#5fa052" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    head: `<path d="M26 31 L74 31 L68.5 69 Q50 73 31.5 69Z" fill="#fff1da" stroke="#ecd3a6" stroke-width=".8"/><path d="M34 34 L37 70 M42 34 L43.5 71 M58 34 L56.5 71 M66 34 L63 70" stroke="#f2d5a4" stroke-width="2"/>`
      + `<path d="M50 0 Q63 3 62 13 Q75 14 73 24 Q82 27 78 34 Q71 41 64 35 Q57 41 50 35 Q43 41 36 35 Q29 41 22 34 Q18 27 27 24 Q25 14 38 13 Q37 3 50 0Z" fill="${c}" stroke="${shade(c, .82)}" stroke-width=".8"/><path d="M38 13 Q48 18 61 12 M27 24 Q46 31 72 23" stroke="${shade(c, .86)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      + [[45, 8, 20, "#fff"], [55, 21, -30, "#ffc531"], [36, 20, 50, "#1fa6e0"], [66, 29, 15, "#fff"], [44, 30, -20, "#e0457b"], [30, 30, 30, "#ffc531"]].map(([x, y, r, f]) => `<rect x="${x - 2.5}" y="${y - 1}" width="5" height="2" rx="1" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`).join("")}),
  cloud: (c) => { const f = tint(c, .55), d = tint(c, .25);
    return {back: `<path d="M20 78 q-4 6 0 8 q4 -2 0 -8z M80 80 q-4 6 0 8 q4 -2 0 -8z M13 66 q-3 5 0 6.5 q3 -1.5 0 -6.500z M87 67 q-3 5 0 6.5 q3 -1.5 0 -6.500z" fill="#58b9f2"/>`,
      head: `<g fill="${d}"><circle cx="26" cy="54" r="14"/><circle cx="74" cy="54" r="14"/><circle cx="40" cy="60" r="12"/><circle cx="60" cy="60" r="12"/></g><g fill="${f}"><circle cx="24" cy="48" r="14"/><circle cx="76" cy="48" r="14"/><circle cx="36" cy="30" r="15"/><circle cx="60" cy="26" r="18"/><circle cx="50" cy="46" r="23"/><circle cx="37" cy="55" r="12"/><circle cx="63" cy="55" r="12"/></g><path d="M27 28 Q29 20 37 18.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`}; },
  star: (c) => ({back: `<path d="${starPath(50, 45, 41, 25)}" fill="${shade(c, .84)}" stroke="${shade(c, .84)}" stroke-width="9" stroke-linejoin="round"/>`,
    head: `<path d="${starPath(50, 45, 38, 24.5)}" fill="${c}" stroke="${c}" stroke-width="7" stroke-linejoin="round"/><path d="M46 15 L49 9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`}),
  berry: (c) => ({head: `<path d="M50 74 Q38 73 27 56 Q17 38 24 26 Q32 15 50 20 Q68 15 76 26 Q83 38 73 56 Q62 73 50 74Z" fill="${c}" stroke="${shade(c, .84)}" stroke-width=".9"/>`
      + [[27, 38], [73, 38], [50, 34], [29, 48], [71, 48], [36, 64], [64, 64]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="2.1" fill="#fff3b0" stroke="${shade(c, .8)}" stroke-width=".6"/>`).join("")
      + `<path d="M50 20 Q50 12 55 7" stroke="#4d9a4c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 17 Q38 8 25 17 Q30 22 33 30 Q39 24 43 25 Q46 28 50 33 Q54 28 57 25 Q61 24 67 30 Q70 22 75 17 Q62 8 50 17Z" fill="#5cb85b" stroke="#4d9a4c" stroke-width=".8"/>`}),
  mushroom: (c) => ({head: `<path d="M30 30 L70 30 Q77 50 72 62 Q66 71 50 71 Q34 71 28 62 Q23 50 30 30Z" fill="#fff1da" stroke="#e8d3ae" stroke-width=".8"/><path d="M12 32 Q12 -4 50 -4 Q88 -4 88 32 Q88 38 80 37 Q50 31 20 37 Q12 38 12 32Z" fill="${c}" stroke="${shade(c, .82)}" stroke-width=".9"/><path d="M20 37 Q50 31 80 37 Q50 42 20 37Z" fill="#dbceba"/>`
      + `<g fill="#fff" opacity=".92"><circle cx="50" cy="10" r="7"/><circle cx="28" cy="18" r="5"/><circle cx="72" cy="18" r="5"/><ellipse cx="17.5" cy="30" rx="3" ry="4"/><ellipse cx="82.5" cy="30" rx="3" ry="4"/><circle cx="39" cy="26" r="3.2"/><circle cx="62" cy="27" r="3.2"/></g>`}),
};
const LIMB = {flower: "#6cc56f", berry: "#6cc56f", mushroom: "#fff1da", cupcake: "#ffe7c4"};
const limbOf = (c) => LIMB[c.t] || (c.t === "cloud" ? tint(okCol(c.c, "#b9e4ff"), .55) : okCol(c.c, "#f1c39b"));
function headParts(c, k) {
  const sk = okCol(c.c, "#f1c39b"), dk = shade(sk, .8), t = c.t, line = `stroke="${shade(sk, .8)}" stroke-width=".9"`, S = `fill="${sk}" ${line}`;
  if (NEWCH[t]) { const h = NEWCH[t](sk); return {ears: h.back || "", head: h.head, wings: ""}; }
  let ears = "", head = "", wings = "";
  const both = (fn) => fn(-1) + fn(1), X = (s, x) => f1(50 + s * x);
  if (t === "cat") ears = both((s) => `<path d="M${X(s, 24)} 32 Q${X(s, 24)} 14 ${X(s, 20)} 7 Q${X(s, 9)} 12 ${X(s, 3)} 22Z" ${S}/><path d="M${X(s, 20.5)} 26 Q${X(s, 20.5)} 17 ${X(s, 18.5)} 13 Q${X(s, 13)} 16 ${X(s, 9)} 22Z" fill="#ffb3c7"/>`);
  if (t === "bear") ears = both((s) => `<circle cx="${X(s, 21)}" cy="22" r="9.5" ${S}/><circle cx="${X(s, 21)}" cy="22.5" r="5" fill="${dk}"/>`);
  if (t === "bunny") ears = both((s) => `<path d="M${X(s, 6)} 22 C${X(s, 2)} 4 ${X(s, 6)} -9 ${X(s, 12)} -9 C${X(s, 19)} -8 ${X(s, 20)} 8 ${X(s, 16)} 24Z" ${S}/><path d="M${X(s, 9)} 18 C${X(s, 6.5)} 6 ${X(s, 8.5)} -3 ${X(s, 12)} -3 C${X(s, 15.5)} -2 ${X(s, 16)} 8 ${X(s, 14)} 18Z" fill="#ffb3c7"/>`);
  if (t === "alien") ears = both((s) => `<path d="M${X(s, 10)} 22 Q${X(s, 11)} 12 ${X(s, 17)} 5" stroke="${dk}" stroke-width="2.6" fill="none"/><circle cx="${X(s, 17)}" cy="4" r="4.3" fill="#ffc531" stroke="#dca21c" stroke-width=".8"/><circle cx="${X(s, 17) - 1.2}" cy="2.6" r="1.2" fill="#fff" opacity=".8"/>`);
  if (t === "robot") ears = `<path d="M50 18V6" stroke="${dk}" stroke-width="3"/><circle cx="50" cy="5" r="4.6" fill="#ff6b8b"/><circle cx="48.5" cy="3.5" r="1.3" fill="#fff" opacity=".8"/><rect x="19" y="37" width="7" height="15" rx="2.5" fill="${dk}"/><rect x="74" y="37" width="7" height="15" rx="2.5" fill="${dk}"/>`;
  if (t === "puppy") ears = both((s) => `<path d="M${X(s, 22)} 25 C${X(s, 35)} 27 ${X(s, 37)} 46 ${X(s, 32)} 59 C${X(s, 26)} 62 ${X(s, 21)} 54 ${X(s, 20)} 44Z" fill="${dk}" stroke="${shade(sk, .66)}" stroke-width=".9"/>`);
  if (t === "fox") ears = both((s) => `<path d="M${X(s, 25)} 33 Q${X(s, 26)} 14 ${X(s, 22)} 4 Q${X(s, 10)} 11 ${X(s, 3)} 22Z" ${S}/><path d="M${X(s, 21)} 24 Q${X(s, 22)} 15 ${X(s, 20.5)} 11 Q${X(s, 14)} 15 ${X(s, 10)} 21Z" fill="#fff"/>`);
  if (t === "koala") ears = both((s) => `<circle cx="${X(s, 26)}" cy="30" r="13.5" ${S}/><circle cx="${X(s, 26)}" cy="31" r="8" fill="#fff" opacity=".7"/>`);
  if (t === "panda") ears = both((s) => `<circle cx="${X(s, 21)}" cy="22" r="9.5" fill="${INK}"/>`);
  if (t === "unicorn") ears = both((s) => `<path d="M${X(s, 20)} 28 Q${X(s, 21)} 16 ${X(s, 17)} 10 Q${X(s, 9)} 14 ${X(s, 6)} 22Z" ${S}/><path d="M${X(s, 17)} 23 Q${X(s, 18)} 17 ${X(s, 16)} 14 Q${X(s, 12)} 17 ${X(s, 10)} 21Z" fill="#ffc6dc"/>`) + `<path d="M44.5 21 L50 -8 L55.5 21Z" fill="${k.down("#ffe59a", "#ffc02e")}" stroke="#dca21c" stroke-width=".9" stroke-linejoin="round"/><path d="M46 15 L54 12 M47.3 8 L52.8 6 M48.6 2 L51.6 .8" stroke="#dca21c" stroke-width="1.2" stroke-linecap="round"/>`;
  if (t === "dragon") { ears = both((s) => `<path d="M${X(s, 17)} 25 Q${X(s, 21)} 11 ${X(s, 12)} 4 Q${X(s, 13)} 15 ${X(s, 9)} 22Z" fill="#fff4d1" stroke="#e3cf98" stroke-width=".8"/><path d="M${X(s, 24)} 40 L${X(s, 34)} 36 L${X(s, 30)} 44 L${X(s, 35)} 50 L${X(s, 24)} 51Z" fill="${dk}"/>`);
    wings = both((s) => `<path d="M${X(s, 12)} 74 Q${X(s, 34)} 54 ${X(s, 42)} 72 Q${X(s, 34)} 72 ${X(s, 33)} 82 Q${X(s, 26)} 77 ${X(s, 13)} 86Z" fill="${dk}" stroke="${shade(sk, .66)}" stroke-width=".9" stroke-linejoin="round"/>`); }
  if (t === "kid") ears = both((s) => `<ellipse cx="${X(s, 25.5)}" cy="47" rx="5" ry="6" ${S}/><path d="M${X(s, 27.5)} 44.5 Q${X(s, 23.5)} 46 ${X(s, 26)} 50" stroke="${dk}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`);
  const skin = k.round(sk, .14, .92);
  head = t === "robot" ? `<rect x="24" y="18" width="52" height="50" rx="11" fill="${skin}" stroke="${dk}" stroke-width="2"/><rect x="30" y="33" width="40" height="22" rx="9" fill="#fff" opacity=".35"/>${[[29.5, 23.5], [70.5, 23.5], [29.5, 62.5], [70.5, 62.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${dk}"/>`).join("")}`
    : t === "kid" ? `<path d="M24.5 41 C24 24 35 17.5 50 17.5 C65 17.5 76 24 75.5 41 C75.5 53 71 60 64 65.5 C59 69.5 55 71 50 71 C45 71 41 69.5 36 65.5 C29 60 24.5 53 24.5 41Z" fill="${skin}" ${line}/>`
    : t === "alien" ? `<path d="M22.5 38 C22 22 35 16 50 16 C65 16 78 22 77.5 38 C77 54 62 70 50 70 C38 70 23 54 22.5 38Z" fill="${skin}" ${line}/>`
    : `<path d="M24 43 C23.5 27 35 18 50 18 C65 18 76.5 27 76 43 C78 58 66 70.5 50 70.5 C34 70.5 22 58 24 43Z" fill="${skin}" ${line}/>`;
  const pale = tint(sk, .55);
  if (t === "bear" || t === "puppy" || t === "panda") head += `<ellipse cx="50" cy="57" rx="12.5" ry="9.5" fill="${t === "panda" ? "#f6f3f8" : pale}"/>`;
  if (t === "cat" || t === "bunny") head += `<ellipse cx="45" cy="57" rx="7" ry="5.5" fill="${pale}"/><ellipse cx="55" cy="57" rx="7" ry="5.5" fill="${pale}"/>`;
  if (t === "fox") head += `<path d="M25 47 Q36 47 44 53 Q50 50 56 53 Q64 47 75 47 Q72 70 50 70.5 Q28 70 25 47Z" fill="#fff"/>`;
  if (t === "unicorn") head += `<ellipse cx="50" cy="58" rx="14" ry="9.5" fill="#ffe1ee"/><ellipse cx="45" cy="54" rx="1.3" ry="1" fill="#d58cab"/><ellipse cx="55" cy="54" rx="1.3" ry="1" fill="#d58cab"/>`;
  if (t === "dragon") head += `<ellipse cx="50" cy="58" rx="15" ry="10" fill="${tint(sk, .4)}"/><path d="M43 19 l3.5 -7 l3.5 6 l3.5 -6 l3.5 7" fill="#fff4d1" stroke="#e3cf98" stroke-width=".7"/><ellipse cx="45" cy="54" rx="1.7" ry="1.3" fill="${dk}"/><ellipse cx="55" cy="54" rx="1.7" ry="1.3" fill="${dk}"/>`;
  if (t === "panda") head += both((s) => `<ellipse cx="${X(s, 10.5)}" cy="45.5" rx="8" ry="9.5" fill="${INK}" transform="rotate(${s * 22} ${X(s, 10.5)} 45.5)"/><circle cx="${X(s, 10)}" cy="45" r="6.7" fill="#fff"/>`);
  if (t === "koala") head += `<path d="M50 44 C55 44 56.5 50 56 55 C55.5 59.5 44.5 59.5 44 55 C43.5 50 45 44 50 44Z" fill="#3b3346"/><ellipse cx="48.5" cy="48.5" rx="1.5" ry="2.2" fill="#fff" opacity=".45"/>`;
  if ("cat bunny bear puppy fox panda".includes(t)) { const n = t === "cat" || t === "bunny" ? "#ff7aa2" : INK; head += `<path d="M46.3 51.5 Q50 49.5 53.7 51.5 Q53 55.5 50 55.5 Q47 55.5 46.3 51.500Z" fill="${n}"/><ellipse cx="48.7" cy="52" rx="1.1" ry=".7" fill="#fff" opacity=".7"/><path d="M50 55.500v3.5" stroke="${INK}" stroke-width="1.1" opacity=".7"/>`; }
  if (t === "cat" || t === "bunny") head += `<g stroke="${INK}" stroke-width=".9" opacity=".45" stroke-linecap="round"><path d="M27 54L39 56 M28 60L39 58.5 M73 54L61 56 M72 60L61 58.5"/></g>`;
  if (t === "kid") head += `<path d="M47.6 52.3 Q50 54.3 52.4 52.3" stroke="${shade(sk, .72)}" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="49.5" rx="1.5" ry="2" fill="#fff" opacity=".22"/>`;
  return {ears, head, wings};
}

// ------------------------------------------------------------------ clothes
/* A design for clothes you make yourself (character.mk, with character.o = "mine"):
   {v: 1, top, sl, c, pat, pc, neck, tr, bot, bc, bpat, bpc, sh, stk: [[shape, x, y, size, colour]], ink: [[colour, width, x, y, x, y, ...]]}
   top: a TOPS key; sl: a SLEEVES key; c/pat/pc: its colour, pattern and pattern colour; neck: a NECKS key; tr: trim colour;
   bot: a BOTTOMS key (dresses and long tops may leave it on "shorts"); bc/bpat/bpc for the bottoms; sh: shoe colour.
   Stickers and drawings use the drawing's own units (x 26 to 74, y 62 to 116) and are cut to the shape of the clothes. */
const TOPS = {tee: [92, 14], jumper: [93.5, 15.4], vest: [92, 13.6], tunic: [106, 16.6], dress: [104, 21], longdress: [112, 23], party: [103, 25], coat: [101, 18.5]};
const TOP_NAMES = {tee: "Top", jumper: "Jumper", vest: "Snug top", tunic: "Kurta", dress: "Dress", longdress: "Long dress", party: "Party dress", coat: "Coat"};
const SLEEVES = {none: "No sleeves", cap: "Tiny", short: "Short", puff: "Puffy", long: "Long", bell: "Floaty"};
const NECKS = {plain: "Plain", collar: "Collar", hood: "Hood", bow: "Bow", buttons: "Buttons", zip: "Zip", scarf: "Scarf", ruffle: "Ruffle"};
const BOTTOMS = {jeans: "Trousers", leggings: "Leggings", wide: "Wide trousers", shorts: "Shorts", skirt: "Skirt", tutu: "Tutu", longskirt: "Long skirt", dungarees: "Dungarees"};
const topPath = (h, w) => `M43.5 64.2 C40 64.8 37 66 36.3 68.5 L37.7 80 Q${f1(50 - w + (w > 17 ? 5 : .6))} 88 ${f1(50 - w)} ${h} Q50 ${h + 2.6} ${f1(50 + w)} ${h} Q${f1(50 + w - (w > 17 ? 5 : .6))} 88 62.3 80 L63.7 68.5 C63 66 60 64.8 56.5 64.2 Q50 68.8 43.5 64.200Z`;
const ARM = {down: (s) => [[50 + s * 13.4, 69.6], [50 + s * 18.8, 78], [50 + s * 20.6, 90]], up: (s) => [[50 + s * 13.4, 69.6], [50 + s * 25, 69], [50 + s * 29.5, 55]]};
const mixP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], xy = (p) => `${f1(p[0])} ${f1(p[1])}`;
const partOf = ([a, b, c], t) => { const p = mixP(a, b, t), q = mixP(b, c, t); return [a, p, mixP(p, q, t)]; };
const armD = (q) => `M${xy(q[0])} Q${xy(q[1])} ${xy(q[2])}`;
const strokeP = (d, w, col, extra = "") => `<path d="${d}" fill="none" stroke="${shadeSafe(col)}" stroke-width="${w + 1.3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const shadeSafe = (col, k = .8) => col[0] === "#" ? shade(col, k) : "rgba(40,30,70,.28)";
const LEGX = [44.3, 55.7], legD = (i, y) => `M${LEGX[i]} 89 L${f1(LEGX[i] + (i ? .5 : -.5))} ${y}`;
const shoes = (col, high) => [-1, 1].map((s) => `<g transform="translate(${50 + s * 6.2} 0) scale(${s} 1)">${high ? `<path d="M-4 102 H4.2 V112 H-4Z" fill="${col}" stroke="${shade(col, .78)}" stroke-width=".8" stroke-linejoin="round"/>` : ""}<path d="M-4 111.5 Q0 109.5 3.6 111.5 Q7.6 113.5 8 116.8 Q8 118.2 6.6 118.2 H-3 Q-4.5 118.2 -4.5 116.500Z" fill="${col}" stroke="${shade(col, .78)}" stroke-width=".8"/><path d="M-4 116.900H7.8" stroke="#fff" stroke-width="1.2" opacity=".85"/></g>`).join("");
const bare = (sk) => [-1, 1].map((s) => `<path d="M${50 + s * 3} 113 Q${50 + s * 6} 110 ${50 + s * 10} 113.5 Q${50 + s * 13} 116 ${50 + s * 12} 118 H${50 + s * 3}Z" fill="${sk}" stroke="${shade(sk, .8)}" stroke-width=".8"/>`).join("");

// draws clothes from a design. extra = {arms, tail, sk} ; returns the layers from back to front
function wear(D, sk, k, o = {}) {
  const c = okCol(D.c, "#e0457b"), tr = okCol(D.tr, "#ffffff"), bc = okCol(D.bc, JEANS), sh = okCol(D.sh, "#ffffff"), top = has(TOPS, D.top) ? D.top : "tee", [h, w] = TOPS[top], cloth = k.fab(c, D.pat, D.pc), pants = k.fab(bc, D.bpat, D.bpc), edge = shade(c, .78), bedge = shade(bc, .78);
  const bot = has(BOTTOMS, D.bot) ? D.bot : "shorts", arms = ARM[o.arms] || ARM.down;
  let legs = "", under = "", body = "", sleeves = "", hood = "";
  // legs and what's on them: something is always worn under dresses and skirts
  if (!o.tail) {
    const skinLegs = [0, 1].map((i) => strokeP(legD(i, 112), 7.4, sk)).join(""), hip = (y) => `<path d="M37 84 H63 L${f1(63 + (y - 84) * .06)} ${y} H51.6 L50 95 L48.4 ${y} H${f1(37 - (y - 84) * .06)}Z" fill="${pants}" stroke="${bedge}" stroke-width=".9" stroke-linejoin="round"/>`;
    legs = skinLegs + (D.boots ? shoes(okCol(D.boots, c), true) : D.bare ? bare(sk) : shoes(sh));
    const cuffs = (y) => `<path d="M39 ${y}h9.5 M51.5 ${y}h9.5" stroke="${bedge}" stroke-width="1.1" opacity=".6"/>`;
    if (bot === "jeans" || bot === "dungarees") legs += hip(97) + [0, 1].map((i) => `<path d="M${i ? 51 : 37.5} 92 H${i ? 62.5 : 49} L${i ? 62 : 48.6} 112.5 H${i ? 51.4 : 38}Z" fill="${pants}" stroke="${bedge}" stroke-width=".9" stroke-linejoin="round"/>`).join("") + cuffs(110);
    else if (bot === "leggings") legs = skinLegs + [0, 1].map((i) => strokeP(legD(i, 107), 8.4, pants)).join("") + (D.bare ? bare(sk) : shoes(sh)) + hip(95);
    else if (bot === "wide") legs += [0, 1].map((i) => `<path d="M${i ? 50.5 : 37} 88 H${i ? 63 : 49.5} L${i ? 66.5 : 48.5} 113 H${i ? 51.5 : 33.5}Z" fill="${pants}" stroke="${bedge}" stroke-width=".9" stroke-linejoin="round"/>`).join("") + hip(94);
    else if (bot === "shorts") legs += hip(D.swim ? 99 : 101) + `<path d="M36.5 ${D.swim ? 97 : 99}h12 M51.5 ${D.swim ? 97 : 99}h12" stroke="${D.swim ? tr : bedge}" stroke-width="1.2" opacity=".8"/>`;
    else legs += [0, 1].map((i) => strokeP(legD(i, 97), 8.4, bedge)).join("");   // shorts under every skirt
  }
  const sk1 = (d, extra = "") => `<path d="${d}" fill="${pants}" stroke="${bedge}" stroke-width=".9" stroke-linejoin="round"/>${extra}`;
  if (bot === "skirt") under = sk1("M38 85 H62 L70 102 Q50 107 30 102Z", `<path d="M44 90 L40 103 M50 90 V105 M56 90 L60 103" stroke="${bedge}" stroke-width="1" opacity=".5"/>`);
  if (bot === "longskirt") under = sk1("M38 85 H62 L73 111 Q50 116 27 111Z", `<path d="M43 90 L37 111 M50 90 V113 M57 90 L63 111" stroke="${bedge}" stroke-width="1" opacity=".5"/><path d="M27.8 109 Q50 114 72.2 109" stroke="${tr}" stroke-width="2" fill="none"/>`);
  if (bot === "tutu") under = [0, 1, 2].map((i) => `<path d="M${38 - i} 85 H${62 + i} L${74 - i * 3} ${101 - i * 4} ${Array.from({length: 7}, (_, j) => `q-3.2 4 -${f1((48 - i * 6) / 7)} 0`).join(" ")}Z" fill="${i ? tint(bc, .2 * i) : bc}" stroke="${bedge}" stroke-width=".7" opacity=".88"/>`).join("");
  // arms and sleeves
  for (const s of [-1, 1]) { const q = arms(s), end = q[2];
    sleeves += strokeP(armD(q), 6.6, sk) + `<circle cx="${f1(end[0])}" cy="${f1(end[1] + (o.arms === "up" ? -1 : 1))}" r="4.1" fill="${sk}" stroke="${shade(sk, .8)}" stroke-width=".8"/><path d="M${f1(end[0] - s * 3.4)} ${f1(end[1])} q${-s * 1.8} 1.4 ${-s * .6} 3.4" fill="none" stroke="${sk}" stroke-width="2.3" stroke-linecap="round"/>`;
    const L = {cap: .2, short: .42, puff: .3, long: .88, bell: .74}[D.sl];
    if (!L) continue;
    const p = partOf(q, L), a = p[2], b = p[1], ang = Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI;
    if (D.sl === "puff") sleeves += `<ellipse cx="${f1((q[0][0] + a[0]) / 2 + s * .8)}" cy="${f1((q[0][1] + a[1]) / 2)}" rx="7.2" ry="6.6" fill="${cloth}" stroke="${edge}" stroke-width=".9"/><path d="M${f1(a[0])} ${f1(a[1])}m0 -4.600v9.2" transform="rotate(${f1(ang)} ${xy(a)})" stroke="${tr}" stroke-width="2"/>`;
    else if (D.sl === "bell") sleeves += `<g transform="translate(${xy(q[0])}) rotate(${f1(Math.atan2(a[1] - q[0][1], a[0] - q[0][0]) * 180 / Math.PI)})"><path d="M-2 -5 Q8 -5 17 -8.5 Q19 0 17 8.5 Q8 5 -2 5Z" fill="${cloth}" stroke="${edge}" stroke-width=".9" stroke-linejoin="round"/></g>`;
    else sleeves += `<path d="${armD(p)}" fill="none" stroke="${edge}" stroke-width="10.7" stroke-linecap="butt"/><path d="${armD(p)}" fill="none" stroke="${cloth}" stroke-width="9.2" stroke-linecap="butt"/><circle cx="${f1(q[0][0] - s * .4)}" cy="${f1(q[0][1] + .2)}" r="4.7" fill="${cloth}"/><path d="M${f1(a[0])} ${f1(a[1])}m-.6 -4.600v9.2" transform="rotate(${f1(ang)} ${xy(a)})" stroke="${D.trim === false ? edge : tr}" stroke-width="1.7"/>`; }
  // the top itself, with folds, trim, stickers and drawings
  const d = topPath(h, w), all = [d, ...(bot === "jeans" || bot === "dungarees" || bot === "leggings" ? ["M37 84 H63 V113 H37Z"] : bot === "wide" ? ["M37 84 H63 L67 113 H33Z"] : bot === "shorts" ? ["M36 84 H64 V101 H36Z"] : []), (bot === "skirt" ? "M38 85 H62 L70 102 Q50 107 30 102Z" : bot === "longskirt" ? "M38 85 H62 L73 111 Q50 116 27 111Z" : bot === "tutu" ? "M38 85H62L74 104H26Z" : "")].filter(Boolean);
  const skirted = w > 17 && top !== "coat";
  body = `<path d="${d}" fill="${cloth}" stroke="${edge}" stroke-width=".9" stroke-linejoin="round"/>`;
  if (top === "party") body += `<path d="M${50 - 20} 93 q3.3 3.5 6.7 0 t6.7 0 t6.7 0 t6.7 0 t6.7 0 t6.7 0" fill="none" stroke="${tr}" stroke-width="2" opacity=".9"/>`;
  if (skirted) body += `<path d="M38.2 84 Q50 87 61.8 84" fill="none" stroke="${tr}" stroke-width="2.2"/><path d="M42 89 L${f1(50 - w * .62)} ${h - 1} M50 90 V${h} M58 89 L${f1(50 + w * .62)} ${h - 1}" stroke="${edge}" stroke-width="1" opacity=".45" fill="none"/>`;
  else body += `<path d="M39.5 82 q3 2 6 1.2 M60.5 78 q-2.5 2.2 -5 1.6" stroke="${edge}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".5"/>`;
  body += `<path d="${d}" fill="#1d1640" opacity=".07" clip-path="url(#${k.clip("M57 60 H90 V120 H54 Q60 92 57 60Z")})"/>`;
  if (skirted || top === "tunic") body += `<path d="M${f1(50 - w + .8)} ${h - 1.6} Q50 ${f1(h + 1)} ${f1(50 + w - .8)} ${h - 1.6}" fill="none" stroke="${tr}" stroke-width="1.8"/>`;
  if (bot === "dungarees") body += `<path d="M40.5 76 H59.5 L62.5 93 H37.500Z" fill="${pants}" stroke="${bedge}" stroke-width=".9" stroke-linejoin="round"/><path d="M42 77 L40.5 65.5 M58 77 L59.5 65.5" stroke="${bc}" stroke-width="4"/><circle cx="42" cy="77.5" r="1.9" fill="#ffc531"/><circle cx="58" cy="77.5" r="1.9" fill="#ffc531"/><path d="M45 81 H55 V86 Q50 89 45 86Z" fill="none" stroke="${bedge}" stroke-width="1"/>`;
  const N = D.neck;
  const crew = `<path d="M43.5 64.2 Q50 68.8 56.5 64.2" fill="none" stroke="${tr}" stroke-width="2" stroke-linecap="round"/>`;
  body += N === "collar" ? `<path d="M43 64 L50 68.5 L46 72.5 L40.5 66Z M57 64 L50 68.5 L54 72.5 L59.5 66Z" fill="${tr}" stroke="${shade(tr, .82)}" stroke-width=".7" stroke-linejoin="round"/>`
    : N === "bow" ? crew + put("bow", 50, 70, .85, tr) : N === "buttons" ? crew + `<path d="M50 68V${Math.min(h, 92)}" stroke="${edge}" stroke-width="1"/>${[73, 80, 87].map((y) => `<circle cx="51.8" cy="${y}" r="1.3" fill="${tr}" stroke="${edge}" stroke-width=".5"/>`).join("")}`
    : N === "zip" ? crew + `<path d="M50 67V${h}" stroke="${tr}" stroke-width="1.6" stroke-dasharray="1.2 .8"/><rect x="48.9" y="69" width="2.2" height="4" rx="1" fill="${tr}" stroke="${edge}" stroke-width=".5"/>`
    : N === "hood" ? `<path d="M41 64.5 Q50 73.5 59 64.5 Q58 71.5 50 72.5 Q42 71.5 41 64.5Z" fill="${shade(c, .88)}" stroke="${edge}" stroke-width=".8"/><path d="M47 71 V78 M53 71 V77" stroke="${tr}" stroke-width="1.2" stroke-linecap="round"/>`
    : N === "scarf" ? `<path d="M40 64 Q50 71 60 64 L60.5 68 Q50 75 39.5 68Z M55 70 L59 82 L53.5 82.5 L51.5 71.500Z" fill="${tr}" stroke="${shade(tr, .8)}" stroke-width=".8" stroke-linejoin="round"/>`
    : N === "ruffle" ? `<path d="M41 65 q1.5 4 4 2.5 q2 4 5 1.8 q3 2.2 5 -1.8 q2.5 1.5 4 -2.5" fill="${tr}" stroke="${shade(tr, .82)}" stroke-width=".8"/>` : crew;
  if (N === "hood") hood = `<path d="M37 66 Q38 54 50 54 Q62 54 63 66Z" fill="${shade(c, .85)}" stroke="${edge}" stroke-width=".9"/>`;
  const art = (D.stk || []).slice(0, 20).map(([n, x, y, s, col]) => put(n, +x || 50, +y || 80, Math.max(.3, Math.min(3, +s || 1)), okCol(col, "#ffc531"))).join("")
    + (D.ink || []).slice(0, 60).map(([col, wd, ...p]) => p.length >= 4 ? `<polyline points="${p.slice(0, 400).map((n) => f1(+n || 0)).join(" ")}" fill="none" stroke="${okCol(col, INK)}" stroke-width="${Math.max(.5, Math.min(8, +wd || 2))}" stroke-linecap="round" stroke-linejoin="round"/>` : p.length === 2 ? `<circle cx="${f1(+p[0] || 0)}" cy="${f1(+p[1] || 0)}" r="${Math.max(.3, (+wd || 2) / 2)}" fill="${okCol(col, INK)}"/>` : "").join("");
  const fin = art ? `<g clip-path="url(#${k.clip(all)})">${art}</g>` : "";
  return {back: hood, legs, arms: sleeves, body: (top === "coat" || bot === "dungarees" ? under + body : (skirted || top === "tunic") ? under + body : (under ? body + under : body)) + fin};
}

// ready-made outfits, written as designs where they can be, so "make your own" can start from any of them
const dk = (x) => shade(x, .74);
const READY = {
  tee: (oc) => ({top: "tee", sl: "short", c: oc, bot: "jeans", bc: JEANS}),
  dress: (oc) => ({top: "dress", sl: "cap", c: oc, bot: "shorts", bc: dk(oc), sh: dk(oc)}),
  overalls: (oc) => ({top: "tee", sl: "short", c: "#ffffff", tr: "#e4e7f2", bot: "dungarees", bc: oc, sh: "#ffc531"}),
  cape: (oc) => ({top: "tee", sl: "short", c: "#ffffff", tr: "#e4e7f2", bot: "jeans", bc: JEANS}),
  hero: (oc) => ({top: "tee", sl: "long", c: oc, tr: "#ffc531", bot: "jeans", bc: JEANS, sh: "#ffc531"}),
  raincoat: (oc) => ({top: "coat", sl: "long", c: oc, tr: dk(oc), neck: "buttons", bot: "jeans", bc: JEANS, boots: dk(oc)}),
  pyjamas: (oc) => ({top: "tee", sl: "long", c: "#ffffff", tr: oc, pat: "stripes", pc: tint(oc, .3), neck: "buttons", bot: "jeans", bc: "#ffffff", bpat: "stripes", bpc: tint(oc, .3), sh: oc}),
  explorer: (oc) => ({top: "tee", sl: "short", c: "#f3ead2", tr: "#d8c9a0", neck: "collar", bot: "jeans", bc: JEANS, sh: "#8a5a34"}),
  hoodie: (oc) => ({top: "jumper", sl: "long", c: oc, neck: "hood", bot: "leggings", bc: JEANS}),
  jumper: (oc) => ({top: "jumper", sl: "long", c: oc, pat: "zigzag", bot: "skirt", bc: dk(oc)}),
  shirt: (oc) => ({top: "tee", sl: "short", c: oc, pat: "checks", neck: "collar", bot: "shorts", bc: "#c9a26b"}),
  tutu: (oc) => ({top: "vest", sl: "cap", c: oc, neck: "bow", bot: "tutu", bc: oc, sh: tint(oc, .4)}),
  partydress: (oc) => ({top: "party", sl: "puff", c: oc, pat: "stars", pc: "#ffe9a8", neck: "ruffle", bot: "shorts", bc: dk(oc), sh: "#ffffff"}),
  kurta: (oc) => ({top: "tunic", sl: "long", c: oc, tr: "#ffc531", neck: "buttons", bot: "leggings", bc: "#fff4dc", sh: "#b5793f"}),
  lehenga: (oc) => ({top: "vest", sl: "short", c: oc, tr: "#ffc531", bot: "longskirt", bc: oc, bpat: "flowers", bpc: "#ffd98a", sh: "#ffc531"}),
  sunny: (oc) => ({top: "longdress", sl: "bell", c: oc, pat: "flowers", bot: "shorts", bc: dk(oc), sh: "#b5793f"}),
  // swimwear: tops with sleeves and shorts, one-pieces with legs, and a sun suit
  rash: (oc) => ({swim: 1, bare: 1, top: "vest", sl: "short", c: oc, bot: "shorts", bc: "#2b3a67"}),
  rashlong: (oc) => ({swim: 1, bare: 1, top: "vest", sl: "long", c: "#ffffff", tr: oc, pat: "stripes", pc: oc, bot: "shorts", bc: oc}),
  boardies: (oc) => ({swim: 1, bare: 1, top: "tee", sl: "short", c: "#fff6e0", tr: oc, bot: "shorts", bc: oc, bpat: "waves"}),
  onepiece: (oc) => ({swim: 1, bare: 1, top: "vest", sl: "cap", c: oc, pat: "spots", bot: "shorts", bc: oc, bpat: "spots"}),
  swimdress: (oc) => ({swim: 1, bare: 1, top: "vest", sl: "cap", c: oc, neck: "ruffle", bot: "skirt", bc: oc, bpat: "hearts"}),
  sunsuit: (oc) => ({swim: 1, bare: 1, top: "vest", sl: "long", c: oc, tr: "#ffffff", neck: "zip", bot: "leggings", bc: oc}),
};
const OUTFITS = [["tee", "T-shirt"], ["dress", "Dress"], ["overalls", "Dungarees"], ["cape", "Cape"], ["hero", "Superhero"], ["raincoat", "Raincoat"], ["pyjamas", "Pyjamas"], ["explorer", "Explorer"], ["hoodie", "Hoodie"], ["jumper", "Jumper"], ["shirt", "Checked shirt"], ["tutu", "Tutu"], ["partydress", "Party dress"], ["kurta", "Kurta"], ["lehenga", "Lehenga"], ["sunny", "Sundress"]];
const SWIM = [["rash", "Rash top"], ["rashlong", "Long rash top"], ["boardies", "Board shorts"], ["onepiece", "One-piece"], ["swimdress", "Swim dress"], ["sunsuit", "Sun suit"]];
const designOf = (c) => c.o === "mine" && c.mk ? c.mk : (has(READY, c.o) ? READY[c.o] : READY.tee)(okCol(c.oc, "#1fa6e0"));

// ------------------------------------------------------------------ mermaid tail
const TAIL_PATS = ["scales", "plain", "stripes", "spots", "hearts", "stars", "waves", "rainbow"];
function tailSvg(c, k) {
  const tc = okCol(c.tc, "#2fc4b2"), tp = TAIL_PATS.includes(c.tp) ? c.tp : "scales", fill = tp === "rainbow" ? k.fab(tc, "rainbow") : k.fab(tc, tp, tint(tc, .42)), fin = k.down(tint(tc, .15), tint(tc, .6)), e = shade(tc, .74);
  const body = "M37.2 85 C34 96 38 106 46 113 H54 C62 106 66 96 62.8 85 Q50 89 37.2 85Z";
  const spark = c.ts ? [[42, 92, 1], [55, 95, .8], [48, 101, 1.1], [57.5, 103, .7], [44, 105, .7], [51, 109.5, .8], [36, 116.5, .8], [64, 116.5, .8], [59, 89.5, .6]].map(([x, y, s], i) => `<path class="spk" style="animation-delay:${f1(i * -.7)}s" d="M${x} ${f1(y - 2.6 * s)} Q${x} ${y} ${f1(x + 2.6 * s)} ${y} Q${x} ${y} ${x} ${f1(y + 2.6 * s)} Q${x} ${y} ${f1(x - 2.6 * s)} ${y} Q${x} ${y} ${x} ${f1(y - 2.6 * s)}Z" fill="#fffbe0"/>`).join("") : "";
  return `<g class="mtail"><g class="mfin"><path d="M50 110 C44 108 32 109 25 119.5 C34 121 44 121 50 116 C56 121 66 121 75 119.5 C68 109 56 108 50 110Z" fill="${fin}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/><path d="M47 113 Q39 113 32 118 M46 115.5 Q42 117 39 119 M53 113 Q61 113 68 118 M54 115.5 Q58 117 61 119" stroke="${e}" stroke-width=".9" fill="none" opacity=".55" stroke-linecap="round"/></g>`
    + `<path d="M38 93 Q30 95 28 102 Q35 102.5 39.5 100Z M62 93 Q70 95 72 102 Q65 102.5 60.5 100Z" fill="${fin}" stroke="${e}" stroke-width=".8" stroke-linejoin="round"/><path d="${body}" fill="${fill}" stroke="${e}" stroke-width=".9"/><path d="M41 90 Q39 100 46 109" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${c.ts ? .55 : .28}"/>${spark}</g>`;
}
const tailBelt = (c) => { const tc = okCol(c.tc, "#2fc4b2"); return `<path d="M36.8 86 q3.3 4.4 6.6 1 q3.3 4.4 6.6 .8 q3.3 3.6 6.6 -.8 q3.3 3.4 6.6 -1 L62.5 83 Q50 87 37.5 83Z" fill="${tint(tc, .55)}" stroke="${shade(tc, .74)}" stroke-width=".8" stroke-linejoin="round"/>` + put("shell", 50, 86.5, .55, "#ffd9e6"); };

// ------------------------------------------------------------------ things to wear on the head, hold or carry
// Each item has two colours, and can have its own colours, pattern, sticker and size: ai = {c, c2, pat, pc, stk, sc, s}
const HOLD = [70.6, 90.5];
const ITEMS = {
  none: null,
  crown: {n: "Crown", on: "head", at: [50, 20], c: "#ffc531", c2: "#ff5c93", stick: [50, 14, .55], d: (f, c, c2) => `<path d="M33 21 L34.5 5 L42.5 13 L50 1.5 L57.5 13 L65.5 5 L67 21 Q50 25 33 21Z" fill="${f}" stroke="${shade(c, .76)}" stroke-width="1.2" stroke-linejoin="round"/><path d="M33.3 18.5 Q50 22.5 66.7 18.5" stroke="${shade(c, .82)}" stroke-width="1.2" fill="none"/>${[[34.5, 5], [50, 1.5], [65.5, 5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c2}"/>`).join("")}`},
  tiara: {n: "Tiara", on: "head", at: [50, 20], c: "#f3d7ff", c2: "#8f6bff", stick: [50, 12, .5], d: (f, c, c2) => `<path d="M30 23 Q36 13 43 15 Q46 5 50 3.5 Q54 5 57 15 Q64 13 70 23 Q50 15 30 23Z" fill="${f}" stroke="${shade(c, .72)}" stroke-width="1.1" stroke-linejoin="round"/>${put("gem", 50, 11, .7, c2)}<circle cx="39.5" cy="17" r="1.5" fill="${c2}"/><circle cx="60.5" cy="17" r="1.5" fill="${c2}"/>`},
  bow: {n: "Bow", on: "head", at: [64, 20], c: "#ff5c93", c2: "#e0457b", stick: [64, 20, .4], d: (f, c, c2) => `<path d="M64 20 C59 12 51 11 51 15 V25 C51 29 59 28 64 20 C69 12 77 11 77 15 V25 C77 29 69 28 64 20Z" fill="${f}" stroke="${shade(c, .8)}" stroke-width="1"/><circle cx="64" cy="20" r="3.2" fill="${c2}"/>`},
  cap: {n: "Cap", on: "head", at: [50, 28], c: null, c2: null, stick: [47, 20, 1], d: (f, c, c2) => `<path d="M24.5 32 C24 14 36 8.5 50 8.5 C64 8.5 76 14 75.5 32 Q50 26 24.5 32Z" fill="${f}" stroke="${shade(c, .78)}" stroke-width="1"/><path d="M56 28.5 Q76 25 90 33 Q91 36.5 84 36 Q70 31.5 56 33.500Z" fill="${c2}" stroke="${shade(c2, .8)}" stroke-width=".9"/><path d="M50 9 Q42 16 41.5 28 M50 9 Q58 16 59 28.5" stroke="${shade(c, .82)}" stroke-width="1" fill="none"/><circle cx="50" cy="8.5" r="2" fill="${c2}"/>`},
  beanie: {n: "Beanie", on: "head", at: [50, 24], c: "#2bb673", c2: "#ffffff", stick: [50, 17, .8], d: (f, c, c2) => `<path d="M25 31 C23 13 36 7 50 7 C64 7 77 13 75 31Z" fill="${f}" stroke="${shade(c, .78)}" stroke-width="1"/><rect x="22.5" y="26" width="55" height="9" rx="4.5" fill="${c2}" stroke="${shade(c2, .82)}" stroke-width=".9"/><path d="M30 27v7 M36 27v7 M42 27v7 M48 27v7 M54 27v7 M60 27v7 M66 27v7 M72 27v7" stroke="${shade(c2, .86)}" stroke-width="1"/><circle cx="50" cy="4" r="6" fill="${c2}" stroke="${shade(c2, .82)}" stroke-width=".9"/>`},
  sunhat: {n: "Sun hat", on: "head", at: [50, 24], c: "#ffe2a0", c2: "#ff7ab8", stick: [38, 21, .7], d: (f, c, c2) => `<ellipse cx="50" cy="27" rx="38" ry="8.5" fill="${f}" stroke="${shade(c, .8)}" stroke-width="1"/><path d="M31 25 C30 10 38 6 50 6 C62 6 70 10 69 25 Q50 30 31 25Z" fill="${f}" stroke="${shade(c, .8)}" stroke-width="1"/><path d="M30.8 21 Q50 26.5 69.2 21 V25 Q50 30.5 30.8 25Z" fill="${c2}"/>`},
  glasses: {n: "Glasses", on: "head", at: [50, 44], c: INK, c2: "#ffffff", d: (f, c) => `<g fill="rgba(255,255,255,.22)" stroke="${f}" stroke-width="2.2"><circle cx="40" cy="45" r="8.8"/><circle cx="60" cy="45" r="8.8"/></g><path d="M48.6 44 Q50 42.6 51.4 44 M31.3 43.5 L25.5 42 M68.7 43.5 L74.5 42" stroke="${c}" stroke-width="2" fill="none"/>`},
  hearts: {n: "Heart glasses", on: "head", at: [50, 44], c: "#ff4f8b", c2: "#ffffff", d: (f, c) => `<g fill="${f}" stroke="${shade(c, .8)}" stroke-width="1"><path d="M40 53 C26 44 32 34 38 37 Q39.5 37.8 40 40 Q40.5 37.8 42 37 C48 34 54 44 40 53Z"/><path d="M60 53 C46 44 52 34 58 37 Q59.5 37.8 60 40 Q60.5 37.8 62 37 C68 34 74 44 60 53Z"/></g><path d="M34 41 q1 -2.5 3 -2 M54 41 q1 -2.5 3 -2" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>`},
  flower: {n: "Flower", on: "head", at: [70, 24], c: "#ff8fb7", c2: "#ffc531", d: (f, c, c2) => `<g transform="translate(70 24)">${petals(5, 6, 4.4, 6, f)}<circle r="3.7" fill="${c2}"/></g>`},
  headphones: {n: "Headphones", on: "head", at: [50, 40], c: "#7b5cff", c2: INK, stick: [23, 46, .45], d: (f, c, c2) => `<path d="M23.5 42 C22 12 36 9.5 50 9.5 C64 9.5 78 12 76.5 42" stroke="${c2}" stroke-width="4" fill="none"/><rect x="17" y="37" width="11.5" height="18" rx="5" fill="${f}" stroke="${shade(c, .78)}" stroke-width="1"/><rect x="71.5" y="37" width="11.5" height="18" rx="5" fill="${f}" stroke="${shade(c, .78)}" stroke-width="1"/>`},
  wizard: {n: "Wizard hat", on: "head", at: [50, 24], c: "#5b3fd6", c2: "#ffc531", stick: [50, 13, .9], d: (f, c, c2, own) => `<path d="M30 24 Q42 4 55 -14 Q58 -12 57 -8 L70 24Z" fill="${f}" stroke="${shade(c, .74)}" stroke-width="1" stroke-linejoin="round"/><ellipse cx="50" cy="24" rx="28" ry="5.5" fill="${shade(c, .85)}"/><path d="M31 21.5 Q50 27 69 21.5 L67 17 Q50 22 33.5 17Z" fill="${c2}"/>${own ? "" : put("star", 49, 8, .5, c2) + put("star", 57, 13, .32, c2)}`},
  chef: {n: "Chef's hat", on: "head", at: [50, 20], c: "#ffffff", c2: "#e9ecf5", stick: [50, 18, .7], d: (f, c, c2) => `<path d="M35 14 C24 12 26 -2 37 0 C39 -10 61 -10 63 0 C74 -2 76 12 65 14 V24 Q50 27 35 24Z" fill="${f}" stroke="${shade(c, .82)}" stroke-width="1"/><path d="M35 17.5 Q50 20.5 65 17.5 V24 Q50 27 35 24Z" fill="${c2}" stroke="${shade(c2, .84)}" stroke-width=".8"/><path d="M42 4v8 M50 2v10 M58 4v8" stroke="${shade(c, .86)}" stroke-width="1" stroke-linecap="round"/>`},
  helmet: {n: "Space helmet", on: "head", at: [50, 44], c: "#d3dbe8", c2: "#bee6ff", d: (f, c, c2) => `<circle cx="50" cy="43" r="35" fill="${c2}" fill-opacity=".28" stroke="${f}" stroke-width="4"/><path d="M27 25 Q34 16 45 13.5" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/><rect x="29" y="71" width="42" height="7" rx="3.5" fill="${f}" stroke="${shade(c, .82)}" stroke-width=".8"/>`},
  flowercrown: {n: "Flower crown", on: "head", at: [50, 20], c: "#ff8fb7", c2: "#ffc531", d: (f, c, c2, own) => `<path d="M24 28 Q50 7 76 28" stroke="#6bbf69" stroke-width="2.6" fill="none"/>` + [[26, 25], [36, 18], [50, 15], [64, 18], [74, 25]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(.95)">${petals(5, 3.4, 2.5, 3.1, own ? (i % 2 ? c2 : f) : ["#ff8fb7", "#ffc531", "#b28dff", "#7fd0ff", "#ff8fb7"][i])}<circle r="1.9" fill="#fff"/></g>`).join("")},
  wand: {n: "Wand", on: "hand", at: HOLD, c: "#ffc531", c2: "#7a4b2a", d: (f, c, c2) => `<path d="M69.5 95 L81 67" stroke="${shade(c2, .8)}" stroke-width="3.8" stroke-linecap="round"/><path d="M69.5 95 L81 67" stroke="${c2}" stroke-width="2.6" stroke-linecap="round"/><path d="${starPath(83.5, 60, 9, 4.4)}" fill="${f}" stroke="${shade(c, .8)}" stroke-width="1.2" stroke-linejoin="round"/>`, stick: [83.5, 60.3, .5]},
  guitar: {n: "Guitar", on: "body", at: [50, 84], c: "#ff8a1f", c2: "#7a4b2a", stick: [59, 93, .7], d: (f, c, c2) => `<g transform="rotate(-52 50 84)"><rect x="47.6" y="42" width="4.8" height="34" fill="${c2}" stroke="${shade(c2, .75)}" stroke-width=".7"/><path d="M46.5 35 H53.5 L52.8 43 H47.200Z" fill="${shade(c2, .8)}"/><circle cx="45.8" cy="37.5" r="1.1" fill="#ffe9b0"/><circle cx="54.2" cy="37.5" r="1.1" fill="#ffe9b0"/><circle cx="45.8" cy="40.8" r="1.1" fill="#ffe9b0"/><circle cx="54.2" cy="40.8" r="1.1" fill="#ffe9b0"/><path d="M50 70 C57 69 59.5 73 58 78 C57.3 80.5 58.5 82 60 84.5 C64 92 58.5 100 50 100 C41.5 100 36 92 40 84.5 C41.5 82 42.7 80.5 42 78 C40.5 73 43 69 50 70Z" fill="${f}" stroke="${shade(c, .74)}" stroke-width="1.1"/><circle cx="50" cy="83" r="4" fill="${INK}"/><rect x="45" y="92.5" width="10" height="2.2" rx="1" fill="${c2}"/><path d="M48.6 40V93 M50 40V93 M51.4 40V93" stroke="#fff" stroke-width=".5" opacity=".9"/></g>`},
  binoculars: {n: "Binoculars", on: "body", at: [50, 78], c: INK, c2: "#7fc7ff", d: (f, c, c2) => `<path d="M42 65 Q41 71 44 74 M58 65 Q59 71 56 74" stroke="#8a5a34" stroke-width="1.5" fill="none"/><rect x="39" y="72" width="9.6" height="13" rx="3" fill="${f}" stroke="${shade(c, .7)}" stroke-width=".8"/><rect x="51.4" y="72" width="9.6" height="13" rx="3" fill="${f}" stroke="${shade(c, .7)}" stroke-width=".8"/><rect x="47" y="75" width="6" height="5" fill="${f}"/><circle cx="43.8" cy="83.5" r="3.5" fill="${c2}" stroke="#fff" stroke-width=".7"/><circle cx="56.2" cy="83.5" r="3.5" fill="${c2}" stroke="#fff" stroke-width=".7"/>`},
  balloon: {n: "Balloon", on: "hand", at: HOLD, c: "#ff5c93", c2: "#8a90b5", stick: [84, 41, 1.1], d: (f, c, c2) => `<path d="M71 91 Q80 76 83.5 57" stroke="${c2}" stroke-width="1.2" fill="none"/><path d="M84 28 C94 28 97 38 93.5 47 Q90 54.5 84.5 55.5 L86 58.5 H81.5 L83 55.5 Q77.5 54.5 74.5 47 C71 38 74 28 84 28Z" fill="${f}" stroke="${shade(c, .8)}" stroke-width="1"/><path d="M78 39 Q78.5 33.5 82.5 32.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`},
  teddy: {n: "Teddy", on: "body", at: [66, 84], c: "#c98b4f", c2: "#ff7ab8", d: (f, c, c2) => { const e = `stroke="${shade(c, .76)}" stroke-width=".8"`; return `<g transform="translate(66 84)"><ellipse cx="0" cy="9" rx="7" ry="7.5" fill="${f}" ${e}/><circle cx="-6" cy="-7" r="2.8" fill="${f}" ${e}/><circle cx="6" cy="-7" r="2.8" fill="${f}" ${e}/><circle r="7" cy="-1.5" fill="${f}" ${e}/><ellipse cy="1.2" rx="3.3" ry="2.5" fill="${tint(c, .55)}"/><circle cx="-2.5" cy="-2.8" r=".9" fill="${INK}"/><circle cx="2.5" cy="-2.8" r=".9" fill="${INK}"/><circle cy=".3" r="1" fill="${INK}"/><ellipse cx="-5" cy="15" rx="3.2" ry="2.6" fill="${f}" ${e}/><ellipse cx="5" cy="15" rx="3.2" ry="2.6" fill="${f}" ${e}/>${put("bow", 0, 6, .55, c2)}</g>`; }},
  umbrella: {n: "Umbrella", on: "hand", at: HOLD, c: "#1fa6e0", c2: "#ffc531", stick: [80, 45, .9], d: (f, c, c2) => `<path d="M71 95 L78.5 48" stroke="#8a5a34" stroke-width="2.4" stroke-linecap="round"/><path d="M71 95 q-1 4.5 -5 3" stroke="${c2}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M55 51 C56 34 70 28 81 30 C93 32 103 42 101 58 Q96.5 52.5 91 56 Q86.5 49.5 79.5 53 Q74 46.5 67 50.5 Q61.5 46.5 55 51Z" fill="${f}" stroke="${shade(c, .78)}" stroke-width="1" stroke-linejoin="round"/><path d="M81 30 Q71 38 67 50.5 M81 30 Q91 40 91 56" stroke="${shade(c, .82)}" stroke-width="1" fill="none"/><path d="M81 30 L81.7 26" stroke="${c2}" stroke-width="2.2" stroke-linecap="round"/>`},
  icecream: {n: "Ice cream", on: "hand", at: HOLD, c: "#ff9fc4", c2: "#e0a35a", d: (f, c, c2) => `<path d="M66 83 L78 83 L72 101Z" fill="${c2}" stroke="${shade(c2, .8)}" stroke-width=".9" stroke-linejoin="round"/><path d="M68 85 L74.5 94 M72 84 L76 89 M76 85 L69.5 94 M72 84 L68 89" stroke="${shade(c2, .8)}" stroke-width=".8"/><path d="M65 83.5 Q63 72 72 71.5 Q81 72 79 83.5 Q76.5 86.5 74 84 Q72 87 69.5 84 Q67.5 86.5 65 83.500Z" fill="${f}" stroke="${shade(c, .8)}" stroke-width=".9"/><circle cx="72" cy="69.5" r="2.7" fill="#e8384f"/>`},
  brush: {n: "Paintbrush", on: "hand", at: HOLD, c: "#7b5cff", c2: "#ffc531", d: (f, c, c2) => `<path d="M68 98 L79 70" stroke="${shade(c2, .78)}" stroke-width="4.2" stroke-linecap="round"/><path d="M68 98 L79 70" stroke="${c2}" stroke-width="3" stroke-linecap="round"/><path d="M76.3 71.5 L82 73.7 L83.8 68.5 L78.5 66.400Z" fill="#cfd5e6" stroke="#9aa3bd" stroke-width=".7"/><path d="M78.5 66.4 L83.8 68.5 Q88 62 85.5 54 Q78.5 58.5 78.5 66.400Z" fill="${f}" stroke="${shade(c, .78)}" stroke-width=".9"/>`},
  ball: {n: "Ball", on: "hand", at: [71, 100], c: "#ffffff", c2: "#e0457b", stick: [71, 100, .9], d: (f, c, c2, own) => `<circle cx="71" cy="100" r="9.5" fill="${f}" stroke="${shade(c, .74)}" stroke-width="1"/>${own ? "" : `<path d="M71 90.5 Q65 100 71 109.5 M61.8 97 Q71 102 80.3 97" stroke="${c2}" stroke-width="2.6" fill="none"/>`}<path d="M65.5 95 Q67 92.5 70 92" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`},
  book: {n: "Book", on: "body", at: [50, 88], c: "#e0457b", c2: "#ffffff", stick: [44, 86.5, .6], d: (f, c, c2) => `<path d="M31 80 Q41 77 50 81 Q59 77 69 80 V95 Q59 92 50 96 Q41 92 31 95Z" fill="${f}" stroke="${shade(c, .76)}" stroke-width="1.1" stroke-linejoin="round"/><path d="M50 81V96" stroke="${shade(c, .76)}" stroke-width="1.3"/><path d="M33 79 Q41.5 75.5 50 79.5 Q58.5 75.5 67 79" stroke="${c2}" stroke-width="2.2" fill="none"/>`},
};
const ITEM_ORDER = ["none", "crown", "tiara", "bow", "cap", "beanie", "sunhat", "glasses", "hearts", "flower", "flowercrown", "headphones", "wizard", "chef", "helmet", "wand", "guitar", "binoculars", "balloon", "teddy", "umbrella", "icecream", "brush", "ball", "book"];
const itemCols = (c) => { const I = (has(ITEMS, c.a) ? ITEMS[c.a] : null); if (!I) return ["#ffc531", "#ffffff"]; const cap = c.oc && c.oc !== "#ffffff" ? okCol(c.oc, "#e0457b") : "#e0457b"; return c.a === "cap" ? [cap, shade(cap, .8)] : [I.c, I.c2]; };
function itemSvg(c, k) {
  const I = (has(ITEMS, c.a) ? ITEMS[c.a] : null); if (!I) return "";
  const A = c.ai && c.ai.a === c.a ? c.ai : {}, [d1, d2] = itemCols(c), c1 = okCol(A.c, d1), c2 = okCol(A.c2, d2), s = Math.max(.7, Math.min(1.6, +A.s || 1)), own = !!(A.c || A.pat || A.c2);
  const st = A.stk && I.stick ? put(A.stk, I.stick[0], I.stick[1], I.stick[2], okCol(A.sc, "#ffc531")) : A.stk ? put(A.stk, I.at[0], I.at[1], .5, okCol(A.sc, "#ffc531")) : "";
  const g = I.d(A.pat && A.pat !== "plain" ? k.fab(c1, A.pat, A.pc) : c1, c1, c2, own) + st;
  return s === 1 ? g : `<g transform="translate(${f1(I.at[0] * (1 - s))} ${f1(I.at[1] * (1 - s))}) scale(${s})">${g}</g>`;
}

// ------------------------------------------------------------------ putting it all together
const HEAD = "translate(7 .4) scale(.86)";
function svg(c, size = 120, o = {}) {
  const k = new Ink(), H = headParts(c, k), hair = hairParts(c, k), sk = limbOf(c), I = has(ITEMS, c.a) ? ITEMS[c.a] : null, item = itemSvg(c, k), robot = c.t === "robot";
  const blush = robot ? "" : `<ellipse cx="32.5" cy="54" rx="5" ry="3.6" fill="#ff7d96" opacity=".34"/><ellipse cx="67.5" cy="54" rx="5" ry="3.6" fill="#ff7d96" opacity=".34"/>`;
  const clip = c.k && c.k !== "none" ? clipSvg(c.k, c.kc, c.k2) : "";
  const face = `${hair.behind}${H.ears}${H.head}${blush}<g class="eyes">${eyesSvg(c, k)}</g>${mouthSvg(c)}${hair.top}${clip}${I && I.on === "head" ? item : ""}`;
  if (size === "face") return `<svg class="chsvg face" viewBox="8 -6 84 84" aria-hidden="true"><defs>${k.defs}</defs>${hair.back}${face}${hair.over}</svg>`;
  const D = designOf(c), tail = c.l === "tail", oc = okCol(c.oc, "#1fa6e0"), W = wear(D, sk, k, {arms: o.arms || (o.swim ? "up" : ""), tail});
  let back = "", front = "";
  if (c.o === "cape" || c.o === "hero") back = `<path d="M37 66 Q28 92 24 111 Q37 107 50 111.5 Q63 107 76 111 Q72 92 63 66Z" fill="${c.o === "hero" ? shade(oc, .75) : oc}" stroke="${shade(oc, .6)}" stroke-width=".9" stroke-linejoin="round"/><path d="M36 84 L32 107 M64 84 L68 107" stroke="${shade(oc, .6)}" stroke-width="1" opacity=".5"/>`;
  if (c.o === "cape") front = `<path d="M42.5 63.5 Q50 71 57.5 63.5 L58.5 67 Q50 74.5 41.5 67Z" fill="${oc}" stroke="${shade(oc, .75)}" stroke-width=".8"/>` + put("gem", 50, 76, .8, oc);
  if (c.o === "hero") front = put("star", 50, 77, 1.05, "#ffc531") + (tail ? "" : `<path d="M37 88.5 Q50 91.5 63 88.5 V92 Q50 95 37 92Z" fill="#ffc531"/><rect x="47" y="88.5" width="6" height="5.5" rx="1.5" fill="#fff" stroke="#dca21c" stroke-width=".8"/>`);
  if (c.o === "explorer") front = `<path d="M43 64.3 C40 65 37 66 36.3 68.5 L37.7 80 L36.5 92 H45.5 L45 72Z M57 64.3 C60 65 63 66 63.7 68.5 L62.3 80 L63.5 92 H54.5 L55 72Z" fill="${oc}" stroke="${shade(oc, .75)}" stroke-width=".9" stroke-linejoin="round"/><rect x="38" y="82" width="6" height="6" rx="1.2" fill="${shade(oc, .82)}"/><rect x="56" y="82" width="6" height="6" rx="1.2" fill="${shade(oc, .82)}"/>`;
  const neck = `<path d="M45.3 57 V66 Q50 70 54.7 66 V57Z" fill="${sk}"/><path d="M45.3 60 Q50 65.5 54.7 60 V62.5 Q50 67 45.3 62.500Z" fill="${shade(sk, .8)}" opacity=".6"/>`;
  const headTf = o.swim ? `rotate(-62 50 60) ${HEAD}` : HEAD;
  const inner = `${back}<g transform="${headTf}">${hair.back}</g>${H.wings}${tail ? tailSvg(c, k) : `<g class="legs">${W.legs}</g>`}${W.back}${W.arms}${neck}${W.body}${front}${tail ? tailBelt(c) : ""}${I && I.on === "body" ? item : ""}<g class="hd" transform="${headTf}">${face}${hair.over}</g>${I && I.on === "hand" && !(o.arms || o.swim) ? item : ""}`;
  if (o.swim) return `<svg class="chsvg swim" viewBox="0 0 136 100" width="${size * 1.36}" height="${size}" aria-hidden="true"><defs>${k.defs}</defs><g transform="translate(122 0) rotate(90)">${inner}</g></svg>`;
  return `<svg class="chsvg" viewBox="0 -16 100 136" width="${size}" height="${size * 1.36}" aria-hidden="true"><defs>${k.defs}</defs>${inner}</svg>`;
}
// a square of cloth, and one little shape on its own, for the buttons
const swatch = (pat, col, pc) => { const k = new Ink(), f = k.fab(okCol(col, "#e0457b"), pat, pc); return `<svg class="kqsw" viewBox="0 0 40 40" aria-hidden="true"><defs>${k.defs}</defs><rect width="40" height="40" rx="9" fill="${f}"/></svg>`; };
const shape = (n, col) => `<svg class="kqsw" viewBox="-8 -8 16 16" aria-hidden="true">${put(n, 0, 0, 1, okCol(col, "#ffc531"))}</svg>`;
return {svg, swatch, shape, shade, tint, okCol, SHAPES, put, PATS: Object.keys(PATS), HAIR: Object.keys(HAIR), GIRL_HAIR, BOY_HAIR, HAIR_NAMES, CLIPS, OUTFITS, SWIM, READY, designOf, TOP_NAMES, SLEEVES, NECKS, BOTTOMS, TAIL_PATS, ITEMS, ITEM_ORDER, itemCols};
})();
