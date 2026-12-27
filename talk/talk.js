/* Let's talk: press the button, speak, and a game character says it back in a silly voice and chats along (27 Dec 2026).
   The microphone: only after a grown-up's sum and the device's own question, only while the red button is showing, 12 seconds at most.
   The sound stays in this page's memory, is changed on this device, and is dropped when she speaks again or leaves. Nothing is saved, sent or turned into words.
   So the characters never claim to understand her. What she taps, they really do answer. Everything works with no microphone at all. */
import {VOICES, voiceOf, dress, trim, mouth, babble, sing, RATE} from "./voices.js";
import * as L from "./lines.js";

const here = (f) => new URL(f, import.meta.url).href, wait = (ms) => new Promise((r) => setTimeout(r, ms)), any = (a) => a[Math.floor(Math.random() * a.length)];
const AC = window.AudioContext || window.webkitAudioContext, MOST = 12;
let styled = null, live = null;
const style = () => styled || (styled = new Promise((done) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = here("./talk.css"); l.onload = done; l.onerror = () => { styled = null; l.remove(); done(); }; document.head.append(l); setTimeout(done, 4000); }));

// ------------------------------------------------------------------ the recorded lines: fetched once, cut up as they're needed
// a file store can put an information tag (ID3) in front of the sound. lines.json counts from the sound itself, so step over the tag
const untag = (b) => { const h = new Uint8Array(b, 0, Math.min(10, b.byteLength)); return h.length === 10 && h[0] === 73 && h[1] === 68 && h[2] === 51 ? b.slice(10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9])) : b; };
let pack = null; const heard = new Map();
const lines = () => pack || (pack = Promise.all([fetch(here("./lines.json")).then((r) => { if (!r.ok) throw 0; return r.json(); }), fetch(here("./lines.mp3")).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(untag)]).catch(() => { pack = null; return null; }));
async function clip(ctx, text) {
  if (heard.has(text)) return heard.get(text);
  const got = await Promise.race([lines(), wait(6000)]), at = got && got[0][text]; if (!at) return null;
  try { const b = await new Promise((ok, no) => { const p = ctx.decodeAudioData(got[1].slice(at[0], at[0] + at[1]), ok, no); if (p && p.catch) p.catch(no); }), c = {data: b.getChannelData(0), rate: b.sampleRate};
    if (heard.size > 40) heard.delete(heard.keys().next().value); heard.set(text, c); return c; } catch (e) { return null; }
}

