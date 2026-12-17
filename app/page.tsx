import Bestsellers from "@/components/pages/homeui/Bestsellers";
import Brandsgrid from "@/components/pages/homeui/Brandsgrid";
import Hero from "@/components/pages/homeui/Hero";
import Newarrivals from "@/components/pages/homeui/Newarrivals";

import type { Metadata } from "next";

import {
  getHomepageShopifyProductListing,
  type ShopifyListingPage,
} from "@/lib/shopify";

import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
} from "@/lib/site";

const HOME_TITLE =
  "The Dripped District | Men's Tracksuits, Trainers, Clothing, & Accessories";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },

  description: SITE_DESCRIPTION,

  alternates: {
    canonical: `${SITE_URL}/`,
  },

  openGraph: {
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
    url: `${SITE_URL}/`,
  },

  twitter: {
    card: "summary",
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default async function Home() {
  let homepageInitialPage = null;

  try {
    const data =
      await getHomepageShopifyProductListing();
    if (data) {
      homepageInitialPage = {
        ...data,
        products: data.products.map(
          (product) => ({
            ...product,
            productType:
              product.productType ?? "",
          }),
        ),
      };
    }
  } catch (error) {
    console.error(
      "Homepage Shopify products failed:",
      error,
    );
  }

  return (
    <>
      <Hero />

      <Newarrivals
        initialPage={homepageInitialPage}
      />

      <Brandsgrid />

      <Bestsellers
        initialPage={homepageInitialPage}
      />
    </>
  );
}
