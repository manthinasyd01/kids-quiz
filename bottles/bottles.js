/* Kids Quiz House: the Bottle station, in My World > Making things. A shelf of bottles, and a table where one is designed in six steps: shape, lid, colours, draw, stickers, names.
   open(box, kit) and close(), as in my-world/README.md. The bottles are drawn by art.js. Everything is free and open from the start, and nothing can go wrong: every change can be undone.
   What a child draws or types stays on this device, and typed words go on the page as text. */
import * as Q from "./art.js";
import {kind} from "../shops/kind.js";
let kit = null, box = null, D = null, ui = null, timers = [], undo = null;
const V = new URL(".", import.meta.url).href, q = (s) => box.querySelector(s), qa = (s) => [...box.querySelectorAll(s)], pick = (a) => a[Math.floor(Math.random() * a.length)], esc = (t) => kit.esc(t);
const later = (fn, ms) => { const run = ui && ui.run; timers.push(setTimeout(() => { if (kit && kit.alive() && ui && ui.run === run && box.isConnected) fn(); }, ms)); };
const css = () => document.getElementById("btCss") ? Promise.resolve() : new Promise((ok) => { const l = document.createElement("link"); l.id = "btCss"; l.rel = "stylesheet"; l.href = V + "bottles.css"; l.onload = l.onerror = ok; setTimeout(ok, 3000); document.head.append(l); });

// ------------------------------------------------------------------ everything said out loud. Every one of these is a line the quiz voice has already recorded for another place (spoken-lines.txt)
export const SAY = {
  hi: ["Let's make something new!", "What shall we make today?"], shape: "What shape shall it be?", lid: "Tap the one you like.", colour: "Pick your colours.", draw: "Now make it look like yours.", stick: "Stickers for everyone!", name: "Does it have a name?",
  kind: "Let's use kind words.", made: "Look what you made!", shelf: "It's on your shelf!", full: "Your shelf is full.", away: "Put away.", back: "It's back on the shelf!", ink: "This picture is full.", lots: "It's lovely and full!", drink: "Glug glug glug!", wow: "What a lovely surprise!", written: "It looks lovely!",
};
const STEPS = ["Shape", "Lid", "Colours", "Draw", "Stickers", "Names"], ASK = ["shape", "lid", "colour", "draw", "stick", "name"], BIG = 3;   // from Draw on, the bottle is shown close up
const IDEAS = ["Captain Splash", "Bubbles", "Sir Sips", "Glug Glug", "Puddles", "Fizzy", "Professor Sip", "Droplet", "Slurpy", "Super Sipper", "Mister Drip", "Lady Glug", "Turbo", "Ripple", "Cool Drop", "Zippy", "Moon Juice", "Sparkle", "Splashy", "Big Gulp", "Rainbow Fizz", "Wobbles", "Star Water", "Gulpy"];

export async function open(b, k) {
  await css(); if (!k.alive()) return; kit = k; box = b; D = Q.store(k.S); undo = null; ui = {run: Math.random(), page: 0, pen: "pen", ink: "#ff4d6d", w: 5, col: "#ffd23f", stk: "star", ls: "bubble", way: "flat", back: []}; window.KQBottles = {close};
  const i = D.shelf.findIndex((c) => k.wants && k.wants(c)); if (i >= 0) look(i); else { shelf(); hello(pick(SAY.hi)); } keepPics();
}
export function close() { timers.forEach(clearTimeout); timers = []; if (ui && ui.off) ui.off(); if (kit) kit.hush(); ui = null; undo = null; }
if (typeof window !== "undefined") window.KQBottles = {close};
/* pictures for My things */
const keepPics = () => { if (kit.pics) kit.pics(D.shelf.filter((c) => !c.x).map((c) => [c, () => Q.pic(c), Q.nameOf(c)])); };
/* words in Pip's bubble, and the voice. spoken: another line to say, or null for none */
function hello(t, spoken = t) { const b = q("#btSay"); if (b) { b.textContent = t; b.classList.remove("btnew"); void b.offsetWidth; b.classList.add("btnew"); } if (spoken) kit.speak(spoken); }
const notes = (l, w = .09, type = "sine", v = .09) => l.forEach((f, i) => kit.tone(f, .16, i * w, type, v)), focus = (s) => { const e = s && q(s); if (e) try { e.focus({preventScroll: true}); } catch (x) {} return !!e; }, toTop = () => { try { if (scrollY > 0) scrollTo(0, 0); } catch (e) {} };

