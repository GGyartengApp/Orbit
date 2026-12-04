import type { Product, UserEvent } from "../types";
import { affinity, type UserProfile } from "./profile";
import { computeTrending } from "./trending";

export interface Recommendation { product: Product; score: number; reason: string }

/**
 * Blend: personal affinity (learned) + trending (social proof) + exploration.
 * Cold-start users (no history) fall back to pure trending.
 * Products the user already bought are excluded.
 */
export function recommend(opts: {
  products: Product[];
  allEvents: UserEvent[];
  userEvents: UserEvent[];
  profile: UserProfile;
  limit: number;
  now?: number;
  /** deterministic exploration noise for tests; defaults to Math.random */
  rand?: () => number;
}): Recommendation[] {
  const { products, allEvents, userEvents, profile, limit } = opts;
  const now = opts.now ?? Date.now();
  const rand = opts.rand ?? Math.random;
  const bought = new Set(userEvents.filter((e) => e.type === "purchase").map((e) => e.productId));

  const trend = computeTrending(products, allEvents, now);
  const maxT = Math.max(1e-9, ...trend.map((t) => t.score));
  const trendOf = new Map(trend.map((t) => [t.product.id, t.score / maxT]));
  const cold = profile.interactions === 0;

  const out: Recommendation[] = [];
  for (const p of products) {
    if (bought.has(p.id) || p.stock <= 0) continue;
    const a = affinity(profile, p);
    const t = trendOf.get(p.id) ?? 0;
    const explore = rand() * 0.05;
    const score = cold ? t + explore : 0.6 * a + 0.35 * t + explore;
    const reason = cold ? "Trending now"
      : a >= t ? "Matches your taste" : "Popular with shoppers like you";
    out.push({ product: p, score, reason });
  }
  return out.sort((x, y) => y.score - x.score).slice(0, limit);
}

/** Content-based "similar items" via weighted tag Jaccard + same category. */
export function similarTo(target: Product, products: Product[], limit: number) {
  const a = new Set(target.tags);
  return products
    .filter((p) => p.id !== target.id)
    .map((p) => {
      const inter = p.tags.filter((t) => a.has(t)).length;
      const union = new Set([...a, ...p.tags]).size;
      const score = inter / union + (p.category === target.category ? 0.15 : 0);
      return { product: p, score };
    })
    .filter((x) => x.score > 0.1)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
}
