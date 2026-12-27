/* Let's talk: the made-up voices. Pure sums on a list of samples: no recording, no storage, no network, so it runs the same everywhere and can be tested in node.
   dress(samples, rate, voiceId) -> {data, rate}. There is no plain voice on purpose: whatever goes in, nobody comes out sounding like themselves.
   All ten were made for this game from ordinary sound tricks. None is modelled on a person or on a character from somewhere else. */
export const RATE = 24000;
const TAU = Math.PI * 2;

export function resample(x, k) { // reads k samples of x for every one it writes
  const n = Math.max(1, Math.floor((x.length - 1) / k)), y = new Float32Array(n), wide = Math.floor(k);
  for (let i = 0; i < n; i++) { const p = i * k, j = p | 0, f = p - j;
    if (wide > 1) { let s = 0; for (let q = 0; q < wide; q++) s += x[Math.min(x.length - 1, j + q)]; y[i] = s / wide; }   // shrinking a lot: average, so high sounds don't fold back
    else y[i] = x[j] * (1 - f) + (x[j + 1] || 0) * f; }
  return y;
}
// longer or shorter without changing how high it is: overlapping slices, each slid to where it joins best
function stretch(x, k) {
  if (Math.abs(k - 1) < .02) return x;
  const W = 960, H = W / 2, S = 240, n = Math.max(W, Math.floor(x.length * k)), y = new Float32Array(n + W), win = new Float32Array(W);
  for (let i = 0; i < W; i++) win[i] = .5 - .5 * Math.cos(TAU * i / W);
  let last = 0;
  for (let o = 0; o < n; o += H) {
    const want = Math.min(x.length - W - S - 1, Math.floor(o / k)); let best = Math.max(0, want);
    if (o && want > 0) { let top = -Infinity; const a = last + H;
      for (let d = -S; d <= S; d += 6) { const s = want + d; if (s < 0 || a + H >= x.length) continue; let c = 0, e = 1e-6; for (let i = 0; i < H; i += 6) { c += x[a + i] * x[s + i]; e += x[s + i] * x[s + i]; } c /= Math.sqrt(e); if (c > top) { top = c; best = s; } } }
    for (let i = 0; i < W; i++) y[o + i] += (x[best + i] || 0) * win[i];
    last = best;
  }
  return y.subarray(0, n);
}
const pitch = (x, up, tempo = 1) => resample(stretch(x, up / tempo), up);
function biquad(x, type, f, q = .707) {
  const w = TAU * Math.min(f, RATE * .46) / RATE, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a, y = new Float32Array(x.length);
  const [b0, b1, b2] = type === "lp" ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === "hp" ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [a, 0, -a], a1 = -2 * c / n, a2 = (1 - a) / n;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], o = (b0 * v + b1 * x1 + b2 * x2) / n - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; }
  return y;
}
// the mouth of one sound put on another: how loud each band of the words is, moment by moment, shapes the band of a buzz or a hiss
function vocode(x, carrier, bands = 18) {
  const n = x.length, out = new Float32Array(n), lo = 140, hi = 7600, step = (hi / lo) ** (1 / (bands - 1)), k = 1 - Math.exp(-TAU * 28 / RATE);
  for (let b = 0; b < bands; b++) {
    const f = lo * step ** b, q = 1 / (step - 1) * 1.1, m = biquad(biquad(x, "bp", f, q), "bp", f, q), c = biquad(biquad(carrier, "bp", f, q), "bp", f, q), g = 1 + b * .09;
    let e = 0, ce = 0, tot = 0; for (let i = 0; i < n; i += 4) tot += c[i] * c[i]; ce = Math.sqrt(tot / (n / 4)) || 1;
    for (let i = 0; i < n; i++) { e += (Math.abs(m[i]) - e) * k; out[i] += c[i] / ce * e * g; }
  }
  return out;
}
// a small, repeatable hiss
function hiss(n) { const y = new Float32Array(n); let s = 1234567; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; y[i] = s / 0x3fffffff - 1; } return y; }
// a buzz whose note can move: hz(t) gives the notes it holds
function buzz(n, hz, noise = .18) {
  const y = new Float32Array(n), h = hiss(n), ph = [0, 0, 0];
  for (let i = 0; i < n; i++) { const fs = hz(i / RATE); let v = 0; for (let j = 0; j < fs.length; j++) { ph[j] += fs[j] / RATE; ph[j] -= ph[j] | 0; v += ph[j] * 2 - 1; } y[i] = v / fs.length + h[i] * noise; }
  return y;
}
function echo(x, secs, keep, times) {
  const d = Math.round(secs * RATE), y = new Float32Array(x.length + d * times); y.set(x);
  let g = keep; for (let t = 1; t <= times; t++) { for (let i = 0; i < x.length; i++) y[i + d * t] += x[i] * g; g *= keep; }
  return y;
}
const each = (x, f) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = f(x[i], i / RATE, i); return y; };
function wobble(x, depth, hz) { // slides about in time, so the note swims up and down
  const y = new Float32Array(x.length), D = depth * RATE;
  for (let i = 0; i < x.length; i++) { const p = i - D * (1 + Math.sin(TAU * hz * i / RATE)), j = Math.floor(p), f = p - j; y[i] = j < 0 ? 0 : x[j] * (1 - f) + (x[j + 1] || 0) * f; }
  return y;
}
const HOP = [262, 330, 392, 440, 392, 330, 294, 392, 523, 440, 392, 330];

