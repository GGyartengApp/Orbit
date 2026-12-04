import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Heart, Minus, PackageCheck, Plus, ShoppingBag, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { ProductVisual } from "../components/ProductVisual";
import { Rail, RailItem } from "../components/Rail";
import { ErrorState } from "../components/States";
import { useCart } from "../hooks/useCart";
import { usePointerTilt } from "../hooks/usePointerTilt";
import { useWishlist } from "../hooks/useWishlist";
import { PHOTO_CREDITS } from "../data/photoCredits";
import { ApiError, api } from "../lib/api";
import { compact, money } from "../lib/format";

export function ProductPage() {
  const { id = "" } = useParams();
  const product = useQuery({ queryKey: ["product", id], queryFn: () => api.product(id) });
  const similar = useQuery({ queryKey: ["similar", id], queryFn: () => api.similar(id), enabled: product.isSuccess });
  const { add } = useCart();
  const wish = useWishlist();
  const tilt = usePointerTilt(8);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // One `view` event per product page open — this is what the ML learns from.
  useEffect(() => {
    if (product.isSuccess) api.track(id, "view");
  }, [id, product.isSuccess]);
  useEffect(() => { setQty(1); setAdded(false); }, [id]);

  if (product.isError) {
    const notFound = product.error instanceof ApiError && product.error.status === 404;
    return (
      <main id="main" className="mx-auto max-w-3xl px-4 pb-24 pt-32">
        {notFound ? (
          <div className="text-center">
            <h1 className="text-4xl font-extralight">That product isn't here</h1>
            <Link to="/shop" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-white">Back to the shop</Link>
          </div>
        ) : <ErrorState onRetry={() => product.refetch()} />}
      </main>
    );
  }

  const p = product.data;
  const lowStock = p && p.stock > 0 && p.stock <= 15;

  return (
    <main id="main" className="mx-auto max-w-[88rem] px-4 pb-24 pt-24 md:px-8 md:pt-28">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-2 text-sm text-ink/60 hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Shop
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div style={{ perspective: 1200 }} {...tilt.handlers}>
          <motion.div style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }} className="relative">
            {p ? (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                <ProductVisual product={p} size="lg" className="aspect-[4/3] rounded-[2.5rem]" />
              </motion.div>
            ) : (
              <div className="skeleton aspect-[4/3] rounded-[2.5rem]" />
            )}
          </motion.div>
          {p && <PhotoCredit id={p.id} />}
        </div>

        <div className="flex flex-col">
          {p ? (
            <>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-600">
                <Link to={`/shop?category=${p.category}`} className="hover:underline">{p.category}</Link> · {p.brand}
              </p>
              <h1 className="mt-3 text-4xl font-extralight leading-[1.02] tracking-tight md:text-6xl">{p.name}</h1>
              <div className="mt-4 flex items-center gap-3 text-sm text-ink/60">
                <span className="inline-flex items-center gap-1 text-ink">
                  <Star className="h-4 w-4 fill-brand-500 text-brand-500" aria-hidden /> {p.rating.toFixed(1)}
                </span>
                <span>{compact(p.ratingCount)} ratings</span>
              </div>
              <p className="mt-8 text-5xl font-light tracking-tight">{money(p.price)}</p>
              <p className="mt-6 max-w-lg text-lg text-ink/70">{p.description}</p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">
                {p.tags.map((t) => (
                  <li key={t}><Link to={`/shop?q=${encodeURIComponent(t)}`} className="rounded-full bg-white px-3 py-1.5 text-sm text-ink/70 hover:bg-brand-50">#{t}</Link></li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-full bg-white p-1">
                  <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper disabled:opacity-30">
                    <Minus className="h-4 w-4" aria-hidden />
                  </button>
                  <span className="w-8 text-center font-mono" aria-live="polite" aria-label={`Quantity ${qty}`}>{qty}</span>
                  <button type="button" aria-label="Increase quantity" disabled={qty >= Math.min(99, p.stock)} onClick={() => setQty(qty + 1)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper disabled:opacity-30">
                    <Plus className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <button
                  type="button" disabled={p.stock <= 0}
                  onClick={async () => { await add(p, qty); setAdded(true); setTimeout(() => setAdded(false), 1800); }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-sm font-medium uppercase tracking-[0.14em] text-white transition hover:bg-brand-700 disabled:opacity-40 sm:flex-none"
                >
                  {added ? <Check className="h-4 w-4" aria-hidden /> : <ShoppingBag className="h-4 w-4" aria-hidden />}
                  {p.stock <= 0 ? "Out of stock" : added ? "Added" : "Add to cart"}
                </button>
                <button type="button" onClick={() => wish.toggle(p.id)} aria-pressed={wish.has(p.id)} aria-label="Save to wishlist"
                  className="grid h-[52px] w-[52px] place-items-center rounded-full bg-white transition hover:bg-brand-50">
                  <Heart className={`h-5 w-5 ${wish.has(p.id) ? "fill-brand-600 text-brand-600" : ""}`} aria-hidden />
                </button>
              </div>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink/60">
                <PackageCheck className="h-4 w-4" aria-hidden />
                {p.stock <= 0 ? "Out of stock" : lowStock ? `Only ${p.stock} left` : "In stock"}
              </p>
            </>
          ) : (
            <div className="space-y-4">
              <div className="skeleton h-4 w-40 rounded" />
              <div className="skeleton h-16 w-full rounded-2xl" />
              <div className="skeleton h-12 w-48 rounded-2xl" />
            </div>
          )}
        </div>
      </div>

      {similar.data && similar.data.length > 0 && (
        <Rail eyebrow="Similar" title="You may also like">
          {similar.data.map((s, i) => <RailItem key={s.id}><ProductCard product={s} index={i} /></RailItem>)}
        </Rail>
      )}
    </main>
  );
}

/** Licence attribution for the product photo (required for CC BY / BY-SA). */
function PhotoCredit({ id }: { id: string }) {
  const c = PHOTO_CREDITS[id];
  if (!c) return null;
  return (
    <p className="mt-3 px-2 text-xs text-ink/45">
      Photo{c.creator ? <> by {c.creator}</> : null}
      {c.source && (
        <> · <a href={c.source} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">source</a></>
      )}{" "}
      ·{" "}
      {c.licenseUrl ? (
        <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline-offset-2 hover:underline">{c.license}</a>
      ) : c.license}
      {c.attributionRequired && " · cropped & resized"}
    </p>
  );
}
