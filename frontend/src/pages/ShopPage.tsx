import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { EmptyState, ErrorState, PageShell } from "../components/States";
import { api, type SortKey } from "../lib/api";
import { CATEGORIES, type Category } from "../lib/types";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Featured" },
  { value: "rating", label: "Top rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];
const PAGE = 24;

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const category = (params.get("category") as Category | null) ?? undefined;
  const q = params.get("q") ?? "";
  const sort = (params.get("sort") as SortKey | null) ?? "relevance";
  const maxPrice = params.get("max") ? Number(params.get("max")) : undefined;
  const page = Number(params.get("page") ?? 0);
  const [draft, setDraft] = useState(q);
  useEffect(() => {
    setDraft(q);
  }, [q]);

  const set = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    if (!("page" in patch)) next.delete("page");
    setParams(next, { replace: true });
  };

  const query = useQuery({
    queryKey: ["products", category, q, sort, maxPrice, page],
    queryFn: () => api.products({ category, q: q || undefined, sort, maxPrice, limit: PAGE, offset: page * PAGE }),
    placeholderData: keepPreviousData,
  });
  const pages = query.data ? Math.ceil(query.data.total / PAGE) : 0;
  const filtered = !!(category || q || maxPrice);

  return (
    <PageShell
      eyebrow={category ? `Category · ${category}` : "Catalogue"}
      title={q ? <>Results for <em className="font-light not-italic text-brand-600">"{q}"</em></> : <span className="capitalize">{category ?? "Shop everything"}</span>}
    >
      <div className="sticky top-3 z-20 mb-8 flex flex-col gap-3 rounded-[1.75rem] bg-white/95 p-2 shadow-sm lg:flex-row lg:items-center">
        <form onSubmit={(e) => { e.preventDefault(); set({ q: draft.trim() || undefined }); }} role="search"
          className="flex flex-1 items-center gap-2 rounded-full bg-paper pl-4">
          <Search className="h-4 w-4 text-ink/50" aria-hidden />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search by name, brand or tag" aria-label="Search products"
            className="w-full bg-transparent py-3 outline-none" />
          {draft && (
            <button type="button" aria-label="Clear search" onClick={() => { setDraft(""); set({ q: undefined }); }} className="mr-2 grid h-8 w-8 place-items-center rounded-full hover:bg-white">
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </form>
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]" role="group" aria-label="Category">
          <Chip active={!category} onClick={() => set({ category: undefined })}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} active={category === c} onClick={() => set({ category: category === c ? undefined : c })}>{c}</Chip>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="ml-2 h-4 w-4 text-ink/50" aria-hidden />
          <label className="sr-only" htmlFor="max">Max price</label>
          <select id="max" value={maxPrice ?? ""} onChange={(e) => set({ max: e.target.value || undefined })}
            className="rounded-full bg-paper px-3 py-2.5 text-sm outline-none">
            <option value="">Any price</option>
            {[50, 100, 250, 500, 1000].map((p) => <option key={p} value={p}>Under GH₵{p}</option>)}
          </select>
          <label className="sr-only" htmlFor="sort">Sort</label>
          <select id="sort" value={sort} onChange={(e) => set({ sort: e.target.value === "relevance" ? undefined : e.target.value })}
            className="rounded-full bg-paper px-3 py-2.5 text-sm outline-none">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : (
        <>
          <p className="mb-4 text-sm text-ink/55" aria-live="polite">
            {query.data ? `${query.data.total} product${query.data.total === 1 ? "" : "s"}` : "Loading…"}
          </p>
          {query.data?.total === 0 ? (
            <EmptyState icon={<SearchX className="h-6 w-6" aria-hidden />} title="Nothing matches that yet">
              {filtered && (
                <button type="button" onClick={() => setParams({})} className="rounded-full bg-ink px-5 py-2.5 text-sm text-white hover:bg-brand-700">
                  Clear filters
                </button>
              )}
            </EmptyState>
          ) : (
            <div className={`grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
              {query.isLoading
                ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : query.data!.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
          {pages > 1 && (
            <nav className="mt-10 flex justify-center gap-2" aria-label="Pages">
              {Array.from({ length: pages }).map((_, i) => (
                <Chip key={i} active={i === page} onClick={() => set({ page: i ? String(i) : undefined })}>{String(i + 1)}</Chip>
              ))}
            </nav>
          )}
        </>
      )}
    </PageShell>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`shrink-0 rounded-full px-4 py-2.5 text-sm capitalize transition ${active ? "bg-ink text-white" : "bg-paper text-ink/70 hover:bg-brand-50"}`}>
      {children}
    </button>
  );
}
