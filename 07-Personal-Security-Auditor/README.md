# Sentinel — Personal Security Auditor

A privacy-aware educational cybersecurity dashboard built with HTML, CSS and Vanilla JavaScript.

## Features
- Password strength heuristic analyzer
- Temporary in-memory password comparison
- Personal security checklist
- Educational risk center
- Local security report export
- Responsive animated interface

## Run
Open `index.html` in a modern browser.

## Architecture
- `index.html` — Application structure
- `css/style.css` — Theme, responsive layout and animations
- `js/app.js` — Navigation, analysis and interactions
- `assets/` — Reserved for local visual assets

## Privacy
Passwords are never stored or transmitted. Password analysis runs locally in memory. Checklist progress is stored in LocalStorage. Password strength checks are heuristic only.

## Limitations
This frontend does not scan actual devices, accounts, networks or data breaches. It does not verify real-world password compromise.

## Future
A secure backend may later provide authenticated user profiles and optional trusted breach intelligence integration.
