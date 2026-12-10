# Freshly — Smart Pantry Manager

A responsive food inventory management frontend designed to help households organize pantry items, monitor expiry dates, plan shopping and understand food waste.

## Features

- Dashboard with inventory statistics.
- Pantry inventory CRUD.
- Food categories and storage locations.
- Expiry tracking and freshness indicators.
- Shopping list management.
- Food waste recording.
- Category analytics with Chart.js.
- Smart inventory insights.
- LocalStorage persistence.
- Responsive desktop, tablet and mobile layouts.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Chart.js
- Browser LocalStorage

## Run locally

Open `index.html` in a browser, or use the VS Code Live Server extension.

An internet connection is required for Google Fonts, Chart.js CDN and remote food photography.

## Data storage

This frontend stores data in the browser's LocalStorage. Data is local to the current browser and device. Clearing browser storage can remove saved inventory data.

## Current limitations

- No backend or user authentication.
- No cloud synchronization.
- No real push notifications.
- Stock predictions are not yet based on historical consumption.
- Food expiry dates are user-entered and do not determine food safety.
- Currency is currently displayed in USD.

## Future roadmap

1. Secure Node.js and Express backend.
2. Database integration.
3. Authentication and user-specific inventory.
4. Reliable notification scheduling.
5. Barcode and product database integration.
6. Advanced consumption analytics.

## Security note

Client-side validation improves usability but is not a substitute for server-side validation and authorization. A production backend must independently validate and authorize every operation.
