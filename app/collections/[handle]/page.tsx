import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CollectionClient from "./collection-client";
import {
  getCollectionSeoByHandle,
  getShopifyCollectionByHandle,
} from "@/lib/shopify";

const INITIAL_PAGE_SIZE = 24;

type CollectionMetadataProps = {
  params: Promise<{
    handle: string;
  }>;
};

function cleanCollectionDescription(
  value: string,
  fallback: string,
) {
  const cleaned = value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return (cleaned || fallback)
    .slice(0, 160)
    .trim();
}

export async function generateMetadata({
  params,
}: CollectionMetadataProps): Promise<Metadata> {
  const { handle: rawHandle } = await params;
  const handle = rawHandle.trim().toLowerCase();

  const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
      /\/+$/,
      "",
    ) || "https://thedrippeddistrict.com";

  if (
    !/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle)
  ) {
    return {
      title:
        "Collection Not Found | The Dripped District",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  // Shop All is a virtual collection,
  // not a regular Shopify collection.
  if (handle === "all") {
    const title = "Shop All Clothing & Footwear";

    const description =
      "Shop all clothing, tracksuits, jackets and trainers at The Dripped District. Explore our complete collection of streetwear and footwear.";

    const canonicalUrl = `${SITE_URL}/collections/all`;

    return {
      title,
      description,

      alternates: {
        canonical: canonicalUrl,
      },

      openGraph: {
        title,
        description,
        siteName: "THE DRIPPED DISTRICT",
        type: "website",
        url: canonicalUrl,
      },

      twitter: {
        card: "summary",
        title,
        description,
      },
    };
  }

  let collection;

  try {
    collection =
      await getCollectionSeoByHandle(handle);
  } catch (error) {
    console.error(
      "Collection SEO metadata fetch failed:",
      error,
    );

    return {
      title:
        "Shop Collections | The Dripped District",
      description:
        "Explore collections from The Dripped District.",
    };
  }

  if (!collection) {
    return {
      title:
        "Collection Not Found | The Dripped District",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const rawTitle =
    collection.seo?.title?.trim() ||
    collection.title;

  const title =
    rawTitle
      .replace(
        /\s*(?:\||–|-)\s*The Dripped District\s*$/i,
        "",
      )
      .trim() || collection.title;

  const description = cleanCollectionDescription(
    collection.seo?.description ||
      collection.description,
    `Explore ${collection.title} at The Dripped District. Discover our curated fashion and footwear selection.`,
  );

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
      /\/+$/,
      "",
    );

  const canonicalUrl = siteUrl
    ? `${siteUrl}/collections/${encodeURIComponent(handle)}`
    : undefined;

  const image = collection.image;

  return {
    title,
    description,

    ...(canonicalUrl
      ? {
          alternates: {
            canonical: canonicalUrl,
          },
        }
      : {}),

    openGraph: {
      title,
      description,
      siteName: "THE DRIPPED DISTRICT",
      type: "website",

      ...(canonicalUrl
        ? { url: canonicalUrl }
        : {}),

      ...(image
        ? {
            images: [
              {
                url: image.url,
                alt:
                  image.altText ||
                  collection.title,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: image
        ? "summary_large_image"
        : "summary",
      title,
      description,

      ...(image ? { images: [image.url] } : {}),
    },
  };
}

type CollectionPageProps = {
  params: Promise<{ handle: string }>;
};

export default async function CollectionPage({
  params,
}: CollectionPageProps) {
  const { handle: rawHandle } = await params;
  const handle = rawHandle.trim().toLowerCase();

  if (!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle))
    notFound();

  let result: Awaited<
    ReturnType<
      typeof getShopifyCollectionByHandle
    >
  >;
  try {
    result = await getShopifyCollectionByHandle(
      handle,
      INITIAL_PAGE_SIZE,
    );
  } catch (error) {
    console.error(
      `Could not render Shopify collection "${handle}":`,
      error,
    );

    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-white px-5 py-16 text-black">
        <div className="max-w-[560px] text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.24em] text-black/40">
            THE DRIPPED DISTRICT / SHOP COLLECTION
          </p>
          <h1 className="mt-5 text-3xl font-black uppercase tracking-[-0.06em] sm:text-4xl">
            Collection unavailable
          </h1>
          <p className="mt-4 text-sm leading-6 text-black/55">
            We could not connect to Shopify to
            load this collection. Please refresh
            the page or try again shortly.
          </p>
          <a
            href={`/collections/${encodeURIComponent(handle)}`}
            className="mt-7 inline-flex h-12 items-center justify-center border border-black bg-black px-7 text-[9px] font-black uppercase tracking-[0.17em] text-white transition-colors hover:bg-white hover:text-black"
          >
            Try again
          </a>
        </div>
      </main>
    );
  }

  if (!result) notFound();

  return (
    <CollectionClient
      key={`${result.collection.handle}-${result.collection.source ?? "collection"}`}
      collection={result.collection}
      initialProducts={result.products}
      initialPageInfo={result.pageInfo}
    />
  );
}
