/* Kids Quiz House: Button Lane, a little street with four shops: laptops, tablets, diaries, and everything to play teacher.
   open(box, kit) and close(), as in my-world/README.md. Flat drawings only. Each shop's own code (apps, diary, teach) is fetched the first time it's opened.
   Everything is free and open from the start: no prices, counters, locks or timers. What a child types, writes or draws stays on this device.
   One click listener on the root runs every button: data-do="name:argument" calls the screen's own A.do.name(argument), or one of the shared ones here. */
import * as G from "./gear.js";
import {LINES} from "./lines.js";
import {kind} from "./kind.js";
import {street} from "./street.js";
import {shop, bench, thing, friend} from "./shop.js";

const V = new URL(".", import.meta.url).href, $ = (s, r) => (r || document).querySelector(s), pick = (a) => a[Math.floor(Math.random() * a.length)];
const list = (x) => Array.isArray(x) ? x : [], obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
export const MAX = 30;
export const SHOPS = {
  laptop: {n: "Laptop shop", sign: "Clackety's", c: "#6a4be0", c2: "#ffc531", wall: "#e9e3ff", who: {id: "k-juno", name: "Juno", t: "kid", c: "#6e4429", h: "locs", hc: "#2b1d14", e: "happy", m: "grin", a: "glasses"}, look: {b: 2, w: "hoodie", c1: "#ffc531", c2: "#2b3a7a"}},
  tablet: {n: "Tablet shop", sign: "Tippy Tap", c: "#0f7f76", c2: "#ff8a1f", wall: "#d9f5ee", who: {id: "k-noor", name: "Noor", t: "kid", c: "#c68642", h: "none", hc: "#2b1d14", e: "happy", m: "smile", a: "none"}, look: {b: 3, w: "dress", c1: "#ff8a1f", c2: "#0f7f76", pat: "spots", pc: "#ffe0b8", cov: "scarf", cc: "#17b3a6"}},
  diary: {n: "Diary shop", sign: "Dear Me", c: "#b0315f", c2: "#ffd84a", wall: "#ffe3ee", who: {id: "k-daisy", name: "Daisy", t: "kid", c: "#f3d3b0", h: "bun", hc: "#c5cbd8", e: "happy", m: "smile", a: "glasses"}, look: {b: 0, w: "jumper", c1: "#d63d6f", c2: "#5a6076", pat: "hearts", pc: "#ffd3e2", wheels: 1}},
  kit: {n: "Teacher shop", sign: "Chalk & Cheer", c: "#17653f", c2: "#ff7ab8", wall: "#fff0c9", who: {id: "k-bello", name: "Mr Bello", t: "kid", c: "#8d5a3a", h: "buzz", hc: "#2b1d14", e: "happy", m: "smile", a: "none"}, look: {b: 3, w: "shirt", c1: "#8fd14f", c2: "#5a3a26", pat: "checks", pc: "#ffffff", beard: "short"}},
};
let A = null;

/* the save: S.lane. Everything may be missing or odd, so every part is checked */
export function data(kit) {
  const D = kit.S.lane = obj(kit.S.lane), seen = new Set();
  D.mine = list(D.mine).filter((x) => G.known(x) && typeof x.id === "string" && !seen.has(x.id) && seen.add(x.id)).slice(0, MAX); for (const x of D.mine) { if (x.n !== undefined) x.n = String(x.n).slice(0, 16); if (x.d !== undefined) x.d = obj(x.d); }
  D.van = list(D.van).filter((id) => seen.has(id)); D.gave = obj(D.gave); for (const k in D.gave) if (!G.known(D.gave[k])) delete D.gave[k]; D.class = obj(D.class); if (D.teacher && !obj(D.teacher).id) delete D.teacher;
  return D;
}
const script = (src, on) => window[on] ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = V + src; s.onload = () => ok(); s.onerror = () => { s.remove(); no(new Error("lane")); }; document.head.append(s); });
const css = () => $("#lnCss") ? Promise.resolve() : new Promise((ok) => { const l = document.createElement("link"); l.id = "lnCss"; l.rel = "stylesheet"; l.href = V + "lane.css"; l.onload = l.onerror = () => ok(); document.head.append(l); setTimeout(ok, 1500); });

