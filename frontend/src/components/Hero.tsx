import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Flame, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { BeamBorder } from "@/components/ui/border-beam";
import { BrandMarquee } from "./BrandMarquee";
import { HoverBeam } from "./HoverBeam";
import { ProductVisual } from "./ProductVisual";

const ease = [0.16, 1, 0.3, 1] as const;

// Real requests to the AI endpoint, cycled in the preview card.
const DEMOS = [
  { budget: 300, text: "urgently need rice and a phone charger, also 2 notebooks" },
  { budget: 450, text: "need a fan and a bedsheet for my hostel, maybe a desk lamp" },
  { budget: 200, text: "calculator asap, pens, and some noodles" },
];

export function Hero() {
  return (
    <section className="px-3 pt-3 md:px-4 md:pt-4" aria-label="Welcome">
      <div className="frame relative overflow-hidden text-white">
        <div className="relative grid gap-12 px-6 pb-12 pt-28 md:px-14 md:pt-36 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:pb-16">
          <Intro />
          <LivePreview />
        </div>
        <BrandMarquee />
      </div>
    </section>
  );
}

function Intro() {
  const navigate = useNavigate();
  const [budget, setBudget] = useState("");
  const [need, setNeed] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (budget) p.set("budget", budget);
    if (need.trim()) p.set("need", need.trim());
    navigate(`/budget?${p}`);
  };

  return (
    <div>
      <motion.p
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}
        className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-400/10 px-3 py-1.5 text-xs text-brand-200"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
        </span>
        AI shopping assistant · learns as you browse
      </motion.p>

      <h1 className="mt-6 text-[clamp(3.2rem,7.2vw,6.8rem)] font-extralight leading-[0.92] tracking-[-0.035em]">
        <motion.span className="block" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.9, ease }}>
          Shop smarter.
        </motion.span>
        <motion.span className="block" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.9, ease }}>
          Spend <span className="font-light text-brand-400 [text-shadow:0_0_40px_rgb(34_230_255/0.55)]">less.</span>
        </motion.span>
      </h1>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.8 }}
        className="mt-6 max-w-md text-lg font-light text-white/70"
      >
        Tell Orbit your budget and what you need most. It builds the cart, puts the urgent things first, and never goes over.
      </motion.p>

      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8, ease }}
        className="mt-8 flex max-w-xl flex-col gap-2 rounded-[1.75rem] border border-white/10 bg-white/[0.05] p-2 sm:flex-row sm:items-center"
        aria-label="Quick AI cart"
      >
        <label className="flex items-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-3 sm:w-36">
          <span className="font-mono text-sm text-white/50">GH₵</span>
          <input
            inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="300" aria-label="Budget in cedis"
            className="w-full bg-transparent font-mono outline-none placeholder:text-white/30"
          />
        </label>
        <input
          value={need} onChange={(e) => setNeed(e.target.value)} aria-label="What do you need?"
          placeholder="What do you need?"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 outline-none placeholder:text-white/40"
        />
        <HoverBeam className="rounded-full">
          <button type="submit" className="ring-pill inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-400 px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-brand-300">
            <Sparkles className="h-4 w-4" aria-hidden /> Build cart
          </button>
        </HoverBeam>
      </motion.form>

      <motion.ul
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}
        className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60"
      >
        {["Urgent items first", "Never over budget", "Swap any pick"].map((t) => (
          <li key={t} className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 text-brand-400" aria-hidden /> {t}
          </li>
        ))}
      </motion.ul>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-8">
        <Link to="/shop" className="group inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
          or browse the whole store
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </motion.div>
    </div>
  );
}

