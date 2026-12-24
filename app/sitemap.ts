import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

import {
  getAllShopifySitemapProducts,
  getAllShopifySitemapCollections,
  getAllShopifySitemapBlogData,
} from "@/lib/shopify";

import { connection } from "next/server";
import { getPublishedSeoLandingPages } from "@/lib/seo/storage";

/*
  Sitemap automatically refreshes every hour.
  No product-by-product rebuild required.
*/
// export const revalidate = 3600;

/*
  Add your actual live website domain in .env.local
  and your hosting provider's environment variables.
*/

/*
  Public website routes.
  These include the navigation links from your TDD header
  and the public pages already planned for the storefront.

  Keep only routes that actually exist and return HTTP 200.
*/
const STATIC_PUBLIC_PATHS = [
  "/",
  "/latest-arrivals",

  // Collections index and sale
  "/collections",
  "/sale",

  // Brands
  //   "/brands",
  //   "/brands/nike",
  //   "/brands/jordan",
  //   "/brands/yeezy",
  //   "/brands/new-balance",
  //   "/brands/asics",
  //   "/brands/trapstar",
  //   "/brands/corteiz",
  //   "/brands/represent",
  //   "/brands/essentials",
  //   "/brands/stussy",

  // Clothing
  // "/collections",
  "/collections/all",
  "/collections/hoodies-sweaters",
  "/collections/t-shirts-polos",
  "/collections/jackets",
  "/collections/streetwear",
  "/collections/sets",
  "/collections/footwear",
  //   "/collections/joggers",
  //   "/collections/denim",
  //   "/collections/shorts",

  // Other shopping categories
  //   "/activewear",

  // Footwear
  //   "/footwear",
  //   "/footwear/air-jordan-1",
  //   "/footwear/air-jordan-4",
  //   "/footwear/nike-dunk",
  //   "/footwear/nb-9060",
  //   "/footwear/high-tops",
  //   "/footwear/low-tops",
  //   "/footwear/slides",
  //   "/footwear/kids",

  // Other pages
  // "/accessories",
  "/latest-arrivals",
  //   "/features",
  //   "/preloved",
  //   "/sell-with-us",
  "/contact",

  // Shopify policies
  "/policies/privacy-policy",
  //   "/policies/shipping-policy",
  "/policies/refund-policy",
  "/policies/terms-of-service",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const sitemapEntries = new Map<
    string,
    MetadataRoute.Sitemap[number]
  >();

  // 1. Add public static pages
  for (const path of STATIC_PUBLIC_PATHS) {
    sitemapEntries.set(path, {
      url: `${SITE_URL}${path}`,
      changeFrequency: "weekly",
      priority: path === "/" ? 1 : 0.7,
    });
  }

  // 2. Fetch all Shopify products, collections and published SEO pages
  const [
    productsResult,
    collectionsResult,
    seoPagesResult,
    blogDataResult,
  ] = await Promise.allSettled([
    getAllShopifySitemapProducts(),
    getAllShopifySitemapCollections(),
    getPublishedSeoLandingPages(),
    getAllShopifySitemapBlogData(),
  ]);

  // 3. Add every product URL
  if (productsResult.status === "fulfilled") {
    for (const product of productsResult.value) {
      if (!product.handle) continue;

      const path = `/products/${encodeURIComponent(product.handle)}`;

      sitemapEntries.set(path, {
        url: `${SITE_URL}${path}`,
        lastModified: new Date(product.updatedAt),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } else {
    console.error(
      "Sitemap could not fetch Shopify products:",
      productsResult.reason,
    );
  }

  // 4. Add every Shopify collection URL
  if (collectionsResult.status === "fulfilled") {
    for (const collection of collectionsResult.value) {
      if (!collection.handle) continue;

      const path = `/collections/${encodeURIComponent(collection.handle)}`;

      sitemapEntries.set(path, {
        url: `${SITE_URL}${path}`,
        lastModified: new Date(
          collection.updatedAt,
        ),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } else {
    console.error(
      "Sitemap could not fetch Shopify collections:",
      collectionsResult.reason,
    );
  }

  // 5. Add every Shopify blog and published article URL
  if (blogDataResult.status === "fulfilled") {
    const { blogs, articles } =
      blogDataResult.value;

    // Add every blog listing URL.
    for (const blog of blogs) {
      if (!blog.handle) continue;

      const path = `/blogs/${encodeURIComponent(blog.handle)}`;

      sitemapEntries.set(path, {
        url: `${SITE_URL}${path}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }

    // Add every published article URL.
    for (const article of articles) {
      if (
        !article.blogHandle ||
        !article.handle
      ) {
        continue;
      }

      const path = `/blogs/${encodeURIComponent(article.blogHandle)}/${encodeURIComponent(article.handle)}`;

      sitemapEntries.set(path, {
        url: `${SITE_URL}${path}`,
        changeFrequency: "monthly",
        priority: 0.65,
      });
    }

    console.log(
      `Sitemap: Added ${blogs.length} blogs and ${articles.length} published articles.`,
    );
  } else {
    console.error(
      "Sitemap could not fetch Shopify blogs and articles:",
      blogDataResult.reason,
    );
  }

  // 5. Add approved and published AI-assisted SEO landing pages only
  if (seoPagesResult.status === "fulfilled") {
    for (const page of seoPagesResult.value) {
      if (!page.slug) continue;

      const path = `/shop-by/${encodeURIComponent(page.slug)}`;

      sitemapEntries.set(path, {
        url: `${SITE_URL}${path}`,
        lastModified: new Date(page.updated_at),
        changeFrequency: "monthly",
        priority: 0.65,
      });
    }
  } else {
    console.error(
      "Sitemap could not fetch approved SEO pages:",
      seoPagesResult.reason,
    );
  }

  // 6. Remove duplicate URLs and return the complete sitemap
  return Array.from(sitemapEntries.values());
}
