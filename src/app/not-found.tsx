import Link from "next/link";

// Static export: one not-found page for both locales (the route group
// and /ar each render it through their own root layout only if a
// layout-level not-found exists; this covers the common case).

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-sm font-semibold text-[#c2410c]">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-[#131316] dark:text-[#f4f4f1]">
          This page does not exist.
        </h1>
        <p className="mt-3 text-[#62626c] dark:text-[#a3a3ad]">
          الصفحة غير موجودة.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-[#ff5a1f] px-6 py-3 text-sm font-semibold text-[#16130f]"
        >
          ← Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
