import { motion } from "framer-motion";
import { Flame, Heart, Plus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { api } from "../lib/api";
import { money } from "../lib/format";
import type { Product } from "../lib/types";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ product, badge, rising, index = 0 }: {
  product: Product;
  /** e.g. the recommendation `reason` */
  badge?: string;
  rising?: boolean;
  index?: number;
}) {
  const { add } = useCart();
  const wish = useWishlist();
  const wished = wish.has(product.id);
  const out = product.stock <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col rounded-[1.75rem] bg-white p-2 shadow-[0_1px_0_rgba(0,0,0,0.04),0_20px_40px_-28px_rgba(11,26,51,0.35)] transition-shadow hover:shadow-[0_30px_60px_-30px_rgba(0,150,190,0.35)]"
    >
      <Link
        to={`/product/${product.id}`}
        onClick={() => api.track(product.id, "click")}
        className="relative block overflow-hidden rounded-[1.35rem]"
      >
        <ProductVisual
          product={product}
          className="aspect-[4/3] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {rising && (
            <span className="bg-night-950/55 ring-1 ring-white/15 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-white">
              <Flame className="h-3 w-3 text-warn" aria-hidden /> Rising
            </span>
          )}
          {badge && (
            <span className="bg-night-950/55 ring-1 ring-white/15 rounded-full px-2.5 py-1 text-[11px] font-medium text-white">{badge}</span>
          )}
        </div>
        <span className="sr-only">View {product.name}</span>
      </Link>

      <button
        type="button"
        onClick={() => wish.toggle(product.id)}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="bg-night-950/55 ring-1 ring-white/15 absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-white transition hover:scale-110"
      >
        <Heart className={`h-4 w-4 ${wished ? "fill-white" : ""}`} aria-hidden />
      </button>

      <div className="flex flex-1 flex-col gap-0.5 px-2 pb-0.5 pt-2.5">
        <div className="flex items-center justify-between text-xs text-brand-900/55">
          <span className="uppercase tracking-[0.14em]">{product.brand}</span>
          <span className="inline-flex items-center gap-1">
            <Star className="h-3 w-3 fill-brand-500 text-brand-500" aria-hidden />
            {product.rating.toFixed(1)}
          </span>
        </div>
        <Link
          to={`/product/${product.id}`}
          onClick={() => api.track(product.id, "click")}
          className="truncate text-[15px] font-medium leading-snug text-ink hover:text-brand-700"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-1.5">
          <span className="text-lg font-semibold tracking-tight">{money(product.price)}</span>
          <button
            type="button"
            disabled={out}
            onClick={() => add(product)}
            aria-label={`Add ${product.name} to cart`}
            className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition hover:bg-brand-400 hover:text-ink active:scale-95 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-[1.75rem] bg-white p-2">
      <div className="skeleton aspect-[4/3] rounded-[1.35rem]" />
      <div className="space-y-2 px-2 pb-1 pt-2.5">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-5 w-1/4 rounded" />
      </div>
    </div>
  );
}
