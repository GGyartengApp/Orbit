import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, type ReactNode } from "react";

/** Horizontal, snap-scrolling product rail with arrow controls. */
export function Rail({ eyebrow, title, action, children }: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="py-10" aria-label={title}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-brand-600">{eyebrow}</p>}
          <h2 className="text-3xl font-light tracking-tight md:text-4xl">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {action}
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll left"
            className="hidden h-10 w-10 place-items-center rounded-full border border-brand-900/15 transition hover:bg-white md:grid">
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll right"
            className="hidden h-10 w-10 place-items-center rounded-full border border-brand-900/15 transition hover:bg-white md:grid">
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </section>
  );
}

export const RailItem = ({ children }: { children: ReactNode }) => (
  <div className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[30%] lg:w-[23%]">{children}</div>
);