// ------------------------------------------------------------------ pictures: Pip the water drop, and signs for buttons
const PIP = `<svg viewBox="0 0 80 92" aria-hidden="true"><path d="M40 3Q68 38 68 58A28 28 0 0 1 12 58Q12 38 40 3Z" fill="#6cc8ff"/><path d="M40 3Q68 38 68 58A28 28 0 0 1 40 86 32 40 0 0 0 40 3Z" fill="#2f9be8" opacity=".5"/><path d="M22 58Q23 46 31 35" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="31" cy="57" r="4.600" fill="#14245c"/><circle cx="50" cy="57" r="4.600" fill="#14245c"/><circle cx="29.500" cy="55.300" r="1.600" fill="#fff"/><circle cx="48.500" cy="55.300" r="1.600" fill="#fff"/><path d="M33 66Q40.500 74 48 66Z" fill="#14245c"/><circle cx="23.500" cy="65" r="3.800" fill="#ff8fc6" opacity=".85"/><circle cx="57.500" cy="65" r="3.800" fill="#ff8fc6" opacity=".85"/></svg>`;
const ln = (d, w = 4.500) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, ic = (s) => `<svg class="btic" viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
const IC = {plus: ic(ln("M24 8V40M8 24H40", 7)), next: ic(ln("M18 9 33 24 18 39", 7)), prev: ic(ln("M30 9 15 24 30 39", 7)), undo: ic(ln("M17 9 7 19 17 29M8 19H29a11 11 0 0 1 0 22H18", 5)), brush: ic(`<path d="M41 5 24 26 18 21 36 3Z" fill="#1f4fd8"/><path d="M18 22 24 27Q24 41 7 43 13 38 11 31 12 23 18 22Z" fill="#ff4d6d"/>`), two: ic(`<rect x="7" y="15" width="15" height="28" rx="4" fill="#ff8a3d"/><rect x="10" y="7" width="9" height="9" rx="2" fill="#1f4fd8"/><rect x="27" y="15" width="15" height="28" rx="4" fill="#ff8a3d"/><rect x="30" y="7" width="9" height="9" rx="2" fill="#1f4fd8"/>`), box: ic(`<path d="M6 18H42V42H6Z" fill="#c98f5d"/><path d="M4 10H44V20H4Z" fill="#e0ab78"/>` + ln("M19 27H29", 4)), drink: ic(`<path d="M10 12H34L30 43H14Z" fill="#6cc8ff"/><path d="M10 12H34L33 20H11Z" fill="#dff3ff"/>` + ln("M25 24 32 5H40", 4)), dice: ic(`<rect x="6" y="6" width="36" height="36" rx="9" fill="#8a63ff"/><g fill="#fff"><circle cx="16" cy="16" r="4"/><circle cx="32" cy="16" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="16" cy="32" r="4"/><circle cx="32" cy="32" r="4"/></g>`), rub: ic(`<g transform="rotate(-38 24 24)"><rect x="5" y="15" width="38" height="18" rx="5" fill="#ff8fc6"/><rect x="23" y="15" width="20" height="18" rx="4" fill="#2f7fe0"/></g>`), bow: `<i class="btbow" aria-hidden="true"></i>`};
const MOVE = {l: ["Left", "M30 10 14 24 30 38"], r: ["Right", "M18 10 34 24 18 38"], u: ["Up", "M10 30 24 14 38 30"], d: ["Down", "M10 18 24 34 38 18"], big: ["Bigger", "M24 9V39M9 24H39"], small: ["Smaller", "M9 24H39"], tl: ["Turn left", "M13 7V18H24M14 17A15 15 0 1 1 10 29"], tr: ["Turn right", "M35 7V18H24M34 17A15 15 0 1 0 38 29"]};

// ------------------------------------------------------------------ the shelf
const per = () => (window.innerWidth || 800) < 560 ? 6 : 8, go = (v) => { ui.view = v; if (ui.off) ui.off(); };
function shelf() {
  go("shelf"); const now = D.now;
  box.innerHTML = `<div class="bt"><header class="bthead"><button type="button" class="btpip" id="btPip" aria-label="Pip the water drop. Hear that again">${PIP}</button><div class="bttop"><h3>My bottles</h3><p class="btsay" id="btSay" role="status"></p></div></header>
    <section class="btwall" aria-label="Bottles on the shelf"><div class="btgrid" id="btGrid"></div><div class="btpages" id="btPages"></div></section>
    <div class="btgo">${now ? `<button type="button" class="btbtn big" id="btOn">${Q.pic(now.c)}<span>Carry on with my bottle</span></button><button type="button" class="btbtn soft" id="btNew">${IC.plus}<span>Make a new one</span></button>` : `<button type="button" class="btbtn big" id="btNew">${IC.plus}<span>Make a bottle</span></button>`}${undo ? `<button type="button" class="btbtn soft" id="btUndo">${IC.undo}<span>Undo</span></button>` : ""}</div></div>`;
  grid(); q("#btPip").onclick = () => { notes([880, 1175]); hello(pick(SAY.hi)); }; q("#btNew").onclick = () => { notes([523, 659]); start(); }; if (now) q("#btOn").onclick = () => { notes([523, 659]); bench(); };
  if (undo) q("#btUndo").onclick = () => { const u = undo; undo = null; D.shelf.splice(u.i, 0, u.c); if (D.now && D.now.of >= u.i) D.now.of++; if (u.of && D.now) D.now.of = u.i; ui.page = Math.floor(u.i / per()); kit.save(); notes([440, 660]); shelf(); hello(SAY.back); focus(`[data-c="${u.i}"]`); };
}
function grid() {
  const p = per(), l = D.shelf, pages = Math.max(1, Math.ceil(l.length / p)); ui.page = Math.max(0, Math.min(ui.page, pages - 1)); const at = ui.page * p, row = l.slice(at, at + p);
  q("#btGrid").innerHTML = row.length ? row.map((c, i) => `<button type="button" class="btone" data-c="${at + i}">${Q.pic(c)}<b>${esc(Q.nameOf(c))}</b></button>`).join("") + `<i class="btone" aria-hidden="true"><svg class="btpic" viewBox="0 0 160 244"></svg><b></b></i>`.repeat(p - row.length) : `<p class="btnone">The bottles you make will stand here.</p>`;
  q("#btPages").innerHTML = pages < 2 ? "" : `<button type="button" class="btbtn soft" id="btL" aria-label="Bottles before"${ui.page ? "" : " disabled"}>${IC.prev}</button><button type="button" class="btbtn soft" id="btR" aria-label="More bottles"${ui.page < pages - 1 ? "" : " disabled"}>${IC.next}</button>`;
  const turn = (d) => { ui.page += d; kit.tone(500 + d * 60, .07); grid(); const a = q(d > 0 ? "#btR" : "#btL"); focus(a && !a.disabled ? d > 0 ? "#btR" : "#btL" : d > 0 ? "#btL" : "#btR"); }; if (q("#btL")) { q("#btL").onclick = () => turn(-1); q("#btR").onclick = () => turn(1); }
  qa("[data-c]").forEach((b) => b.onclick = () => { kit.tone(620, .08); look(+b.dataset.c); });
}

// ------------------------------------------------------------------ one bottle, up close
function look(i, made) {
  const c = D.shelf[i]; if (!c) return shelf(); go("look"); undo = null; ui.page = Math.floor(i / per());
  box.innerHTML = `<div class="bt btlook"><div class="btsee"><div class="btstay"><button type="button" class="toworld btback" id="btBack"><span aria-hidden="true">‹</span> Shelf</button><div class="btshow${made && !kit.calm ? " btland" : ""}" id="btShow" role="img" aria-label="${esc(Q.nameOf(c))}, a ${Q.SHAPES[c.k].n.toLowerCase()}">${Q.pic(c)}</div><h3 class="btname">${esc(Q.nameOf(c))}</h3></div></div>
    <div class="btopts"><p class="btsay" id="btSay" role="status">${made ? "" : esc(Q.SHAPES[c.k].n) + "."}</p><div class="btmenu"><button type="button" class="btbtn big" id="bDrink">${IC.drink}<span>Have a drink</span></button><button type="button" class="btbtn" id="bEdit">${IC.brush}<span>Change it</span></button><button type="button" class="btbtn" id="bCopy">${IC.two}<span>Make one like it</span></button><button type="button" class="btbtn soft" id="bNew">${IC.plus}<span>Make a new one</span></button><button type="button" class="btbtn soft" id="bAway">${IC.box}<span>Put it away</span></button></div></div></div>`;
  const back = () => { shelf(); hello(pick(SAY.hi), null); focus(`[data-c="${i}"]`); }; q("#btBack").onclick = () => { kit.tone(440, .06); back(); }; q(".btlook").onkeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); back(); } };
  q("#bDrink").onclick = () => drink(); q("#bEdit").onclick = () => { notes([523, 659]); start({c: Q.copy(c), of: i}); }; q("#bCopy").onclick = () => { notes([523, 659]); const n = Q.copy(c); delete n.n; n.w = n.w.filter((w) => !w.b); start({c: n}); }; q("#bNew").onclick = () => { notes([523, 659]); start(); };
  q("#bAway").onclick = () => { undo = {i, c: D.shelf.splice(i, 1)[0], of: !!D.now && D.now.of === i}; if (D.now && D.now.of >= 0) { if (D.now.of === i) delete D.now.of; else if (D.now.of > i) D.now.of--; } kit.save(); kit.tone(330, .12); shelf(); hello(SAY.away); focus("#btUndo"); };
  toTop(); if (made) { hello(SAY.made); kit.fanfare(); if (!kit.calm) kit.confetti(); }
}
/* the bottle tips over and goes glug */
function drink() { const s = q("#btShow"); if (!s) return; s.classList.remove("btland", "btsip"); void s.offsetWidth; if (!kit.calm) s.classList.add("btsip"); [262, 220, 262, 220, 262].forEach((f, i) => kit.tone(f, .13, .28 + i * .22, "sine", .13)); hello(SAY.drink); }

// ------------------------------------------------------------------ the table
/* a new bottle, or a copy of one on the shelf (of: where it goes back to) */
function start(o) { const c = o ? o.c : Q.fresh(); delete c.x; D.now = {c, at: 0, ...(o && o.of >= 0 ? {of: o.of} : {})}; undo = null; kit.save(); bench(); }
function bench() {
  go("bench"); ui.back = []; ui.sel = null; ui.typed = ""; ui.bad = 0;
  box.innerHTML = `<div class="bt btbench"><div class="btsee"><div class="btstay"><button type="button" class="toworld btback" id="btBack"><span aria-hidden="true">‹</span> Shelf</button><div class="btshow" id="btShow"></div></div></div>
    <div class="btopts"><p class="btsay" id="btSay" role="status"></p><div class="btsteps" role="group" aria-label="Steps">${STEPS.map((s, i) => `<button type="button" data-step="${i}">${s}</button>`).join("")}</div><div id="btOpts"></div><div class="btfoot" id="btFoot"></div></div></div>`;
  q("#btBack").onclick = leave; qa("[data-step]").forEach((b) => b.onclick = () => { kit.tone(600, .06); step(+b.dataset.step); focus(`[data-step="${b.dataset.step}"]`); }); q(".btbench").onkeydown = (e) => { if (e.key === "Escape" && !/^(INPUT)$/.test(e.target.tagName)) { e.preventDefault(); leave(); } };
  toTop(); step(D.now.at); focus(".btsteps [aria-current]");
}
const leave = () => { kit.tone(440, .06); kit.saveNow(); shelf(); hello(pick(SAY.hi), null); focus("#btOn"); };
function step(i) {
  const was = D.now.at; D.now.at = i; ui.sel = null; kit.save(); const c = D.now.c; if (i === 5 && c.w.length) ui.sel = "w" + (c.w.length - 1);
  qa("[data-step]").forEach((b) => { if (+b.dataset.step === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); q(".btbench").classList.toggle("btdrawing", i === 3); q(".btbench").classList.toggle("btclose", i >= BIG);
  pad(); draw(); opts(); hello(SAY[ASK[i]]); if (was !== i) { try { if (q(".btbench").getBoundingClientRect().top < -40) scrollTo(0, 0); } catch (e) {} }
}

// ------------------------------------------------------------------ the bottle on the table: drawn on, tapped and dragged on
const VIEW = () => Q.boxFor(D.now.at >= BIG), itemOf = (s) => s && (s[0] === "t" ? D.now.c.t : D.now.c.w)[+s.slice(1)];
const place = (s) => { const o = itemOf(s); return s[0] === "t" ? {x: o[1], y: o[2], z: o[4], r: o[5], hw: 11.5 * o[4], hh: 11.5 * o[4]} : (([hw, hh]) => ({x: o.x, y: o.y, z: o.z, r: o.r, hw: hw + 3, hh: hh + 2}))(Q.boxOf(o)); };
const put = (s, p) => { const o = itemOf(s); if (s[0] === "t") { o[1] = p.x; o[2] = p.y; o[4] = p.z; o[5] = p.r; } else Object.assign(o, {x: p.x, y: p.y, z: p.z, r: p.r}); }, r1 = (v) => Math.round(v * 10) / 10, hold = (v, a, b) => Math.max(a, Math.min(b, v));
function pad() {
  if (ui.off) ui.off(); const at = D.now.at, s = q("#btShow"), v = VIEW().join(" "); s.className = "btshow" + (at >= BIG ? " btpad" : "");
  s.innerHTML = `<div class="bthold"${at >= BIG ? ` data-hand="${at === 3 ? "Your bottle, to draw on" : at === 4 ? "Your bottle. Stickers go where you tap" : "Your bottle. The words can be moved"}"` : ` role="img" aria-label="Your bottle"`}><div id="btArt"></div><svg class="btover" id="btOver" viewBox="${v}" aria-hidden="true"></svg></div>`; if (at < BIG) return;
  const h = q(".bthold"); let id = null, pts = null, frame = 0, last = null, moved = 0, base = null, grab = null, ch = 0;
  const at2 = (e) => { const r = h.getBoundingClientRect(), [x, y, w, t] = VIEW(); return [x + (e.clientX - r.left) / (r.width || 1) * w, y + (e.clientY - r.top) / (r.height || 1) * t]; };
  const paint = () => { frame = 0; if (!ui || !D.now) return; if (pts && ui.pen !== "rub") { const o = q("#btLive"); if (o) o.innerHTML = Q.lineSvg(ui.pen, ui.ink, ui.w, Q.pathOf(pts), pts.length < 2); } else if (ch) { ch = 0; draw(); } }, soon = () => { if (!frame) frame = requestAnimationFrame(paint); };
  const rubAt = (p) => { const n = Q.rub(D.now.c.i, p[0], p[1], ui.w * .8 + 2); if (n) { if (base) { remember(base); base = null; } D.now.c.i = n; ch = 1; soon(); } };
  h.onpointerdown = (e) => {
    if (id !== null || (e.button > 0)) return; id = e.pointerId; try { h.setPointerCapture(id); } catch (x) {} e.preventDefault(); const p = at2(e), c = D.now.c; last = p; moved = 0;
    if (at === 3) { base = JSON.stringify(c); if (ui.pen === "rub") { pts = [p]; return rubAt(p); } if (Q.inkOf(c) > Q.INKMAX) { id = null; kit.tone(330, .1); hello(SAY.ink); return; } pts = [p.map(r1)]; q("#btOver").innerHTML = `<defs><clipPath id="btClip"><path d="${Q.SHAPES[c.k].d}"/></clipPath></defs><g clip-path="url(#btClip)" id="btLive"></g>`; soon(); return; }
    const s = under(p); if (s) { grab = {s, p, o: place(s), was: JSON.stringify(c)}; if (ui.sel !== s) { ui.sel = s; ring(); opts(); } kit.tone(560, .05); } else if (at === 4) add(ui.stk, p[0], p[1]); else if (ui.sel) { ui.sel = null; ring(); opts(); }
  };
  h.onpointermove = (e) => {
    if (e.pointerId !== id) return; e.preventDefault(); if (grab) { const p = at2(e), dx = p[0] - grab.p[0], dy = p[1] - grab.p[1]; if (!moved && Math.hypot(dx, dy) < 2.5) return; moved = 1; if (!itemOf(grab.s)) return; const [l, r] = Q.SHAPES[D.now.c.k].b; put(grab.s, {...grab.o, x: r1(hold(grab.o.x + dx, l, r)), y: r1(hold(grab.o.y + dy, -152, -4))}); shift(grab.s); return; }
    if (!pts) return; let l = [e]; try { const m = e.getCoalescedEvents && e.getCoalescedEvents(); if (m && m.length) l = m; } catch (x) {} for (const v of l) { const p = at2(v), d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d < 1.5) continue; if (ui.pen === "rub") { const n = Math.max(1, Math.ceil(d / 4)); for (let i = 1; i <= n; i++) rubAt([last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n]); last = p; } else { last = p; pts.push(p.map(r1)); if (pts.length > 900) { up(e); return; } } } soon();
  };
  const up = (e) => {
    if (e.pointerId !== id) return; id = null; if (frame) { cancelAnimationFrame(frame); frame = 0; } if (grab) { const g = grab; grab = null; if (moved) { remember(g.was); kit.save(); draw(); foot(); } return; }
    if (!pts) return; const p = pts; pts = null; if (ui.pen === "rub") { if (ch) { ch = 0; draw(); } if (!base) { kit.save(); kit.tone(300, .06); opts(); } base = null; return; }
    q("#btOver").innerHTML = ""; if (!onBottle(p)) return; const b = base; base = null; remember(b); D.now.c.i.push([ui.pen, ui.ink, ui.w, Q.pack(p)]); kit.save(); draw(); opts();
  };
  h.onpointerup = up; h.onpointercancel = up; h.onlostpointercapture = up; h.oncontextmenu = (e) => e.preventDefault();
  ui.off = () => { if (frame) cancelAnimationFrame(frame); frame = 0; pts = grab = null; id = null; if (ui) ui.off = null; };
}
/* a line that never touched the bottle isn't kept */
let sheet = null;
function onBottle(p) {
  const s = Q.SHAPES[D.now.c.k], [l, r] = s.b; try { sheet = sheet || document.createElement("canvas").getContext("2d"); if (sheet && typeof Path2D !== "undefined") { const d = new Path2D(s.d); sheet.lineWidth = ui.w; return p.some(([x, y]) => sheet.isPointInPath(d, x, y) || sheet.isPointInStroke(d, x, y)); } } catch (e) {}
  return p.some(([x, y]) => x > l - 6 && x < r + 6 && y > -160 && y < 4);
}
/* what's under a finger, the top one first. In Stickers only stickers can be picked up, in Names only words */
function under([x, y]) { const c = D.now.c, k = D.now.at === 4 ? "t" : "w", l = k === "t" ? c.t : c.w; for (let i = l.length - 1; i >= 0; i--) { const s = k + i, p = place(s), a = -p.r * Math.PI / 180, dx = x - p.x, dy = y - p.y, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(u) < Math.max(9, p.hw) && Math.abs(v) < Math.max(9, p.hh)) return s; } return null; }
function draw() { const a = q("#btArt"); if (a) a.innerHTML = Q.pic(D.now.c, {near: D.now.at >= BIG}); ring(); }
function shift(s) { const p = place(s), g = q(`#btArt [data-it="${s}"]`); if (g) g.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.z})`); ring(); }
function ring() { const o = q("#btOver"); if (!o || D.now.at === 3) return; if (!itemOf(ui.sel)) { o.innerHTML = ""; return; } const p = place(ui.sel), a = `x="${r1(-p.hw)}" y="${r1(-p.hh)}" width="${r1(p.hw * 2)}" height="${r1(p.hh * 2)}" rx="4" fill="none"`; o.innerHTML = `<g transform="translate(${p.x} ${p.y}) rotate(${p.r})"><rect ${a} stroke="#fff" stroke-width="2.6"/><rect ${a} stroke="#14245c" stroke-width="1.3" stroke-dasharray="4 3"/></g>`; }

