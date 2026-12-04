import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <main id="main" className="grid min-h-[70vh] place-items-center px-4 pt-24 text-center">
      <div>
        <p aria-hidden className="ghost-type !text-brand-900/10 text-[30vw] leading-none md:text-[18rem]">404</p>
        <h1 className="-mt-10 text-4xl font-extralight">Lost in orbit</h1>
        <Link to="/" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-white hover:bg-brand-700">Back home</Link>
      </div>
    </main>
  );
}
