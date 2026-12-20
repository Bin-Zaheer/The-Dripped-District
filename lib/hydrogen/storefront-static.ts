import "server-only";

import {
  createShopifyRequestContext,
  createStorefrontClient,
} from "@shopify/hydrogen";

import { i18n } from "@/lib/hydrogen/i18n";

const storeDomain =
  process.env.NEXT_PUBLIC_STORE_DOMAIN;
const publicStorefrontToken =
  process.env.NEXT_PUBLIC_STOREFRONT_API_TOKEN;

if (!storeDomain) {
  throw new Error(
    "Missing NEXT_PUBLIC_STORE_DOMAIN environment variable.",
  );
}

if (!publicStorefrontToken) {
  throw new Error(
    "Missing NEXT_PUBLIC_STOREFRONT_API_TOKEN environment variable.",
  );
}

const requestContext =
  createShopifyRequestContext({
    request: {
      headers: new Headers(),
    },
    i18n,
  });

export const storefrontStaticClient =
  createStorefrontClient({
    type: "public",
    requestContext,
    config: {
      storeDomain,
      publicStorefrontToken,
    },
  });