// ------------------------------------------------------------------ changes
const remember = (json) => { ui.back.push(json); if (ui.back.length > 40) ui.back.shift(); };
/* one change: remembered for Undo, saved, drawn, and the keyboard stays where it was */
function did(fn, o = {}) {
  const c = D.now.c, a = document.activeElement, d = a && box.contains(a) && Object.entries(a.dataset || {})[0]; remember(JSON.stringify(c)); fn(c); kit.save(); draw(); opts(); if (!kit.calm && D.now.at < BIG) { const s = q("#btShow"); s.classList.remove("bthop"); void s.offsetWidth; s.classList.add("bthop"); }
  if (o.f !== 0) notes(o.f || [620, 780], .06); if (d) focus(`#btOpts [data-${d[0].replace(/[A-Z]/g, (x) => "-" + x.toLowerCase())}="${String(d[1]).replace(/["\\]/g, "\\$&")}"]`);
}
const undone = () => { if (!ui.back.length) return; D.now.c = Q.tidy(JSON.parse(ui.back.pop())); if (!itemOf(ui.sel)) ui.sel = null; kit.save(); kit.tone(400, .08); draw(); opts(); if (ui.back.length) focus("#btUn"); else focus(".btsteps [aria-current]"); };
function add(id, x, y) {
  const c = D.now.c; ui.stk = id; if (c.t.length >= 30) { kit.tone(330, .1); hello(SAY.lots); return; } const p = x === undefined ? Q.spotFor(c) : [x, y], [l, r] = Q.SHAPES[c.k].b; did((d) => { d.t.push([id, r1(hold(p[0], l, r)), r1(hold(p[1], -152, -4)), ui.col, 1.4, 0]); ui.sel = "t" + (d.t.length - 1); });
}
/* the move buttons do everything a finger can */
function nudge(k) {
  const s = ui.sel; if (!itemOf(s)) return; if (k === "off") { did((c) => { (s[0] === "t" ? c.t : c.w).splice(+s.slice(1), 1); ui.sel = null; }, {f: [440, 330]}); if (s[0] === "w" && D.now.c.w.length) { ui.sel = "w" + (D.now.c.w.length - 1); ring(); opts(); } focus(s[0] === "t" ? `[data-s="${ui.stk}"]` : "#btWord"); return; }
  did((c) => { const p = place(s), [l, r] = Q.SHAPES[c.k].b, most = s[0] === "t" ? 5 : 4, least = s[0] === "t" ? .6 : .4; if (k === "l") p.x -= 5; if (k === "r") p.x += 5; if (k === "u") p.y -= 5; if (k === "d") p.y += 5; if (k === "big") p.z *= 1.18; if (k === "small") p.z /= 1.18; if (k === "tl") p.r -= 15; if (k === "tr") p.r += 15; put(s, {x: r1(hold(p.x, l, r)), y: r1(hold(p.y, -152, -4)), z: Math.round(hold(p.z, least, most) * 100) / 100, r: Math.round(p.r) % 360}); }, {f: [560]});
}
function word(t, b) {
  const c = D.now.c; t = [...t.trim().replace(/\s+/g, " ")].slice(0, Q.TEXTMAX).join(""); if (!t) return focus("#btWord"); if (!kind(t)) { ui.typed = ""; if (q("#btWord")) q("#btWord").value = ""; hello(SAY.kind); return focus("#btWord"); }
  const same = c.w.findIndex((w) => w.t === t && !!w.b === !!b); if (same >= 0) { ui.sel = "w" + same; ring(); opts(); return true; } if (c.w.length >= Q.WORDMAX) { kit.tone(330, .1); hello(SAY.lots); return false; }
  did((d) => { const w = {t, s: ui.ls, c: ui.wc || Q.inkFor(d), l: ui.way, x: 0, y: Q.lineFor(d), z: 1, r: 0, ...(b ? {b: 1} : {})}; w.z = Math.round(Q.fitWord(w, Q.SHAPES[d.k].at[1]) * 100) / 100; d.w.push(w); ui.sel = "w" + (d.w.length - 1); }); ui.typed = ""; hello(SAY.written); return true;
}
function surprise() {
  const at = D.now.at, C = Q.COLS.map((x) => x[0]); if (at === 0) did((c) => { c.k = pick(Q.ORDER.filter((k) => k !== c.k)); }); if (at === 1) did((c) => { c.l = pick(Q.LID_IDS.filter((l) => l !== c.l)); c.lc = pick(C); }); if (at === 2) did((c) => { [c.c, c.c2] = [...C].sort(() => Math.random() - .5); if (Math.random() < .25) c.c2 = "rainbow"; c.p = Math.random() < .75 ? pick(Q.PATTERNS.slice(1)) : ""; c.f = pick(Object.keys(Q.FINISH)); });
  if (at === 4) { ui.col = pick(C.slice(0, 11)); add(pick(Q.STICK_IDS)); } if (at !== 4 || D.now.c.t.length < 30) hello(SAY.wow);
}