/** A real budget cart, assembling line by line; cycles through DEMOS. */
function LivePreview() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const demo = DEMOS[i]!;
  const q = useQuery({ queryKey: ["hero-demo", i], queryFn: () => api.budgetCart(demo), staleTime: Infinity });
  const trending = useQuery({ queryKey: ["trending", "hero"], queryFn: () => api.trending(undefined, 2) });

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % DEMOS.length), 7000);
    return () => clearInterval(t);
  }, [paused]);

  const r = q.data;
  const pct = r ? Math.min(100, (r.total / r.budget) * 100) : 0;

  // The beam is paint-heavy, so it only runs while the cart is "assembling"
  // (about 3s after each example loads) or while the card is hovered.
  const [assembling, setAssembling] = useState(true);
  useEffect(() => {
    if (!r) return;
    setAssembling(true);
    const t = setTimeout(() => setAssembling(false), 600 + r.lines.length * 350 + 900);
    return () => clearTimeout(t);
  }, [i, r]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 1, ease }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      className="relative"
    >
      <div className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(closest-side,rgb(34_230_255/0.14),transparent)]" aria-hidden />
      {/* Beam = "AI at work": on while the cart assembles or the card is hovered. */}
      <BeamBorder size="md" colorVariant="ocean" theme="dark" active={assembling || paused} className="rounded-[2rem]">
      <div className="rounded-[2rem] border border-white/10 bg-night-950/75 p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)] md:p-6">
        <div className="flex items-center justify-between">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-brand-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Live AI preview
          </p>
          <div className="flex gap-1.5" role="tablist" aria-label="Examples">
            {DEMOS.map((_, n) => (
              <button
                key={n} type="button" role="tab" aria-selected={n === i} aria-label={`Example ${n + 1}`}
                onClick={() => setI(n)}
                className={`h-1.5 rounded-full transition-all ${n === i ? "w-6 bg-brand-400" : "w-1.5 bg-white/25 hover:bg-white/50"}`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <p className="mt-4 rounded-2xl bg-white/[0.05] px-4 py-3 text-[15px] font-light text-white/85">
              <span className="font-mono text-brand-300">{money(demo.budget)}</span> · "{demo.text}"
            </p>

            <ul className="mt-4 min-h-[13.5rem] space-y-2">
              {q.isLoading && [0, 1, 2].map((n) => <li key={n} className="h-[3.75rem] animate-pulse rounded-2xl bg-white/[0.05]" />)}
              {q.isError && <li className="rounded-2xl bg-white/[0.05] p-4 text-sm text-white/60">Start the backend to see the live preview.</li>}
              {r?.lines.map((l, n) => (
                <motion.li
                  key={l.product.id}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + n * 0.35, duration: 0.5, ease }}
                  className="flex items-center gap-3 rounded-2xl bg-white/[0.05] p-2 pr-4"
                >
                  <ProductVisual product={l.product} size="sm" className="h-11 w-11 shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{l.product.name}</span>
                    <span className="block font-mono text-[11px] text-white/45">for "{l.need}"{l.quantity > 1 ? ` · ×${l.quantity}` : ""}</span>
                  </span>
                  <span className="font-mono text-sm">{money(l.lineTotal)}</span>
                </motion.li>
              ))}
            </ul>

            {r && (
              <div className="mt-4">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-white/60">Budget used</span>
                  <span className="font-mono">
                    {money(r.total)} <span className="text-white/40">/ {money(r.budget)}</span>
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-brand-400 shadow-[0_0_12px_rgb(34_230_255/0.9)]"
                    initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                    transition={{ delay: 0.25 + r.lines.length * 0.35, duration: 0.9, ease }}
                  />
                </div>
                <p className="mt-2 text-xs text-white/50">
                  {r.lines.length} of {r.understoodNeeds.length} needs covered · {money(r.remaining)} left
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      </BeamBorder>

      {trending.data && trending.data.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {trending.data.map((t) => (
            <Link
              key={t.product.id}
              to={`/product/${t.product.id}`}
              onClick={() => api.track(t.product.id, "click")}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2 pr-3 transition hover:border-brand-400/40"
            >
              <ProductVisual product={t.product} size="sm" className="h-10 w-10 shrink-0 rounded-xl" />
              <span className="min-w-0">
                <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.15em] text-warn">
                  <Flame className="h-3 w-3" aria-hidden /> Trending
                </span>
                <span className="block truncate text-sm">{t.product.name}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </motion.div>
  );
}
