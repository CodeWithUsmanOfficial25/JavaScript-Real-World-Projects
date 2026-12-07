# Frontend Test Checklist

Run `node --check js/app.js` for a JavaScript syntax check.

Manually verify in a browser:

1. Overview loads with 15 days of labelled demo data.
2. All eight navigation links open the correct page.
3. Add a valid activity and confirm totals/history update.
4. Reject zero, negative, non-numeric, or excessive activity amounts.
5. Delete a user or demo activity and confirm the record disappears.
6. Refresh the page and confirm LocalStorage persistence.
7. Analytics chart shows 15 date labels and category totals.
8. Simulator sliders update the potential reduction values.
9. CSV export downloads a file with demo/user source labels.
10. Reset restores the initial 15 sample records.
11. Light/dark appearance preference persists after refresh.
12. Check layout at mobile, tablet, and desktop widths.

The syntax check does not replace browser interaction, accessibility, security, or cross-browser testing.
