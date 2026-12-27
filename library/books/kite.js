import {sky, land, hills, sun, cloud, tree, bush, daisy, fence, house, waves, bird, who, head, kite, L, P, R, G, O, each, puff, grassTuft, night, stars, moon, room, windowPane, rug, bed, boat, heart} from "../art.js";
const Z = {c: "#7a4a2b", h: "puffs", hc: "#1d1410", o: "overalls", oc: "#ff8a1f", e: "round", m: "smile"};
const out = () => sky() + sun(350, 46, 20) + cloud(70, 52, .9) + hills(212) + land(226);
const string = (x1, y1, x2, y2) => L(`M${x1} ${y1}Q${(x1 + x2) / 2 + 12} ${(y1 + y2) / 2 + 22} ${x2} ${y2}`, "#fff", 2);
export default {pages: [
  {t: "Zuri made a kite out of red paper. She gave it a long tail of ribbons.", a: "Zuri at home, holding up a red kite with a smiling face.", f: "wow",
    s: () => room("#cfeaf7", "#d9a066") + windowPane(38, 44, 96, 84, sky() + cloud(80, 80, .6) + hills(118)) + rug(230, 262, 120, "#ff9a3d") + who(Z, 170, 266, 146, {arms: "up", m: "grin"}) + kite(268, 118, 1.35, {r: 12}) + G(330, 262, 1, P("M-22 0-14-10 20-6 14 4Z", "#ff6b6b", true) + P("M-30-6-10-16-4-6Z", "#ffc531", true))},
  {t: "But the kite was shy. When the wind came, it hid behind her back.", a: "On a windy hill, the kite peeps out from behind Zuri.", f: "aww",
    s: () => out() + puff(330, 110, 1.5) + puff(270, 160, 1.1) + tree(60, 236, .9) + kite(222, 196, 1.2, {r: 24, m: "small", tail: "10 50 24 58T40 76"}) + who(Z, 182, 270, 146) + daisy(300, 280, .9) + grassTuft(110, 284)},
  {t: "The kite said, \"It is very high up there.\" Zuri said, \"Then we can start low.\"", a: "Zuri smiles kindly at her red kite. The kite looks worried.", f: "aww",
    s: () => out() + fence(20, 236, 6) + who(Z, 150, 276, 156, {e: "happy"}) + kite(262, 206, 1.6, {m: "small", tail: "12 46 26 50T52 62"}) + daisy(330, 282) + daisy(352, 274, .8, "#ffd1e6") + daisy(50, 284, .8)},
  {t: "First, they flew as high as a daisy. The kite held on tight.", a: "The kite floats beside a big daisy, just above the grass.", f: "wow",
    s: () => sky() + land(238, "#7cc866") + each(9, (i) => grassTuft(20 + i * 46, 262 + (i % 3) * 12, 1.3)) + daisy(190, 270, 2.6, "#fff", 48) + daisy(76, 280, 1.7, "#ffd1e6", 40) + L("M278 142Q330 230 402 236", "#fff", 2.5) + kite(278, 142, 1.5, {m: "oh", r: -8, tail: "14 50 -6 60T10 92"})},
  {t: "Next, they flew as high as the gate. A robin waved its wing.", a: "The kite flies level with a garden gate where a robin sits.", f: "ha",
    s: () => out() + house(70, 232, 1.1) + fence(182, 262, 9) + bird(222, 230, 1.3, "#e8604c", {wing: 1}) + string(150, 232, 306, 160) + kite(306, 160, 1.15, {r: 8}) + who(Z, 130, 278, 140, {m: "grin"})},
  {t: "Then the wind gave a soft, warm puff. Up went the kite, over the roof!", a: "The kite sails up over the roof of a house.", f: "wow",
    s: () => out() + puff(120, 96, 1.6) + puff(180, 146, 1.2) + house(290, 250, 1.7, "#fff3d6", "#2f8fc4") + string(124, 214, 236, 62) + kite(236, 62, 1.1, {m: "oh", r: 16}) + who(Z, 92, 276, 136, {arms: "up", m: "laugh"}) + bush(180, 262, .9)},
  {t: "The kite could see the whole town. It saw the sea, and it saw Zuri waving.", a: "High in the sky, the kite looks down on small houses, the sea and Zuri.", f: "wow",
    s: () => sky("#7cc8ff", "#e6f7ff") + cloud(60, 80, 1) + cloud(340, 50, .8) + waves(168) + boat(320, 186, .7) + land(206, "#8ed073", {b: 30}) + [[40, 246, .5, "#ffe1ea", "#8a63ff"], [84, 236, .5, "#fff3d6", "#e0604a"], [320, 252, .55, "#e3f6ff", "#2f8fc4"], [366, 244, .5, "#fff3d6", "#3c9a5f"]].map(([x, y, k, w, r]) => house(x, y, k, w, r)).join("") + tree(130, 246, .45) + tree(280, 246, .45) + who(Z, 206, 284, 62, {arms: "up", m: "grin"}) + L("M196 82Q250 170 221 252", "#fff", 2) + kite(196, 82, 1.7, {r: -6})},
  {t: "That night, the kite said, \"I was still a bit shy.\" Zuri smiled. \"You can be shy and brave at the same time.\"", a: "Zuri is tucked up in bed with the kite resting beside her.", f: "sleepy",
    s: () => room("#5b62a8", "#8a5f4a") + windowPane(250, 36, 100, 86, night() + stars(14, 120) + moon(304, 78, 16)) + bed(178, 270, 1.35, "#ffb648", G(0, 0, 1, head(Z, -36, -58, 52, {e: "happy"}))) + kite(330, 206, 1.1, {r: 10, m: "sleep"}) + heart(110, 112, 1)},
]};
