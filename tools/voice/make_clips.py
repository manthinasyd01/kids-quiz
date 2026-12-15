"""Makes the natural voice clips for Kids Quiz House.

Uses Kokoro-82M (Apache-2.0 licence, free for commercial use) through kokoro-onnx, run on your own computer.
  pip install kokoro-onnx soundfile          (ffmpeg must be installed too)
  download kokoro-v1.0.int8.onnx and voices-v1.0.bin from the kokoro-onnx model-files-v1.0 release
  node tools/voice/harvest.mjs               (lists every line the game reads aloud)
  python tools/voice/make_clips.py --model DIR [--voice af_heart] [--force]

Writes voice/<id>.mp3 for each line in tools/voice/lines.json and voice/clips.js, the list the game checks.
Only new lines are made unless --force is given (use --force after changing the voice or speed).
"""
import argparse, json, os, re, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LETTER = {"a": "ay", "z": "zed"}  # say letter names, the Australian way for Z

def speakable(t):
    """The words given to the voice. The clip still belongs to the line's original text."""
    t = t.replace("💡", "the light bulb").replace(" · ", ", ").replace("·", ",").replace("…", "...").replace("×", " times ").replace("÷", " divided by ").replace("²", " squared")
    t = re.sub(r"(?<=\s)\?(?=\s)", "what", t)
    t = re.sub(r"[\U0001F000-\U0001FAFF☀-➿⬀-⯿️‍▶]", "", t)
    if re.fullmatch(r"[A-Za-z][.!?]?", t.strip()):
        c = t.strip()[0].lower(); return LETTER.get(c, c.upper()) + "."
    if re.search(r"\bletters? (are|is)\b|\bthe letter\b|sound it out", t):
        t = re.sub(r"(?<![\w'])([A-Za-z])(?![\w'])", lambda m: LETTER.get(m.group(1).lower(), m.group(1).upper()) if m.group(1) != "I" or "letter" in t else m.group(1), t)
    return re.sub(r"\s{2,}", " ", t).strip()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", required=True, help="folder with kokoro-v1.0.int8.onnx and voices-v1.0.bin")
    ap.add_argument("--voice", default="af_heart")
    ap.add_argument("--speed", type=float, default=0.9)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only", help="comma-separated ids to make (for samples)")
    ap.add_argument("--out", default=os.path.join(ROOT, "voice"))
    ap.add_argument("--shard", default="0/1", help="i/n: make every n-th line, to run several copies at once")
    ap.add_argument("--threads", type=int, default=0)
    a = ap.parse_args()
    import soundfile as sf
    from kokoro_onnx import Kokoro
    import onnxruntime as rt
    so = rt.SessionOptions()
    if a.threads: so.intra_op_num_threads = a.threads; so.inter_op_num_threads = 1
    k = Kokoro.from_session(rt.InferenceSession(os.path.join(a.model, "kokoro-v1.0.int8.onnx"), so, providers=["CPUExecutionProvider"]), os.path.join(a.model, "voices-v1.0.bin"))
    lang = "en-gb" if a.voice.startswith("b") else "en-us"
    lines = json.load(open(os.path.join(ROOT, "tools", "voice", "lines.json")))
    if a.only: lines = [l for l in lines if l["id"] in a.only.split(",")]
    os.makedirs(a.out, exist_ok=True)
    made = 0
    si, sn = map(int, a.shard.split("/"))
    for n, l in enumerate(lines):
        if n % sn != si: continue
        dest = os.path.join(a.out, l["id"] + ".mp3")
        if os.path.exists(dest) and not a.force: continue
        samples, sr = k.create(speakable(l["text"]), voice=a.voice, speed=a.speed, lang=lang)
        with tempfile.NamedTemporaryFile(suffix=".wav") as w:
            sf.write(w.name, samples, sr)
            # trim leading/trailing silence, keep a short tail, mono mp3 at 40 kbps
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w.name, "-af",
                            "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12",
                            "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "40k", dest], check=True)
        made += 1
        if made % 100 == 0: print(made, "made", file=sys.stderr, flush=True)
    if not a.only and sn == 1:
        have = sorted(f[:-4] for f in os.listdir(a.out) if f.endswith(".mp3") and f != "silence.mp3")
        want = {l["id"] for l in lines}
        for f in have:
            if f not in want: os.remove(os.path.join(a.out, f + ".mp3"))
        ids = sorted(want)
        with open(os.path.join(a.out, "clips.js"), "w") as f:
            f.write(f"// Natural voice clips: made by tools/voice/make_clips.py with Kokoro ({a.voice}). Each id is a line in tools/voice/lines.json.\n")
            f.write("window.KQH_CLIPS = " + json.dumps(ids, separators=(",", ":")) + ";\n")
    print(made, "clips made", file=sys.stderr)

if __name__ == "__main__":
    main()
