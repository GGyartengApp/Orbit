import type {
  BudgetCartResult, Cart, Category, EventType, Need, Product, Recommendation, Taste, TrendingItem,
} from "./types";

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:4000";
const KEY = "orbit.uid";

/** Stable anonymous id; the backend's ML personalisation keys off it. */
export function userId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export class ApiError extends Error {
  constructor(public status: number, public body: unknown) {
    super(`API ${status}`);
  }
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { "content-type": "application/json", "x-user-id": userId(), ...init?.headers },
  });
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}

const qs = (o: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export type SortKey = "relevance" | "price_asc" | "price_desc" | "rating";
export interface ProductQuery {
  category?: Category; q?: string; sort?: SortKey; minPrice?: number; maxPrice?: number; limit?: number; offset?: number;
}

export const api = {
  products: (q: ProductQuery = {}) =>
    req<{ total: number; items: Product[] }>(`/api/products${qs({ ...q })}`),
  product: (id: string) => req<Product>(`/api/products/${encodeURIComponent(id)}`),
  similar: (id: string) => req<Product[]>(`/api/products/${encodeURIComponent(id)}/similar`),
  trending: (category?: Category, limit = 12) => req<TrendingItem[]>(`/api/trending${qs({ category, limit })}`),
  recommendations: (limit = 12) => req<Recommendation[]>(`/api/recommendations${qs({ limit })}`),
  taste: () => req<Taste>("/api/me/taste"),
  budgetCart: (body: { budget: number; text?: string; needs?: Need[] }) =>
    req<BudgetCartResult>("/api/ai/budget-cart", { method: "POST", body: JSON.stringify(body) }),
  cart: () => req<Cart>("/api/cart"),
  setCart: (items: { productId: string; quantity: number }[]) =>
    req<Cart>("/api/cart", { method: "PUT", body: JSON.stringify({ items }) }),
  /** Fire-and-forget: never block or break the UI on tracking. */
  track: (productId: string, type: EventType) => {
    req("/api/events", { method: "POST", body: JSON.stringify({ productId, type }) }).catch(() => {});
  },
};
