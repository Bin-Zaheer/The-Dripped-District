import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import ProductJsonLd from "@/components/seo/ProductJsonLd";
import { SITE_URL, SITE_NAME } from "@/lib/site";

import PremiumProductPage from "@/components/premium-product-page";
import {
  getProductByHandle,
  getProductRecommendations,
  type ShopifyProduct,
  type ShopifyVariant,
} from "@/lib/shopify";

type ProductRouteProps = {
  params: Promise<{ handle: string }>;
};

// const SITE_URL = (
//   process.env.NEXT_PUBLIC_SITE_URL ||
//   "https://thedrippeddistrict.com"
// )
//   .trim()
//   .replace(/\/+$/, "");

function stripHtml(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateDescription(
  value: string,
  max = 160,
) {
  const clean = stripHtml(value);

  if (clean.length <= max) return clean;

  return `${clean
    .slice(0, max - 1)
    .replace(/\s+\S*$/, "")
    .trim()}…`;
}

function productImageAlt(
  product: ShopifyProduct,
) {
  const existing =
    product.featuredImage?.altText?.trim();

  if (
    existing &&
    !/^(image|img|photo|product image)$/i.test(
      existing,
    )
  ) {
    return existing;
  }

  const brand =
    product.vendor &&
    !product.title
      .toLowerCase()
      .includes(product.vendor.toLowerCase())
      ? `${product.vendor} `
      : "";

  return `${brand}${product.title} – product image`;
}

type VariantDimension = {
  optionName: string;
  property:
    | "size"
    | "color"
    | "material"
    | "pattern";
  schemaUrl: string;
};

function getVariantDimensions(
  product: ShopifyProduct,
): VariantDimension[] {
  const mapped: VariantDimension[] = [];

  for (const option of product.options) {
    const name = option.name.trim().toLowerCase();

    let dimension: VariantDimension | null = null;

    if (/size/.test(name)) {
      dimension = {
        optionName: option.name,
        property: "size",
        schemaUrl: "https://schema.org/size",
      };
    } else if (/colou?r|colourway/.test(name)) {
      dimension = {
        optionName: option.name,
        property: "color",
        schemaUrl: "https://schema.org/color",
      };
    } else if (
      /material|fabric|composition/.test(name)
    ) {
      dimension = {
        optionName: option.name,
        property: "material",
        schemaUrl: "https://schema.org/material",
      };
    } else if (/pattern/.test(name)) {
      dimension = {
        optionName: option.name,
        property: "pattern",
        schemaUrl: "https://schema.org/pattern",
      };
    }

    if (dimension) {
      mapped.push(dimension);
    }
  }

  return mapped.filter((dimension) => {
    const values = new Set<string>();

    for (const variant of product.variants) {
      const value = variant.selectedOptions.find(
        (option) =>
          option.name === dimension.optionName,
      )?.value;

      if (value) {
        values.add(value);
      }
    }

    return values.size > 1;
  });
}

function createVariantUrl(
  canonicalUrl: string,
  variantId: string,
) {
  const url = new URL(canonicalUrl);
  url.searchParams.set("variant", variantId);

  return url.toString();
}

function createVariantOffer(
  variant: ShopifyVariant,
  canonicalUrl: string,
) {
  const price = Number(variant.price.amount);

  if (!Number.isFinite(price)) return null;

  const compareAtPrice = variant.compareAtPrice
    ? Number(variant.compareAtPrice.amount)
    : null;

  const hasDiscount =
    compareAtPrice !== null &&
    Number.isFinite(compareAtPrice) &&
    compareAtPrice > price;

  return {
    "@type": "Offer",
    url: createVariantUrl(
      canonicalUrl,
      variant.id,
    ),
    price,
    priceCurrency: variant.price.currencyCode,

    availability: variant.availableForSale
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",

    ...(hasDiscount
      ? {
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: compareAtPrice,
            priceCurrency:
              variant.compareAtPrice!
                .currencyCode,
            priceType:
              "https://schema.org/StrikethroughPrice",
          },
        }
      : {}),
  };
}

