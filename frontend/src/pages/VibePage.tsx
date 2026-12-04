import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Compass, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { EmptyState, ErrorState, PageShell } from "../components/States";
import { api } from "../lib/api";
import { money } from "../lib/format";

const ease = [0.16, 1, 0.3, 1] as const;

/** Shows what the ML profile has learned about this shopper. */
export function VibePage() {
  const taste = useQuery({ queryKey: ["taste"], queryFn: api.taste, refetchOnMount: "always" });
  const recs = useQuery({ queryKey: ["recs", "vibe"], queryFn: () => api.recommendations(8), refetchOnMount: "always" });
  const t = taste.data;

  return (
    <PageShell
      eyebrow="Your vibe"
      title={<>What Orbit<br />has learned</>}
      intro="Everything you view, save, add and buy shapes this. Older activity fades, so it keeps up as your taste changes."
    >
      {taste.isError ? (
        <ErrorState onRetry={() => taste.refetch()} />
      ) : taste.isLoading ? (
        <div className="skeleton h-80 rounded-[2.5rem]" />
      ) : t!.interactions === 0 ? (
        <EmptyState icon={<Compass className="h-6 w-6" aria-hidden />} title="Orbit doesn't know you yet">
          <p className="max-w-md text-ink/60">Open a few products, save the ones you like, or add something to your cart. Your vibe shows up here as you browse.</p>
          <Link to="/shop" className="mt-2 rounded-full bg-ink px-6 py-3 text-sm text-white hover:bg-brand-700">Start browsing</Link>
        </EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <section className="frame relative overflow-hidden p-8 text-white md:p-10" aria-labelledby="cats-h">
            <p aria-hidden className="ghost-type pointer-events-none absolute -right-4 bottom-0 text-[9rem] capitalize leading-none">{t!.topCategories[0]?.name}</p>
            <h2 id="cats-h" className="font-mono text-xs uppercase tracking-[0.2em] text-white/70">Top categories</h2>
            <ul className="relative mt-6 space-y-5">
              {t!.topCategories.map((c, i) => {
                const max = t!.topCategories[0]!.weight || 1;
                return (
                  <li key={c.name}>
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className={`capitalize ${i === 0 ? "text-4xl font-extralight" : "text-2xl font-light"}`}>{c.name}</span>
                      <span className="font-mono text-sm text-white/70">{Math.round((c.weight / max) * 100)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                      <motion.div className="h-full rounded-full bg-brand-400 shadow-[0_0_12px_rgb(34_230_255/0.8)]" initial={{ width: 0 }} animate={{ width: `${(c.weight / max) * 100}%` }} transition={{ delay: 0.2 + i * 0.12, duration: 1, ease }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <dl className="relative mt-10 grid grid-cols-2 gap-4">
              <div className="glass rounded-2xl p-4">
                <dt className="text-xs text-white/70">Signals learned from</dt>
                <dd className="mt-1 font-mono text-2xl">{t!.interactions}</dd>
              </div>
              <div className="glass rounded-2xl p-4">
                <dt className="text-xs text-white/70">Your usual price</dt>
                <dd className="mt-1 font-mono text-2xl">{t!.typicalPrice !== null ? money(Math.round(t!.typicalPrice)) : "—"}</dd>
              </div>
            </dl>
          </section>

          <div className="grid gap-4">
            <section className="rounded-[2.5rem] bg-white p-8" aria-labelledby="tags-h">
              <h2 id="tags-h" className="font-mono text-xs uppercase tracking-[0.2em] text-brand-600">Things you keep coming back to</h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {t!.topTags.map((tag, i) => {
                  const max = t!.topTags[0]!.weight || 1;
                  const w = tag.weight / max;
                  return (
                    <motion.li key={tag.name} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05, ease }}>
                      <Link to={`/shop?q=${encodeURIComponent(tag.name)}`}
                        className="inline-block rounded-full px-4 py-2 transition hover:scale-105"
                        style={{ fontSize: `${0.85 + w * 0.6}rem`, background: `rgb(0 196 224 / ${0.08 + w * 0.22})`, color: w > 0.6 ? "#0b4d61" : "#050a14" }}>
                        #{tag.name}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </section>
            <section className="rounded-[2.5rem] bg-white p-8" aria-labelledby="brands-h">
              <h2 id="brands-h" className="font-mono text-xs uppercase tracking-[0.2em] text-brand-600">Favourite brands</h2>
              <ol className="mt-4 space-y-2">
                {t!.topBrands.map((b, i) => (
                  <li key={b.name} className="flex items-center gap-4 text-2xl font-light">
                    <span className="font-mono text-sm text-ink/40">0{i + 1}</span>{b.name}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      )}

      <section className="mt-16" aria-labelledby="recs-h">
        <div className="mb-6 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand-600" aria-hidden />
          <h2 id="recs-h" className="text-3xl font-light tracking-tight">Because of your vibe</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {recs.isLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : recs.data?.map((r, i) => <ProductCard key={r.product.id} product={r.product} badge={r.reason} index={i} />)}
        </div>
      </section>
    </PageShell>
  );
}
