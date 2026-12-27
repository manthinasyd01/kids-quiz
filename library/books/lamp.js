import {night, stars, moon, hills, land, tree, house, catCurl, bird, bus, room, windowPane, rug, bed, lamp, who, head, R, O, P, L, G, each, cloud, shine, fence} from "../art.js";
const N = {c: "#c68642", scarf: "#8a63ff", o: "pyjamas", oc: "#1fa6e0", e: "round", m: "smile"}, HAIR = {...N, scarf: undefined, h: "long", hc: "#2b1d14"};
const bedroom = (view = "") => room("#6a6fb5", "#8d6350") + windowPane(236, 34, 116, 92, night() + stars(16, 120) + view);
const street = () => night() + stars(26, 140) + moon(334, 52, 20) + hills(200, "#4a5590") + land(226, "#4d7f6a", {top: 0});
const table = (x, y) => R(x - 34, y - 54, 68, 8, "#c98a55", 3, true) + R(x - 27, y - 46, 54, 46, "#b57947", 3, true) + R(x - 19, y - 38, 38, 14, "#c98a55", 3) + O(x, y - 31, 3, 3, "#ffd45c");
export default {pages: [
  {t: "Noor had a small yellow lamp. Every night, it shone by her bed.", a: "Noor lies in bed next to a small, glowing yellow lamp.", f: "aww",
    s: () => bedroom(moon(300, 78, 14)) + bed(170, 274, 1.45, "#7fb4f0", head(HAIR, -34, -62, 54, {e: "happy"})) + table(330, 274) + lamp(330, 219, 1.2)},
  {t: "One night, Noor said, \"Time to sleep, lamp.\" But the lamp stayed wide awake.", a: "Noor yawns, but the lamp shines very brightly.", f: "ha",
    s: () => bedroom() + table(292, 278) + lamp(292, 223, 1.9, {m: "grin"}) + who(HAIR, 136, 278, 158, {e: "sleepy", m: "oh"}) + [[214, 108], [372, 120], [222, 176]].map(([x, y]) => shine(x, y, 1, "#ffe27a")).join("")},
  {t: "The lamp said, \"What if I miss something?\" So they looked out of the window.", a: "Noor and the lamp look out of the window at the stars.", f: "aww",
    s: () => room("#6a6fb5", "#8d6350", 250) + windowPane(110, 30, 236, 158, night() + stars(24, 130) + moon(300, 70, 20) + hills(170, "#4a5590") + house(170, 190, .8, "#cfd3f0", "#5b4a7a")) + who(HAIR, 92, 296, 168) + lamp(200, 196, 1.1, {m: "oh"})},
  {t: "The cat next door was curled up on the wall. The birds were tucked in the tree.", a: "A cat sleeps on a garden wall and three birds sleep in a tree.", f: "sleepy",
    s: () => street() + tree(300, 262, 1.7, "#2f6e58", "#3f8a68") + bird(270, 142, .8, "#e8604c") + bird(300, 132, .8, "#ffc531") + bird(328, 146, .8, "#5fb8f0") + R(-2, 208, 206, 92, "#a8788a", 0) + each(3, (r) => each(6, (i) => R(-20 + i * 40 + (r % 2) * 20, 224 + r * 26, 36, 22, "#b98a9b", 3))) + R(-2, 200, 212, 14, "#c9a0ae", 4, true) + catCurl(110, 200, 1.7)},
  {t: "The bus was asleep at the bus stop. Even the wind had gone to bed.", a: "A red bus sleeps under the stars at a bus stop.", f: "sleepy",
    s: () => street() + house(70, 232, .9, "#cfd3f0", "#5b4a7a") + R(-2, 238, 404, 64, "#565a86", 0) + each(5, (i) => R(10 + i * 90, 280, 44, 5, "#ffe08a", 2)) + bus(214, 268, 1.7, {night: 1}) + G(292, 200, 1, L("M0 0Q4 5 8 0M13 0Q17 5 21 0", "#ffffff", 2.600)) + R(356, 160, 6, 108, "#c9cfdf", 2) + O(359, 156, 17, 17, "#ffc531", true) + R(350, 150, 18, 12, "#e8504a", 3)},
  {t: "Noor said, \"Everything is resting. It will all be here in the morning.\"", a: "Noor stands close to the lamp and smiles.", f: "aww",
    s: () => bedroom(moon(304, 84, 14)) + rug(200, 268, 130, "#ff9ac0") + who(HAIR, 166, 276, 168, {e: "happy"}) + lamp(246, 236, 1.5, {m: "small"})},
  {t: "The lamp gave a tiny yawn. Its light went soft, like honey.", a: "The lamp yawns with its eyes closed. Its light is soft.", f: "sleepy",
    s: () => room("#585da0", "#7b5547") + table(200, 300) + lamp(200, 242, 2.7, {m: "sleep", soft: 1}) + O(200, 144, 7, 8, "#6d1f35")},
  {t: "The lamp whispered, \"Good night, Noor.\" And then they both fell asleep.", a: "Noor and the lamp are both fast asleep in the moonlight.", f: "sleepy",
    s: () => room("#474c8c", "#6b4a44") + windowPane(236, 34, 116, 92, night() + stars(16, 120) + moon(300, 78, 15)) + bed(170, 274, 1.45, "#6a9ad8", head(HAIR, -34, -56, 54, {e: "sleepy"})) + table(330, 274) + lamp(330, 219, 1.2, {m: "sleep", off: 1, soft: 1})},
]};
