/* Grown-ups for the apartments and the office (window.KQGrown). A plain script, so My house can use it too.
   A grown-up is one of the game's characters (KQChars) on a taller body, so any child's character can be a parent: a person, a fox or a robot.
   look: {id, b body 0 to 3, w clothes, c1, c2 colours, pat, pc pattern, cov "none|scarf|turban", cc its colour, beard "none|short|long|tash", wheels 1, set {c, h, hc, a}: changes to the character's own look} */
window.KQGrown = window.KQGrown || (() => {
const C = window.KQChars, {shade, tint, okCol} = C, n1 = (x) => +x.toFixed(1); let uid = 0;
const SIZES = [[14.5, 11.5, 13, 7.4, 9.4], [17, 14, 16, 8.4, 10.8], [20.5, 19.5, 21.5, 10.4, 13.4], [23.5, 26, 27.5, 12.4, 16.4]];   // half shoulders, waist, hips, then arm and leg width
const WEAR = [["shirt", "Shirt"], ["blazer", "Jacket"], ["jumper", "Jumper"], ["dress", "Dress"], ["skirt", "Skirt"], ["kurta", "Kurta"], ["sari", "Sari"], ["hoodie", "Hoodie"], ["dungs", "Dungarees"], ["coat", "Lab coat"]];
const BUILDS = [[0, "Thin"], [1, "Medium"], [2, "Big"], [3, "Bigger"]];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* the back of these styles hangs behind the shoulders */
const HANGS = new Set(["long", "curtains", "fringe", "wavy", "longcurly", "bob", "ponytail", "bunches", "sidebraid", "crownbraid", "beads", "halfup", "bowl", "locs", "shaggy"]);
const inner = (svg, x, y, w, h, more = "") => svg.replace(/^<svg [^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="8 -6 84 84" overflow="visible" ${more}>`);

function draw(ch, look = {}, o = {}) {
  const g = look, ch1 = {...ch, ...(g.set || {})}, sk = okCol(ch1.c, "#c68642"), line = shade(sk, .74), [S, W, H, aw, lw] = SIZES[g.b] || SIZES[1], w = WEAR.some((x) => x[0] === g.w) ? g.w : "shirt";
  const c1 = okCol(g.c1, "#1f8fd6"), c2 = okCol(g.c2, "#2b3a7a"), d1 = shade(c1, .74), d2 = shade(c2, .74), id = "gr" + (++uid), sit = !!g.wheels, dy = sit ? 34 : 0; let defs = "";
  const fab = (col) => { if (!g.pat || g.pat === "plain") return col; const m = C.swatch(g.pat, col, okCol(g.pc, "#ffffff")).match(/<pattern id="[^"]+"([\s\S]*?)<\/pattern>/); if (!m) return col; defs += `<pattern id="${id}p" patternTransform="scale(1.35)"${m[1]}</pattern>`; return `url(#${id}p)`; };
  const P = (d, f, s, sw = 1) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"` : ""}/>`, ln = (d, c, sw, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(sw)}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const X = (s, x) => n1(50 + s * x), f1 = fab(c1);
  // ---- body shapes: shoulders at y 2, waist 32, hips 54, feet 118
  const trunk = (to = 56, wide = H, top = S) => `M${X(-1, 6.5)} -5Q${X(-1, 8)} -1 ${X(-1, top - 3)} .5Q${X(-1, top + 1)} 2 ${X(-1, top)} 10Q${X(-1, W + .5)} 20 ${X(-1, W)} 32Q${X(-1, wide + (g.b > 1 ? 2 : 0))} 44 ${X(-1, wide)} ${to}Q50 ${to + 4} ${X(1, wide)} ${to}Q${X(1, wide + (g.b > 1 ? 2 : 0))} 44 ${X(1, W)} 32Q${X(1, W + .5)} 20 ${X(1, top)} 10Q${X(1, top + 1)} 2 ${X(1, top - 3)} .5Q${X(1, 8)} -1 ${X(1, 6.5)} -5Q50 1 ${X(-1, 6.5)} -5Z`;
  const flare = (to, k = 1.5, from = 32) => `M${X(-1, W + .4)} ${from}Q${X(-1, H + 2)} 46 ${X(-1, H * k)} ${to}Q50 ${to + 5} ${X(1, H * k)} ${to}Q${X(1, H + 2)} 46 ${X(1, W + .4)} ${from}Q50 ${from + 3} ${X(-1, W + .4)} ${from}Z`;
  const up = o.arms === "up", hold = o.arms === "hold", armD = (s) => { const a = `M${X(s, S - aw * .42)} 7`; return up && (s > 0 || o.both) ? `${a}Q${X(s, S + 11)} 8 ${X(s, S + 12)} -20` : hold ? `${a}Q${X(s, S + 8)} 24 ${X(s, S - 2)} 33L${X(s, 9)} 31` : `${a}Q${X(s, Math.max(S, W) + 5.5)} 22 ${X(s, Math.max(S + 4, H + 5))} 45`; };
  const hand = (s) => up && (s > 0 || o.both) ? [X(s, S + 12), -23] : hold ? [X(s, 8), 31] : [X(s, Math.max(S + 4.300, H + 5.300)), 49];
  const long = !["dungs", "dress", "sari"].includes(w), sleeve = w === "coat" ? "#ffffff" : w === "dungs" ? c2 : w === "sari" || w === "skirt" ? (w === "sari" ? c2 : f1) : f1, sd = w === "coat" ? "#c3cbdd" : w === "dungs" || w === "sari" ? d2 : d1;
  const arm = (s) => { const d = armD(s), [hx, hy] = hand(s); let q = ln(d, line, aw + 1.8) + ln(d, sk, aw) + `<circle cx="${hx}" cy="${hy}" r="${n1(aw * .62)}" fill="${sk}" stroke="${line}" stroke-width=".9"/>`;
    if (long) q += ln(d, sd, aw + 3.6, `stroke-dasharray="${up ? 41 : hold ? 40 : 40} 99"`).replace(/stroke-linecap="round"/, `stroke-linecap="butt"`) + ln(d, sleeve, aw + 1.8, `stroke-dasharray="${up ? 40 : 39} 99"`).replace(/stroke-linecap="round"/, `stroke-linecap="butt"`) + `<circle cx="${X(s, S - aw * .42)}" cy="7" r="${n1(aw / 2 + 1.3)}" fill="${sleeve}"/>`;
    else q += ln(d, sd, aw + 4, `stroke-dasharray="15 99"`).replace(/stroke-linecap="round"/, `stroke-linecap="butt"`) + ln(d, sleeve, aw + 2.2, `stroke-dasharray="14 99"`).replace(/stroke-linecap="round"/, `stroke-linecap="butt"`) + `<circle cx="${X(s, S - aw * .42)}" cy="7" r="${n1(aw / 2 + 1.5)}" fill="${sleeve}"/>`; return q; };
  // ---- legs, or sitting in a wheelchair
  const bare = w === "dress" || w === "skirt", legCol = w === "kurta" ? c2 : w === "dungs" ? c1 : w === "sari" ? c1 : c2, shoe = shade(w === "shirt" || w === "blazer" ? "#5a3a26" : c2, .66), lx = H * .5;
  const legs = sit ? [-1, 1].map((s) => { const x = X(s, lx + 1), skirted = bare || w === "sari"; return ln(`M${x} 62L${x} 70L${X(s, lx)} ${dy ? 78 : 100}`, bare ? line : shade(legCol, .74), lw + 1.6) + ln(`M${x} 62L${x} 70L${X(s, lx)} 78`, bare ? sk : legCol, lw) + `<ellipse cx="${X(s, lx)}" cy="82" rx="${n1(lw * .66)}" ry="4" fill="${shoe}"/>`; }).join("")
    : [-1, 1].map((s) => { const d = `M${X(s, lx)} 54L${X(s, lx + .6)} 108`; return ln(d, bare ? line : shade(legCol, .74), lw + 1.6) + ln(d, bare ? sk : legCol, lw) + `<path d="M${n1(50 + s * (lx + 1) - lw * .72)} 118Q${n1(50 + s * (lx + 1) - lw * .8)} 109 ${n1(50 + s * (lx + 1))} 109Q${n1(50 + s * (lx + 1) + lw * .8)} 109 ${n1(50 + s * (lx + 1) + lw * .72)} 118Z" fill="${shoe}"/>`; }).join("");
  const skTo = sit ? 70 : 86, skK = sit ? 1.18 : 1.42;
  const collar = (c = "#ffffff", e = "#cfd5e6") => P("M43.5 -5L50 2.500L44.500 8L40.500 -1.500ZM56.5 -5L50 2.500L55.500 8L59.500 -1.500Z", c, e, .8), buttons = (c, y0 = 10, k = 4) => Array.from({length: k}, (_, i) => `<circle cx="50" cy="${y0 + i * 10}" r="1.300" fill="${c}"/>`).join(""), belt = (c, y = 52) => `<path d="M${X(-1, H + .3)} ${y}Q50 ${y + 4} ${X(1, H + .3)} ${y}V${y + 4}Q50 ${y + 8} ${X(-1, H + .3)} ${y + 4}Z" fill="${c}"/>`;
  const B = {
    shirt: () => P(trunk(), f1, d1) + ln("M50 3V54", d1, 1) + buttons(shade(c1, .6)) + collar(tint(c1, .55), d1) + belt(shade(c2, .6)),
    blazer: () => P(trunk(), "#ffffff", "#cfd5e6") + P("M48.200 4H51.800L53.500 30L50 35L46.500 30Z", c2) + P(`M43 -5L${X(-1, S - 3)} .5Q${X(-1, S + 1)} 2 ${X(-1, S)} 10Q${X(-1, W + .5)} 20 ${X(-1, W)} 32Q${X(-1, H + 1)} 46 ${X(-1, H + 1)} 60L46 61L49.500 33ZM57 -5L${X(1, S - 3)} .5Q${X(1, S + 1)} 2 ${X(1, S)} 10Q${X(1, W + .5)} 20 ${X(1, W)} 32Q${X(1, H + 1)} 46 ${X(1, H + 1)} 60L54 61L50.500 33Z`, f1, d1) + P("M43 -5L38.500 5L43 9L40.500 13L49.500 33L45 4ZM57 -5L61.500 5L57 9L59.500 13L50.500 33L55 4Z", tint(c1, .14), d1, .8) + `<circle cx="47.500" cy="42" r="1.500" fill="#ffc531"/>`,
    jumper: () => P(trunk(58), f1, d1) + P("M42.5 -6Q50 2 57.5 -6L58.500 -1Q50 7 41.500 -1Z", tint(c1, .3), d1, .8) + ln(`M${X(-1, H - 1)} 55Q50 59 ${X(1, H - 1)} 55`, d1, 1.4),
    dress: () => P(flare(skTo, skK), f1, d1) + P(trunk(33, W), f1, d1) + P("M43 -5Q50 9 57 -5L58.500 -2.500Q50 14 41.500 -2.500Z", tint(c1, .5)) + `<path d="M${X(-1, W + .6)} 30Q50 34 ${X(1, W + .6)} 30V35Q50 39 ${X(-1, W + .6)} 35Z" fill="${c2}"/>`,
    skirt: () => P(trunk(40, W + .5), f1, d1) + P(flare(skTo, skK * .94), c2, d2) + collar(tint(c1, .55), d1) + buttons(shade(c1, .6), 10, 2) + `<path d="M${X(-1, W + .8)} 31Q50 35 ${X(1, W + .8)} 31V35.500Q50 39.500 ${X(-1, W + .8)} 35.500Z" fill="${d2}"/>`,
    kurta: () => P(flare(sit ? 68 : 82, 1.16, 30), f1, d1) + P(trunk(33, W), f1, d1) + ln(`M${X(-1, H * 1.16 - 2)} ${sit ? 65 : 79}Q50 ${sit ? 70 : 84} ${X(1, H * 1.16 - 2)} ${sit ? 65 : 79}`, "#ffc531", 2) + P("M46.500 -3H53.500V22Q50 25 46.500 22Z", tint(c1, .3), "#ffc531", 1.2) + buttons("#ffc531", 5, 2),
    sari: () => P(trunk(30, W), c2, d2) + P(sit ? flare(72, 1.15, 28) : `M${X(-1, W + .4)} 28Q${X(-1, H + 3)} 46 ${X(-1, H * 1.16)} 112Q50 117 ${X(1, H * 1.16)} 112Q${X(1, H + 3)} 46 ${X(1, W + .4)} 28Z`, f1, d1) + (sit ? "" : ln("M50 40L46 111M55 40L54 112M45 42L38 110", d1, 1) + ln(`M${X(-1, H * 1.16 - 1)} 108Q50 113 ${X(1, H * 1.16 - 1)} 108`, "#ffc531", 3)) + P(`M${X(-1, W + 1)} 36Q46 20 ${X(1, S - 9)} -2L${X(1, S - 1)} 3Q56 28 ${X(-1, W - 6)} 44Z`, f1, d1) + ln(`M${X(-1, W - 6)} 44Q56 28 ${X(1, S - 1.500)} 3`, "#ffc531", 2.2),
    hoodie: () => P("M38 1Q34 -12 50 -11Q66 -12 62 1Q50 12 38 1Z", d1) + P(trunk(58), f1, d1) + P("M42 -4Q50 9 58 -4L60 0Q50 15 40 0Z", tint(c1, .22), d1, .8) + P(`M${X(-1, W * .62)} 40H${X(1, W * .62)}L${X(1, W * .78)} 53H${X(-1, W * .78)}Z`, d1, "", 0) + ln("M46 7V20M54 7V19", "#ffffff", 1.5),
    dungs: () => P(trunk(), c2, d2) + P(`M${X(-1, W * .72)} 12H${X(1, W * .72)}L${X(1, W + .5)} 32Q${X(1, H + 1)} 44 ${X(1, H + .4)} 58H${X(-1, H + .4)}Q${X(-1, H + 1)} 44 ${X(-1, W + .5)} 32Z`, f1, d1) + ln(`M${X(-1, W * .62)} 14L${X(-1, S * .56)} 0M${X(1, W * .62)} 14L${X(1, S * .56)} 0`, c1, 4) + `<circle cx="${X(-1, W * .62)}" cy="16" r="2" fill="#ffc531"/><circle cx="${X(1, W * .62)}" cy="16" r="2" fill="#ffc531"/>` + P("M43 26H57V35Q50 40 43 35Z", tint(c1, .18), d1, .8),
    coat: () => P(trunk(), f1, d1) + P("M44 -5Q50 4 56 -5", "none", d1) + P(`M42.500 -5L${X(-1, S - 3)} .5Q${X(-1, S + 1.500)} 2 ${X(-1, S + .6)} 10Q${X(-1, W + 1.500)} 20 ${X(-1, W + 1)} 32L${X(-1, H * 1.18)} ${sit ? 66 : 80}H45L46 30ZM57.500 -5L${X(1, S - 3)} .5Q${X(1, S + 1.500)} 2 ${X(1, S + .6)} 10Q${X(1, W + 1.500)} 20 ${X(1, W + 1)} 32L${X(1, H * 1.18)} ${sit ? 66 : 80}H55L54 30Z`, "#ffffff", "#b9c2d8") + `<rect x="${X(1, 6)}" y="40" width="${n1(W * .5)}" height="10" rx="1.500" fill="#eef2fb" stroke="#b9c2d8" stroke-width=".8"/>`,
  }[w]();
  const neck = P("M44.500 -14V-3Q50 4 55.500 -3V-14Z", sk) + P("M44.500 -9Q50 -2 55.500 -9V-6Q50 1.500 44.500 -6Z", line).replace("/>", ` opacity=".5"/>`);
  // ---- the head, with a beard, headscarf or turban put in under the eyes
  const cov = g.cov === "scarf" || g.cov === "turban" ? g.cov : "", cc = okCol(g.cc, "#17b3a6"), cd = shade(cc, .76), head = {...ch1, e: o.e || ch1.e, m: o.m || ch1.m}; if (cov) { head.h = "none"; head.k = "none"; const I = own(C.ITEMS, head.a) ? C.ITEMS[head.a] : null; if (I && I.on === "head" && !["glasses", "hearts"].includes(head.a)) head.a = "none"; } const It = own(C.ITEMS, head.a) ? C.ITEMS[head.a] : null; if (It && It.on !== "head") head.a = "none";
  let face = C.svg(head, "face"), extra = ""; const hc = head.hc === "rainbow" ? "#b28dff" : okCol(head.hc, "#2b1d14"), hd = shade(hc, .74), people = !head.t || head.t === "kid";
  if (people && g.beard === "short") extra += P("M25.500 48Q27 74 50 75Q73 74 74.500 48Q72 55 66 56.500Q58 53 50 55.500Q42 53 34 56.500Q28 55 25.500 48Z", hc, hd, .8) + P("M43 60Q50 57.500 57 60Q56.500 68 50 68Q43.500 68 43 60Z", sk);
  if (people && g.beard === "long") extra += P("M25.500 48Q24 76 40 86Q50 92 60 86Q76 76 74.500 48Q72 55 66 56.500Q58 53 50 55.500Q42 53 34 56.500Q28 55 25.500 48Z", hc, hd, .8) + P("M43 60Q50 57.500 57 60Q56.500 68 50 68Q43.500 68 43 60Z", sk) + ln("M42 74L44 82M50 73V85M58 74L56 82", hd, 1);
  if (people && g.beard === "tash") extra += P("M50 56.500Q44 53.500 37 58.500Q43 61.500 50 58.600Q57 61.500 63 58.500Q56 53.500 50 56.500Z", hc, hd, .7);
  if (cov === "scarf") extra += `<path fill-rule="evenodd" d="M50 11Q80 11 79 46Q79 70 68 79H32Q21 70 21 46Q20 11 50 11ZM50 24Q30 25 30 47Q31 69 50 71Q69 69 70 47Q70 25 50 24Z" fill="${cc}" stroke="${cd}" stroke-width="1"/><path d="M30 34Q38 20 62 22" fill="none" stroke="${tint(cc, .3)}" stroke-width="2.500" stroke-linecap="round"/>`;
  if (cov === "turban") extra += P("M22 34Q18 4 50 3Q82 4 78 34Q66 21 50 21Q34 21 22 34Z", cc, cd) + ln("M50 21Q34 17 24 26M50 21Q36 10 28 14M50 21Q66 17 76 26M50 21Q64 10 72 14M50 21Q44 12 46 4M50 21Q56 12 54 4", cd, 1.100);
  if (extra) face = face.replace('<g class="eyes">', () => extra + '<g class="eyes">');
  const hs = .76, hx = 50 - 42 * hs, hy = -70, place = [n1(hx), hy, n1(84 * hs), n1(84 * hs)], hang = !cov && HANGS.has(head.h);
  const front = hang ? `<g clip-path="url(#${id}h)">${inner(face, ...place)}</g>` : inner(face, ...place); if (hang) defs += `<clipPath id="${id}h"><rect x="-20" y="-110" width="140" height="100"/></clipPath>`;
  const back = hang ? inner(C.svg(head, "face"), ...place) : "", drape = cov === "scarf" ? P(`M36 -14Q30 -2 ${X(-1, S - 2)} 4Q50 20 ${X(1, S - 2)} 4Q70 -2 64 -14Q50 -4 36 -14Z`, cc, cd) + ln("M40 -6Q50 8 62 -4", tint(cc, .25), 1.800) : "";
  // ---- the chair goes behind and in front
  const wx = Math.max(H + 8, 24), chair = sit ? `<rect x="${X(-1, W + 4)}" y="8" width="${2 * (W + 4)}" height="52" rx="7" fill="#3a4468"/>` : "", wheels = sit ? [-1, 1].map((s) => `<ellipse cx="${X(s, wx)}" cy="60" rx="5" ry="25" fill="#2b2b3c"/><ellipse cx="${X(s, wx)}" cy="60" rx="2.600" ry="20" fill="#cfd5e6"/><rect x="${s < 0 ? X(-1, wx + 1) : X(1, wx - 9)}" y="38" width="10" height="5" rx="2.500" fill="#e84a2f"/>`).join("") + `<path d="M${X(-1, H * .9)} 86H${X(1, H * .9)}" stroke="#8a90a8" stroke-width="4" stroke-linecap="round"/>` : "";
  const armsBack = !hold ? arm(-1) + arm(1) : "", armsFront = hold ? arm(-1) + arm(1) : "";
  const body = `${chair}${back}${legs}${armsBack}${neck}${B}${armsFront}${wheels}${drape}<g class="hd">${front}</g>${o.extra || ""}`, room = o.room;
  return `<svg class="chsvg" viewBox="${room ? "0 -16 100 136" : "-12 -78 124 198"}" ${room ? `width="40" height="54.4"` : ""} overflow="visible" aria-hidden="true"><defs>${defs}</defs>${dy ? `<g transform="translate(0 ${dy})">${body}</g>` : body}</svg>`;
}

/* made-up grown-ups who live in the building and work in the office. Pretend, never real people. */
const M = (id, name, c, h, hc, look, more) => ({id, name, t: "kid", c, h, hc, e: "happy", ec: "#5b3a24", m: "smile", a: "none", o: "jumper", oc: look.c1, look, ...more});
const PEOPLE = [
  M("g-amina", "Amina", "#c68642", "none", "#2b1d14", {b: 1, w: "blazer", c1: "#2b3a7a", c2: "#e7ddff", cov: "scarf", cc: "#17b3a6"}, {likes: "stars"}),
  M("g-kofi", "Kofi", "#6e4429", "locs", "#2b1d14", {b: 2, w: "jumper", c1: "#ffc531", c2: "#5a3a26", pat: "zigzag", pc: "#e84a2f"}, {m: "grin", likes: "music"}),
  M("g-meera", "Meera", "#a86b45", "sidebraid", "#2b1d14", {b: 1, w: "sari", c1: "#d63d6f", c2: "#1f9a5e"}, {e: "sparkle", likes: "colours"}),
  M("g-joe", "Grandpa Joe", "#f1c39b", "short", "#d9dce6", {b: 3, w: "shirt", c1: "#8fd3ff", c2: "#5a6076", beard: "short"}, {a: "glasses", likes: "jokes"}),
  M("g-suki", "Suki", "#f3d3b0", "bob", "#1d2340", {b: 0, w: "hoodie", c1: "#7b5cff", c2: "#2b3a7a", wheels: 1}, {likes: "speed"}),
  M("g-lani", "Lani", "#b9774a", "longcurly", "#3a2116", {b: 3, w: "dress", c1: "#e84a2f", c2: "#ffc531", pat: "flowers", pc: "#ffe9a8"}, {m: "grin", likes: "flowers"}),
  M("g-harp", "Harpreet", "#c98f5e", "none", "#2b1d14", {b: 1, w: "shirt", c1: "#1f9a5e", c2: "#a8683a", cov: "turban", cc: "#ff8a1f", beard: "long"}, {likes: "maps"}),
  M("g-ingrid", "Ingrid", "#fbe0cf", "bun", "#c5cbd8", {b: 0, w: "skirt", c1: "#17b3a6", c2: "#7b2f5f"}, {a: "glasses", likes: "books"}),
  M("g-mateo", "Mateo", "#d99a6c", "curly", "#3a2116", {b: 2, w: "dungs", c1: "#1f8fd6", c2: "#fff1c2", beard: "tash"}, {likes: "plants"}),
  M("g-wren", "Wren", "#8d5a3a", "buzz", "#2b1d14", {b: 1, w: "coat", c1: "#ff7ab8", c2: "#2b3a7a"}, {likes: "robots"}),
];
return {draw, WEAR, BUILDS, PEOPLE, person: (id) => PEOPLE.find((p) => p.id === id) || null, start: (ch) => { const p = PEOPLE.find((x) => x.id === ch.id); return p ? {...p.look, id: p.id} : {id: ch.id, b: 1, w: "shirt", c1: okCol(ch.oc, "#1f8fd6") === "#ffffff" ? "#1f8fd6" : okCol(ch.oc, "#1f8fd6"), c2: "#2b3a7a"}; }};
})();
