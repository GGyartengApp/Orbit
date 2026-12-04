import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mx-4 mb-4 overflow-hidden rounded-[2.5rem] bg-ink text-white md:mx-8">
      <div className="mx-auto grid max-w-[88rem] gap-10 px-8 py-14 md:grid-cols-[2fr_1fr_1fr] md:px-14">
        <div>
          <p className="text-2xl tracking-[0.18em]">ORBIT</p>
          <p className="mt-3 max-w-sm text-white/60">
            Tell it your budget and what you need. The AI builds the cart, and the store learns your taste as you browse.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-white/70">
          <Link to="/shop" className="hover:text-white">Shop all</Link>
          <Link to="/budget" className="hover:text-white">AI budget cart</Link>
          <Link to="/vibe" className="hover:text-white">Your vibe</Link>
          <Link to="/cart" className="hover:text-white">Cart</Link>
          <Link to="/credits" className="hover:text-white">Photo credits</Link>
        </nav>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/40 md:text-right">Prices in GH₵</p>
      </div>
      <p aria-hidden className="ghost-type -mb-[0.18em] select-none whitespace-nowrap px-6 text-[22vw] text-white/[0.06]">ORBIT</p>
    </footer>
  );
}
