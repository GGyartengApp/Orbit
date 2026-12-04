import type { Product, UserEvent } from "../types";
import { DAY, EVENT_WEIGHT, TRENDING_HALF_LIFE, decay } from "./weights";

export interface TrendingItem { product: Product; score: number; velocity: number }

/**
 * Trending = time-decayed engagement + velocity.
 *  - decayed: sum(eventWeight * 0.5^(age/halfLife))   -> "what is hot now"
 *  - velocity: last-24h engagement vs. prior-6-day daily average -> "what is heating up"
 * Distinct-user weighting stops one user spamming views from faking a trend
 * (each user's contribution to a product is capped via sqrt).
 */
export function computeTrending(
  products: Product[],
  events: UserEvent[],
  now = Date.now(),
  category?: string,
): TrendingItem[] {
  // product -> user -> accumulated weight, per signal. Every signal is summed
  // as sum_over_users(sqrt(weight)) so no single user can dominate.
  type Acc = Map<string, Map<string, number>>;
  const decayed: Acc = new Map(), recent: Acc = new Map(), prior: Acc = new Map();
  const add = (acc: Acc, pid: string, uid: string, w: number) => {
    const users = acc.get(pid) ?? new Map<string, number>();
    users.set(uid, (users.get(uid) ?? 0) + w);
    acc.set(pid, users);
  };
  const total = (acc: Acc, pid: string) => {
    let s = 0;
    for (const w of acc.get(pid)?.values() ?? []) s += Math.sqrt(w);
    return s;
  };

  for (const e of events) {
    const age = now - e.at;
    const raw = EVENT_WEIGHT[e.type];
    add(decayed, e.productId, e.userId, raw * decay(age, TRENDING_HALF_LIFE));
    if (age <= DAY) add(recent, e.productId, e.userId, raw);
    else if (age <= 7 * DAY) add(prior, e.productId, e.userId, raw);
  }

  const items: TrendingItem[] = [];
  for (const p of products) {
    if (category && p.category !== category) continue;
    const engagement = total(decayed, p.id);
    const baseline = total(prior, p.id) / 6;
    const r = total(recent, p.id);
    const velocity = (r - baseline) / (baseline + 5); // smoothed, can be negative
    // small quality prior so cold-start items still rank sensibly
    const prior_ = (p.rating / 5) * Math.log10(p.ratingCount + 10) * 0.2;
    const score = engagement + Math.max(0, velocity) * 2 + prior_;
    items.push({ product: p, score, velocity });
  }
  return items.sort((a, b) => b.score - a.score);
}