function make(box, kit) {
  const timers = new Set(), bye = []; let warned = false;
  const a = A = {kit, box, G, D: data(kit), do: {}, view: "", arg: "", item: null, from: "", calm: kit.calm, esc: kit.esc, pick, gone: null, SHOPS, MAX,
    later(fn, ms) { const t = setTimeout(() => { timers.delete(t); if (A === a && kit.alive()) fn(); }, ms); timers.add(t); return t; }, stopLater(t) { clearTimeout(t); timers.delete(t); },
    stop() { timers.forEach(clearTimeout); timers.clear(); while (bye.length) try { bye.pop()(); } catch (e) {} }, bye: (fn) => bye.push(fn),
    save: () => { kit.save(); clearTimeout(picT); picT = setTimeout(keepPics, 1500); }, tone: kit.tone, ding: (n = 0) => kit.tone(600 + n * 80, .08), chime: () => [660, 880].forEach((f, i) => kit.tone(f, .16, i * .1)), low: () => kit.tone(330, .1),
    note(words) { const e = $(".lnsay", a.root); if (!e) return; if (e.textContent === words) { e.textContent = ""; void e.offsetWidth; } e.textContent = words; if (!a.calm) { e.classList.remove("lnpop"); void e.offsetWidth; e.classList.add("lnpop"); } },
    /* say a line out loud and show it. Only lines from lines.js are ever spoken */
    say(key, quiet) { const t = pick(LINES[key] || [""]); a.note(t); if (!quiet && t) kit.speak(t); return t; },
    everyone: () => [...kit.chars(), ...list(obj(kit.S.kin).own), ...kit.friends, ...window.KQGrown.PEOPLE].filter((x, i, l) => x && x.id && l.findIndex((y) => y && y.id === x.id) === i),
    person: (id) => a.everyone().find((x) => x.id === id) || null, name: (id) => (a.person(id) || {}).name || "Friend",
    grown: (p) => !!p && !!p.look, fig: (p, o = {}) => !p ? "" : p.look ? window.KQGrown.draw(p, p.look, o) : kit.charSvg(p, 100, o.arms === "up" ? {arms: "up"} : undefined),
    face: (p) => !p ? "" : p.look ? window.KQGrown.draw(p, p.look).replace(/viewBox="[^"]*"/, `viewBox="${p.look.wheels ? "14 -42" : "14 -76"} 72 72"`) : kit.charSvg(p, "face"),
    /* a few people who are out shopping: whoever has something from the lane first, then the child's own characters, then friends and grown-ups */
    crowd(n, not = []) { const all = a.everyone().filter((p) => !not.includes(p.id)), has = all.filter((p) => a.D.gave[p.id]), own = kit.chars().filter((p) => !has.includes(p) && !not.includes(p.id)), rest = all.filter((p) => !has.includes(p) && !own.includes(p)).sort(() => Math.random() - .5), out = [...has.slice(-Math.ceil(n / 2)), ...own.slice(-2)]; const tall = rest.find((p) => p.look); if (tall && !out.some((p) => p.look)) out.push(tall); for (const p of rest) if (!out.includes(p)) out.push(p); return out.slice(0, n); },
    get: (id) => a.D.mine.find((x) => x.id === id), fresh: (it) => ({...JSON.parse(JSON.stringify(it)), id: "g" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36)}),
    kind,
    stored(ok) { if (!ok && !warned) { warned = true; a.say("notsaved"); } return ok; },
    go, paint, head, dots, opts, sayBox, focus, fit: () => { const w = a.root.clientWidth || 700; return w; },
    async part(name) { const m = await PARTS[name](); if (A !== a || !kit.alive()) throw 0; return m; },
  };
  /* the outside of each thing, for My things (my-world/README.md). A diary is always drawn shut, and nothing written in it is ever read here */
  let picT = 0; const keepPics = () => { if (kit.pics) import("../things.js").then((m) => { if (A === a && kit.alive()) kit.pics(a.D.mine.map((it) => [m.laneId(it), () => G.pic(it), G.nameOf(it)])); }).catch(() => {}); }; picT = setTimeout(keepPics, 1200);   // its own timer, since a new screen clears the others
  return a;
}
const PARTS = {apps: () => import("./apps.js"), diary: () => import("./diary.js"), teach: () => import("./teach.js")};

