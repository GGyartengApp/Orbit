import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Cart, Product } from "../lib/types";

const KEY = ["cart"];

/**
 * The backend only exposes "replace cart" (PUT). These helpers read the
 * current cart, apply a change, PUT the result, and update the cache
 * optimistically so the UI feels instant.
 */
export function useCart() {
  const qc = useQueryClient();
  const cart = useQuery({ queryKey: KEY, queryFn: api.cart });

  const replace = useMutation({
    mutationFn: (items: { productId: string; quantity: number }[]) => api.setCart(items),
    onSuccess: (data) => qc.setQueryData(KEY, data),
    onError: () => qc.invalidateQueries({ queryKey: KEY }),
  });

  const current = (): Cart => qc.getQueryData<Cart>(KEY) ?? { lines: [], total: 0, currency: "GHS" };

  const commit = (lines: Cart["lines"]) => {
    const optimistic: Cart = {
      lines,
      total: +lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2),
      currency: "GHS",
    };
    qc.setQueryData(KEY, optimistic);
    return replace.mutateAsync(lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })));
  };

  const setQty = (product: Product, quantity: number) => {
    const lines = current().lines.filter((l) => l.product.id !== product.id);
    if (quantity > 0) {
      const idx = current().lines.findIndex((l) => l.product.id === product.id);
      const line = { product, quantity, lineTotal: +(product.price * quantity).toFixed(2) };
      lines.splice(idx < 0 ? lines.length : idx, 0, line);
    }
    return commit(lines);
  };

  const add = (product: Product, quantity = 1) => {
    api.track(product.id, "add_to_cart");
    const existing = current().lines.find((l) => l.product.id === product.id);
    return setQty(product, Math.min(99, (existing?.quantity ?? 0) + quantity));
  };

  const count = cart.data?.lines.reduce((s, l) => s + l.quantity, 0) ?? 0;

  return { cart, add, setQty, commit, count, saving: replace.isPending };
}
