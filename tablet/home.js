/* Kids Quiz House: the toy tablet. A plain script: how it looks, what is saved, how to open it (window.KQTab), and the tablet in My house.
   The tiny game itself is in tablet.js and is only fetched when a child opens a tablet.
   Any place can use it: KQTab.pic("#ff7ab8") draws one, KQTab.open(kit, {c, who, from}) opens one. See README.md in the project files. */
window.KQTab = window.KQTab || (() => {
  const D = document, COLS = [["#ff7ab8", "Pink"], ["#e8392f", "Red"], ["#ff9a3d", "Orange"], ["#ffd23f", "Yellow"], ["#3ccf7e", "Green"], ["#17c1b4", "Teal"], ["#2fa8ee", "Blue"], ["#8a63ff", "Purple"]];
  const hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c || "") ? c : d;
  const mix = (c, k) => "#" + [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16); return Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))).toString(16).padStart(2, "0"); }).join("");
  const next = (c, n = 1) => { const i = COLS.findIndex((x) => x[0] === c); return COLS[((i < 0 ? 0 : i) + 3 * n) % COLS.length][0]; };
  /* our own toy: a chunky case with a little roof for a handle and a star button. On its screen, the game, with a smaller tablet in it, and a smaller one in that */
  function body(c, d) {
    const dk = mix(c, .74), lt = mix(c, 1.45);
    return `<path d="M36 19 60 5 84 19" fill="none" stroke="${dk}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 17 60 3.500 84 17" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="4" y="18" width="112" height="84" rx="15" fill="${dk}"/><rect x="4" y="15" width="112" height="83" rx="15" fill="${c}"/><path d="M10 32a11 11 0 0 1 11-11H66" fill="none" stroke="${lt}" stroke-width="3.500" stroke-linecap="round"/>
      <rect x="13" y="24" width="94" height="60" rx="8" fill="#1d2340"/><rect x="16" y="27" width="88" height="54" rx="5.500" fill="#bfe6ff"/>
      <circle cx="93" cy="37" r="5" fill="#ffd23f"/><path d="M16 58Q36 44 58 55T104 50V72H16Z" fill="#9bdc8a"/><path d="M16 66Q46 56 104 63V72H16Z" fill="#6cc977"/>
      <rect x="27" y="50" width="21" height="17" rx="1.500" fill="#fff1b8"/><path d="M23.500 52 37.500 39 51.500 52Z" fill="#e0457b"/><rect x="34" y="57" width="7" height="10" rx="1.500" fill="#7b4a26"/>
      <path d="M16 71H104V75.500a5.500 5.500 0 0 1-5.500 5.500H21.500a5.500 5.500 0 0 1-5.500-5.500Z" fill="#fff"/><rect x="24" y="73.500" width="19" height="5" rx="2.500" fill="#7a66f0"/><rect x="50.500" y="73.500" width="19" height="5" rx="2.500" fill="#ff9d3f"/><rect x="77" y="73.500" width="19" height="5" rx="2.500" fill="#3ba56b"/>
      <path d="M60 86.200 61.500 89.500 65.100 89.900 62.400 92.300 63.200 95.800 60 94 56.800 95.800 57.600 92.300 54.900 89.900 58.500 89.500Z" fill="#fff"/>${d > 0 ? `<g transform="translate(60 33.500) scale(.31)">${body(next(c), d - 1)}</g>` : ""}`;
  }
  const pic = (c, {deep = 2} = {}) => `<svg class="tbpic" viewBox="0 0 120 104" aria-hidden="true">${body(hex(c, COLS[0][0]), deep)}</svg>`;
  /* what is remembered: the case colour, who plays, and the little things made in the tiny games (g: by level). Never anything from the real game */
  function store(S) {
    let t = S.tablet; if (!t || typeof t !== "object" || Array.isArray(t)) t = S.tablet = {};
    t.c = hex(t.c, COLS[0][0]); if (typeof t.who !== "string") t.who = ""; if (!t.g || typeof t.g !== "object" || Array.isArray(t.g)) t.g = {}; return t;
  }
  let css = null, now = null, busy = false;
  const style = () => css = css || new Promise((ok) => { const l = D.createElement("link"); l.rel = "stylesheet"; l.href = "tablet/tablet.css"; l.onload = ok; l.onerror = () => { l.remove(); css = null; ok(); }; D.head.append(l); setTimeout(ok, 2500); });
  const here = (kit) => kit.alive ? kit.alive() : kit.here ? kit.here() : true;
  /* opens a tablet over the whole screen. kit: what a place was handed (worldKit or the house's). Answers, once it's closed: {popped: true when they went all the way to the ant} */
  async function open(kit, o = {}) {
    if (busy || (now && now.on())) return null; busy = true;
    try { const [m] = await Promise.all([KQTab.from ? KQTab.from() : import("./tablet.js"), style()]); if (!here(kit)) return null; now = m; busy = false; return await m.open(kit, o); } finally { busy = false; }
  }
  const shut = () => { if (now) now.shut(); };
  return {COLS, pic, store, hex, mix, next, style, open, shut};
})();

