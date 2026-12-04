import { useQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Hero } from "../components/Hero";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { Rail, RailItem } from "../components/Rail";
import { ErrorState } from "../components/States";
import { api } from "../lib/api";
import { CATEGORIES, type Category } from "../lib/types";

export function HomePage() {
  const trending = useQuery({ queryKey: ["trending", "home"], queryFn: () => api.trending(undefined, 12) });
  const recs = useQuery({ queryKey: ["recs"], queryFn: () => api.recommendations(12) });

  return (
    <>
      <Hero />
      <main id="main" className="mx-auto max-w-[88rem] px-4 md:px-8">
        <Rail
          eyebrow="Live · learns from every tap"
          title="Trending now"
          action={<Link to="/shop" className="mr-2 text-sm text-brand-700 hover:underline">Shop all</Link>}
        >
          {trending.isError ? (
            <div className="w-full"><ErrorState onRetry={() => trending.refetch()} /></div>
          ) : trending.isLoading ? (
            [0, 1, 2, 3].map((i) => <RailItem key={i}><ProductCardSkeleton /></RailItem>)
          ) : (
            trending.data!.map((t, i) => (
              <RailItem key={t.product.id}>
                <ProductCard product={t.product} rising={t.rising} index={i} />
              </RailItem>
            ))
          )}
        </Rail>

        <Rail eyebrow="Personalised" title="Picked for you">
          {recs.isLoading
            ? [0, 1, 2, 3].map((i) => <RailItem key={i}><ProductCardSkeleton /></RailItem>)
            : recs.data?.map((r, i) => (
                <RailItem key={r.product.id}>
                  <ProductCard product={r.product} badge={r.reason} index={i} />
                </RailItem>
              ))}
        </Rail>

        <Categories />
        <HowItWorks />
      </main>
    </>
  );
}

const CAT_COPY: Record<Category, string> = {
  electronics: "Chargers, audio, laptops",
  fashion: "Sneakers, denim, tees",
  groceries: "Rice, oil, everyday staples",
  home: "Hostel & room essentials",
  beauty: "Skincare that works",
  school: "Notebooks, pens, calculators",
  health: "First aid & hygiene",
};

function Categories() {
  return (
    <section className="py-10" aria-labelledby="cat-h">
      <p className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-brand-600">Explore</p>
      <h2 id="cat-h" className="mb-6 text-3xl font-light tracking-tight md:text-4xl">Shop by category</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {CATEGORIES.map((c, i) => (
          <motion.div
            key={c}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={i === 0 ? "md:col-span-2 md:row-span-2" : ""}
          >
            <Link
              to={`/shop?category=${c}`}
              className={`group relative flex h-full min-h-36 flex-col justify-end overflow-hidden rounded-[1.75rem] p-5 transition ${
                i === 0 ? "frame text-white md:min-h-[19rem]" : "bg-white hover:bg-brand-50"
              }`}
            >
              <span aria-hidden className={`ghost-type absolute -right-2 -top-3 text-7xl capitalize ${i === 0 ? "" : "!text-brand-900/[0.05]"}`}>
                {c.slice(0, 4)}
              </span>
              <span className={`text-2xl capitalize ${i === 0 ? "md:text-4xl font-extralight" : "font-light"}`}>{c}</span>
              <span className={`text-sm ${i === 0 ? "text-white/70" : "text-ink/55"}`}>{CAT_COPY[c]}</span>
              <ArrowRight className="absolute bottom-5 right-5 h-5 w-5 -rotate-45 transition-transform group-hover:rotate-0" aria-hidden />
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const STORY = "Type what you need and your budget. Orbit ranks every need by urgency, finds the best product for each, and fits the most important ones first, never a pesewa over.";

/** Scroll-linked word reveal with a guide line (from the Nuvé reel). */
function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const line = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const words = STORY.split(" ");

  return (
    <section ref={ref} className="relative my-16 grid gap-10 rounded-[2.5rem] bg-white px-6 py-16 md:grid-cols-[1fr_2fr] md:px-14 md:py-24" aria-labelledby="how-h">
      <div className="relative">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-brand-600">How the AI cart works</p>
        <h2 id="how-h" className="text-4xl font-extralight leading-none tracking-tight md:text-6xl">Your money,<br />prioritised.</h2>
        <div className="absolute -bottom-6 left-0 top-28 hidden w-px bg-brand-900/10 md:block">
          <motion.div style={{ height: line }} className="w-px bg-brand-500" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2 md:ml-6">
          {[["Urgent first", Flame], ["Exact budget fit", Sparkles]].map(([label, Icon]) => {
            const I = Icon as typeof Flame;
            return (
              <span key={label as string} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-sm text-brand-800">
                <I className="h-3.5 w-3.5" aria-hidden /> {label as string}
              </span>
            );
          })}
        </div>
      </div>
      <div>
        <p className="text-3xl font-light leading-snug tracking-tight md:text-[2.6rem] md:leading-[1.15]">
          <span className="sr-only">{STORY}</span>
          <span aria-hidden>
            {words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
            ))}
          </span>
        </p>
        <Link to="/budget" className="mt-10 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-medium uppercase tracking-[0.14em] text-white transition hover:bg-brand-700">
          Try it with your budget <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
