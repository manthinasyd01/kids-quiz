# Kids Quiz House apps (iPhone, iPad and Android)

This folder turns the game (the files one folder up, the same ones the website uses) into store apps with
[Capacitor](https://capacitorjs.com) 8. The game itself is not changed: every app build copies it in fresh,
so the website and the apps always match.

| | |
|---|---|
| App name | Kids Quiz House |
| App ID (both stores) | `com.kidsquizhouse.app` (can't be changed after the first upload) |
| Android | min Android 7 (API 24), targets Android 16 (API 36), as Google Play requires from 31 Aug 2026 |
| iPhone/iPad | iOS 15 or later, built with Xcode 26 or later |

## What's different from the website

`src/app-shim.js` is added to the game inside the apps only. It:

- turns off the service worker (the apps already carry every file, so they work offline from the start);
- reads aloud on Android with the device's text-to-speech (Android's app view has no built-in speech);
  the recorded voice clips play the same as on the website;
- makes Grown-ups → Backup → "Save as a file" open the share sheet, since apps can't download files.

`scripts/copy-web.mjs` also turns the outside links on the privacy page into plain text, because Apple
doesn't allow links out of a Kids app unless they're behind a parental gate.

The anonymous visit counts (GoatCounter) only run on kidsquizhouse.com, so the apps send nothing at all.
That keeps the store privacy answers simple: **Data not collected** (Apple) and **No data collected** (Google).

## Building

Every push that changes the game or this folder builds an Android test copy on GitHub
(Actions tab → "Android app test build"): an APK that installs on a phone and an unsigned store bundle,
plus a check that no permission a kids app mustn't have crept in. The iPhone simulator build runs only when
started by hand (Actions tab → "iPhone app test build" → Run workflow), because GitHub's free Mac machines
are often busy. Nothing is sent to a store.

On a computer with the tools installed (Node 22+, Android Studio for Android, a Mac with Xcode 26+ for iPhone):

```
cd app
npm ci
npm run android   # copies the game in and opens Android Studio
npm run ios       # copies the game in and opens Xcode (Mac only)
```

Run `npm run sync` after every game change. Icons and splash screens come from `assets/`
(regenerate with `npx @capacitor/assets generate --iconBackgroundColor '#bfe6ff' --splashBackgroundColor '#bfe6ff'`).

## Releasing an update

1. Change the game as usual and bump `APP_VERSION` in `index.html`.
2. Raise the app version: `versionCode` and `versionName` in `android/app/build.gradle`, and
   `MARKETING_VERSION` / `CURRENT_PROJECT_VERSION` in Xcode.
3. Build signed release copies and upload them in Play Console and App Store Connect.

Unlike the website, app updates only reach children after the store approves them and the device updates the app.
