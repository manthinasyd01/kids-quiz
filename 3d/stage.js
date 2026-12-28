/* The 3D stage every 3D game stands on: one canvas, soft daylight, shadows, touch, and a tidy way to leave. */
import {T, clearMats, release} from "./kit.js";

let calmer = 0;   // what this device was happy with in the last place, so the next one starts there: 0, or the sharpest picture it can keep moving
export function canDo3D() {
  try { const c = document.createElement("canvas"), g = c.getContext("webgl2"); if (!g) return false; const x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return true; } catch (e) { return false; }
}
export class Stage {
  /* host: the element the canvas goes in. calm: true when the device asks for less motion. */
  constructor(host, {calm = false, onLost} = {}) {
    this.host = host; this.calm = calm; this.canvas = document.createElement("canvas"); this.canvas.className = "stage3d"; host.prepend(this.canvas);
    const r = this.r = new T.WebGLRenderer({canvas: this.canvas, antialias: true, alpha: true, powerPreference: "high-performance"});
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setClearColor(0, 0);
    this.ratio = Math.min(calmer || 2, window.devicePixelRatio || 1); this.slow = 0; this.idle = 0; this.n = 0;
    this.woke = () => { this.idle = 0; }; for (const e of ["pointerdown", "pointermove", "keydown"]) window.addEventListener(e, this.woke, {capture: true, passive: true}); this.icons = {};
    this.env = this.makeEnv(); this.free = {x: 0, y: 0, w: 1, h: 1}; this.W = this.H = 1; this.scene = null; this.camera = null; this.running = false; this.ray = new T.Raycaster(); this.ndc = new T.Vector2();
    this.lost = (e) => { e.preventDefault(); this.stop(); onLost && onLost(); }; this.canvas.addEventListener("webglcontextlost", this.lost);
    this.tick = this.tick.bind(this);
  }
  /* soft room light for shiny things to reflect */
  makeEnv() {
    const s = new T.Scene(), box = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k)})); m.position.set(x, y, z); s.add(m); };
    const room = new T.Mesh(new T.BoxGeometry(20, 14, 20), new T.MeshBasicMaterial({color: new T.Color("#e9e2f2").multiplyScalar(.62), side: T.BackSide})); s.add(room);
    box("#ffffff", 7, -5, 5.5, 4, 5, .2, 4); box("#fff1dd", 5, 6, 2, 6, .2, 6, 3); box("#dff1ff", 4, -9, 1, -2, .2, 6, 5); box("#ffffff", 5, 0, 3, 9.5, 5, 2.4, .2); box("#ffffff", 6, -2.5, 6.8, -1.5, 3.4, .2, 1.6); box("#ffffff", 4, 3.5, 6.8, -5, 2, .2, 3); box("#caa9b8", .5, 0, -6.8, 0, 20, .2, 20);
    const p = new T.PMREMGenerator(this.r), t = p.fromScene(s, .035); p.dispose(); release(s); return t;
  }
  /* daylight with one soft shadow; size is how much of the scene the shadow covers */
  light(scene, {size = 4.5, at = [3.2, 6, 5.5], look = [0, -.8, 0], sun = "#fff3e2", sunK = 2.1, sky = "#ffffff", ground = "#ffd9cf", skyK = .75, envK = .55} = {}) {
    scene.environment = this.env.texture; scene.environmentIntensity = envK;
    const h = new T.HemisphereLight(sky, ground, skyK), d = new T.DirectionalLight(sun, sunK); d.position.set(...at); d.target.position.set(...look); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .5; c.far = 24; d.shadow.bias = -.0006; d.shadow.normalBias = .03; d.shadow.radius = 4; scene.add(h, d, d.target); return {h, d};
  }
  size() {
    const b = this.host.getBoundingClientRect(), w = Math.max(1, Math.round(b.width)), h = Math.max(1, Math.round(b.height));
    this.W = w; this.H = h; this.box = b; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false);
  }
  /* point the camera so that `need` (width, height in world units around `look`) fills the part of the screen with no buttons on it */
  frame(cam, look, dir, need) {
    const f = this.free, tan = Math.tan(cam.fov * Math.PI / 360), d = Math.max(need[1] / (2 * tan) * this.H / f.h, need[0] / (2 * tan) * this.H / f.w);
    cam.aspect = this.W / this.H; cam.setViewOffset(this.W, this.H, Math.round(this.W / 2 - (f.x + f.w / 2)), Math.round(this.H / 2 - (f.y + f.h / 2)), this.W, this.H);
    const v = new T.Vector3(...dir).normalize().multiplyScalar(d); return {pos: new T.Vector3(...look).add(v), look: new T.Vector3(...look)};
  }
  aim(x, y) { this.ndc.set(x / this.W * 2 - 1, 1 - y / this.H * 2); this.ray.setFromCamera(this.ndc, this.camera); return this.ray; }
  hit(x, y, list, deep = true) { return this.aim(x, y).intersectObjects(list, deep)[0] || null; }
  start(fn) { this.fn = fn; if (this.running) return; this.running = true; this.last = 0; this.raf = requestAnimationFrame(this.tick); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  tick(now) {
    if (!this.running) return; this.raf = requestAnimationFrame(this.tick);
    const gap = this.last ? (now - this.last) / 1000 : 1 / 60, resting = this.idle > 15;
    if (resting && gap < .03 && !this.stale) return; this.stale = false;   // nobody has touched anything for a while: half as many pictures, to be kind to the battery
    this.last = now; this.idle += Math.min(.1, gap); this.fn(Math.min(.05, gap)); if (this.half) this.r.shadowMap.needsUpdate = !(++this.n % 2);
    this.r.render(this.scene, this.camera);
    // an older iPad that can't keep up gets a slightly softer picture, not a jerky one
    if (gap < .2 && !resting) { this.slow += gap > .026 ? 1 : -.6; if (this.slow < 0) this.slow = 0; if (this.slow > 90) { this.slow = 0; if (this.ratio > 1) { this.ratio = calmer = Math.max(1, this.ratio - .35); this.size(); } else if (!this.half) { this.half = true; this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = true; } } }
  }
  snap(w = 480) { this.stale = true; this.r.render(this.scene, this.camera); const f = this.free.w > 1 ? this.free : {x: 0, y: 0, w: this.W, h: this.H}, k = this.canvas.width / this.W, c = document.createElement("canvas"), s = Math.min(f.w, f.h), x = f.x + (f.w - s) / 2, y = f.y + (f.h - s) / 2;
    c.width = c.height = w; c.getContext("2d").drawImage(this.canvas, x * k, y * k, s * k, s * k, 0, 0, w, w); return c; }
  /* small pictures of 3D things, for buttons */
  icon(key, make, rot = [0, 0, 0], n = 120) {
    if (this.icons[key]) return this.icons[key]; const g = make(), out = this.shot(g, rot, n); g.traverse((o) => o.geometry && o.geometry.dispose()); return this.icons[key] = out;
  }
  /* quick: draws in a corner of the big picture and puts the big picture straight back, so pictures for buttons can be made while playing */
  shot(g, rot = [0, 0, 0], n = 120, fit, quick) {
    if (!this.iconScene) { const s = this.iconScene = new T.Scene(); s.environment = this.env.texture; s.environmentIntensity = .6; s.add(new T.HemisphereLight("#ffffff", "#ffe2ea", 1.1)); const d = new T.DirectionalLight("#fff7ea", 1.7); d.position.set(2, 4, 5); s.add(d); this.iconCam = new T.PerspectiveCamera(22, 1, .1, 60); }
    const box = new T.Group(); box.add(g); g.rotation.set(...rot); g.updateMatrixWorld(true); let c, w, z;
    if (fit) { c = new T.Vector3(...fit.at); w = fit.w; z = 1; } else { const b = new T.Box3().setFromObject(g), q = b.getSize(new T.Vector3()); c = b.getCenter(new T.Vector3()); w = Math.max(q.x, q.y); z = q.z; }
    g.position.sub(c); this.iconScene.add(box); this.iconCam.position.set(0, 0, w * .54 / Math.tan(11 * Math.PI / 180) + z / 2);
    const out = document.createElement("canvas"); out.width = out.height = n; const done = () => { this.iconScene.remove(box); box.remove(g); g.position.set(0, 0, 0); return out.toDataURL("image/png"); };
    if (quick && this.canvas.width >= n && this.canvas.height >= n && this.scene) {
      const pr = this.r.getPixelRatio(), k = n / pr; this.r.setViewport(0, 0, k, k); this.r.setScissor(0, 0, k, k); this.r.setScissorTest(true); this.r.render(this.iconScene, this.iconCam); out.getContext("2d").drawImage(this.canvas, 0, this.canvas.height - n, n, n, 0, 0, n, n);
      this.r.setScissorTest(false); this.r.setViewport(0, 0, this.W, this.H); this.r.render(this.scene, this.camera); return done();
    }
    this.stale = true; const pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(n, n, false); this.r.render(this.iconScene, this.iconCam);
    out.getContext("2d").drawImage(this.canvas, 0, 0, n, n);
    this.r.setPixelRatio(pr); this.r.setSize(this.W, this.H, false); return done();
  }
  end() {
    this.stop(); this.canvas.removeEventListener("webglcontextlost", this.lost); for (const e of ["pointerdown", "pointermove", "keydown"]) window.removeEventListener(e, this.woke, {capture: true}); if (this.iconScene) release(this.iconScene);
    this.env.dispose(); clearMats(); this.r.renderLists.dispose(); this.r.dispose(); try { this.r.forceContextLoss(); } catch (e) {} this.canvas.remove(); this.icons = {};
  }
}
