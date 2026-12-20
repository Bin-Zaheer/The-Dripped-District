"use client";

import {
  ShopifyScripts,
  type ShopifyScriptsProps,
} from "@shopify/hydrogen/react";

import { useRouter } from "next/navigation";

import { routeTemplates } from "@/lib/hydrogen/route-templates";

type Props = {
  shop: NonNullable<ShopifyScriptsProps["shop"]>;
  i18n: NonNullable<ShopifyScriptsProps["i18n"]>;
};

export function ShopifyScriptsWithNavigation({
  shop,
  i18n,
}: Props) {
  const router = useRouter();

  return (
    <ShopifyScripts
      shop={shop}
      i18n={i18n}
      consent={{
        mode: "default-banner",
      }}
      analytics={{
        channel: "headless",
      }}
      navigate={(url: string) => router.push(url)}
      routes={routeTemplates}
    />
  );
}
