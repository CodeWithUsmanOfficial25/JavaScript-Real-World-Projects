# Architecture

The current implementation is a static, browser-only frontend.

- `index.html` provides the application shell and navigation.
- `css/style.css` owns layout, responsive behavior, imagery and motion.
- `js/app.js` renders the eight workspace views and handles browser interactions.
- `assets/images/` contains the generated environmental landscape and floating island artwork.
- `LocalStorage` persists activity records and the appearance preference.

The frontend is intentionally self-contained and uses no runtime framework or charting dependency. A future backend phase should move validation and authoritative calculation to trusted server-side services, introduce authentication and authorization, and define a versioned API.