// ------------------------------------------------------------------ pictures
const MIC = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="23" y="7" width="18" height="30" rx="9" fill="#fff"/><path d="M14 29a18 18 0 0 0 36 0M32 47v9M22 57h20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
const CHAT = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 12h48a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H33L19 58V46H8a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5Z" fill="#fff"/><g fill="#c12f64"><circle cx="19" cy="29" r="4.500"/><circle cx="32" cy="29" r="4.500"/><circle cx="45" cy="29" r="4.500"/></g></svg>`;
const STOP = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="14" width="36" height="36" rx="9" fill="#fff"/></svg>`;
const TIN = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 14V48a20 7 0 0 0 40 0V14Z" fill="#dfe5f0"/><path d="M10 20V42a20 7 0 0 0 40 0V20a20 7 0 0 1-40 0Z" fill="#2fb3a6"/><path d="M38 26.300v22a20 7 0 0 0 12-6V20q-4 5-12 6.300Z" fill="#1f8f86"/><path d="m24 33 2 4 4.500.500-3.400 3 1 4.500-4.100-2.300-4 2.300 1-4.500-3.500-3 4.600-.5Z" fill="#ffe08a"/><ellipse cx="30" cy="14" rx="20" ry="7" fill="#f7f9fd" stroke="#b9c3d6" stroke-width="2"/><ellipse cx="30" cy="14" rx="14" ry="4.400" fill="#8f9bb3"/></svg>`;
const STUMP = `<svg class="st" viewBox="0 0 90 60" aria-hidden="true"><path d="M14 12Q18 40 4 56Q45 64 86 56Q72 40 76 12Z" fill="#8a5a36"/><path d="M58 16Q58 40 66 58Q78 58 86 56Q72 40 76 12Z" fill="#6e4429"/><ellipse cx="45" cy="12" rx="31" ry="9" fill="#e2b985"/><ellipse cx="45" cy="12" rx="19" ry="5" fill="none" stroke="#b98556" stroke-width="2"/></svg>`;
const leaf = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const PARK = `<svg class="bg" viewBox="0 0 800 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="ltkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0e8"/><stop offset=".55" stop-color="#ffe3b0"/><stop offset="1" stop-color="#ffc28a"/></linearGradient><linearGradient id="ltkLawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccf5e"/><stop offset="1" stop-color="#4fa052"/></linearGradient></defs>
<rect width="800" height="430" fill="url(#ltkSky)"/><circle cx="628" cy="186" r="44" fill="#fff3c4"/><circle cx="628" cy="186" r="74" fill="#fff3c4" opacity=".35"/>
<g fill="#fff" opacity=".85"><path d="M420 92q6-24 32-20 12-20 36-10 26-4 26 18 18 2 16 12Z"/><path d="M640 66q4-16 22-14 10-14 26-6 20-2 18 20Z"/></g>
<path d="M0 262Q110 206 250 246T520 232T800 250V430H0Z" fill="#7fb98a"/><path d="M0 292Q180 246 380 284T800 272V430H0Z" fill="#69ac74"/>
<g><rect x="478" y="226" width="54" height="42" fill="#fff3dd"/><path d="M470 230 505 202 540 230Z" fill="#e4694a"/><rect x="498" y="244" width="14" height="24" fill="#9a5b2c"/><rect x="722" y="222" width="46" height="42" fill="#ffe0ea"/><path d="M714 226 745 200 776 226Z" fill="#4b7fc0"/><rect x="738" y="240" width="13" height="24" fill="#6b4226"/></g>
<path d="M0 330Q220 296 440 318T800 310V430H0Z" fill="url(#ltkLawn)"/><path d="M548 430Q520 380 610 350T748 312L760 314Q700 340 650 362T604 430Z" fill="#f3dfae" opacity=".9"/>
<path d="M22 430Q58 330 40 200L30 96H104L98 190Q92 330 138 430Z" fill="#8a5a36"/><path d="M84 96 80 200Q80 330 104 430H138Q92 330 98 190L104 96Z" fill="#6e4429"/><path d="M96 190Q190 150 236 96L250 106Q204 176 98 224Z" fill="#7b4f2f"/><path d="M52 250q8 14 0 30M64 330q-10 14 0 34" fill="none" stroke="#5d3922" stroke-width="5" stroke-linecap="round"/>
${leaf(20, 40, 92, "#2f8a56")}${leaf(150, 18, 84, "#2f8a56")}${leaf(262, 40, 62, "#2f8a56")}${leaf(84, 60, 74, "#46a763")}${leaf(206, 34, 62, "#46a763")}${leaf(20, -4, 70, "#6cc274")}${leaf(130, -14, 66, "#6cc274")}${leaf(250, 0, 48, "#6cc274")}
<path d="M300 58Q470 132 800 40" fill="none" stroke="#7b4f2f" stroke-width="3"/>${[[352, 82, "#e0457b"], [410, 99, "#ffc531"], [470, 107, "#2bb673"], [532, 107, "#7b5cff"], [594, 98, "#ff8a1f"], [656, 84, "#1fa6e0"], [718, 66, "#e0457b"], [776, 48, "#ffc531"]].map(([x, y, c]) => `<path d="M${x - 13} ${y - 8} ${x + 13} ${y - 9} ${x + 1} ${y + 20}Z" fill="${c}"/>`).join("")}
<g><ellipse cx="272" cy="410" rx="190" ry="17" fill="#2f7a45" opacity=".45"/><path d="M96 398 448 398 486 424H60Z" fill="#f4657f"/><path d="M150 398 190 398 176 424H128ZM250 398H294L296 424H246ZM352 398H394L420 424H372Z" fill="#fff" opacity=".8"/></g>
${[[566, 398, "#fff"], [598, 414, "#ffd34d"], [620, 392, "#ff8fc0"], [18, 414, "#ffd34d"], [508, 350, "#fff"], [690, 352, "#ff8fc0"], [740, 338, "#ffd34d"], [444, 346, "#ffd34d"]].map(([x, y, c]) => `<path d="M${x} ${y}v14" stroke="#2f7a45" stroke-width="3"/><g fill="${c}"><circle cx="${x - 4}" cy="${y}" r="4"/><circle cx="${x + 4}" cy="${y}" r="4"/><circle cx="${x}" cy="${y - 4}" r="4"/><circle cx="${x}" cy="${y + 4}" r="4"/></g><circle cx="${x}" cy="${y}" r="3" fill="#ff9f3d"/>`).join("")}
</svg>`;

