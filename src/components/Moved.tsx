import { withBase } from "@/lib/site";

// The Arabic pages used to live under /ar/. A static export has no server redirects.
export function Moved({ to }: { to: string }) {
  const href = withBase(to);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(href)} + location.search + location.hash)` }} />
      <noscript><meta httpEquiv="refresh" content={`0; url=${href}`} /></noscript>
      <a href={href}>انتقلت الصفحة إلى هنا</a>
    </>
  );
}
