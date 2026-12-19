# AI usage log

## 19 December 2026 · Storefront
The student approved the frontend-first plan and requested local development before pushing. Codex created a React catalogue and route-based detail view. URL query parameters preserve filters when returning to the catalogue. The student has yet to review the UI.
npm 10 encountered an internal edgesOut error resolving Vitest 4. Retrying with Vitest 3 and an explicit Testing Library DOM dependency succeeded. One image returned 404 and was replaced. See TEST_REPORT.md for verification.

## Cart · 19 December 2026
Codex implemented the approved cart milestone using Context and a reducer. Product IDs key the quantities, so duplicate adds update one entry. Prices are derived from the sample catalogue. TypeScript reported TS1261 because Windows resolved ./Cart to cart.ts. Renaming the logic module to cartReducer.ts removed the ambiguity. The build, component tests and Edge checks passed.

## Demo checkout · 19 December 2026
Codex implemented India-specific validation, simulated success and decline, and tab-scoped receipt storage. A synchronous lock prevents double submits during mock processing. Server-side duplicate protection remains separate. See TEST_REPORT.md.

## Server and integration · 19 December 2026
Codex added Express, Zod, Mongoose and Supertest and preserved catalogue IDs as SKUs. With no installed MongoDB service detected, the local launcher uses a managed MongoDB binary with ignored data files. The integration branch adds an opt-in Vite proxy and a hashed request fingerprint for client retries. The server compares expected totals and uniquely indexes retry keys. See TEST_REPORT.md for observed results.

## Verification and handoff · 19 December 2026
The student requested completion of the remaining work. Codex generated a Postman collection and ran it with Newman. Seven controlled faults were introduced and repaired in isolated Git branches. Additional tests exposed unchecked Zod UUID results and a restart durability issue. Codex corrected the guards, requested journal acknowledgement and verified the tests twice. The trainer guide and reports link conclusions to executable checks. No production payments or real customer details were needed.

## Shopping tools
Codex added browser-scoped guest history, reference lookup, a simulated tracking timeline, a wishlist and combined marketplace filters. Existing prices and order creation were preserved. Ratings and comparison prices are sample data. The test report records isolated database and browser checks.

## Static tracking
Codex reused the existing receipt reference as the displayed Order ID, added a copy control and direct links from checkout confirmation, and replaced elapsed-time simulation with a fixed timeline. No database migration or pricing change was needed.

## Responsive filters
Codex reproduced hidden controls at 740 pixels. The catalogue now uses a persistent sidebar from 620 pixels and a native filter dialog on phones. Quick-add reuses the cart reducer. No changes to order processing or MongoDB were required.

## Store navigation
Codex implemented an original SVG wordmark and navigation icons. Screenshot review revealed duplicated phone search fields, so the compact header now handles live catalogue search. Cart state and server code were unchanged.
