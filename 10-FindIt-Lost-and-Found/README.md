# FindIt — Lost & Found Portal

A multi-page, responsive lost-and-found community experience built with HTML, CSS and Vanilla JavaScript.

## Frontend scope

- Welcome page with a transition into the application.
- Community board with sample lost and found listings.
- Search by item, place or description; category and report-type filters.
- Save and unsave listings using LocalStorage.
- Item detail dialog with a safety reminder.
- Lost/found report form with client-side validation.
- Safety guide and responsive layouts.
- Curated photography references centralized in `js/photos.js`.

## Run locally

Open `index.html` in a browser, or use VS Code Live Server from this folder. No package installation or build step is required.

## Project structure

```text
10-FindIt-Lost-and-Found/
├── index.html
├── app.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── photos.js
│   └── welcome.js
└── README.md
```

## Current frontend behaviour

- Community reports created in the form are stored in this browser using LocalStorage.
- Saved listings persist in this browser using LocalStorage.
- Sample listings are demonstration content.
- The contact action is intentionally a demo message; there is no real messaging, account system, identity verification, server or database.
- Photography is loaded from curated Unsplash image URLs, so an internet connection is required to display those photos.

## Security and production boundary

This is a frontend-only phase. Do not use it to publish sensitive personal information or treat a listing as verified. A production release needs a secure backend, server-side validation, authenticated ownership, rate limiting, private messaging, moderation/reporting, safe image upload processing and auditable claim verification.
