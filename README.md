# Viora shopping cart

React and TypeScript storefront with Express, MongoDB and simulated guest checkout.

[Quick demo](docs/DEMO_GUIDE.md) · [Requirements](docs/REQUIREMENTS.md) · [Architecture](docs/ARCHITECTURE.md) · [API and Postman](docs/API_DOCUMENTATION.md) · [Test results](docs/TEST_REPORT.md) · [Debugging exercises](docs/BUG_FIXING_REPORT.md) · [AI log](docs/AI_USAGE_LOG.md)

Run the complete Postman collection against a temporary database with npm.cmd run postman from backend after installing dependencies. The JSON files in postman/ also import into Postman Desktop.

## Viora learning storefront

Use Node 22.19 or compatible and npm. Use fictitious details only. No payment processor is involved.

### Run with MongoDB

From the project root in PowerShell, open two terminals. Run npm.cmd ci once per folder after cloning. Skip installation if dependencies are already installed.

Terminal one

```powershell
cd backend
npm.cmd ci
npm.cmd run local
```

Wait for the local API at http://127.0.0.1:5000/api/health. The first launch downloads MongoDB if uncached (about 600 MB on this Windows system). This launcher starts an actual MongoDB process and keeps data in backend/.data. Git ignores this directory. OneDrive may still sync it. Use synthetic data. Stop with Ctrl+C.

Terminal two

```powershell
cd frontend
npm.cmd ci
npm.cmd run connected
```

Open the URL printed by Vite. Its /api proxy forwards requests to port 5000. Running npm.cmd run dev in frontend instead uses sample data and tab-only receipts. For a connected build use npm.cmd run build -- --mode connected and provide a same-origin /api reverse proxy and SPA fallback when hosting.

For an existing MongoDB server, copy backend/.env.example to backend/.env, configure a dedicated learning database and run npm.cmd run dev in backend instead of local. Startup inserts missing sample products. Keep the URI private.

### Verification

In backend run npm.cmd run build and npm.cmd test. In frontend run npm.cmd run build, npm.cmd test, node browser.mjs and node browser.mjs --connected. Browser checks require Edge. The connected check uses compiled backend files and its own temporary database.

### Data flow

```mermaid
flowchart LR
  UI[React] --> Cart[Cart reducer]
  Cart --> Storage[Local storage]
  UI --> Proxy[Vite proxy]
  Proxy --> API[Express]
  API --> Validation[Zod]
  Validation --> Models[Mongoose]
  Models --> DB[(MongoDB)]
```

React loads GET /api/products and selects detail pages from that catalogue. GET /api/products/:id also supports independent API clients. Checkout sends IDs, quantities, customer, address and an expected total to POST /api/orders. The server calculates in paise from its own products and rejects price mismatches. A unique Idempotency-Key prevents duplicate writes on retries. GET /api/orders/:reference returns the saved receipt without delivery or contact data. Treat receipt links as private. A simulated decline stops before submission.

## Shopping tools

Restart the backend with npm.cmd run local after updating to load the tracking route. Keep the same frontend origin for local history. Open Orders to track a purchase, revisit a receipt or open a product again. To link an older connected purchase, open viora → orders → Documents in Compass and copy the reference field into Track by ID. Keep references private. Forget on this device removes the browser entry only.

Connected mode saves receipt references in local storage for this browser profile. Demo orders last only in the current tab. Checkout automatically records the receipt reference as the Order ID. Confirmation links to Track order and My orders. Tracking uses GET /api/orders/:reference/tracking and stays at Order placed with four pending steps. There is no courier integration.

Use the heart to save items. Price bounds are inclusive. Rating and list price data are illustrative. The offer filter compares sample list prices with actual selling prices. No extra discount is applied at checkout.