// what she can tap to say, and what comes back
const SAYS = [["hi", "👋", "Hello!"], ["joke", "🤣", "Tell me a joke"], ["song", "🎵", "Sing me a song"], ["story", "📖", "Tell me a story"], ["noise", "📣", "Make a noise"], ["ask", "🤔", "Ask me something"], ["eat", "🍓", "What do you eat?"], ["me", "✨", "Tell me about you"],
  ["dance", "💃", "Let's dance"], ["colour", "🌈", "Best colour?"], ["silly", "🙃", "Say something silly"], ["kind", "💛", "I like you"], ["real", "👀", "Are you real?"], ["bye", "🌤️", "Bye bye!"]];
const USUAL = {robot: "robot", alien: "alien", dragon: "monster", bear: "giant", cloud: "ghost", star: "singer", mushroom: "cave", flower: "bee", bunny: "chipmunk", cat: "chipmunk", koala: "giant", panda: "cave", puppy: "monster", unicorn: "singer", fox: "chipmunk", cupcake: "bubbles", berry: "bubbles", kid: "chipmunk"};
const OWN = {f_rosie: "singer", f_kai: "bee"};

class Chat {
  constructor(host, kit, list, who) {
    this.k = kit; this.list = list; this.host = host; this.run = 0; this.on = true; this.playing = null; this.take = null; this.turn = null; this.turns = 0; this.deck = {};
    const S = kit.S.talk && typeof kit.S.talk === "object" ? kit.S.talk : (kit.S.talk = {}); if (!S.v || typeof S.v !== "object") S.v = {}; this.s = S;
    this.c = list.find((c) => c.id === who) || list.find((c) => c.id === S.who) || list[0];
    this.mic = "maybe"; this.mode = "idle";
    this.hide = () => { if (document.hidden) { this.hush(); this.forget(); } }; document.addEventListener("visibilitychange", this.hide);
    this.draw(); this.checkMic();
  }
  $(q) { return this.host.querySelector(q); }
  alive() { return this.on && this.k.alive() && this.host.isConnected; }
  voice() { const v = this.s.v[this.c.id]; return VOICES.some((x) => x.id === v) ? v : OWN[this.c.id] || USUAL[this.c.t] || "chipmunk"; }
  // never the same thing twice in a row: go through them all in a new order each time
  next(name, all) { let d = this.deck[name]; if (!d || !d.length) { const last = this.deck[name + "!"]; d = all.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (d.length > 1 && d[d.length - 1] === last) d.unshift(d.pop()); this.deck[name] = d; } return (this.deck[name + "!"] = d.pop()); }

