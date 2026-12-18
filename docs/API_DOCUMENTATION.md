# Local API

Default base URL is http://127.0.0.1:5000/api. Send JSON for orders. The collection in postman/ contains executable examples.

| Method and route | Success | Other responses |
|---|---|---|
| GET /health | 200 after MongoDB ping | 503 disconnected |
| GET /products | 200 with products array | 503 unavailable |
| GET /products/:id | 200 with one product | 400 malformed ID, 404 absent |
| POST /orders | 201 new receipt, 200 replay | 400 invalid, 404 product absent, 409 conflict, 413 body over 32 KB |
| GET /orders/:reference | 200 with receipt | 404 malformed or unknown reference |

Send a fresh UUID in the Idempotency-Key header for a new checkout. Reuse it only for an unchanged retry. Products use positive numeric strings as public IDs. Each item must appear once with integer quantity 1–99. Send 1–100 distinct items. Fields outside the schema are rejected.

```json
{
  "customer": {
    "name": "Test Buyer",
    "email": "buyer@example.com",
    "phone": "9876543210"
  },
  "address": {
    "street": "42 Example Road",
    "city": "Delhi",
    "state": "Delhi",
    "pin": "110001"
  },
  "items": [
    {
      "productId": "1",
      "quantity": 2
    }
  ],
  "paymentMethod": "mock",
  "expectedTotal": 699800
}
```

The optional expectedTotal lets the server flag a changed price. The authoritative total is the sum of database unit prices times quantities, all in paise. Receipts expose reference, lines, total and paymentStatus. They omit the delivery address, customer, retry key and digest.

## Postman

Import both JSON files from postman/ and select Local Viora. Start the local server and run the collection in order with a fresh sample catalogue. The creation request generates a key and saves the returned reference for later requests. Running manually creates a sample order in the selected database. To use a disposable database instead, run npm.cmd run postman inside backend. The Newman runner overrides baseUrl with the temporary server address.
