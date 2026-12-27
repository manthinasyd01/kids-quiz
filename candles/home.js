/* Kids Quiz House: candles in My house. A plain script, loaded after the house, the family and candles/art.js (HOME_FILES in index.html).
   A candle in a room is a thing {id: "mycandle", x, y, s, f, cd: the card (art.js), v: 1 when it glows}. What came home is kept in S.candles.mine, so a candle can stand in any room of any house, as often as the child likes.
   A tap wakes the magic light or puts it out. No matches, and every candle goes out by itself at bedtime. */
(() => {
const H = window.KQHome, Q = window.KQCandle; if (!H || !Q || H.KINDS.mycandle) return;
const $ = (id) => document.getElementById(id), k = () => H.kit, D = () => Q.store(k().S), ok = (t) => t && t.id === "mycandle" && t.cd && Object.hasOwn(Q.SHAPES, t.cd.k), pick = H.pick;
if (!$("cdCss")) { const l = document.createElement("link"); l.id = "cdCss"; l.rel = "stylesheet"; l.href = "candles/candles.css"; document.head.append(l); }
const look = (t) => { if (!ok(t)) return ""; const c = Q.tidy(t.cd); return c ? Q.pic(c, {lit: !!t.v}) : ""; };
const relook = (t) => { const el = k().elOf(t), b = el && el.querySelector(".tk"); if (b) { b.innerHTML = look(t); el.classList.toggle("cdglow", !!t.v); el.setAttribute("aria-label", H.KINDS.mycandle.name(t)); } };
H.KINDS.mycandle = {
  look, name: (t) => ok(t) ? Q.nameOf(t.cd) + (t.v ? ", glowing" : "") : "",
  react(t) { if (!ok(t)) return; const kit = k(); t.v = t.v ? 0 : 1; relook(t); kit.save(); if (t.v) { [659, 880, 1319].forEach((f, i) => kit.tone(f, .16, i * .09, "sine", .07)); kit.fx(t, "hop"); kit.pops($("stage"), t.x, Math.max(6, t.y - 14 * t.s), ["✨", "✨"]); const s = t.cd.s && t.cd.s[0]; kit.sayBubble({x: t.x, y: Math.max(28, t.y), s: 1}, s ? Q.smellName(s).replace(/^./, (x) => x.toUpperCase()) + "!" : pick(["So cosy!", "Glow, little candle!"])); } else { kit.tone(392, .1); kit.tone(330, .14, .09); } },
};
const cls = H.cls; H.cls = (t) => t.id === "mycandle" && t.v ? cls(t) + " cdglow" : cls(t);
/* lights out: the candles go out with them */
const N = H.KIN && H.KIN.NIGHT; if (N) N.push((on) => { if (on) for (const l of Object.values(k().houseNow().rooms || {})) if (Array.isArray(l)) for (const t of l) if (t.id === "mycandle" && t.v) { t.v = 0; relook(t); } });

/* a place to stand: on a table with nothing on it if there is one, otherwise on the floor where there's space */
const UY = 13 / 44 * 4 / 3, HALF = 1.050 * 13 * 164 / 140 / 2 * 4 / 3, FOOT = HALF * (8 / 82);   // half a candle's picture, in % of the room's height, and the bit under its feet
function place(c) {
  const kit = k(), l = kit.roomList(), F = window.KQFurn, mates = l.filter((o) => o.id === "mycandle"), free = (x, y) => !mates.some((o) => Math.hypot(o.x - x, o.y - y) < 9); let at = null;
  if (F) for (const o of l) { if (at || o.id !== "furn" || !F.known(o.fu)) continue; const q = F.kindOf(o.fu); if (q.act !== "table") continue; const top = o.y - q.h / 2 * UY * o.s, w = q.w * 13 / 44 * o.s; for (const d of [0, -.28, .28]) { const x = o.x + d * w, y = top + 5 - HALF * .8; if (!at && y > 8 && free(x, y)) at = [x, y, .8]; } }
  if (!at) { const xs = [50, 30, 70, 18, 82, 40, 60, 10, 90]; for (const y of [92, 80]) for (const x of xs) if (!at && free(x, y - HALF)) at = [x, y - HALF, 1]; at = at || [20 + Math.random() * 60, 90 - HALF, 1]; }
  if (!kit.addToRoom("mycandle", Math.round(at[0] * 10) / 10, Math.round((at[1] + FOOT) * 10) / 10)) return null; const t = l[l.length - 1]; t.cd = Q.copy(c); delete t.cd.x; t.s = at[2]; kit.unselect(); kit.save(); return t;
}
let note = "", off = null, tidy = false;
function unpack() {
  const d = D(), van = d.van; d.van = []; let n = 0; for (const c of van) { if (!d.mine.some((m) => JSON.stringify(m) === JSON.stringify(c))) d.mine.unshift(c); if (place(c)) n++; } d.mine.splice(Q.MAX); tidy = false;
  note = n === van.length ? "Your candles are here! Tap one to make it glow." : "Your candles are here! The ones that didn't fit are down here."; k().save(); H.show("candles"); k().SOUNDS.bell();
}
const enter = H.draw; H.draw = (kit) => { enter(kit); if (kit && !H.guest && $("stage") && D().van.length) unpack(); if (kit) watch(); };
/* the tapped candle can be moved with buttons, so nothing needs a drag */
const ARR = {l: ["M30 10 14 24 30 38", "Move left", -5, 0], u: ["M10 30 24 14 38 30", "Move up", 0, -5], d: ["M10 18 24 34 38 18", "Move down", 0, 5], r: ["M18 10 34 24 18 38", "Move right", 5, 0]};
function movers() {
  const b = $("tools"), t = H.guest ? null : k().selected(); if (!b || !ok(t) || !b.firstChild || b.querySelector("[data-cmv]")) return;
  b.insertAdjacentHTML("beforeend", Object.entries(ARR).map(([i, [d, n]]) => `<button type="button" data-cmv="${i}" aria-label="${n}"><svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><small>${n.slice(5, 6).toUpperCase() + n.slice(6)}</small></button>`).join(""));
  b.querySelectorAll("[data-cmv]").forEach((x) => x.onclick = () => { const [, , dx, dy] = ARR[x.dataset.cmv], el = k().elOf(t); t.x = Math.max(3, Math.min(97, t.x + dx)); t.y = Math.max(5, Math.min(97, t.y + dy)); if (el) { el.style.left = t.x + "%"; el.style.top = t.y + "%"; } k().tone(500, .05); k().save(); });
}
let eye = null; const watch = () => { if (!eye && window.MutationObserver) { eye = new MutationObserver(() => { if (H.kit && k().here()) movers(); }); eye.observe($("v-house"), {childList: true, subtree: true}); } };
H.LEAVE.push(() => { note = ""; tidy = false; off = null; if (eye) eye.disconnect(); eye = null; });

// ------------------------------------------------------------------ the Candles button
function panel(b) {
  const l = D().mine, esc = k().esc;
  b.innerHTML = `<p class="hnote" role="status">${esc(note)}</p>${l.length ? `<div class="hfgrid cdhgrid">${l.map((c, i) => `<button type="button" class="hfd" data-cd="${i}">${Q.pic(c, {fit: 1})}<small>${esc(Q.nameOf(c))}</small>${tidy ? `<i class="hx" aria-hidden="true">✕</i>` : ""}</button>`).join("")}</div><p class="muted hhint">${tidy ? "Tap a candle to put it away. The ones in your rooms stay." : "<b>Tap</b> a candle to put it in the room. Tap it there to make it glow."}</p>` : `<p class="hhint">Candles you make in the shop come here.</p>`}
    <p class="hclear hrow"><button type="button" class="btn primary" id="cdShopGo">Go to the candle shop</button>${l.length ? `<button type="button" class="btn" id="cdTidy" aria-pressed="${tidy}">${tidy ? "Done" : "Tidy this list"}</button>` : ""}${tidy && off ? `<button type="button" class="btn" id="cdUnd">Undo</button>` : ""}</p>`;
  $("cdShopGo").onclick = () => k().go("candles"); if ($("cdTidy")) $("cdTidy").onclick = () => { tidy = !tidy; note = ""; off = null; panel(b); $(l.length ? "cdTidy" : "cdShopGo").focus(); }; if ($("cdUnd")) $("cdUnd").onclick = () => { l.splice(off.i, 0, off.c); off = null; note = ""; k().save(); panel(b); $("cdTidy").focus(); };
  b.querySelectorAll("[data-cd]").forEach((x) => x.onclick = () => { const i = +x.dataset.cd, c = l[i]; if (!c) return; if (tidy) { off = {c, i}; l.splice(i, 1); k().tone(330, .1); note = Q.nameOf(c) + " is put away."; k().save(); panel(b); $("cdUnd").focus(); return; } const t = place(c); if (!t) return; k().renderStage(); k().fx(t, "hop"); k().tone(700, .1); });
}
H.PARTS.push({id: "candles", n: "Candles", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="13" r="12" fill="#ffd98a" opacity=".45"/><rect x="13" y="22" width="22" height="22" rx="4" fill="#ff7d9a"/><path d="M13 34q3.700-3 7.300 0t7.300 0 7.400 0V40a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#8a63ff"/><rect x="16" y="24" width="4" height="17" rx="2" fill="#fff" opacity=".4"/><path d="M24 23V18" stroke="#3a2430" stroke-width="2.400" stroke-linecap="round"/><path d="M24 19c-5 0-6-5-4-8 2-3 3-5 3-8 4 3 7 6 6 11-1 4-3 5-5 5Z" fill="#ff9a2e"/></svg>`, panel});
H.candles = {place, unpack};
})();
