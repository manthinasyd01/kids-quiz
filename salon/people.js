/* Choosing and changing the people who come to the salon: their pictures, the counter they sit behind, and little button pictures. */
import {T, mat, put, soft, ball, rod, pill, ring, flat, SHAPES, release} from "../3d/kit.js";
import {Human, isHuman, arrives, dressed} from "./human.js";
import {Hair, STYLES} from "./hair.js";
import {GEAR, seatGear, threads} from "./heroes.js";

/* the front of the salon: a counter with a comb, a pot of brushes and a towel */
export function counter(L) {
  const g = new T.Group(); g.position.set(0, -2.42, 1.95); const top = put(g, soft(5.2, 1.5, .16, .14), "#ffffff", 0, 0, 0); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; put(g, soft(4.9, 3.4, 1.2, .2), L.trim, 0, -1.74, -.05);
  for (let i = 0; i < 9; i++) put(g, ball(.1, 12), i % 2 ? "#ffc531" : "#ffffff", -2.1 + i * .525, -.3, .6, [1, 1, .4]).castShadow = false;
  for (let i = 0; i < 3; i++) put(g, soft(.9, .13, .55, .06), ["#ffb8d6", "#a9d8ff", "#fff0b0"][i], -1.75, .14 + i * .13, .05).receiveShadow = true;
  const pot = new T.Group(); pot.position.set(1.8, .08, .05); put(pot, rod(.2, .17, .36, 26), "#7b5cff", 0, .18); for (const [x, r, c] of [[-.07, .25, "#ffc531"], [.06, -.2, "#17c1b4"], [0, .02, "#e0457b"]]) { const b = put(pot, pill(.035, .5, 10), c, x, .5, 0); b.rotation.z = r; } g.add(pot);
  const comb = put(g, soft(.62, .1, .05, .03), "#1fa6e0", .85, .11, .3); comb.rotation.set(-Math.PI / 2, 0, .25); return g;
}
/* nothing is held while a person is being changed */
export function personTool() { const g = new T.Group(); g.tint = {color: new T.Color()}; return g; }

