import { useSyncExternalStore } from "react";
import { api } from "../lib/api";

// Wishlist lives client-side (no backend endpoint yet); adding one still
// sends a `wishlist` event so the ML profile learns from it.
const KEY = "orbit.wishlist";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

const read = (): string[] => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    cache = [];
  }
  return cache!;
};

const write = (ids: string[]) => {
  cache = ids;
  localStorage.setItem(KEY, JSON.stringify(ids));
  listeners.forEach((l) => l());
};

export function useWishlist() {
  const ids = useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    read,
  );
  const has = (id: string) => ids.includes(id);
  const toggle = (id: string) => {
    if (has(id)) write(ids.filter((x) => x !== id));
    else {
      write([...ids, id]);
      api.track(id, "wishlist");
    }
  };
  return { ids, has, toggle };
}
