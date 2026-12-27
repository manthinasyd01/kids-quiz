/* Button Lane itself: four shop fronts, people out shopping, and the shelf of everything the child has chosen. */
import * as G from "./gear.js";
const {P, R, O, E, L, many} = G.draw, C = window.KQChars, {shade, tint} = C, at = (it, x, y, w, h) => G.inside(G.pic(it, {open: 1}), x, y, w, h);
const pane = (x, y, w, h, r = 4) => R(x, y, w, h, "#bfe6ff", r, 'stroke="#fff" stroke-width="4"') + P(`M${x + 4} ${y + h - 4}L${x + w * .55} ${y + 3}H${x + w * .8}L${x + w * .3} ${y + h - 4}Z`, "rgba(255,255,255,.4)");
const flowers = (x, y, w) => R(x, y, w, 9, "#a8683a", 3) + many(Math.floor(w / 10), (i) => O(x + 6 + i * 10, y - 2, 4.500, i % 2 ? "#58b56a" : "#3f9a55") + O(x + 6 + i * 10, y - 4, 2.600, ["#ff7ab8", "#ffc531", "#ffffff"][i % 3]));
const ROOF = {
  laptop: (c) => R(182, 6, 18, 40, shade(c, .8), 3) + R(178, 2, 26, 9, shade(c, .62), 3) + P("M4 62L52 20H188L236 62Z", c) + P("M4 62L52 20H188L236 62Z", "rgba(255,255,255,.1)") + many(7, (i) => L(`M${34 + i * 28} 60v-9M${50 + i * 24} 46v-8`, shade(c, .8), 2.500)),
  tablet: (c) => P("M8 64Q12 12 120 10Q228 12 232 64Z", c) + many(5, (i) => P(`M${20 + i * 40} 64Q${28 + i * 40} 34 ${40 + i * 40} 34T${60 + i * 40} 64Z`, i % 2 ? shade(c, .88) : tint(c, .14))),
  diary: (c) => P("M8 64V44H36V30H64V16H96V4H144V16H176V30H204V44H232V64Z", c) + R(8, 58, 224, 7, shade(c, .8)) + O(120, 28, 12, "#fff") + G.draw.G(120, 28, 1.700, C.SHAPES.heart("#ff7ab8")),
  kit: (c) => P("M4 64L120 8L236 64Z", c) + P("M26 60L120 15L214 60Z", tint(c, .16)) + O(120, 40, 14, "#fff", `stroke="${shade(c, .7)}" stroke-width="3"`) + L("M120 40V31M120 40L127 43", "#1d2340", 3),
};
const BIT = {laptop: ["laptop", 0, 3], tablet: ["tablet", 0, 2], diary: ["diary", 0, 1, 4], kit: ["kit", 0, 1, 2]};
/* one shop front, 240 by 250. The pavement runs right to both edges, so shops side by side stand on one street */
export function front(k, S) {
  const {c, c2, wall, sign} = S, d = shade(c, .74), [kind, ...ix] = BIT[k], goods = ix.map((i) => ({k: kind, ...G.READY[kind][i]}));
  return G.svg(R(0, 228, 240, 22, "#e9dcc6") + R(0, 228, 240, 4, "#fff6e4") + many(6, (i) => L(`M${20 + i * 40} 233V249`, "#d3c2a6", 2)) + E(120, 230, 114, 5, "rgba(29,35,64,.16)") + ROOF[k](c)
    + R(12, 62, 216, 168, wall) + R(12, 62, 216, 6, "rgba(29,35,64,.12)") + R(12, 62, 7, 168, "rgba(255,255,255,.55)") + R(221, 62, 7, 168, "rgba(29,35,64,.07)")
    + pane(36, 74, 38, 26) + pane(101, 74, 38, 26) + pane(166, 74, 38, 26) + flowers(34, 98, 42) + flowers(99, 98, 42) + flowers(164, 98, 42)
    + R(20, 111, 200, 28, c, 9, `stroke="${d}" stroke-width="2.500"`) + `<text x="120" y="${132}" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="${sign.length > 11 ? 19 : 22}" fill="#fff">${sign.replace("&", "&amp;")}</text>`
    + R(22, 158, 128, 62, "#fff8e8", 6, `stroke="${d}" stroke-width="4"`) + R(26, 162, 120, 54, tint(c, .8), 3) + R(26, 208, 120, 8, "#c98b52", 2)
    + (k === "kit" ? goods.map((g, i) => at(g, 32 + i * 37, 172, 36, 38)).join("") : k === "diary" ? goods.map((g, i) => at(g, 32 + i * 37, 168, 36, 42)).join("") : goods.map((g, i) => at(g, 29 + i * 58, 164, 56, 48)).join(""))
    + P("M30 162H52L38 214H30Z", "rgba(255,255,255,.35)") + R(162, 150, 52, 80, d, 6) + R(166, 154, 44, 76, c, 4) + P("M173 200V178a15 15 0 0 1 30 0V200Z", "#fff3c4", `stroke="#fff" stroke-width="3"`) + O(202, 209, 3.200, c2) + R(158, 226, 60, 5, shade(wall, .7), 2)
    + many(8, (i) => P(`M${12 + i * 27} 139H${39 + i * 27}V151a13.500 9 0 0 1-27 0Z`, i % 2 ? "#ffffff" : c2, `stroke="${shade(c2, .8)}" stroke-width=".8"`)) + R(10, 137, 220, 5, shade(c2, .8), 2), "0 0 240 250");
}
const bunting = `<svg class="lnbunt" viewBox="0 0 800 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q200 40 400 10T800 6" fill="none" stroke="#fff" stroke-width="3"/>${many(20, (i) => { const x = 20 + i * 40, t = x / 800, y = t < .5 ? 6 + Math.sin(t * 2 * Math.PI) * 17 : 8 + Math.sin((t - .5) * 2 * Math.PI) * -1 + 1; return `<path d="M${x - 11} ${y.toFixed(1)}h22l-11 24Z" fill="${["#ff7ab8", "#ffc531", "#17b3a6", "#7b5cff", "#ff8a1f"][i % 5]}"/>`; })}</svg>`;
const SAY = {laptop: ["Look at my new laptop!", "It goes click, clack!", "I'm writing a story on it."], tablet: ["My tablet has a fish pond!", "I painted my dog on it.", "Look what I got!"], diary: ["My diary is private!", "I wrote about today.", "Shh, it's a secret book!"], kit: ["I'm the teacher today!", "Good morning, class!", "Who wants to play school?"],
  none: ["Hello! Which shop shall we try?", "I like the diary shop best.", "What a lovely street!", "Are you shopping too?", "I'm looking for something green."]};