/* flat little pictures for the buttons */
const uri = (s) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${s}</svg>`);
const headSvg = (c, h, o = {}) => { const k = o.k || 1, hair = o.long ? `<path d="M${32 - 21 * k} 30Q${32 - 21 * k} 8 32 8T${32 + 21 * k} 30V52Q${32 + 15 * k} 55 ${32 + 14 * k} 48H${32 - 14 * k}Q${32 - 15 * k} 55 ${32 - 21 * k} 52Z" fill="${h}"/>` : ""; return `${hair}<rect x="27" y="44" width="10" height="12" fill="${c}"/><path d="M14 64Q15 53 32 53T50 64Z" fill="${o.top || "#ff7ab8"}"/><ellipse cx="32" cy="33" rx="${15 * k}" ry="${17 * k}" fill="${c}"/><path d="M${32 - 16 * k} ${33 - 3 * k}Q${32 - 16 * k} ${33 - 21 * k} 32 ${33 - 21 * k}T${32 + 16 * k} ${33 - 3 * k}Q${32 + 9 * k} ${33 - 8 * k} ${32 + 5 * k} ${33 - 12 * k}Q${32 - 6 * k} ${33 - 6 * k} ${32 - 16 * k} ${33 - 3 * k}Z" fill="${h}"/><circle cx="26" cy="35" r="2.3" fill="#2b2340"/><circle cx="38" cy="35" r="2.3" fill="#2b2340"/><path d="M27 41.5Q32 46 37 41.5" fill="none" stroke="#2b2340" stroke-width="2" stroke-linecap="round"/>${o.x || ""}`; };
export function personIcon(id, ch) {
  const c = ch.c || "#dea377", hc = /^#/.test(ch.hc || "") ? ch.hc : "#6b3e1f";
  if (id === "person") return uri(headSvg(c, hc, {long: ch.g === "girl"})); if (id === "girl") return uri(headSvg(c, "#6b3e1f", {long: 1})); if (id === "boy") return uri(headSvg(c, "#6b3e1f", {top: "#1fa6e0"}));
  if (id === "little") return uri(`<g transform="translate(9 16) scale(.72)">${headSvg(c, "#6b3e1f", {k: 1.12, top: "#ffc531"})}</g>`); if (id === "kid") return uri(`<g transform="translate(5 9) scale(.84)">${headSvg(c, "#6b3e1f", {k: 1.05, top: "#2bb673"})}</g>`); if (id === "teen") return uri(`<g transform="translate(2.5 4) scale(.93)">${headSvg(c, "#6b3e1f", {top: "#7b5cff"})}</g>`); if (id === "grown") return uri(headSvg(c, "#6b3e1f", {k: .94, top: "#e0457b"}));
  if (id === "grand") return uri(headSvg(c, "#d9d6de", {k: .94, top: "#17c1b4", x: `<g fill="none" stroke="#7b5cff" stroke-width="1.8"><circle cx="26" cy="35" r="5"/><circle cx="38" cy="35" r="5"/></g>`}));
  if (id === "skin") return uri(`<g fill="${c}" stroke="#0002" stroke-width="1"><rect x="16" y="16" width="8" height="28" rx="4"/><rect x="25" y="9" width="8" height="32" rx="4"/><rect x="34" y="11" width="8" height="30" rx="4"/><rect x="43" y="18" width="7.5" height="26" rx="3.7"/></g><path d="M16 34H50.5V46Q50 58 34 58Q24 58 17 47L7 36Q5 31 11 31L16 36Z" fill="${c}"/>`);
  if (id === "eyes") return uri(`<path d="M4 32Q18 14 32 14T60 32Q46 50 32 50T4 32Z" fill="#fff" stroke="#2b2340" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="${ch.ec || "#5a3420"}"/><circle cx="32" cy="32" r="6" fill="#1a1016"/><circle cx="36" cy="27" r="3" fill="#fff"/>`);
  if (id === "clothes") return uri(`<path d="M22 10Q32 18 42 10L58 18 53 32 46 29V56H18V29L11 32 6 18Z" fill="#1fa6e0"/><path d="M18 36H46M18 44H46" stroke="#fff" stroke-width="4"/>`); return "";
}

/* real pictures of the people, taken one by one so the page never stops */
export function portraits(stage, list, looks, set, alive) {
  let i = 0, one = null; const next = () => {
    if (!alive() || i >= list.length) { if (one) { if (one.p) { one.p.drop(); release(one.p.root); } release(one.g); } return; }
    const c = list[i++]; try {
      const p = new Human({...c}, true); if (!one) one = {g: new T.Group(), h: null}; if (!one.h) one.h = new Hair(p, one.g); else { const h = one.h, o = one.p; o.head.remove(h.cap, ...h.ties); one.g.remove(o.root); o.drop(); release(o.root); h.p = p; p.head.add(h.cap, ...h.ties); } one.p = p; one.g.add(p.root);
      const h = one.h, d = looks[c.id] && looks[c.id].h; h.bead.forEach((b) => { b.length = 0; }); if (d && STYLES[d.s] && h.unpack(d.k)) { h.tie = d.t || "rainbow"; h.unpackBeads(d.b); h.unpackPrints(d.p); h.body = {thin: .62, thick: 1.42}[d.w] || 1; h.setStyle(d.s); } else { h.unpackPrints(null); h.body = 1; h.tie = "rainbow"; h.start(arrives(c)); threads(h, c); } if (GEAR[c.gear] && !(d && d.d)) { const g = GEAR[c.gear](c.gc); seatGear(g, c.gear); p.head.add(g); } h.wet.fill(0); h.dirty.fill(3); p.step(1 / 60); h.settle(); h.draw(); set(c.id, stage.shot(one.g, [0, 0, 0], 220, {at: [0, -.3, 0], w: 3.5}));
    } catch (e) { console.warn("portrait", e); } setTimeout(next, 16);
  }; next();
}
export {isHuman, dressed};
