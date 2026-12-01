import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PremiumProductPage from "@/components/premium-product-page";
import {
  getProductByHandle,
  getProductRecommendations,
} from "@/lib/shopify";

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

export default async function ProductRoute({
  params,
}: ProductRouteProps) {
  const { handle } = await params;
  const product =
    await getProductByHandle(handle);

  if (!product) notFound();

  // Recommendations are supplementary: a recommendations API issue should
  // never prevent the main product page from rendering.
  const relatedProducts =
    await getProductRecommendations(
      product.id,
      product.vendor,
      product.productType,
    ).catch((error) => {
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
