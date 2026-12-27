/* Her bookshelf inside My house. A plain script, loaded with the other house files (HOME_FILES in index.html). It uses the hooks in houses/README.md: a "My books" button (PARTS) and a thing in the room with its own look (KINDS.mybooks).
   The books on it are S.library.kept. A book opens in the library's own reader, and closing it comes back to the house. */
(() => {
const H = window.KQHome; if (!H || H.KINDS.mybooks) return; const $ = (id) => document.getElementById(id), k = () => H.kit, lib = () => { const d = k().S.library; return d && typeof d === "object" ? d : {}; }, kept = () => Array.isArray(lib().kept) ? lib().kept : [];
const COL = ["#d6452f", "#2f8fc4", "#8a63ff", "#1f9a5e", "#e0457b", "#0d6b62", "#ff8a1f", "#34418f"];
const shelf = (n) => { const m = Math.max(3, Math.min(12, n)); let s = ""; for (let i = 0; i < m; i++) { const r = Math.floor(i / 6), h = 14 + (i * 5) % 5; s += `<rect x="${9 + (i % 6) * 5}" y="${(r ? 41 : 23) - h}" width="4.400" height="${h}" rx=".7" fill="${COL[(i * 3) % 8]}"/><rect x="${9.700 + (i % 6) * 5}" y="${(r ? 41 : 23) - h + 3}" width="3" height="1.200" fill="#fff" opacity=".6"/>`; }
  return `<rect x="4" y="2" width="40" height="44" rx="3" fill="#c98a55"/><rect x="7" y="5" width="34" height="18" rx="1" fill="#7a4d28"/><rect x="7" y="26" width="34" height="15" rx="1" fill="#7a4d28"/>${s}<path d="M4 23H44V26H4ZM4 41H44V46H4Z" fill="#b57947"/>`; };
const pic = () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shelf(kept().length)}</svg>`;
H.KINDS.mybooks = {look: () => `<span style="display:block;width:2.300em">${pic()}</span>`, name: () => "My bookshelf", react: (t) => { k().fx(t, "wob"); k().tone(523, .08); H.show("mybooks"); }, settled: () => false};
const here = () => k().roomList().find((t) => t.id === "mybooks");
function put(x = 24, y = 58) { if (here() || !k().addToRoom("mybooks", x, y)) return null; const t = k().roomList().slice(-1)[0]; t.s = 1.300; const l = k().roomList(); l.splice(l.indexOf(t), 1); l.unshift(t); k().unselect(); k().save(); k().renderStage(); k().fx(t, "hop"); return t; }
const css = () => { if ($("lbCss")) return; const l = document.createElement("link"); l.id = "lbCss"; l.rel = "stylesheet"; l.href = "library/library.css"; document.head.append(l); };
const load = () => Promise.resolve(H.booksFrom ? H.booksFrom() : import("./books.js"));
function panel(b) {
  css(); const ids = kept();
  b.innerHTML = `<div class="lb"><p class="lb-note">${ids.length ? "Tap a book to read it." : "Books you take home from the library live here."}</p><div class="lb-homes" id="lbHomes"></div><div class="lb-acts"><button type="button" class="${ids.length ? "lb-btn" : "lb-go"}" id="lbGo">Go to the library</button>${H.guest || here() ? "" : `<button type="button" class="lb-btn" id="lbPut">Put my bookshelf in this room</button>`}</div></div>`;
  $("lbGo").onclick = () => k().go("library"); if ($("lbPut")) $("lbPut").onclick = () => { if (put()) { panel(b); $("lbGo").focus(); } };
  if (ids.length) load().then((m) => { const g = $("lbHomes"); if (!g) return; g.innerHTML = ids.map((i) => m.bookOf(i)).filter(Boolean).map((x) => `<button type="button" data-hb="${x.id}">${m.coverHtml(x)}</button>`).join(""); g.querySelectorAll("[data-hb]").forEach((x) => x.onclick = () => { window.KQLibraryTo = {book: x.dataset.hb, from: "home"}; k().go("library"); }); }).catch(() => { const g = $("lbHomes"); if (g) g.textContent = "Your books didn't open. Check the internet, then try again."; });
}
H.PARTS.push({id: "mybooks", n: "My books", art: pic, panel});
/* the first book she takes home brings its own bookshelf */
const enter = H.draw; H.draw = (kit) => { enter(kit); if (kit && lib().van && !H.guest && $("stage")) { const h = k().houseNow(), r = k().roomsOf(h), now = r.find((q) => q[0] === h.room) || r[0]; if (now && now[2] === "out") return; delete lib().van; const t = put(); if (t) k().sayBubble(t, "Your books are here!"); else k().save(); } };
})();
