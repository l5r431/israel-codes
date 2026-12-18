[README.md](https://github.com/user-attachments/files/36564428/README.md)

[README.md](https://github.com/user-attachments/files/36401370/README.md)
# Friday

**A voice assistant for Windows that actually runs your computer.**
Say what you want. Friday listens, understands, and does it: opening apps, playing music, answering
questions, reading your messages, finding files, fixing problems, and a great deal more. Most of it works offline.

* Website: [**israelcodes.com**](https://israelcodes.com)
* Download Friday: from [**israelcodes.com**](https://israelcodes.com) or the **Releases** page of this repository (nowhere else)
* Data downloads: [downloads.israelcodes.com](https://downloads.israelcodes.com)
* Author: [l5r431](https://github.com/l5r431)

> Friday is written in Python (PySide6 interface), compiled to a normal Windows program with Nuitka.
> Speech recognition and the voice both run on your own PC.

\---

## Contents

- [Voice and wake](#voice-and-wake)
- [Understanding commands](#understanding-commands)
- [Questions and AI](#questions-and-ai)
- [Music](#music)
- [Video](#video)
- [Volume and audio](#volume-and-audio)
- [Windows and apps](#windows-and-apps)
- [Mouse and screen control](#mouse-and-screen-control)
- [Files and folders](#files-and-folders)
- [Clipboard](#clipboard)
- [System](#system)
- [Time and planning](#time-and-planning)
- [Information and communications](#information-and-communications)
- [Maps](#maps)
- [Analytics and learning](#analytics-and-learning)
- [Interface](#interface)
- [Reliability](#reliability)

## Voice and wake

- Wake by wake word (november, jarvis, friday, edith and more)
- Wake by whole sentence ("are you awake", "are you there", "are you listening")
- Custom wake replies
- Exit / go to sleep
- Mute and unmute the microphone (Deep Sleep)
- Dictation mode (type what you say) and exit it
- Assistant mode (multi-turn AI conversation) and exit it, with a configurable pause that ends your question
- Custom modes (Gaming, Movie, Developer...) that launch sets of apps
- Switchable Piper voices
- Choose how Friday addresses you (Sir, Boss, Madam, your name)
- Say who Friday is and who made it
- Show help, open settings, rescan apps, reset settings to defaults
- Show Friday uptime, machine uptime and combined uptime

## Understanding commands

- Chained commands ("open chrome and close notepad")
- Fuzzy fallback for misheard commands
- Phonetic (sound-alike) fallback
- Semantic fallback (MiniLM)
- Learning new phrases and words
- Yes / no confirmations
- Typed commands

## Questions and AI

- Send questions to AI (what, who, where, when, why, how, which)
- AI chain: Groq, Gemini, Cloudflare, OpenRouter, then Ollama offline; optional paid or own-key tiers
- Vision (look at images) and file attachments in chat
- Image generation
- "Look at my screen and help me" (reads on-screen text)
- Personal memory: remember facts, query them, list all, forget one, forget everything
- Recent-context follow-ups ("it", "that")
- Jokes and small talk
- Calculator, unit conversion and date maths
- No-AI info sources (finance, sports, movies, books, drugs and more)
- Offline country history and facts
- Offline world map, place names and road routing

## Music

- Play, pause, next, previous, repeat, stop, what's playing
- Download a song
- Local music library, online song list, playlists by voice
- Spotify Premium playback
- BPM of a song and tempo analysis
- Music library window

## Video

- Video library and player (mpv)
- Video history
- Next / previous short video, swipe up
- Fullscreen, mouse-wheel volume, pointer auto-hide

## Volume and audio

- Volume up, down, mute
- Switch audio output device or cycle devices
- Ducking: lowers other apps while Friday speaks
- Media keys

## Windows and apps

- Open apps (open, launch, start, run, load) and websites
- Open files and folders
- Close, minimise, maximise a window; minimise all, maximise all, close all; show desktop
- Switch app, switch to a named app, restore windows
- Snap windows to positions; tile windows side by side or vertically
- Open apps in spoken window layouts
- Kill an app; list running apps
- Install, uninstall and update apps (winget)
- Snapshot installed apps, list snapshots, restore apps (all, other, this, pick)
- Type text into the focused window; delete, delete word, Enter, select all
- Screenshots (voice or keyboard shortcut)
- Screen recording (primary monitor or monitor with cursor)

## Mouse and screen control

- Click, right-click, double-click
- Move the mouse (up, down, left, right), stop, speed up, nudge
- Scroll up and down, stop, speed up
- Numbered badges on screen: click by number, multi-select, per-app numbers
- Grid overlay: drill down by number, click, go back
- Click by name ("click subscribe", "press the play button")
- Click style for File Explorer and the desktop (single or double), "open 5" to open by number

## Files and folders

- Search files (Everything)
- File session: name a file once, keep giving commands
- Create a new folder; delete a file or folder
- Convert files (audio, video, images, documents)
- Compress to archive; extract archives
- Read documents and web pages aloud (more, restart, go to page, next, previous)
- Organise the desktop (with preview) and undo file moves
- Find duplicate files and large files
- Clean up disk (cache, temp, logs)
- Right-click "Convert / Extract / Compress / Read with Friday"
- Open media files with Friday
- Downloader for videos and files (yt-dlp)

## Clipboard

- Read, copy, paste
- Open clipboard history

## System

- Lock, shut down, restart (with confirmation)
- Empty the recycle bin
- System status and health
- Network diagnostics and connectivity check
- Fixes: audio, DNS flush, Explorer, printer, Bluetooth; restart a stuck app
- Dark / light theme
- Do Not Disturb (toggle, priority only, off)
- Wallpaper change (random, per monitor)
- Password generator and QR code generator
- Doctor (health check) and doctor report
- Updates (check and install)

## Time and planning

- Local time and world clock
- Timers (list, cancel)
- Reminders (absolute date and time)
- Sleep timer and delayed commands (list, cancel)
- Focus sessions (start, cancel)
- Public holidays and calendar events
- Calendar: read and create events (Google API and ICS), offline copy

## Information and communications

- Weather and weather card
- News (local and international), headlines, editions, pause and resume, restart
- Team news in the briefing
- Email: unread count and reading (up to 3 Gmail accounts)
- Windows notifications
- Discord unread messages
- Telegram unread messages and sending
- WhatsApp unread count, reading and sending
- Chat with Friday over Telegram from your phone
- Catch-up summary
- Morning / boot briefing
- Recommendations (speaks up only when something matters)

## Maps

- Open a place in Google Maps
- Routes and directions
- Nearby places
- Distance and travel time (offline road data)

## Analytics and learning

- Daily, weekly and monthly usage reports
- Most-used app (today, week, month, last month)
- Routine learning ("you usually open X around 10")

## Interface

- Tray icon with state colours: Idle, Listening, Dictation, Assistant, Thinking, Speaking, Deep Sleep
- HUD with rings, clock, internet and uptime cards, comms radar and services radar
- Settings window with about 20 pages
- Chat, command, conversation, text-to-speech, converter and file-search tabs
- Credits and donate windows

## Reliability

- Watchdog and stall detection
- Crash reports
- Single-instance protection
- Updater with scheduled checks
- Encrypted settings and secrets (Windows DPAPI)

## Works offline, respects your privacy

* Speech recognition (Moonshine) and the voice (Piper) run **on your PC**. Friday does not send your voice to a server.
* A local AI model (Ollama, gemma3:1b) answers questions when there is no internet.
* Place names, the world map, country histories and road routing work offline once their data is installed.
* Calendar events are cached so Friday can read them offline.
* Secrets such as API keys and tokens are stored encrypted for your Windows account (DPAPI).
* Online features (news, weather, AI search, messages, maps lookups) are used only when you ask for them and are clearly the exception, not the rule.

\---

## Install

**Requirements:** Windows 10 or 11 (64-bit), a microphone, about 2 GB of free disk space, and an internet connection for the first-time data download.

**Where to get Friday.** Friday is distributed in only two places, both run by its author:

* the download on [**israelcodes.com**](https://israelcodes.com), and
* the **Releases** page of this repository (the installer is attached to each release).

Please do not use copies from other websites, file-sharing sites or third-party app stores: they are not from the author and can be
changed or contain malware. Every release page lists the installer's SHA-256 so you can check what you downloaded.

1. Download **Friday-Setup-x.y.z.exe** from one of the two places above.
2. Run it. No administrator rights are needed for the app itself (it installs for your user).
3. On first install, Friday downloads its models and voices (about 1.3 GB, once) from `downloads.israelcodes.com`. An **offline installer** that includes them is also available from the same two places.
4. The installer can also set up Ollama and the offline AI model, and the Everything file-search service (Windows asks for permission once for that).
5. Friday updates itself quietly from the same two sources and only re-downloads big data when it changes.

More information, news and help: [**israelcodes.com**](https://israelcodes.com).

\---

## Data, licences and credits

Friday stands on the work of many open projects and data sets. The full, searchable list (who made each tool, what Friday uses
it for, and its licence) is in the app: **Overview → CREDITS**, and in `core/credits.py`. Highlights:

* **OpenStreetMap** (© OpenStreetMap contributors, ODbL): maps, places, road packs. **GeoNames** (CC BY 4.0): place names.
* **CIA World Factbook** (public domain): country facts and history.
* **Piper**, **Moonshine**, **Ollama**, **Everything**, **mpv**, **FFmpeg**, **yt-dlp**, **Qt / PySide6**, **Nuitka** and many Python libraries.
* Weather by Open-Meteo; movie data by TMDB where used.

If you ship or fork Friday, keep the attribution these licences require, and review each dependency's terms for your use.

**Licence:** Friday's source is currently *all rights reserved*. A licence will be added if the project is opened up.

\---

## Support Friday

Friday is free. If it helps you and you would like to support its development, donations are welcome and unlock nothing.
Use the **DONATE** button on the Overview page, or say *"support Friday"*.

USDT on the **Tron (TRC-20)** network only:

```text
TPrqsPjruu4nbcCQxjgMeHX7Pvtkn9VbTG
```

Sending any other coin or network to this address can lose the money. Thank you!

\---

© 2026 l5r431 · [israelcodes.com](https://israelcodes.com)

