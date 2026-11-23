# Order Service API

**Base URL:** `http://localhost:4007`
**Gateway Prefix:** `/api/orders` (all routes require a bearer token at the gateway)

The gateway verifies the token and forwards the resulting user headers, but the current order handlers do not use those headers for ownership checks.

---

## POST `/orders/checkout`

Place an order from the current cart. Fetches cart items, resolves product details, calculates totals, creates the order, clears the cart, and sends a confirmation email.

### Request Body

The current implementation accepts the identity and contact fields below from the request body. The gateway separately verifies the bearer token and forwards user identity headers, but checkout does not currently use those headers to populate the order. Clients should not treat body-supplied identity as verified.

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `userId` | string | Yes | Any string |
| `userName` | string | Yes | Any string |
| `userEmail` | string | Yes | Any string |
| `userPhone` | string | Yes | Any string |
| `userAddress` | string | Yes | Any string |
| `cartSessionId` | string | Yes | Any string |

### Example Request

```json
{
  "userId": "clxyz...",
  "userName": "John Doe",
  "userEmail": "john@example.com",
  "userPhone": "+1234567890",
  "userAddress": "123 Main St",
  "cartSessionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Responses

**201 Created**
```json
{
  "message": "Order placed successfully",
  "order": {
    "id": "order-id",
    "userId": "user-id",
    "userName": "Manish",
    "userEmail": "manish@example.com",
    "userPhone": "8889998989",
    "userAddress": "India",
    "subtotal": 30,
    "tax": 0,
    "grandTotal": 30,
    "status": "PENDING",
    "createdAt": "2026-11-19T12:00:00.000Z",
    "updatedAt": "2026-11-19T12:00:00.000Z",
    "orderItems": [
      {
        "id": "order-item-id",
        "orderId": "order-id",
        "productId": "product-id",
        "productName": "Product name",
        "sku": "SKU-001",
        "price": 10,
        "quantity": 3,
        "total": 30
      }
    ]
  }
}
```

**400 Bad Request** — Validation error or empty cart
```json
{ "error": "Cart is empty" }
```

### Flow
1. Fetches cart items from Cart service (`GET /cart/me`)
2. Fetches product details from Products service for each item
3. Calculates subtotal, tax (0), and grand total
4. Creates order with order items in the database
5. Clears the cart via Cart service (`GET /cart/clear`)
6. Sends order confirmation email via Email service

Cart clearing and email sending are best-effort after the order is stored; checkout can return success even if either side effect fails.

---

## GET `/orders`

List orders in newest-first order. The endpoint returns all statuses by default and paginates results. It currently returns orders across users; authorization is required, but ownership filtering is not implemented.

### Query Parameters

| Parameter | Type | Default | Constraints |
|-----------|------|---------|-------------|
| `limit` | number | `20` | Integer from 1 to 100 |
| `offset` | number | `0` | Non-negative integer |

Example: `GET /orders?limit=20&offset=0`

### Responses

**200 OK**
```json
[
  {
    "id": "clxyz...",
    "userId": "clxyz...",
    "userName": "John Doe",
    "userEmail": "john@example.com",
    "userPhone": "+1234567890",
    "userAddress": "123 Main St",
    "subtotal": 59.98,
    "tax": 0,
    "grandTotal": 59.98,
    "status": "PENDING",
    "createdAt": "2025-04-01T00:00:00.000Z",
    "updatedAt": "2025-04-01T00:00:00.000Z"
  }
]
```

---

## GET `/orders/:id`

Get a single order with its items. The current implementation does not check that the order belongs to the authenticated user.

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Order ID |

### Responses

**200 OK**
```json
{
  "id": "clxyz...",
  "userId": "clxyz...",
  "userName": "John Doe",
  "userEmail": "john@example.com",
  "userPhone": "+1234567890",
  "userAddress": "123 Main St",
  "subtotal": 59.98,
  "tax": 0,
  "grandTotal": 59.98,
  "status": "PENDING",
  "createdAt": "2025-04-01T00:00:00.000Z",
  "updatedAt": "2025-04-01T00:00:00.000Z",
  "orderItems": [
    {
      "id": "clxyz...",
      "orderId": "clxyz...",
      "productId": "clxyz...",
      "productName": "Wireless Mouse",
      "sku": "SKU001",
      "price": 29.99,
      "quantity": 2,
      "total": 59.98
    }
  ]
}
```

**404 Not Found**
```json
{ "error": "Order not found" }
```

### Order Statuses

| Status | Description |
|--------|-------------|
| `PENDING` | Order placed, awaiting processing |
| `COMPLETED` | Order fulfilled |
| `CANCELLED` | Order cancelled |
| `SHIPPED` | Order shipped |
| `DELIVERED` | Order delivered |
| `RETURNED` | Order returned |
