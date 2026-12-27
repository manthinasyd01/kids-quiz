/* Kids Quiz House: opens the toy tablet from any place that's a module.
   import("../tablet/play.js").then((m) => m.play(kit, {c: "#ff7ab8", from: button}))
   c: the colour of the case, who: the id of the character who plays, from: the element it grows out of. All can be left out.
   Answers when it's closed. In the place's own close(), call shut(). */
export async function play(kit, o = {}) {
  if (!window.KQTab) await new Promise((ok, no) => { const x = document.createElement("script"); x.src = "tablet/home.js"; x.onload = ok; x.onerror = () => { x.remove(); no(new Error("tablet")); }; document.head.append(x); });
  return window.KQTab.open(kit, o);
}
export const shut = () => { if (window.KQTab) window.KQTab.shut(); };
