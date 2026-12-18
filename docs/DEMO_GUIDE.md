# Trainer demonstration

1. Start the two terminals in the README. Visit /api/health on the backend. Show the connected status and the catalogue GET in browser developer tools under Network.
2. Search for STUDIO and choose Electronics. Open Studio Wireless and go back. The router preserves the query string. Open it again and add twice. The reducer in frontend/src/cartReducer.ts uses the product ID as a key. Show one row, quantity 2 and ₹6,998. Refresh to demonstrate local storage.
3. Try the blank checkout form. Enter Test Buyer, buyer@example.com, 9876543210, 42 Example Road, Delhi, Delhi and 110001. Simulate decline. The cart remains. Select success and place the order.
4. Inspect the POST in Network. Point to the retry key and expectedTotal in paise. Explain that frontend/src/api.ts stores a request fingerprint and a random retry key in session storage. The backend checks its own prices before creating a receipt. Refresh the confirmation and show GET /api/orders/:reference. Keep the receipt URL private.
5. Run npm.cmd run postman from backend. Show 201 on creation, 200 on the same request and 409 when reusing the key for a different payload. Open the bug report and show a failing and fixed commit.

## Questions to practise

**Why validate twice?** React gives immediate feedback. Express also receives requests from other clients and enforces data rules independently.

**What survives a refresh?** Local storage contains cart quantities. Connected orders live in MongoDB. Demo receipts live only in session storage.

**What happens if two requests arrive at once?** Both can pass the first lookup. The unique MongoDB index accepts one key. The loser reads the stored order and compares its request digest.

**Why store prices twice?** The catalogue holds today's price. Each order stores a purchase-time snapshot, so price updates leave earlier receipts unchanged.

**How do you debug a blank catalogue?** Inspect the network request, verify the Vite proxy and port, then check health and the server logs. A 503 points to database availability. A 404 suggests a URL mismatch.

**What are the limits?** Guest receipts rely on unpredictable URLs. The learning app simulates payments and does not implement customer accounts, stock allocation or real shipping. Use synthetic details only.