export const holding = (it) => it ? `<i class="lnhold h-${it.k}" aria-hidden="true">${G.pic(it, {open: 0})}</i>` : "";

export function street(A, el) {
  const D = A.D, folk = A.crowd((A.root.clientWidth || 700) < 480 ? 3 : 5), again = A.opt.again;
  el.innerHTML = `${A.head("Button Lane")}${A.sayBox()}
    <div class="lnstreet"><div class="lnsky" aria-hidden="true">${bunting}</div><div class="lnshops">${Object.entries(A.SHOPS).map(([k, S]) => `<button type="button" class="lnshop" data-do="go:shop/${k}">${front(k, S)}<b>${S.n}</b></button>`).join("")}</div>
      <div class="lnfolk">${folk.map((p, i) => `<button type="button" class="lnact ${p.look ? "tall" : ""}" data-do="hi:${i}" aria-label="${A.esc(p.name || "Friend")}${D.gave[p.id] ? ", with a " + (D.gave[p.id].k === "kit" ? G.nameOf(D.gave[p.id]).toLowerCase() : D.gave[p.id].k) : ""}"><span class="lnfg">${A.fig(p)}${holding(D.gave[p.id])}</span></button>`).join("")}</div></div>
    <section class="lnmine"></section>`;
  shelf(A, el.querySelector(".lnmine"));
  A.do.hi = (i, b) => { const p = folk[+i], g = D.gave[p.id]; if (g && g.k === "diary") A.say("theirs"); A.tone(520 + i * 60, .09); hop(A, b); bubble(A, b, A.pick(SAY[g ? g.k : "none"])); };
  if (again) A.note(again); else A.say(A.seen ? "back" : "hello"); A.seen = 1;
}
/* everything the child has. Each one opens its own page */
export function shelf(A, el) {
  const l = A.D.mine; el.innerHTML = `<h4>My things</h4>${l.length ? `<div class="lngrid">${l.slice().reverse().map((it) => `<button type="button" class="lncard" data-do="go:thing/${it.id}"><span class="lnpic">${G.pic(it)}</span><b>${A.esc(G.nameOf(it))}</b></button>`).join("")}</div>` : `<p class="lnempty">What you choose in the shops comes here.</p>`}${A.gone ? `<p class="lnrow"><button type="button" class="lnbtn" data-do="undo">Undo: bring back ${A.esc(G.nameOf(A.gone.it))}</button></p>` : ""}`;
  A.do.undo = () => { const g = A.gone; if (!g) return; A.gone = null; A.D.mine.splice(Math.min(g.i, A.D.mine.length), 0, g.it); if (g.pages) import("./pages.js").then((m) => m.put(A, g.it.id, g.pages)).catch(() => {}); A.save(); A.chime(); shelf(A, el); A.say("undone"); A.focus(".lncard"); };
}
export const hop = (A, b) => { const f = b.querySelector(".lnfg") || b; if (A.calm) return; f.classList.remove("lnhop"); void f.offsetWidth; f.classList.add("lnhop"); };
export function bubble(A, b, words) { b.querySelectorAll(".lnbub").forEach((x) => x.remove()); const s = document.createElement("span"); s.className = "lnbub"; s.textContent = words; s.setAttribute("role", "status"); b.append(s); A.later(() => s.remove(), 3600); }
