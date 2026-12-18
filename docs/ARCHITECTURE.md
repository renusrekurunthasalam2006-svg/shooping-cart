# Viora architecture

```mermaid
sequenceDiagram
    actor Buyer
    participant React
    participant Express
    participant MongoDB
    Buyer->>React: Open connected storefront
    React->>Express: GET /api/products through Vite
    Express->>MongoDB: Find products
    MongoDB-->>React: Catalogue via Express
    Buyer->>React: Add products and enter delivery details
    React->>Express: POST /api/orders with retry key
    Express->>Express: Validate fields and compute digest
    Express->>MongoDB: Look up retry key
    alt Same request already saved
        Express-->>React: 200 existing receipt
    else Changed payload with same key
        Express-->>React: 409 conflict
    else New request
        Express->>MongoDB: Read authoritative prices
        Express->>Express: Recalculate and compare expected total
        Express->>MongoDB: Save snapshot with unique key and journal acknowledgement
        Express-->>React: 201 receipt
    end
    React->>React: Clear cart after success
    React->>Express: GET /api/orders/:reference
    Express-->>React: Receipt without customer details
```

The initial catalogue request populates the array before App loads. The detail page selects a product locally. CartProvider supplies the reducer state to the header, details, cart and checkout. Local storage is validated against known IDs. Checkout and confirmation use the backend in connected mode and session storage in demo mode.

Express parses JSON in backend/src/app.ts. The routes, Zod constraints, product seeding and MongoDB models are in backend/src/api.ts. Product SKU is unique. Orders embed contact and address data and snapshot lines. The reference and retry key each have a unique index. A duplicate key race triggers a second lookup. A price mismatch returns 409 before saving.
