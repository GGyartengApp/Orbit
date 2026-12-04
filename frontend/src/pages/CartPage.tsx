import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ProductVisual } from "../components/ProductVisual";
import { EmptyState, ErrorState, PageShell } from "../components/States";
import { useCart } from "../hooks/useCart";
import { api } from "../lib/api";
import { money } from "../lib/format";

export function CartPage() {
  const { cart, setQty, commit, count } = useCart();
  const [placed, setPlaced] = useState(false);

  // Checkout/payments aren't built yet. This demo "place order" sends
  // `purchase` events (the strongest ML signal) and clears the cart.
  const placeOrder = async () => {
    for (const l of cart.data?.lines ?? []) api.track(l.product.id, "purchase");
    await commit([]);
    setPlaced(true);
  };

  if (cart.isError) return <PageShell eyebrow="Cart" title="Your cart"><ErrorState onRetry={() => cart.refetch()} /></PageShell>;

  const lines = cart.data?.lines ?? [];

  return (
    <PageShell eyebrow={`Cart · ${count} item${count === 1 ? "" : "s"}`} title="Your cart">
      {placed ? (
        <EmptyState icon={<Sparkles className="h-6 w-6" aria-hidden />} title="Order placed (demo)">
          <p className="max-w-sm text-ink/60">Payments aren't connected yet. Orbit has learned from this order, so check <Link to="/vibe" className="text-brand-700 underline">your vibe</Link>.</p>
          <Link to="/shop" className="mt-2 rounded-full bg-ink px-6 py-3 text-sm text-white hover:bg-brand-700">Keep shopping</Link>
        </EmptyState>
      ) : cart.isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-28 rounded-[1.75rem]" />)}</div>
      ) : lines.length === 0 ? (
        <EmptyState icon={<ShoppingBag className="h-6 w-6" aria-hidden />} title="Your cart is empty">
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Link to="/budget" className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm text-white hover:bg-brand-700">
              <Sparkles className="h-4 w-4" aria-hidden /> Let AI build one
            </Link>
            <Link to="/shop" className="rounded-full bg-ink px-6 py-3 text-sm text-white hover:bg-brand-800">Browse the shop</Link>
          </div>
        </EmptyState>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.li key={l.product.id} layout exit={{ opacity: 0, x: -40 }} className="flex items-center gap-4 rounded-[1.75rem] bg-white p-3">
                  <Link to={`/product/${l.product.id}`} className="shrink-0">
                    <ProductVisual product={l.product} size="sm" className="h-24 w-24 rounded-2xl" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-[0.14em] text-ink/50">{l.product.brand}</p>
                    <Link to={`/product/${l.product.id}`} className="block truncate text-lg hover:text-brand-700">{l.product.name}</Link>
                    <p className="text-sm text-ink/55">{money(l.product.price)} each</p>
                  </div>
                  <div className="flex items-center rounded-full bg-paper">
                    <button type="button" aria-label={`Fewer ${l.product.name}`} onClick={() => setQty(l.product, l.quantity - 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white">
                      <Minus className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    <span className="w-7 text-center font-mono text-sm">{l.quantity}</span>
                    <button type="button" aria-label={`More ${l.product.name}`} disabled={l.quantity >= Math.min(99, l.product.stock)} onClick={() => setQty(l.product, l.quantity + 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white disabled:opacity-30">
                      <Plus className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                  <p className="hidden w-24 text-right text-lg font-semibold sm:block">{money(l.lineTotal)}</p>
                  <button type="button" aria-label={`Remove ${l.product.name}`} onClick={() => setQty(l.product, 0)} className="grid h-10 w-10 place-items-center rounded-full text-ink/50 hover:bg-paper hover:text-ink">
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <aside className="frame h-fit overflow-hidden p-6 text-white lg:sticky lg:top-6" aria-label="Order summary">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/70">Total</p>
            <p className="mt-2 text-5xl font-extralight tracking-tight">{money(cart.data!.total)}</p>
            <p className="mt-1 text-white/70">{count} item{count === 1 ? "" : "s"}</p>
            <button type="button" onClick={placeOrder}
              className="ring-pill mt-6 w-full rounded-full bg-brand-400 px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-ink transition hover:bg-brand-300">
              Place order (demo)
            </button>
            <p className="mt-3 text-center text-xs text-white/60">Payments aren't connected yet.</p>
          </aside>
        </div>
      )}
    </PageShell>
  );
}
