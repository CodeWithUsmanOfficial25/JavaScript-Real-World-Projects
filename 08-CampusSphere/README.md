# CampusSphere

A cinematic, responsive university campus portal frontend with student and admin portal modes.

## Current phase
Frontend-first implementation using HTML, CSS and vanilla JavaScript. The current version uses sample data and LocalStorage for the selected portal mode. It does not connect to a real university database, authenticate users, process payments or store real student documents.

## Design direction
- Cinematic split-curtain welcome reveal.
- Editorial university-inspired typography and photography.
- Soft glass-like surfaces, layered color and restrained motion.
- Centered top navigation; no left sidebar.
- Student and admin portal preview switch.
- Responsive overview, academics, campus life and resources sections.

## Modules
- Student profile
- Course registration
- Attendance
- Examinations and results
- Assignments
- Academic records
- Digital library
- Fee management
- Document center
- Help and support
- Campus events and notices

## Run locally
Open `index.html` with VS Code Live Server, or open the file directly in a modern browser.

## Architecture
- `js/data.js`: sample campus content.
- `js/app.js`: navigation, portal mode, rendering and dialogs.
- `css/style.css`: visual system, responsive layouts and animations.
- `index.html`: semantic page structure.

## Next phases
1. Verify and refine frontend interactions and accessibility.
2. Add backend API, database, authentication and role-based authorization.
3. Add secure file handling, audit logs, deployment, monitoring and backups.

## Security notes for backend phase
Admin and student permissions must be enforced server-side on every request. Never trust role values stored in LocalStorage as authorization. Validate all input on the server, protect sessions and CSRF-sensitive actions, use parameterized database queries, validate uploaded files, and audit access to student records.
