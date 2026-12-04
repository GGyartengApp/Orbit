import { CloudOff, RotateCw } from "lucide-react";
import type { ReactNode } from "react";

export function ErrorState({ onRetry, title = "Can't reach the store right now" }: { onRetry?: () => void; title?: string }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-brand-900/20 bg-white/60 px-6 py-12 text-center">
      <CloudOff className="h-8 w-8 text-brand-600" aria-hidden />
      <p className="text-lg font-medium">{title}</p>
      <p className="max-w-sm text-sm text-ink/60">
        Check that the backend is running (<code className="font-mono">npm run dev</code> in <code className="font-mono">backend/</code>), then try again.
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm text-white hover:bg-brand-700">
          <RotateCw className="h-4 w-4" aria-hidden /> Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-white/70 px-6 py-16 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-100 text-brand-700">{icon}</div>
      <p className="text-xl font-light">{title}</p>
      {children}
    </div>
  );
}

export function PageShell({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-[88rem] px-4 pb-24 pt-28 md:px-8 md:pt-32">
      <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-brand-600">{eyebrow}</p>
      <h1 className="text-5xl font-extralight leading-[0.95] tracking-tight md:text-7xl">{title}</h1>
      {intro && <div className="mt-4 max-w-2xl text-lg text-ink/60">{intro}</div>}
      <div className="mt-10">{children}</div>
    </main>
  );
}
