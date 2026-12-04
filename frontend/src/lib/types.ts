// Mirrors docs/API.md — keep in sync with the backend contract.
export type Category = "electronics" | "fashion" | "groceries" | "home" | "beauty" | "school" | "health";
export const CATEGORIES: Category[] = ["electronics", "fashion", "groceries", "home", "beauty", "school", "health"];

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  tags: string[];
  price: number;
  currency: string;
  rating: number;
  ratingCount: number;
  stock: number;
  image: string;
  description: string;
}

export type EventType = "view" | "click" | "wishlist" | "add_to_cart" | "purchase";
export type Urgency = 1 | 2 | 3 | 4 | 5;

export interface TrendingItem { product: Product; score: number; rising: boolean }
export interface Recommendation { product: Product; score: number; reason: string }

export interface Taste {
  interactions: number;
  topCategories: { name: string; weight: number }[];
  topTags: { name: string; weight: number }[];
  topBrands: { name: string; weight: number }[];
  typicalPrice: number | null;
}

export interface Need { label: string; urgency: Urgency; quantity: number; category?: Category }

export interface BudgetCartLine {
  need: string;
  urgency: Urgency;
  product: Product;
  quantity: number;
  lineTotal: number;
  alternatives: { product: Product; lineTotal: number }[];
}

export interface BudgetCartResult {
  understoodNeeds: Need[];
  budget: number;
  currency: string;
  total: number;
  remaining: number;
  lines: BudgetCartLine[];
  unfulfilled: { need: string; urgency: Urgency; reason: "no_match" | "over_budget"; cheapestOption?: number }[];
  shortfallForUrgent: number;
  suggestions: { product: Product; price: number; reason: string }[];
  summary: string;
}

export interface Cart {
  lines: { product: Product; quantity: number; lineTotal: number }[];
  total: number;
  currency: string;
}
