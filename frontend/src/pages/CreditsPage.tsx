import { Link } from "react-router-dom";
import { PageShell } from "../components/States";
import { PHOTO_CREDITS } from "../data/photoCredits";

/** Attribution for every product photo (open licences via Openverse). */
export function CreditsPage() {
  const rows = Object.entries(PHOTO_CREDITS);
  return (
    <PageShell
      eyebrow="Credits"
      title="Photo credits"
      intro="Product photos are openly licensed, found through Openverse. Each was centre-cropped to 4:3 and resized for the web; adaptations of CC BY-SA photos are shared under the same licence."
    >
      <ul className="divide-y divide-ink/10 overflow-hidden rounded-[1.75rem] bg-white">
        {rows.map(([id, c]) => (
          <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
            <Link to={`/product/${id}`} className="w-14 font-mono text-brand-700 hover:underline">{id}</Link>
            <span className="min-w-0 flex-1 truncate text-ink/70">{c.title || "Untitled"}</span>
            <span className="text-ink/60">{c.creator ?? "Unknown creator"}</span>
            {c.licenseUrl ? (
              <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer license" className="rounded-full bg-paper px-2.5 py-0.5 text-xs hover:bg-brand-50">{c.license}</a>
            ) : (
              <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs">{c.license}</span>
            )}
            {c.source && <a href={c.source} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-700 hover:underline">source</a>}
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
