// Kids Quiz House: fills the gaps between a web browser and the app views on iPhone/iPad and Android.
// Loaded first by index.html inside the apps only (scripts/copy-web.mjs adds it). It does nothing on the website.
(function () {
  "use strict";
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  var P = Cap.Plugins || {};
  document.documentElement.classList.add("in-app", "in-app-" + Cap.getPlatform());

  // 1. No service worker: the app already carries every file, and app views don't support it well.
  try {
    if (window.ServiceWorkerContainer) ServiceWorkerContainer.prototype.register = function () { return Promise.reject(new Error("not used in the app")); };
  } catch (e) {}

  // 2. Reading aloud. Android's app view has no built-in speech, so the device's own text-to-speech
  //    is used through a small stand-in for the browser's speechSynthesis. (iPhone/iPad have it already.)
  var TTS = P.TextToSpeech;
  if (!window.speechSynthesis && TTS) {
    var voices = [], queue = [], current = null;
    function Utterance(text) { this.text = String(text || ""); this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onend = null; this.onerror = null; this.onstart = null; }
    window.SpeechSynthesisUtterance = Utterance;
    var synth = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      getVoices: function () { return voices.slice(); },
      speak: function (u) { queue.push(u); synth.pending = queue.length > 0; if (!current) next(); },
      cancel: function () {
        var was = current; queue = []; current = null; synth.speaking = synth.pending = false;
        try { TTS.stop(); } catch (e) {}
        if (was && was.onerror) try { was.onerror({error: "canceled"}); } catch (e) {}
      },
      pause: function () {}, resume: function () {},
      addEventListener: function () {}, removeEventListener: function () {}
    };
    function next() {
      var u = queue.shift(); synth.pending = queue.length > 0;
      if (!u) { current = null; synth.speaking = false; return; }
      current = u; synth.speaking = true;
      var opts = {text: u.text, lang: (u.voice && u.voice.lang) || u.lang || "en-AU", rate: Math.max(0.1, Math.min(2, u.rate || 1)), pitch: Math.max(0.5, Math.min(2, u.pitch || 1)), volume: u.volume == null ? 1 : u.volume, category: "playback", queueStrategy: 0};
      if (u.voice && typeof u.voice._i === "number") opts.voice = u.voice._i;
      if (u.onstart) try { u.onstart({}); } catch (e) {}
      TTS.speak(opts).then(function () { done(u, false); }, function () { done(u, true); });
    }
    function done(u, failed) {
      if (current !== u) return; // cancelled already
      current = null; synth.speaking = false;
      var cb = failed ? u.onerror : u.onend;
      if (cb) try { cb(failed ? {error: "synthesis-failed"} : {}); } catch (e) {}
      next();
    }
    Object.defineProperty(window, "speechSynthesis", {value: synth, configurable: true});
    TTS.getSupportedVoices().then(function (r) {
      voices = ((r && r.voices) || []).map(function (v, i) {
        return {_i: i, name: v.name || v.voiceURI || ("Voice " + (i + 1)), voiceURI: v.voiceURI || v.name || String(i), lang: String(v.lang || "").replace("_", "-"), localService: v.localService !== false, default: !!v.default};
      });
      if (typeof synth.onvoiceschanged === "function") try { synth.onvoiceschanged({}); } catch (e) {}
    }).catch(function () {});
  }

  // 3. "Save as a file" in Grown-ups → Backup: app views can't download files, so the backup
  //    opens the share sheet instead (save to Files, Drive, email it to yourself, and so on).
  var FS = P.Filesystem, Share = P.Share;
  if (FS && Share && window.HTMLAnchorElement) {
    // the game's security policy doesn't allow reading blob: links back, so remember the blobs as they're made
    var blobs = new Map(), mkURL = URL.createObjectURL, rmURL = URL.revokeObjectURL;
    URL.createObjectURL = function (b) { var u = mkURL.apply(URL, arguments); if (b && b.type === "text/plain") blobs.set(u, b); return u; };
    URL.revokeObjectURL = function (u) { blobs.delete(u); return rmURL.apply(URL, arguments); };
    var click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      var a = this, blob = blobs.get(a.href);
      if (!a.download || !blob) return click.apply(a, arguments);
      blob.text().then(function (text) {
        return FS.writeFile({path: a.download, data: text, directory: "CACHE", encoding: "utf8"});
      }).then(function (w) {
        return Share.share({title: "Kids Quiz House backup", files: [w.uri], dialogTitle: "Save the backup"});
      }).catch(function () {});
    };
  }
})();
