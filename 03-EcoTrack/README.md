# EcoTrack

EcoTrack is a frontend environmental-impact tracker for individuals and households.

## Frontend scope

- Overview dashboard with environmental landscape imagery and animated floating island artwork
- Activity logging, editing by deletion, and local persistence
- Carbon trend analytics with a 15-day sample dataset
- Eco challenges and practical recommendations
- What-if impact simulator
- CSV activity export
- Light/dark appearance preference
- Responsive workspace navigation

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage
- SVG charts rendered without a charting dependency

## Run locally

Open `index.html` in a modern browser. No build step is required.

## Demo data and calculation notes

The first launch seeds 15 sample activity records across the previous 15 days. The records are explicitly labelled as demo data in the UI and in CSV exports. Users can add their own entries or reset the sample dataset.

Carbon estimates use simplified illustrative factors in `js/app.js`. They are intended for frontend interaction and demonstration, not scientific reporting or verified environmental accounting.

## Data and security boundaries

- Data is stored in the current browser using LocalStorage.
- No authentication, remote API, backend, cloud sync, or multi-user access is included in this frontend phase.
- Form values are validated in the browser and rendered text is HTML-escaped.
- LocalStorage is not encrypted; do not enter sensitive personal information.

## Project structure

- `index.html` — application shell
- `css/style.css` — responsive visual system and animations
- `js/app.js` — page rendering, activity workflows, demo data, analytics, simulator and CSV export
- `assets/images/` — landscape and floating-island artwork
- `docs/` — architecture and calculation notes
- `tests/` — test guidance

## Current status

Frontend implementation is ready for manual browser verification. Backend integration, server-side validation, authentication, authoritative emissions factors, and production deployment are future phases.
