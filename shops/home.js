/* Things from Button Lane inside My house. A plain script, loaded after the house (HOME_FILES in index.html), and it uses the hooks in houses/README.md.
   In a room a thing is {id: "lane", g: the id of the thing in S.lane.mine, v: taps}. It can be in one room at a time. */
(() => {
const H = window.KQHome; if (!H || H.KINDS.lane) return; const $ = (id) => document.getElementById(id), k = () => H.kit; let G = null, note = "";
const WIDE = {laptop: 1.750, tablet: 1.650, diary: 1.150, kit: 1.050};
const D = () => { const s = k().S; return s.lane && Array.isArray(s.lane.mine) ? s.lane : {mine: [], van: []}; }, get = (id) => D().mine.find((x) => x && x.id === id), rooms = () => (k().S.houses || []).flatMap((h) => Object.values(h.rooms || {}).filter(Array.isArray));
const load = () => (H.laneFrom ? H.laneFrom() : import("./gear.js")).then((m) => { G = m; if (k() && k().here() && $("stage") && k().roomList().some((t) => t.id === "lane")) k().renderStage(); });
const look = (t) => { const it = get(t.g); if (!it || !G) return `<span style="display:block;width:1em;height:1em"></span>`; return `<span style="display:block;width:${WIDE[it.k] || 1}em">${G.pic(it, it.k === "laptop" ? {open: t.v ? 0 : 1} : it.k === "tablet" ? {off: t.v} : {unlocked: t.v})}</span>`; };
const relook = (t) => { const el = k().elOf(t), x = el && el.querySelector(".tk"); if (x) x.innerHTML = look(t); };
const SND = {bell: [1047, 1319, 1047, 1319], globe: [330, 392, 466, 554], wand: [880, 1175, 1568], puppet: [300, 420, 360, 500], clock: [900, 700, 900, 700], story: [392, 494, 587], lunch: [180, 160, 190]}, SAY = {bell: "Ding, ding!", puppet: "Hello! I'm Socky!", clock: "Tick, tock!", story: "Once upon a time…", lunch: "Crunch!", globe: "Round it goes!"};
H.KINDS.lane = {look, name: (t) => { const it = get(t.g); return it && G ? G.nameOf(it) : "From the lane"; },
  react(t) { const it = get(t.g), K = k(); if (!it) return; if (it.k === "kit") { (SND[it.s] || [520, 660]).forEach((f, i) => K.tone(f, .16, i * .11, "triangle", .1)); K.fx(t, it.s === "globe" ? "spin" : "wob"); if (SAY[it.s]) K.sayBubble({x: t.x, y: Math.max(24, t.y), s: 1}, SAY[it.s]); return; }
    if (it.k === "diary") { K.fx(t, "hop"); K.tone(620, .08); K.pops($("stage"), t.x, t.y - 8, ["💗", "✨"]); return; } t.v = t.v ? 0 : 1; relook(t); K.tone(t.v ? 300 : 660, .09); K.fx(t, "wob"); }};
/* put one in this room, and take it out of wherever it was */
function place(it, x, y) { const K = k(), l = K.roomList(); if (l.length >= 40) { K.addToRoom("lane", x, y); return null; } for (const r of rooms()) for (let i = r.length - 1; i >= 0; i--) if (r[i].id === "lane" && r[i].g === it.id) r.splice(i, 1); if (!K.addToRoom("lane", x, y)) return null; const t = K.roomList()[K.roomList().length - 1]; t.g = it.id; t.s = 1; K.unselect(); K.save(); return t; }
async function unpack() {
  const d = D(), van = (d.van || []).map(get).filter(Boolean); if (!van.length) { d.van = []; return; } const K = k(); if (!G) try { await load(); } catch (e) { return; } if (k() !== K || !K.here() || !$("stage") || H.guest) return;
  const h = K.houseNow(), rs = K.roomsOf(h), now = rs.find((r) => r[0] === h.room); if (now && now[2] === "out") { const i = rs.find((r) => r[2] === "in"); if (i) { h.room = i[0]; H.draw(); } } if (!d.van.length) return; d.van = [];
  const put = van.map((it, i) => place(it, [30, 62, 46, 76, 18][i % 5], 84 - (i % 2) * 5)).filter(Boolean); note = put.length === van.length ? "Here it is! Drag it where you like, or tap it and press the button to use it." : "This room is full. Your new things are waiting down here."; K.save(); H.show("lane"); K.renderStage(); K.SOUNDS.bell(); put.forEach((t) => { K.fx(t, "hop"); K.pops($("stage"), t.x, t.y - 8, ["✨"]); });
}
/* the button that opens it, beside the other tools of the thing that's tapped */
const USE = {laptop: "Play with it", tablet: "Play with it", diary: "Open my diary", kit: "Play teacher"};
function tools() { const b = $("tools"), t = H.guest ? null : k().selected(), it = t && t.id === "lane" ? get(t.g) : null; if (!b || !it || !b.firstChild || $("lnUse")) return; b.insertAdjacentHTML("beforeend", `<button type="button" id="lnUse"><svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M14 8 40 24 14 40Z" fill="currentColor"/></svg><small>${USE[it.k]}</small></button>`); $("lnUse").onclick = () => { k().saveNow(); window.KQLaneTo = it.k === "kit" ? {corner: 1, back: "home"} : {use: it.id, back: "home"}; k().go("lane"); }; }
let eye = null; const watch = () => { if (!eye && window.MutationObserver) { eye = new MutationObserver(() => { if (H.kit && k().here()) tools(); }); eye.observe($("v-house"), {childList: true, subtree: true}); } };
const before = H.draw; H.draw = (kit) => { before(kit); if (kit) watch(); if (kit && !G && (D().mine.length || (D().van || []).length)) load().catch(() => {}); if (kit && !H.guest && (D().van || []).length) unpack(); };
H.LEAVE.push(() => { note = ""; if (eye) eye.disconnect(); eye = null; });
function panel(b) {
  const l = D().mine, draw = () => { b.innerHTML = `<p class="hnote" role="status">${k().esc(note)}</p>${l.length ? `<div class="hfgrid">${l.map((it, i) => `<button type="button" class="hfd" data-ln="${i}"><span class="hfood">${G ? G.pic(it).replace("<svg ", '<svg width="100%" height="100%" ') : ""}</span><small>${k().esc(G ? G.nameOf(it) : "")}</small></button>`).join("")}</div><p class="muted hhint"><b>Tap</b> one to put it in this room.</p>` : `<p class="hhint">Laptops, tablets, diaries and teacher things from Button Lane come here.</p>`}<p class="hclear"><button type="button" class="btn primary" id="lnGo">Go to Button Lane</button></p>`;
    b.querySelectorAll("[data-ln]").forEach((x) => x.onclick = () => { const it = l[+x.dataset.ln], t = it && place(it, 25 + Math.random() * 50, 80); if (!t) return; k().renderStage(); k().fx(t, "hop"); k().tone(700, .1); }); $("lnGo").onclick = () => k().go("lane"); };
  draw(); if (!G && l.length) load().then(() => { if ($("lnGo")) draw(); }).catch(() => {});
}
H.PARTS.push({id: "lane", n: "Lane things", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="8" width="34" height="23" rx="5" fill="#ff7ab8"/><rect x="11" y="12" width="26" height="15" rx="2.500" fill="#aee3ff"/><path d="M11 27q7-9 13-3t13-3v3.500a2.500 2.500 0 0 1-2.500 2.500Z" fill="#7fcf78"/><circle cx="31" cy="16.500" r="2.500" fill="#ffd84a"/><path d="M8 32H40L45 41Q45 44 42 44H6Q3 44 3 41Z" fill="#ff9ccb"/><path d="M12 35.500H36M10.500 39.500H37.500" stroke="#fff" stroke-width="2.500" stroke-dasharray="3 2"/></svg>`, panel});
H.lane = {place, get};
})();