  draw() {
    const {k} = this;
    this.host.innerHTML = `<div class="ltk">
      ${this.list.length > 1 ? `<div class="ltk-who" role="group" aria-label="Who do you want to talk to?">${this.list.map((c) => `<button type="button" data-who="${k.esc(c.id)}" aria-pressed="${c.id === this.c.id}"><span class="f">${k.charSvg(c, "face")}</span><span class="t">${k.esc(c.name || "Friend")}</span></button>`).join("")}</div>` : ""}
      <div class="ltk-top"><div class="ltk-stage">${PARK}<svg class="line" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/></svg>
        <div class="ltk-tin">${TIN}${STUMP}</div><button type="button" class="ltk-ch"></button>
        <div class="ltk-bub" role="status" aria-live="polite"><span></span><i></i></div>
        <button type="button" class="ltk-again" hidden>🔁 Hear me again</button>
        <button type="button" class="ltk-go"><span class="ring"></span><span class="in"></span></button>
      </div>
      <section class="ltk-card a"><h3></h3><div class="ltk-says"></div></section></div>
        <section class="ltk-card b"><h3 class="vh"></h3><div class="ltk-vs" role="group" aria-label="Voices">${VOICES.map((v) => `<button type="button" data-v="${v.id}"><span class="e" aria-hidden="true">${v.e}</span>${v.n}</button>`).join("")}</div><div class="ltk-mic"></div></section></div>`;
    this.host.querySelectorAll("[data-who]").forEach((b) => b.onclick = () => this.pick(b.dataset.who));
    this.host.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => this.setVoice(b.dataset.v));
    this.$(".ltk-ch").onclick = () => this.act("noise"); this.$(".ltk-go").onclick = () => this.press(); this.$(".ltk-again").onclick = () => this.again();
    this.person(); this.chips(); this.voices(); this.button(); this.micNote(); this.string(0);
    if (window.ResizeObserver) { this.ro = new ResizeObserver(() => this.string(0)); this.ro.observe(this.$(".ltk-stage")); }
  }
  person(arms) { // three mouths drawn once, then shown in turn, so talking costs nearly nothing on an older iPad
    const {c, k} = this, open = ["oh", "grin", "laugh", "gap", "tongue"], shut = {...c, m: open.includes(c.m) ? "smile" : c.m || "smile"}, o = arms ? {arms: "up"} : undefined;
    const draw = (x) => window.KQChars ? window.KQChars.svg(x, 200, o) : k.charSvg(x, 200);
    const b = this.$(".ltk-ch"); b.innerHTML = [shut, {...c, m: "oh"}, {...c, m: "laugh"}].map((x, i) => `<span class="fr${i ? "" : " on"}">${draw(x)}</span>`).join(""); b.setAttribute("aria-label", (c.name || "Friend") + ": tap for a funny noise"); this.lips = [...b.children]; this.lip = 0;
  }
  face(i) { if (i === this.lip) return; this.lips[this.lip].classList.remove("on"); this.lips[i].classList.add("on"); this.lip = i; }
  pose(name) { const b = this.$(".ltk-ch"); if (b) b.className = "ltk-ch" + (name ? " " + name : ""); }
  bubble(t) { const b = this.$(".ltk-bub span"); if (b) b.textContent = t; }
  chips() {
    const box = this.$(".ltk-says"); if (!box) return; const h = this.$(".ltk-card.a h3"), mic = this.mic === "yes" && this.s.mic; box.className = "ltk-says";
    h.textContent = mic ? "Or tap something to say" : "Tap something to say";
    box.innerHTML = (mic ? [["turn", "🎤", "Give me a turn"], ...SAYS] : SAYS).map(([id, e, t]) => `<button type="button" data-say="${id}"><span class="e" aria-hidden="true">${e}</span>${t}</button>`).join("");
    box.querySelectorAll("[data-say]").forEach((b) => b.onclick = () => this.act(b.dataset.say));
  }
  voices() { const v = this.voice(); this.$(".vh").textContent = `${this.c.name || "Friend"}'s silly voice`; this.host.querySelectorAll("[data-v]").forEach((b) => { const on = b.dataset.v === v; b.setAttribute("aria-pressed", on); b.style.background = on ? voiceOf(v).c : ""; }); }
  button() {
    const b = this.$(".ltk-go"); if (!b) return; const m = this.mode, no = this.mic === "no" || this.mic === "off";
    b.className = "ltk-go" + (m === "live" ? " live" : m === "busy" ? " busy" : "");
    b.lastElementChild.innerHTML = m === "live" ? STOP + "<b>Listening. Tap when done</b>" : m === "busy" ? STOP + "<b>Stop</b>" : no ? CHAT + "<b>Chat</b>" : MIC + "<b>Talk</b>";
    this.$(".ltk-again").hidden = !(this.take && m === "idle"); if (m !== "live") b.querySelector(".ring").style.transform = "";
  }
  micNote() {
    const b = this.$(".ltk-mic"); if (!b) return;
    if (this.mic === "no") b.textContent = "The microphone doesn't work in here, but all the buttons do.";
    else if (this.mic === "off") { b.innerHTML = `The microphone is off, so let's use the buttons. <button type="button">Try the microphone again</button>`; b.querySelector("button").onclick = () => { this.mic = "maybe"; this.button(); this.micNote(); this.press(); }; }
    else if (this.s.mic) { b.innerHTML = `Your sounds stay on this device, and they're forgotten when you leave. <button type="button">Turn the microphone off</button>`; b.querySelector("button").onclick = () => { this.hush(); this.forget(); this.s.mic = false; this.k.save(); this.mic = "maybe"; this.button(); this.chips(); this.micNote(); }; }
    else b.textContent = "The Talk button needs a grown-up the first time.";
  }
  string(shake) { // the string between the two tins. It trembles while a voice goes along it
    const st = this.$(".ltk-stage"), p = this.$(".line path"), a = this.$(".ltk-tin"), g = this.$(".ltk-go"); if (!st || !p) return;
    const w = st.clientWidth || 700, hgt = st.clientHeight || 430, x1 = (a.offsetLeft || w * .58) + (a.offsetWidth || 58) * .8, y1 = (a.offsetTop || hgt - 154) + (a.offsetHeight ? a.offsetHeight * .3 : 30), x2 = (g.offsetLeft || w - 166) + 14, y2 = (g.offsetTop || hgt - 166) + (g.offsetHeight || 148) * .4, n = 14; let d = `M${x1.toFixed(1)} ${y1.toFixed(1)}`;
    for (let i = 1; i <= n; i++) { const u = i / n, sag = Math.sin(Math.PI * u) * 16, sh = shake ? Math.sin(u * 19 - performance.now() / 34) * Math.sin(Math.PI * u) * shake * 9 : 0; d += `L${(x1 + (x2 - x1) * u).toFixed(1)} ${(y1 + (y2 - y1) * u + sag + sh).toFixed(1)}`; }
    p.setAttribute("d", d);
  }

  // -------------------------------------------------------------- sound out
  audio() { // made on a tap, so the iPad allows it. Remade if the microphone left it stuck
    if (this.ctx && this.ctx.state === "closed") this.ctx = null;
    if (!this.ctx && AC) try { this.ctx = new AC(); } catch (e) { return null; }
    if (this.ctx && this.ctx.state !== "running") { try { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    return this.ctx;
  }
  session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} }
  hush() { // everything stops, and whatever was going on knows it's over
    this.run++; if (this.playing) { try { this.playing.onended = null; this.playing.stop(); } catch (e) {} this.playing = null; }
    if (this.rec) this.rec.stop(true); this.k.hush(); if (this.on && this.$(".ltk")) { this.face(0); this.pose(""); this.string(0); if (this.arms) { this.arms = false; this.person(); } this.mode = "idle"; this.button(); }
    return this.run;
  }
  ok(run) { return run === this.run && this.alive(); }
  // plays samples with the mouth in time. Always comes back, even if the sound never starts
  play(run, data, rate, pose = "say") {
    return new Promise(async (done) => {
      const ctx = this.audio(), lips = mouth(data, rate), secs = data.length / rate; let over = false, src = null, t0 = performance.now();
      const end = () => { if (over) return; over = true; if (this.playing === src) this.playing = null; if (this.ok(run)) { this.face(0); this.pose(""); this.string(0); } done(); };
      if (ctx && ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {}), wait(700)]);
      if (!this.ok(run)) return end();
      try { if (ctx && ctx.state === "running") { const b = ctx.createBuffer(1, data.length, rate); b.getChannelData(0).set(data); src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.onended = end; src.start(); this.playing = src; } } catch (e) { src = null; }
      t0 = performance.now(); this.pose(pose); setTimeout(end, secs * 1000 + (src ? 700 : 0));
      const step = () => { if (over || !this.ok(run)) return end(); const m = lips[Math.floor((performance.now() - t0) / 1000 * 30)] || 0; this.face(m); if (!this.k.calm) this.string(m / 2); requestAnimationFrame(step); }; step();
    });
  }
  async say(run, text, pose) {
    if (!this.ok(run)) return; this.bubble(text); this.mode = "busy"; this.button();
    const ctx = this.audio(), quiet = this.k.S.settings && this.k.S.settings.sounds === false;
    if (quiet || !ctx) { const b = babble(text); this.pose("say"); const t0 = performance.now(), secs = Math.max(1.4, text.length * .06), m = mouth(b, RATE); while (this.ok(run) && performance.now() - t0 < secs * 1000) { this.face(m[Math.floor((performance.now() - t0) / 33) % m.length] || 0); await wait(66); } if (this.ok(run)) { this.face(0); this.pose(""); } return; }
    const c = await clip(ctx, text); if (!this.ok(run)) return;
    const y = c ? dress(c.data, c.rate, this.voice()) : dress(babble(text), RATE, this.voice()); await this.play(run, y.data, y.rate, pose);
  }
  idle(run) { if (this.ok(run)) { this.mode = "idle"; this.button(); } }

  // -------------------------------------------------------------- chatting by tapping: here the answers really match
  async act(id) {
    const run = this.hush(), me = L.FRIEND[this.c.id] || L.FRIEND[this.c.from]; this.audio(); this.turn = null; if (this.asked) { this.asked = null; this.chips(); }
    const line = {hi: () => this.next("hi" + this.c.id, me ? [me.hi, ...L.HI] : L.HI), eat: () => me ? me.eat : this.next("eat", L.EAT), me: () => this.next("me" + this.c.id, me ? [me.me, ...L.ME] : L.ME), colour: () => this.next("col", L.COLOUR), silly: () => this.next("silly", L.SILLY), kind: () => this.next("kind", L.KIND), bye: () => this.next("bye", L.BYE), real: () => L.PRETEND, noise: () => L.NOISE[this.c.t] || L.NOISE.kid};
    this.s.who = this.c.id; this.k.save();
    if (line[id]) { await this.say(run, line[id](), id === "noise" ? "hop" : "say"); return this.idle(run); }
    if (id === "joke") { const [q, a] = this.next("joke", L.JOKES); await this.say(run, q); if (!this.ok(run)) return; await wait(900); await this.say(run, a, "hop"); if (this.ok(run)) this.giggle(); return this.idle(run); }
    if (id === "story") { for (const t of this.next("story", L.STORIES)) { await this.say(run, t); if (!this.ok(run)) return; await wait(450); } return this.idle(run); }
    if (id === "song") return this.song(run);
    if (id === "dance") return this.dance(run);
    if (id === "ask") return this.ask(run);
    if (id === "turn") { this.turn = this.next("turn", L.TURNS); await this.say(run, this.turn[0]); return this.idle(run); }
  }
  giggle() { [660, 784, 698, 880].forEach((f, i) => this.k.tone(f, .1, i * .09, "triangle", .06)); }
  async song(run) {
    const ctx = this.audio(), tune = this.next("tune", L.TUNES); this.bubble("🎵 La la la, la la la! 🎵"); this.mode = "busy"; this.button();
    const c = ctx && !(this.k.S.settings && this.k.S.settings.sounds === false) ? await clip(ctx, L.NOTE) : null; if (!this.ok(run)) return;
    if (c) { const s = sing(c.data, c.rate, tune), y = dress(s.data, s.rate, this.voice(), s.hz); await this.play(run, y.data, y.rate, "say"); } else await this.say(run, L.NOTE);
    this.idle(run);
  }
  async dance(run) {
    const line = this.next("dance", L.DANCE), beat = .36, notes = [523, 659, 784, 659, 587, 698, 880, 698];
    await this.say(run, line); if (!this.ok(run)) return; this.arms = true; this.person(true); this.pose("dance");
    for (let i = 0; i < 16; i++) { this.k.tone(notes[i % 8], .16, i * beat, "triangle", .07); if (i % 2 === 0) this.k.tone(131, .12, i * beat, "sine", .12); }
    await wait(16 * beat * 1000); if (!this.ok(run)) return; this.arms = false; this.person(); this.pose(""); this.idle(run);
  }
  async ask(run) {
    const q = this.next("ask", L.ASKS), box = this.$(".ltk-says"); this.asked = q; box.className = "ltk-says ans"; this.$(".ltk-card.a h3").textContent = q.q;
    box.innerHTML = q.a.map(([e, t], i) => `<button type="button" data-a="${i}"><span class="e" aria-hidden="true">${e}</span>${t}</button>`).join("") + `<button type="button" class="no">Something else</button>`;
    box.querySelectorAll("[data-a]").forEach((b) => b.onclick = async () => { const r = this.hush(); this.asked = null; this.chips(); await this.say(r, q.a[+b.dataset.a][2], "hop"); this.idle(r); });
    box.querySelector(".no").onclick = () => { this.hush(); this.asked = null; this.chips(); };
    await this.say(run, q.q); this.idle(run);
  }
  async pick(id) {
    this.hush(); this.audio(); this.asked = this.turn = null; this.c = this.list.find((c) => c.id === id) || this.c; this.s.who = this.c.id; this.k.save();
    this.host.querySelectorAll("[data-who]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.who === this.c.id)); this.person(); this.chips(); this.voices(); this.button();
    return this.greet();
  }
  async greet() { const run = this.hush(), me = L.FRIEND[this.c.id] || L.FRIEND[this.c.from]; await this.say(run, me ? me.hi : this.next("hi", L.HI)); this.idle(run); }
  async setVoice(v) { // her own words again in the new voice, if she has said something, or else a hello
    this.hush(); this.audio(); this.s.v[this.c.id] = v; this.k.save(); this.voices();
    return this.take ? this.again() : this.greet();
  }

  // -------------------------------------------------------------- the microphone
  async checkMic() { // is there one at all? Inside the Claude app there isn't, so the button turns into a chat button straight away
    const no = () => { if (!this.alive()) return; this.mic = "no"; this.button(); this.micNote(); this.chips(); };
    if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return no();
    try { if (window.claude && window.claude.use) { const p = await Promise.race([window.claude.use("permissions"), wait(8000)]), s = p && p.state && await p.state("microphone"), v = s && (s.state || s); if (v === "unavailable") return no(); } } catch (e) {}
    if (this.s.mic && this.mic === "maybe" && this.alive()) { this.mic = "yes"; this.chips(); this.micNote(); }
  }
  press() {
    if (this.mode === "live") return this.rec && this.rec.stop();
    if (this.mode === "busy") { this.hush(); return; }
    if (this.mic === "no" || this.mic === "off") return this.act("ask");
    if (!this.s.mic) return this.gate();
    this.listen();
  }
  gate() { // for the grown-up: what the microphone does, then a sum
    this.hush(); const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), g = document.createElement("div"); g.className = "ltk-gate"; g.setAttribute("role", "dialog"); g.setAttribute("aria-label", "Ask a grown-up");
    g.innerHTML = `<h3>🎤 Ask a grown-up to help</h3><p><b>Grown-ups:</b> when Talk is pressed, the game listens for up to ${MOST} seconds, changes the sound into a silly voice on this device, and plays it back. Nothing is saved or sent. Your device will ask about the microphone too, and the game may reload once.</p>
      <form><label>What is ${a} × ${b}?<div class="r"><input inputmode="numeric" autocomplete="off" aria-label="${a} times ${b}"><button class="ok">Open</button></div></label></form><p role="status" style="min-height:22px;margin:6px auto 0"></p><button type="button" class="no">Not now</button>`;
    this.$(".ltk-stage").append(g); const input = g.querySelector("input");
    g.querySelector(".no").onclick = () => g.remove();
    g.querySelector("form").onsubmit = (e) => { e.preventDefault(); if (+input.value === a * b) { g.remove(); this.s.mic = true; this.k.saveNow(); this.listen(); } else { input.value = ""; g.querySelector("[role=status]").textContent = "Not quite. Have another go."; } };
  }
  async listen() {
    const run = this.hush(), prompt = this.turn; this.forget(); this.mode = "busy"; this.button(); this.audio(); if (this.asked) { this.asked = null; this.chips(); }
    let st; this.session("play-and-record");
    try { st = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}); }
    catch (e) { this.session("auto"); if (!this.ok(run)) return; this.mic = e && e.name === "NotFoundError" ? "no" : "off"; this.mode = "idle"; this.button(); this.micNote(); this.chips(); this.bubble("No microphone? No problem! Tap Chat and we'll talk that way."); return; }
    if (!this.ok(run)) { st.getTracks().forEach((t) => t.stop()); return this.session("auto"); }
    this.mic = "yes"; this.bubble(prompt ? prompt[0] : any(L.LISTEN)); this.mode = "live"; this.button(); this.pose("hear"); this.micNote(); if (!this.host.querySelector('[data-say="turn"]')) this.chips();
    const got = await this.record(st), x = got && trim(got.data); if (!this.ok(run)) return; this.pose("");
    if (!x) { await this.say(run, this.next("quiet", L.QUIET)); return this.idle(run); }
    this.take = {data: x, rate: got.rate}; this.mode = "busy"; this.button(); await wait(30);   // let the button change before the sums
    await this.back(run); if (!this.ok(run)) return; await wait(250);
    // what comes next is true whatever she said
    if (prompt) { this.turn = null; await this.say(run, prompt[1], "hop"); return this.idle(run); }
    if (!this.s.told) { this.s.told = 1; this.k.save(); await this.say(run, L.PRETEND); return this.idle(run); }
    await this.say(run, this.next("react", L.REACT)); if (!this.ok(run)) return;
    if (++this.turns % 2 === 0) { await wait(300); this.turn = this.next("turn", L.TURNS); await this.say(run, this.turn[0]); }
    this.idle(run);
  }
  async back(run) { this.bubble("🎶 " + (voiceOf(this.voice()).n) + " voice! 🎶"); const y = dress(this.take.data, this.take.rate, this.voice()); await this.play(run, y.data, y.rate); }
  async again() { const run = this.hush(); if (!this.take) return; this.mode = "busy"; this.button(); await wait(30); await this.back(run); this.idle(run); }
  forget() { if (this.take) this.take.data.fill(0); this.take = null; if (this.on) this.button(); }
  // listens until she stops talking, taps, or 12 seconds. The microphone is let go every time
  record(st) {
    return new Promise(async (done) => {
      let ctx, src, tap, dead = false; const bits = [], t0 = performance.now(); let n = 0, floor = .02, talked = 0, last = t0;
      const stop = (drop) => { if (dead) return; dead = true; this.rec = null; clearInterval(watch); st.getTracks().forEach((t) => t.stop()); try { tap && (tap.onaudioprocess = null, tap.disconnect()); src && src.disconnect(); } catch (e) {} const rate = ctx ? ctx.sampleRate : 48000; try { ctx && ctx.close(); } catch (e) {} this.session("auto");
        if (drop || !n) { bits.forEach((b) => b.fill(0)); return done(null); } const all = new Float32Array(n); let o = 0; for (const b of bits) { all.set(b, o); o += b.length; b.fill(0); } done({data: all, rate}); };
      this.rec = {stop};
      const watch = setInterval(() => { const now = performance.now(); if (now - t0 > MOST * 1000 || (talked > 2 && now - last > 1500) || (talked <= 2 && now - t0 > 7000) || !this.alive()) stop(); }, 120);
      try {
        ctx = new AC(); if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {}), wait(800)]); if (dead) { ctx.close(); return; }
        src = ctx.createMediaStreamSource(st); tap = ctx.createScriptProcessor(2048, 1, 1);
        tap.onaudioprocess = (e) => { if (dead) return; const x = Float32Array.from(e.inputBuffer.getChannelData(0)); bits.push(x); n += x.length; let s = 0; for (let i = 0; i < x.length; i += 2) s += x[i] * x[i]; s = Math.sqrt(s / (x.length / 2));
          floor = Math.min(floor * 1.004, Math.max(.002, s)); if (s > Math.max(.014, floor * 2.6)) { talked++; last = performance.now(); }
          const r = this.$(".ltk-go .ring"); if (r && !this.k.calm) r.style.transform = `scale(${(1 + Math.min(.22, s * 1.6)).toFixed(3)})`; this.string(this.k.calm ? 0 : Math.min(1, s * 9)); };
        src.connect(tap); tap.connect(ctx.destination);
      } catch (e) { stop(true); }
    });
  }
  close() { if (!this.on) return; this.hush(); this.forget(); this.on = false; document.removeEventListener("visibilitychange", this.hide); if (this.ro) this.ro.disconnect(); if (this.ctx) try { this.ctx.close(); } catch (e) {} this.ctx = null; heard.clear(); }
}

