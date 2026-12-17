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
    pattern: /material|fabric|composition/i,
    url: "https://schema.org/material",
  },
  {
    pattern: /pattern/i,
    url: "https://schema.org/pattern",
  },
  {
    pattern: /gender|audience/i,
    url: "https://schema.org/suggestedGender",
  },
];

function cleanDescription(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getTagValue(
  tags: string[],
  prefix: string,
): string {
  const tag = tags.find((item) =>
    item
      .toLowerCase()
      .startsWith(`${prefix.toLowerCase()}:`),
  );

  return tag
    ? tag.slice(tag.indexOf(":") + 1).trim()
    : "";
}

function normaliseGender(
  value: string,
): string | undefined {
  const gender = value.trim().toLowerCase();

  if (/^(men|mens|male)$/.test(gender)) {
    return "male";
  }

  if (/^(women|womens|female)$/.test(gender)) {
    return "female";
  }

  if (gender === "unisex") {
    return "unisex";
  }

  return undefined;
}

function getAudience(value: string) {
  const suggestedGender = normaliseGender(value);

  if (!suggestedGender) {
    return undefined;
  }

  return {
    "@type": "PeopleAudience",
    suggestedGender,
  };
}

function getOptionProperties(
  selectedOptions: ShopifyProduct["variants"][number]["selectedOptions"],
): Record<string, unknown> {
  return selectedOptions.reduce<
    Record<string, unknown>
  >((properties, option) => {
    const match = OPTION_SCHEMA_TYPES.find(
      (item) => item.pattern.test(option.name),
    );

    const value = option.value.trim();

    if (!match || !value) {
      return properties;
    }

    if (
      match.url ===
      "https://schema.org/suggestedGender"
    ) {
      const audience = getAudience(value);

      return audience
        ? {
            ...properties,
            audience,
          }
        : properties;
    }

    const property = match.url.replace(
      "https://schema.org/",
      "",
    );

    return {
      ...properties,
      [property]: value,
    };
  }, {});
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

  const varyingOptions = activeOptions.filter(
    (option) => {
      const uniqueValues = new Set(
        option.values
          .map((value) => value.trim())
          .filter(Boolean),
      );

      return (
        uniqueValues.size > 1 &&
        OPTION_SCHEMA_TYPES.some((item) =>
          item.pattern.test(option.name),
        )
      );
    },
  );

  const variesBy = Array.from(
    new Set(
      varyingOptions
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

  const commonOptionAttributes =
    activeOptions.reduce<Record<string, unknown>>(
      (properties, option) => {
        const uniqueValues = Array.from(
          new Set(
            option.values
              .map((value) => value.trim())
              .filter(Boolean),
          ),
        );

        if (uniqueValues.length !== 1) {
          return properties;
        }

        return {
          ...properties,
          ...getOptionProperties([
            {
              name: option.name,
              value: uniqueValues[0],
            },
          ]),
        };
      },
      {},
    );

  const hasVaryingOption = (pattern: RegExp) =>
    varyingOptions.some((option) =>
      pattern.test(option.name),
    );

  const materialFromTags =
    getTagValue(product.tags, "composition") ||
    getTagValue(product.tags, "material") ||
    getTagValue(product.tags, "fabric");

  const colourFromTags =
    getTagValue(product.tags, "colour") ||
    getTagValue(product.tags, "color");

  const genderTag =
    product.tags.find((tag) =>
      /^(men|mens|women|womens|unisex|male|female)$/i.test(
        tag.trim(),
      ),
    ) ||
    getTagValue(product.tags, "gender") ||
    getTagValue(product.tags, "audience");

  const audienceFromTags = genderTag
    ? getAudience(genderTag)
    : undefined;

  const sharedAttributes = {
    ...commonOptionAttributes,

    ...(materialFromTags &&
    !("material" in commonOptionAttributes) &&
    !hasVaryingOption(
      /material|fabric|composition/i,
    )
      ? { material: materialFromTags }
      : {}),

    ...(colourFromTags &&
    !("color" in commonOptionAttributes) &&
    !hasVaryingOption(/colou?r/i)
      ? { color: colourFromTags }
      : {}),

    ...(audienceFromTags &&
    !("audience" in commonOptionAttributes) &&
    !hasVaryingOption(/gender|audience/i)
      ? { audience: audienceFromTags }
      : {}),
  };

  const firstValidVariant = product.variants.find(
    (variant) =>
      Number.isFinite(
        Number(variant.price.amount),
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

      const variantAttributes =
        getOptionProperties(
          variant.selectedOptions.filter(
            (selectedOption) =>
              varyingOptions.some(
                (option) =>
                  option.name.toLowerCase() ===
                  selectedOption.name.toLowerCase(),
              ),
          ),
        );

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
        ...variantAttributes,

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
          ...sharedAttributes,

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
          ...sharedAttributes,

          ...(firstValidVariant
            ? getOptionProperties(
                firstValidVariant.selectedOptions,
              )
            : {}),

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
