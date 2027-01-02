/* Kids Quiz House animals: meet an animal, learn what it eats, then feed it.
   open(box, kit) draws the game into a place in My World; close() tidies everything away.
   Nothing is counted on screen, nothing runs out, and nobody gets sick or sad. */
import {T, mat, put, ball, flat, SHAPES, Bits, makeSounds, release} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {Beast, newClay, endClay} from "./beasts.js";
import {EATS, FOOD, makeFood} from "./foods.js";
import {Place, PLACES} from "./places.js";

const lerp = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), pick = (l) => l[Math.floor(Math.random() * l.length)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const EAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10z" fill="#1d2340"/><path d="M15 9a4 4 0 010 6M17.5 6.5a8 8 0 010 11" fill="none" stroke="#1d2340" stroke-width="2" stroke-linecap="round"/></svg>`;

/* the look of the buttons lives in animals.css, fetched the first time the game opens */
let styled = null;
const style = () => styled || (styled = new Promise((done) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = new URL("./animals.css", import.meta.url).href; l.onload = done; l.onerror = () => { styled = null; l.remove(); done(); }; document.head.append(l); setTimeout(done, 4000); }));
let now = null, ctx = null;
let turn = 0;
export function close() { turn++; const n = now; now = null; if (n) n.end(); if (ctx) { ctx.close().catch(() => {}); ctx = null; } }
window.KQAnimals = {close};
/* kit is what every place in My World is given: {S, save, speak, hush, tone, calm, alive, ...} */
export async function open(box, kit) {
  close(); const mine = turn; await style(); if (mine !== turn || (kit.alive && !kit.alive())) return null; const S = kit.S, quiet = () => !S.settings || S.settings.sounds === false;
  const audio = () => { if (quiet()) return null; if (kit.audio) return kit.audio(); try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; } catch (e) { return null; } };
  return now = play(box, {S, quiet, audio, save: kit.save, speak: kit.speak, hush: kit.hush, tone: kit.tone, calm: !!kit.calm, home: kit.home});
}
function play(box, api) {
  const zoo = api.S.zoo = api.S.zoo && typeof api.S.zoo === "object" ? api.S.zoo : {}; zoo.fed = zoo.fed || {};
  const calm = api.calm, root = el("div", "zoo"); root.setAttribute("role", "region"); root.setAttribute("aria-label", "Feed the animals");
  root.innerHTML = `<div class="zsky zday"></div><div class="zsky znight" style="opacity:0"></div><div class="zsky zstars"></div>
    <button type="button" class="zback" hidden><b aria-hidden="true">‹</b><span></span></button><div class="zsay" aria-live="polite"></div>
    <button type="button" class="zask" hidden>${EAR}<span>What does it eat?</span></button>
    <nav class="zbar zgos" aria-label="Places to visit"></nav><div class="zbar zfoods" role="group" aria-label="Food" hidden></div><div class="zveil on"><div><i></i><i></i><i></i></div></div>`;
  const q = (s) => root.querySelector(s), back = q(".zback"), sayEl = q(".zsay"), ask = q(".zask"), gos = q(".zgos"), foods = q(".zfoods"), veil = q(".zveil");
  box.textContent = ""; box.append(root);
  // as tall as the screen allows, with the tabs left in view
  const fit = () => { const r = root.getBoundingClientRect(), nav = document.getElementById("tabs"), n = nav && !nav.hidden && nav.offsetHeight ? nav.offsetHeight + 34 : 10; root.style.height = Math.round(Math.min(980, Math.max(440, innerHeight - Math.max(0, r.top + (window.scrollY || 0)) - n))) + "px"; }; fit();
  let over = false, sayT = 0; const later = new Set(), timer = (fn, ms) => { const i = setTimeout(() => { later.delete(i); if (!over) fn(); }, ms); later.add(i); return i; };
  const say = (t, quiet) => { sayEl.textContent = t; sayEl.classList.remove("off"); clearTimeout(sayT); sayT = timer(() => sayEl.classList.add("off"), 3500 + t.length * 90); if (!quiet) Promise.resolve(api.speak(t)).catch(() => {}); };

  if (!canDo3D()) return plain();
  const snd = makeSounds(api), calls = makeCalls(api, snd), stage = new Stage(root, {calm, onLost: () => { say("The animals need a little rest. Go back to the map, then visit them again.", true); }});
  root.insertBefore(stage.canvas, back);
  const cam = stage.camera = new T.PerspectiveCamera(30, 1, .1, 90);
  let busyNow = false, clay = newClay(), place = null, scene = null, lights = null, beasts = [], babies = [], bits = null, hearts = null, tags = [], met = null, seq = 0, held = null, touchAt = null, touchT = 0, time = 0, tall = false, night = !!zoo.night, dark = night ? 1 : 0, moving = false, napT = 0;
  const view = {look: new T.Vector3(0, 1.9, 0), dir: new T.Vector3(0, .2, 1), w: 10, h: 5, fx: 0, fy: 0, fw: 1, fh: 1}, goal = {look: new T.Vector3(), dir: new T.Vector3(), w: 10, h: 5, fx: 0, fy: 0, fw: 1, fh: 1}, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

  /* ---------- time inside the game: waits and moves stop when you leave */
  const jobs = new Set();
  const run = (dur, fn) => new Promise((res) => { const j = {t: 0, dur, fn, res, seq}; jobs.add(j); });
  const wait = (s) => run(s, null);
  function runJobs(dt) { for (const j of jobs) { if (j.seq !== seq) { jobs.delete(j); continue; } j.t += dt; const k = Math.min(1, j.t / j.dur); let bad = false; if (j.fn) try { j.fn(k * k * (3 - 2 * k), k); } catch (e) { bad = true; setTimeout(() => { throw e; }); } if (k >= 1 || bad) { jobs.delete(j); j.res(); } } }

  /* ---------- sky and light */
  function paintSky() { const [a, b] = PLACES[place.id].sky, [c, d] = PLACES[place.id].night; q(".zday").style.background = `linear-gradient(${a}, ${b} 78%)`; q(".znight").style.background = `linear-gradient(${c}, ${d} 78%)`; q(".znight").style.opacity = night ? 1 : 0; root.classList.toggle("dark", night); place.sunBall.visible = !night; place.moon.visible = night; }
  const cA = new T.Color(), cB = new T.Color();
  function shine(dt) { const to = night ? 1 : 0; if (Math.abs(dark - to) < .002 && shine.last === place) return; shine.last = place; dark = lerp(dark, to, dt ? ease(dt, 2.2) : 1); lights.d.intensity = lerp(2.3, 1.05, dark); lights.d.color.set("#fff3e2").lerp(cA.set("#9fb4ff"), dark); lights.h.intensity = lerp(.8, .62, dark); lights.h.color.set("#ffffff").lerp(cA.set("#93a4ec"), dark); scene.environmentIntensity = lerp(.55, .3, dark); scene.fog.color.set(PLACES[place.id].fog).lerp(cB.set(PLACES[place.id].night[1]), dark); }

  /* ---------- going to a place */
  const frameDone = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  async function go(id, first) {
    if (moving || over) return; moving = true; seq++; drop(true); met = null; busyNow = false; ask.hidden = back.hidden = true; foods.hidden = true; gos.hidden = false; veil.classList.add("on"); api.hush(); if (!first) { snd.swoosh(); await new Promise((r) => timer(r, calm ? 30 : 380)); }
    stage.stop(); clear(); sizeUp(); zoo.at = id; api.save();
    scene = stage.scene = new T.Scene(); place = new Place(id, tall, calm, clay); await frameDone(); if (over) return; scene.add(place.root); scene.fog = new T.Fog(PLACES[id].fog, 16, 46);
    lights = stage.light(scene, {size: 7.5, at: [4, 9, 7], look: [0, 0, -1], ground: PLACES[id].ground, sunK: 2.3, skyK: .8}); bits = new Bits(scene, new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({roughness: .6}), 150); hearts = new Bits(scene, flat(SHAPES.heart(), .3, .12), new T.MeshStandardMaterial({roughness: .4}), 40);
    for (const a in PLACES[id].who) { const b = new Beast(a, calm, clay), s = place.spot(a); stand(b, s); b.eats = EATS[a]; if (a === "duck") b.float = true; scene.add(b.root); beasts.push(b); if ((zoo.fed[a] || 0) >= 2) addBaby(b, true); await frameDone(); if (over) return; }
    drawPlaces(); paintSky(); shine(0); makeTags(); aimAll(); snapView(); for (let i = 0; i < 20; i++) for (const b of [...beasts, ...babies]) b.step(.03);
    stage.start(tick); moving = false; veil.classList.remove("on"); say(first ? "Tap an animal to meet it!" : pick([`Welcome to ${PLACES[id].name.replace(/^The /, "the ")}!`, "Who shall we feed?"]));
  }
  const stand = (b, s) => { b.root.position.set(s[0], s[1], s[2]); b.root.rotation.y = s[3]; b.root.scale.setScalar(s[4]); };
  function clear() { jobs.clear(); for (const t of tags) t.el.remove(); tags = []; beasts = []; babies = []; if (scene) { const keep = new Set(clay.geo.values()); scene.traverse((o) => { if (o.geometry && keep.has(o.geometry)) o.geometry = new T.BufferGeometry(); if (o.material === clay.skin || o.material === clay.grey) o.material = new T.MeshBasicMaterial(); }); stage.scene = null; release(scene); scene = null; } }

  /* ---------- buttons */
  let placeIcons = null;
  function drawPlaces() {
    if (!placeIcons) { placeIcons = {}; const who = {bush: "koala", savanna: "elephant", ice: "penguin", farm: "duck", mist: "redpanda"}; for (const id in PLACES) placeIcons[id] = stage.icon("p" + id, () => { const b = new Beast(who[id], true, {...clay, geo: new Map()}), g = new T.Group(); b.step(.01); b.root.remove(b.bob); g.add(b.head); return g; }, [0, .25, 0], 176); stage.size(); }
    gos.innerHTML = Object.entries(PLACES).map(([id, p]) => `<button type="button" class="zgo" data-go="${id}" aria-current="${id === place.id}"><i style="background:linear-gradient(${p.sky[0]},${p.sky[1]})"><img alt="" src="${placeIcons[id]}"></i><span>${p.name}</span></button>`).join("");
    gos.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { if (b.dataset.go !== place.id) go(b.dataset.go); else { for (const x of beasts) x.hop(); snd.pop(); } });
  }
  function makeTags() { for (const b of beasts) { const t = el("button", "ztag"); t.type = "button"; t.textContent = b.eats.name; t.setAttribute("aria-label", "Meet " + b.eats.a); t.onclick = () => meet(b); root.append(t); tags.push({el: t, b}); } }
  function drawFoods(b) {
    const E = b.eats, list = [...Object.keys(E.yes), ...Object.keys(E.no)]; let s = b.id.length * 7 + 3; list.sort((x, y) => ((x.charCodeAt(1) * s) % 13) - ((y.charCodeAt(1) * s) % 13));
    const ic = {}; for (const f of list) ic[f] = stage.icon("f" + f, () => makeFood(f), [.15, .35, 0], 172); stage.size();
    foods.style.setProperty("--n", list.length); foods.innerHTML = list.map((f) => `<button type="button" class="zfood" data-food="${f}"><img alt="" src="${ic[f]}"><span>${FOOD[f][0]}</span></button>`).join("");
    foods.querySelectorAll("[data-food]").forEach((btn) => { btn.onpointerdown = (e) => { if (e.button > 0 || held) return; e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} take(btn, e); }; btn.onclick = (e) => { if (e.detail === 0 && !held) { take(btn, null); give(); } }; });
  }
  const glow = () => { foods.querySelectorAll("[data-food]").forEach((b) => { b.classList.remove("glow"); if (met && met.eats.yes[b.dataset.food]) { void b.offsetWidth; b.classList.add("glow"); } }); timer(() => foods.querySelectorAll(".glow").forEach((b) => b.classList.remove("glow")), 3600); };

  /* ---------- camera */
  function sizeUp() { fit(); stage.size(); tall = stage.H > stage.W * 1.02; const top = met && stage.W <= 860 ? 136 : 78, bar = (met ? foods : gos).getBoundingClientRect(), bot = Math.max(90, stage.H - bar.top + 8); goal.fx = 10; goal.fy = top; goal.fw = stage.W - 20; goal.fh = Math.max(120, stage.H - top - bot); }
  function aimAll() { sizeUp(); goal.look.set(0, tall ? 1.9 : 1.75, 0); goal.dir.set(0, .2, 1); goal.w = tall ? 5.9 : 10.2; goal.h = tall ? 5.8 : 4.9; }
  function aimAt(b) { sizeUp(); const [x, y, z, w, h, turn, tilt] = PLACES[place.id].who[b.id].view, k = b.root.scale.x; b.root.updateMatrixWorld(true); goal.look.copy(b.root.localToWorld(V(x, y, z))); const a = b.root.rotation.y + turn * (b.root.rotation.y > 0 ? -1 : 1); goal.dir.set(Math.sin(a), tilt + .06, Math.cos(a)); goal.w = w * k; goal.h = h * k; }
  function snapView() { for (const k of ["w", "h", "fx", "fy", "fw", "fh"]) view[k] = goal[k]; view.look.copy(goal.look); view.dir.copy(goal.dir); place1(); }
  function place1() { stage.free = {x: view.fx, y: view.fy, w: view.fw, h: view.fh}; const f = stage.frame(cam, view.look.toArray(), view.dir.toArray(), [view.w, view.h]); cam.position.copy(f.pos); cam.lookAt(f.look); cam.updateMatrixWorld(); }
  function moveView(dt) { const e = calm ? 1 : ease(dt, 4.2); for (const k of ["w", "h", "fx", "fy", "fw", "fh"]) view[k] = lerp(view[k], goal[k], e); view.look.lerp(goal.look, e); view.dir.lerp(goal.dir, e); place1(); }
  /* anyone standing between the camera and the animal steps out of the picture until you go back */
  function clearWay(b) { const was = stage.free; stage.free = {x: goal.fx, y: goal.fy, w: goal.fw, h: goal.fh}; const eye = stage.frame(cam, goal.look.toArray(), goal.dir.toArray(), [goal.w, goal.h]).pos; stage.free = was; const line = V().subVectors(goal.look, eye), len = line.length(); line.normalize(); for (const o of [...beasts, ...babies]) { if (o === b || o.mum === b || o.root.parent !== scene) continue; const c = o.root.localToWorld(V(0, 1, 0)).sub(eye), d = c.dot(line); o.root.visible = d > len - .4 * goal.h || c.addScaledVector(line, -d).length() > goal.w * .5 * Math.max(.35, d / len); } }
  const onScreen = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * stage.W, (1 - p.y) / 2 * stage.H]; };
  function under(x, y, at) { const n = V(); cam.getWorldDirection(n); const ray = stage.aim(x, y).ray, plane = new T.Plane().setFromNormalAndCoplanarPoint(n, at), hit = V(); return ray.intersectPlane(plane, hit) || at.clone(); }

  /* ---------- meeting an animal */
  function meet(b) {
    if (moving || met === b) return; if (met) rest(met); for (const o of [...beasts, ...babies]) o.root.visible = true; busyNow = false; seq++; jobs.clear(); drop(true); met = b; b.wantSleep = 0; gos.hidden = true; foods.hidden = false; ask.hidden = back.hidden = false; drawFoods(b); back.lastElementChild.textContent = PLACES[place.id].name; for (const t of tags) t.el.hidden = true;
    aimAt(b); clearWay(b); b.hop(); calls[b.id](); say(b.eats.hi); timer(() => { if (met === b) glow(); }, 900);
  }
  function leave() { if (!met) return; for (const o of [...beasts, ...babies]) o.root.visible = true; seq++; jobs.clear(); drop(true); rest(met); met = null; busyNow = false; api.hush(); ask.hidden = true; foods.hidden = true; gos.hidden = false; back.hidden = true; for (const t of tags) t.el.hidden = false; sayEl.classList.add("off"); aimAll(); snd.pop(); }
  const rest = (b) => { b.wantOpen = b.wantReach = 0; b.look = null; b.lickTo = b.grabTo = null; b.upWant = b.riseWant = 0; b.diveWant = 0; };
  back.onclick = leave; ask.onclick = () => { if (!met) return; say(met.eats.hi); glow(); met.nod(); };

  /* ---------- holding food */
  function take(btn, e) {
    if (!met || busyNow) { if (busyNow) snd.tap(); return; } met.wantSleep = 0; napT = 0;
    const f = btn.dataset.food, g = makeFood(f), size = goal.h * .2; g.scale.setScalar(size); scene.add(g); btn.classList.add("held"); snd.pop();
    held = {btn, f, g, size, x0: e ? e.clientX : 0, y0: e ? e.clientY : 0, moved: false, far: 0, t0: time, near: 0, ok: !!met.eats.yes[f], at: V()};
    const r = btn.getBoundingClientRect(), o = root.getBoundingClientRect(); held.home = [r.left - o.left + r.width / 2, r.top - o.top + r.height * .4]; held.x = held.home[0]; held.y = held.home[1]; held.at.copy(under(held.x, held.y, spotFor(met))); g.position.copy(held.at);
    if (e) { btn.onpointermove = (m) => { if (!held || held.btn !== btn) return; const o2 = root.getBoundingClientRect(); held.x = m.clientX - o2.left; held.y = m.clientY - o2.top - (m.pointerType === "touch" ? 34 : 0); held.far = Math.max(held.far, Math.hypot(m.clientX - held.x0, m.clientY - held.y0)); if (held.far > 10) held.moved = true; }; btn.onpointerup = () => letGo(btn); btn.onpointercancel = btn.onlostpointercapture = () => { if (held && held.btn === btn && !held.given) letGo(btn, true); }; }
  }
  const spotFor = (b) => { const m = b.mouthAt(V()), c = V().subVectors(cam.position, m).normalize(); return m.addScaledVector(c, goal.h * .1); };
  const reachPx = () => Math.max(78, Math.min(stage.W, stage.H) * .17);
  function letGo(btn, cancelled) { if (!held || held.btn !== btn || held.given) return; if (cancelled) return drop();
    // a wobbly tap is still a tap; letting go over the tray puts the food back
    if (!held.moved || (held.far < 36 && time - held.t0 < .45)) return give(); if (held.y > goal.fy + goal.fh + 12) return drop(); const [mx, my] = onScreen(met.mouthAt()), d = Math.hypot(held.x - mx, held.y - my); let on = d < reachPx() * 1.4; if (!on) { const h = stage.hit(held.x, held.y, [met.root]); on = !!h; } if (on) give(); else drop(); }
  /* the food floats back to its place on the tray */
  function drop(now) { const h = held; if (!h) return; held = null; h.btn.onpointermove = h.btn.onpointerup = h.btn.onpointercancel = h.btn.onlostpointercapture = null; if (met && !now) { met.wantOpen = 0; met.wantReach = 0; } if (now) { h.btn.classList.remove("held"); scene && scene.remove(h.g); toss(h.g); return; } return goHome(h); }
  function goHome(h) { const a = h.g.position.clone(), b = under(h.home[0], h.home[1], a); return run(calm ? .15 : .45, (k) => { h.g.position.lerpVectors(a, b, k); h.g.position.y += Math.sin(k * Math.PI) * goal.h * .12; h.g.scale.setScalar(h.size * (1 - k * .5)); }).then(() => { h.btn.classList.remove("held"); scene && scene.remove(h.g); toss(h.g); }); }
  const toss = (g) => g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.vertexColors) o.material.dispose(); });

  /* ---------- feeding */
  function give() {
    const h = held; if (!h || !met || h.given) return; h.given = true; held = null; h.btn.onpointermove = h.btn.onpointerup = h.btn.onpointercancel = h.btn.onlostpointercapture = null; busyNow = true; const mine = seq, b = met;
    (h.ok ? eat(b, h) : turnDown(b, h)).then(() => { if (mine === seq) busyNow = false; });
  }
  const crumbs = (b, c, n = 6) => { if (calm) n = 2; const m = b.mouthAt(), k = goal.h; for (let i = 0; i < n; i++) bits.add({x: m.x + (Math.random() - .5) * k * .1, y: m.y - k * .02, z: m.z + (Math.random() - .5) * k * .08, vx: (Math.random() - .5) * k * .5, vy: Math.random() * k * .4, vz: Math.random() * k * .4, g: -k * 1.6, s: k * (.008 + Math.random() * .009), life: .8, c: pick(c)}); };
  const love = (b, n = 9) => { if (calm) n = 3; const m = b.mouthAt(), k = goal.h; for (let i = 0; i < n; i++) hearts.add({x: m.x + (Math.random() - .5) * k * .7, y: m.y + k * (.12 + Math.random() * .2), z: m.z + k * .02, vx: (Math.random() - .5) * k * .18, vy: k * (.2 + Math.random() * .2), g: 0, s: k * (.018 + Math.random() * .016), life: 1.5 + Math.random() * .6, c: pick(["#ff5c93", "#ff8fb1", "#ffc531", "#7b5cff"]), rx: 0, ry: 0, rz: (Math.random() - .5) * .7}); };
  const spray = (at, n, c, up, wide, size = .02) => { if (calm) n = Math.ceil(n / 4); const k = goal.h; for (let i = 0; i < n; i++) bits.add({x: at.x + (Math.random() - .5) * k * .05, y: at.y, z: at.z, vx: (Math.random() - .5) * k * wide, vy: k * up * (.6 + Math.random() * .6), vz: (Math.random() - .5) * k * wide, g: -k * 1.7, s: k * size * (.6 + Math.random() * .7), life: 1.5, c: pick(c)}); };
  const CRUMB = {gum: ["#5f9f73", "#79b184"], grass: ["#5fb950", "#7ccc5b"], shoots: ["#8bc34a"], ants: ["#3d2a2a"], termites: ["#f3deb8"], grubs: ["#fbeed2"], acacia: ["#6fb53f"], bark: ["#8b5e3c"], banana: ["#fff0b0", "#ffd53d"], meat: ["#c8453f"], fish: ["#9fd0ee", "#ffffff"], krill: ["#ff8f7a"], squid: ["#f0b7c4"], prawn: ["#f2895f"], peas: ["#8fdc5f"], corn: ["#ffc933"], lettuce: ["#a6dc68"], hay: ["#e6c766"], carrot: ["#ff8a2a"], apple: ["#fff3d6", "#e8473f"], bamboo: ["#8fcf57"], berries: ["#5566c4"]};
  /* carry the food to a moving point on the animal */
  const carry = (h, to, dur, shrink = 1) => { const a = h.g.position.clone(), s = h.g.scale.x; return run(dur, (k) => { h.g.position.lerpVectors(a, to(), k); h.g.scale.setScalar(lerp(s, s * shrink, k)); }); };
  async function chew(b, h, times, bite = .17) { const s0 = h.g.scale.x, c = CRUMB[h.f] || ["#ffffff"]; for (let i = 0; i < times; i++) { b.wantOpen = 1; await run(bite, () => h.g.position.copy(b.mouthAt())); b.wantOpen = 0; snd.hiss(.07, 1700 + Math.random() * 1500, .13); crumbs(b, c); const a = h.g.scale.x, z = s0 * (1 - (i + 1) / times); await run(bite * .8, (k) => { h.g.position.copy(b.mouthAt()); h.g.scale.setScalar(Math.max(.001, lerp(a, z, k))); }); } h.g.visible = false; for (let i = 0; i < 3; i++) { b.wantOpen = .35; await wait(.13); b.wantOpen = 0; await wait(.12); } }
  async function eat(b, h) {
    const mouth = () => b.mouthAt(); b.look = h.g.position; b.wantReach = 1; const how = b.eats.how;
    if (how === "munch") { b.wantOpen = 1; await carry(h, mouth, .32, .85); await chew(b, h, 4); }
    if (how === "nibble") { b.wantOpen = 1; await carry(h, mouth, .32, .8); await chew(b, h, 7, .09); }
    if (how === "tongue") { const s = spotFor(b); s.y -= goal.h * .1; s.addScaledVector(V().subVectors(cam.position, s).normalize(), goal.h * .08); await carry(h, () => s, .3, .75); b.wantOpen = .8; b.lickTo = h.g.position; snd.swoosh(); await wait(.45); await carry(h, mouth, .5, .8); b.lickTo = null; await chew(b, h, 4); }
    if (how === "lick") { const s = spotFor(b); s.y -= goal.h * .13; await carry(h, () => s, .3); const z = h.g.scale.x; for (let i = 0; i < 5; i++) { b.lickTo = h.g.position; await wait(.13); snd.pop(); crumbs(b, CRUMB[h.f], 2); h.g.scale.setScalar(Math.max(.001, z * (1 - (i + 1) / 5))); b.lickTo = null; await wait(.15); } h.g.visible = false; }
    if (how === "trunk") { const s = spotFor(b); s.y -= goal.h * .16; await carry(h, () => s, .3, .8); b.grabTo = h.g.position.clone(); await wait(.5); const from = h.g.position.clone(); b.wantOpen = 1; await run(.75, (k) => { const m = mouth(); m.y -= goal.h * .02; b.grabTo.lerpVectors(from, m, k); b.grabTo.z += Math.sin(k * Math.PI) * goal.h * .16; h.g.position.copy(b.tip); h.g.scale.setScalar(h.size * lerp(.8, .5, k)); }); b.grabTo = null; await chew(b, h, 3); }
    if (how === "gulp" && b.id !== "whale") { const s = spotFor(b); s.y += goal.h * .05; await carry(h, () => s, .25, .75); b.wantOpen = 1; await wait(.2); await carry(h, mouth, .22, .45); b.wantOpen = 0; h.g.visible = false; api.tone(300, .1, 0, "sine", .1); api.tone(190, .14, .09, "sine", .1); crumbs(b, CRUMB[h.f], 4); await wait(.3); }
    if (b.id === "whale") {
      b.riseWant = 1; const swarm = [h.g]; for (let i = 0; i < 8; i++) { const g = makeFood(h.f); g.scale.setScalar(h.size * (.35 + Math.random() * .3)); g.position.copy(h.g.position); scene.add(g); swarm.push(g); }
      const s = mouth().addScaledVector(V().subVectors(cam.position, mouth()).normalize(), goal.h * .35), off = swarm.map((g, i) => V((i % 3 - 1) * .16, (Math.floor(i / 3) - 1) * .11, 0).multiplyScalar(goal.h)), a = swarm.map((g) => g.position.clone()), t0 = time; await run(.5, (k) => swarm.forEach((g, i) => { g.position.lerpVectors(a[i], V().addVectors(s, off[i]), k); g.rotation.z = Math.sin(time * 6 + i) * .3; }));
      b.wantOpen = 1; await wait(.55); const c = swarm.map((g) => g.position.clone()), z = swarm.map((g) => g.scale.x); spray(mouth().add(V(0, -goal.h * .2, 0)), 14, ["#9fd8f2", "#ffffff"], .5, .7); await run(.55, (k) => swarm.forEach((g, i) => { g.position.lerpVectors(c[i], b.mouth.localToWorld(V(off[i].x * .4, -.1, -.6)), k); g.scale.setScalar(z[i] * (1 - k * .55)); }));
      b.wantOpen = 0; snd.hiss(.5, 500, .12); swarm.forEach((g, i) => { g.visible = false; if (i) { scene.remove(g); toss(g); } }); await wait(.35); for (const sx of [-1, 1]) spray(b.head.localToWorld(V(sx * .7, .1, 1.0)), 10, ["#ffffff", "#9fd8f2", "#5fc0ea"], .3, .8); await wait(.4); snd.hiss(.9, 1200, .12); spray(b.head.localToWorld(V(0, .75, .3)), 46, ["#ffffff", "#dff4ff", "#9fd8f2"], 1.15, .3, .022); b.riseWant = .2;
    }
    scene.remove(h.g); toss(h.g); h.btn.classList.remove("held"); b.look = null; b.wantReach = 0; b.happy(2.6); b.hop(b.id === "rabbit" || b.id === "kangaroo" ? 3 : 2); love(b); calls[b.id](); snd.every("spk", 200, () => snd.sparkle()); say(b.eats.yes[h.f]);
    for (const y of babies) if (y.mum === b) y.hop(2);
    const n = zoo.fed[b.id] = Math.min(9, (zoo.fed[b.id] || 0) + 1); api.save(); busyNow = false;
    if (n === 2 && b.eats.baby) { await wait(calm ? 2 : 3.4); if (!held && !busyNow) { addBaby(b); say(b.eats.baby); } }
    else after(b, n);
  }
  /* small surprises, once in a while */
  async function after(b, n) {
    await wait(1.4); if (held || busyNow) return;
    if (b.id === "elephant" && n % 2) { b.upWant = 1; await wait(.6); snd.hiss(.8, 1500, .1); for (let i = 0; i < 4; i++) { spray(b.tip.clone(), 14, ["#9fd8f2", "#ffffff", "#5fc0ea"], .55, .6, .016); await wait(.12); } await wait(.5); b.upWant = 0; }
    if (b.id === "duck") { b.diveWant = 1; await wait(.35); snd.hiss(.25, 900, .1); spray(b.root.localToWorld(V(0, .3, .6)), 14, ["#9fd8f2", "#ffffff"], .5, .5); await wait(.9); b.diveWant = 0; await wait(.3); b.hop(); calls.duck(); }
    if (b.nap && n % 3 === 0) { await wait(1.8); if (held || busyNow) return; b.wantSleep = 1; napT = 6; say(b.id === "koala" ? "Shh! Koalas sleep for most of the day." : "Shh! Lions rest for most of the day."); }
  }
  async function turnDown(b, h) {
    const s = spotFor(b); s.y -= goal.h * .06; b.look = h.g.position; b.wantReach = .4; await carry(h, () => s, .3, .9); b.nod(); snd.hiss(.1, 2600, .05); await wait(.16); snd.hiss(.1, 2600, .05); await wait(.42); say(b.eats.no[h.f]);
    b.look = null; b.wantReach = 0; b.shake(); api.tone(392, .12, 0, "triangle", .06); api.tone(494, .16, .13, "triangle", .06); await wait(.35); busyNow = false; await goHome(h);
  }

  /* ---------- babies: they join in after a couple of meals, and stay */
  let kidClay = null, chickClay = null;
  function addBaby(b, quiet) {
    if (babies.some((x) => x.mum === b) || !b.eats.baby) return; const id = b.id; let c = kidClay || (kidClay = {...clay, cub: true}); if (id === "duck" || id === "penguin") c = chickClay || (chickClay = {...clay, chick: true});
    const y = new Beast(id, calm, c); y.mum = b; y.baby = true; const big = id === "penguin" || id === "duck" ? 1.12 : 1.28; y.head.scale.setScalar(big); let k = .46;
    if (id === "kangaroo") { k = .4; y.root.scale.setScalar(k); y.root.position.set(0, -2.05 * k - .02, .04); b.joey = new T.Group(); b.joey.add(y.root); b.pouch.add(b.joey); b.joeyUp = quiet ? 1 : 0; b.joeyWant = 1; for (const o of y.bob.children) if (o !== y.neck && !y.arms.includes(o)) o.visible = false; }
    else if (id === "koala") { k = .5; y.root.scale.setScalar(k); y.root.position.set(.56, 1.0, -.42); y.root.rotation.y = .35; b.bob.add(y.root); }
    else { const at = {giraffe: [1.35, 0, .9], elephant: [1.75, 0, .75], lion: [.95, 0, .75], penguin: [1.0, 0, .5], duck: [1.0, 0, .55], rabbit: [.95, 0, .55], horse: [1.2, 0, 1.1], panda: [1.35, 0, .55]}[id], side = b.root.position.x > 1 ? -1 : 1; if (id === "elephant") k = .42; if (id === "duck") y.float = true; const p = b.root.localToWorld(V(at[0] * side, at[1], at[2])); if (id === "lion") p.y = place.tall ? .12 : .42; if (id === "giraffe" || id === "horse") k = .5; y.root.scale.setScalar(b.root.scale.x * k); y.root.position.copy(p); if (id === "duck") y.root.position.y = b.root.position.y * .45; y.root.rotation.y = b.root.rotation.y - side * .35; scene.add(y.root); }
    babies.push(y); y.eats = b.eats; if (quiet) return; const s = y.root.scale.x; run(calm ? .1 : .5, (e) => y.root.scale.setScalar(s * (e < 1 ? e * (1 + Math.sin(e * Math.PI) * .25) : 1))); y.root.updateMatrixWorld(true); const m = y.mouthAt(); for (let i = 0; i < (calm ? 3 : 12); i++) hearts.add({x: m.x, y: m.y, z: m.z + .1, vx: (Math.random() - .5) * 1.6, vy: .5 + Math.random(), g: -.6, s: .05, life: 1.2, c: pick(["#ffd84d", "#ff8fb1", "#9fe3ff"]), rz: 0, rx: 0, ry: 0}); y.hop(3); y.happy(3); snd.giggle(); b.happy(2);
  }

  /* ---------- poking the world */
  const poked = {
    leaves(o) { const w = o.localToWorld(V(...(o.top || [0, 3, 0]))); snd.hiss(.35, 3200, .06); if (o.leaves) run(calm ? .1 : .7, (k, t) => { o.leaves.rotation.x = Math.sin(t * 16) * .03 * (1 - t); }); for (let i = 0; i < (calm ? 4 : 18); i++) bits.add({x: w.x + (Math.random() - .5) * 2.4, y: w.y - .3 + Math.random() * .3, z: w.z + Math.random() * .9, vx: (Math.random() - .5) * .8, vy: 0, g: -1.3, drag: .6, s: [.09, .012, .05], life: 2.6, floor: .05, spin: 3, c: pick(o.leafC || ["#7cc04b"])}); },
    bamboo(o, p) { [523, 659, 784, 880].forEach((f, i) => api.tone(f * (p ? 1 + Math.round(p.y) * .06 : 1), .14, i * .07, "triangle", .06)); for (let i = 0; i < (calm ? 3 : 12); i++) bits.add({x: p.x + (Math.random() - .5), y: p.y + Math.random(), z: p.z + .2, vx: (Math.random() - .5), g: -1.2, drag: .5, s: [.1, .01, .03], life: 2.2, spin: 3, floor: .05, c: pick(["#5fae48", "#7cc456"])}); },
    ants(o, p) { snd.hiss(.12, 1400, .08); for (let i = 0; i < 16; i++) bits.add({x: p.x, y: p.y, z: p.z + .1, vx: (Math.random() - .5) * 1.6, vy: Math.random() * .8, vz: Math.random() * .6, g: -3, s: [.045, .03, .03], life: 2.4, floor: .04, c: "#5a2f1c"}); },
    snow(o, p) { snd.hiss(.5, 700, .07); for (let i = 0; i < (calm ? 5 : 26); i++) bits.add({x: p.x + (Math.random() - .5) * 2.4, y: p.y + .8 + Math.random(), z: p.z + .6, vx: (Math.random() - .5) * .8, vy: 0, g: -1.6, drag: .5, s: .05 + Math.random() * .05, life: 2.2, c: "#ffffff"}); },
    rain(o) { snd.hiss(.9, 2400, .07); const w = o.getWorldPosition(V()), snow = place.id === "ice"; for (let i = 0; i < (calm ? 6 : 40); i++) bits.add({x: w.x + (Math.random() - .5) * 2.6 * o.scale.x, y: w.y - .4 - Math.random() * .6, z: w.z + Math.random() * .4, vy: snow ? -.4 : -2, g: snow ? -.7 : -6, s: snow ? .06 : [.02, .13, .02], life: snow ? 3 : 1.3, rx: 0, ry: 0, rz: 0, c: snow ? "#ffffff" : pick(["#7ecbf0", "#a9def7"])}); },
    sun() { night = !night; zoo.night = night; api.save(); paintSky(); (night ? [784, 659, 523] : [523, 659, 784]).forEach((f, i) => api.tone(f, .25, i * .14, "sine", .07)); say(night ? "Night time! Look at the moon." : "Good morning!"); },
    barn(o) { if (o.openT < 3) return; o.openT = 0; snd.hiss(.3, 500, .1); timer(() => [1500, 1900, 1600].forEach((f, i) => api.tone(f, .06, i * .08, "sine", .05)), 350); },
    ribbit() { [0, .22].forEach((w) => { api.tone(190, .09, w, "square", .035); api.tone(260, .1, w + .08, "square", .03); }); }, squeak() { [1700, 2100].forEach((f, i) => api.tone(f, .07, i * .1, "sine", .05)); }, flutter() { snd.sparkle(); }, splash() { snd.hiss(.35, 900, .1); },
  };
  let down = null;
  const local = (e) => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.canvas.addEventListener("pointerdown", (e) => { if (moving || !scene) return; const [x, y] = local(e); down = [x, y]; touchAt = under(x, y, met ? spotFor(met) : V(0, 1.5, 2)); touchT = 2.2; });
  stage.canvas.addEventListener("pointermove", (e) => { if (!down || moving || !scene) return; const [x, y] = local(e); touchAt = under(x, y, met ? spotFor(met) : V(0, 1.5, 2)); touchT = 2.2; });
  const upNow = (e) => { if (!down || moving || !scene) { down = null; return; } const [x, y] = local(e), d = down; down = null; if (Math.hypot(x - d[0], y - d[1]) > 24) return; tapAt(x, y); };
  stage.canvas.addEventListener("pointerup", upNow); stage.canvas.addEventListener("pointercancel", () => { down = null; });
  function tapAt(x, y) {
    const h = stage.hit(x, y, [...beasts.map((b) => b.root), ...babies.map((b) => b.root), place.root]); if (!h) return snd.tap();
    let o = h.object; const b = o.beast; if (b) { if (b.baby) { b.hop(2); b.happy(1.5); snd.giggle(); if (!met) meet(b.mum); return; } if (met !== b) return met ? (b.hop(), calls[b.id]()) : meet(b); b.wantSleep = 0; b.hop(); b.happy(1.4); calls[b.id](); for (let i = 0; i < 3; i++) love(b, 1); return; }
    while (o && !o.poke) o = o.parent; if (!o) { snd.tap(); bits.add({x: h.point.x, y: h.point.y + .05, z: h.point.z, vy: 1.2, g: -3, s: .05, life: .6, c: "#ffffff"}); return; }
    let k = o.poke; if (typeof k === "function") k = k(); if (o.wet) { snd.hiss(.25, 1000, .09); for (let i = 0; i < (calm ? 4 : 12); i++) bits.add({x: h.point.x, y: h.point.y + .02, z: h.point.z, vx: (Math.random() - .5) * 1.4, vy: 1 + Math.random() * 1.4, vz: (Math.random() - .5) * 1.4, g: -6, s: .035, life: .8, c: pick(["#ffffff", "#9fd8f2"])}); }
    if (poked[k]) poked[k](o, h.point);
  }

  /* ---------- every frame */
  function tick(dt) {
    time += dt; runJobs(dt); moveView(dt); place.tick(dt, time); shine(dt); touchT -= dt;
    if (held) { const to = under(held.x, held.y, spotFor(met)); held.at.lerp(to, ease(dt, 26)); held.g.position.copy(held.at); held.g.rotation.z = Math.sin(time * 3) * .08; held.g.rotation.y = .3 + Math.sin(time * 2) * .15;
      const [mx, my] = onScreen(met.mouthAt()), d = Math.hypot(held.x - mx, held.y - my), R = reachPx(), close = held.moved && d < R * 1.7; met.look = held.g.position; met.wantReach = close ? .6 : 0; met.wantOpen = close && held.ok && met.eats.how !== "lick" ? Math.min(1, 1.5 - d / (R * 1.7)) : 0;
      if (held.moved && d < R * .62) { held.near += dt; if (held.near > .16) give(); } else held.near = 0; }
    else if (!busyNow) for (const b of beasts) b.look = touchT > 0 && (!met || b === met) ? touchAt : null;
    for (const b of babies) b.look = held ? held.g.position : touchT > 0 ? touchAt : null;
    if (napT > 0) { napT -= dt; if (napT <= 0) for (const b of beasts) b.wantSleep = 0; }
    for (const b of beasts) b.step(dt); for (const b of babies) b.step(dt); bits.step(dt); hearts.step(dt);
    if (!met) for (const t of tags) { const b = t.b, p = b.root.localToWorld(V(0, 0, 0)); const [x, y] = onScreen(p.setY(p.y - .02)), low = goal.fy + goal.fh - 30; t.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(Math.min(low, y + 6))}px) translateX(-50%)`; }
  }
  const resized = () => { if (over || !scene || moving) return; const was = tall; sizeUp(); if (was !== tall) { const m = met && met.id; go(place.id).then(() => { const b = beasts.find((x) => x.id === m); if (b) meet(b); }); return; } if (met) { aimAt(met); clearWay(met); } else aimAll(); };
  addEventListener("resize", resized); const shownAgain = () => { if (over) return; if (document.hidden) stage.stop(); else if (scene && !moving) stage.start(tick); }; document.addEventListener("visibilitychange", shownAgain);

  function end() {
    if (over) return; over = true; seq++; jobs.clear(); for (const i of later) clearTimeout(i); clearTimeout(sayT); removeEventListener("resize", resized); document.removeEventListener("visibilitychange", shownAgain); snd.release(); api.hush();
    clear(); endClay(clay); stage.end(); root.remove();
  }
  requestAnimationFrame(() => { if (!over) go(PLACES[zoo.at] ? zoo.at : "bush", true).catch((e) => { console.error(e); if (!over) { end(); box.innerHTML = `<p style="text-align:center;padding:40px 16px">The animals couldn't come out just now. Go back to the map and try again.</p>`; } }); });
  return {end, get state() { return {place: place && place.id, met: met && met.id, busy: busyNow, moving, beasts, babies, stage, view}; }};

  /* ---------- no 3D on this device: the same facts, to tap and hear */
  function plain() {
    veil.remove(); gos.remove(); foods.remove(); root.classList.add("still"); const d = el("div", "zplain", `<h2>What do animals eat?</h2><p>This device can't show the 3D animals, but you can still meet them. Tap one!</p><ul>${Object.values(EATS).map((e, i) => `<li><button type="button" data-i="${i}">${e.name}: ${Object.keys(e.yes).map((f) => FOOD[f][0].toLowerCase()).join(", ")}</button></li>`).join("")}</ul>`);
    root.append(d); d.querySelectorAll("button").forEach((b) => b.onclick = () => say(Object.values(EATS)[+b.dataset.i].hi)); const stop = () => { if (over) return; over = true; for (const i of later) clearTimeout(i); root.remove(); }; return {end: stop};
  }
}

