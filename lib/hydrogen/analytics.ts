import {
  AnalyticsEvent,
  type StorefrontAnalytics,
} from "@shopify/hydrogen";

export { AnalyticsEvent };

let analyticsBus: StorefrontAnalytics | null =
  null;

export function getAnalytics(): StorefrontAnalytics | null {
  if (typeof window === "undefined") {
    return null;
  }

  analyticsBus ??=
    window.Shopify?.analytics ?? null;

  return analyticsBus;
}