// ------------------------------------------------------------------ drawing the page
/* swaps the inside of an element, keeping the keyboard's place and how far lists were scrolled */
function paint(el, html) {
  const f = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.do : null; el.innerHTML = html;
  if (f) { const b = [...el.querySelectorAll("[data-do]")].find((x) => x.dataset.do === f && !x.disabled); if (b) b.focus({preventScroll: true}); }
}
const focus = (sel) => { const e = $(sel, A.root); if (e) try { e.focus({preventScroll: true}); } catch (x) {} };
const head = (title, back, label) => `<header class="lnhead">${back ? `<button type="button" class="lnbtn lnback" data-do="${back}"><span aria-hidden="true">‹</span> ${label}</button>` : ""}<h3 tabindex="-1" data-start>${title}</h3></header>`;
const sayBox = (fig = "") => `<div class="lnkeep">${fig ? `<div class="lnfig" aria-hidden="true">${fig}</div>` : ""}<p class="lnsay" role="status" aria-live="polite"></p></div>`;
/* colour buttons, and picture buttons to choose from */
const dots = (key, now, label, cols = G.COLS) => `<div class="lndots" role="group" aria-label="${label}">${cols.map((c) => { const [h, n] = Array.isArray(c) ? c : [c, G.COL_NAMES[c] || "Colour"]; return `<button type="button" data-do="${key}:${h}" aria-label="${n}" aria-pressed="${now === h}"><i style="--c:${h}">${now === h ? `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 4 8-9" fill="none" stroke="${["#ffffff", "#ffc531", "#8fd3ff", "#8fd14f", "#fffdf4", "#ffeaf2", "#e9f5ff", "#eafaef", "#fff6d2", "#f0eaff"].includes(h) ? "#1d2340" : "#fff"}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""}</i></button>`; }).join("")}</div>`;
const opts = (key, items, now, art, cls = "") => `<div class="lnopts ${cls}" role="group">${items.map(([id, n]) => `<button type="button" data-do="${key}:${id}" aria-pressed="${Array.isArray(now) ? now.includes(id) : now === id}"><span class="lnop">${art(id)}</span><b>${A.esc(n)}</b></button>`).join("")}</div>`;

const VIEWS = {street, shop, bench, thing, friend,
  use: (a, el, id) => { const it = a.get(id); if (!it) return go("street"); const name = {laptop: "apps", tablet: "apps", diary: "diary", kit: "teach"}[it.k]; more(a, el, name, (m) => m.use(a, el, it)); },
  corner: (a, el, x) => more(a, el, "teach", (m) => m.corner(a, el, x)), teacher: (a, el, x) => more(a, el, "teach", (m) => m.teacher(a, el, x))};
/* a part that's fetched the first time. If it doesn't come, there's a way to try again */
function more(a, el, name, fn) {
  const v = a.view, g = a.arg; el.innerHTML = `<p class="lnwait" role="status">Opening…</p>`;
  a.part(name).then((m) => { if (a.view === v && a.arg === g) { el.innerHTML = ""; fn(m); land(el); } }).catch((e) => { if (e === 0 || A !== a) return; el.innerHTML = `<div class="lnwait"><h3 tabindex="-1" data-start>That didn't open</h3><p>Check the internet, then try again.</p><button type="button" class="lnbtn main" data-do="again">Try again</button> <button type="button" class="lnbtn" data-do="go:street">Back to the lane</button></div>`; a.do = {again: () => go(v, g)}; if (e && e.stack) console.error(e); });
}
const land = (el) => { const h = $("[data-start]", el), f = document.activeElement; if (h && (!f || f === document.body || !f.isConnected || !A.box.contains(f))) try { h.focus({preventScroll: true}); } catch (e) {} };
function go(view, arg = "", o = {}) {
  A.stop(); A.kit.hush(); A.do = {}; A.view = VIEWS[view] ? view : "street"; A.arg = arg; A.opt = o;
  const el = $(".lnv", A.root); el.className = "lnv v-" + A.view; el.innerHTML = ""; VIEWS[A.view](A, el, arg); if (A) land(el);
  if (!o.stay) try { if (scrollY > 90) scrollTo(0, 0); } catch (e) {}
}
const SHARED = {
  go: (v) => { A.ding(1); const [w, ...r] = v.split("/"); go(w, r.join("/")); },
  home: () => { A.chime(); A.kit.saveNow(); A.kit.go("home"); },
};
function click(e) {
  const b = e.target.closest("[data-do]"); if (!A || !b || b.disabled || !A.root.contains(b)) return; const [k, ...rest] = b.dataset.do.split(":"), v = rest.join(":"), fn = A.do[k] || SHARED[k]; if (fn) fn(v, b, e);
}

export async function open(box, kit) {
  const to = window.KQLaneTo; window.KQLaneTo = null; await Promise.all([css(), script("../office/grown.js", "KQGrown")]); if (!kit.alive()) return;
  box.innerHTML = `<div class="lane"><div class="lnv"></div></div>`; const a = make(box, kit); a.root = $(".lane", box); a.root.onclick = click;
  a.back = to && to.back === "home" ? "home" : "";
  const it = to && to.use && a.get(to.use); if (it) go("use", it.id); else if (!to && kit.want && a.get(kit.want)) go("thing", kit.want); else if (to && to.shop && SHOPS[to.shop]) go("shop", to.shop); else if (to && to.corner) go("corner"); else go("street");
}
export function close() { if (!A) return; const a = A; a.stop(); A = null; a.kit.hush(); }
window.KQLane = {close, G, get at() { return A && A.view; }, get a() { return A; }};
