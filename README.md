# Kids Quiz House

A read-aloud learning quiz for ages 4 to 12: maths, spelling, science, geography, space, animals, chemistry, history, words and cartoon trivia. Each child creates a player with their name and age, questions start at their age level and adjust as they play, and the game picks up where they left off. Ira the unicorn gives hints, and stars buy things for a dream house. It runs entirely in the browser, with no login and no server. Progress is saved on the device it's played on.

## Put it online with GitHub Pages

1. On github.com, click **+** → **New repository**. Name it `kids-quiz`, choose **Public**, and click **Create repository**.
2. Click **uploading an existing file**, drag in everything: the `fonts` folder and the files `index.html`, `privacy.html`, `sw.js`, `telugu.js`, `questions.js`, `lessons.js`, `icon.png`, `icon-512.png`, `manifest.webmanifest`, `README.md`), and click **Commit changes**.
3. Go to **Settings** → **Pages**. Under "Build and deployment", set **Source** to **Deploy from a branch**, choose **main** and **/ (root)**, and click **Save**.
4. After a minute or two, it's live at `https://<your-username>.github.io/kids-quiz/`

## Put it on the iPad

1. Open the link in **Safari**.
2. Tap **Share** → **Add to Home Screen**. It opens full screen with its own icon.
3. The first time she taps the microphone in the Help screen, Safari asks for permission. Tap Allow.

## Adding questions

All the built-in questions live in `questions.js`. Open it on GitHub, click the pencil icon, copy a line in the right topic and change the words, then commit. Each line has:
- `age`: the youngest age band it suits (5, 7, 9 or 11)
- `d`: difficulty within that band (1 to 3)
- `q`, `a`, `w`: the question, the right answer, and three wrong answers
- `why`: the short tip shown after a wrong answer

Questions added in the Grown-ups tab are saved on that device only.

## Lessons

The Learn tab's lessons live in `lessons.js`. Each lesson has a title, an age range, and 3 or 4 short steps (a picture and a sentence) that Ira reads aloud, followed by 3 practice questions. To add a lesson, copy one in the same subject and change it.

## Privacy

Everything is saved on the device only. See `privacy.html`, which is linked from the game, for the full privacy and security note. Grown-ups can back up and restore progress from the Grown-ups tab.

## Offline

`sw.js` keeps a copy of the game on the device after the first visit, so it works without internet. If you add or rename files, add them to the list in `sw.js` and change `VERSION` (e.g. to `kqh-v2`).

## Natural voice

Ira's lines, the quiz questions and tips, lessons, spelling and the young maths questions are read with a natural voice recorded ahead of time. The clips are in the `voice` folder, one short mp3 per sentence, and `voice/clips.js` lists them. Anything that changes each time (a child's name, scores, most maths numbers) is read by the device's own voice instead, and so is any line that hasn't got a clip yet. Grown-ups can switch the natural voice off under Grown-ups → Settings.

The voice is Kokoro (82M, voice af_heart), which is free to use, including in a paid app (Apache 2.0 licence). It runs on a computer with no account. After adding or changing questions, lessons or Ira's lines, make the new clips:

1. `pip install kokoro-onnx soundfile` (ffmpeg must be installed too), and download `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the kokoro-onnx "model-files-v1.0" release into one folder.
2. `node tools/voice/harvest.mjs` lists every line the game reads aloud in `tools/voice/lines.json`.
3. `python tools/voice/make_clips.py --model <that folder>` makes only the clips that are missing and updates `voice/clips.js`. Add `--voice bf_emma` and `--force` to remake them all in another voice.
4. Change `VERSION` in `sw.js` as usual.

To see which lines a visit read with the device voice, type `kqhVoiceMissing` in the browser's console.

## Telugu

Telugu words, numbers and letters live in `telugu.js`. Check them with a Telugu speaker and edit any line to match how your family says it. Turn Telugu on per child in Grown-ups → Topics, and record your own voice for each word under Grown-ups → Telugu.


## Games
The Games tab has Memory match, Bubble pop, Copy the colours, Tic-tac-toe and Word tiles. `words.js` is the word list for Word tiles (about 10,000 common words, with rude and grown-up words removed). Games give at most 30 stars a day; Grown-ups can hide the tab or unlock it only after a quiz round.

## Characters and welcome tour
New players see a short welcome tour, then a "What would you like to do?" chooser. The Character maker (in Games, the home screen and My house) lets children design up to 12 characters and place them in their homes like furniture. Grown-ups can replay the tour.

## My town
In My house, the "My town" switch opens a town map. Children spend stars on town buildings, lay roads for free, and place their own homes. The town levels up as buildings go up, unlocking bigger land and new buildings, and their characters walk around the roads.

## Cars and robots
In the Build tab (🏠), the switch at the top has Homes, Town, Cars and Robots. In Cars and Robots, children tap parts to put them on: bodies, wheels, stickers, drivers, heads, eyes, arms, legs and colours. A part costs stars once and is then free for all their builds. The second car or robot is free, and later ones cost 150 stars, up to 6 of each. The Drive! and Dance! buttons animate the build.

## Anonymous stats
The game sends a few anonymous counts to GoatCounter at `kidsquizhouse.goatcounter.com`: visits, device type, visit length bands, which tabs were opened, the game version, and error messages. No names, ages or answers are sent, and no cookies are set. Stats are only sent from kidsquizhouse.com, not from test copies. To change the GoatCounter address, edit `STATS_URL` in `index.html` and the two `goatcounter` entries in its Content-Security-Policy line.

## Updates reach everyone
When you change any file, also change `VERSION` in `sw.js` (for example `kqh-v10` to `kqh-v11`) and `APP_VERSION` in `index.html`. Devices then fetch the new version the next time the game is opened. The game never reloads in the middle of a round. The Stats dashboard shows which versions are still in use.