function buildProductStructuredData(
  product: ShopifyProduct,
  canonicalUrl: string,
) {
  const description = stripHtml(
    product.description,
  );

  const images = [
    product.featuredImage?.url,
    ...product.images.map((image) => image.url),
  ].filter((image): image is string =>
    Boolean(image),
  );

  const uniqueImages = [...new Set(images)];

  const dimensions =
    getVariantDimensions(product);

  const useProductGroup =
    product.variants.length > 1 &&
    dimensions.length > 0;

  const commonProperties = {
    name: product.title,

    ...(description && { description }),

    ...(uniqueImages.length > 0 && {
      image: uniqueImages,
    }),

    ...(product.vendor && {
      brand: {
        "@type": "Brand",
        name: product.vendor,
      },
    }),
  };

  if (useProductGroup) {
    const variants = product.variants.map(
      (variant) => {
        const selectedValues = Object.fromEntries(
          variant.selectedOptions.map(
            (option) => [
              option.name,
              option.value,
            ],
          ),
        );

        const variantProperties: Record<
          string,
          string
        > = {};

        for (const dimension of dimensions) {
          const value =
            selectedValues[dimension.optionName];

          if (value) {
            variantProperties[
              dimension.property
            ] = value;
          }
        }

        const variantValues =
          variant.selectedOptions
            .map((option) => option.value)
            .filter(
              (value) =>
                value !== "Default Title",
            );

        const variantUrl = createVariantUrl(
          canonicalUrl,
          variant.id,
        );

        const variantImage =
          variant.image?.url ||
          product.featuredImage?.url;

        const offer = createVariantOffer(
          variant,
          canonicalUrl,
        );

        return {
          "@type": "Product",
          "@id": `${variantUrl}#product`,

          name: variantValues.length
            ? `${product.title} - ${variantValues.join(" / ")}`
            : product.title,

          ...(variant.sku && {
            sku: variant.sku,
          }),

          ...(variantImage && {
            image: [variantImage],
          }),

          ...variantProperties,

          ...(offer && {
            offers: offer,
          }),
        };
      },
    );

    return {
      "@context": "https://schema.org",
      "@type": "ProductGroup",
      "@id": `${canonicalUrl}#product-group`,

      ...commonProperties,

      url: canonicalUrl,
      productGroupID: product.id,

      variesBy: dimensions.map(
        (dimension) => dimension.schemaUrl,
      ),

      hasVariant: variants,
    };
  }

  // Products without supported variant dimensions.
  // If multiple offers exist, represent the price range using AggregateOffer.
  const offers = product.variants.flatMap(
    (variant) => {
      const offer = createVariantOffer(
        variant,
        canonicalUrl,
      );

      return offer ? [offer] : [];
    },
  );

  let offerData:
    | Record<string, unknown>
    | undefined;

  if (offers.length === 1) {
    offerData = offers[0];
  } else if (offers.length > 1) {
    const prices = offers.map(
      (offer) => offer.price,
    );

    offerData = {
      "@type": "AggregateOffer",
      priceCurrency: offers[0].priceCurrency,
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: offers.length,
      offers,
    };
  }

  const firstVariant = product.variants[0];

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,

    ...commonProperties,

    ...(firstVariant?.sku && {
      sku: firstVariant.sku,
    }),

    ...(offerData && {
      offers: offerData,
    }),
  };
}

function buildBreadcrumbStructuredData(
  product: ShopifyProduct,
  canonicalUrl: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop",
        item: `${SITE_URL}/collections/all`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.title,
        item: canonicalUrl,
      },
    ],
  };
}

type Props = {
  params: Promise<{ handle: string }>;
};

function cleanDescription(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}

function cleanTitle(value: string) {
  return value
    .replace(
      /\s*(?:\||–|-)\s*The Dripped District\s*$/i,
      "",
    )
    .trim();
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { handle } = await params;

  const product =
    await getProductByHandle(handle);

  if (!product) {
    return {
      title: "Product Not Found",

      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = cleanTitle(
    product.seo?.title?.trim() || product.title,
  );

  const description = cleanDescription(
    product.seo?.description ||
      product.description ||
      `Explore ${product.title} at ${SITE_NAME}.`,
  );

  const canonicalUrl = `${SITE_URL}/products/${encodeURIComponent(product.handle)}`;

  const image = product.featuredImage;

  return {
    title,

    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      type: "website",
      url: canonicalUrl,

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

  const canonicalUrl = `${SITE_URL}/products/${encodeURIComponent(handle)}`;

  const productJsonLd =
    buildProductStructuredData(
      product,
      canonicalUrl,
    );

  const breadcrumbJsonLd =
    buildBreadcrumbStructuredData(
      product,
      canonicalUrl,
    );

  const structuredData = [
    productJsonLd,
    breadcrumbJsonLd,
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            structuredData,
          ).replace(/</g, "\\u003c"),
        }}
      />
      <ProductJsonLd product={product} />

      <PremiumProductPage
        key={product.id}
        product={product}
        relatedProducts={relatedProducts}
      />
    </>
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
