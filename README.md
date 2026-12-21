# Face to Name

A local JavaScript name-to-face memory game. No dependencies, accounts, external requests, or photo uploads.

## Run

With Node.js 18 or newer:

```powershell
npm start
```

Open http://127.0.0.1:3000. To use another port, run `$env:PORT=3001; npm start`.

The server listens on `0.0.0.0` so phones on the same LAN can connect using `http://<your-PC-LAN-IP>:3000`. Find the PC's Wi-Fi/Ethernet IPv4 address with `ipconfig`. If Windows Firewall blocks access, allow TCP port 3000 on private networks. Use a trusted network only: the game has no authentication. `0.0.0.0` is the listening address, not the address to open on your phone.

For static hosting such as GitHub Pages, publish the repository root, including `ai-portraits/` and `photos/`. No Node.js runtime or build step is needed on the host. Portrait URLs are relative to the page so both domain-root and project paths (such as `/face2name/`) work.

## Play

- Choose 1–40 faces per round for any portrait style, and study/recall durations (1–3600 seconds each).
- Choose **AI portraits** (default), **Real photos**, or **Cartoons**. All three sets are kept locally. Images load before the study timer starts; an image-loading failure is reported instead of silently substituting cartoons.
- Study the names, then recall them with the same faces in a shuffled order. Each round assigns unique US-English first names randomly from separate male and female pools, matching each fictional character's generated profile.
- Mouse wheel zooms the board from a grid to one face per row. Drag portraits/background to pan; use the scrollbar, keyboard arrows (with the board focused), or touch scrolling to browse. The size slider, +/−, Fit grid, and One face buttons also control zoom.
- Enter advances to the next answer. Answers stay attached to their faces while zooming.
- Timers advance automatically; you can also end either phase early. Recall time starts when the recall phase is displayed, including after returning from a background tab.
- Results accept names ignoring capitalization and surrounding whitespace, but require correct spelling. Green checks mark matches; red crosses show wrong or blank answers alongside the correct names.
- Play again returns to settings. Settings remain in the page, but rounds and scores are not saved after a reload.

The cartoon set consists of 50 deterministic, locally generated SVG illustrations. The photo set consists of 50 locally saved sample portraits from [Random User](https://randomuser.me/), using the source's men/women categories to match the name pools. No image-based gender inference is performed. All game names are fictional, not the pictured people's real names. Faces stay consistent between study, recall, and results.

### AI portraits

The AI set includes 176 fictional portraits: the original 16-face sample plus ten more 16-face sheets. The repository includes only the individual JPEG crops used by the game in `ai-portraits/`. Original PNG sheets and sample PNG crops are kept on the development computer but excluded from Git. Sheets were generated with eight male characters in the top two rows and eight female characters in the bottom two rows. That generation layout supplies the name category, not automated gender inference.

All 176 JPEGs remain available in the game's random pool; each round samples up to 40 faces. Separate pools of 100 male and 100 female first names keep every round's names unique. Portraits were cropped from contact sheets, so resolution varies by sheet and some generated faces may look similar. No AI calls or Internet access are needed during play.

### Photo assets

Photos are included in `photos/`, so playing requires no Internet access. To restore them, run `npm run photos:download` with Internet access. This downloads only public portraits; no game data or source code is sent.

Random User states that its photos were selected from the authorized section of UI Faces. See its [copyright notice](https://randomuser.me/copyright) and the linked [UI Faces usage guidance](https://web.archive.org/web/20160811185628/http://uifaces.com/faq). This is a local debugging prototype; review current permissions before publishing or redistributing it. Original photos are preserved without editing.

## Test

```powershell
npm test
```

Tests cover unique sampling, gender-matched names across every portrait pool, all 176 AI JPEG assets, the 40-face round limit for every style, shuffled recall, face-based scoring, portrait consistency, and deadline boundaries.
