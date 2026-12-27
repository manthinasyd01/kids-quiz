/* Button Lane: every drawing and every list for the four little shops. No page code here, so any other place can import it.
   A thing from the lane: {id, k: "laptop" | "tablet" | "diary" | "kit", s: shape, c, c2: colours, p, pc: pattern and its colour, st, sc: sticker and its colour, n?: name, ...}
   pic(thing, {open, screen}) is its whole drawing. The gadgets are toys of our own invention: they look like no real brand's. */
const C = window.KQChars, {shade, tint, okCol, SHAPES} = C;
export const INK = "#1d2340";
const SH = "rgba(29,35,64,.14)", HI = "rgba(255,255,255,.42)", n1 = (x) => +x.toFixed(1), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const P = (d, f, more = "") => `<path d="${d}" fill="${f}" ${more}/>`, R = (x, y, w, h, f, r = 0, more = "") => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ""} fill="${f}" ${more}/>`;
const O = (x, y, r, f, more = "") => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${f}" ${more}/>`, E = (x, y, a, b, f, more = "") => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${a}" ry="${b}" fill="${f}" ${more}/>`;
const L = (d, c, w = 3, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`, G = (x, y, s, inner, r = 0) => `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${r})` : ""} scale(${s})">${inner}</g>`;
const many = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join(""), edge = (c, w = 2) => `stroke="${shade(c, .74)}" stroke-width="${w}" stroke-linejoin="round"`;
export const draw = {P, R, O, E, L, G, many};
export const svg = (inner, vb = "0 0 100 100", cls = "") => `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ""} aria-hidden="true">${inner}</svg>`;
export const inside = (s, x, y, w, h) => s.replace(/^<svg [^>]*>/, (t) => t.replace(/ (width|height|class)="[^"]*"/g, "").replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" `));
export const sticker = (id, c) => own(SHAPES, id) ? SHAPES[id](okCol(c, "#ffc531")) : "";
let uid = 0; const nid = () => "ln" + (uid = (uid + 1) % 1e6);
/* the child's pattern, borrowed from the clothes maker so it matches. Returns [defs, fill] */
export function fab(c, p, pc, big = 3) {
  if (!p || p === "plain") return ["", c]; const m = C.swatch(p, c, okCol(pc, "#ffffff")).match(/<pattern id="([^"]+)"([\s\S]*?)<\/pattern>/); if (!m) return ["", c];
  const id = nid(); return [`<pattern id="${id}" patternTransform="scale(${big})"${m[2]}</pattern>`, `url(#${id})`];
}

// ------------------------------------------------------------------ lists
export const COLS = ["#d63d6f", "#ff7ab8", "#e84a2f", "#ff8a1f", "#ffc531", "#8fd14f", "#1f9a5e", "#17b3a6", "#1f8fd6", "#8fd3ff", "#2b3a7a", "#7b5cff", "#b28dff", "#a8683a", "#5a6076", "#ffffff"];
export const COL_NAMES = {"#d63d6f": "Berry", "#ff7ab8": "Pink", "#e84a2f": "Red", "#ff8a1f": "Orange", "#ffc531": "Yellow", "#8fd14f": "Lime", "#1f9a5e": "Green", "#17b3a6": "Teal", "#1f8fd6": "Blue", "#8fd3ff": "Sky blue", "#2b3a7a": "Navy", "#7b5cff": "Purple", "#b28dff": "Lilac", "#a8683a": "Brown", "#5a6076": "Grey", "#ffffff": "White"};
export const PATS = [["plain", "Plain"], ["stripes", "Stripes"], ["spots", "Spots"], ["checks", "Checks"], ["hearts", "Hearts"], ["stars", "Stars"], ["flowers", "Flowers"], ["zigzag", "Zigzag"], ["waves", "Waves"], ["scales", "Scales"], ["leopard", "Leopard"], ["rainbow", "Rainbow"]];
export const STICKERS = [["none", "None"], ["star", "Star"], ["heart", "Heart"], ["flower", "Flower"], ["butterfly", "Butterfly"], ["rainbow", "Rainbow"], ["smile", "Smile"], ["moon", "Moon"], ["berry", "Berry"], ["gem", "Gem"], ["shell", "Shell"], ["bolt", "Bolt"], ["paw", "Paw"], ["leaf", "Leaf"], ["bug", "Ladybird"], ["music", "Music"], ["snow", "Snow"], ["bow", "Bow"]];
export const SHAPE = {
  laptop: [["handle", "Handle"], ["cat", "Cat"], ["cloud", "Cloud"], ["dino", "Dinosaur"], ["bug", "Ladybird"], ["robot", "Robot"], ["castle", "Castle"]],
  tablet: [["grip", "Two handles"], ["bunny", "Bunny"], ["frog", "Frog"], ["bear", "Bear"], ["cloud", "Cloud"], ["rocket", "Rocket"], ["turtle", "Turtle"]],
  diary: [["book", "Book"], ["arch", "Little door"], ["heart", "Heart"], ["cat", "Cat"], ["cloud", "Cloud"], ["castle", "Castle"]],
};
export const KEYS = [["rainbow", "Rainbow"], ["white", "White"], ["sweets", "Sweets"], ["night", "Night"], ["same", "Matching"]];
const KEYCOL = {rainbow: ["#ff6b7f", "#ffa24a", "#ffd84a", "#6fd08c", "#5cb8f0", "#a98bff"], white: ["#ffffff"], sweets: ["#ffc2d9", "#fff0b0", "#c6f0d8", "#cfe6ff", "#e2d4ff"], night: ["#3b4678"]};
export const VIEWS = [["hills", "Sunny hills"], ["sea", "The sea"], ["space", "Space"], ["bow", "Rainbow"], ["jungle", "Jungle"], ["snow", "Snow"], ["sweets", "Sweet land"]];
export const CLOSE = [["ribbon", "Ribbon"], ["button", "Button"], ["lock", "Heart lock"], ["band", "Stretchy band"], ["none", "Nothing"]];
export const PAPER = [["plain", "Plain"], ["lines", "Lines"], ["dots", "Dots"], ["squares", "Squares"]];
export const PAPER_COLS = [["#fffdf4", "Cream"], ["#ffffff", "White"], ["#ffeaf2", "Pink"], ["#e9f5ff", "Blue"], ["#eafaef", "Green"], ["#fff6d2", "Yellow"], ["#f0eaff", "Lilac"]];

// ------------------------------------------------------------------ the pictures on a screen, w by h
const VIEW = {
  hills: (w, h) => R(0, 0, w, h, "#aee3ff") + O(w * .8, h * .26, h * .15, "#ffd84a") + P(`M0 ${h * .7}Q${w * .25} ${h * .4} ${w * .52} ${h * .68}T${w} ${h * .56}V${h}H0Z`, "#7fcf78") + P(`M0 ${h * .84}Q${w * .4} ${h * .6} ${w} ${h * .84}V${h}H0Z`, "#4fae66") + G(w * .24, h * .26, h / 90, E(0, 0, 16, 7, "#fff") + O(-5, -5, 7, "#fff") + O(5, -4, 6, "#fff")) + many(4, (i) => G(w * (.14 + i * .22), h * (.88 + (i % 2) * .05), h / 70, SHAPES.flower(["#ff7ab8", "#ffffff", "#ffc531", "#ff7ab8"][i]))),
  sea: (w, h) => R(0, 0, w, h, "#c9efff") + O(w * .2, h * .26, h * .13, "#ffd84a") + R(0, h * .52, w, h * .48, "#2f9fd6") + P(`M0 ${h * .84}Q${w * .5} ${h * .7} ${w} ${h * .86}V${h}H0Z`, "#f6dda0") + G(w * .62, h * .54, h / 74, P("M-20 0H20L13 11H-13Z", "#e84a2f") + P("M0-2V-32L19-6Z", "#fff") + P("M-3-2V-25L-15-6Z", "#ffc531")) + L(`M${w * .1} ${h * .66}q5-4 10 0t10 0M${w * .74} ${h * .7}q5-4 10 0t10 0`, "#bfeaff", 2.2) + G(w * .24, h * .9, h / 76, SHAPES.shell("#ff9cc4")),
  space: (w, h) => R(0, 0, w, h, "#232a6b") + many(18, (i) => O((i * 47 + 9) % w, (i * 29 + 7) % h, i % 4 ? 1 : 1.900, "#fff")) + O(w * .7, h * .42, h * .19, "#ff9a4a") + E(w * .7, h * .42, h * .33, h * .07, "none", `stroke="#ffe08a" stroke-width="3" transform="rotate(-16 ${n1(w * .7)} ${n1(h * .42)})"`) + G(w * .28, h * .6, h / 88, P("M0-26Q13-14 11 10H-11Q-13-14 0-26Z", "#fff") + O(0, -6, 5, "#5cb8f0") + P("M-11 2L-19 14L-9 11ZM11 2L19 14L9 11Z", "#e84a2f") + P("M-6 11Q0 30 6 11Z", "#ffc531"), 18),
  bow: (w, h) => R(0, 0, w, h, "#dff4ff") + ["#ff6b7f", "#ffa24a", "#ffd84a", "#6fd08c", "#5cb8f0", "#a98bff"].map((c, i) => `<path d="M${n1(w * .5 - h * (.62 - i * .07))} ${h * .86}A${n1(h * (.62 - i * .07))} ${n1(h * (.62 - i * .07))} 0 0 1 ${n1(w * .5 + h * (.62 - i * .07))} ${h * .86}" fill="none" stroke="${c}" stroke-width="${n1(h * .075)}"/>`).join("") + [-1, 1].map((s) => G(w * .5 + s * h * .45, h * .86, h / 74, E(0, 4, 21, 9, "#fff") + O(-7, -3, 9, "#fff") + O(6, -2, 8, "#fff"))).join(""),
  jungle: (w, h) => R(0, 0, w, h, "#d3f3c4") + P(`M0 ${h}V${h * .5}Q${w * .16} ${h * .3} ${w * .3} ${h * .56}T${w * .66} ${h * .5}T${w} ${h * .46}V${h}Z`, "#79c56b") + [-1, 1].map((s) => many(4, (i) => P(`M${s < 0 ? 0 : w} ${h * (.02 + i * .2)}q${s * -h * .28} ${h * .02} ${s * -h * .36} ${h * .22}q${s * h * .24} ${h * .04} ${s * h * .36} ${-h * .1}Z`, i % 2 ? "#2f9a55" : "#1f7a45"))).join("") + G(w * .5, h * .72, h / 82, E(0, 10, 15, 13, "#ff9a3d") + O(0, -10, 14, "#ff9a3d") + O(-11, -21, 5, "#ff9a3d") + O(11, -21, 5, "#ff9a3d") + E(0, -5, 7, 5, "#fff3da") + O(-5, -12, 1.900, INK) + O(5, -12, 1.900, INK) + L("M-14-10h6M-14-6h6M14-10h-6M14-6h-6M0-24v5", "#b85a16", 2) + O(0, -7, 1.800, INK)),
  snow: (w, h) => R(0, 0, w, h, "#bcdcf7") + P(`M0 ${h * .72}Q${w * .3} ${h * .5} ${w * .6} ${h * .7}T${w} ${h * .64}V${h}H0Z`, "#fff") + [[.18, .72, 1], [.82, .7, .86]].map(([x, y, s]) => G(w * x, h * y, s * h / 84, P("M0-44L15-18H9L21 2H-21L-9-18H-15Z", "#2f8a6a") + R(-3, 2, 6, 8, "#8d5a33"))).join("") + G(w * .5, h * .8, h / 80, O(0, 0, 14, "#fff", 'stroke="#c9d9ec" stroke-width="1.500"') + O(0, -20, 10, "#fff", 'stroke="#c9d9ec" stroke-width="1.500"') + O(-3, -22, 1.300, INK) + O(3, -22, 1.300, INK) + P("M0-20L9-18L0-17Z", "#ff8a1f") + L("M-9-11Q0-6 9-11", "#e84a2f", 4)) + many(12, (i) => O((i * 41 + 12) % w, (i * 23 + 5) % (h * .6), 1.700, "#fff")),
  sweets: (w, h) => R(0, 0, w, h, "#ffe0ef") + P(`M0 ${h * .74}Q${w * .26} ${h * .56} ${w * .5} ${h * .74}T${w} ${h * .7}V${h}H0Z`, "#c6f0d8") + G(w * .26, h * .52, h / 78, L("M0 0V34", "#fff", 4) + O(0, -4, 15, "#ff7ab8") + L("M0-4a4 4 0 0 1 6 3a8 8 0 0 1-14 2a11 11 0 0 1 8-15", "#fff", 3)) + G(w * .6, h * .72, h / 70, P("M-14 0H14L10 18H-10Z", "#a98bff") + P("M-18 1Q-20-13-8-14Q0-27 9-14Q21-13 18 1Q0 7-18 1Z", "#fff") + O(0, -22, 4, "#e84a2f")) + G(w * .87, h * .56, h / 82, L("M0 38V0a9 9 0 0 1 18 0", "#fff", 7) + `<path d="M0 38V0a9 9 0 0 1 18 0" fill="none" stroke="#e84a2f" stroke-width="7" stroke-dasharray="6 6"/>`, -8),
};
/* a dot picture is 144 letters, one for each square of 12 by 12. "." is an empty one */
export const DOT = ".pynogtbuvkw", DOTC = {p: "#ff7ab8", y: "#ffd23f", n: "#a8683a", o: "#ff8a1f", g: "#1f9a5e", t: "#17b3a6", b: "#1f8fd6", u: "#7b5cff", v: "#e84a2f", k: "#1d2340", w: "#ffffff"};
export const okDots = (d) => typeof d === "string" && d.length === 144 && [...d].every((x) => DOT.includes(x));
export const dotsIn = (d, x, y, s, bg = "#fffdf4") => R(x, y, s, s, bg) + (okDots(d) ? [...d].map((k, i) => k === "." ? "" : R(x + (i % 12) * s / 12, y + Math.floor(i / 12) * s / 12, s / 12 + .2, s / 12 + .2, DOTC[k])).join("") : "");
/* a drawing is a list of lines, each "colour,width,x,y,x,y..." in a 120 by 90 space */
const okLine = (t) => typeof t === "string" && /^#[0-9a-f]{6}(,-?[\d.]+){3,}$/i.test(t);
export const inkIn = (ink) => (Array.isArray(ink) ? ink : []).filter(okLine).map((t) => { const [c, w, ...p] = t.split(","); return p.length < 4 ? O(+p[0], +p[1], +w / 2, c) : `<path d="M${p[0]} ${p[1]}${p.slice(2).map((v, i) => i % 2 ? " " + v : "L" + v).join("")}" fill="none" stroke="${c}" stroke-width="${+w}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("");
export function screenIn(it, w, h) {
  const d = it.d || {}; if (it.v === "dots" && okDots(d.dots)) return R(0, 0, w, h, "#ffffff") + dotsIn(d.dots, (w - h) / 2, 0, h, "#ffffff");
  if (it.v === "ink" && d.ink) return R(0, 0, w, h, okCol(d.paper, "#ffffff")) + `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice">${inkIn(d.ink)}</svg>`;
  return (VIEW[it.v] || VIEW.hills)(w, h);
}
const glass = (it, x, y, w, h, o) => { const id = nid(); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/></clipPath><g clip-path="url(#${id})">${o.off ? R(x, y, w, h, "#39427a") : `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${o.screen || screenIn(it, w, h)}</svg>`}${P(`M${x} ${y}H${x + w * .42}L${x + w * .2} ${y + h}H${x}Z`, "rgba(255,255,255,.1)")}</g>`; };

// ------------------------------------------------------------------ laptops: 200 by 170
const CLOUD = "M44 30Q48 12 68 16Q78 2 98 8Q116 0 128 14Q150 8 158 28Q178 32 176 54V94Q176 112 158 112H42Q24 112 24 94V54Q22 34 44 30Z", LID = "M42 14H158Q176 14 176 32V94Q176 112 158 112H42Q24 112 24 94V32Q24 14 42 14Z", TOWERS = "M24 8H44V18H62V8H82V18H118V8H138V18H156V8H176V94Q176 112 158 112H42Q24 112 24 94Z";
function lidBits(s, c, c2) {   // what sits behind the lid, its outline, and what sits on top
  const e = edge(c), e2 = edge(c2);
  return {
    handle: [L("M76 18V9Q76 3 84 3H116Q124 3 124 9V18", shade(c2, .74), 11) + L("M76 18V9Q76 3 84 3H116Q124 3 124 9V18", c2, 7), LID, ""],
    cat: [[[-1, 100], [1, 100]].map(([q]) => P(`M${100 + q * 70} 40L${100 + q * 66} 0Q${100 + q * 62} -4 ${100 + q * 57} 0L${100 + q * 26} 20Z`, c, e) + P(`M${100 + q * 62} 22L${100 + q * 60} 7L${100 + q * 42} 19Z`, "#ffb3cf")).join(""), LID, ""],
    cloud: ["", CLOUD, ""],
    dino: [many(6, (i) => P(`M${34 + i * 22} 22L${45 + i * 22} ${i === 2 || i === 3 ? -4 : 1}L${56 + i * 22} 22Z`, c2, e2)), LID, ""],
    bug: [L("M74 18Q70 4 58 2M126 18Q130 4 142 2", INK, 4) + O(56, 2, 5, INK) + O(144, 2, 5, INK), LID, [[36, 30], [164, 30], [34, 96], [166, 96], [100, 21]].map(([x, y]) => O(x, y, 5, INK)).join("")],
    robot: [R(10, 44, 20, 34, c2, 7, e2) + R(170, 44, 20, 34, c2, 7, e2) + L("M100 18V4", shade(c2, .7), 5) + O(100, 2, 7, c2, e2), LID, [[36, 26], [164, 26], [36, 100], [164, 100]].map(([x, y]) => O(x, y, 3.400, tint(c, .5)) + L(`M${x - 2} ${y}h4`, shade(c, .6), 1.400)).join("")],
    castle: [L("M100 20V-2", shade(c2, .6), 3) + P("M101-3L122 4L101 11Z", c2, e2), TOWERS, ""],
  }[s] || ["", LID, ""];
}
function laptop(it, o = {}) {
  const c = okCol(it.c, "#ff7ab8"), c2 = okCol(it.c2, "#ffc531"), [defs, f] = fab(c, it.p, it.pc, 3.400), [back, d, front] = lidBits(it.s, c, c2), e = edge(c), cols = it.ks === "same" ? [tint(c2, .25), c2] : KEYCOL[it.ks] || KEYCOL.rainbow;
  if (!o.open) return `<defs>${defs}</defs>${E(100, 150, 78, 7, SH)}<g transform="translate(0 34)">${back}${P(d, f, e)}${L("M40 24Q46 20 60 20", HI, 5)}${front}${G(100, 62, 5.400, sticker(it.st, it.sc))}${R(84, 104, 32, 12, c2, 5, edge(c2, 1.600))}${R(20, 108, 160, 9, shade(c, .8), 4)}</g>`;
  const rows = [0, 1, 2].map((r) => { const y = 119 + r * 8.600, w = 128 + r * 9, n = 11, k = w / n; return many(n, (i) => R(100 - w / 2 + i * k + 1, y, k - 2, 6.600, cols[(i + r * 2) % cols.length], 2) + R(100 - w / 2 + i * k + 1, y + 5, k - 2, 1.600, "rgba(29,35,64,.18)", 1)); }).join("");
  return `<defs>${defs}</defs>${E(100, 160, 94, 6, SH)}${back}${P(d, f, e)}${front}${R(34, 24, 132, 80, "#2b3566", 11)}${glass(it, 40, 30, 120, 68, o)}${R(30, 108, 140, 8, shade(c2, .86), 4)}${P("M31 113H169L189 149Q191 157 183 157H17Q9 157 11 149Z", tint(c, .16), e)}${P("M11 150Q10 157 17 157H183Q190 157 189 150Z", shade(c, .78))}${rows}${R(68, 145.500, 64, 6.400, cols[0] === "#3b4678" ? "#5866a6" : cols[cols.length > 2 ? 2 : 0], 3)}${O(160, 148.600, 4.600, c2, edge(c2, 1.200))}${O(158.800, 147.300, 1.300, "#fff")}${it.st && it.st !== "none" ? G(38, 148.500, .8, sticker(it.st, it.sc)) : ""}`;
}

// ------------------------------------------------------------------ tablets: 200 by 170
const BODY = "M50 24H150Q174 24 174 48V120Q174 144 150 144H50Q26 144 26 120V48Q26 24 50 24Z", PUFF = "M46 34Q54 14 76 22Q90 8 108 18Q128 8 142 24Q168 18 172 46Q188 62 176 84Q190 106 172 122Q166 148 140 142Q122 156 102 146Q80 156 64 143Q36 150 30 124Q12 110 24 86Q10 64 28 48Q28 36 46 34Z";
function caseBits(s, c, c2) {
  const e = edge(c), e2 = edge(c2), two = (fn) => fn(-1) + fn(1), X = (q, x) => 100 + q * x;
  return {
    grip: [two((q) => `<path d="M${X(q, 70)} 48H${X(q, 84)}Q${X(q, 97)} 48 ${X(q, 97)} 64V104Q${X(q, 97)} 120 ${X(q, 84)} 120H${X(q, 70)}" fill="none" stroke="${shade(c2, .74)}" stroke-width="15"/><path d="M${X(q, 70)} 48H${X(q, 84)}Q${X(q, 97)} 48 ${X(q, 97)} 64V104Q${X(q, 97)} 120 ${X(q, 84)} 120H${X(q, 70)}" fill="none" stroke="${c2}" stroke-width="11"/>`), BODY, ""],
    bunny: [two((q) => G(X(q, 26), 26, 1, E(0, -14, 12, 26, c, e) + E(0, -12, 5.500, 17, "#ffb3cf"), q * 10)) + two((q) => E(X(q, 34), 150, 20, 9, c, e)), BODY, two((q) => P(`M${X(q, 16)} 139q${q * 6} -4 ${q * 12} 0`, "none", `stroke="${shade(c, .7)}" stroke-width="2"`))],
    frog: [two((q) => O(X(q, 38), 22, 19, c, e)) + two((q) => P(`M${X(q, 50)} 146Q${X(q, 88)} 138 ${X(q, 90)} 158H${X(q, 40)}Z`, c, e)), BODY, two((q) => O(X(q, 38), 19, 11.500, "#fff") + O(X(q, 37), 20, 6, INK) + O(X(q, 37) - 2, 17.500, 2, "#fff"))],
    bear: [two((q) => O(X(q, 54), 26, 19, c, e) + O(X(q, 54), 26, 10, c2)), BODY, two((q) => E(X(q, 62), 138, 16, 11, tint(c, .2), e) + many(3, (i) => O(X(q, 54 + i * 8), 133, 2.300, shade(c, .66))))],
    cloud: ["", PUFF, ""],
    rocket: [P("M58 30Q72-8 100-10Q128-8 142 30Z", c2, e2) + O(100, 12, 8, "#d9f1ff", `stroke="#fff" stroke-width="3"`) + two((q) => P(`M${X(q, 70)} 84L${X(q, 96)} 122V150L${X(q, 64)} 138Z`, c2, e2)) + two((q) => P(`M${X(q, 42)} 140Q${X(q, 30)} 172 ${X(q, 18)} 140Z`, "#ff8a1f") + P(`M${X(q, 37)} 140Q${X(q, 30)} 158 ${X(q, 23)} 140Z`, "#ffd84a")), BODY, ""],
    turtle: [E(100, 14, 21, 17, c2, e2) + two((q) => O(X(q, 8), 10, 3, INK) + O(X(q, 8) - 1, 9, 1, "#fff")) + L("M94 18q6 5 12 0", INK, 2) + two((q) => E(X(q, 74), 36, 15, 11, c2, e2) + E(X(q, 74), 138, 15, 11, c2, e2)) + P("M92 142L100 160L108 142Z", c2, e2), BODY, ""],
  }[s] || ["", BODY, ""];
}
function tablet(it, o = {}) {
  const c = okCol(it.c, "#8fd14f"), c2 = okCol(it.c2, "#7b5cff"), [defs, f] = fab(c, it.p, it.pc, 3.400), [back, d, front] = caseBits(it.s, c, c2), e = edge(c);
  return `<defs>${defs}</defs>${E(100, 160, 74, 6, SH)}${back}${P(d, f, e)}${L("M42 38Q46 32 56 31", HI, 5)}${R(36, 34, 128, 100, tint(c, .55), 16)}${R(40, 38, 120, 92, "#2b3566", 12)}${glass(it, 45, 43, 110, 82, o)}${front}${it.st && it.st !== "none" ? G(100, 139, 1.250, sticker(it.st, it.sc)) : ""}${it.pen === 0 ? "" : `<g transform="translate(168 88)">${R(-4.500, -34, 9, 58, c2, 4, edge(c2, 1.400)) + P("M-4.500 23H4.500L0 35Z", "#ffe2b5") + O(0, 33, 1.600, INK) + R(-7, -8, 14, 8, shade(c, .8), 3)}</g>`}`;
}

// ------------------------------------------------------------------ diaries: 160 by 180
export const COVER = {
  book: "M34 16H122Q134 16 134 28V150Q134 162 122 162H34Q22 162 22 150V28Q22 16 34 16Z", arch: "M22 150V66Q22 14 78 14Q134 14 134 66V150Q134 162 122 162H34Q22 162 22 150Z",
  heart: "M78 162Q14 116 14 66Q14 22 48 22Q68 22 78 44Q88 22 108 22Q142 22 142 66Q142 116 78 162Z", cat: "M22 150V22Q22 10 31 17L52 32H104L125 17Q134 10 134 22V150Q134 162 122 162H34Q22 162 22 150Z",
  cloud: "M36 42Q40 18 62 24Q80 6 98 24Q124 18 124 44Q146 56 136 80Q148 104 132 118Q132 146 108 144Q94 166 76 150Q52 164 42 142Q16 140 24 116Q8 98 22 80Q12 54 36 42Z", castle: "M22 14H42V26H58V14H98V26H114V14H134V150Q134 162 122 162H34Q22 162 22 150Z",
};
const PLATE = {book: 50, arch: 52, heart: 50, cat: 48, cloud: 52, castle: 48};
function diary(it, o = {}) {
  const s = COVER[it.s] ? it.s : "book", d = COVER[s], c = okCol(it.c, "#7b5cff"), c2 = okCol(it.c2, "#ff7ab8"), [defs, f] = fab(c, it.p, it.pc, 3), id = nid(), y = PLATE[s], name = String(it.n || "").slice(0, 16), dark = shade(c, .72), e2 = edge(c2, 1.500);
  const full = !it.cl || it.cl === "none", px = full ? 78 : 71, pw = full ? 92 : 82, fs = Math.min(15, (full ? 134 : 120) / Math.max(6, name.length)), rib = okCol(it.c2, "#ff7ab8"), stk = (Array.isArray(it.stk) ? it.stk : []).slice(0, 14).map(([k, x, yy, z, kc]) => own(SHAPES, k) ? G(+x || 0, +yy || 0, Math.min(5, Math.max(1, +z || 2.400)), SHAPES[k](okCol(kc, "#ffc531"))) : "").join("");
  const lock = o.unlocked ? G(134, 96, 1, L("M-7-6V-15a7 7 0 0 1 14-2", "#8a90a8", 4)) : G(134, 96, 1, L("M-7-4V-13a7 7 0 0 1 14 0V-4", "#8a90a8", 4)), heartLock = lock + G(134, 101, 2.300, SHAPES.heart("#ffc531")) + O(134, 100, 2.600, INK) + P("M133 100h2l1.400 7h-4.800Z", INK);
  const shut = {ribbon: L("M121 15V163", shade(rib, .8), 11) + L("M121 15V163", rib, 8) + G(121, 96, 2.200, SHAPES.bow(rib)), button: P("M138 86H108Q99 86 99 97Q99 108 108 108H138Z", c2, e2) + O(112, 97, 6.500, tint(c2, .5), e2) + O(110.500, 95.500, 1, INK) + O(113.500, 95.500, 1, INK) + O(110.500, 98.500, 1, INK) + O(113.500, 98.500, 1, INK), lock: R(100, 92, 40, 16, c2, 4, e2) + heartLock, band: L("M117 22V154", shade(c2, .8), 8) + L("M117 22V154", c2, 5.500), none: ""}[it.cl] || "";
  return `<defs>${defs}<clipPath id="${id}"><path d="${d}"/></clipPath></defs>${E(84, 170, 60, 6, SH)}<g transform="translate(9 7)">${P(d, dark)}</g><g transform="translate(5 4)">${P(d, "#fffdf4", `stroke="#d9d2bd" stroke-width="1.500"`)}</g>${P(d, f, edge(c))}<g clip-path="url(#${id})">${R(0, 0, s === "heart" || s === "cloud" ? 28 : 34, 180, SH)}${stk}</g>${L(s === "heart" ? "M34 40Q42 30 52 32" : "M44 27H62", HI, 5)}${name ? R(px - pw / 2, y, pw, 27, "#fffdf4", 8, `stroke="${dark}" stroke-width="1.500"`) + `<text x="${px}" y="${n1(y + 13.500 + fs * .35)}" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="600" font-size="${n1(fs)}" fill="${INK}">${name.replace(/[&<>"]/g, (q) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[q])}</text>` : ""}${o.bare ? "" : shut}`;
}
export const paperIn = (kind, w, h, c) => R(0, 0, w, h, okCol(c, "#fffdf4")) + (kind === "lines" ? many(Math.floor((h - 20) / 24), (i) => L(`M12 ${32 + i * 24}H${w - 12}`, "rgba(31,111,176,.22)", 1.500)) : kind === "dots" ? many(Math.floor(h / 22), (i) => many(Math.floor(w / 22), (j) => O(11 + j * 22, 11 + i * 22, 1.500, "rgba(31,111,176,.28)"))) : kind === "squares" ? many(Math.floor(h / 22), (i) => L(`M0 ${22 + i * 22}H${w}`, "rgba(31,111,176,.16)", 1.200)) + many(Math.floor(w / 22), (i) => L(`M${22 + i * 22} 0V${h}`, "rgba(31,111,176,.16)", 1.200)) : "");

// ------------------------------------------------------------------ everything to play teacher. 100 by 100, standing at y 96
const wood = "#c98b52", woodD = "#8d5a33";
export const KIT = [
  ["board", "Little board", "#1f9a5e", "board", (c) => L("M26 72L14 96M74 72L86 96M50 70V94", woodD, 6) + R(8, 14, 84, 62, wood, 6, edge(wood)) + R(14, 20, 72, 50, shade(c, .62), 3) + L("M24 40Q30 28 36 40T48 40", "#fff", 3.500) + G(66, 38, 1.700, SHAPES.star("#ffe066")) + L("M24 56H58", "#ff9cc4", 3.500) + R(36, 72, 22, 5, "#fff", 2)],
  ["bell", "Hand bell", "#ffc531", "ring", (c) => R(44, 4, 12, 30, woodD, 6) + R(47, 7, 3, 20, "rgba(255,255,255,.35)", 1.500) + P("M50 30Q72 30 74 62Q76 76 88 82H12Q24 76 26 62Q28 30 50 30Z", c, edge(c)) + P("M36 42Q42 36 48 36Q38 46 37 66Q32 66 33 58Z", HI) + R(10, 80, 80, 8, shade(c, .84), 4) + O(50, 91, 6, shade(c, .7))],
  ["globe", "Globe", "#d63d6f", "spin", (c) => L("M76 18A38 38 0 0 1 58 84", c, 6) + O(47, 46, 32, "#6fc3f5", `stroke="#3b8fc4" stroke-width="2"`) + P("M27 32Q40 16 52 24Q52 36 42 40Q30 46 27 32ZM50 48Q66 42 72 54Q66 72 54 70Q44 60 50 48ZM24 56Q32 52 36 62Q34 70 28 66Z", "#6fbf63") + P("M28 26Q36 17 46 17", "none", `stroke="${HI}" stroke-width="5" stroke-linecap="round"`) + R(45, 80, 10, 10, shade(c, .8)) + R(26, 88, 48, 8, c, 4)],
  ["wand", "Star pointer", "#7b5cff", "shine", (c) => L("M22 94L62 36", shade(c, .7), 9) + L("M22 94L62 36", c, 6) + G(66, 30, 4.200, SHAPES.star("#ffc531")) + L("M88 10l5-5M92 26h7M70 4V-2", "#ffc531", 3)],
  ["names", "Names list", "#1f8fd6", "names", (c) => R(18, 10, 64, 86, c, 7, edge(c)) + R(25, 20, 50, 70, "#fffdf4", 3) + R(36, 4, 28, 13, "#8a90a8", 5) + O(50, 9, 3, "#fff") + many(4, (i) => O(34, 34 + i * 14, 4, ["#ff7ab8", "#ffc531", "#17b3a6", "#7b5cff"][i]) + L(`M44 ${34 + i * 14}H${66 - (i % 2) * 6}`, "#b3bad0", 3.500))],
  ["stickers", "Sticker sheet", "#ff7ab8", "stick", (c) => G(50, 52, 1, R(-36, -42, 72, 84, "#fff", 7, `stroke="${shade(c, .8)}" stroke-width="2.500"`) + R(-36, -42, 72, 14, c, 7) + [["star", "#ffc531"], ["heart", "#e84a2f"], ["smile", "#ffd84a"], ["rainbow", ""], ["flower", "#ff7ab8"], ["butterfly", "#7b5cff"]].map(([k, q], i) => G(-19 + (i % 3) * 19, -10 + Math.floor(i / 3) * 28, 1.450, SHAPES[k](q || "#ffc531"))).join(""), -4)],
  ["clock", "Play clock", "#ff8a1f", "clock", (c) => O(50, 48, 42, c, edge(c)) + O(50, 48, 34, "#fff") + many(12, (i) => { const a = i * Math.PI / 6; return O(50 + Math.sin(a) * 28, 48 - Math.cos(a) * 28, i % 3 ? 1.900 : 3.200, i % 3 ? "#8a90a8" : INK); }) + L("M50 48V26", INK, 5) + L("M50 48L66 56", "#e84a2f", 4) + O(50, 48, 4, INK) + R(24, 88, 14, 8, shade(c, .74), 3) + R(62, 88, 14, 8, shade(c, .74), 3)],
  ["abacus", "Counting beads", "#17b3a6", "count", (c) => R(10, 12, 80, 76, "none", 6, `stroke="${wood}" stroke-width="7"`) + many(4, (i) => L(`M14 ${26 + i * 16}H86`, "#8a90a8", 2.500) + many(5, (j) => E(22 + j * 10 + (j > 4 - i ? 14 : 0), 26 + i * 16, 5, 7, [c, "#ff7ab8", "#ffc531", "#7b5cff"][i], edge([c, "#ff7ab8", "#ffc531", "#7b5cff"][i], 1)))) + R(6, 86, 88, 9, woodD, 4)],
  ["puppet", "Sock puppet", "#8fd14f", "talk", (c) => P("M30 96V56Q22 22 50 18Q84 14 88 38Q88 50 70 52L62 56V96Z", c, edge(c)) + P("M88 38Q88 50 70 52Q58 54 54 46Q72 46 88 38Z", "#d63d6f") + O(48, 28, 9, "#fff") + O(66, 26, 9, "#fff") + O(50, 29, 4, INK) + O(68, 27, 4, INK) + many(3, (i) => L(`M31 ${66 + i * 10}H61`, i % 2 ? "#fff" : "#ffc531", 4)) + L("M40 14L36 4M50 12V2M60 12L64 3", "#ff8a1f", 4)],
  ["chalk", "Chalks", "#5a6076", "draw", (c) => ["#ffffff", "#ff9cc4", "#ffe066", "#8fd3ff", "#a6e6b0"].map((q, i) => R(15 + i * 14.500, 24 + (i % 2) * 7, 11, 46, q, 4, `stroke="${shade(q, .8)}" stroke-width="1.500"`)).join("") + P("M10 54H90L84 92H16Z", c, edge(c)) + G(50, 74, 2, SHAPES.rainbow())],
  ["story", "Story book", "#d63d6f", "read", (c) => P("M50 32Q30 18 6 26V86Q30 78 50 92Q70 78 94 86V26Q70 18 50 32Z", c, edge(c)) + P("M50 34Q32 22 12 28V78Q32 72 50 84Z", "#fffdf4") + P("M50 34Q68 22 88 28V78Q68 72 50 84Z", "#fff6dc") + P("M20 62L30 42L40 62Z", "#7b5cff") + R(24, 60, 12, 8, "#b28dff") + G(66, 46, 2, SHAPES.star("#ffc531")) + L("M58 62Q68 58 80 62M58 69Q66 66 76 68", "#b3bad0", 2.500) + L("M50 34V86", shade(c, .7), 2)],
  ["map", "Treasure map", "#a8683a", "map", (c) => P("M8 22Q30 12 50 20T92 18V80Q70 90 50 80T8 84Z", "#f6dda0", edge("#d9b56a")) + L("M20 70Q24 46 40 52T60 40T78 30", "#c0673a", 3, 'stroke-dasharray="5 6"') + L("M73 25l11 11M84 25L73 36", "#e84a2f", 4.500) + G(24, 34, .8, P("M0-14L12 8H-12Z", "#1f9a5e") + R(-2, 8, 4, 6, woodD)) + O(6, 52, 6, c) + O(94, 50, 6, c) + R(3, 18, 7, 68, c, 3) + R(90, 14, 7, 68, c, 3)],
  ["scope", "Tiny-things looker", "#2b3a7a", "peer", (c) => P("M22 88H80Q86 88 86 96H16Q16 88 22 88Z", c) + L("M62 86Q86 70 72 42", shade(c, .8), 9) + R(26, 66, 40, 7, "#8a90a8", 3) + G(46, 42, 1, R(-9, -36, 18, 46, tint(c, .3), 5, edge(c)) + R(-12, -42, 24, 11, c, 4) + R(-6, 8, 12, 14, "#ffc531", 3), 24) + G(46, 65, 1.200, SHAPES.leaf("#8fd14f"))],
  ["lunch", "Shiny apple", "#e84a2f", "munch", (c) => L("M50 30Q48 16 56 8", woodD, 5) + P("M58 20Q74 4 88 16Q76 30 58 20Z", "#5cb85b") + P("M50 32Q28 16 16 36Q6 58 24 82Q36 98 50 90Q64 98 76 82Q94 58 84 36Q72 16 50 32Z", c, edge(c)) + P("M26 42Q32 34 40 36Q28 46 28 62Q22 54 26 42Z", HI)],
].map(([id, n, c, act, d]) => ({id, n, c, act, d}));
export const kitOf = (id) => KIT.find((x) => x.id === id) || KIT[0];
export const kitSvg = (id, c) => { const t = kitOf(id); return svg(t.d(okCol(c, t.c)), "0 -4 100 104"); };

// ------------------------------------------------------------------ one way to draw them all
export const KINDS = {laptop: "Laptop", tablet: "Tablet", diary: "Diary", kit: "Teacher thing"};
export const known = (it) => !!it && typeof it === "object" && own(KINDS, it.k) && (it.k !== "kit" || KIT.some((x) => x.id === it.s));
export const VB = {laptop: "0 -10 200 178", tablet: "-4 -14 208 182", diary: "-2 2 164 176", kit: "0 -4 100 104"};
export function pic(it, o = {}) {
  if (!known(it)) return ""; const inner = it.k === "laptop" ? laptop(it, {open: 1, ...o}) : it.k === "tablet" ? tablet(it, o) : it.k === "diary" ? diary(it, o) : kitOf(it.s).d(okCol(it.c, kitOf(it.s).c));
  return svg(inner, VB[it.k], o.cls);
}
/* where the screen is inside the drawing, for anyone who wants to put something live on it: [x, y, wide, high] in the drawing's own units */
export const SCREEN = {laptop: [40, 30, 120, 68], tablet: [45, 43, 110, 82]};
const shapeName = (it) => ((SHAPE[it.k] || []).find((x) => x[0] === it.s) || ["", ""])[1].toLowerCase();
export const nameOf = (it) => !known(it) ? "" : it.k === "kit" ? kitOf(it.s).n : it.n ? it.n : (shapeName(it).replace(/^./, (x) => x.toUpperCase()) + " " + it.k);

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const COMBOS = [["#ff7ab8", "#ffc531"], ["#7b5cff", "#ff7ab8"], ["#17b3a6", "#ffc531"], ["#1f8fd6", "#ff8a1f"], ["#8fd14f", "#7b5cff"], ["#e84a2f", "#8fd3ff"], ["#ffc531", "#d63d6f"], ["#2b3a7a", "#ffc531"], ["#b28dff", "#17b3a6"], ["#8fd3ff", "#d63d6f"], ["#ff8a1f", "#2b3a7a"], ["#1f9a5e", "#ff7ab8"]];
const NOTE = (c) => ["#ffffff", "#8fd3ff", "#ffc531"].includes(c) ? "#d63d6f" : "#ffffff";
/* a new one, chosen by surprise. Used for "Surprise me" and by everyone who chooses their own */
export function lucky(k, more = {}) {
  const [c, c2] = pick(COMBOS), p = Math.random() < .55 ? pick(PATS.slice(1))[0] : "plain", base = {k, s: k === "kit" ? pick(KIT).id : pick(SHAPE[k])[0], c, c2, p, pc: NOTE(c), st: pick(STICKERS.slice(1))[0], sc: c2};
  if (k === "laptop") { base.ks = pick(KEYS)[0]; base.v = pick(VIEWS)[0]; } if (k === "tablet") { base.v = pick(VIEWS)[0]; if (Math.random() < .3) base.pen = 0; }
  if (k === "diary") { base.cl = pick(CLOSE.slice(0, 4))[0]; base.pap = pick(PAPER)[0]; base.papc = pick(PAPER_COLS)[0]; base.stk = [[base.st, 78, 116, 4, c2]]; delete base.st; delete base.sc; }
  if (k === "kit") return {k, s: base.s, c: kitOf(base.s).c, ...more}; return {...base, ...more};
}
/* the ones standing on the shelves */
export const READY = {
  laptop: [{s: "cat", c: "#ff7ab8", c2: "#ffc531", p: "plain", st: "heart", sc: "#d63d6f", ks: "rainbow", v: "sweets"}, {s: "dino", c: "#8fd14f", c2: "#1f9a5e", p: "scales", pc: "#d9f5b8", st: "leaf", sc: "#1f9a5e", ks: "white", v: "jungle"}, {s: "cloud", c: "#8fd3ff", c2: "#7b5cff", p: "plain", st: "rainbow", sc: "", ks: "sweets", v: "bow"}, {s: "bug", c: "#e84a2f", c2: "#ffc531", p: "plain", st: "bug", sc: "", ks: "night", v: "hills"}, {s: "robot", c: "#5a6076", c2: "#ff8a1f", p: "plain", st: "bolt", sc: "#ffc531", ks: "rainbow", v: "space"}, {s: "castle", c: "#b28dff", c2: "#ff7ab8", p: "stars", pc: "#ffffff", st: "gem", sc: "#8fd3ff", ks: "same", v: "snow"}, {s: "handle", c: "#17b3a6", c2: "#ffc531", p: "stripes", pc: "#8ce5dc", st: "smile", sc: "#ffc531", ks: "white", v: "sea"}],
  tablet: [{s: "frog", c: "#8fd14f", c2: "#ffc531", p: "plain", st: "none", v: "jungle"}, {s: "bunny", c: "#ffffff", c2: "#ff7ab8", p: "plain", st: "heart", sc: "#ff7ab8", v: "sweets"}, {s: "rocket", c: "#1f8fd6", c2: "#e84a2f", p: "plain", st: "star", sc: "#ffc531", v: "space"}, {s: "bear", c: "#a8683a", c2: "#ffd9b0", p: "plain", st: "paw", sc: "#ffd9b0", v: "hills"}, {s: "turtle", c: "#17b3a6", c2: "#8fd14f", p: "scales", pc: "#0f7f76", st: "shell", sc: "#ffc531", v: "sea"}, {s: "cloud", c: "#b28dff", c2: "#ffc531", p: "spots", pc: "#d8c8ff", st: "none", v: "bow"}, {s: "grip", c: "#ff8a1f", c2: "#2b3a7a", p: "plain", st: "smile", sc: "#ffc531", v: "snow"}],
  diary: [{s: "book", c: "#7b5cff", c2: "#ff7ab8", p: "stars", pc: "#ffe066", cl: "ribbon", stk: [["moon", 78, 122, 4.600, "#ffe066"]], pap: "lines", papc: "#fffdf4"}, {s: "heart", c: "#d63d6f", c2: "#ffc531", p: "plain", cl: "lock", stk: [["heart", 78, 118, 3.600, "#ffb3cf"]], pap: "plain", papc: "#ffeaf2"}, {s: "arch", c: "#1f9a5e", c2: "#a8683a", p: "plain", cl: "none", stk: [["leaf", 60, 110, 3.600, "#8fd14f"], ["bug", 96, 128, 2.800, ""], ["flower", 78, 44, 3.200, "#ff7ab8"]], pap: "dots", papc: "#eafaef"}, {s: "cat", c: "#ff8a1f", c2: "#2b3a7a", p: "stripes", pc: "#ffb46a", cl: "button", stk: [["paw", 70, 124, 4, "#ffffff"]], pap: "plain", papc: "#fff6d2"}, {s: "castle", c: "#8fd3ff", c2: "#d63d6f", p: "plain", cl: "lock", stk: [["gem", 60, 118, 3.600, "#7b5cff"], ["rainbow", 78, 44, 3, ""]], pap: "squares", papc: "#e9f5ff"}, {s: "cloud", c: "#ffffff", c2: "#8fd3ff", p: "hearts", pc: "#ffc2d9", cl: "band", stk: [["rainbow", 74, 118, 4.400, ""]], pap: "plain", papc: "#f0eaff"}],
  kit: KIT.map((x) => ({s: x.id, c: x.c})),
};
