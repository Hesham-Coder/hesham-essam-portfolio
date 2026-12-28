import Link from "next/link";
import { ContactDock } from "@/components/ContactDock";

export default function NotFound() {
  return (
    <>
    <main className="grid min-h-dvh place-items-center bg-paper px-6 py-16 text-ink" style={{ paddingBlockEnd: "calc(4rem + var(--contact-dock-height))" }}>
      <div className="w-full max-w-xl">
        <div className="opener">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-ink" />
          <span className="opener__folio">404 · هذه الصفحة غير موجودة</span>
          <span className="opener__note" lang="en" dir="ltr">Page Not Found</span>
        </div>

        <h1 className="mt-8 text-balance font-medium text-step-4 text-ink">
          الصفحة التي تبحث عنها غير متاحة.
        </h1>
        <p className="mt-4 text-ink-soft">يمكنك العودة إلى الصفحة الرئيسية أو استعراض الأعمال.</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            العودة إلى الرئيسية →
          </Link>
          <Link href="/#work" className="btn btn-secondary">
            استعرض أعمالي
          </Link>
        </div>
      </div>
    </main>
    <ContactDock lang="ar" />
    </>
  );
}
