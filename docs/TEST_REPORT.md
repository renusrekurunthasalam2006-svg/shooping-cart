# Storefront milestone · 19 December 2026

Run from frontend with Node 22.19.0 on Windows.

- npm run build passed TypeScript and Vite. Vite ignored two React Router "use client" directives.
- npm test passed 3 of 3 component tests covering combined search and category, reset, detail navigation, search restoration and unknown product IDs.
- node browser.mjs passed in headless Microsoft Edge at 1440×900 and 390×900. Verified 16 cards, image decoding, catalogue width, search, detail refresh and restored search.
- No cart, order, API or database tests run yet.

## Cart · 19 December 2026
Production build passed with the same React Router warnings. Vitest passed 7/7 including four cart tests for integer totals, bounds, damaged saved data and UI updates. Edge at 1440 and 390 px verified a duplicate add produced one row with quantity 2 and ₹6,998 after refresh, no horizontal overflow and an empty cart after removal. Checkout and server verification remain pending.

## Demo checkout · 19 December 2026
Build passed with existing router warnings. Vitest 12/12 passed including empty checkout, invalid fields and missing or malformed receipts. Edge at 1440 and 390 px passed catalogue through confirmation, including decline, retry, double submit, one receipt without supplied contact values, refresh, total and cart clearing. This covers browser storage only.
