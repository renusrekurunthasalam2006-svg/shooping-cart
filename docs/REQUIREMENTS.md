# Acceptance checklist

| Customer goal | Acceptance criterion | Verification |
|---|---|---|
| Find a product | Combined search and category selection, clear filters, unknown ID handling | App.test.tsx and browser.mjs |
| Control quantities | One row per SKU, positive integer quantities up to 99, removable items and accurate totals | cart.test.tsx and browser.mjs |
| Keep my cart | Restore known products after refresh and ignore malformed saved data | cart.test.tsx and browser.mjs |
| Check out | Reject empty carts and invalid Indian delivery details, allow mock decline and retry | checkout.test.tsx and browser.mjs |
| Pay the displayed price | Calculate from database prices and reject changed totals | health.test.ts |
| Avoid duplicate orders | Identical retries share a receipt, changed requests conflict | health.test.ts and Postman |
| Review my order | Preserve the original price and retrieve a limited receipt after refresh | health.test.ts and browser.mjs |

Guest checkout uses INR, free delivery and synthetic contact information. This is a local learning project.
