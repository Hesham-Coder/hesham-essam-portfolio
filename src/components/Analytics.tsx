"use client";

import Script from "next/script";
import { useEffect } from "react";
import { count } from "@/lib/count";

const ways = [["https://wa.me/", "contact-whatsapp"], ["tel:", "contact-call"], ["mailto:", "contact-email"]] as const;

export function Analytics() {
  // Every way to get in touch is a link, wherever it stands on the site.
  useEffect(() => {
    function pressed(event: MouseEvent) {
      const href = (event.target as Element).closest?.("a[href]")?.getAttribute("href");
      const way = href && ways.find(([start]) => href.startsWith(start));
      if (way) count(way[1]);
    }
    document.addEventListener("click", pressed, true);
    return () => document.removeEventListener("click", pressed, true);
  }, []);
  return <Script data-goatcounter="https://hesham.goatcounter.com/count" src="https://gc.zgo.at/count.js" strategy="afterInteractive" />;
}
