# AI usage log

## 19 December 2026 · Storefront
The student approved the frontend-first plan and requested local development before pushing. Codex created a React catalogue and route-based detail view. URL query parameters preserve filters when returning to the catalogue. The student has yet to review the UI.
npm 10 encountered an internal edgesOut error resolving Vitest 4. Retrying with Vitest 3 and an explicit Testing Library DOM dependency succeeded. One image returned 404 and was replaced. See TEST_REPORT.md for verification.

## Cart · 19 December 2026
Codex implemented the approved cart milestone using Context and a reducer. Product IDs key the quantities, so duplicate adds update one entry. Prices are derived from the sample catalogue. TypeScript reported TS1261 because Windows resolved ./Cart to cart.ts. Renaming the logic module to cartReducer.ts removed the ambiguity. The build, component tests and Edge checks passed.

## Demo checkout · 19 December 2026
Codex implemented India-specific validation, simulated success and decline, and tab-scoped receipt storage. A synchronous lock prevents double submits during mock processing. Server-side duplicate protection remains separate. See TEST_REPORT.md.
