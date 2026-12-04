import type { Need, Product } from "../types";
import { relevance } from "./match";

export interface CartLine {
  need: string;
  urgency: Need["urgency"];
  product: Product;
  quantity: number;
  lineTotal: number;
  alternatives: { product: Product; lineTotal: number }[];
}
export interface Unfulfilled {
  need: string;
  urgency: Need["urgency"];
  reason: "no_match" | "over_budget";
  cheapestOption?: number;
}
export interface BudgetCartResult {
  budget: number;
  currency: string;
  total: number;
  remaining: number;
  lines: CartLine[];
  unfulfilled: Unfulfilled[];
  /** Extra money needed to also cover every dropped urgency>=4 need. */
  shortfallForUrgent: number;
  suggestions: { product: Product; price: number; reason: string }[];
  summary: string;
}

interface Option {
  product: Product;
  cost: number; // minor units, price * qty
  value: number;
}

const MIN_RELEVANCE = 0.34;
const RELATIVE_RELEVANCE = 0.7;
const MAX_OPTIONS = 6;
const MAX_UNITS = 4000; // DP resolution: budget split into at most this many steps
const toMinor = (x: number) => Math.round(x * 100);
const fromMinor = (x: number) => x / 100;
/** Each urgency level is worth 3x the one below it. */
const urgencyWeight = (u: number) => Math.pow(3, u - 1);

/**
 * Builds the best cart for a budget.
 *
 * Model: multiple-choice knapsack. Each need is a group; pick at most one
 * product per group (or skip the need). Maximise
 *     sum urgencyWeight(need) * (0.5 + 0.5 * fit(product))
 * subject to sum(price * qty) <= budget.
 * Solved exactly with DP over the budget. Prices are rounded UP to the DP step,
 * so the cart can never exceed the budget.
 */
export function buildBudgetCart(args: {
  budget: number;
  needs: Need[];
  products: Product[];
  /** 0..1 personal affinity from the ML profile */
  affinity?: (p: Product) => number;
  /** ranked recommendations used to suggest fillers for leftover budget */
  fillers?: Product[];
  currency?: string;
}): BudgetCartResult {
  const { needs, products } = args;
  const aff = args.affinity ?? (() => 0);
  const currency = args.currency ?? "GHS";
  const budgetMinor = toMinor(args.budget);
  const step = Math.max(1, Math.ceil(budgetMinor / MAX_UNITS));
  const B = Math.floor(budgetMinor / step);

  const groups: Option[][] = needs.map((n) => {
    const scored = products
      .filter((p) => p.stock >= n.quantity)
      .map((p) => ({ p, rel: relevance(n, p) }))
      .filter((x) => x.rel >= MIN_RELEVANCE);
    // Only offer products that are about as relevant as the best match, so an
    // unaffordable "laptop" never silently becomes a laptop *bag*.
    const best = Math.max(0, ...scored.map((x) => x.rel));
    return scored
      .filter((x) => x.rel >= best * RELATIVE_RELEVANCE)
      .map(({ p, rel }) => {
        const quality = (p.rating / 5) * Math.min(1, Math.log10(p.ratingCount + 1) / 3);
        const fit = 0.55 * rel + 0.3 * quality + 0.15 * aff(p);
        return {
          product: p,
          cost: toMinor(p.price) * n.quantity,
          value: urgencyWeight(n.urgency) * (0.5 + 0.5 * fit),
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, MAX_OPTIONS);
  });

  // dp[i][b] = best value using the first i needs within b budget units.
  // pick[i][b] = option chosen for need i at budget b, or -1 for "skip".
  const n = needs.length;
  const dp: Float64Array[] = [new Float64Array(B + 1)];
  const pick: Int8Array[] = [];
  for (let i = 0; i < n; i++) {
    const prev = dp[i]!;
    const cur = new Float64Array(prev); // default: skip need i
    const ch = new Int8Array(B + 1).fill(-1);
    groups[i]!.forEach((o, k) => {
      const units = Math.ceil(o.cost / step);
      for (let b = units; b <= B; b++) {
        const v = prev[b - units]! + o.value;
        if (v > cur[b]! + 1e-12) {
          cur[b] = v;
          ch[b] = k;
        }
      }
    });
    dp.push(cur);
    pick.push(ch);
  }

  const chosen: (Option | null)[] = new Array(n).fill(null);
  let b = B;
  for (let i = n - 1; i >= 0; i--) {
    const k = pick[i]![b]!;
    if (k >= 0) {
      const o = groups[i]![k]!;
      chosen[i] = o;
      b -= Math.ceil(o.cost / step);
    }
  }

  const lines: CartLine[] = [];
  const unfulfilled: Unfulfilled[] = [];
  let totalMinor = 0;
  needs.forEach((need, i) => {
    const o = chosen[i];
    const opts = groups[i]!;
    if (o) {
      totalMinor += o.cost;
      lines.push({
        need: need.label,
        urgency: need.urgency,
        product: o.product,
        quantity: need.quantity,
        lineTotal: fromMinor(o.cost),
        alternatives: opts
          .filter((x) => x !== o)
          .slice(0, 3)
          .map((x) => ({ product: x.product, lineTotal: fromMinor(x.cost) })),
      });
    } else if (opts.length === 0) {
      unfulfilled.push({ need: need.label, urgency: need.urgency, reason: "no_match" });
    } else {
      const cheapest = Math.min(...opts.map((x) => x.cost));
      unfulfilled.push({
        need: need.label,
        urgency: need.urgency,
        reason: "over_budget",
        cheapestOption: fromMinor(cheapest),
      });
    }
  });

  let urgentExtra = 0;
  for (const u of unfulfilled) {
    if (u.urgency >= 4 && u.cheapestOption !== undefined) urgentExtra += toMinor(u.cheapestOption);
  }
  const shortfall = urgentExtra > 0 ? Math.max(0, totalMinor + urgentExtra - budgetMinor) : 0;

  const remainingMinor = budgetMinor - totalMinor;
  const inCart = new Set(lines.map((l) => l.product.id));
  const suggestions: BudgetCartResult["suggestions"] = [];
  let left = remainingMinor;
  for (const p of args.fillers ?? []) {
    if (suggestions.length >= 3) break;
    const c = toMinor(p.price);
    if (inCart.has(p.id) || p.stock <= 0 || c > left) continue;
    suggestions.push({ product: p, price: p.price, reason: "Fits your remaining budget" });
    left -= c;
  }

  const fmt = (x: number) => `${currency} ${fromMinor(x).toFixed(2)}`;
  const parts = [
    `Covered ${lines.length} of ${needs.length} needs for ${fmt(totalMinor)}, leaving ${fmt(remainingMinor)}.`,
  ];
  const urgentMissed = unfulfilled.filter((u) => u.urgency >= 4);
  if (urgentMissed.length) {
    parts.push(
      `Couldn't fit urgent: ${urgentMissed.map((u) => u.need).join(", ")}` +
        (shortfall > 0 ? ` (about ${fmt(shortfall)} more would cover them).` : "."),
    );
  }

  return {
    budget: args.budget,
    currency,
    total: fromMinor(totalMinor),
    remaining: fromMinor(remainingMinor),
    lines,
    unfulfilled,
    shortfallForUrgent: fromMinor(shortfall),
    suggestions,
    summary: parts.join(" "),
  };
}
