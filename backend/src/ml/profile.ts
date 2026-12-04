import type { Product, UserEvent } from "../types";
import { EVENT_WEIGHT, PROFILE_HALF_LIFE, decay } from "./weights";

/** Learned taste: decayed affinity over tags, categories, brands, + price band. */
export interface UserProfile {
  tags: Map<string, number>;
  categories: Map<string, number>;
  brands: Map<string, number>;
  /** weighted mean of log(price) of items the user engaged with */
  logPriceMean: number | null;
  interactions: number;
}

export function buildProfile(
  events: UserEvent[],
  byId: Map<string, Product>,
  now = Date.now(),
): UserProfile {
  const prof: UserProfile = {
    tags: new Map(), categories: new Map(), brands: new Map(),
    logPriceMean: null, interactions: 0,
  };
  let wSum = 0, lpSum = 0;
  const bump = (m: Map<string, number>, k: string, w: number) =>
    m.set(k, (m.get(k) ?? 0) + w);

  for (const e of events) {
    const p = byId.get(e.productId);
    if (!p) continue;
    const w = EVENT_WEIGHT[e.type] * decay(now - e.at, PROFILE_HALF_LIFE);
    for (const t of p.tags) bump(prof.tags, t, w);
    bump(prof.categories, p.category, w);
    bump(prof.brands, p.brand, w);
    lpSum += Math.log(p.price + 1) * w;
    wSum += w;
    prof.interactions++;
  }
  if (wSum > 0) prof.logPriceMean = lpSum / wSum;
  return prof;
}

const norm = (m: Map<string, number>) => {
  let max = 0;
  for (const v of m.values()) max = Math.max(max, v);
  return (k: string) => (max > 0 ? (m.get(k) ?? 0) / max : 0);
};

/** 0..1 how much this user is likely to like `p`. 0 for cold-start users. */
export function affinity(prof: UserProfile, p: Product): number {
  if (prof.interactions === 0) return 0;
  const tag = norm(prof.tags), cat = norm(prof.categories), brand = norm(prof.brands);
  const tagScore = p.tags.length ? p.tags.reduce((s, t) => s + tag(t), 0) / p.tags.length : 0;
  let priceFit = 0.5;
  if (prof.logPriceMean !== null) {
    priceFit = Math.exp(-Math.pow(Math.log(p.price + 1) - prof.logPriceMean, 2) / 2);
  }
  return 0.5 * tagScore + 0.25 * cat(p.category) + 0.1 * brand(p.brand) + 0.15 * priceFit;
}