export const VOICES = [
  {id: "chipmunk", n: "Chipmunk", e: "🐿️", c: "#c2500a", f: (x) => pitch(x, 1.75, 1.12)},
  {id: "robot", n: "Robot", e: "🤖", c: "#1670ad", f: (x, hz) => vocode(x, buzz(x.length, hz ? (t) => [hz(t) / 2, hz(t) * .75] : () => [98, 147]))},
  {id: "giant", n: "Giant", e: "🗻", c: "#566a26", f: (x) => echo(pitch(x, .62, .92), .09, .28, 2)},
  {id: "alien", n: "Space blob", e: "👽", c: "#217a45", f: (x) => each(pitch(x, 1.3, 1), (v, t) => v * (.35 + .65 * Math.sin(TAU * (62 + 9 * Math.sin(TAU * 2.2 * t)) * t)))},
  {id: "bubbles", n: "Bubbles", e: "🫧", c: "#0f7386", f: (x) => { const y = biquad(wobble(pitch(x, 1.32, .98), .0024, 6.5), "lp", 2600), n = y.length;
    for (let i = 0, t = .1; t * RATE < n - 2400; t += .31 + .17 * (i % 3), i++) { const a = Math.round(t * RATE); let ph = 0; for (let q = 0; q < 1900; q++) { ph += (420 + (i % 4) * 90 + q * .5) / RATE; y[a + q] += .09 * Math.sin(TAU * ph) * Math.sin(Math.PI * q / 1900); } } return y; }},
  {id: "ghost", n: "Friendly ghost", e: "👻", c: "#5f58ad", f: (x, hz) => echo(vocode(x, hz ? buzz(x.length, (t) => [hz(t)], .5) : hiss(x.length), 20), .19, .42, 3)},
  {id: "cave", n: "Big cave", e: "🦇", c: "#8d5a33", f: (x) => echo(pitch(x, .8, 1), .27, .5, 4)},
  {id: "bee", n: "Buzzy bee", e: "🐝", c: "#8a6200", f: (x, hz) => vocode(x, buzz(x.length, (t) => { const f = (hz ? hz(t) : 232) + 16 * Math.sin(TAU * 7 * t); return [f, f * 1.012]; }, .1))},
  {id: "monster", n: "Silly monster", e: "👾", c: "#c2417f", f: (x) => each(pitch(x, .72, 1.04), (v, t) => Math.tanh(2.2 * v * (.62 + .38 * Math.sin(TAU * 31 * t))))},
  {id: "singer", n: "Singing voice", e: "🎵", c: "#7b5cff", f: (x, hz) => vocode(x, buzz(x.length, (t) => { const f = (hz ? hz(t) : HOP[Math.floor(t / .28) % HOP.length]) * (1 + .008 * Math.sin(TAU * 5.5 * t)); return [f, f * 1.5, f / 2]; }, .12))},
];
export const voiceOf = (id) => VOICES.find((v) => v.id === id) || VOICES[0];

