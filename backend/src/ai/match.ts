import type { Need, Product } from "../types";

const stem = (w: string) => w.toLowerCase().replace(/(es|s)$/, "");
const tokens = (s: string) =>
  s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1).map(stem);

/**
 * 0..1 relevance of a product to a need (keyword overlap on tags/name/category).
 * tags[0] is the product's primary noun ("laptop" for a laptop, "bag" for a
 * laptop bag), so a primary-tag hit counts fully and other tags count less.
 */
export function relevance(need: Need, p: Product): number {
  if (need.category && p.category !== need.category) return 0;
  const q = tokens(need.label);
  if (q.length === 0) return need.category ? 0.5 : 0;
  const name = new Set(tokens(p.name));
  const primary = p.tags[0] ? stem(p.tags[0]) : "";
  const tags = new Set(p.tags.map(stem));
  const cat = stem(p.category);
  let hit = 0;
  for (const w of q) {
    if (w === primary) hit += 1;
    else if (tags.has(w)) hit += 0.6;
    else if (name.has(w)) hit += 0.5;
    else if (w === cat) hit += 0.5;
  }
  return Math.min(1, hit / q.length);
}
