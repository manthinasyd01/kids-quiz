import {sky, sun, cloud, waves, whale, crab, seahorse, fish, boat, notes, stars, night, moon, who, head, grown, room, windowPane, cot, R, O, P, L, G, each, bubble, heart, rug} from "../art.js";
const K = {c: "#b9774a", h: "wavy", hc: "#2b1d14", o: "rash", oc: "#ff6b8a"}, NIGHT = {...K, h: "ponytail", o: "pyjamas", oc: "#2bb0a4"}, DAD = {c: "#a86b45", h: "short", hc: "#2b1d14", e: "happy", m: "smile"};
const deep = (a = "#4fb8e6", b = "#16508f") => sky(a, b) + each(4, (i) => P(`M${40 + i * 100}-2H${76 + i * 100}L${30 + i * 104} 302H${-20 + i * 104}Z`, "#fff").replace("/>", ` opacity=".06"/>`));
const sand = () => P("M-2 302V262Q90 246 200 258T402 250V302Z", "#f2d89a") + [[40, "#ff8f5c"], [360, "#e0688a"]].map(([x, c]) => G(x, 268, 1, L("M0 0V-40M0-16Q-16-20-16-36M0-22Q14-24 16-42", c, 8))).join("") + L("M320 262q-8-16 0-30t0-30M336 264q8-14 0-26t0-26", "#3a9a6a", 6);
const swim = (x, y, k = 1, o = {}) => G(x, y, k, who(K, 0, 66, 140, {noshadow: 1, arms: "up", ...o}) + G(0, -43, 1, R(-23, -7, 46, 21, "#bdeaff", 9, "#ff9a3d").replace('stroke-width="1.6"', 'stroke-width="4"').replace('fill="#bdeaff"', 'fill="#bdeaff" fill-opacity=".35"') + L("M24 4Q36 0 34-36", "#ff9a3d", 5)), o.tilt || 0);
const small = (m, cx, cy, rx, ry) => each(m, (i) => { const a = i * 2.399, q = .76 + .24 * ((i * 37) % 10) / 10; return fish(cx + rx * q * Math.cos(a), cy + ry * q * Math.sin(a), .42 + (i % 3) * .1, ["#ffd23f", "#ff9a3d", "#ff8fc0", "#8df0d0"][i % 4], {flip: Math.sin(a) > 0}); });
export default {grown: true, pages: [
  {t: "Kiri was floating by Dad's boat when she heard a hum. Hmm, hmm, hmm, went the sea.", a: "Kiri floats in a swim ring beside her dad's small boat.", f: "oh",
    s: () => sky() + sun(54, 50, 20) + cloud(210, 56, .9) + grown(DAD, {b: 1, w: "jumper", c1: "#ffc531", c2: "#2b3a7a"}, 300, 258, 178) + P("M208 196H392L366 252H232Z", "#e8504a", true, 2) + R(204, 190, 192, 10, "#fff", 4, "#d3d9e8") + head(K, 112, 180, 76, {m: "oh"}) + O(112, 226, 50, 15, "#fff", "#e8504a") + L("M66 222l10 12M150 234l9-11M108 240v-9", "#ff7a7a", 7) + waves(232)},
  {t: "She asked the crab, \"Is that you?\" The crab said, \"I only click.\"", a: "Under the water, Kiri talks to an orange crab.", f: "ha",
    s: () => deep("#8fdcf5", "#2f8fc4") + sand() + swim(136, 150, 1) + crab(278, 262, 1.7) + bubble(196, 60, 8) + bubble(212, 36, 5) + bubble(330, 180, 6)},
  {t: "She asked the seahorse, \"Is that you?\" The seahorse said, \"I only bob.\"", a: "Kiri talks to a yellow seahorse.", f: "ha",
    s: () => deep("#8fdcf5", "#2f8fc4") + sand() + swim(284, 146, 1) + seahorse(120, 190, 1.9) + bubble(70, 80, 7) + bubble(200, 50, 6) + fish(60, 230, .8, "#ff8fc0")},
  {t: "Down in the deep blue, something big was moving. It was a whale, and she was humming.", a: "A huge blue whale swims in the deep. Kiri looks tiny.", f: "wow",
    s: () => deep("#2f8fc4", "#0f3a70") + whale(238, 150, 1.32) + swim(58, 232, .5, {m: "oh"}) + notes(318, 60, 1, "#ffe08a") + notes(362, 96, .7, "#8df0d0")},
  {t: "Kiri asked, \"Why do you hum?\" The whale said, \"It is dark down here, and the small fish like it.\"", a: "Kiri floats close to the whale's kind face.", f: "aww",
    s: () => deep("#2a80b8", "#0f3a70") + G(96, 176, 1, whale(-20, 0, 1.8)) + swim(338, 172, .84, {arms: undefined}) + notes(290, 56, .9, "#ffe08a")},
  {t: "All around her swam a hundred tiny fish. They were not afraid at all.", a: "A cloud of bright little fish circles the whale and Kiri.", f: "wow",
    s: () => deep("#2a80b8", "#0f3a70") + whale(212, 192, .8, {m: "sleep"}) + swim(196, 96, .52) + small(58, 200, 152, 192, 142)},
  {t: "So Kiri hummed along. Hmm, hmm, hmm.", a: "Kiri and the whale hum together with their eyes closed.", f: "aww",
    s: () => deep("#3f9fd6", "#164a86") + whale(192, 196, 1.250, {m: "sleep"}) + swim(292, 82, .66, {e: "sleepy", arms: undefined}) + notes(80, 70, 1.100, "#ffe08a") + notes(150, 40, .8, "#8df0d0") + notes(226, 66, .9, "#ff9ac0") + small(9, 100, 260, 80, 24)},
  {t: "That night, her baby brother could not sleep. But Kiri knew just what to do.", a: "Kiri hums to a baby in a cot, under the moon.", f: "sleepy",
    s: () => room("#5a7fb0", "#7d6a78") + windowPane(44, 36, 104, 88, night() + stars(14, 120) + moon(100, 78, 14)) + rug(210, 270, 150, "#4f86db") + who(NIGHT, 140, 280, 168, {e: "happy"}) + cot(280, 278, 1.5, R(-44, -28, 88, 16, "#fff", 5) + head({c: "#b9774a", h: "none", hc: "#2b1d14"}, -14, -34, 32, {e: "sleepy"}) + P("M4-36Q30-40 44-26V-10H0Z", "#ffd1e6", true)) + notes(204, 112, .9, "#ffe08a") + notes(246, 86, .7, "#8df0d0")},
]};
