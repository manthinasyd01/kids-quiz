// Collects every line Kids Quiz House reads aloud that can be recorded ahead of time.
// Run from the repo root:  node tools/voice/harvest.mjs
// Writes tools/voice/lines.json (one entry per sentence: the id used for its clip and the text).
// The id and the sentence split must match voiceKey()/voiceId()/sentences() in index.html.
import fs from "node:fs";
import vm from "node:vm";

const root = new URL("../../", import.meta.url).pathname;
const read = (f) => fs.readFileSync(root + f, "utf8");
const win = {};
for (const f of ["questions.js", "lessons.js", "telugu.js"]) vm.runInNewContext(read(f), {window: win});

// ---- must match index.html
const clean = (t) => String(t).replace(/[ఀ-౿]+/g, "").replace(/\(\s*\)/g, "").replace(/\s{2,}/g, " ").trim();
const sentences = (t) => (t.match(/[^.!?]+[.!?]*["')]*\s*/g) || [t]).map((s) => s.trim()).filter(Boolean);
const voiceKey = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/\+/g, " plus ").replace(/[−–]/g, " minus ").replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/=/g, " equals ")
  .replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/'(?!\p{L})|(?<!\p{L})'/gu, " ").replace(/\s+/g, " ").trim();
function voiceId(s) { let h = 0x811c9dc5; for (const ch of voiceKey(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }
// ----

const lines = new Map(); // key -> {id, text, from}
function add(text, from) {
  for (const s of sentences(clean(text))) {
    const k = voiceKey(s);
    if (!k || !/\p{L}/u.test(k)) continue;
    if (!lines.has(k)) lines.set(k, {id: voiceId(s), text: s, from});
  }
}

// 1. quiz questions and their tips
for (const [topic, list] of Object.entries(win.QUIZ_BANK)) for (const q of list) {
  add(q.q, "quiz"); add(q.why || `The answer is ${q.a}.`, "quiz tip");
}
// 2. lessons
for (const l of win.QUIZ_LESSONS) { add(l.title + ".", "lesson"); for (const st of l.steps || []) if (typeof st[1] === "string") add(st[1], "lesson"); }
// 3. spelling words: the question, the tip after a wrong answer, and the hints
const letters = "abcdefghijklmnopqrstuvwxyz";
for (const c of letters) { add(c, "letter"); add(`It starts with the letter ${c.toUpperCase()}.`, "spelling hint"); }
for (const list of Object.values(win.QUIZ_WORDS)) for (const [w, , s] of list) {
  add(`Spell ${w}. ${s} ${w}.`, "spelling");
  add(`Let's sound it out: ${w.split("").join(" · ")}. That spells ${w}. ${win.QUIZ_TRICKY[w] || ""}`, "spelling tip");
  if (w.length > 1) add(`The first two letters are ${w[0].toUpperCase()} and ${w[1].toUpperCase()}. What comes next?`, "spelling hint");
  add(`Say the word slowly and listen for each sound. It has ${w.length} letters.`, "spelling hint");
  add(w + ".", "word");
}
// 4. Telugu lessons and games: only the English parts (Telugu words keep the family recordings / device voice)
for (const [w, , en] of Object.values(win.QUIZ_TELUGU.words).flat()) { add(`means ${en}.`, "telugu"); add(en, "telugu"); }
for (const [n] of win.QUIZ_TELUGU.numbers) { add(`is ${n}.`, "telugu"); add(`How do you say ${n} in Telugu?`, "telugu"); }
for (const [, , en] of Object.values(win.QUIZ_TELUGU.words).flat()) add(`How do you say ${en} in Telugu?`, "telugu");

// 5. maths: the young levels in full (question, tip and hints), the rest just the question
const html = read("index.html");
const src = (name) => { const i = html.indexOf(`function ${name}(`); const j = html.indexOf("\nfunction ", i + 10); return html.slice(i, j); };
const mathCtx = {Math, rnd: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick: (a) => a[Math.floor(Math.random() * a.length)]};
vm.runInNewContext(`${html.match(/const seq = .*\n/)[0]}${html.match(/const upTo = .*\n/)[0]}${src("genMath")}; this.genMath = genMath;`, mathCtx);
const FULL = {count_on: [1, 2], count_back: [1, 2], missing: [4], doubles: [4]};
const SAY_ONLY = {count_on: [3], count_back: [3], tens: [5], times_basic: [5, 7], times: [8], division: [8], fractions: [9]};
for (const [sets, full] of [[FULL, true], [SAY_ONLY, false]]) for (const [skill, levels] of Object.entries(sets)) for (const L of levels)
  for (let i = 0; i < 6000; i++) { const q = mathCtx.genMath(skill, L); add(q.say, "maths");
    if (full) { add(q.why, "maths tip"); for (const h of q.hints || []) add(h, "maths hint"); } }

// 6. fixed lines written in the game itself (feedback, Ira, menus, tour, games)
const script = html.slice(html.indexOf("<script>"));
const lits = [];
for (const m of script.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) lits.push(m[1]);
for (const m of script.matchAll(/`((?:[^`\\]|\\.)*)`/gs)) lits.push(...m[1].split(/\$\{(?:[^{}]|\{[^{}]*\})*\}/));
for (const l of lits) {
  if (/[<>{};=]|https?:|\\u|^\s*[#.]/.test(l)) continue;
  for (const s of sentences(clean(l))) if (/^[A-Z“"']/.test(s) && /[.!?]["”']?$/.test(s) && s.split(/\s+/).length >= 2 && !/\$|·|…$|^[ML]\d|\d [ML]\d/.test(s)) add(s, "game");
}
// counting lists in maths tips end in "… one more!" and the explain hint
add("it's just the very next number!", "maths hint");

const out = [...lines.values()];
const ids = new Map(); for (const l of out) { if (ids.has(l.id) && ids.get(l.id) !== voiceKey(l.text)) throw new Error("id clash: " + l.text); ids.set(l.id, voiceKey(l.text)); }
fs.writeFileSync(root + "tools/voice/lines.json", JSON.stringify(out.map(({id, text, from}) => ({id, text, from})), null, 0).replace(/\},\{/g, "},\n{") + "\n");
const by = {}; for (const l of out) by[l.from] = (by[l.from] || 0) + 1;
console.log(out.length, "lines", by);
