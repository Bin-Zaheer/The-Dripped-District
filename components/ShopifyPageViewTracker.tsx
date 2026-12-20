"use client";

import { useEffect, useRef } from "react";
import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import {
  AnalyticsEvent,
  getAnalytics,
} from "@/lib/hydrogen/analytics";

export function ShopifyPageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageKey = `${pathname ?? ""}?${
    searchParams?.toString() ?? ""
  }`;

  const lastPageKey = useRef<string | null>(null);

  useEffect(() => {
    if (
      !pathname ||
      lastPageKey.current === pageKey
    ) {
      return;
    }

    const analytics = getAnalytics();

    if (!analytics) {
      return;
    }

    lastPageKey.current = pageKey;

    analytics.publish(AnalyticsEvent.PAGE_VIEWED);
  }, [pathname, pageKey]);

  return null;
}
