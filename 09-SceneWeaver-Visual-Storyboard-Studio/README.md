# SceneWeaver: Visual Storyboard Studio

A frontend-only storyboard studio for filmmakers, video creators, students
and agencies. Plan scenes and frames, set camera language, write a script,
review a numbered shot list and export a printable board.

## Run it
No build step and no packages. Open `index.html` in a modern browser, or
use VS Code Live Server. Scripts are plain files, so it also works when
opened straight from disk.

## What is new in this version
- Simpler landing page in a cinematic red and orange style: hero with a
  portrait, four feature cards with pictures, three steps, short FAQ.
- Real Pexels CDN photos on feature boxes, templates, sample frames,
  studio tabs and the new music-video inspiration strip below the storyboard.
  All photo links are centralized in `js/photos.js`. Photos need internet;
  if one cannot load, the dark fallback remains. Your own reference image
  replaces the sample photo on a frame.
- Start guide on the Storyboard tab (three steps, can be hidden).
- Multiple projects with starter templates (short film, 30s ad, music
  video, blank). Open, duplicate and delete from the Projects dialog.
- Undo and redo (Ctrl+Z, Ctrl+Shift+Z) with an undo button on deletes.
- Reference image per frame, resized in the browser before saving.
- Frame ratio per project: 16:9, 2.39:1, 4:3, 1:1 or 9:16.
- Shot numbers (1.1, 1.2, 2.1), colour labels, duplicate frame.
- Drag frames to reorder, or drop one on another scene in the rail.
  Move earlier and Move later buttons work on touch screens.
- Scene rename, reorder and delete.
- Script tab: live word, character and read-time counts, plus
  "Make frame from selection".
- Shot list: filter by scene, search, click a row to open the frame.
- Export: print layout, shot list CSV, project JSON and JSON import.
- Mobile: frame details open as a bottom sheet.
- Save status in the header, with a warning if storage is full.

## Files
- `index.html`: page structure.
- `css/tokens.css`: colours, fonts, spacing.
- `css/base.css`, `css/components.css`: reset, buttons, fields, dialogs.
- `css/welcome.css`: landing page.
- `assets/film-strip.svg`: decoration on the hero.
- `js/photos.js`: every photo link in one place.
- `css/studio.css`: studio screens and responsive rules.
- `css/print.css`: print layout.
- `js/utils.js`: small helpers.
- `js/data.js`: model, templates and input cleaning.
- `js/storage.js`: localStorage and JSON import.
- `js/store.js`: state, undo history, saving.
- `js/exporter.js`: JSON, CSV and print builders.
- `js/ui-*.js`: screens. `js/app.js` connects everything.

## Data and privacy
Projects live in this browser's localStorage. There is no account, server
or analytics. localStorage is not encrypted and can be cleared, so use
Download project (JSON) on the Export tab for backups. Fonts load from
Google Fonts when online and fall back to system fonts otherwise.

## Known limits
- Projects saved by the older version are not migrated. This version uses
  a new storage key, so the old data stays untouched in the browser.
- No sync or collaboration. That needs a backend.
- Browser storage is about 5 MB. Images are resized to keep this small.

## Manual test checklist
1. Open the page, enter the studio, go back with the browser Back button.
2. Add, edit, reorder, duplicate and delete frames. Try Undo.
3. Add, rename, reorder and delete scenes.
4. Add an image to a frame. Change the frame ratio.
5. Write a script, select a line, make a frame from it.
6. Filter the shot list, click a row, download the CSV.
7. Print preview, download JSON, import it again.
8. Refresh and confirm everything is still there.
9. Check widths 1440, 1024, 768 and 375, and the Console for errors.
