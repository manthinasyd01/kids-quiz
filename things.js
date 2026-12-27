/* My things: one page in My World with everything a child has made. Loaded only when it's opened, or when a place hands over a picture.
   What is listed comes from the player's own save, so it's always true. The little pictures live beside it on this device (IndexedDB, not the 5 MB the save shares),
   never leave it, and are drawn again by their place if they go missing. Nothing here is counted, scored or compared.
   How a place joins in: /my-world/README.md in the project files. */
const DB = "kqhThings", BOX = "pics", OLD = 400;
let db = null;
const base = () => db || (db = new Promise((ok) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(BOX); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } }));
const run = async (mode, fn) => { const d = await base(); if (!d) return null; return new Promise((ok) => { try { const t = d.transaction(BOX, mode), r = fn(t.objectStore(BOX)); t.oncomplete = () => ok(r ? r.result : null); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } }); };
/* a short name for a thing: its own id if it has one, or a sum of everything about it, so a changed thing gets a new picture */
export function idOf(x) { if (typeof x === "string") return x; const s = JSON.stringify(x) || ""; let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); }
const front = (pid, place = "") => `${pid}|${place}${place ? "|" : ""}`, span = (f) => IDBKeyRange.bound(f, f + "\uffff");
const asPic = (src) => { if (!src) return ""; if (src.toDataURL) return src.toDataURL("image/webp", .86); const s = String(src), i = s.indexOf("<svg"); if (i >= 0) { let v = s.slice(i, s.lastIndexOf("</svg>") + 6); if (!/^<svg[^>]*xmlns=/.test(v)) v = v.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'); return "data:image/svg+xml," + encodeURIComponent(v); } return /^data:image\//.test(s) ? s : ""; };
export async function put(pid, place, id, src, name) { try { const u = asPic(src); if (u) await run("readwrite", (b) => b.put({u, n: name || ""}, front(pid, place) + idOf(id))); } catch (e) {} }
/* draw the pictures that are missing, one at a time and never in a hurry, while the child plays */
export async function fill(pid, place, list, alive) {
  const have = new Set(await run("readonly", (b) => b.getAllKeys(span(front(pid, place)))) || []); if (!db || !(await db)) return;
  for (const [id, draw, name] of list) { if (have.has(front(pid, place) + idOf(id))) continue; await new Promise((r) => setTimeout(r, 450)); if (!alive()) return; try { await put(pid, place, id, draw(), name); } catch (e) {} }
}
/* a player who is removed or starts again takes their pictures with them */
export const forget = (pid) => run("readwrite", (b) => b.delete(span(front(pid))));
async function load(pid) { const f = front(pid), d = await base(), out = new Map(); if (!d) return out; await new Promise((ok) => { try { const r = d.transaction(BOX).objectStore(BOX).openCursor(span(f)); r.onsuccess = () => { const c = r.result; if (!c) return ok(); out.set(String(c.key).slice(f.length), c.value); c.continue(); }; r.onerror = () => ok(); } catch (e) { ok(); } }); return out; }

const list = (x) => Array.isArray(x) ? x.filter(Boolean) : [], obj = (x) => x && typeof x === "object" ? x : {}, cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const BAKES = {cake: "Cake", cup: "Cupcake", cookie: "Cookies", bread: "Bread", donut: "Doughnut", pie: "Pie"};
const WEAR = {dress: "Dress", top: "Top", bottom: "Skirt or pants", shoes: "Shoes", hat: "Hat"};
/* what each place has, in the order it's shown. {id, n: name, pic: a picture to use straight away, go: how to open it, only: 1 to leave it out until its picture is there} */
const OF = [
  ["Homes", "home", (S, X) => list(S.houses).map((h, i) => ({id: "h" + i, n: h.n || X.houseName(h), pic: X.homeArt(h), go: () => { S.active = i; X.go(h.type === "flat" ? "flats" : "home"); }})).concat(X.town() ? [{id: "town", n: obj(S.town).name || "My town", pic: X.art("town"), go: () => X.go("town")}] : [])],
  ["Characters", "chars", (S, X) => list(S.chars).map((c) => ({id: c.id, n: c.name, pic: X.charSvg(c, 90), go: () => X.go("chars", c.id)}))],
  ["Clothes", "dressup", (S, X) => list(S.clothes).map((d) => { const c = list(S.chars).find((x) => x.o === "mine" && x.mk && x.mk.id === d.id) || list(S.chars)[0]; return {id: d.id, n: "Clothes I made", pic: X.clothes(d), go: () => X.go("chars", c && c.id)}; }).concat(list(obj(S.dressup).made).map((m) => ({id: m, n: WEAR[m.k] || cap(String(m.k)), go: () => X.go("dressup", m.mid)})))],
  ["Hair and nails", "salon", (S) => Object.entries(obj(obj(S.salon).looks)).filter(([, L]) => L && (L.h || L.n)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([id]) => ({id, n: "A new look", only: 1}))],
  ["Workshop", "workshop", (S, X) => { const out = []; for (const k of ["car", "robot"]) list(obj(obj(S.builds)[k]).list).forEach((b, i) => { if (X.built(k, b)) out.push({id: k + i, n: b.n || cap(k), pic: X.buildSvg(k, b), go: () => { S.builds[k].active = i; X.go(k); }}); });
    const old = X.shopPics(); for (const [k, n] of [["rocket", "Rocket"], ["bike", "Bike"], ["circuit", "Electronics"], ["machine", "Machine"]]) list(obj(obj(S.shop)[k]).list).forEach((d, i) => out.push({id: k + ":" + d.id, n: d.n || n, pic: old[k + ":" + d.id] || "", go: () => { S.shop[k].at = i; X.go(k); }})); return out; }],
  ["Bakery", "bakery", (S) => list(obj(S.bakery).shelf).filter((c) => !c.x).map((c) => ({id: c, n: c.w || BAKES[c.k] || "Something yummy"}))],
  ["Food I made up", "restaurant", (S) => list(obj(S.cook).made).map((m) => ({id: m, n: m.name})).reverse()],
  ["Candles", "candles", (S) => { const d = obj(S.candles), seen = new Set(); return [...list(d.shelf), ...list(d.van), ...list(d.mine)].filter((c) => !c.x).map((c) => ({id: c, n: c.n || "Candle"})).filter((t) => { const i = idOf(t.id); if (seen.has(i)) return false; seen.add(i); return true; }); }],
  ["Dogs", "dog", (S) => list(obj(S.pets).dogs).map((d) => ({id: dogId(d), n: d.n || "My dog", want: d.id}))],
  ["Celebrations", "party", (S, X) => Object.keys(obj(obj(S.party).d)).map((k) => ({id: k, n: "My celebration", only: 1, go: () => { [S.party.m, S.party.h] = k.split("/"); X.go("party"); }}))],
  ["School pictures", "school", (S) => list(obj(S.school).wallArt).map((p) => ({id: p, n: "My picture"})).reverse()],
  ["North Pole", "northpole", () => [{id: "sleigh", n: "My sleigh", only: 1}]],
  ["Ballroom", "ballroom", () => [{id: "cake", n: "The big cake", only: 1}]],
  ["Monster Wood", "monsters", () => [{id: "sword", n: "My sword", only: 1}, {id: "shield", n: "My shield", only: 1}]],
  ["Water park", "waterpark", () => [{id: "park", n: "My water park", only: 1}]],
  ["Books", "library", (S) => list(obj(S.library).kept).filter((id) => typeof id === "string").map((id) => ({id, n: "A book", only: 1}))],
  // from Button Lane: only how a thing looks from the outside. What's written in a diary is kept somewhere else, and nothing here reads it
  ["From Button Lane", "lane", (S) => list(obj(S.lane).mine).map((it) => ({id: laneId(it), n: it.n || {laptop: "Laptop", tablet: "Tablet", diary: "Diary", kit: "Teacher thing"}[it.k] || "Something nice", want: it.id})).reverse()],
  ["Office", "office", (S, X) => obj(obj(S.office).co).n ? [{id: "co", n: S.office.co.n, pic: X.art("office")}] : []],
  ["Trips", "airport", (S, X) => X.trips().map((p, i) => ({id: "t" + i, n: p.n || "A trip", pic: p.u}))],
];
export const laneId = ({d, n, ...look}) => look;
export const dogId = (d) => [d.id, d.b, d.c, d.c2, d.c3, d.p, d.ec, d.w];

let turn = 0;
export async function open(root, X) {
  const my = ++turn, {S, esc} = X, pics = await load(X.pid); if (my !== turn || !X.alive()) return; const seen = new Set(), w = window.innerWidth || 800, FIRST = w >= 1000 ? 10 : w >= 560 ? 8 : 6;
  const groups = [...OF.map(([n, place, fn]) => ({n, place, fn})), ...X.places.filter((p) => p.things).map((p) => ({n: p.n, place: p.id, fn: p.things}))].map((g) => {
    let l = []; try { l = g.fn(S, X) || []; } catch (e) { l = []; } const items = []; for (const t of l) { const key = g.place + "|" + idOf(t.id), p = pics.get(key); seen.add(key); if (!p && t.only) continue; items.push({...t, n: String((p && p.n) || t.n || g.n), u: t.pic ? asPic(t.pic) : p ? p.u : asPic(X.art(g.place)), plain: !t.pic && !p}); } return {...g, items}; }).filter((g) => g.items.length);
  for (const k of pics.keys()) if (!seen.has(k)) run("readwrite", (b) => b.delete(front(X.pid) + k));   // the picture of something that's gone or has changed
  root.innerHTML = groups.length ? groups.map((g, i) => `<section class="tgroup" aria-labelledby="tg${i}"><h3 id="tg${i}">${esc(g.n)}</h3><div class="tgrid" data-g="${i}"></div></section>`).join("") : `<div class="tnone">${X.art("workshop")}<p>The things you make will live here.</p><button type="button" class="go" id="tMake">Make something</button></div>`;
  const card = (t, i, j) => `<button type="button" class="tcard${t.plain ? " tplain" : ""}" data-t="${i}.${j}"><span class="tpic"><img alt="" loading="lazy" decoding="async" src="${esc(t.u)}"></span><b>${esc(t.n)}</b></button>`;
  const show = (i, all) => { const g = groups[i], l = all ? g.items : g.items.length > FIRST ? g.items.slice(0, FIRST - 1) : g.items, el = root.querySelector(`[data-g="${i}"]`); el.innerHTML = l.map((t, j) => card(t, i, j)).join("") + (l.length < g.items.length ? `<button type="button" class="tcard tall" data-all="${i}" aria-label="See all: ${esc(g.n)}"><b>See all</b></button>` : ""); };
  groups.forEach((g, i) => show(i));
  root.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.id === "tMake") return X.go("workshop"); if (b.dataset.all) { const i = +b.dataset.all; X.tap(); show(i, true); const n = root.querySelector(`[data-t="${i}.${FIRST - 1}"]`); if (n) n.focus({preventScroll: true}); return; } if (!b.dataset.t) return;
    const [i, j] = b.dataset.t.split("."), g = groups[i], t = g.items[j]; X.tap(); if (t.go) t.go(); else X.go(g.place, t.want || idOf(t.id)); };
}
