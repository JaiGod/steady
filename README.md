# Steady (Time Management App, beta v2)

<p align="center">
  <img src="docs/icons/icon-192.png" alt="Steady app icon" width="96" height="96">
</p>

<p align="center">
  <a href="https://github.com/JaiGod/steady/releases/latest/download/Steady.apk">
    <img alt="Download the Android APK" src="https://img.shields.io/badge/Download-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white">
  </a>
  &nbsp;
  <a href="https://jaigod.github.io/steady/">
    <img alt="Open the web app" src="https://img.shields.io/badge/Open-Web%20App-3A2F78?style=for-the-badge&logo=googlechrome&logoColor=white">
  </a>
</p>

> Install steps: open the APK link on your Android phone, tap the downloaded file, and allow "install unknown apps" for your browser or Files app when asked. This is a debug build for testing (not yet on Google Play). The APK is rebuilt automatically from every push to `main`.

A new, separate app from the original [Time Management App](https://github.com/jaineil32624/time-management-app). Same idea, rebuilt around one new question: **what happens when every teacher assigns work on the same day?**

Steady is an offline-first app for students that plans your own work, forecasts crowded days, and lets a class see its combined workload with no accounts or servers. Built for the NJSBA STEAM Tank Challenge.

## What is new vs. the original app
| Original | Steady (new) |
|---|---|
| Plans one student's tasks | **Workload forecast**: load points per day, heat strip, collision detection (2+ major assessments on one day) |
| Priority score | Kept (importance × urgency × difficulty) |
| No scheduling help | **Load-aware study planner**: spreads prep in 15-minute chunks, lighter days first, 90 min/day cap |
| Single user | **School view**: anonymous share codes (`ST1.…`), combined class view, "best days to schedule a test" |
| n/a | Paper-free planning counter (sheets and trees) |

## Ideas borrowed from study and planner apps (reworked around workload)
- Dashboard greeting with count chips, quick-add bar, and a weekly date strip with a daily timeline
- Subject color-coding on every task
- A tree that grows during each focus session (finish it to plant it; ending early keeps minutes but no tree)
- Flash cards with a quick review round
- Stress check-in and a "one win today" line, kept on the device (a self check-in, not medical advice)

## AI Coach (optional, bring your own API key)
Open the **Coach** tab, pick a provider (Claude, OpenAI, Google Gemini, OpenRouter, or any OpenAI-compatible API), paste your key, and ask for help planning your week, or paste a syllabus and let it suggest tasks (you review before anything is added).
- The key is stored only on your device and sent only to the provider you choose. Steady has no server. Use a key with a spending limit.
- By default the coach sees only dates, item types, and difficulty. Task names and subjects are shared only if you opt in; you can also share nothing.
- Without a key the whole app still works offline.

## Look and feel
A calm royal palace hall in pixel art (marble floor and carpet leading to a golden throne, columns with parallax depth, swaying chandeliers, candle sconces, window light shafts, drifting blossoms and sparkles), drawn in code. It reacts to your pointer or phone tilt. It pauses when the tab is hidden and stays still if your device is set to reduce motion.

## Music tab (29 tracks, built in)

The **Music** tab has 29 original tracks in 7 groups: royal court, 8-bit retro RPG (Undertale-style, original), dance beats (NCS-style, original), peaceful, piano, rain & thunder, and gamma 40 Hz / sizzle. Royal tracks include: Royal Court, Throne Room, Moonlit Garden, Quiet Library, Castle Rain, Morning Courtyard, Crystal Hall, Deep Focus, Minstrel's Waltz, Royal March, Starlit Dream and Tranquil Lake. A 🎵 button in the header plays or pauses from any tab. There is also a volume slider, a sleep timer and soft UI sounds (task done, focus complete, card flip).

The tracks are generated live with the Web Audio API (harp, flute, bells, pads, rain and wind, with a hall reverb), so nothing is sampled or downloaded. That means no copyright to clear, no extra permissions, and it works offline. The card also links out to YouTube, YouTube Audio Library and Spotify searches for more music; those open in the browser and are not part of the app.

## Tabs
Today · Plan · Load · Focus · School · Coach · Method

## Evidence
Our own survey of 92 students: 86% struggled with time management; reasons were schoolwork 82%, too much homework 66%, after-school activities 58%, college applications 38%.

## Model and assumptions
Item load: Homework 1, Quiz 2, Essay 3, Project 3, Test 4, +1 if hard. Day level: light 1–3, moderate 4–6, heavy 7+. **These weights are assumptions to validate with teachers and counselors.** Share codes hold only due date, type, hard flag and a random token (no titles or names). Paper conversion uses ~8,333 sheets per tree.

## Run, test, build
- Open `docs/index.html` (or serve `docs/`; it is a PWA, so it installs and works offline).
- `npm test` runs 23 engine tests.
- Android wrapper (WebView): built in the cloud by GitHub Actions (`.github/workflows/build-apk.yml`) or locally with `./gradlew assembleDebug`.

Screenshots in `docs/screenshots/` use sample data, not real students.

## Get the APK
Every push runs the **Build APK** workflow (Actions tab). Open the latest run and download the `steady-debug-apk` artifact, then install it on an Android phone. This is a debug build for testing; a signed release build is needed for Google Play.
