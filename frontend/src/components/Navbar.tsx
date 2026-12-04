import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Command, Menu, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/budget", label: "AI Cart", hot: true },
  { to: "/vibe", label: "Your vibe" },
];

/**
 * Floating midnight capsule. It is fixed, so it stays reachable on every page,
 * and it tightens and darkens once you scroll. The active link gets a sliding
 * cyan bar. Search opens a command palette (Ctrl/⌘+K or "/").
 */
export function Navbar() {
  const { count } = useCart();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Over the dark home hero the capsule can be see-through; on light pages it must be solid.
  const overDark = pathname === "/" && !scrolled;

  useEffect(() => {
    setOpen(false);
    setSearching(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 md:pt-4">
        <div
          style={{ maxWidth: scrolled ? 920 : 1240 }}
          className={`flex w-full items-center gap-2 rounded-full border pl-4 pr-1.5 text-white transition-[max-width,background-color,box-shadow,padding,border-color] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
            scrolled
              ? "border-brand-400/20 bg-night-950/85 py-1.5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] backdrop-blur-md"
              : `border-white/10 py-2 backdrop-blur-md ${overDark ? "bg-night-950/55" : "bg-night-950/90"}`
          }`}
        >
          <Link to="/" className="mr-auto flex items-center gap-2.5 pr-2" aria-label="Orbit home">
            <Logo />
            <span className="text-[15px] font-medium tracking-[0.22em]">ORBIT</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center md:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"} className="relative px-4 py-2.5 text-sm">
                {({ isActive }) => (
                  <>
                    <span className={`inline-flex items-center gap-1.5 transition-colors ${isActive ? "text-white" : "text-white/60 hover:text-white"}`}>
                      {l.hot && <Sparkles className="h-3.5 w-3.5 text-brand-400" aria-hidden />}
                      {l.label}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-bar"
                        className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full bg-brand-400 shadow-[0_0_12px_rgb(34_230_255/0.9)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 pl-2">
            <button
              type="button"
              onClick={() => setSearching(true)}
              aria-label="Search (Ctrl+K)"
              className="flex h-10 items-center gap-2 rounded-full px-3 text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <Search className="h-4 w-4" aria-hidden />
              <kbd className="hidden items-center gap-0.5 rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/50 lg:inline-flex">
                <Command className="h-2.5 w-2.5" aria-hidden />K
              </kbd>
            </button>
            <Link
              to="/cart"
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              className="flex h-10 items-center gap-2 rounded-full bg-brand-400 px-4 text-sm font-medium text-ink shadow-[0_0_24px_-6px_rgb(34_230_255/0.9)] transition hover:bg-brand-300"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Cart</span>
              <AnimatePresence mode="popLayout">
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 font-mono text-[11px] text-brand-300"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10 md:hidden"
            >
              {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="absolute inset-x-3 top-[4.75rem] rounded-3xl border border-white/10 bg-night-950 p-2 text-white shadow-2xl md:hidden"
            >
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-4 py-3.5 ${isActive ? "bg-brand-400 text-ink" : "text-white/80"}`
                  }
                >
                  {l.label}
                  {l.hot && <Sparkles className="h-4 w-4" aria-hidden />}
                </NavLink>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>{searching && <SearchPalette onClose={() => setSearching(false)} />}</AnimatePresence>
    </>
  );
}

function Logo() {
  return (
    <span className="relative grid h-8 w-8 place-items-center rounded-full bg-brand-400/10 ring-1 ring-brand-400/40">
      <span className="absolute inset-1.5 rounded-full border border-brand-400/50" />
      <span className="h-2 w-2 rounded-full bg-brand-400 shadow-[0_0_10px_rgb(34_230_255)]" />
    </span>
  );
}

const QUICK = ["charger", "rice", "sneakers", "skincare", "notebook", "fan"];

function SearchPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const go = (term: string) => {
    onClose();
    navigate(`/shop${term.trim() ? `?q=${encodeURIComponent(term.trim())}` : ""}`);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    go(q);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center bg-night-950/75 px-4 pt-[14vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        initial={{ y: -12, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: -12, scale: 0.98 }}
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-brand-400/20 bg-night-950 text-white shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]"
      >
        <form onSubmit={submit} className="flex items-center gap-3 border-b border-white/10 px-5">
          <Search className="h-5 w-5 text-brand-400" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, brands, tags…"
            aria-label="Search products"
            className="w-full bg-transparent py-5 text-lg outline-none placeholder:text-white/35"
          />
          <kbd className="rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/50">ESC</kbd>
        </form>
        <div className="p-4">
          <p className="mb-2 px-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Popular</p>
          <div className="flex flex-wrap gap-2">
            {QUICK.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => go(t)}
                className="rounded-full border border-white/10 px-3.5 py-1.5 text-sm text-white/75 transition hover:border-brand-400/60 hover:text-white"
              >
                {t}
              </button>
            ))}
          </div>
          <Link
            to="/budget"
            onClick={onClose}
            className="mt-4 flex items-center gap-3 rounded-2xl bg-brand-400/10 p-4 ring-1 ring-brand-400/25 transition hover:bg-brand-400/15"
          >
            <Sparkles className="h-5 w-5 text-brand-400" aria-hidden />
            <span className="flex-1">
              <span className="block text-sm font-medium">Not sure what to search?</span>
              <span className="block text-sm text-white/60">Tell the AI cart your budget and needs instead.</span>
            </span>
            <ArrowRight className="h-4 w-4 text-brand-400" aria-hidden />
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
