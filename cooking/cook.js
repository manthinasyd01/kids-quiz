/* The Wobbly Fork: a restaurant where the child is the cook, and a carnival behind it. This file sits inside its place in My World, holds the 3D stage, the buttons and the voice, and swaps between places.
   Free play: every stage is open from the start, nothing is counted against you, and Next is always there. */
import {T, makeSounds, Bits, ball, mat, RAINBOW, release} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {forget, pick, rand, paper} from "./make.js";
import {Menu} from "./menu.js";
import {Burger} from "./burger.js";
import {Chicken} from "./chicken.js";
import {Pizza} from "./pizza.js";
import {Carnival} from "./carnival.js";
import {PersonMaker} from "./person.js";
import {Cake} from "./cake.js";
import {Diner, keepPics} from "./diner.js";
import {Drinks} from "./drinks.js";
import {Tables} from "./tables.js";
import {Buffet} from "./buffet.js";
const PLACES = {menu: Menu, diner: Diner, drinks: Drinks, tables: Tables, buffet: Buffet, burger: Burger, chicken: Chicken, pizza: Pizza, carnival: Carnival, person: PersonMaker, cake: Cake};
const el = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === "button") e.type = "button"; return e; };
const ICON = {back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`};

/* api: name, uni (Ira's picture), save {} kept with the player, saveNow(), say(text), tone(), audio(), chars [], friends [], exit() */
let now = null;
const style = () => { if (document.getElementById("ckCss")) return Promise.resolve(); return new Promise((res) => { const l = document.createElement("link"); l.id = "ckCss"; l.rel = "stylesheet"; l.href = new URL("cook.css", import.meta.url).href; l.onload = () => res(); l.onerror = () => { l.remove(); res(); }; document.head.append(l); setTimeout(res, 4000); }); };
export function close() { const g = now; now = null; if (g) g.end(); }
/* how My World opens it: box is an empty element, kit is what the page lets a place use (see worldKit in index.html) */
export async function open(box, kit) {
  close(); await style(); if (!box.isConnected || (kit.alive && !kit.alive())) return null; const S = kit.S, col = (c, d) => /^#[0-9a-f]{6}$/i.test(c || "") ? c : d; S.cook = S.cook && typeof S.cook === "object" ? S.cook : {}; S.cook.made = Array.isArray(S.cook.made) ? S.cook.made.filter((m) => m && m.name && m.shape && Array.isArray(m.tops)).slice(-40) : []; let ctx = null;
  const tidy = (c) => ({...c, name: String(c.name || "").trim() || "Your friend", c: col(c.c, "#fbe0c8"), oc: col(c.oc, "#ffc531"), hc: col(c.hc, "#ff7ab8"), m: ["smile", "grin", "oh", "tongue", "cat"].includes(c.m) ? c.m : "smile"});
  const audio = () => { if (S.settings && S.settings.sounds === false) return null; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; } catch (e) { return null; } };
  const g = now = begin({box, pics: kit.pics, data: S.cook, uni: kit.uni || (kit.charSvg ? kit.charSvg((kit.friends || []).find((f) => f.t === "unicorn") || kit.friends[0], "face") : ""), say: (t) => kit.speak(t, .8), face: (c) => { try { return kit.charSvg ? kit.charSvg(c, "face") : ""; } catch (e) { return ""; } }, tone: kit.tone, audio, saveNow: () => kit.save(), chars: (kit.chars() || []).map(tidy), friends: (kit.friends || []).map(tidy), people: () => Array.isArray(S.people) ? S.people : [], calm: kit.calm, alive: kit.alive, start: "menu"});
  const end = g.end; g.end = () => { end(); if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } if (now === g) now = null; }; return g;
}
if (typeof window !== "undefined") window.KQCook = {close};
function begin(api) {
  const g = {api, data: api.data, calm: !!api.calm, tw: [], place: null, over: false, busyUntil: 0};
  const root = g.root = el("div", "ck"); root.setAttribute("role", "group"); root.setAttribute("aria-label", "The Wobbly Fork restaurant");
  const view = el("div", "ck-view"), top = el("div", "ck-top"), bBack = el("button", "ck-round ck-back", ICON.back), bSay = el("button", "ck-say", `<span class="ck-uni">${api.uni || ""}</span><span class="ck-words" aria-live="polite"></span>`),
    bHelp = el("button", "ck-round ck-help", `<span aria-hidden="true">👆</span><b>Helper</b>`), card = el("div", "ck-card1"), pop = el("div", "ck-pop"),
    steps = el("div", "ck-steps"), low = el("div", "ck-low"), tray = el("div", "ck-tray"), bNext = el("button", "ck-round ck-next", ICON.next), mid = el("div", "ck-mid"), hand = el("div", "ck-hand", `<span>👆</span><b></b>`), ghost = el("div", "ck-ghost");
  bBack.setAttribute("aria-label", "Back"); bNext.setAttribute("aria-label", "Next step"); bSay.title = "Say it again"; hand.setAttribute("aria-hidden", "true"); ghost.hidden = hand.hidden = true;
  pop.hidden = card.hidden = true; pop.setAttribute("aria-hidden", "true"); top.append(bBack, bSay, bHelp, steps); low.append(tray, bNext); root.append(view, card, mid, top, low, pop, hand); api.box.innerHTML = ""; api.box.append(root); document.body.append(ghost);
  const sorry = () => { if (g.stage) { try { g.stage.end(); } catch (e) {} g.stage = null; } root.classList.add("ck-none"); mid.innerHTML = `<div class="ck-sorry"><span class="ck-uni big">${api.uni || ""}</span><h2>The kitchen can't open just now</h2><p>This device couldn't draw the 3D kitchen. Everything else still works, and you can try the kitchen again later.</p></div>`; top.querySelector(".ck-say").hidden = true; steps.innerHTML = tray.innerHTML = ""; low.hidden = true; mid.hidden = false; bBack.hidden = true; fit(); };
  bBack.onclick = () => { if (!g.place || g.place.back && g.place.back()) return; g.snd.tap(); g.go("menu"); };
  /* as tall as the screen allows between the page's own top and its three tabs */
  const fit = () => { const t = Math.max(0, root.getBoundingClientRect().top + (window.scrollY || 0)), tabs = document.getElementById("tabs"), u = tabs ? tabs.getBoundingClientRect().height + 26 : 16, h = Math.max(430, Math.round((window.innerHeight || 800) - t - u)); if (g.tall !== h) { g.tall = h; root.style.height = h + "px"; } };
  g.end = () => { if (g.over) return; g.over = true; removeEventListener("resize", resize); if (g.snd) g.snd.release(); if (g.ro) g.ro.disconnect(); try { g.place && g.place.end(); } catch (e) {} forget(); if (g.stage) { try { g.stage.end(); } catch (e) {} } root.remove(); ghost.remove(); };
  g.busy = () => performance.now() < g.busyUntil;
  if (!canDo3D()) { sorry(); return g; }
  try { g.stage = new Stage(view, {calm: g.calm, onLost: sorry}); } catch (e) { sorry(); return g; }
  const st = g.stage, snd = g.snd = makeSounds(api); g.cam = st.camera = new T.PerspectiveCamera(32, 1, .1, 120); g.eye = new T.Vector3(0, 3, 12); g.at = new T.Vector3(); g.speed = 4.5;

  /* ---- words */
  let last = "", spokeAt = 0, popT = 0;
  g.say = (text, spoken) => { last = spoken || text; bSay.querySelector(".ck-words").textContent = text; bSay.hidden = false; pop.hidden = true; spokeAt = performance.now(); api.say(last); };
  /* a word or two while you play: heard, and seen for a moment too */
  g.word = (text, quiet) => { spokeAt = performance.now(); api.say(text); if (quiet) return; pop.textContent = text; pop.hidden = false; pop.classList.remove("in"); void pop.offsetWidth; pop.classList.add("in"); popT = 1.7; };
  /* what somebody wants, kept in view until they have it. o: {face, name, words, pics: [], spoken}. g.tick(n) ticks the first n pictures. */
  g.order = (o) => { g.ord = o; card.hidden = !o; card.innerHTML = ""; if (!o) return; card.innerHTML = `<div class="ck-c1top"><span class="ck-uni">${o.face || ""}</span><span class="ck-c1who"></span></div><div class="ck-c1pics"></div><b class="ck-c1words"></b><button type="button" class="ck-hear" aria-label="Hear it: the order again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500Z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg> Hear it</button>`; card.querySelector(".ck-c1who").textContent = `${o.name} wants`; card.querySelector(".ck-c1words").textContent = o.words; const P = card.querySelector(".ck-c1pics"); P.className = "ck-c1pics n" + Math.min(4, o.pics.length); for (const u of o.pics) { const s = el("span", "", `<img alt="" src="${u}" draggable="false">`); P.append(s); } card.querySelector("button").onclick = () => { snd.tap(); spokeAt = performance.now(); api.say(o.spoken || `${o.name} wants ${o.words}.`); }; g.tick(0); };
  g.tick = (n) => { [...card.querySelectorAll(".ck-c1pics span")].forEach((s, i) => s.classList.toggle("ok", typeof n === "number" ? i < n : !!n[i])); };
  g.newStep = () => { hand.hidden = true; lastTip = ""; };
  const helping = () => g.data.help !== false; const showHelp = () => bHelp.setAttribute("aria-pressed", String(helping())); showHelp(); bHelp.setAttribute("aria-label", "Helper: shows what to do next");
  bHelp.onclick = () => { snd.tap(); g.data.help = !helping(); g.save(); showHelp(); hand.hidden = true; lastTip = ""; g.idle = helping() ? 9 : 0; g.word(helping() ? "Helper on" : "Helper off"); };
  bSay.onclick = () => { snd.tap(); if (last) api.say(last); g.idle = 0; g.point(); };
  /* ---- the tray of things to choose. item: {id, label, icon | colour | text, on, tap(point), drag} */
  g.tray = (items, o = {}) => {
    tray.innerHTML = ""; tray.hidden = !items.length; tray.classList.toggle("two", !!o.two); g.items = items; tray.scrollLeft = 0;
    for (const it of items) {
      if (it.gap) { tray.append(el("span", "ck-gap")); continue; }
      const b = it.b = el("button", "ck-item" + (it.colour ? " sw" : "") + (it.text ? " tx" : "") + (it.big ? " big" : ""), it.colour ? `<i style="background:${it.colour === "rainbow" ? "conic-gradient(#ff5c7a,#ff9a3d,#ffd23f,#3ccf7e,#2fa8ee,#8a63ff,#ff5c7a)" : it.colour}"></i>` : it.text ? `<b></b>` : `<img alt="" src="${it.icon}" draggable="false"><b></b>`);
      if (!it.colour) b.querySelector("b").textContent = it.text || it.label; b.setAttribute("aria-label", it.label); if (it.on !== undefined) b.setAttribute("aria-pressed", String(!!it.on));
      wire(b, it); tray.append(b);
    }
    bNext.hidden = !o.next; if (o.next) { bNext.onclick = () => { snd.tap(); g.idle = 0; o.next(); }; bNext.setAttribute("aria-label", o.nextLabel || "Next step"); } low.hidden = !items.length && !o.next; bNext.classList.remove("glow"); resize();
  };
  /* a tray with something of its own in it */
  g.custom = (html, o) => { g.tray([{id: "_", label: "", text: " ", tap() {}}], o); tray.innerHTML = html; g.items = []; resize(); };
  g.pressed = (id) => { for (const it of g.items || []) if (it.b && it.on !== undefined) it.b.setAttribute("aria-pressed", String(it.id === id)); };
  g.glow = (on = true) => bNext.classList.toggle("glow", on);
  /* tap a button, or drag the picture off it and let go over the scene */
  function wire(b, it) {
    let s = null;
    b.onclick = () => { if (b.dragged) { b.dragged = false; return; } g.idle = 0; hand.hidden = true; it.tap(null); };
    b.onpointerdown = (e) => { b.dragged = false; if (it.drag) s = {x: e.clientX, y: e.clientY, id: e.pointerId, on: false}; };
    b.onpointermove = (e) => { if (!s || s.id !== e.pointerId) return; if (!s.on && s.y - e.clientY > 24) { s.on = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} ghost.innerHTML = `<img alt="" src="${it.icon}">`; ghost.hidden = false; } if (s.on) { ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-70%)`; g.idle = 0; } };
    const done = (e) => { if (!s) return; const on = s.on; s = null; ghost.hidden = true; if (!on) return; b.dragged = true; setTimeout(() => { b.dragged = false; }, 60); const r = low.getBoundingClientRect(); if (e.type === "pointerup" && e.clientY < r.top + 10) it.tap(spot(e)); };
    b.onpointerup = done; b.onpointercancel = done;
  }
  /* ---- the row of steps. Any of them can be tapped at any time. */
  g.steps = (list, i, go) => {
    steps.innerHTML = ""; steps.hidden = !list.length;
    list.forEach((s, k) => { const b = el("button", "ck-step" + (k < i ? " past" : ""), `<img alt="" src="${s.icon}" draggable="false">`); b.setAttribute("aria-label", `${k + 1}: ${s.label}`); if (k === i) b.setAttribute("aria-current", "step"); b.onclick = () => { snd.tap(); g.idle = 0; go(k); }; steps.append(b); });
  };
  g.mid = (html) => { mid.innerHTML = html || ""; mid.hidden = !html; return mid; };
  g.icon = (key, make, rot, n) => st.icon(key, make, rot || [.5, -.35, 0], n || 128);

  /* ---- camera and time */
  g.view = (look, dir, need, cut) => { g.shot = [look, dir, need]; aimCam(cut); };
  function aimCam(cut) { if (!g.shot) return; const v = st.frame(g.cam, ...g.shot); g.eyeTo = v.pos; g.atTo = v.look; if (cut || !g.eyeSet) { g.eye.copy(v.pos); g.at.copy(v.look); g.eyeSet = true; } }
  function resize() { if (g.over || !g.stage) return; fit(); st.size(); const a = root.getBoundingClientRect(), t = top.getBoundingClientRect(), l = low.hidden ? null : low.getBoundingClientRect(), y = Math.max(0, t.bottom - a.top), h = (l ? l.top - a.top : st.H - 12) - y; mid.style.paddingTop = Math.max(0, t.bottom - a.top) + 12 + "px"; card.style.top = pop.style.top = Math.max(0, t.bottom - a.top) + 10 + "px"; st.free = {x: 0, y: y || 0, w: st.W, h: Math.max(st.H * .3, h || st.H)}; aimCam(); }
  addEventListener("resize", resize); if (window.ResizeObserver) { g.ro = new ResizeObserver(() => resize()); g.ro.observe(view); g.ro.observe(low); g.ro.observe(top); }
  g.after = (s, fn) => { const k = {t: -s, d: 0, done: fn, p: g.place}; g.tw.push(k); return k; };
  g.tween = (s, fn, done, wait = 0) => { const k = {t: -wait, d: s, fn, done, p: g.place}; g.tw.push(k); return k; };
  g.busyFor = (s) => { g.busyUntil = Math.max(g.busyUntil, performance.now() + s * 1000); };
  g.burst = (p, n = 16, cols = RAINBOW, o = {}) => { const b = g.place.bits; if (!b) return; for (let i = 0; i < (g.calm ? n / 3 : n); i++) { const a = rand(0, 6.28), s = rand(.4, 1) * (o.v || 2.6); b.add({x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * s * .7, vy: rand(.4, 1) * (o.up ?? 3.2), vz: Math.sin(a) * s * .5, g: o.g ?? -7, s: rand(.6, 1.2) * (o.s || .06), life: rand(.6, 1.1) * (o.life || 1), c: pick(cols), spin: 6, drag: o.drag || 0}); } };
  /* a number that floats up, for counting along */
  g.number = (n, p, c = "#e0457b") => { const t = paper(128, 128, (x) => { x.font = "700 92px Fredoka, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 16; x.lineJoin = "round"; x.strokeStyle = "#ffffff"; x.strokeText(n, 64, 68); x.fillStyle = c; x.fillText(n, 64, 68); }), s = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthTest: false})); s.renderOrder = 9; const sc = g.place.scene; sc.add(s); const q = p.clone(); g.tween(1.1, (k) => { s.position.copy(q); s.position.y += k * .8; const z = g.eye.distanceTo(q) * .13 * Math.min(1, k * 7) * (1 - Math.max(0, k - .75) * 4); s.scale.set(z, z, 1); }, () => { sc.remove(s); t.dispose(); s.material.dispose(); }); };
  g.project = (v) => { const p = v.clone().project(g.cam); return {x: (p.x + 1) / 2 * st.W, y: (1 - p.y) / 2 * st.H}; };
  g.save = () => api.saveNow();

  /* ---- a friendly finger shows what to try when nothing has happened for a while */
  g.idle = 0;
  let lastTip = "", tipAt = 0;
  g.point = () => { const h = g.place && g.place.hint && g.place.hint(); hand.hidden = !h; if (!h) return; const r = root.getBoundingClientRect(); let p; if (h.isVector3) p = g.project(h); else if (h.b) { const q = h.b.getBoundingClientRect(); p = {x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height * .55}; } else if (h === "next") { const q = bNext.getBoundingClientRect(); p = {x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height * .6}; } else { hand.hidden = true; return; } hand.style.left = p.x + "px"; hand.style.top = p.y + "px"; const t = h === "next" ? "Tap the green arrow" : g.place.tip ? g.place.tip() || "" : "", w = hand.querySelector("b"); w.textContent = t; w.hidden = !t; hand.classList.toggle("left", p.x > r.width * .58); if (helping() && t && t !== lastTip && performance.now() - spokeAt > 3200) { lastTip = t; spokeAt = performance.now(); api.say(t); } };

  /* ---- touch */
  const spot = (e) => { const b = view.getBoundingClientRect(); return {x: e.clientX - b.left, y: e.clientY - b.top}; }; let finger = null;
  view.addEventListener("pointerdown", (e) => { if (finger !== null) return; finger = e.pointerId; try { view.setPointerCapture(e.pointerId); } catch (x) {} g.idle = 0; hand.hidden = true; const p = spot(e); g.finger = p; g.place && g.place.down && g.place.down(p.x, p.y); });
  view.addEventListener("pointermove", (e) => { if (e.pointerId !== finger) return; g.idle = 0; const p = spot(e); g.finger = p; g.place && g.place.move && g.place.move(p.x, p.y); });
  const lift = (e) => { if (e.pointerId !== finger) return; finger = null; const p = spot(e); g.finger = null; g.place && g.place.up && g.place.up(p.x, p.y); };
  view.addEventListener("pointerup", lift); view.addEventListener("pointercancel", lift);

  /* ---- going somewhere */
  g.go = (name, arg) => {
    const old = g.place; snd.release(); hand.hidden = pop.hidden = true; lastTip = ""; g.mid(""); g.order(null); g.tw = []; g.eyeSet = false; g.speed = 4.5; finger = null; if (old) { old.end(); }
    root.dataset.place = name; bBack.hidden = name === "menu"; steps.innerHTML = ""; const p = g.place = new PLACES[name](g, arg); p.name = name; st.scene = p.scene; p.start(arg); resize(); aimCam(true); g.idle = 0; if (name !== "menu") { g.data.last = name; g.save(); }
  };
  resize();
  st.start((dt) => {
    if (!root.isConnected || (api.alive && !api.alive())) return close();
    for (const k of [...g.tw]) { if (!g.tw.includes(k)) continue; k.t += dt; if (k.t < 0) continue; if (k.d) { const q = Math.min(1, k.t / k.d); let bad = false; if (k.fn) try { k.fn(q); } catch (e) { bad = true; setTimeout(() => { throw e; }); } if (q < 1 && !bad) continue; } g.tw.splice(g.tw.indexOf(k), 1); k.done && k.done(); if (g.over) return; }
    g.place.tick(dt); const f = g.calm ? 1 : 1 - Math.exp(-dt * g.speed); if (g.eyeTo) { g.eye.lerp(g.eyeTo, f); g.at.lerp(g.atTo, f); } g.cam.position.copy(g.eye); g.cam.lookAt(g.at);
    g.idle += dt; if (popT > 0 && (popT -= dt) <= 0) pop.hidden = true;
    if (helping()) { if (g.idle > 1.6 && finger === null) { tipAt -= dt; if (hand.hidden || tipAt <= 0) { tipAt = 1.8; g.point(); } } } else if (g.idle > 7 && hand.hidden && finger === null) { g.point(); if (hand.hidden) g.idle = 0; } else if (g.idle > 11.5) { hand.hidden = true; g.idle = -6; }
  });
  g.go("menu"); setTimeout(() => { if (!g.over) keepPics(g); }, 2500);
  return g;
}

/* what every place shares */
export {Place} from "./place.js";
