import type { Metadata } from "next";

export const metadata: Metadata = { title: "هشام عصام", robots: { index: false, follow: true } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
