/* Ira's salon, a place in My World. index.html loads this file only when a child walks into the salon, and calls open(box, kit).
   kit is what the rest of the game lends every place: see worldKit() in index.html. */
import {COLOURS, mixPaint, makeSounds} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {HairRoom} from "./hairroom.js";
import {NailRoom} from "./nails.js";
import {HEROES} from "./heroes.js";
import {TillRoom} from "./till.js";
import {PLACES} from "./places.js";
import {isHuman, loadDress, dressed, someone, STANDBY} from "./human.js";
import {personIcon, portraits} from "./people.js";
const IRA = {id: "ira", name: "Ira", t: "unicorn", c: "#ffffff", e: "sparkle", m: "smile", h: "long", hc: "rainbow", o: "dress", oc: "#7b5cff", a: "none"};
const I = {back: "M15 5l-7 7 7 7", undo: "M9 7L4 12l5 5M4 12h10a6 6 0 010 12", turn: "M20 11a8 8 0 10-2.3 6M20 5v6h-6", zoom: "M10.5 17a6.5 6.5 0 110-13 6.5 6.5 0 010 13zM15.5 15.5L21 21M10.5 8v5M8 10.5h5", swap: "M4 8h14l-4-4M20 16H6l4 4", place: "M12 21s7-6.3 7-11.5A7 7 0 005 9.5C5 14.700 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${I[k]}"${k === "undo" ? ' transform="translate(0 -3.5)"' : ""}/></svg>`;

const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const UNI = `<svg class="uni" viewBox="0 0 64 64" aria-hidden="true"><path d="M38 3 L33 21 L43 19 Z" fill="#ffc531" stroke="#e0a100" stroke-width="1.2" stroke-linejoin="round"/><path d="M36 9 L41 8 M35 14 L41.5 13" stroke="#e0a100" stroke-width="1.2"/><circle cx="16" cy="24" r="8" fill="#ff7fb0"/><circle cx="12" cy="34" r="8" fill="#b88cff"/><circle cx="13" cy="45" r="7" fill="#7fd0ff"/><circle cx="22" cy="17" r="7" fill="#b88cff"/><path d="M28 16 L24 6 L33 14 Z" fill="#fff" stroke="#d9cdf5" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 28 C20 18, 34 14, 42 20 C48 24, 56 32, 56 40 C56 47, 50 50, 44 49 C38 48, 34 46, 30 50 L28 58 L18 58 C18 48, 20 40, 20 28 Z" fill="#fff" stroke="#d9cdf5" stroke-width="1.5" stroke-linejoin="round"/><circle cx="37" cy="29" r="3" fill="#1d2340"/><circle cx="38" cy="28" r="1" fill="#fff"/><circle cx="50" cy="41" r="1.6" fill="#c9b8e8"/><circle cx="36" cy="38" r="3.5" fill="#ffc2da"/><path d="M44 45 C47 47, 51 46, 53 44" stroke="#c9b8e8" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`;
let now = null; const icons = {};   // pictures for the buttons are kept while the game is open, so a second visit is instant
export function close() { const n = now; now = null; if (n) n.close(); }
export async function open(box, kit) {
  close(); await Promise.all([style(), Promise.race([loadDress(), new Promise((r) => setTimeout(r, 7000))])]); if (!kit.alive()) return; box.innerHTML = ""; let actx = null; const {S} = kit;
  const api = {esc: kit.esc, svg: kit.charSvg, uni: UNI, chars: () => (S.chars || []).filter((c) => c && c.id), friends: kit.friends || [], guests: () => (Array.isArray(S.people) ? S.people : []).filter((p) => p && p.id), calm: !!kit.calm, save: kit.save, confetti: kit.confetti,
    tone: (f, d, w = 0, t = "sine", v = .1) => kit.tone(f, d, w, t, v), speak: (t) => { try { const p = kit.speak(t); if (p && p.catch) p.catch(() => {}); } catch (e) {} },
    store: () => S.salon || (S.salon = {looks: {}}), leave: () => { now = null; kit.home(); }, pic: kit.pic, wants: kit.wants || (() => false), done: () => { if (actx) { actx.close().catch(() => {}); actx = null; } },
    // sprays and dryers need a sound channel of their own; it follows the game's sound switch
    audio: () => { if (S.settings.sounds === false) return null; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume().catch(() => {}); return actx; } catch (e) { return null; } },
    // a character goes home with the nearest hairdo the character maker has
    wear: (id, look, was) => { const c = (S.chars || []).find((x) => x.id === id); if (!c) return null; for (const k of ["h", "hc", "k", "kc"]) if (look[k] !== undefined && look[k] !== was[k]) c[k] = was[k] = look[k]; return {h: c.h, hc: c.hc, k: c.k, kc: c.kc}; },
    skin: (id, look) => { const c = (S.chars || []).find((x) => x.id === id); if (c) { c.c = look.c; if (look.ec) c.ec = look.ec; } }};
  window.KQSalon = {close, get room() { return now && now.room; }}; try { now = openSalon(api); } catch (e) { document.querySelector(".salon")?.remove(); throw e; } return now;
}
/* the salon's own look, loaded once */
function style() { return new Promise((r) => { let l = document.getElementById("salonCss"); if (l) return r(); l = document.createElement("link"); l.id = "salonCss"; l.rel = "stylesheet"; l.href = new URL("./salon.css", import.meta.url).href; l.onload = () => r(); l.onerror = () => { l.remove(); r(); }; document.head.append(l); setTimeout(r, 6000); }); }

