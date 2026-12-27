/* Ease of use, for the whole game: one small file, loaded once, that every place gets without doing anything.
   1. Focus keeper: when a screen redraws, the keyboard, a switch or a screen reader carries on from the same button.
   2. Helping hand: every picture that is touched, dragged or drawn on can also be used from the keyboard.
   3. Tap, then tap: a grown-up can switch dragging off. One tap picks up, holds or starts a line, the next tap finishes.
   4. The words that are spoken are shown, when they are not on the screen already.
   5. Panels that open over the game keep the keyboard inside, and Escape closes them.
   How it works and how to use it from a place: /standards/README.md in the project files. */
(() => {
  "use strict";
  const D = document, KEY = "kqhVoice", $ = (id) => D.getElementById(id);
  let pref = {}; try { pref = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  const css = D.createElement("style");
  css.textContent = `[tabindex="-1"]:focus{outline:0}
canvas:focus-visible,[role=application]:focus-visible,.pen:focus-visible,[data-hand]:focus-visible{outline:4px solid #1d2340;outline-offset:-4px;box-shadow:inset 0 0 0 7px #fff}
#kqHand{position:fixed;left:0;top:0;width:52px;height:60px;z-index:95;pointer-events:none;transition:transform .09s linear}#kqHand svg{width:100%;height:100%;display:block;transition:scale .12s;transform-origin:30% 10%}#kqHand.on svg{scale:.84}#kqHand.on path{fill:#ffd45c}
#kqCap{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:96;width:max-content;max-width:min(92vw,620px);padding:8px 18px 9px;border-radius:18px;background:#1d2340;color:#fff;font:600 18px/1.3 Fredoka,Nunito,sans-serif;text-align:center;pointer-events:none;box-shadow:0 4px 14px rgba(29,35,64,.35)}
@media (prefers-reduced-motion:reduce){#kqHand,#kqHand svg{transition:none}}
@media (forced-colors:active){button,[role=button],input,select,textarea{border:2px solid ButtonText!important}[aria-pressed=true],[aria-selected=true]{outline:3px solid Highlight!important}}`;
  D.head.append(css);

  /* ---------- 1. the focus keeper */
  let last = null, keys = false, byKey = null;   // byKey: the picture that was reached with the keyboard. One that was only touched leaves the arrow keys to the place
  const seen = (e) => { for (let x = e; x && x !== D; x = x.parentElement) if (x.hidden || x.inert || x.style.display === "none") return false; return e.isConnected; };
  const nameOf = (e) => (e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const dataOf = (e) => Object.entries(e.dataset).map(([k, v]) => k + "=" + v).join("&");
  D.addEventListener("focusin", (e) => {
    const el = e.target; if (!el || el === D.body) return; byKey = keys ? el : null;
    const up = []; for (let x = el.parentElement; x && x !== D.body; x = x.parentElement) up.push(x);
    const box = up.find((x) => x.id) || up[0];
    last = {el, id: el.id, tag: el.tagName, name: nameOf(el), data: dataOf(el), cls: (el.getAttribute("class") || "").split(" ")[0], up, at: box ? [...box.querySelectorAll(el.tagName)].indexOf(el) : -1, box: box && box.id};
  });
  const go = (e) => { try { e.focus({preventScroll: true}); } catch (x) {} return D.activeElement === e; };
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
  function mend() {
    if (!last || (last.el.isConnected && seen(last.el) && !last.el.disabled) || D.hidden) return; const now = D.activeElement; if (now && now !== D.body && now.isConnected) return;
    const L = last, near = L.up.find((x) => seen(x)) || D.querySelector("main") || D.body, ok = (e) => e && seen(e) && !e.disabled && !(typing(e) && !keys);
    const within = [...near.querySelectorAll(L.tag)].filter(ok);
    const to = (L.id && ok($(L.id)) && $(L.id)) || (L.data && within.find((e) => dataOf(e) === L.data)) || (L.name && within.find((e) => nameOf(e) === L.name && (e.getAttribute("class") || "").split(" ")[0] === L.cls));
    if (to && go(to)) return;
    // the button itself has gone: start at the top of what is there now
    const main = D.querySelector("main"), zone = near === D.body || near === main || (main && near.contains(main)) ? [...D.querySelectorAll("main > section")].find(seen) || near : near;
    const pop = [...D.querySelectorAll("[role=dialog]")].filter(seen).pop(), root = pop || zone;
    for (let z = root; z && z !== D.body; z = z.parentElement) {   // an emptied toolbar holds nothing, so look around it
      const h = [...z.querySelectorAll("h1,h2,h3,[data-start]")].find(seen);
      if (h) { if (!h.hasAttribute("tabindex")) h.tabIndex = -1; if (go(h)) return; }
      const b = [...z.querySelectorAll("button,a[href],[tabindex='0']")].find(ok); if (b && go(b)) return;
    }
  }
  const soon = () => { setTimeout(mark, 40); for (const t of [350, 1000]) setTimeout(mend, t); };
  D.addEventListener("click", soon, true); D.addEventListener("submit", soon, true);
  D.addEventListener("pointerdown", (e) => { if (e.isTrusted !== false) keys = false; }, true);

  /* ---------- 2 and 3. the helping hand */
  // pictures that listen for a finger. A place can add its own with data-hand="What it is".
  const HAND = "canvas.stage3d,canvas.du-cloth,#stage,#bStage,#hPad,#fuPad,#sPad,#cmStage.pen,#phCv,.pty-pad canvas,[data-hand]";
  const LABEL = {phCv: "Your photo", stage: "The room", bStage: "Your building", hPad: "Drawing square", fuPad: "Drawing square", sPad: "Drawing pad", cmStage: "The clothes to draw on"};
  const HOW = ". Arrow keys move the helping hand, Space taps, Enter holds and lets go.";
  const surf = (t) => { const s = t && t.closest && t.closest(HAND); return s || null; };
  const own = (s) => s.matches && s.matches("[role=application]:not([data-hand])");   // these already do something with the arrow keys: H brings the hand
  let hand = null, H = null;   // H: {s: the picture, x, y, held, to: who gets the moves, on: showing}
  function draw() {
    if (!H || !H.on) { if (hand) { hand.remove(); hand = null; } return; }
    if (!hand) { hand = D.createElement("div"); hand.id = "kqHand"; hand.setAttribute("aria-hidden", "true"); hand.innerHTML = `<svg viewBox="0 0 52 60"><path d="M15 6a5 5 0 0 1 10 0v18l3-1a5 5 0 0 1 6 2 5 5 0 0 1 7 2 5 5 0 0 1 6 5v11c0 9-6 15-15 15h-4c-6 0-9-2-12-7L4 37c-2-4 3-8 7-5l4 4Z" fill="#fff" stroke="#1d2340" stroke-width="3" stroke-linejoin="round"/></svg>`; D.body.append(hand); }
    hand.classList.toggle("on", !!H.held); hand.style.transform = `translate(${Math.round(H.x - 20)}px,${Math.round(H.y - 3)}px)`;
  }
  const fire = (to, type, x, y, id = 77) => { let e; const o = {bubbles: true, cancelable: true, composed: true, pointerId: id, pointerType: "mouse", isPrimary: true, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y, detail: 1};
    if (window.PointerEvent) e = new PointerEvent(type, o); else { e = new MouseEvent(type, o); e.pointerId = id; } e.kqHand = true; to.dispatchEvent(e); };
  const under = (s, x, y) => { const e = D.elementFromPoint ? D.elementFromPoint(x, y) : null; return e && s.contains(e) ? e : s.querySelector ? s.querySelector("canvas") || s : s; };
  const clampTo = (s) => { const r = s.getBoundingClientRect(); H.x = Math.max(r.left + 2, Math.min(r.right - 2, H.x)); H.y = Math.max(r.top + 2, Math.min(r.bottom - 2, H.y)); };
  function bring(s) { if (H && H.s === s && H.on) return; drop(); const r = s.getBoundingClientRect(); H = {s, x: r.left + r.width / 2, y: r.top + r.height / 2, held: false, on: true}; draw(); }
  function press() { H.to = under(H.s, H.x, H.y); H.held = true; H.x0 = H.x; H.y0 = H.y; draw(); fire(H.to, "pointerdown", H.x, H.y); }
  function drop() { if (!H || !H.held) return; H.held = false; const to = H.to && H.to.isConnected ? H.to : H.s, still = Math.hypot(H.x - H.x0, H.y - H.y0) < 8; draw(); fire(to, "pointerup", H.x, H.y); if (still && to.isConnected) to.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, detail: 1, clientX: H.x, clientY: H.y})); }
  function away() { drop(); if (H) { H.on = false; draw(); H = null; } }
  let run = 0;
  const STEP = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab" || STEP[e.key] || e.key === "Enter" || e.key === " ") keys = true;
    if (e.key === "Tab") inside(e); if (e.key === "Escape") { if (H && H.on && surf(e.target)) { away(); return stop(e); } if (shut()) return stop(e); }
    const s = surf(e.target) || (own(e.target) ? e.target : null); if (!s || s !== e.target || byKey !== s || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.key === "h" || e.key === "H") && own(s)) { H && H.on ? away() : bring(s); return stop(e); }
    if (own(s) && !(H && H.on && H.s === s)) return;
    if (STEP[e.key]) { bring(s); run = e.repeat ? Math.min(run + 1, 14) : 0; const k = (e.shiftKey ? 4 : 16) + run * 2, [a, b] = STEP[e.key]; H.x += a * k; H.y += b * k; clampTo(s); draw(); if (H.held) fire(H.to.isConnected ? H.to : s, "pointermove", H.x, H.y); return stop(e); }
    if (e.key === " ") { stop(e); if (e.repeat) return; bring(s); if (H.held) return drop(); press(); setTimeout(drop, 40); return; }
    if (e.key === "Enter") { stop(e); if (e.repeat) return; bring(s); H.held ? drop() : press(); }
  }, true);
  function stop(e) { e.preventDefault(); e.stopImmediatePropagation(); }
  D.addEventListener("focusin", (e) => { if (H && H.on && !H.s.contains(e.target)) away(); });
  // tap, then tap
  let tapHold = null, eat = 0;   // tapHold: {to, id, x, y}
  const real = (e) => e.isTrusted !== false && !e.kqHand;
  const drags = (t) => surf(t) || (t && t.closest && t.closest("[role=application],.ck-view,.bk-view,.world.deco .wtoy"));
  window.addEventListener("pointerdown", (e) => {
    if (!real(e)) return; if (H && H.on) away(); if (!pref.taps) return;
    if (tapHold) { const h = tapHold, {clientX: x, clientY: y} = e; tapHold = null; eat = e.pointerId; stop(e); H = null; if (hand) { hand.remove(); hand = null; }
      const to = h.to.isConnected ? h.to : D.body, far = Math.hypot(x - h.x, y - h.y) > 24; if (far) for (let i = 1; i <= 12; i++) setTimeout(() => fire(to, "pointermove", h.x + (x - h.x) * i / 12, h.y + (y - h.y) * i / 12, h.id), i * 18);
      setTimeout(() => fire(to, "pointerup", far ? x : h.x, far ? y : h.y, h.id), far ? 240 : 0); return; }
    eat = 0; const s = drags(e.target); if (s) tapHold = {to: e.target, id: e.pointerId, x: e.clientX, y: e.clientY, down: true};
  }, true);
  window.addEventListener("pointermove", (e) => { if (!real(e)) return; if (eat === e.pointerId && eat) return e.stopImmediatePropagation(); if (tapHold && tapHold.down && Math.hypot(e.clientX - tapHold.x, e.clientY - tapHold.y) > 18) tapHold = null; }, true);   // they are dragging after all: let them
  for (const type of ["pointerup", "lostpointercapture", "click"]) window.addEventListener(type, (e) => { if (!real(e)) return;
    if (type !== "click" && eat && eat === e.pointerId) return e.stopImmediatePropagation(); if (type === "click" && eat) { eat = 0; return stop(e); }
    if (!tapHold || (type !== "click" && e.pointerId !== tapHold.id)) return; e.stopImmediatePropagation(); if (type === "pointerup") { tapHold.down = false; H = {s: tapHold.to, x: tapHold.x, y: tapHold.y, held: true, on: true}; draw(); H = null; } }, true);
  window.addEventListener("pointercancel", (e) => { if (real(e)) tapHold = null; }, true);
  // give every such picture a place in the tab order and a name
  function mark() {
    if (D.hidden) return; for (const s of D.querySelectorAll(HAND)) { if (s.dataset.kq || /buttons .*do everything/i.test(s.getAttribute("aria-label") || "") || s.closest("[role=application]") || !seen(s)) continue; s.dataset.kq = "1";
      if (s.tabIndex < 0) s.tabIndex = 0; if (!s.getAttribute("role") || s.getAttribute("role") === "img") s.setAttribute("role", "application"); const n = s.dataset.hand || LABEL[s.id] || s.getAttribute("aria-label") || (D.querySelector("#v-house .phead h2") || {}).textContent || "The picture"; if (!s.dataset.hand) s.dataset.hand = n; s.setAttribute("aria-label", n.replace(/[.\s]+$/, "") + HOW); }
    for (const b of D.querySelectorAll('button[aria-label$="olour"]')) { const g = b.getAttribute("aria-label"), c = /^(.* )?colour$/i.test(g) && hexOf(b); if (c) b.setAttribute("aria-label", /^colour$/i.test(g) ? c : g + ": " + c.toLowerCase()); }
    mend(); popIn();
  }
  // colour buttons that were only called "Colour" say which one they are
  const NAMES = "fff White,f4ead8 Cream,fff1b8 Lemon,ffd23f Yellow,ffc531 Gold,ffe0c2 Pale peach,ffc9a0 Peach,ff8a1f Orange,ff6f61 Coral,e8392f Red,a51d2d Dark red,e0457b Berry,ff7ab8 Pink,ffd6e0 Pale pink,ff3fa4 Hot pink,d957d0 Magenta,7b5cff Purple,4b2e83 Dark purple,b28dff Lilac,dfe3ff Pale lilac,f3d9ff Pale purple,d6f5e3 Pale green,c9ecff Light blue,e8e8e8 Light grey,2f49c8 Royal blue,1fa6e0 Blue,8fd3ff Sky blue,dff3ff Pale blue,2b3256 Navy,17c1b4 Teal,b9f0e2 Pale mint,7ee0b5 Mint,2bb673 Green,1f6b42 Dark green,9bd84a Lime,8a8f3c Olive,f1cfa8 Light tan,d9a066 Tan,b97a4a Light brown,a8683a Brown,7a4526 Warm brown,4d2c1a Dark brown,8a90a8 Grey,d5d9e6 Pale grey,4a4f66 Dark grey,1d1d26 Black"
    .split(",").map((x) => { const i = x.indexOf(" "), h = x.slice(0, i); return [rgb(h.length === 3 ? h.replace(/./g, "$&$&") : h), x.slice(i + 1)]; });
  function rgb(h) { const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hexOf(b) {
    const s = b.getAttribute("style") || "", i = b.querySelector("[style]"), all = s + ";" + (i ? i.getAttribute("style") : ""); if (/gradient/.test(all)) return "Rainbow";
    const m = all.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i), r = all.match(/rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/), c = m ? rgb(m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]) : r ? [+r[1], +r[2], +r[3]] : null; if (!c) return "";
    let best = "", d = 1e9; for (const [q, n] of NAMES) { const a = (c[0] + q[0]) / 2, x = c[0] - q[0], y = c[1] - q[1], z = c[2] - q[2], v = (2 + a / 256) * x * x + 4 * y * y + (2 + (255 - a) / 256) * z * z; if (v < d) { d = v; best = n; } } return best;
  }
  setInterval(mark, 700);

  /* ---------- 5. panels that open over the game */
  const pops = () => [...D.querySelectorAll("[role=dialog]")].filter(seen);
  let pop = null;
  function popIn() { const p = pops().pop() || null; if (p === pop) return; pop = p; if (!p || p.contains(D.activeElement) || !(keys || (last && last.up.length))) return; const h = p.querySelector("h1,h2,h3") || p.querySelector("button"); if (h) { if (h.tabIndex < 0 && !h.hasAttribute("tabindex")) h.tabIndex = -1; go(h); } }
  function inside(e) { const p = pops().pop(); if (!p) return; const l = [...p.querySelectorAll("button,a[href],input,select,textarea,[tabindex='0']")].filter((x) => seen(x) && !x.disabled); if (!l.length) return; const a = D.activeElement, i = l.indexOf(a); if (!p.contains(a) || (e.shiftKey ? i <= 0 : i === l.length - 1)) { e.preventDefault(); go(e.shiftKey ? l[l.length - 1] : l[0]); } }
  function shut() { const p = pops().pop(); if (!p || p.id === "night") return false; const b = [...p.querySelectorAll("button")].find((x) => /^(close|back|done|cancel|shut)$/i.test(nameOf(x)) || x.matches("[data-x],[data-shut],[data-a=shut]")); if (!b) return false; b.click(); return true; }

  /* ---------- 4. the words that are spoken */
  let cap = null, capT = 0, lookT = 0;
  const plain = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\b(plus|minus|times|equals|take away|divided by)\b/g, " ").replace(/\s+/g, " ").trim();
  function onScreen(t) {
    const w = plain(t); if (!w) return true; let all = ""; for (const r of [D.querySelector("main"), $("night")]) { if (!r || r.hidden) continue;
      const tw = D.createTreeWalker(r, 5, {acceptNode: (n) => n.nodeType === 1 ? (n.hidden || n.tagName === "STYLE" || n.classList.contains("off") || n.style.display === "none" ? 2 : 3) : 1}); while (tw.nextNode()) all += " " + tw.currentNode.nodeValue; }
    all = " " + plain(all) + " "; if (all.includes(" " + w + " ")) return true;
    const parts = String(t).split(/[.!?]+/).map(plain).filter(Boolean); if (parts.length > 1 && parts.every((p) => all.includes(" " + p + " "))) return true;
    const a = D.activeElement; if (a && plain(nameOf(a)) === w) return true; return [...D.querySelectorAll("main button[aria-label]")].some((b) => plain(b.getAttribute("aria-label")) === w && seen(b));
  }
  function show(text, read) {
    if (!cap) { cap = D.createElement("div"); cap.id = "kqCap"; cap.hidden = true; D.body.append(cap); } cap.setAttribute("role", read ? "presentation" : "status");
    cap.hidden = false; cap.textContent = text; clearTimeout(capT); capT = setTimeout(() => { cap.hidden = true; cap.textContent = ""; }, Math.min(9000, 1600 + String(text).split(/\s+/).length * 380));
  }
  window.KQEase = {
    /* called by speak() with everything the game says. read: false when the voice is switched off */
    said(text, read = true) { if (pref.caps === false || !text) return; clearTimeout(lookT); const t = String(text).replace(/\s+/g, " ").trim(); lookT = setTimeout(() => { if (!D.hidden && !onScreen(t)) show(t, read); else if (cap) cap.hidden = true; }, 260); },
    quiet() { clearTimeout(lookT); if (cap) cap.hidden = true; },
    get(k) { return k === "caps" ? pref.caps !== false : !!pref[k]; },
    set(k, v) { try { pref = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {} pref[k] = v; if (!v && k === "caps" && cap) cap.hidden = true; },
    hand: {bring, press, drop, away, at: () => H && [H.x, H.y]}
  };
})();
