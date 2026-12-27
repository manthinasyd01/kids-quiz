/* The front of the wagon: four pictures, all open. */
import {T, copy, LAYERS, chicken, coatCrumbs, fryColour, topping, TOPS, mat, put, rod, turned, layer} from "./make.js";
import {Place, touched} from "./place.js";
import {BigBun} from "./room.js";
import {flag} from "./burger.js";
import {table} from "./diner.js";
import {shakeIcon} from "./drinks.js";
import {tableIcon} from "./tables.js";
import {buffetIcon} from "./buffet.js";
export function miniBurger() { const g = new T.Group(); let y = 0; for (const id of ["bottom", "patty", "cheese", "lettuce", "tomato", "patty", "top"]) { const l = layer(id); l.position.y = y; y += l.h; g.add(l); } return g; }
export function miniChicken() { const g = new T.Group(); [[0, -.55, 0, .3], [2, .5, .1, -.2], [0, 0, .55, .9]].forEach(([k, x, z, r], i) => { const c = chicken(k); coatCrumbs(c, "gold"); fryColour(c, 1); c.position.set(x, i === 2 ? .3 : 0, z); c.rotation.set(-.4, r * 2, 0); g.add(c); }); return g; }
export function miniPizza() { const g = new T.Group(); put(g, turned([[0, 0], [1.25, 0], [1.38, .08], [1.36, .2], [1.2, .2], [1.12, .12], [0, .12]], 48), "#e0a050"); put(g, rod(1.13, 1.13, .03, 44), "#ffd05a", 0, .13, 0); const ids = ["pep", "caps", "olive", "pep", "mush", "basil", "pep", "tom", "olive", "pep"]; ids.forEach((id, i) => { const o = topping(id), a = i * 2.4, r = i ? .35 + (i % 3) * .28 : 0; o.position.set(Math.cos(a) * r, .14, Math.sin(a) * r); o.rotation.y = a; g.add(o); }); return g; }
export class Menu extends Place {
  constructor(g) { super(g); this.kitchen(); this.bun = new BigBun(); this.bun.root.position.set(0, -.7, -4.6); this.bun.root.scale.setScalar(1.1); this.scene.add(this.bun.root); }
  start() {
    const g = this.g; g.view([0, 1.5, 0], [0, .3, 1], [6.2, 5.6]); g.steps([], 0); g.tray([]);
    const cards = [["diner", "Customers", g.icon("m-d", table, [.45, -.3, 0], 240)], ["burger", "Giant burger", g.icon("m-b", miniBurger, [.3, -.4, 0], 240)], ["chicken", "Crispy chicken", g.icon("m-c", miniChicken, [.6, .2, 0], 240)], ["pizza", "Pizza", g.icon("m-p", miniPizza, [.95, 0, 0], 240)], ["drinks", "Drinks", g.icon("m-k", shakeIcon, [.35, -.3, 0], 240)], ["tables", "Dining room", g.icon("m-t", tableIcon, [.35, -.3, 0], 240)], ["buffet", "Buffet", g.icon("m-b8", buffetIcon, [.35, -.3, 0], 240)], ["carnival", "Carnival", g.icon("m-f", flag, [.15, -.3, 0], 240)]];
    const m = g.mid(`<div class="ck-cards">${cards.map(([k, n, i], q) => `<button type="button" class="ck-card c${q}" data-k="${k}"><img alt="" src="${i}" draggable="false"><b>${n}</b></button>`).join("")}</div>`);
    m.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { g.snd.tada(); g.go(b.dataset.k); }); g.say("Hello! What shall we make?"); this.bun.wave = 2;
  }
  hint() { return {b: this.g.root.querySelector(".ck-card")}; } tip() { return "Tap a picture"; }
  down(x, y) { if (touched(this.g, x, y, [this.bun.root])) { this.bun.hop = 1; this.bun.eyes.joy = 1; this.bun.wave = 1; this.g.snd.giggle(); } }
  step(dt) { this.bun.step(dt, this.g.calm); }
}