const everyone = (kit) => [...kit.chars(), ...kit.friends].filter((c, i, a) => c && c.id && a.findIndex((x) => x.id === c.id) === i);
// the place in My World
export async function open(box, kit) { close(); await style(); if (!kit.alive()) return; kit.hush(); lines(); live = new Chat(box, kit, everyone(kit)); live.greet(); }
export function close() { if (sheet) shut(); if (live) live.close(); live = null; }
// for other places: a ready-made button that opens a chat with one character on top of the game
let sheet = null, back = null;
function shut() { if (!sheet) return; if (live) live.close(); live = null; sheet.remove(); sheet = null; if (back) back(); back = null; }
export async function talkTo(kit, char, onClose) {
  close(); await style(); if (!kit.alive()) return; lines(); back = onClose || null; sheet = document.createElement("div"); sheet.className = "ltk-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Talk to " + (char.name || "a friend"));
  sheet.innerHTML = `<div><button type="button" class="ltk-x">‹ Back</button><div class="in"></div></div>`; document.body.append(sheet); sheet.querySelector(".ltk-x").onclick = shut; live = new Chat(sheet.querySelector(".in"), kit, [char], char.id); live.greet(); sheet.querySelector(".ltk-x").focus();
}
export function talkButton(kit, char, {label = "🎤 Talk", onOpen, onClose} = {}) { style(); const b = document.createElement("button"); b.type = "button"; b.className = "ltk-open"; b.textContent = label; b.onclick = () => { if (onOpen) onOpen(); talkTo(kit, typeof char === "function" ? char() : char, onClose); }; return b; }
window.KQTalk = {close, busy: () => !!(live && live.mode !== "idle")};
