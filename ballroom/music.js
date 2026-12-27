/* The ballroom's music. Every tune here was written for this game and is played note by note by this file: no recordings, no songs from anywhere else.
   It only starts from a tap. With the sound off the beat still goes on in silence, so everybody can keep dancing. */
const NOTE = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11};
const midi = (n) => { const m = /^([a-g])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CH = {G: [43, 59, 62, 67], Em: [40, 59, 64, 67], C: [36, 60, 64, 67], D: [38, 57, 62, 66], Am: [45, 57, 60, 64], F: [41, 57, 60, 65], Dm: [38, 57, 62, 65], Bb: [46, 58, 62, 65], Gm: [43, 58, 62, 67], A: [45, 57, 61, 64], Bm: [47, 59, 62, 66], E: [40, 56, 59, 64]};
/* tune: name, beats in a bar, beats a minute, the kind of backing, chords bar by bar, melody bar by bar as note:beats */
export const TUNES = {
  moon: {n: "Moon waltz", bar: 3, bpm: 104, feel: "waltz", ch: "G Em C D G Em D G C G Am Em C G D D", mel: "b4:2 d5:1|g5:1 f#5:1 e5:1|e5:2 c5:1|a4:1 b4:1 c5:1|d5:2 b4:1|g4:1 b4:1 e5:1|d5:1.5 c5:.5 a4:1|g4:3|e5:1 g5:1 c6:1|b5:2 g5:1|a5:1.5 g5:.5 e5:1|g5:2 r:1|e5:1 d5:1 c5:1|b4:1 d5:1 g5:1|f#5:1 e5:1 c5:1|d5:2 a4:1"},
  bounce: {n: "Bouncy ball", bar: 4, bpm: 126, feel: "bounce", ch: "C F G C Am F G C F C G Am F C D G", mel: "c5:.5 e5:.5 g5:.5 e5:.5 a5:.5 g5:.5 e5:1|f5:.5 a5:.5 c6:.5 a5:.5 f5:1 c5:1|b4:.5 d5:.5 g5:.5 d5:.5 f5:.5 d5:.5 b4:1|c5:.5 r:.5 e5:.5 r:.5 g5:1 r:1|a5:.5 g5:.5 e5:.5 c5:.5 e5:1 a4:1|a4:.5 c5:.5 f5:.5 a5:.5 g5:1 f5:1|d5:.5 e5:.5 f5:.5 d5:.5 b4:1 g4:1|c5:1 g4:.5 e5:.5 c5:1 r:1|a5:1.5 g5:.5 f5:1 c5:1|g5:1.5 f5:.5 e5:1 c5:1|d5:.5 g5:.5 b5:.5 g5:.5 d5:1 b4:1|c5:1 e5:1 a5:2|f5:.5 e5:.5 f5:.5 a5:.5 c6:1 a5:1|g5:.5 e5:.5 c5:.5 e5:.5 g5:2|f#5:1 a5:1 d5:1 f#5:1|g5:1 d5:.5 b4:.5 g4:1 r:1"},
  dream: {n: "Starry dream", bar: 4, bpm: 76, feel: "dream", ch: "F Dm Bb C F Am Bb C Dm Bb F C Dm Bb Gm C", mel: "a4:1 c5:1 f5:2|e5:1 d5:1 a4:2|bb4:1 d5:1 f5:1 d5:1|c5:3 r:1|c5:1 f5:1 a5:2|g5:1 e5:1 c5:2|d5:1.5 e5:.5 f5:1 d5:1|e5:2 c5:2|f5:1.5 e5:.5 d5:2|d5:1 f5:1 bb5:2|a5:1 f5:1 c5:2|e5:1 g5:1 c5:2|a5:1 g5:.5 f5:.5 d5:2|bb4:1 d5:1 f5:2|g5:1 f5:1 d5:1 bb4:1|c5:2 g4:1 e5:1"},
  march: {n: "Grand parade", bar: 4, bpm: 108, feel: "march", ch: "D A Bm G D A A D G D A Bm G D E A", mel: "d5:1 a4:.5 d5:.5 f#5:1 d5:1|e5:1 c#5:.5 e5:.5 a5:2|f#5:1 d5:.5 f#5:.5 b5:1 f#5:1|g5:1 b5:.5 a5:.5 g5:1 d5:1|f#5:1.5 g5:.5 a5:1 f#5:1|e5:1 a4:1 c#5:1 e5:1|e5:.5 f#5:.5 g5:1 e5:1 c#5:1|d5:2 a4:1 d5:1|b5:1 g5:1 d5:1 g5:1|a5:1 f#5:1 d5:2|c#5:1 e5:1 a5:1 e5:1|d5:1 f#5:1 b5:2|g5:.5 a5:.5 b5:1 g5:1 d5:1|f#5:.5 g5:.5 a5:1 f#5:1 d5:1|e5:1 g#5:1 b5:1 g#5:1|a5:2 e5:1 c#5:1"},
  drums: {n: "Drum party", bar: 4, bpm: 118, feel: "drums", ch: "Am Am G Am C G Am Am Dm Am G C Dm Am G Am", mel: "a4:.5 c5:.5 d5:.5 e5:.5 e5:1 d5:.5 c5:.5|e5:.5 g5:.5 e5:.5 d5:.5 c5:1 a4:1|b4:.5 d5:.5 g5:.5 d5:.5 b4:.5 a4:.5 g4:1|a4:1 c5:.5 e5:.5 a5:1 r:1|g5:1 e5:.5 g5:.5 c5:1 e5:1|d5:.5 e5:.5 d5:.5 b4:.5 g4:1 b4:1|c5:.5 b4:.5 a4:.5 c5:.5 e5:2|a4:1 e5:1 a4:1 r:1|f5:1 d5:.5 f5:.5 a5:1 f5:1|e5:1 c5:.5 e5:.5 a5:1 e5:1|d5:.5 g5:.5 b5:1 g5:1 d5:1|e5:1 g5:1 c6:1 g5:1|a5:.5 f5:.5 d5:1 f5:.5 a5:.5 d5:1|c5:.5 e5:.5 a5:1 e5:1 c5:1|b4:.5 d5:.5 g5:.5 b5:.5 g5:1 d5:1|a4:1 c5:.5 b4:.5 a4:2"},
};
export const TUNE_IDS = Object.keys(TUNES);
export const VOICES = [["piano", "Piano"], ["violin", "Violins"], ["flute", "Flute"], ["box", "Music box"]];
export const SPEEDS = [["slow", "Slow", .8], ["mid", "Just right", 1], ["fast", "Fast", 1.22]];
for (const t of Object.values(TUNES)) { t.chords = t.ch.split(" "); t.bars = t.mel.split("|").map((b) => { let at = 0; return b.trim().split(/\s+/).map((q) => { const [n, l] = q.split(":"), o = {at, len: +l, m: n === "r" ? 0 : midi(n)}; at += +l; return o; }); }); t.len = t.bars.length * t.bar; }

export class Band {
  /* audio() gives an AudioContext, or null when the sound is off */
  constructor(audio) { this.audio = audio; this.on = false; this.id = "moon"; this.voice = "piano"; this.rate = 1; this.pos = 0; this.next = 0; this.live = new Set(); }
  get tune() { return TUNES[this.id]; }
  get bps() { return this.tune.bpm / 60 * this.rate; }
  /* must be called from a tap: iPads only let sound start that way */
  play(id) { if (id && TUNES[id] && id !== this.id) { this.id = id; this.hushNotes(.12); this.pos = this.next = 0; } if (!this.on) { this.on = true; this.pos = this.next = 0; } this.wire(); }
  stop() { this.on = false; this.hushNotes(.35); }
  pace(k) { this.rate = k; this.hushNotes(.08); this.next = Math.ceil(this.pos); }
  setVoice(v) { this.voice = v; }
  wire() {
    const a = this.audio(); if (!a) { this.a = null; return; } if (this.a === a) return; this.a = a;
    try {
      const out = this.out = a.createGain(), squash = a.createDynamicsCompressor(), room = a.createConvolver(), wet = a.createGain(); squash.threshold.value = -20; squash.ratio.value = 4; out.gain.value = .85; wet.gain.value = .2;
      // a soft echo, like a big room with a high ceiling
      const n = Math.floor(a.sampleRate * 1.3), b = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } room.buffer = b;
      out.connect(squash); out.connect(room); room.connect(wet); wet.connect(squash); squash.connect(a.destination); const z = this.noise = a.createBuffer(1, Math.floor(a.sampleRate * .3), a.sampleRate), d = z.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.a = null; }
  }
  /* quieter while somebody is talking */
  duck(secs) { if (!this.a || !this.out) return; try { const g = this.out.gain, t = this.a.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.26, t, .08); g.setTargetAtTime(.85, t + secs, .5); } catch (e) {} }
  hushNotes(s) { if (!this.a) { this.live.clear(); return; } const t = this.a.currentTime; for (const v of this.live) try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(.0001, t, s / 3); v.o.forEach((o) => o.stop(t + s + .05)); } catch (e) {} this.live.clear(); }
  /* every frame. real is the time that really went by, in seconds */
  step(real) {
    if (!this.on) return; const T = this.tune, bps = this.bps; this.pos += Math.min(real, .5) * bps; const a = this.a, ready = a && a.state === "running";
    if (this.next < this.pos - 1) this.next = Math.ceil(this.pos);
    const ahead = this.pos + bps * .22; while (this.next < ahead) { if (ready) this.beat(T, this.next, a.currentTime + Math.max(.02, (this.next - this.pos) / bps)); this.next++; }
  }
  /* one beat of the band, at time t */
  beat(T, n, t) {
    const L = T.len, pass = Math.floor(n / L), i = ((n % L) + L) % L, bar = Math.floor(i / T.bar), b = i % T.bar, s = 1 / this.bps, c = CH[T.chords[bar]], [root, x, y, z] = c, half = bar >= T.bars.length / 2, full = pass % 2 === 1, f = T.feel;
    for (const q of T.bars[bar]) if (q.m && q.at >= b && q.at < b + 1) { const at = t + (q.at - b) * s * (f === "drums" && q.at % 1 ? 1.12 : 1); this.lead(q.m, at, q.len * s); if (full && half && f !== "dream") this.pluck(q.m - 12, at, q.len * s, .035); }
    if (f === "waltz") { if (!b) this.bass(root, t, s * 1.6); else for (const m of [x, y, z]) this.pluck(m, t, s * .7, .035); if (!b && full) this.pad([x, y, z], t, s * 3); }
    if (f === "bounce") { if (b % 2 === 0) this.bass(b ? root + 7 : root, t, s * .7); else for (const m of [x, y, z]) this.pluck(m, t, s * .35, .04); this.tick(t + s / 2, .018); if (b % 2) this.brush(t, .05); }
    if (f === "dream") { [x, y, z, y + 12].forEach((m, k) => { if (k === b) { this.box(m + 12, t, s * 2, .03); this.box((k % 2 ? z : x) + 12, t + s / 2, s * 1.6, .022); } }); if (!b) { this.bass(root, t, s * 3.6, .1); this.pad([x, y, z], t, s * 4); } }
    if (f === "march") { this.bass(b % 2 ? root + 7 : root, t, s * .6); if (b % 2) for (const m of [x, y, z]) this.pluck(m, t, s * .4, .035); this.brush(t, b % 2 ? .06 : .035); if (b === 3) { this.brush(t + s * .5, .035); this.brush(t + s * .75, .035); } if (!b && full) this.pad([x, y, z], t, s * 4); }
    if (f === "drums") { if (b === 0 || b === 2) this.thump(t, .3); this.thump(t + s * .67, b % 2 ? .22 : .12); this.tak(t + (b % 2 ? 0 : s * .34), .07); if (b % 2) this.tak(t + s * .34, .045); if (!b) { this.bass(root, t, s * 1.4); this.pad([x, y, z], t, s * 3.8); } }
  }
  /* ---- instruments */
  tone(m, t, dur, {type = "sine", vol = .1, up = .008, fall = 0, cut = 0, sweep = 0, vib = 0, parts = null, detune = 0}) {
    const a = this.a; if (!a) return; try {
      const g = a.createGain(), end = t + dur, o = []; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + up); if (fall) g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(up + .05, fall)); else { g.gain.setValueAtTime(vol, Math.max(t + up, end - .06)); g.gain.linearRampToValueAtTime(.0001, end + .1); }
      const stop = fall ? t + fall + .02 : end + .12; let to = g; if (cut) { const l = a.createBiquadFilter(); l.type = "lowpass"; l.frequency.setValueAtTime(cut, t); if (sweep) l.frequency.exponentialRampToValueAtTime(sweep, t + Math.min(.4, dur)); l.connect(g); to = l; }
      for (const [k, v, d] of parts || [[1, 1, detune]]) { const w = a.createOscillator(), p = a.createGain(); w.type = type; w.frequency.value = hz(m) * k; if (d) w.detune.value = d; p.gain.value = v; w.connect(p); p.connect(to); if (vib) { const q = a.createOscillator(), e = a.createGain(); q.frequency.value = 5.2; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(hz(m) * k * vib, t + .35); q.connect(e); e.connect(w.frequency); q.start(t); q.stop(stop); o.push(q); } w.start(t); w.stop(stop); o.push(w); }
      g.connect(this.out); const v = {g, o}; this.live.add(v); o[o.length - 1].onended = () => { this.live.delete(v); try { g.disconnect(); } catch (e) {} };
    } catch (e) {}
  }
  lead(m, t, d) {
    const v = this.voice; if (v === "violin") return this.tone(m, t, d, {type: "sawtooth", vol: .08, up: .07, cut: 2400, vib: .006, parts: [[1, .6, -5], [1, .6, 6]]});
    if (v === "flute") return this.tone(m, t, d, {vol: .085, up: .05, vib: .005, parts: [[1, 1], [2, .14], [3, .05]]}); if (v === "box") return this.box(m + 12, t, d, .1);
    this.tone(m, t, d, {type: "triangle", vol: .17, up: .006, fall: Math.max(.5, d * 1.5), cut: 3800, sweep: 1100, parts: [[1, 1], [2, .28], [3, .08]]});
  }
  box(m, t, d, vol = .06) { this.tone(m, t, d, {vol, up: .003, fall: Math.max(.9, d * 1.4), parts: [[1, 1], [2.76, .22], [5.4, .07]]}); }
  pluck(m, t, d, vol) { this.tone(m, t, d, {type: "triangle", vol, up: .005, fall: Math.max(.18, d)}); }
  bass(m, t, d, vol = .17) { this.tone(m, t, d, {type: "triangle", vol, up: .01, fall: Math.max(.3, d), parts: [[1, 1], [2, .25]]}); }
  pad(l, t, d) { for (const m of l) this.tone(m, t, d, {type: "sawtooth", vol: .014, up: .25, cut: 1100, parts: [[1, 1, -7], [1, 1, 8]]}); }
  hiss(t, dur, freq, vol, type = "bandpass") { const a = this.a; if (!a) return; try { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + dur); } catch (e) {} }
  tick(t, v) { this.hiss(t, .04, 7000, v, "highpass"); }
  brush(t, v) { this.hiss(t, .1, 2600, v); }
  tak(t, v) { this.hiss(t, .06, 1900, v * 1.6); this.tone(74, t, .05, {vol: v, fall: .07}); }
  thump(t, vol) { const a = this.a; if (!a) return; try { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(52, t + .13); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + .26); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + .28); } catch (e) {} }
  end() { this.on = false; this.live.clear(); this.a = null; }
}
