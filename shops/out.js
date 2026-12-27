/* What Button Lane lends to other places, without changing any of their files: teacher things and the child's own teacher for the school, and gadgets for the office desk.
   index.html calls ready(kit, place) before it opens the school, the office or the apartments, and only once something has been sent there (S.lane.out). It gives back the kit to open that place with. */
import * as G from "./gear.js";
const script = () => window.KQGrown ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = new URL("../office/grown.js", import.meta.url).href; s.onload = ok; s.onerror = no; document.head.append(s); });
const put = (list, x) => { const i = list.findIndex((y) => y.id === x.id); if (i >= 0) list[i] = x; else list.push(x); };
export async function ready(kit, place) {
  const D = kit.S.lane && typeof kit.S.lane === "object" ? kit.S.lane : {}, mine = Array.isArray(D.mine) ? D.mine.filter(G.known) : [];
  if (place === "office") { const O = await import("../office/things.js"); mine.filter((x) => x.k !== "diary").forEach((it) => put(O.DESKTHINGS, {id: "lane-" + it.id, n: G.nameOf(it), d: () => G.inside(G.pic(it), 0, it.k === "kit" ? 0 : 12, 100, it.k === "kit" ? 100 : 87)})); return kit; }
  const T = await import("../school/things.js"); G.KIT.forEach((x) => put(T.THINGS, {id: "lane-" + x.id, n: x.n, g: ["board", "names", "chalk", "stickers"].includes(x.id) ? "desk" : ["map", "story"].includes(x.id) ? "books" : "fun", c: x.c, d: (c) => x.d(c)}));
  const t = D.teacher; if (!t || typeof t !== "object") return kit; await script(); const S = kit.S, all = [...kit.chars(), ...((S.kin || {}).own || []), ...kit.friends, ...window.KQGrown.PEOPLE, {id: "k-bello", name: "Mr Bello", t: "kid", c: "#8d5a3a", h: "buzz", hc: "#2b1d14", e: "happy", m: "smile", a: "none"}], p = all.find((x) => x && x.id === t.id); if (!p) return kit;
  const look = t.look && typeof t.look === "object" ? t.look : window.KQGrown.start(p); put(T.TEACHERS, {...p, id: "lane-teacher", name: p.name || "My teacher", says: ["Good morning, class!", "I love your ideas!", "What shall we make?"]});
  return {...kit, charSvg: (c, size, o) => !c || c.id !== "lane-teacher" ? kit.charSvg(c, size, o) : size === "face" ? window.KQGrown.draw(p, look).replace(/viewBox="[^"]*"/, `viewBox="${look.wheels ? "14 -42" : "14 -76"} 72 72"`) : window.KQGrown.draw(p, look, o && o.arms === "up" ? {arms: "up"} : {})};
}
