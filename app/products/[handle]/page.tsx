import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PremiumProductPage from "@/components/premium-product-page";
import {
  getProductByHandle,
  getProductRecommendations,
} from "@/lib/shopify";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";

type ProductRouteProps = {
  params: Promise<{ handle: string }>;
};

export async function generateMetadata({
  params,
}: ProductRouteProps): Promise<Metadata> {
  const { handle } = await params;

  const product =
    await getProductByHandle(handle);

  if (!product) {
    return {
      title:
        "Product Not Found | The Dripped District",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    product.seo?.title?.trim() ||
    `${product.title} | The Dripped District`;

  const descriptionText =
    product.seo?.description?.trim() ||
    product.description;

  const description =
    descriptionText
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160) ||
    `Discover ${product.title} at The Dripped District. Explore our latest fashion selection.`;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
      /\/+$/,
      "",
    );

  const canonicalUrl = siteUrl
    ? `${siteUrl}/products/${encodeURIComponent(handle)}`
    : undefined;

  const image = product.featuredImage;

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
                  image.altText || product.title,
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

export default function ProductRoute({
  params,
}: ProductRouteProps) {
  return (
    <Suspense fallback={<ProductRouteLoading />}>
      <ProductRouteContent params={params} />
    </Suspense>
  );
}

async function ProductRouteContent({
  params,
}: ProductRouteProps) {
  const { handle } = await params;

  const product =
    await getProductByHandle(handle);

  if (!product) notFound();

  // Recommendations are supplementary.
  // They should never prevent the main product page from rendering.
  const relatedProducts =
    await getProductRecommendations(
      product.id,
      product.vendor,
      product.productType,
    ).catch((error) => {
      unstable_rethrow(error);

      console.error(
        "Shopify product recommendations failed:",
        error,
      );

      return [];
    });

  return (
    <PremiumProductPage
      key={product.id}
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

function ProductRouteLoading() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-8 h-3 w-40 animate-pulse bg-black/10" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.22fr_0.78fr] lg:gap-12">
          <div>
            <div className="aspect-[4/4.55] animate-pulse bg-black/[0.06]" />

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="aspect-square animate-pulse bg-black/[0.06]" />
              <div className="aspect-square animate-pulse bg-black/[0.06]" />
            </div>
          </div>

          <div className="space-y-5">
            <div className="h-4 w-32 animate-pulse bg-black/10" />
            <div className="h-12 w-3/4 animate-pulse bg-black/10" />
            <div className="h-5 w-28 animate-pulse bg-black/10" />
            <div className="h-12 w-full animate-pulse bg-black/[0.06]" />
            <div className="h-14 w-full animate-pulse bg-black/[0.06]" />
          </div>
        </div>
      </div>
    </main>
  );
}