function openSalon(api) {
  const esc = api.esc, el = document.createElement("div"); el.className = "salon"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Ira's salon"); document.body.append(el);
  const mem = api.store(); mem.looks = mem.looks || {}; let stage = null, room = null, kind = "hair", who = null, over = false, mixing = null, sayT = 0, busy = false, watch = null, maker = null; const $ = (s) => el.querySelector(s), snd = makeSounds(api);
  const was = document.documentElement.style.overflow, off = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, {signal: off.signal, ...o});
  function close() { if (over) return; over = true; keep(); off.abort(); if (watch) watch.disconnect(); clearTimeout(sayT); unmake(); snd.release(); if (room) room.end(); if (stage) stage.end(); room = stage = null; el.remove(); api.done(); document.documentElement.style.overflow = was; }
  document.documentElement.style.overflow = "hidden";
  const leave = () => { close(); api.leave(); };
  if (!canDo3D()) { sorry("The 3D salon can't open here", "This device can't draw 3D pictures. Everything else in the game still works."); return {close}; }

  function sorry(h, p) { el.innerHTML = `<div class="sheet see" style="background:#ffe3f0"><div><div style="font-size:72px" aria-hidden="true">💇</div><h2>${h}</h2><p>${p}</p><div class="pbtns"><button type="button" class="sbtn main" data-x>Back</button></div></div></div>`; el.querySelector("[data-x]").onclick = leave; }
  /* ---------- customers: Ira, the child's own characters, then the ready-made friends */
  const people = () => { const mine = api.chars(), have = new Set(mine.map((c) => c.from)), guests = api.guests(), met = new Set(guests.map((c) => c.id)), all = [...(mem.people || []), ...mine.map((c) => ({...c, mine: true})), ...guests, ...HEROES, ...((dressed() || {}).STARTERS || STANDBY).filter((c) => !met.has(c.id)), IRA, ...api.friends.filter((f) => !have.has(f.id))].map((c) => ({...c, ...((mem.looks[c.id] || {}).p || {})})); return [...all.filter(isHuman), ...all.filter((c) => !isHuman(c))]; };
  const pics = {}, picAt = (id) => (mem.looks[id] || {}).at || 0, pic = (c) => `<img alt="" data-pic="${esc(c.id)}" src="${pics[c.id] ? pics[c.id].src : personIcon("person", c)}">`, face = (c, size) => isHuman(c) ? pic(c) : c.id === "ira" ? api.uni : api.svg(c, size), sig = (c) => c.h + "|" + c.hc;
  function sheet(html, cls = "") { const s = document.createElement("div"); s.className = "sheet " + cls; s.innerHTML = html; $(".sheet")?.remove(); el.append(s); for (const b of s.querySelectorAll("button")) on(b, "click", () => snd.tap()); return s; }
  const story = (c) => HEROES.some((h) => h.id === c.id), ready = (c) => /^s_/.test(c.id);
  function choosePerson(first) {
    const s = sheet(`<button type="button" class="sbtn x3" data-x>${icon("back")} ${first ? "Leave" : "Back"}</button><h2>Who's coming to the salon?</h2>
      <div class="people ppl"><button type="button" class="pickc new3" data-new><span class="pic"><i>+</i></span>Make a person</button>${people().filter((c) => isHuman(c) && !story(c) && !ready(c)).map(card).join("")}</div><h3>Heroes, princesses and funny animals</h3><div class="people ppl">${people().filter(story).map(card).join("")}</div><h3>More people</h3><div class="people ppl">${people().filter((c) => isHuman(c) && !story(c) && ready(c)).map(card).join("")}</div><h3>Or a magic friend</h3><div class="people">${people().filter((c) => !isHuman(c)).map(card).join("")}</div>`);
    s.querySelector("[data-new]").onclick = make; const need = people().filter((c) => isHuman(c) && (!pics[c.id] || pics[c.id].at !== picAt(c.id)));
    if (need.length && stand()) setTimeout(() => portraits(stage, need, mem.looks, (id, src) => { pics[id] = {src, at: picAt(id)}; const L = mem.looks[id]; if (api.pic && L && (L.h || L.n)) api.pic(id, src, (need.find((c) => c.id === id) || {}).name); el.querySelectorAll("[data-pic]").forEach((i) => { if (i.dataset.pic === id) i.src = src; }); }, () => !over && stage && !busy && s.isConnected), 60);
    s.querySelector("[data-x]").onclick = () => first ? leave() : s.remove();
    for (const b of s.querySelectorAll("[data-p]")) b.onclick = () => { const c = people().find((x) => x.id === b.dataset.p); if (!c) return; keep(); who = c; mem.last = c.id; go(kind === "till" ? "hair" : kind); };
    s.querySelector("[data-new]").focus({preventScroll: true});
  }
  const card = (c) => `<button type="button" class="pickc" data-p="${esc(c.id)}"><span class="pic">${face(c, 70)}</span>${esc(c.name)}${c.mine ? "<small>Yours</small>" : ""}</button>`;
  /* someone new sits down, and the first tool out is the one that changes who they are */
  function make() {
    mem.people = mem.people || []; if (mem.people.length >= 24) mem.people.pop(); keep(); const used = new Set(people().map((c) => c.name)), n = ["Asha", "Leo", "Zara", "Finn", "Priya", "Noah", "Amara", "Eli", "Lucia", "Kofi", "Hana", "Theo", "Leila", "Sam", "Ines", "Omar", "Ruby", "Dev", "Nina", "Hugo", "Maya", "Jude", "Suki", "Ben"].filter((x) => !used.has(x));
    const c = {...someone(), id: "s" + Date.now().toString(36), name: n[Math.floor(Math.random() * n.length)] || "Friend"}; mem.people.unshift(c); who = {...c}; mem.last = c.id; api.save(); go("hair", "person");
  }
  /* skin, eyes, age and clothes stay with the person */
  function person() { if (!who) return false; const {g, age, c, ec, wear} = who, made = (mem.people || []).find((x) => x.id === who.id), p = {}; for (const [k, v] of Object.entries({g, age, c, ec, wear})) if (v !== undefined) p[k] = v; if (made) Object.assign(made, p); else { const L = mem.looks[who.id] = mem.looks[who.id] || {}; L.p = p; if (who.mine) api.skin(who.id, p); } (mem.looks[who.id] = mem.looks[who.id] || {}).at = Date.now(); api.save(); return true; }
  function stand() { if (stage) return stage; try { stage = ctx.stage = new Stage(host, {calm: api.calm, onLost: lost}); wire(); stage.size(); } catch (e) { stage = null; } return stage; }
  function choosePlace() {
    const s = sheet(`<button type="button" class="sbtn x3" data-x>${icon("back")} Back</button><h2>Where shall we go?</h2><p>The whole salon comes with you.</p><div class="people">${PLACES.map(([k, n, e]) => `<button type="button" class="pickc" data-l="${k}"><span class="em" aria-hidden="true">${e}</span>${n}</button>`).join("")}</div>`);
    s.querySelector("[data-x]").onclick = () => s.remove(); for (const b of s.querySelectorAll("[data-l]")) b.onclick = () => { mem.place = b.dataset.l; api.save(); keep(); s.remove(); go(kind); };
  }
  /* ---------- the frame around the picture */
  el.innerHTML = `<div class="s3"></div><div class="stop"><button type="button" class="sbtn round" data-a="leave" aria-label="Leave the salon">${icon("back")}</button><button type="button" class="sbtn who3" data-a="who" title="Choose who is in the chair" aria-label="Choose who is in the chair"></button><span class="gap"></span>
      <div class="seg" role="group" aria-label="Part of the salon"><button type="button" data-k="hair">Hair</button><button type="button" data-k="nails">Nails</button><button type="button" data-k="till">Till</button></div><button type="button" class="sbtn tada" data-a="tada">Ta-da!</button></div>
    <div class="mid"><div class="midb"><button type="button" class="sbtn round" data-a="undo" aria-label="Undo">${icon("undo")}</button><button type="button" class="sbtn round" data-a="restart" aria-label="Start this look again">${icon("turn")}</button><button type="button" class="sbtn round" data-a="place" aria-label="Go somewhere else">${icon("place")}</button><button type="button" class="sbtn round" data-a="zoom" aria-label="Look closer">${icon("zoom")}</button><button type="button" class="sbtn round" data-a="swap" aria-label="Other hand">${icon("swap")}</button></div><div class="say3" role="status"></div></div>
    <div class="opts3"></div><div class="tools3" role="toolbar" aria-label="Tools"></div><div class="veil"><div><i></i>Opening the salon</div></div>`;
  const host = $(".s3"), veil = $(".veil"), wait = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  const ctx = {hairNames: window.KQChars && window.KQChars.HAIR_NAMES, snd, tone: api.tone, calm: api.calm, changed: () => { keep(); bar(); }, person, say(t, ms = 1700) { const b = $(".say3"); if (!b) return; b.textContent = t; b.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => b.classList.remove("on"), ms); }};
  function keep() { if (!room || !who || !room.touched || kind === "till") return; const L = mem.looks[who.id] = mem.looks[who.id] || {}; L[kind === "hair" ? "h" : "n"] = room.save(); L.at = Date.now(); const ids = Object.keys(mem.looks); if (ids.length > 30) { ids.sort((a, b) => (mem.looks[a].at || 0) - (mem.looks[b].at || 0)); delete mem.looks[ids[0]]; }
    if (kind === "hair") { if (who.mine) { const c = api.wear(who.id, room.flatLook(ctx.hairNames), room.arrived); if (c) Object.assign(who, c); } L.sig = sig(who); } api.save(); }
  function measure() { if (!stage) return; stage.size(); const m = $(".mid").getBoundingClientRect(), b = stage.box; stage.free = {x: m.left - b.left, y: m.top - b.top, w: Math.max(80, m.width), h: Math.max(80, m.height)}; 
    // the picture keeps its place when a tool has more or fewer choices, so nothing jumps
    const t = $(".tools3").getBoundingClientRect(); if (kind !== "till" && t.height && t.width) { if (t.width > b.width * .6) stage.free.h = Math.max(80, t.top - m.top - (b.width < 641 ? 96 : 128)); else stage.free.w = Math.max(80, b.left + b.width - 188 - m.left); }
    if (room) room.layout(); }
  /* button pictures nobody has seen yet are made one by one, and never while a finger is down */
  function unmake() { if (maker) { clearTimeout(maker.t); maker.end(); maker = null; } }
  function pictures() {
    const all = icons.hair = icons.hair || {}; const next = () => { if (over || kind !== "hair" || !room || !stage) return unmake(); if (busy || ptr !== null || room.show) { if (maker) maker.t = setTimeout(next, 250); return; } const want = [...el.querySelectorAll("img[data-i]")].map((i) => i.dataset.i), id = [...want, ...maker.ids].find((x) => maker.ids.includes(x) && !all[x]); if (!id) return unmake();
      try { all[id] = maker.make(id); } catch (e) { return unmake(); } el.querySelectorAll("img[data-i]").forEach((i) => { if (i.dataset.i === id) { i.src = all[id]; i.removeAttribute("data-i"); } }); maker.t = setTimeout(next, 40); };
    if (maker || !room || kind !== "hair") return; maker = room.iconMaker(); if (maker.ids.every((x) => all[x])) return unmake(); maker.t = setTimeout(next, 60);
  }
  async function go(k, first) {
    if (busy) return; busy = true; keep(); $(".sheet")?.remove(); veil.classList.remove("off"); veil.querySelector("div").lastChild.textContent = {hair: "Getting the brushes ready", nails: "Getting the polish ready", till: "Opening the till"}[k]; await wait(); if (over) return;
    try {
      if (!stand()) throw new Error("no stage"); stage.stop(); unmake(); if (room) { room.end(); room = null; } kind = k; mixing = null; stage.size();
      const L = mem.looks[who.id] || {}, same = !L.sig || L.sig === sig(who); room = new {hair: HairRoom, nails: NailRoom, till: TillRoom}[k](ctx, who, k === "hair" ? (same ? L.h : null) : L.n, mem.place || "garden"); stage.scene = room.scene; stage.camera = room.camera; if (first) room.setTool(first);
      if (k === "nails" && !icons.nails) icons.nails = room.nailIcons(); draw(); measure(); room.frame(1 / 60); stage.start((dt) => room.frame(dt));
    } catch (e) { busy = false; console.error(e); return broken(); }
    veil.classList.add("off"); busy = false; if (k === "hair") pictures(); if (first) ctx.say("Who will they be?"); else if (k === "hair") ctx.say(room.hello || `Hi! I'm ${who.name}!`, 2600);
  }
  function broken() { try { if (stage) stage.end(); } catch (e) {} stage = room = null; sorry("The salon needs a little rest", "Close some other apps, then open the salon again. Everything you made is safe."); }
  function lost() { if (over || !stage) return; keep(); const k = kind; try { stage.end(); } catch (e) {} stage = room = null; ptr = null; if (lostOnce) return broken(); lostOnce = true; busy = false; go(k); } let lostOnce = false;
  /* ---------- buttons */
  function bar() { if (!room) return; const u = $('[data-a="undo"]'); u.disabled = !room.undoList?.length; }
  function draw() {
    const till = kind === "till"; $(".who3").innerHTML = `<span class="f">${face(who, "face")}</span><b>${esc(who.name)}</b>${icon("swap")}`; for (const b of el.querySelectorAll("[data-k]")) b.setAttribute("aria-pressed", b.dataset.k === kind);
    for (const [a, show] of [["undo", !till], ["restart", !till], ["zoom", kind === "nails"], ["swap", kind === "nails"], ["tada", !till], ["place", true]]) $(`[data-a="${a}"]`).hidden = !show;
    const t = $(".tools3"); t.hidden = till; t.innerHTML = room.tools.map(([id, n]) => `<button type="button" class="tool" data-t="${id}" aria-pressed="${id === room.id}"><img alt="" src="${room.toolIcon(id)}">${n}</button>`).join(""); for (const b of t.children) b.onclick = () => { snd.tap(); mixing = null; room.setTool(b.dataset.t); for (const x of t.children) x.setAttribute("aria-pressed", x === b); options(); measure(); }; options(); bar();
  }
  /* the small face at the top follows the person's new looks */
  function look() { const f = $(".who3 .f"), t = $('[data-t="person"] img, [data-t="skin"] img'); if (!isHuman(who)) return; delete pics[who.id]; if (f) f.innerHTML = pic(who); if (t) t.src = room.toolIcon(kind === "nails" ? "skin" : "person"); }
  function options() {
    const o = room.options(), box = $(".opts3"), top = box.scrollTop, ros = [...box.querySelectorAll(".row3")].map((r) => r.scrollLeft); let h = ""; const same = box.dataset.t === room.id; box.dataset.t = room.id;
    if (o.sizes) h += `<div class="siz3" role="group" aria-label="Thin or thick">${o.sizes.map(([k, n]) => `<button type="button" data-z="${k}" aria-pressed="${k === o.size}"><i class="${k}"></i>${n}</button>`).join("")}</div>`;
    if (o.list) h += `<div class="row3">${o.list.map(([id, n]) => { const src = room.id === "person" ? personIcon(id, room.ch) : room.id === "print" ? room.printIcon(id) : kind === "hair" ? (room.id === "deco" ? room.decoIcon(id, room.colour) : (icons.hair || {})[id]) : room.icon(id, room.colour) || icons.nails[id]; return `<button type="button" class="opt3" data-o="${id}" aria-pressed="${[].concat(o.on).includes(id)}">${src ? `<img alt="" src="${src}">` : kind === "hair" && ["style", "dye", "beads"].includes(room.id) ? `<img alt="" data-i="${id}" src="${BLANK}">` : ""}${n}</button>`; }).join("")}</div>`;
    if (mixing) h += `<div class="hint3">${mixing.a ? "Now tap another colour" : "Tap two colours to mix"}</div>`;
    if (o.colours) { const own = (mem.mix || []).map((c) => [c, "Your colour"]); h += `<div class="row3 cols"><button type="button" class="mixb" data-mix aria-pressed="${!!mixing}" style="${mixing && mixing.a ? `--a:${mixing.a};--b:#fff` : ""}"><i></i>Mix</button>${[...own, ...COLOURS].map(([c, n]) => mixing && c === "rainbow" ? "" : `<button type="button" class="sw3${c === "rainbow" ? " rb" : ""}" data-c="${c}" aria-label="${n}" aria-pressed="${c === room.colour}" ${c === "rainbow" ? "" : `style="background:${c}"`}></button>`).join("")}</div>`; }
    if (o.swatches) h += `<div class="row3 cols">${o.swatches.map(([c, n]) => `<button type="button" class="sw3" data-s="${c}" aria-label="${n}" aria-pressed="${c === o.picked}" style="background:${c}"></button>`).join("")}</div>`;
    box.innerHTML = h; if (same) { box.scrollTop = top; box.querySelectorAll(".row3").forEach((r, i) => { r.scrollLeft = ros[i] || 0; }); }
    for (const b of box.querySelectorAll("[data-o]")) b.onclick = () => { snd.tap(); if (room.choose(b.dataset.o)) { ctx.changed(); } options(); if (room.id === "person") { look(); } }; const m = box.querySelector("[data-mix]"); if (m) m.onclick = () => { snd.tap(); mixing = mixing ? null : {}; options(); measure(); };
    for (const b of box.querySelectorAll("[data-z]")) b.onclick = () => { snd.tap(); if (room.setSize(b.dataset.z)) ctx.changed(); options(); };
    for (const b of box.querySelectorAll("[data-s]")) b.onclick = () => { snd.tap(); room.setColour(b.dataset.s); options(); look(); };
    for (const b of box.querySelectorAll("[data-c]")) b.onclick = () => pickColour(b.dataset.c);
  }
  function pickColour(c) {
    if (mixing) { if (!mixing.a) { mixing.a = c; api.tone(520, .1); return options(); } const r = mixPaint(mixing.a, c); mixing = null; mem.mix = [r.c, ...(mem.mix || []).filter((x) => x !== r.c)].slice(0, 6); api.save(); snd.sparkle(); if (r.say) { const [a, b, x] = r.say, t = `${a[0].toUpperCase() + a.slice(1)} and ${b} make ${x}!`; ctx.say(t); api.speak(t); } else ctx.say("A new colour!"); c = r.c; } else snd.tap();
    if (room.setColour(c)) ctx.changed(); options(); measure();
  }
  /* ---------- touch on the picture: one finger works, others are ignored */
  let ptr = null, wired = false;
  function wire() {
    const at = (e) => { const b = stage.box; return [e.clientX - b.left, e.clientY - b.top]; }, c = host;
    if (wired) return; wired = true;
    on(c, "pointerdown", (e) => { if (!room || ptr !== null || busy || (e.button && e.pointerType === "mouse") || $(".sheet")) return; ptr = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch (x) {} room.down(...at(e)); });
    on(c, "pointermove", (e) => { if (e.pointerId === ptr && room) room.move(...at(e)); }); const up = (e) => { if (e.pointerId !== ptr) return; ptr = null; if (room) room.up(); }; on(c, "pointerup", up); on(c, "pointercancel", up); on(c, "lostpointercapture", up);
    on(window, "resize", () => setTimeout(measure, 60)); on(window, "orientationchange", () => setTimeout(measure, 250)); if (window.ResizeObserver) { watch = new ResizeObserver(() => measure()); watch.observe(host); watch.observe($(".mid")); }
    on(document, "visibilitychange", () => { if (document.hidden) { snd.release(); if (room && ptr !== null) { ptr = null; room.up(); } keep(); } });
  }
  function photo() {
    const c = stage.snap(480), nails = kind === "nails"; keep(); if (api.pic && !nails) try { const s = document.createElement("canvas"); s.width = s.height = 240; s.getContext("2d").drawImage(c, 0, 0, 240, 240); api.pic(who.id, s, who.name); } catch (e) {} if (!api.calm) api.confetti(); api.speak(["Wow! Beautiful!", "Perfect! Beautiful!", "Wow! Perfect!"][Math.floor(Math.random() * 3)]);
    const s = sheet(`<div class="photo"><b>${esc(who.name)}</b></div>${who.mine && !nails ? `<p class="keep3">${esc(who.name)} keeps this hair everywhere.</p>` : ""}<div class="pbtns"><button type="button" class="sbtn" data-x>Keep styling</button><button type="button" class="sbtn" data-n>${nails ? "Do the hair" : "Do the nails"}</button><button type="button" class="sbtn" data-p>Pay at the till</button><button type="button" class="sbtn main" data-w>Who's next?</button></div>`, "see"); s.querySelector(".photo").prepend(c);
    s.querySelector("[data-x]").onclick = () => s.remove(); s.querySelector("[data-n]").onclick = () => go(nails ? "hair" : "nails"); s.querySelector("[data-p]").onclick = () => go("till"); s.querySelector("[data-w]").onclick = () => choosePerson(false); s.querySelector("[data-x]").focus({preventScroll: true});
  }
  for (const b of el.querySelectorAll("[data-a]")) b.onclick = () => {
    const a = b.dataset.a; if (busy && a !== "leave") return; if (a !== "tada" && a !== "undo") snd.tap(); if (a === "leave") return leave(); if (!room) return; if (a === "who") choosePerson(false); if (a === "place") choosePlace(); if (a === "undo") { if (room.undo()) { room.touched = true; keep(); } bar(); options(); } if (a === "restart") { room.restart(); keep(); bar(); options(); } if (a === "zoom") room.zoom(); if (a === "swap") room.swap(); if (a === "tada" && !room.show) room.tada(photo);
  };
  for (const b of el.querySelectorAll("[data-k]")) b.onclick = () => { if (b.dataset.k !== kind && !busy && room) { snd.tap(); go(b.dataset.k); } };
  veil.classList.add("off"); // straight to the fun: somebody is already in the chair. It's whoever was there last time, or the first person on the list.
  const all = people(), back = all.find((c) => api.wants(c.id)) || all.find((c) => c.id === mem.last) || all[0]; who = back; mem.last = back.id; go("hair");
  return {close, get room() { return room; }, get stage() { return stage; }};
}