// ------------------------------------------------------------------ the choices for each step
const h4 = (t) => `<h4 aria-level="3">${t}</h4>`, nameCol = (c) => (Q.COLS.find((x) => x[0] === c) || [0, "Your own colour"])[1];
const dots = (key, on, name) => `<div class="btdots" role="group" aria-label="${name}">${Q.COLS.map(([c, n]) => `<button type="button" data-${key}="${c}" aria-label="${n}" aria-pressed="${on === c}" style="background:${c}"></button>`).join("")}${key === "c2" ? `<button type="button" class="btbow" data-c2="rainbow" aria-label="Rainbow" aria-pressed="${on === "rainbow"}"></button>` : ""}<label class="btany${/^#/.test(on) && nameCol(on) === "Your own colour" ? " on" : ""}"><span aria-hidden="true">Any</span><input type="color" data-any="${key}" aria-label="Any colour" value="${/^#/.test(on || "") ? on : "#ff8fc6"}"></label></div>`;
const cards = (key, list, on, small = "") => `<div class="btcards ${small}" role="group">${list.map(([id, n, art]) => `<button type="button" data-${key}="${id}" aria-pressed="${on === id}">${art}<span>${n}</span></button>`).join("")}</div>`;
const mover = () => `<div class="btmove" role="group" aria-label="Move it">${Object.entries(MOVE).map(([k, [n, d]]) => `<button type="button" data-mv="${k}">${ic(ln(d, 5.500))}<small>${n}</small></button>`).join("")}</div><div class="btrow"><button type="button" class="btbtn soft btoff" data-mv="off">${ic(ln("M12 12 36 36M36 12 12 36", 5.500))}<span>Take it off</span></button></div>`;
function opts() {
  const {c, at} = D.now, plain = {...c, i: [], t: [], w: []}; let h = "";
  if (at === 0) h = cards("k", Q.ORDER.map((k) => [k, Q.SHAPES[k].n.replace(/ bottle$/, ""), Q.pic({...plain, k, l: "twist"}, {fit: 1})]), c.k, "tall");
  if (at === 1) h = cards("l", Q.LID_IDS.map((l) => [l, Q.LIDS[l][0], Q.lidPic(l, c.lc)]), c.l) + h4("Lid colour") + dots("lc", c.lc, "Lid colour");
  if (at === 2) h = h4("Bottle colour") + dots("c", c.c, "Bottle colour") + `<div class="btcards three" role="group" aria-label="What it's made of">${Object.entries(Q.FINISH).map(([f, n]) => `<button type="button" data-f="${f}" aria-pressed="${c.f === f}">${Q.pic({...plain, k: "classic", l: "twist", p: "", f}, {fit: 1})}<span>${n}</span></button>`).join("")}</div>` + (c.p ? h4("Pattern colour") + dots("c2", c.c2, "Pattern colour") : "") + h4("Pattern") + cards("p", Q.PATTERNS.map((p) => [p, Q.patName(p), Q.patPic(p, c.c, p ? c.c2 : "#ffffff")]), c.p, "small");
  if (at === 3) h = `<div class="btcards pens" role="group" aria-label="Pens">${Object.entries(Q.PENS).map(([p, n]) => `<button type="button" data-pen="${p}" aria-pressed="${ui.pen === p}">${Q.penPic(p, ui.ink)}<span>${n}</span></button>`).join("")}<button type="button" data-pen="rub" aria-pressed="${ui.pen === "rub"}">${IC.rub}<span>Rubber</span></button></div>${ui.pen === "rub" || ui.pen === "bow" ? "" : dots("ink", ui.ink, "Pen colour")}<div class="btwide" role="group" aria-label="How thick">${Q.WIDE.map(([w, n]) => `<button type="button" data-w="${w}" aria-label="${n}" aria-pressed="${ui.w === w}"><i style="width:${w * 1.9 + 3}px;height:${w * 1.9 + 3}px"></i></button>`).join("")}</div><p class="btnote">${ui.pen === "rub" ? "Rub over a line to take it out." : "Draw on your bottle."}</p>${c.i.length ? `<div class="btrow"><button type="button" class="btbtn soft" data-x="wipe"><span>Start the drawing again</span></button></div>` : ""}`;
  if (at === 4) { const s = itemOf(ui.sel); h = (s ? mover() : "") + h4("Sticker colour") + dots("col", s && Q.STICKERS[s[0]][1] ? s[3] : ui.col, "Sticker colour") + h4("Tap one to stick it on") + `<div class="btcards small" role="group" aria-label="Stickers">${Q.STICK_IDS.map((b) => `<button type="button" data-s="${b}" aria-pressed="${ui.stk === b}">${Q.stickPic(b, ui.col)}<span>${Q.STICKERS[b][0]}</span></button>`).join("")}</div><p class="btnote">Tap the bottle to put another one there. Drag one to move it.</p>`; }
  if (at === 5) {
    const s = itemOf(ui.sel), me = String(kit.P && kit.P.name || "").trim(), b = c.w.some((w) => w.b), smp = (o) => Q.wordPic({t: s ? [...s.t].slice(0, 7).join("") : "Abc", s: "bubble", c: "#2f7fe0", l: "flat", x: 0, y: 0, z: 1, r: 0, ...(s ? {s: s.s, c: s.c} : {}), ...o});
    h = `<form class="btform" id="btNameF"><label for="btNm">Name your bottle</label><div><input id="btNm" maxlength="${Q.TEXTMAX}" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="Captain Splash" value="${esc(c.n || "")}"><button type="button" class="btbtn soft" id="btIdea">${IC.dice}<span>Give me an idea</span></button></div></form><div class="btrow"><button type="button" class="btbtn soft" data-x="onit" aria-pressed="${b}"><span>Write it on the bottle</span></button></div>
      <form class="btform" id="btWordF"><label for="btWord">Write your name on it, or any word</label><div><input id="btWord" maxlength="${Q.TEXTMAX}" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(ui.typed || "")}"><button class="btbtn">Put it on</button></div></form>${me && kind(me) && !c.w.some((w) => w.t === me && !w.b) ? `<div class="btrow"><button type="button" class="btbtn soft" data-x="me"><span>Use my name, ${esc([...me].slice(0, Q.TEXTMAX).join(""))}</span></button></div>` : ""}`;
    if (c.w.length > 1) h += h4("Which words?") + `<div class="btchips" role="group" aria-label="Which words?">${c.w.map((w, i) => `<button type="button" data-pick="${i}" aria-pressed="${ui.sel === "w" + i}">${esc(w.t)}</button>`).join("")}</div>`;
    if (s) h += mover() + h4("Letters") + `<div class="btcards words" role="group" aria-label="Letters" style="--on:${c.c}">${Object.entries(Q.LETTERS).map(([k, n]) => `<button type="button" data-ls="${k}" aria-pressed="${s.s === k}">${smp({s: k})}<span>${n}</span></button>`).join("")}</div>` + (/^(bow|gold)$/.test(s.s) ? "" : h4("Letter colour") + dots("wc", s.c, "Letter colour")) + h4("Which way?") + `<div class="btcards words" role="group" aria-label="Which way?" style="--on:${c.c}">${Object.entries(Q.WAYS).map(([k, n]) => `<button type="button" data-way="${k}" aria-pressed="${s.l === k}">${smp({l: k, ...(k === "down" ? {t: [...s.t].slice(0, 3).join("")} : {})})}<span>${n}</span></button>`).join("")}</div>`;
  }
  q("#btOpts").innerHTML = h; wire(); foot();
}
function foot() {
  const at = D.now.at, f = q("#btFoot"), had = document.activeElement && f.contains(document.activeElement) && document.activeElement.id;
  f.innerHTML = `${at < 5 ? `<button type="button" class="btbtn big" id="btNext"><span>${STEPS[at + 1]}</span>${IC.next}</button>` : ""}<button type="button" class="btbtn${at === 5 ? " big" : ""}" id="btDone"><span>${at === 5 ? "Put it on my shelf" : "It's finished"}</span></button>${/^[0124]$/.test(at) ? `<button type="button" class="btbtn soft" id="btWow">${IC.dice}<span>Surprise me</span></button>` : ""}${ui.back.length ? `<button type="button" class="btbtn soft" id="btUn">${IC.undo}<span>Undo</span></button>` : ""}`;
  if (q("#btNext")) q("#btNext").onclick = () => { notes([523, 659]); step(at + 1); focus(".btsteps [aria-current]"); }; q("#btDone").onclick = finish; if (q("#btWow")) q("#btWow").onclick = () => { surprise(); focus("#btWow"); }; if (q("#btUn")) q("#btUn").onclick = undone; if (had) focus("#" + had);
}
function wire() {
  const c = D.now.c, on = (key, fn) => qa(`#btOpts [data-${key}]`).forEach((b) => b.onclick = () => fn(b.dataset[key], b)), again = (key, v) => { opts(); focus(`#btOpts [data-${key}="${v}"]`); }, s = itemOf(ui.sel);
  on("k", (k) => did((x) => { const [l, r] = Q.SHAPES[k].b; x.k = k; x.t.forEach((t) => { t[1] = hold(t[1], l, r); }); x.w.forEach((w) => { w.x = hold(w.x, l, r); const f = Q.fitWord(w, Q.SHAPES[k].at[1]); if (w.z > f) w.z = Math.round(f * 100) / 100; }); })); on("l", (l) => did((x) => { x.l = l; })); on("f", (f) => did((x) => { x.f = f; })); on("p", (p) => did((x) => { x.p = p; if (p && x.c2 === x.c) x.c2 = x.c === "#ffffff" ? "#ff8fc6" : "#ffffff"; }));
  const COL = {lc: (v) => did((x) => { x.lc = v; }), c: (v) => did((x) => { x.c = v; }), c2: (v) => did((x) => { x.c2 = v; }), ink: (v) => { ui.ink = v; kit.tone(620, .07); again("ink", v); }, wc: (v) => { ui.wc = v; did((x) => { const w = x.w[+ui.sel.slice(1)]; if (w) w.c = v; }); }, col: (v) => { ui.col = v; if (s && ui.sel[0] === "t" && Q.STICKERS[s[0]][1]) did((x) => { x.t[+ui.sel.slice(1)][3] = v; }); else { kit.tone(620, .07); again("col", v); } }}; for (const k in COL) on(k, COL[k]);
  qa("#btOpts [data-any]").forEach((i) => i.onchange = () => COL[i.dataset.any](i.value.toLowerCase()));
  on("pen", (p) => { ui.pen = p; kit.tone(620, .07); again("pen", p); }); on("w", (w) => { ui.w = +w; kit.tone(420 + 20 * w, .07); again("w", w); }); on("s", (id) => add(id)); on("mv", nudge); on("pick", (i) => { ui.sel = "w" + i; kit.tone(560, .06); ring(); again("pick", i); });
  on("ls", (v) => { ui.ls = v; did((x) => { x.w[+ui.sel.slice(1)].s = v; }); }); on("way", (v) => { ui.way = v; did((x) => { const w = x.w[+ui.sel.slice(1)]; w.l = v; w.z = Math.round(Q.fitWord(w, Q.SHAPES[x.k].at[1]) * 100) / 100; }); });
  on("x", (x) => { if (x === "wipe") { did((d) => { d.i = []; }, {f: [440, 330]}); focus('[data-pen="pen"]'); } if (x === "me") { word(String(kit.P.name)); focus("[data-ls]"); } if (x === "onit") { const i = c.w.findIndex((w) => w.b); if (i >= 0) { did((d) => { d.w.splice(i, 1); ui.sel = d.w.length ? "w" + (d.w.length - 1) : null; }, {f: [440, 330]}); ring(); } else if (c.n) { word(c.n, 1); focus('[data-x="onit"]'); } else { hello(SAY.name); focus("#btNm"); } } });
  const nm = q("#btNm"); if (!nm) return; let first = 1; const named = () => { const n = [...nm.value.trim().replace(/\s+/g, " ")].slice(0, Q.TEXTMAX).join(""), i = c.w.findIndex((w) => w.b), ok = !n || kind(n); ui.bad = !ok; if (first) { first = 0; remember(JSON.stringify(c)); foot(); } if (n && ok) c.n = n; else delete c.n; if (i >= 0) { if (c.n) { c.w[i].t = n; c.w[i].z = Math.round(Q.fitWord(c.w[i], Q.SHAPES[c.k].at[1]) * 100) / 100; } else { c.w.splice(i, 1); ui.sel = null; } draw(); } kit.save(); return i >= 0; };
  nm.oninput = named; q("#btNameF").onsubmit = (e) => { e.preventDefault(); if (ui.bad) { nm.value = ""; named(); hello(SAY.kind); return; } if (c.n) { notes([620, 780]); hello(SAY.written); } opts(); focus("#btNm"); }; nm.onblur = () => { if (ui && ui.bad && nm.isConnected) { nm.value = ""; named(); hello(SAY.kind); } };
  q("#btIdea").onclick = () => { nm.value = pick(IDEAS.filter((n) => n !== c.n)); named(); notes([620, 780]); opts(); focus("#btIdea"); }; q("#btWord").oninput = () => { ui.typed = q("#btWord").value; }; q("#btWordF").onsubmit = (e) => { e.preventDefault(); word(q("#btWord").value); focus("#btWord"); };
}
function finish() {
  const n = D.now, c = n.c; if (c.n && !kind(c.n)) { delete c.n; opts(); hello(SAY.kind); return; } const put = Q.tidy(c); let i = 0;
  if (Number.isInteger(n.of) && D.shelf[n.of]) D.shelf[i = n.of] = put; else { if (D.shelf.length >= Q.MAX) { const j = D.shelf.findIndex((x) => x.x); if (j < 0) { kit.tone(330, .1); hello(SAY.full); return; } D.shelf.splice(j, 1); } D.shelf.unshift(put); }
  delete D.now; ui.back = []; kit.saveNow(); keepPics(); look(i, true); focus("#bDrink");
}
