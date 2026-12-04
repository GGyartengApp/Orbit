# API contract (backend ⇄ frontend)

Base URL (dev): `http://localhost:4000`. All bodies are JSON. Prices are in **GHS** (major units, e.g. `118.5`).

## Identifying the user
Auth isn't built yet. On first load the frontend generates a random id (`crypto.randomUUID()`), stores it in `localStorage`, and sends it on **every** request:

```
x-user-id: 3f2c9a1e-...
```

The ML personalisation keys off this id. Without it, everyone counts as `anonymous`.

## Types

```ts
type Category = "electronics" | "fashion" | "groceries" | "home" | "beauty" | "school" | "health";

interface Product {
  id: string; name: string; brand: string; category: Category; tags: string[];
  price: number; currency: "GHS"; rating: number; ratingCount: number;
  stock: number; image: string; description: string;
}
```

## Catalogue
| Method | Path | Notes |
|---|---|---|
| GET | `/api/categories` | `Category[]` |
| GET | `/api/products` | Query: `category`, `q`, `sort` (`relevance`\|`price_asc`\|`price_desc`\|`rating`), `minPrice`, `maxPrice`, `limit` (≤100, default 24), `offset`. Returns `{ total, items: Product[] }` |
| GET | `/api/products/:id` | `Product` or 404 |
| GET | `/api/products/:id/similar` | `Product[]` (≤8): use for "You may also like" |

## ML: tracking, trending, personalisation
**Send events. The model only learns from what the frontend reports.**

| Method | Path | Notes |
|---|---|---|
| POST | `/api/events` | `{ productId, type }` where `type` ∈ `view` (product page opened), `click` (card clicked), `wishlist`, `add_to_cart`, `purchase`. Returns 202. Fire and forget; never block the UI on it. |
| GET | `/api/trending` | Query: `category?`, `limit?`. Returns `{ product, score, rising }[]`. `rising: true` means the item is heating up fast, so show a 🔥/"Rising" badge. |
| GET | `/api/recommendations` | Query: `limit?`. Returns `{ product, score, reason }[]`. `reason` is a short human string ("Matches your taste", "Trending now"…). Show it on the card. |
| GET | `/api/me/taste` | What the model has learned: `{ interactions, topCategories[{name,weight}], topTags[...], topBrands[...], typicalPrice }`. Use for a "Your vibe" panel. When `interactions` is 0, show an onboarding state instead. |

## AI: budget cart
`POST /api/ai/budget-cart`

```json
{ "budget": 400, "text": "I urgently need a phone charger and rice, also 2 notebooks, and maybe sneakers" }
```
You can also send structured needs (from a chip/slider UI) instead of or as well as `text`:
```json
{ "budget": 400, "needs": [{ "label": "rice", "urgency": 5, "quantity": 1, "category": "groceries" }] }
```
`urgency`: 1 = nice to have … 5 = needed urgently.

Response:
```ts
{
  understoodNeeds: { label, urgency, quantity, category? }[]; // show back as editable chips
  budget: number; currency: "GHS";
  total: number; remaining: number;
  lines: { need, urgency, product: Product, quantity, lineTotal,
           alternatives: { product: Product, lineTotal }[] }[];   // "swap" options
  unfulfilled: { need, urgency, reason: "no_match" | "over_budget", cheapestOption? }[];
  shortfallForUrgent: number;   // >0: "Add GHS X to cover your urgent items"
  suggestions: { product, price, reason }[];  // optional extras that fit what's left
  summary: string;              // one-line plain-English explanation
}
```
The cart is guaranteed never to exceed `budget`. To **accept** it, `PUT /api/cart` with the chosen lines.

Errors: `400 { error: "invalid_request", issues }` for a bad body; `422 { error: "no_needs_understood" }` when the text couldn't be parsed. Ask the user to rephrase or add chips.

## Cart
| Method | Path | Notes |
|---|---|---|
| GET | `/api/cart` | `{ lines: { product, quantity, lineTotal }[], total, currency }` |
| PUT | `/api/cart` | Body `{ items: { productId, quantity }[] }` **replaces** the cart. Returns the same shape as GET. |

## Not built yet (planned)
Auth/accounts, checkout/payments, orders, persistent storage (pending the database decision).

## Product images
`Product.image` is a path like `/images/p001.webp`. The frontend serves these files from `frontend/public/images/` (800×600 WebP, open-licence photos; attribution is in `frontend/src/data/photoCredits.ts` and on the `/credits` page). When products move to a database, keep `image` either as a path the frontend serves or as an absolute URL, because the UI uses it as-is.