/* each animal's own little sound, made from notes */
function makeCalls(api, snd) {
  const slide = (list, type = "triangle", vol = .08, when = 0) => { if (api.quiet()) return; const a = api.audio(); if (!a) return; try { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when, end = list[list.length - 1][0]; o.type = type; o.frequency.setValueAtTime(list[0][1], t); for (const [d, f] of list.slice(1)) o.frequency.linearRampToValueAtTime(f, t + d); g.gain.setValueAtTime(.0008, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.05, end * .3)); g.gain.setValueAtTime(vol, t + end * .7); g.gain.linearRampToValueAtTime(.0008, t + end); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + end + .02); } catch (e) {} };
  const n = (f, d, w = 0, ty = "triangle", v = .07) => api.tone(f, d, w, ty, v), hiss = (...a) => { if (!api.quiet()) snd.hiss(...a); };
  return {
    koala: () => { [0, .2].forEach((w) => slide([[0, 150], [.08, 110], [.16, 130]], "sawtooth", .03, w)); }, kangaroo: () => { hiss(.08, 700, .1); hiss(.08, 600, .1, .16); n(330, .08, .3); },
    echidna: () => { [0, .1, .2].forEach((w) => hiss(.05, 3000, .06, w)); }, giraffe: () => slide([[0, 220], [.2, 260], [.4, 210]], "sine", .08), elephant: () => slide([[0, 330], [.1, 620], [.35, 700], [.6, 420]], "sawtooth", .045),
    lion: () => { slide([[0, 90], [.2, 150], [.6, 80]], "sawtooth", .06); hiss(.5, 260, .1); }, penguin: () => { slide([[0, 420], [.1, 560], [.2, 400]], "square", .025); slide([[0, 440], [.1, 600], [.24, 380]], "square", .025, .26); },
    seal: () => { [0, .2, .4].forEach((w) => slide([[0, 300], [.06, 420], [.14, 260]], "sawtooth", .035, w)); }, whale: () => { slide([[0, 180], [.5, 420], [1.1, 240]], "sine", .1); slide([[0, 360], [.4, 700], [.8, 520]], "sine", .035, .3); },
    duck: () => { [0, .19].forEach((w) => slide([[0, 480], [.05, 560], [.13, 380]], "sawtooth", .04, w)); }, rabbit: () => { n(1250, .05); n(1500, .06, .08); }, horse: () => slide([[0, 700], [.08, 860], [.16, 700], [.24, 820], [.32, 620], [.42, 700], [.6, 380]], "sawtooth", .035),
    panda: () => slide([[0, 300], [.12, 380], [.3, 250]], "triangle", .08), redpanda: () => { slide([[0, 800], [.08, 1050], [.16, 850]], "triangle", .06); slide([[0, 850], [.08, 1100], [.16, 900]], "triangle", .06, .2); },
  };
}
