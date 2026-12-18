# Debugging lab

Each experiment started at eba9206 in a separate worktree. The first commit reproduces one failure. The second restores the original file. Each check failed before the fix and passed after it. Each fixed tree matched the base exactly. The lab branches are historical exercises. Use main for the latest application.

| Branch | Broken → fixed | Observation and diagnosis | Correction and retest |
|---|---|---|---|
| debug/missing-import | 9427735 → 4611d40 | TS2304 named price at both render sites. Check the named imports at the top of App.tsx. | Import price from products. Run npm.cmd run build in frontend. |
| debug/wrong-api-url | 05a3977 → 908155e | Supertest received 404 instead of 200. Compare the requested /api/product with the mounted /api/products route. | Restore the plural URL in the client test. Run npm.cmd test in backend. |
| debug/database-connection | c67a138 → a1fa739 | MongooseServerSelectionError reported ECONNREFUSED on loopback port 1. The test pointed to an unused port. | Use db.getUri() from the launched MongoDB instance. Run backend tests. |
| debug/missing-env | d7072a4 → 9149027 | The server exited with Missing MONGODB_URI. The example file used MONGO_URL while server.ts reads MONGODB_URI. | Restore the variable name. From backend run node --env-file=.env.example --import tsx src/server.ts. The startup probe verified listening, independently of database readiness. |
| debug/cart-calculation | 430ad67 → 61393ca | The multi-item test got 779803 instead of 1129700 paise. Inspect each line amount in cartReducer.ts. | Multiply the price by the quantity instead of adding them. Run frontend tests. |
| debug/duplicate-order | 0f62067 → 28eb269 | Concurrent requests both returned 201. The server generated a fresh key per attempt. | Read the caller's stable Idempotency-Key. Backend tests verified 201 and 200, one record and a matching receipt. |
| debug/invalid-product-id | d28226e → 3eb045b | A malformed identifier reached the database and produced 404 instead of 400. | Restore validation before the query. Backend tests distinguish malformed and absent IDs. |

Inspect an exercise without switching branches using `git diff 430ad67 61393ca`. To reproduce in isolation, run `git worktree add --detach ../viora-study 430ad67`, install frontend dependencies there with npm.cmd ci and run npm.cmd test. Switch that worktree to 61393ca and repeat.

## Defects found during verification

An invalid retry key returned 201. Zod safeParse returns a result object even on failure. Both UUID guards now read its success flag. A malformed key must return 400. A malformed confirmation reference returns 404.

An immediate MongoDB restart initially left the receipt unavailable. A flushed run passed. With journal acknowledgement on orders the receipt survived, but a separate test price update reverted. The price fixture now also requests journal acknowledgement. The regression checks the database directory, record count, historical line prices, replay result and updated catalogue price across restart. This covers the local test process restart, not every hardware or network failure.
