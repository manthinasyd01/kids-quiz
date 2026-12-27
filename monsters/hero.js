/* Whoever goes out into Monster Wood: any character or person in the game, any body, in adventure clothes, with something to swing in one hand and a shield on the other arm.
   Uses the ballroom's Guest (whole people, body widths, a wheelchair) without changing it. */
import {T} from "../3d/kit.js";
import {Guest, everyone, outfit, openWear, madeOf} from "../ballroom/guests.js";
import {makeTool, makeShield, dropGear} from "./gear.js";
export {everyone, openWear, madeOf};
export const BODY = [["Slim", .84], ["Middle", 1], ["Round", 1.28], ["Big", 1.58]];
/* adventure clothes. Anybody can wear any of them */
export const CLOTHES = [
  ["Explorer", [["top", "tee", "#ffc531", "#ffffff"], ["bottom", "shorts", "#2f6fc8", "#ffffff", "plain"], ["shoes", "wellies", "#e8392f"], ["extra", "pack", "#2bb673"]]], ["Hero", [["costume", "hero"], ["shoes", "wellies", "#ffc531"]]],
  ["Star cape", [["top", "jumper", "#7b5cff", "#ffd45c", "stars"], ["bottom", "leggings", "#2f49c8", "#2f49c8", "plain"], ["shoes", "trainers", "#ffffff", "#7b5cff"], ["extra", "cape", "#ff7ab8"]]], ["Astronaut", [["costume", "space"]]],
  ["Forest", [["top", "hoodie", "#2bb673", "#ffffff"], ["bottom", "jeans"], ["shoes", "trainers", "#ff8a1f"], ["hat", "beanie", "#ff8a1f"]]], ["Dinosaur", [["costume", "dino"]]], ["Royal", [["top", "kurta", "#e0457b", "#ffd45c"], ["bottom", "wide", "#ffffff"], ["shoes", "sparkle", "#ffc531"], ["hat", "crown"]]],
  ["Party dress", [["dress", "party", "#17c1b4", "#ffffff"], ["shoes", "wellies", "#ff7ab8"], ["extra", "wings", "#ff9ccf"]]], ["Pirate", [["costume", "pirate"]]], ["Sunny", [["top", "summer", "#ff8a1f", "#fff0a0"], ["bottom", "twirl", "#ffc531"], ["shoes", "trainers", "#17c1b4"], ["hat", "sunhat"]]],
];
export const dress = (i) => outfit(...CLOTHES[i][1]);
const num = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };
/* what somebody wears here: what was chosen, else their own clothes, else something the child made, else an adventure outfit */
export function wearOf(row, saved, S) { if (Number.isInteger(saved) && CLOTHES[saved]) return dress(saved); if (typeof saved === "string") { const m = madeOf(S).find((q) => q.mid === saved); if (m) return whole(m); } if (row.dressed) return row.spec.wear; const made = row.group === "mine" ? madeOf(S) : []; return made.length ? whole(made[num(row.id) % made.length]) : dress(num(row.id) % 5 === 1 ? 2 : num(row.id) % CLOTHES.length); }
export const whole = (m) => ({...(m.k === "top" && !m.wear.bottom ? outfit(["bottom", "leggings", "#2f49c8", "#2f49c8", "plain"]) : m.k === "bottom" ? outfit(["top", "tee", "#ffffff"]) : {}), ...outfit(["shoes", "wellies", "#ff7ab8"]), ...m.wear});