/* ------------------------------------------------------------------ the tablet in My house */
(() => {
  const H = window.KQHome, T = window.KQTab; if (!H || H.KINDS.toytab) return;
  const $ = (id) => document.getElementById(id), k = () => H.kit, mine = () => T.store(k().S), ok = (t) => t && t.id === "toytab";
  const chars = () => k().roomList().filter((o) => k().isChar(o.id) && !o.z), near = (t, far = 20) => chars().map((o) => [Math.hypot(o.x - t.x, (o.y - t.y) * .75), o]).filter((x) => x[0] < far).sort((a, b) => a[0] - b[0]).map((x) => x[1])[0];
  const wait = (t) => t && k().sayBubble({x: t.x, y: Math.max(28, t.y), s: 1}, "Opening…"), room = () => k().houseNow().room;
  async function play(t, from, c) {
    const kit = k(), at = room(), slow = setTimeout(() => wait(t), 400), who = t && near(t); let r = null;
    try { r = await T.open(kit, {c: c || mine().c, who: who ? who.id.slice(2) : "", from: from || (t && kit.elOf(t))}); }
    catch (e) { clearTimeout(slow); if (kit.here()) { if (t) kit.sayBubble({x: t.x, y: Math.max(28, t.y), s: 1}, "It didn't open. Check the internet."); else if ($("tbNote")) $("tbNote").textContent = "It didn't open. Check the internet, then try again."; } return; }
    clearTimeout(slow); if (!r || !kit.here() || !$("stage")) return; const el = t && room() === at && kit.elOf(t), b = (c && $("tbLane")) || el || $("tbPlay"); if (b) b.focus({preventScroll: true});
    if (r.popped) kit.sayBubble(t && room() === at ? t : {x: 50, y: 50, s: 1}, "Bye bye, giant!");
  }
  H.KINDS.toytab = {
    look: () => T.pic(mine().c), name: () => "Toy tablet",
    react(t) { k().fx(t, "hop"); k().tone(784, .08); k().tone(1175, .1, .07); play(t); },
    /* put down next to somebody: it's their turn */
    settled(t) { if (!ok(t)) return false; const c = near(t, 14); if (!c) return false; mine().who = c.id.slice(2); k().fx(c, "hop"); k().tone(660, .1); k().sayBubble(c, "Ooh, my turn!"); k().save(); return true; },
  };
  /* a tablet from Button Lane that stands in the room can play the tiny game too: tap it, then press Tiny game. (shops/home.js draws it and switches it on) */
  const lane = H.KINDS.lane; if (lane) { const was = lane.react; lane.react = (t) => { was(t); setTimeout(() => {
    const it = H.lane && H.lane.get(t.g), b = $("tools"); if (!it || it.k !== "tablet" || !b || !b.firstChild || $("tbLane") || H.guest || k().selected() !== t) return;
    b.insertAdjacentHTML("beforeend", `<button type="button" id="tbLane">${T.pic(it.c, {deep: 1}).replace("<svg ", '<svg width="30" height="26" ')}<small>Tiny game</small></button>`); $("tbLane").onclick = () => { k().tone(784, .08); play(t, null, T.hex(it.c, "")); };
  }, 0); }; }
  if (!$("tbHome")) { const s = document.createElement("style"); s.id = "tbHome"; s.textContent = `.tbpic{display:block;overflow:visible}.tk>.tbpic{width:1.250em;height:1.080em}.tbplay{display:grid;justify-items:center;gap:4px;width:min(100%,300px);margin:0 auto 6px;border:3px solid var(--line);border-radius:26px;background:#fff;padding:14px 16px 12px;font:700 1.375rem/1.1 Fredoka,sans-serif;color:var(--world);transition:transform .12s}.tbplay .tbpic{width:min(100%,210px)}.tbplay:active{transform:scale(.97)}@media (prefers-reduced-motion:reduce){.tbplay{transition:none}}`; document.head.append(s); }
  function put(note) {
    const kit = k(), l = kit.roomList(), xs = [50, 30, 70, 18, 82], x = xs.find((v) => !l.some((o) => Math.hypot(o.x - v, o.y - 78) < 12)) || 50; if (!kit.addToRoom("toytab", x, 78)) return;
    kit.save(); kit.renderStage(); const t = l[l.length - 1]; kit.fx(t, "hop"); note.textContent = "There it is! Tap it to play.";
  }
  function panel(b, msg = "") {
    const d = mine();
    b.innerHTML = `<button type="button" class="tbplay" id="tbPlay">${T.pic(d.c)}<span>Play on the tablet</span></button><p class="hnote" role="status" id="tbNote">${msg}</p>
      <h3 class="tsub">Case colour</h3><div class="hdots">${T.COLS.map(([c, n]) => `<button type="button" class="hdot" data-tbc="${c}" aria-label="${n}" aria-pressed="${c === d.c}" style="background:${c}"></button>`).join("")}</div>
      <p class="hclear"><button type="button" class="btn" id="tbPut">Put it in this room</button></p>`;
    $("tbPlay").onclick = () => { k().tone(784, .08); k().tone(1175, .1, .07); play(null, $("tbPlay")); }; $("tbPut").onclick = () => put($("tbNote"));
    b.querySelectorAll("[data-tbc]").forEach((x) => x.onclick = () => { mine().c = x.dataset.tbc; k().save(); k().tone(620, .08); if (k().roomList().some(ok)) k().renderStage(); panel(b); const f = b.querySelector(`[data-tbc="${x.dataset.tbc}"]`); if (f) f.focus(); });
  }
  H.PARTS.push({id: "tablet", n: "Tablet", art: () => T.pic(H.kit ? mine().c : "", {deep: 1}).replace('viewBox="0 0 120 104"', 'viewBox="0 -8 120 120"'), panel});
  H.LEAVE.push(() => T.shut());
})();
