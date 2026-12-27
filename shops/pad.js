/* A drawing pad for Button Lane, used on tablets, in diaries and on the board. A drawing is a list of lines, each "colour,width,x,y,x,y..." in a space of 120 by 90.
   Fingers, a mouse, and the keyboard's helping hand (ease.js, through data-hand) all draw. pad(el, {get, set, full}) returns {undo, clear, draw}. */
import {inkIn} from "./gear.js";
export const PENS = [["#1d2340", "Dark blue"], ["#e84a2f", "Red"], ["#ff8a1f", "Orange"], ["#ffc531", "Yellow"], ["#1f9a5e", "Green"], ["#1f8fd6", "Blue"], ["#7b5cff", "Purple"], ["#ff7ab8", "Pink"], ["#a8683a", "Brown"], ["#ffffff", "White"]];
export const WIDTHS = [[2, "Thin"], [4.500, "Medium"], [9, "Thick"]];
const MAX = 7000;
export function pad(el, o) {
  let line = null, pts = [], held = null, keep = null; const pen = {c: o.pen || "#1d2340", w: 4.500}, room = () => MAX - o.get().join("").length;
  const paint = () => { el.innerHTML = `<svg viewBox="0 0 120 90" aria-hidden="true">${o.under ? o.under() : ""}<g>${inkIn(o.get())}</g><path class="lnlive1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`; line = el.querySelector(".lnlive1"); };
  const at = (e) => { const r = el.getBoundingClientRect(), f = (v) => Math.round(v * 10) / 10; return [f(Math.max(0, Math.min(120, (e.clientX - r.left) / (r.width || 1) * 120))), f(Math.max(0, Math.min(90, (e.clientY - r.top) / (r.height || 1) * 90)))]; };
  const show = () => { if (!line) return; line.setAttribute("stroke", pen.c); line.setAttribute("stroke-width", pen.w); line.setAttribute("d", pts.length ? `M${pts[0].join(" ")}${pts.length > 1 ? pts.slice(1).map((p) => "L" + p.join(" ")).join("") : "h.01"}` : ""); };
  const end = (e) => { if (held === null || (e && e.pointerId !== held)) return; held = null; if (pts.length) { keep = null; o.set([...o.get(), `${pen.c},${pen.w},${pts.flat().join(",")}`]); } pts = []; paint(); };
  el.onpointerdown = (e) => { if (held !== null || (e.button || 0) > 0) return; if (room() < 60) { o.full(); return; } e.preventDefault(); held = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (x) {} pts = [at(e)]; show(); };
  el.onpointermove = (e) => { if (held === null || e.pointerId !== held) return; const p = at(e), q = pts[pts.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.300) return; pts.push(p); show(); if (pts.length * 11 > room()) { end(e); o.full(); } };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = end;
  paint();
  return {pen, draw: paint, undo() { if (keep) { o.set(keep); keep = null; } else o.set(o.get().slice(0, -1)); paint(); }, clear() { if (o.get().length) keep = o.get(); o.set([]); paint(); }, can: () => !!keep || o.get().length > 0};
}