const P = new T.Vector3(), L = (a, b, k) => a + (b - a) * k;
export class Hero {
  constructor(row, {calm = false, b = 1, wear = {}} = {}) {
    this.row = row; this.calm = calm; const f = this.f = new Guest({...row.spec, wear}, {calm, b, wheels: !!row.wheels}); f.measure(); this.g = f.group; this.k = f.d.H / 1.2; this.x = this.z = 0; this.h = 0; this.vh = 0; this.sp = 0; this.sw = 9; this.shield = 0; this.up = 0; this.hurt = 0; this.a = {rx: 0, rz: .2, re: -.5, ry: 0, lx: 0, lz: .2, le: -.6, ly: 0, cy: 0, cx: 0}; this.tall = f.wheels ? f.seat + f.d.Th + f.d.hr * 2 : f.d.H;
    this.hold = new T.Group(); f.J.handR.add(this.hold); this.hold.position.set(0, -f.d.armR * .35, f.d.armR * .25); this.hold.rotation.x = Math.PI / 2; this.arm = new T.Group(); f.turn.add(this.arm); this.arm.scale.setScalar(.0001);
  }
  give(tool, sword) { this.tool = tool; dropGear(this.item); this.item = makeTool(tool, sword); this.item.scale.setScalar(Math.max(.82, Math.min(1.25, this.k)) * (tool === "sword" ? 1.05 : 1.12)); this.hold.add(this.item); return this; }
  guard(o) { dropGear(this.sh); this.sh = makeShield(o); this.arm.add(this.sh); return this; }
  put(x, z, h) { this.x = x; this.z = z; if (h !== undefined) this.h = this.want = h; return this; }
  face(x, z) { this.want = Math.atan2(x - this.x, z - this.z); return this; }
  swing(big) { this.sw = 0; this.len = this.tool === "hammer" ? .62 : this.tool === "feather" ? .8 : .42; this.big = big; }
  get busy() { return this.sw < this.len; }
  /* the point where the tool lands, as part of the swing */
  static LAND = {sword: .17, hammer: .34, bubbles: .2, feather: .3};
  step(dt, y) {
    const f = this.f, J = f.J, a = this.a; dt = Math.min(dt, .05); const run = this.sp > 2.1; const base = this.sp > .15 ? run ? "run" : "walk" : this.base || "idle"; if (f.base !== base) f.act(base); f.pace = Math.max(.6, this.sp / (run ? 3.0 : 1.7)); let dh = (this.want ?? this.h) - this.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); this.h += dh * (1 - Math.exp(-dt * 13));
    f.update(dt); f.finish(null, 0, dt); this.sw += dt; this.hurt = Math.max(0, this.hurt - dt); this.up += ((this.shield ? 1 : 0) - this.up) * (1 - Math.exp(-dt * 16)); const u = this.up, carry = this.carry !== false; this.arm.visible = this.hold.visible = carry; f.turn.scale.setScalar(1);
    if (carry && !f.now) {
      const q = this.sw < (this.len || 0) ? this.sw / this.len : 1, sway = Math.sin(f.t * 1.7) * .03, go = Math.min(1, this.sp / 2.5), bob = Math.sin(f.phase) * .16 * go; const to = {rx: -.45 + bob, rz: .42, re: -1.2 + sway, cy: 0, cx: 0};
      if (q < 1) {
        if (this.tool === "hammer") { const w = q < .45 ? q / .45 : 1, d = q < .45 ? 0 : Math.min(1, (q - .45) / .16); Object.assign(to, {rx: L(-.55, -2.75, w) + d * 2.05, rz: .18, re: L(-1.1, -.55, w) + d * .2, cx: -.12 * w + .42 * d}); }
        else if (this.tool === "feather") Object.assign(to, {rx: -1.35, rz: .1 + Math.sin(q * 25) * .28, re: -.35, cx: .16, cy: Math.sin(q * 25) * .12});
        else if (this.tool === "bubbles") Object.assign(to, {rx: -1.0, rz: L(.9, -.3, q), re: -.7, cy: L(.35, -.3, q)});
        else { const w = Math.min(1, q / .22), d = q < .22 ? 0 : Math.min(1, (q - .22) / .4), e = d * d * (3 - 2 * d); Object.assign(to, {rx: L(-.6, -1.5, w), rz: L(L(.3, 1.35, w), -.75, e), re: L(-1.1, -.25, w), cy: L(L(0, -.55, w), .75, e), cx: .1 * e}); }
      }
      const k = 1 - Math.exp(-dt * (q < 1 ? 34 : 12)); this.lean = L(this.lean ?? -.8, q < 1 ? 0 : -.8, k); this.hold.rotation.set(Math.PI / 2, 0, this.lean); for (const n in to) a[n] = L(a[n], to[n], k); J.armR.rotation.set(a.rx, 0, a.rz); J.elbowR.rotation.set(a.re, 0, 0); if (q < 1 || Math.abs(a.cy) > .02) { J.chest.rotation.y += a.cy; J.chest.rotation.x += a.cx; J.head.rotation.y -= a.cy * .7; }
      const lx = L(-.35 - bob, -1.15, u), le = L(-1.2, -1.0, u); a.lx = L(a.lx, lx, 1 - Math.exp(-dt * 18)); a.le = L(a.le, le, 1 - Math.exp(-dt * 18)); J.armL.rotation.set(a.lx, 0, L(-.32, .25, u)); J.elbowL.rotation.set(a.le, 0, 0);
      /* the shield: beside the arm, or up in front */
      const s = Math.max(.85, Math.min(1.3, this.k)), ry = L(-.85, 0, u), off = .062 * s + f.d.armR * 1.3; this.arm.scale.setScalar(s * (1 + u * .16)); J.handL.updateWorldMatrix(true, false); f.turn.updateWorldMatrix(false, false); f.turn.worldToLocal(J.handL.getWorldPosition(P)); this.arm.position.set(P.x + Math.sin(ry) * off + L(-.03, f.d.tr * .5, u), P.y + L(0, .02, u), P.z + Math.cos(ry) * off); this.arm.rotation.set(0, ry, L(.06, 0, u));
      if (this.item && this.item.swing) this.item.swing.rotation.set(-Math.PI / 2 * .8 + Math.sin(f.phase * 2) * .2 * go, 0, Math.sin(f.t * 3) * .12);
    }
    const j = this.hop || 0; this.g.position.set(this.x, y + j, this.z); this.g.rotation.y = this.h; const wob = this.hurt > 0 ? Math.sin(this.hurt * 26) * .12 * Math.min(1, this.hurt * 2) * (this.calm ? .3 : 1) : 0; this.g.rotation.z = wob;
  }
  act(n) { this.f.act(n); return this; }
  dispose() { dropGear(this.item); dropGear(this.sh); this.f.dispose(); this.g.removeFromParent(); }
}
