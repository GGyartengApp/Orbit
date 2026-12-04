import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle, ArrowRight, Check, Loader2, Minus, Plus, RefreshCw, Repeat2, Sparkles, X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BeamBorder } from "@/components/ui/border-beam";
import { HoverBeam } from "../components/HoverBeam";
import { ProductVisual } from "../components/ProductVisual";
import { ErrorState } from "../components/States";
import { useCart } from "../hooks/useCart";
import { ApiError, api } from "../lib/api";
import { URGENCY_LABEL, money } from "../lib/format";
import type { BudgetCartLine, BudgetCartResult, Need, Product, Urgency } from "../lib/types";

const EXAMPLES = [
  "I urgently need a phone charger and rice, also 2 notebooks, and maybe sneakers",
  "Moving into my hostel: need a fan, bedsheet and kettle, maybe a desk lamp",
  "Exam week: calculator asap, pens, and some noodles",
];
const PRESETS = [150, 300, 500, 1000];
const ease = [0.16, 1, 0.3, 1] as const;

export function BudgetPage() {
  const [params] = useSearchParams();
  const [budget, setBudget] = useState(params.get("budget") ?? "");
  const [text, setText] = useState(params.get("need") ?? "");
  const [needs, setNeeds] = useState<Need[] | null>(null);
  const [result, setResult] = useState<BudgetCartResult | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const plan = useMutation({
    mutationFn: api.budgetCart,
    onSuccess: (r) => {
      setResult(r);
      setNeeds(r.understoodNeeds);
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    },
  });

  const budgetNum = Number(budget);
  const budgetOk = Number.isFinite(budgetNum) && budgetNum > 0;

  const submitText = (e?: FormEvent) => {
    e?.preventDefault();
    if (budgetOk && text.trim()) plan.mutate({ budget: budgetNum, text: text.trim() });
  };
  const replan = (nextNeeds = needs, nextBudget = budgetNum) => {
    if (nextNeeds?.length && nextBudget > 0) plan.mutate({ budget: nextBudget, needs: nextNeeds });
  };

  // Auto-run when arriving from the home quick-cart with both fields filled.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && params.get("budget") && params.get("need")) {
      autoRan.current = true;
      submitText();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const errMsg =
    plan.error instanceof ApiError && plan.error.status === 422
      ? "Orbit couldn't pick out any items from that. Try naming the things, like \"rice, charger, notebooks\"."
      : plan.error instanceof ApiError && plan.error.status === 400
        ? "Check the budget and try again."
        : null;

  return (
    <main id="main" className="pb-24">
      {/* Composer: brand frame */}
      <section className="px-3 pt-3 md:px-4 md:pt-4">
        <div className="frame relative overflow-hidden px-6 pb-10 pt-28 text-white md:px-14 md:pb-14 md:pt-36">
          <p aria-hidden className="ghost-type pointer-events-none absolute -bottom-[0.1em] right-0 text-[22vw] leading-none">AI CART</p>
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-end">
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-white/70">AI budget cart</p>
              <h1 className="text-[clamp(3rem,7vw,6rem)] font-extralight leading-[0.9] tracking-[-0.03em]">
                Your budget.<br /><span className="pl-[0.6em]">Your needs.</span>
              </h1>
              <p className="mt-5 max-w-md text-lg font-light text-white/80">
                Say what you need and how urgent it is. Orbit fits the urgent things first and never goes over budget.
              </p>
            </div>

            <form onSubmit={submitText} className="glass rounded-[2rem] p-4 md:p-5" aria-label="Build a cart">
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="budget" className="text-sm text-white/70">Budget</label>
                <div className="flex items-center rounded-full bg-white/15 px-4 ring-1 ring-white/25 focus-within:ring-white/70">
                  <span className="font-mono text-white/70">GH₵</span>
                  <input
                    id="budget" inputMode="decimal" required value={budget}
                    onChange={(e) => setBudget(e.target.value.replace(/[^\d.]/g, ""))}
                    placeholder="400"
                    className="w-28 bg-transparent px-2 py-2.5 font-mono text-xl outline-none placeholder:text-white/40"
                  />
                </div>
                <div className="flex gap-1.5" role="group" aria-label="Budget presets">
                  {PRESETS.map((p) => (
                    <button key={p} type="button" onClick={() => setBudget(String(p))}
                      className={`rounded-full px-3 py-1.5 font-mono text-xs transition ${budget === String(p) ? "bg-brand-400 text-ink" : "bg-white/10 hover:bg-white/20"}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <label htmlFor="needs" className="mt-4 block text-sm text-white/70">What do you need?</label>
              <textarea
                id="needs" rows={3} required value={text} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submitText(); }}
                placeholder='e.g. "I urgently need a charger and rice, and maybe sneakers"'
                className="mt-1.5 w-full resize-none rounded-2xl bg-white/10 p-4 text-lg font-light outline-none ring-1 ring-white/20 placeholder:text-white/40 focus:ring-white/60"
              />
              <p className="mt-1 text-xs text-white/60">Words like <em>urgently</em>, <em>need</em> and <em>maybe</em> set the priority.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button key={ex} type="button" onClick={() => setText(ex)}
                    className="max-w-full truncate rounded-full bg-white/10 px-3 py-1.5 text-left text-xs text-white/80 hover:bg-white/20">
                    {ex}
                  </button>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-end gap-3">
                <HoverBeam busy={plan.isPending} className="rounded-full">
                <button
                  type="submit" disabled={!budgetOk || !text.trim() || plan.isPending}
                  className="ring-pill inline-flex items-center gap-2 rounded-full bg-brand-400 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ink transition hover:bg-brand-300 disabled:opacity-50"
                >
                  {plan.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}
                  {plan.isPending ? "Building…" : "Build my cart"}
                </button>
                </HoverBeam>
              </div>
            </form>
          </div>
        </div>
      </section>

      <div ref={resultsRef} className="mx-auto max-w-[88rem] scroll-mt-6 px-4 pt-10 md:px-8" aria-live="polite">
        {errMsg && (
          <p role="alert" className="mb-6 flex items-center gap-2 rounded-2xl bg-warn/15 px-5 py-4 text-ink">
            <AlertTriangle className="h-5 w-5 text-warn" aria-hidden /> {errMsg}
          </p>
        )}
        {plan.isError && !errMsg && <ErrorState onRetry={() => submitText()} />}
        {result && needs && (
          <Results
            key={JSON.stringify(result.lines.map((l) => l.product.id)) + result.total}
            result={result}
            needs={needs}
            setNeeds={setNeeds}
            replanning={plan.isPending}
            onReplan={(n, b) => {
              if (b !== undefined) setBudget(String(b));
              replan(n ?? needs, b ?? budgetNum);
            }}
          />
        )}
      </div>
    </main>
  );
}

function Results({ result, needs, setNeeds, replanning, onReplan }: {
  result: BudgetCartResult;
  needs: Need[];
  setNeeds: (n: Need[]) => void;
  replanning: boolean;
  onReplan: (needs?: Need[], budget?: number) => void;
}) {
  const navigate = useNavigate();
  const { cart, commit } = useCart();
  const [lines, setLines] = useState<BudgetCartLine[]>(result.lines);
  const [extras, setExtras] = useState<Set<string>>(new Set());
  const [swapping, setSwapping] = useState<number | null>(null);
  const [accepting, setAccepting] = useState(false);
  // Summary beam celebrates a new plan for a few seconds, then rests (it's paint-heavy).
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setFresh(false), 4500);
    return () => clearTimeout(t);
  }, []);
  const dirtyNeeds = JSON.stringify(needs) !== JSON.stringify(result.understoodNeeds);

  const extrasTotal = result.suggestions.filter((s) => extras.has(s.product.id)).reduce((s, x) => s + x.price, 0);
  const total = useMemo(() => +(lines.reduce((s, l) => s + l.lineTotal, 0) + extrasTotal).toFixed(2), [lines, extrasTotal]);
  const over = total > result.budget + 1e-9;
  const pct = Math.min(100, (total / result.budget) * 100);

  const swap = (i: number, p: Product, lineTotal: number) => {
    setLines((ls) =>
      ls.map((l, j) => {
        if (j !== i) return l;
        const prev = { product: l.product, lineTotal: l.lineTotal };
        return { ...l, product: p, lineTotal, alternatives: [prev, ...l.alternatives.filter((a) => a.product.id !== p.id)] };
      }),
    );
    setSwapping(null);
  };

  const accept = async () => {
    setAccepting(true);
    const items = new Map<string, { product: Product; quantity: number }>();
    for (const l of lines) items.set(l.product.id, { product: l.product, quantity: (items.get(l.product.id)?.quantity ?? 0) + l.quantity });
    for (const s of result.suggestions) if (extras.has(s.product.id)) items.set(s.product.id, { product: s.product, quantity: (items.get(s.product.id)?.quantity ?? 0) + 1 });
    try {
      await commit([...items.values()].map((x) => ({ ...x, lineTotal: +(x.product.price * x.quantity).toFixed(2) })));
      for (const id of items.keys()) api.track(id, "add_to_cart");
      navigate("/cart");
    } finally {
      setAccepting(false);
    }
  };

  const existing = cart.data?.lines.length ?? 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-8">
        {/* Understood needs, editable */}
        <section aria-labelledby="needs-h">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="needs-h" className="text-2xl font-light">What Orbit understood</h2>
            <button
              type="button" onClick={() => onReplan(needs)} disabled={!dirtyNeeds || replanning || needs.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-brand-700 disabled:opacity-30"
            >
              <RefreshCw className={`h-4 w-4 ${replanning ? "animate-spin" : ""}`} aria-hidden /> Re-plan
            </button>
          </div>
          <NeedChips needs={needs} onChange={setNeeds} />
        </section>

        {/* Cart lines assembling */}
        <section aria-labelledby="lines-h">
          <h2 id="lines-h" className="mb-3 text-2xl font-light">Your cart</h2>
          <p className="mb-4 text-ink/60">{result.summary}</p>
          {lines.length === 0 && (
            <p className="rounded-3xl bg-white p-6 text-ink/60">Nothing fit this budget. See what's missing below.</p>
          )}
          <ol className="space-y-3">
            {lines.map((l, i) => (
              <motion.li
                key={l.need + i}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.18, duration: 0.6, ease }}
                className="rounded-[1.75rem] bg-white p-3"
              >
                <div className="flex items-center gap-4">
                  <ProductVisual product={l.product} size="sm" className="h-20 w-20 shrink-0 rounded-2xl" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <UrgencyBadge u={l.urgency} />
                      <span className="font-mono text-xs text-ink/50">for "{l.need}"</span>
                    </div>
                    <p className="truncate text-lg">{l.product.name}</p>
                    <p className="text-sm text-ink/55">{l.product.brand} · {l.quantity} × {money(l.product.price)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-lg font-semibold">{money(l.lineTotal)}</span>
                    {l.alternatives.length > 0 && (
                      <button type="button" onClick={() => setSwapping(swapping === i ? null : i)} aria-expanded={swapping === i}
                        className="inline-flex items-center gap-1 rounded-full border border-brand-900/15 px-3 py-1 text-xs hover:bg-brand-50">
                        <Repeat2 className="h-3.5 w-3.5" aria-hidden /> Swap
                      </button>
                    )}
                  </div>
                </div>
                <AnimatePresence>
                  {swapping === i && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="mt-3 grid gap-2 overflow-hidden sm:grid-cols-3"
                    >
                      {l.alternatives.map((a) => {
                        const delta = a.lineTotal - l.lineTotal;
                        return (
                          <li key={a.product.id}>
                            <button type="button" onClick={() => swap(i, a.product, a.lineTotal)}
                              className="flex w-full items-center gap-2 rounded-2xl bg-paper p-2 text-left transition hover:bg-brand-50">
                              <ProductVisual product={a.product} size="sm" className="h-12 w-12 shrink-0 rounded-xl" />
                              <span className="min-w-0">
                                <span className="block truncate text-sm">{a.product.name}</span>
                                <span className={`font-mono text-xs ${delta > 0 ? "text-brand-700" : "text-emerald-700"}`}>
                                  {delta > 0 ? "+" : "−"}{money(Math.abs(delta))}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.li>
            ))}
          </ol>
        </section>

        {result.unfulfilled.length > 0 && (
          <section aria-labelledby="miss-h">
            <h2 id="miss-h" className="mb-3 text-2xl font-light">Didn't make it</h2>
            <ul className="space-y-2">
              {result.unfulfilled.map((u, i) => (
                <li key={u.need + i} className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-brand-900/20 bg-white/50 px-4 py-3">
                  <UrgencyBadge u={u.urgency} />
                  <span className="font-medium">{u.need}</span>
                  <span className="text-sm text-ink/55">
                    {u.reason === "no_match" ? "We don't stock anything like this yet." : `Cheapest option is ${money(u.cheapestOption ?? 0)}, which doesn't fit.`}
                  </span>
                </li>
              ))}
            </ul>
            {result.shortfallForUrgent > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-warn/15 p-5">
                <p className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-warn" aria-hidden />
                  Add <strong className="font-semibold">{money(result.shortfallForUrgent)}</strong> to cover your urgent items.
                </p>
                <button type="button" disabled={replanning}
                  onClick={() => onReplan(needs, +(result.budget + result.shortfallForUrgent).toFixed(2))}
                  className="rounded-full bg-ink px-4 py-2 text-sm text-white hover:bg-brand-700 disabled:opacity-50">
                  Raise budget to {money(+(result.budget + result.shortfallForUrgent).toFixed(2))}
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Summary rail */}
      <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Budget summary">
        <BeamBorder size="md" colorVariant="ocean" theme="dark" active={fresh || replanning} className="rounded-[2.5rem]">
        <div className="frame overflow-hidden p-6 text-white">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/70">Budget used</p>
          <p className="mt-2 text-5xl font-extralight tracking-tight">{money(total)}</p>
          <p className="text-white/70">of {money(result.budget)}</p>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/15" role="meter" aria-valuemin={0} aria-valuemax={result.budget} aria-valuenow={total} aria-label="Budget used">
            <motion.div
              className={`h-full rounded-full ${over ? "bg-warn" : "bg-brand-400 shadow-[0_0_16px_rgb(34_230_255/0.9)]"}`}
              initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease, delay: 0.3 }}
            />
          </div>
          <p className={`mt-2 text-sm ${over ? "text-warn" : "text-white/70"}`}>
            {over ? `${money(+(total - result.budget).toFixed(2))} over budget` : `${money(+(result.budget - total).toFixed(2))} left`}
          </p>

          {result.suggestions.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm text-white/80">Fits what's left</p>
              <ul className="space-y-2">
                {result.suggestions.map((s) => {
                  const on = extras.has(s.product.id);
                  return (
                    <li key={s.product.id}>
                      <button type="button" aria-pressed={on}
                        onClick={() => setExtras((e) => { const n = new Set(e); if (on) n.delete(s.product.id); else n.add(s.product.id); return n; })}
                        className={`glass flex w-full items-center gap-3 rounded-2xl p-2 pr-3 text-left transition ${on ? "!bg-white/30" : "hover:bg-white/20"}`}>
                        <ProductVisual product={s.product} size="sm" className="h-10 w-10 shrink-0 rounded-xl" />
                        <span className="min-w-0 flex-1 truncate text-sm">{s.product.name}</span>
                        <span className="font-mono text-xs">{money(s.price)}</span>
                        <span className={`grid h-6 w-6 place-items-center rounded-full ${on ? "bg-brand-400 text-ink" : "bg-white/15"}`}>
                          {on ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Plus className="h-3.5 w-3.5" aria-hidden />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <button type="button" onClick={accept} disabled={over || accepting || (lines.length === 0 && extras.size === 0)}
            className="ring-pill mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-400 px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-ink transition hover:bg-brand-300 disabled:opacity-50">
            {accepting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Check className="h-4 w-4" aria-hidden />}
            Accept cart
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
          {existing > 0 && <p className="mt-2 text-center text-xs text-white/60">This replaces the {existing} item{existing === 1 ? "" : "s"} in your current cart.</p>}
        </div>
        </BeamBorder>
      </aside>
    </div>
  );
}

function UrgencyBadge({ u }: { u: Urgency }) {
  const tone = u >= 5 ? "bg-brand-600 text-white" : u >= 4 ? "bg-brand-100 text-brand-800" : "bg-ink/5 text-ink/60";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider ${tone}`}>{URGENCY_LABEL[u]}</span>;
}

function NeedChips({ needs, onChange }: { needs: Need[]; onChange: (n: Need[]) => void }) {
  const [draft, setDraft] = useState("");
  const update = (i: number, patch: Partial<Need>) => onChange(needs.map((n, j) => (j === i ? { ...n, ...patch } : n)));

  return (
    <div className="flex flex-wrap gap-2">
      <AnimatePresence initial={false}>
        {needs.map((n, i) => (
          <motion.div
            key={n.label + i} layout
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5 shadow-sm"
          >
            <span className="font-medium">{n.label}</span>
            <span className="flex items-center" role="radiogroup" aria-label={`Urgency for ${n.label}`}>
              {([1, 2, 3, 4, 5] as Urgency[]).map((u) => (
                <button key={u} type="button" role="radio" aria-checked={n.urgency === u} aria-label={URGENCY_LABEL[u]} title={URGENCY_LABEL[u]}
                  onClick={() => update(i, { urgency: u })} className="grid h-6 w-4 place-items-center">
                  <span className={`h-2 w-2 rounded-full transition ${u <= n.urgency ? "bg-brand-500" : "bg-ink/15"}`} />
                </button>
              ))}
            </span>
            <span className="flex items-center rounded-full bg-paper">
              <button type="button" aria-label={`Less ${n.label}`} disabled={n.quantity <= 1} onClick={() => update(i, { quantity: n.quantity - 1 })}
                className="grid h-7 w-7 place-items-center rounded-full disabled:opacity-30"><Minus className="h-3 w-3" aria-hidden /></button>
              <span className="w-5 text-center font-mono text-sm" aria-label="Quantity">{n.quantity}</span>
              <button type="button" aria-label={`More ${n.label}`} disabled={n.quantity >= 20} onClick={() => update(i, { quantity: n.quantity + 1 })}
                className="grid h-7 w-7 place-items-center rounded-full disabled:opacity-30"><Plus className="h-3 w-3" aria-hidden /></button>
            </span>
            <button type="button" aria-label={`Remove ${n.label}`} onClick={() => onChange(needs.filter((_, j) => j !== i))}
              className="grid h-7 w-7 place-items-center rounded-full text-ink/50 hover:bg-paper hover:text-ink">
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const label = draft.trim();
          if (label) onChange([...needs, { label, urgency: 3, quantity: 1 }]);
          setDraft("");
        }}
        className="flex items-center rounded-full border border-dashed border-brand-900/25 pl-4 pr-1"
      >
        <input value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 80))} placeholder="Add a need" aria-label="Add a need"
          className="w-28 bg-transparent py-2 text-sm outline-none" />
        <button type="submit" aria-label="Add need" className="grid h-7 w-7 place-items-center rounded-full hover:bg-white">
          <Plus className="h-3.5 w-3.5" aria-hidden />
        </button>
      </form>
    </div>
  );
}
