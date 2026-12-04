import type { EventType } from "../types";

/** How strongly each interaction signals interest. */
export const EVENT_WEIGHT: Record<EventType, number> = {
  view: 1,
  click: 2,
  wishlist: 4,
  add_to_cart: 6,
  purchase: 10,
};

export const DAY = 86_400_000;
/** Trending memory: interest halves every 2 days. */
export const TRENDING_HALF_LIFE = 2 * DAY;
/** User taste memory: halves every 14 days (tastes drift slowly). */
export const PROFILE_HALF_LIFE = 14 * DAY;

export const decay = (ageMs: number, halfLife: number) =>
  Math.pow(0.5, Math.max(0, ageMs) / halfLife);
