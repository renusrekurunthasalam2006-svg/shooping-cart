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

## Connected storefront · 19 December 2026
Backend tsc passed. Vitest and Supertest passed three integration scenarios covering health, catalogue, bad IDs, malformed quantities, empty items, tampered totals, stale prices, concurrent and repeated submissions and receipt privacy. Concurrent requests produced 201 and 200 and one MongoDB row. Frontend build and 12 tests passed. Edge at 1440 and 390 px passed both node browser.mjs and node browser.mjs --connected. Connected receipt total was 349900 paise after refresh. Two persistent launcher starts returned 16 products each. Order persistence across process restarts was not separately tested. Postman and debugging exercises pending.

## Final verification · 19 December 2026

Windows, Node 22.19, local MongoDB, Edge headless. These results supersede earlier pending items.

| Check | Result |
|---|---|
| Backend build and npm.cmd run postman | Passed. Newman executed 13 requests with 13 passing test scripts and no failures against a disposable database. |
| Backend npm.cmd test | Six Supertest and Vitest scenarios passed on two consecutive runs, including restart and journal acknowledgement, quantities 1 and 99, malformed JSON, request size limits, invalid retry keys, bad PIN and email, repeated lines, changed prices and concurrent orders. |
| Frontend npm.cmd run build -- --mode connected | Passed with existing React Router directive warnings. |
| Frontend npm.cmd test | 12 of 12 passed. |
| node browser.mjs --connected and node browser.mjs | Both passed at 1440 and 390 CSS pixels. Verified two adds, refresh, removal, validation, mock decline, retry, rapid resubmission and confirmation refresh. |
| Seven isolated bug exercises | Each failed as expected and passed after correction. See BUG_FIXING_REPORT.md. |

Newman executed the collection locally. The Postman desktop UI was not used. Edge widths simulate layouts and do not establish support across physical devices or other browsers. See the bug report for the initial failed checks and resulting fixes.

## Shopping tools regression
Connected build passed with existing React Router directive warnings. Vitest passed 16 frontend tests and 7 backend tests. Newman passed 13 existing assertions. Edge at 1440 and 390 px passed in connected and demo modes. Checks included two-unit pricing through receipt, order history after refresh, simulated tracking, forgetting and restoring by reference, combined filters and wishlist persistence. The first exact rating label lookup timed out. Explicit select labels fixed the issue on rerun.

## Static tracking
Connected build and all 16 frontend tests passed. Edge verified the same order ID on confirmation, tracking and history after refresh in both modes at 1440 and 390 px. An older demo receipt remained at Order placed with four pending steps. Saving the same ID twice produced one entry.

## Catalogue sidebar
Connected build and all 16 frontend tests passed. Edge passed both modes at 1440, 740 and 390 pixels. Verified sidebar position on larger widths, mobile drawer, filter removal, quick-add total of ₹6,998, checkout and static tracking. Inspected the live 740-pixel preview.

## Store navigation
Connected build passed with the existing router warnings. All 16 frontend tests passed. Headless Edge passed in connected and demo modes at 1440, 740 and 390 pixels. Verified labeled icons, Deals, category shortcuts, search from Orders, filters, quantity pricing, checkout, tracking, wishlist and quick-add. Browser checks target the checkout form specifically and wait for filtered results.
