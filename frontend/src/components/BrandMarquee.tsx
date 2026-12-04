import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

/**
 * Infinite brand ticker for the bottom of the hero. Brands come from the
 * live catalogue. The list is rendered twice and the track slides by -50%,
 * so the loop is seamless. It pauses on hover, and with reduced motion it
 * becomes a plain scrollable row.
 */
export function BrandMarquee() {
  const q = useQuery({ queryKey: ["products", "brands"], queryFn: () => api.products({ limit: 100 }) });
  const brands = [...new Set(q.data?.items.map((p) => p.brand) ?? [])];
  if (brands.length === 0) return <div className="h-[5.5rem] border-t border-white/10" aria-hidden />;

  // Make sure one copy is wide enough to cover the screen.
  const row = brands.length < 12 ? [...brands, ...brands] : brands;

  return (
    <div className="border-t border-white/10" aria-label="Brands we carry">
      <div className="flex items-center gap-6 px-6 md:px-14">
        <p className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 md:block">Brands<br />we carry</p>
        <div className="marquee-mask group relative flex-1 overflow-hidden py-7">
          <ul className="marquee-track flex w-max items-center group-hover:[animation-play-state:paused]">
            {[0, 1].map((copy) =>
              row.map((b, i) => (
                <li key={`${copy}-${i}`} aria-hidden={copy === 1} className="flex items-center">
                  <Link
                    to={`/shop?q=${encodeURIComponent(b)}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="whitespace-nowrap px-7 text-2xl font-light tracking-tight text-white/45 transition hover:text-white md:text-3xl"
                  >
                    {b}
                  </Link>
                  <span className="text-brand-400/70" aria-hidden>✦</span>
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
