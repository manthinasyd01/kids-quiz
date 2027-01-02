/* Puff's Bakery: the child is the baker. This file sits inside its place in My World, holds the 3D stage, the buttons and the voice, and swaps between the shop and the kitchen.
   Free play: everything is open from the start, nothing is counted, nothing burns and nothing runs out. */
import {T, makeSounds, Bits, RAINBOW, release} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {forget, pick, rand} from "../cooking/make.js";
import {clear} from "./clay.js";
import {make, bin, clearBits, tidy, fresh, sprinkleOn, KINDS, bitGeo, bitMat} from "./bakes.js";
import {Shop} from "./shop.js";
import {Bench} from "./bench.js";
const PLACES = {shop: Shop, bench: Bench}, MAX = 24;
const el = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === "button") e.type = "button"; return e; };
const line = (d, w = 3.4) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = {back: line("M15 5l-7 7 7 7"), next: line("M5 12h13M12 5l7 7-7 7"), left: line("M15 5l-7 7 7 7", 4), right: line("M9 5l7 7-7 7", 4), undo: line("M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3", 3), turn: line("M20 12a8 8 0 1 1-2.600-5.900M20 3v5h-5", 3), close: line("M6 6l12 12M18 6 6 18"), plus: line("M12 5v14M5 12h14", 4)};
const HAND = `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 27V8a4.500 4.500 0 0 1 9 0v15l11.500 2.600a6 6 0 0 1 4.600 6.500l-1.300 11.400A9 9 0 0 1 31.900 51.500H24a10 10 0 0 1-7.700-3.600L6.200 35.700a4.300 4.300 0 0 1 6-6.100Z" fill="#fff" stroke="#1d2340" stroke-width="3" stroke-linejoin="round"/><path d="M26 25v6M32 26.500v5" stroke="#1d2340" stroke-width="2.600" stroke-linecap="round"/></svg>`;
export {ICON};
const PUFF = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="29" y="2" width="8" height="9" rx="2" fill="#fff8ea" stroke="#1d2340" stroke-width="1.500"/><rect x="4" y="8" width="40" height="37" rx="10" fill="#e23b4a"/><ellipse cx="16.500" cy="19" rx="5" ry="6" fill="#fff"/><ellipse cx="31.500" cy="19" rx="5" ry="6" fill="#fff"/><ellipse cx="17" cy="20" rx="3" ry="4" fill="#2b2340"/><ellipse cx="31" cy="20" rx="3" ry="4" fill="#2b2340"/><circle cx="18" cy="18.500" r="1.200" fill="#fff"/><circle cx="32" cy="18.500" r="1.200" fill="#fff"/><rect x="11" y="29" width="26" height="12" rx="4" fill="#fff8ea"/><path d="M16 32q8 4.500 16 0" fill="none" stroke="#e0a010" stroke-width="2.200" stroke-linecap="round"/><rect x="15" y="35.500" width="18" height="3" rx="1.500" fill="#ff9440"/></svg>`;

let now = null;
const style = () => { if (document.getElementById("bkCss")) return Promise.resolve(); return new Promise((res) => { const l = document.createElement("link"); l.id = "bkCss"; l.rel = "stylesheet"; l.href = new URL("bakery.css", import.meta.url).href; l.onload = () => res(); l.onerror = () => { l.remove(); res(); }; document.head.append(l); setTimeout(res, 4000); }); };
export function close() { const g = now; now = null; if (g) g.end(); }
if (typeof window !== "undefined") window.KQBakery = {close};
export async function open(box, kit) {
  close(); await style(); if (!box.isConnected || (kit.alive && !kit.alive())) return null;
  const S = kit.S, col = (c, d) => /^#[0-9a-f]{6}$/i.test(c || "") ? c : d; S.bakery = S.bakery && typeof S.bakery === "object" && !Array.isArray(S.bakery) ? S.bakery : {}; const D = S.bakery; { const n = D.now, c = n && typeof n === "object" ? tidy(n.card, true) : null; if (c) D.now = {card: c, i: Number.isInteger(n.i) ? Math.max(0, Math.min(4, n.i)) : 0, baked: !!n.baked, ...(Number.isInteger(n.at) ? {at: n.at} : {})}; else delete D.now; } D.shelf = Array.isArray(D.shelf) ? D.shelf.map(tidy).filter(Boolean).slice(0, MAX) : null; let ctx = null;
  const char = (c) => ({...c, name: String(c.name || "").trim() || "Your friend", c: col(c.c, "#fbe0c8"), oc: col(c.oc, "#ffc531"), hc: col(c.hc, "#ff7ab8"), m: ["smile", "grin", "oh", "tongue", "cat"].includes(c.m) ? c.m : "smile"});
  const audio = () => { if (S.settings && S.settings.sounds === false) return null; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; } catch (e) { return null; } };
  const g = now = begin({box, data: D, pics: kit.pics || (() => {}), wants: kit.wants || (() => false), say: (t) => kit.speak(t), face: (c) => { try { return kit.charSvg ? kit.charSvg(c, "face") : ""; } catch (e) { return ""; } }, tone: kit.tone, audio, save: () => kit.save(), chars: (kit.chars() || []).map(char), friends: (kit.friends || []).map(char), people: () => [...(S.cook && Array.isArray(S.cook.people) ? S.cook.people : []), ...(Array.isArray(S.people) ? S.people : [])], calm: kit.calm, alive: kit.alive});
  const end = g.end; g.end = () => { end(); if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } if (now === g) now = null; }; return g;
}
/* what is on the shelf the first time the shop opens, so there is something to give */
function starters() {
  const ringOf = (n, r, f, a0 = 0) => Array.from({length: n}, (_, i) => [f(i), Math.cos(a0 + i / n * 6.283) * r, Math.sin(a0 + i / n * 6.283) * r, i]), C = (k, o) => ({...fresh(k), ...o});
  return [sprinkleOn(C("cake", {f: ["straw"], i: 0, n: 2}), [...ringOf(8, .95, (i) => i % 2 ? "berry" : "cream", .39), ["berry", 0, 0]]), sprinkleOn(C("donut", {i: 1}), ringOf(7, .64, () => "spr")),
    C("bread", {s: "hedgehog", f: ["brown"]}), C("cookie", {c: [["star", 0, 0, 0, 4], ["heart", .86, 0, 0, 1], ["cat", .43, .745, 0, 3], ["star", -.43, .745, 0, 7], ["heart", -.86, 0, 0, 2], ["cat", -.43, -.745, 0, -1], ["star", .43, -.745, 0, 0]]}),
    sprinkleOn(C("cup", {f: ["choc"], c: 1, i: 6}), [["cherry", 0, 0], ["spr", .35, .3], ["spr", -.35, .25], ["spr", 0, .5]]), C("pie", {r: ["cherry"]}), C("bread", {s: "plait"}), C("bread", {s: "croissant"})];
}
function begin(api) {
  const g = {api, data: api.data, calm: !!api.calm, tw: [], place: null, over: false, ICON, trash: []};
  const root = g.root = el("div", "bk"); root.setAttribute("role", "group"); root.setAttribute("aria-label", "Puff's Bakery");
  const view = el("div", "bk-view"), top = el("div", "bk-top"), bBack = el("button", "bk-round", ICON.back), bSay = el("button", "bk-say", `<span class="bk-face"></span><span class="bk-words"></span><img class="bk-want" alt="" hidden>`), chip = el("button", "bk-chip"), steps = el("div", "bk-steps"), tabs = el("div", "bk-tabs"), low = el("div", "bk-low"), tray = el("div", "bk-tray"), bNext = el("button", "bk-round bk-next", ICON.next), mid = el("div", "bk-mid"), pop = el("div", "bk-pop"), hand = el("div", "bk-hand", `${HAND}<b></b>`), sL = el("button", "bk-round bk-side l", ICON.left), sR = el("button", "bk-round bk-side r", ICON.right), spots = el("div", "bk-spots"), live = el("div", "bk-quiet"); live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); steps.setAttribute("role", "group"); steps.setAttribute("aria-label", "Steps"); tray.setAttribute("role", "group"); tray.setAttribute("aria-label", "Things to choose"); spots.setAttribute("role", "group"); spots.setAttribute("aria-label", "In the shop");
  bBack.setAttribute("aria-label", "Back to the shop"); bNext.setAttribute("aria-label", "Next step"); sL.setAttribute("aria-label", "Earlier bakes"); sR.setAttribute("aria-label", "More bakes"); hand.setAttribute("aria-hidden", "true"); pop.setAttribute("aria-hidden", "true"); for (const e of [hand, pop, mid, chip, tabs, sL, sR, steps]) e.hidden = true;
  const row = el("div", "bk-row"); row.append(tray, bNext); low.append(tabs, row); top.append(bBack, bSay, chip, steps); root.append(view, top, spots, sL, sR, low, mid, pop, hand, live); view.setAttribute("aria-hidden", "true");
  /* keyboards and switches: after a press rebuilds the buttons, the focus goes on to the new ones */
  let keyed = false; const onKey = (e) => { keyed = true; g.idle = 0; if (e.key === "Escape" && !mid.hidden) { e.preventDefault(); g.shut && g.shut(); } }, onTouch = () => { keyed = false; }; root.addEventListener("keydown", onKey, true); root.addEventListener("pointerdown", onTouch, true);
  g.refocus = (e) => { if (keyed && e && root.isConnected) try { e.focus({preventScroll: false}); } catch (x) {} }; api.box.innerHTML = ""; api.box.append(root);
  const sorry = () => { if (g.stage) { try { g.stage.end(); } catch (e) {} g.stage = null; } g.end(true); api.box.append(root); root.innerHTML = `<div class="bk-sorry"><span class="bk-face">${PUFF}</span><h2>The bakery can't open just now</h2><p>This device couldn't draw the 3D bakery. Everything else still works, and you can try again later.</p></div>`; };
  const fit = () => { const t = Math.max(0, root.getBoundingClientRect().top + (window.scrollY || 0)), nav = document.getElementById("tabs"), u = nav ? nav.getBoundingClientRect().height + 26 : 16, h = Math.max(430, Math.round((window.innerHeight || 800) - t - u)); if (g.tall !== h) { g.tall = h; root.style.height = h + "px"; } };
  g.end = () => { if (g.over) return; try { g.place && g.place.keep && g.place.keep(); } catch (e) {} g.over = true; removeEventListener("resize", resize); if (g.snd) g.snd.release(); if (g.ro) g.ro.disconnect(); try { g.place && g.place.end(); } catch (e) {} forget(); clearBits(); clear(); g.trash.forEach((m) => m.dispose()); g.trash = []; if (g.stage) { try { g.stage.end(); } catch (e) {} } root.remove(); };
  if (!canDo3D()) { sorry(); return g; }
  try { g.stage = new Stage(view, {calm: g.calm, onLost: sorry}); } catch (e) { sorry(); return g; }
  const st = g.stage, snd = g.snd = makeSounds(api); st.r.localClippingEnabled = true; g.cam = st.camera = new T.PerspectiveCamera(32, 1, .1, 120); g.eye = new T.Vector3(0, 3, 12); g.at = new T.Vector3(); g.speed = 4.5;
  if (!g.data.shelf) { g.data.shelf = starters().map((c) => ({...c, x: 1})); api.save(); }

  /* ---- words. who: {face, want} puts somebody else in the bubble */
  let last = "", spokeAt = 0, popT = 0;
  g.say = (text, who) => { last = who && who.spoken || text; live.textContent = text; bSay.setAttribute("aria-label", text + " Hear it again"); bSay.querySelector(".bk-words").textContent = text; bSay.querySelector(".bk-face").innerHTML = who && who.face || PUFF; const w = bSay.querySelector(".bk-want"); w.hidden = !(who && who.want); if (who && who.want) w.src = who.want; pop.hidden = true; spokeAt = performance.now(); api.say(last); resize(); };
  /* spoken: a fixed line to say instead, when the words on the screen have a name in them */
  g.word = (text, quiet, spoken) => { spokeAt = performance.now(); api.say(spoken || text); live.textContent = text; if (quiet) return; pop.textContent = text; pop.hidden = false; pop.classList.remove("in"); void pop.offsetWidth; pop.classList.add("in"); popT = 1.6; };
  bSay.onclick = () => { snd.tap(); if (last) api.say(last); g.idle = 0; g.point(); };
  /* who is waiting, while you bake for them */
  g.chip = (o) => { chip.hidden = !o; if (!o) return; chip.innerHTML = `<span class="bk-face">${o.face}</span><img alt="" src="${o.want}" draggable="false">`; chip.setAttribute("aria-label", o.words); chip.onclick = () => { snd.tap(); spokeAt = performance.now(); g.word(o.words, false, o.line); }; };
  /* ---- the tray. item: {id, label, icon | colour | text | svg, on, big, tap()} */
  g.tray = (items, o = {}) => {
    const at = document.activeElement, was = tabs.contains(at) ? "tabs" : root.contains(at) || at === document.body ? "tray" : "", tabAt = was === "tabs" ? [...tabs.children].indexOf(at) : -1;
    tray.innerHTML = ""; tray.hidden = !items.length; g.items = items; tray.scrollLeft = 0; hand.hidden = true;
    for (const it of items) {
      if (it.gap) { tray.append(el("span", "bk-gap")); continue; }
      const b = it.b = el("button", "bk-item" + (it.colour ? " sw" : "") + (it.text ? " tx" : "") + (it.big ? " big" : ""), it.colour ? `<i style="background:${it.colour === "rainbow" ? "conic-gradient(#ff5c7a,#ff9a3d,#ffd23f,#3ccf7e,#2fa8ee,#8a63ff,#ff5c7a)" : it.colour}"></i><b></b>` : it.text ? "<b></b>" : `${it.svg || `<img alt="" src="${it.icon}" draggable="false">`}<b></b>`);
      b.querySelector("b").textContent = it.text || it.label; b.setAttribute("aria-label", it.aria || it.label); if (it.on !== undefined) b.setAttribute("aria-pressed", String(!!it.on)); b.onclick = () => { g.idle = 0; hand.hidden = true; it.tap(); }; tray.append(b);
    }
    bNext.hidden = !o.next; if (o.next) bNext.onclick = () => { snd.tap(); g.idle = 0; o.next(); }; low.hidden = !items.length && !o.next; bNext.classList.remove("glow"); tabs.hidden = !o.tabs;
    if (o.tabs) { tabs.innerHTML = ""; for (const t of o.tabs) { const b = t.b = el("button", "bk-tab", (t.svg || "") + "<b></b>"); b.querySelector("b").textContent = t.label; if (t.on !== undefined) b.setAttribute("aria-pressed", String(!!t.on)); b.onclick = () => { snd.tap(); g.idle = 0; t.tap(); }; tabs.append(b); } } resize();
    if (was) g.refocus(was === "tabs" && !tabs.hidden && tabs.children[tabAt] || tray.querySelector("button") || (bNext.hidden ? null : bNext));
  };
  g.pressed = (id, on = true) => { for (const it of g.items || []) if (it.b && it.on !== undefined) it.b.setAttribute("aria-pressed", String(Array.isArray(id) ? id.includes(it.id) : it.id === id && on)); };
  g.glow = () => bNext.classList.add("glow"); g.glowing = () => bNext.classList.contains("glow");
  /* the things in the picture that can be pressed, as real buttons lying over them. list: {label, at: Vector3, r, tap()} */
  let marks = []; g.spots = (list) => { const at = document.activeElement, i = [...spots.children].indexOf(at); spots.innerHTML = ""; marks = list || []; for (const m of marks) { const b = m.b = el("button", "bk-spot"); b.setAttribute("aria-label", m.label); b.onclick = () => { g.idle = 0; m.tap(); }; spots.append(b); } spots.hidden = !marks.length; layMarks(); if (i >= 0) g.refocus(spots.children[Math.min(i, marks.length - 1)]); };
  const layMarks = () => { if (!marks.length || !g.eyeTo) return; const c = g.cam, p0 = c.position.clone(), q0 = c.quaternion.clone(); c.position.copy(g.eyeTo); c.lookAt(g.atTo); c.updateMatrixWorld(); for (const m of marks) { const p = g.project(m.at), e = g.project(m.at.clone().add(new T.Vector3(m.r || .8, 0, 0))), w = Math.max(60, 2 * Math.abs(e.x - p.x)); m.b.style.cssText = `left:${(p.x - w / 2).toFixed(1)}px;top:${(p.y - w / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${w.toFixed(1)}px`; } c.position.copy(p0); c.quaternion.copy(q0); c.updateMatrixWorld(); };
  g.sides = (l, r) => { sL.hidden = !l; sR.hidden = !r; sL.onclick = () => { snd.tap(); l(); }; sR.onclick = () => { snd.tap(); r(); }; };
  g.steps = (list, i, go) => { steps.innerHTML = ""; steps.hidden = !list.length; list.forEach((s, k) => { const b = el("button", "bk-step", `<img alt="" src="${s.icon}" draggable="false">`); b.setAttribute("aria-label", `${k + 1}: ${s.label}`); if (k === i) b.setAttribute("aria-current", "step"); b.onclick = () => { snd.tap(); g.idle = 0; go(k); }; steps.append(b); }); };
  g.mid = (html) => { mid.innerHTML = html || ""; mid.hidden = !html; for (const e of [top, spots, low, sL, sR]) e.inert = !!html; return mid; };
  g.icon = (key, mk, rot, n) => st.icon(key, mk, rot || [.5, -.35, 0], n || 128);
  /* a picture of a bake from its card */
  g.pic = (card, key) => { const c = {...fresh(card.k), ...card}, tilt = {cake: .4, cup: .3, cookie: 1.0, bread: .7, donut: .85, pie: .85}[c.k]; return g.icon("bk" + (key || JSON.stringify(c)), () => { const m = make(c, {small: true, bare: ["cookie", "donut", "bread"].includes(c.k), lid: true, raw: false}); g.trash.push(...m.mine); if (m.pen) g.trash.push(m.pen.m.material); return m; }, [tilt, -.35 * (c.k !== "cookie"), 0], 144); };
  g.bitPic = (id) => g.icon("bt" + id, () => new T.Mesh(bitGeo(id).clone(), bitMat()), [.55, .3, 0], 110);

  /* ---- camera and time */
  g.view = (look, dir, need, cut) => { g.shot = [look, dir, need]; aimCam(cut); };
  function aimCam(cut) { if (!g.shot) return; const v = st.frame(g.cam, ...g.shot); g.eyeTo = v.pos; g.atTo = v.look; if (cut || !g.eyeSet) { g.eye.copy(v.pos); g.at.copy(v.look); g.eyeSet = true; } }
  function resize() { if (g.over || !g.stage) return; fit(); st.size(); const a = root.getBoundingClientRect(), t = top.getBoundingClientRect(), l = low.hidden ? null : low.getBoundingClientRect(), y = Math.max(0, t.bottom - a.top), h = (l ? l.top - a.top : st.H - 12) - y; pop.style.top = y + 10 + "px"; mid.style.paddingTop = y + 10 + "px"; st.free = {x: 0, y, w: st.W, h: Math.max(st.H * .3, h || st.H)}; if (g.place && g.place.shape) g.place.shape(); aimCam(); layMarks(); }
  addEventListener("resize", resize); if (window.ResizeObserver) { g.ro = new ResizeObserver(() => resize()); g.ro.observe(view); g.ro.observe(low); g.ro.observe(top); }
  g.after = (s, fn) => { const k = {t: -s, d: 0, done: fn}; g.tw.push(k); return k; };
  g.tween = (s, fn, done, wait = 0) => { if (g.calm) { s = s > 2 ? 1.6 : .01; wait = Math.min(wait, .3); } const k = {t: -wait, d: s, fn, done}; g.tw.push(k); return k; };
  g.burst = (p, n = 16, cols = RAINBOW, o = {}) => { const b = g.bits; if (!b) return; for (let i = 0; i < (g.calm ? n / 3 : n); i++) { const a = rand(0, 6.28), s = rand(.4, 1) * (o.v || 2.6); b.add({x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * s * .7, vy: rand(.4, 1) * (o.up ?? 3.2), vz: Math.sin(a) * s * .5, g: o.g ?? -7, s: rand(.6, 1.2) * (o.s || .06), life: rand(.6, 1.1) * (o.life || 1), c: pick(cols), spin: 6, drag: o.drag || 0}); } };
  g.steam = (p, n = 3, s = .14, c = "#ffffff") => { for (let i = 0; i < n; i++) g.puffs.add({x: p.x + rand(-.25, .25), y: p.y, z: p.z + rand(-.1, .1), vx: rand(-.15, .15), vy: rand(.6, 1.1), g: 0, s: s * rand(.7, 1.4), life: 1.2, c}); };
  g.project = (v) => { const p = v.clone().project(g.cam); return {x: (p.x + 1) / 2 * st.W, y: (1 - p.y) / 2 * st.H}; };
  g.save = () => api.save(); g.MAX = MAX;

  /* ---- a friendly finger shows what to try when nothing has happened for a while */
  g.idle = 0; let lastTip = "", tipAt = 0;
  g.point = () => { const h = mid.hidden && g.place && g.place.hint && g.place.hint(); hand.hidden = !h; if (!h) return; const r = root.getBoundingClientRect(); let p; if (h.isVector3) p = g.project(h); else { const q = (h === "next" ? bNext : h.b).getBoundingClientRect(), v = tray.getBoundingClientRect(); p = {x: Math.min(q.left + q.width / 2, h === "next" ? 1e9 : v.right - 20) - r.left, y: q.top - r.top + q.height * .55}; } hand.style.left = p.x + "px"; hand.style.top = p.y + "px"; const t = h === "next" ? "Tap the green arrow" : g.place.tip ? g.place.tip() || "" : "", w = hand.querySelector("b"); w.textContent = t; w.hidden = !t; hand.classList.toggle("left", p.x > r.width * .58); if (t && t !== lastTip && performance.now() - spokeAt > 5200) { lastTip = t; spokeAt = performance.now(); api.say(t); } };

  /* ---- touch */
  const spot = (e) => { const b = view.getBoundingClientRect(); return {x: e.clientX - b.left, y: e.clientY - b.top}; }; let finger = null;
  view.addEventListener("pointerdown", (e) => { if (finger !== null) return; finger = e.pointerId; try { view.setPointerCapture(e.pointerId); } catch (x) {} g.idle = 0; hand.hidden = true; const p = spot(e); g.place && g.place.down && g.place.down(p.x, p.y); });
  view.addEventListener("pointermove", (e) => { if (e.pointerId !== finger) return; g.idle = 0; const p = spot(e); g.place && g.place.move && g.place.move(p.x, p.y); });
  const lift = (e) => { if (e.pointerId !== finger) return; finger = null; const p = spot(e); g.place && g.place.up && g.place.up(p.x, p.y); };
  view.addEventListener("pointerup", lift); view.addEventListener("pointercancel", lift);
  g.hit = (x, y, groups) => { const h = st.hit(x, y, groups.filter((o) => o && o.visible)); if (!h) return null; let o = h.object; while (o && !groups.includes(o)) o = o.parent; return o ? {o, p: h.point, face: h.face, mesh: h.object} : null; };
  g.floor = (x, y, h) => { const r = st.aim(x, y).ray, t = (h - r.origin.y) / r.direction.y; return t > 0 ? r.origin.clone().addScaledVector(r.direction, t) : null; };

  /* ---- going somewhere */
  g.go = (name, arg) => {
    const old = g.place; snd.release(); hand.hidden = pop.hidden = true; lastTip = ""; g.mid(""); g.spots([]); g.sides(); g.tw = []; g.eyeSet = false; g.speed = 4.5; finger = null; g.chip(null); if (old) { if (old.keep) old.keep(); old.end(); }
    root.dataset.place = name; bBack.hidden = name === "shop"; g.steps([]); const p = g.place = new PLACES[name](g, arg); st.scene = p.scene;
    g.bits = new Bits(p.scene, new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({color: "#ffffff", roughness: .5}), 200); g.puffs = new Bits(p.scene, new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({color: "#ffffff", roughness: 1, transparent: true, opacity: .55, depthWrite: false}), 60); g.bits.m.castShadow = false;
    resize(); p.start(arg); resize(); aimCam(true); g.idle = 0;
  };
  g.wipe = (scene) => { scene.traverse((o) => { if (o.isLight && o.dispose) o.dispose(); }); scene.traverse((o) => { if (o.geometry && o.geometry.keep) o.geometry = new T.BufferGeometry(); }); release(scene); };
  bBack.onclick = () => { snd.tap(); if (g.place.back && g.place.back()) return; g.go("shop"); };
  resize();
  st.start((dt) => {
    if (!root.isConnected || (api.alive && !api.alive())) return close();
    for (const k of [...g.tw]) { if (!g.tw.includes(k)) continue; k.t += dt; if (k.t < 0) continue; if (k.d) { const q = Math.min(1, k.t / k.d); let bad = false; if (k.fn) try { k.fn(q); } catch (e) { bad = true; setTimeout(() => { throw e; }); } if (q < 1 && !bad) continue; } const i = g.tw.indexOf(k); if (i >= 0) g.tw.splice(i, 1); k.done && k.done(); if (g.over) return; }
    g.place.step(dt); g.bits.step(dt); g.puffs.step(dt); const f = g.calm ? 1 : 1 - Math.exp(-dt * g.speed); if (g.eyeTo) { g.eye.lerp(g.eyeTo, f); g.at.lerp(g.atTo, f); } g.cam.position.copy(g.eye); g.cam.lookAt(g.at);
    g.idle += dt; if (popT > 0 && (popT -= dt) <= 0) pop.hidden = true; if (g.idle > 4.5 && finger === null) { tipAt -= dt; if (hand.hidden || tipAt <= 0) { tipAt = 1.8; g.point(); } }
  });
  g.go("shop"); return g;
}
