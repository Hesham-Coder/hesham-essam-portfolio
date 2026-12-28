import type { Metadata } from "next";
import { fontClass } from "@/lib/fonts";
import { withBase } from "@/lib/site";
import { ContactDock } from "@/components/ContactDock";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — Page Not Found | Hesham Essam",
  description: "The requested page could not be found.",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={fontClass}>
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <main className="grid min-h-dvh place-items-center px-6 py-16" style={{ paddingBlockEnd: "calc(4rem + var(--contact-dock-height))" }}>
          <div className="w-full max-w-xl">
            <div className="opener">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-ink" />
              <span className="opener__folio">404 · Page Not Found</span>
              <span className="opener__note" lang="ar" dir="rtl">
                هذه الصفحة غير موجودة
              </span>
            </div>

            <h1 className="mt-8 text-balance font-medium text-step-4 text-ink">
              This page is unavailable.
            </h1>
            <p className="mt-4 text-ink-soft" lang="ar" dir="rtl">
              الصفحة التي تبحث عنها غير متاحة. يمكنك العودة إلى الصفحة الرئيسية أو استعراض الأعمال.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={withBase("/")} className="btn btn-primary">
                ← Back to Home
              </a>
              <a href={withBase("/#work")} className="btn btn-secondary">
                Explore My Work
              </a>
            </div>
          </div>
        </main>
        <ContactDock lang="en" />
      </body>
    </html>
  );
}