// cut the quiet off both ends. Gives null when there was nothing to hear.
export function trim(x, floor = .012) {
  const B = 480; let top = 0; const lv = [];
  for (let i = 0; i < x.length; i += B) { let s = 0; const e = Math.min(x.length, i + B); for (let j = i; j < e; j++) s += x[j] * x[j]; s = Math.sqrt(s / (e - i)); lv.push(s); if (s > top) top = s; }
  if (top < floor) return null;
  const bar = Math.max(floor * .5, top * .09); let a = lv.findIndex((v) => v > bar), b = lv.length - 1; while (lv[b] <= bar) b--;
  return x.subarray(Math.max(0, (a - 3) * B), Math.min(x.length, (b + 7) * B));
}
export function dress(samples, rate, id, hz) { // hz: only for songs, the note at each moment
  let x = rate === RATE ? Float32Array.from(samples) : resample(rate > RATE ? biquadAt(samples, 10500, rate) : samples, rate / RATE);
  x = biquad(x, "hp", 85); let e = 0, m = 0;
  for (const v of x) { e += v * v; if (Math.abs(v) > m) m = Math.abs(v); }
  const g = Math.min(.9 / (m || 1), .16 / (Math.sqrt(e / x.length) || 1), 14); for (let i = 0; i < x.length; i++) x[i] *= g;
  const y = voiceOf(id).f(x, hz); let s = 0, peak = 0;
  for (const v of y) { s += v * v; }
  const k = .15 / (Math.sqrt(s / y.length) || 1); // every voice about as loud as the next, with the loudest bits rounded off
  for (let i = 0; i < y.length; i++) { y[i] = Math.tanh(y[i] * k * 1.1) * .92; const a = Math.abs(y[i]); if (a > peak) peak = a; }
  const f = Math.min(360, y.length >> 2); for (let i = 0; i < f; i++) { y[i] *= i / f; y[y.length - 1 - i] *= i / f; }
  return {data: y, rate: RATE};
}
function biquadAt(x, f, rate) { return biquad(x, "lp", f * RATE / rate); }
// a tune sung on one short clip ("la"). notes: [step of the scale, beats]. Every note is held by the tune and not by the clip, so it's never flat.
const SCALE = [262, 294, 330, 349, 392, 440, 494, 523];
export function sing(clip, rate, notes, beat = .34) {
  const la = rate === RATE ? clip : resample(clip, rate / RATE), at = []; let t = 0;
  for (const [s, b] of notes) { at.push([t, SCALE[s]]); t += b * beat; }
  const n = Math.ceil((t + .15) * RATE), x = new Float32Array(n);
  notes.forEach(([, b], i) => { const len = Math.min(Math.round(b * beat * .93 * RATE), n), a = Math.round(at[i][0] * RATE), body = Math.floor(la.length * .3), loop = Math.max(1, Math.floor(la.length * .25));
    for (let q = 0; q < len && a + q < n; q++) { const p = q < body + loop ? q : body + (q - body) % loop; x[a + q] = (la[p] || 0) * Math.min(1, (len - q) / 900); } });
  const hz = (s) => { let f = at[0][1]; for (const [u, g] of at) if (s >= u) f = g; else break; return f * (1 + .006 * Math.sin(TAU * 5.5 * s)); };
  return {data: vocode(x, buzz(n, (s) => [hz(s)], .1)), rate: RATE, hz};
}
// how open the mouth is, 30 times a second: 0 shut, 1 half, 2 wide
export function mouth(y, rate) {
  const B = Math.round(rate / 30), out = []; let top = 1e-6;
  for (let i = 0; i < y.length; i += B) { let s = 0; const e = Math.min(y.length, i + B); for (let j = i; j < e; j++) s += y[j] * y[j]; s = Math.sqrt(s / (e - i)); out.push(s); if (s > top) top = s; }
  return out.map((v) => v > top * .5 ? 2 : v > top * .16 ? 1 : 0);
}
// what a character says when a recording can't be fetched: happy nonsense in time with the words, made from nothing
export function babble(text) {
  const parts = (String(text).match(/[aeiouy]+/gi) || ["a"]).slice(0, 26), D = .135, y = new Float32Array(Math.round((parts.length * D + .1) * RATE)), F = {a: [760, 1250], e: [520, 1900], i: [330, 2300], o: [480, 900], u: [360, 800], y: [330, 2300]};
  parts.forEach((p, i) => { const [f1, f2] = F[p[0].toLowerCase()], n = Math.round(D * .9 * RATE), hz = 190 + ((i * 37 + p.charCodeAt(0)) % 7) * 14, at = Math.round(i * D * RATE); let ph = 0; const raw = new Float32Array(n);
    for (let q = 0; q < n; q++) { ph += hz * (1 + .1 * Math.sin(q / n * 3)) / RATE; ph -= ph | 0; raw[q] = (ph * 2 - 1) * Math.sin(Math.PI * q / n) ** .5; }
    const a = biquad(raw, "bp", f1, 6), b = biquad(raw, "bp", f2, 9); for (let q = 0; q < n; q++) y[at + q] += a[q] + b[q] * .6; });
  return y;
}
