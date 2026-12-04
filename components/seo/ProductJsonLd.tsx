import type { ShopifyProduct } from "@/lib/shopify";
import { SITE_URL } from "@/lib/site";

type Props = {
  product: ShopifyProduct;
};

const OPTION_SCHEMA_TYPES = [
  {
    pattern: /colou?r/i,
    url: "https://schema.org/color",
  },
  {
    pattern: /size/i,
    url: "https://schema.org/size",
  },
  {
    pattern: /material|fabric/i,
    url: "https://schema.org/material",
  },
  {
    pattern: /pattern/i,
    url: "https://schema.org/pattern",
  },
  {
    pattern: /gender/i,
    url: "https://schema.org/suggestedGender",
  },
];

function cleanDescription(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function ProductJsonLd({
  product,
}: Props) {
  const canonicalUrl = `${SITE_URL}/products/${encodeURIComponent(product.handle)}`;

  const description = cleanDescription(
    product.seo?.description ||
      product.description ||
      "",
  );

  const images = Array.from(
    new Set(
      [
        product.featuredImage?.url,
        ...product.images.map(
          (image) => image.url,
        ),
      ].filter((url): url is string =>
        Boolean(url),
      ),
    ),
  );

  const activeOptions = product.options.filter(
    (option) =>
      !(
        option.name.toLowerCase() === "title" &&
        option.values.length === 1 &&
        option.values[0] === "Default Title"
      ),
  );

  const variesBy = Array.from(
    new Set(
      activeOptions
        .map((option) => {
          const match = OPTION_SCHEMA_TYPES.find(
            (item) =>
              item.pattern.test(option.name),
          );

          return match?.url;
        })
        .filter((value): value is string =>
          Boolean(value),
        ),
    ),
  );

  const variants = product.variants
    .map((variant) => {
      const price = Number(variant.price.amount);

      if (!Number.isFinite(price)) {
        return null;
      }

      const optionDescription =
        variant.selectedOptions
          .filter(
            (option) =>
              option.value &&
              option.value !== "Default Title",
          )
          .map(
            (option) =>
              `${option.name}: ${option.value}`,
          )
          .join(", ");

      const variantName =
        optionDescription ||
        (variant.title !== "Default Title"
          ? variant.title
          : "");

      const variantImage =
        variant.image?.url ||
        product.featuredImage?.url;

      return {
        "@type": "Product",

        "@id": `${canonicalUrl}#variant-${encodeURIComponent(variant.id)}`,

        name: variantName
          ? `${product.title} - ${variantName}`
          : product.title,

        ...(variant.sku
          ? { sku: variant.sku }
          : {}),

        ...(variantImage
          ? { image: [variantImage] }
          : images.length
            ? { image: images }
            : {}),

        offers: {
          "@type": "Offer",

          url: `${canonicalUrl}?variant=${encodeURIComponent(variant.id)}`,

          priceCurrency:
            variant.price.currencyCode,

          price: variant.price.amount,

          availability: variant.availableForSale
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",

          seller: {
            "@id": `${SITE_URL}/#organization`,
          },
        },
      };
    })
    .filter((variant) => variant !== null);

  const brand = product.vendor
    ? {
        "@type": "Brand",
        name: product.vendor,
      }
    : undefined;

  const mainProduct =
    variants.length > 1
      ? {
          "@type": "ProductGroup",

          "@id": `${canonicalUrl}#product-group`,

          name: product.title,

          productGroupID: product.id,

          url: canonicalUrl,

          ...(description ? { description } : {}),

          ...(brand ? { brand } : {}),

          ...(images.length
            ? { image: images }
            : {}),

          ...(product.productType
            ? { category: product.productType }
            : {}),

          ...(variesBy.length
            ? { variesBy }
            : {}),

          hasVariant: variants,
        }
      : {
          "@type": "Product",

          "@id": `${canonicalUrl}#product`,

          name: product.title,

          url: canonicalUrl,

          ...(description ? { description } : {}),

          ...(images.length
            ? { image: images }
            : {}),

          ...(brand ? { brand } : {}),

          ...(product.productType
            ? { category: product.productType }
            : {}),

          ...(variants[0]?.sku
            ? { sku: variants[0].sku }
            : {}),

          ...(variants[0]?.offers
            ? { offers: variants[0].offers }
            : {}),
        };

  const breadcrumbs = {
    "@type": "BreadcrumbList",

    "@id": `${canonicalUrl}#breadcrumbs`,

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

  const structuredData = {
    "@context": "https://schema.org",

    "@graph": [mainProduct, breadcrumbs],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(
          structuredData,
        ).replace(/</g, "\\u003c"),
      }}
    />
  );
}
