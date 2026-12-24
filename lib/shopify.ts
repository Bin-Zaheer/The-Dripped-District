import "server-only";
import { cacheLife } from "next/cache";

const SHOPIFY_API_VERSION =
  process.env.SHOPIFY_API_VERSION || "2026-10";
const RAW_SHOPIFY_STORE_DOMAIN =
  process.env.SHOPIFY_STORE_DOMAIN;
const SHOPIFY_STOREFRONT_ACCESS_TOKEN =
  process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

export type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

export type ShopifyImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type ShopifySelectedOption = {
  name: string;
  value: string;
};

export type ShopifyVariant = {
  id: string;
  title: string;
  sku: string | null;
  image: ShopifyImage | null;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: ShopifyMoney;
  compareAtPrice: ShopifyMoney | null;
  selectedOptions: ShopifySelectedOption[];
};

export type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  seo: ShopifySEO;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  images: ShopifyImage[];
  options: ShopifyProductOption[];
  variants: ShopifyVariant[];
};

export type ShopifyProductCard = {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  priceRange: {
    minVariantPrice: ShopifyMoney;
  };
  productType?: string;
};

export type ShopifyCartLine = {
  id: string;
  quantity: number;
  cost: {
    amountPerQuantity: ShopifyMoney;
    subtotalAmount: ShopifyMoney;
    totalAmount: ShopifyMoney;
  };
  merchandise: {
    id: string;
    title: string;
    sku: string | null;
    image: ShopifyImage | null;
    selectedOptions: ShopifySelectedOption[];
    product: {
      title: string;
      handle: string;
      vendor: string;
      featuredImage: ShopifyImage | null;
    };
  };
};

export type ShopifyCartDetails = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: ShopifyMoney;
    totalAmount: ShopifyMoney;
  };
  lines: ShopifyCartLine[];
};

export type ShopifyListingProduct =
  ShopifyProductCard & {
    tags: string[];
    images: ShopifyImage[];
    compareAtPriceRange: {
      minVariantPrice: ShopifyMoney;
    };
  };

export type ShopifyListingPage = {
  products: ShopifyListingProduct[];
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export type ShopifySEO = {
  title: string | null;
  description: string | null;
};

const COLLECTION_SEO_BY_HANDLE_QUERY = /* GraphQL */ `
  query CollectionSeoByHandle($handle: String!) {
    collection(handle: $handle) {
      id
      handle
      title
      description

      seo {
        title
        description
      }

      image {
        url
        altText
        width
        height
      }
    }
  }
`;

const PRODUCT_BY_HANDLE_QUERY = /* GraphQL */ `
  query ProductByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      descriptionHtml
      seo {
        title
        description
      }
      vendor
      productType
      tags
      availableForSale
      featuredImage {
        url
        altText
        width
        height
      }
      images(first: 24) {
        nodes {
          url
          altText
          width
          height
        }
      }
      options {
        name
        values
      }
      variants(first: 100) {
        nodes {
          id
          title
          sku
          image {
            url
            altText
            width
            height
          }
          availableForSale
          quantityAvailable
          price {
            amount
            currencyCode
          }

          compareAtPrice {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
        }
      }
    }
  }
`;

const PRODUCT_RECOMMENDATIONS_QUERY = /* GraphQL */ `
  query ProductRecommendations($productId: ID!) {
    productRecommendations(
      productId: $productId
      intent: RELATED
    ) {
      id
      handle
      title
      vendor
      availableForSale
      featuredImage {
        url
        altText
        width
        height
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
  }
`;

const RELATED_PRODUCTS_FALLBACK_QUERY = /* GraphQL */ `
  query RelatedProductsFallback(
    $searchQuery: String!
  ) {
    products(
      first: 12
      query: $searchQuery
      sortKey: BEST_SELLING
    ) {
      nodes {
        id
        handle
        title
        vendor
        availableForSale
        featuredImage {
          url
          altText
          width
          height
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`;

const SHOPIFY_PRODUCT_SEARCH_QUERY = /* GraphQL */ `
  query SearchProducts(
    $query: String!
    $first: Int!
  ) {
    search(
      query: $query
      first: $first
      types: [PRODUCT]
      sortKey: RELEVANCE
    ) {
      nodes {
        ... on Product {
          id
          handle
          title
          vendor
          availableForSale

          featuredImage {
            url
            altText
            width
            height
          }

          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

const CREATE_CART_MUTATION = /* GraphQL */ `
  mutation CreateCart($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) {
      cart {
        id
        checkoutUrl
        totalQuantity
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_QUERY = /* GraphQL */ `
  query GetCart($cartId: ID!) {
    cart(id: $cartId) {
      id
      checkoutUrl
      totalQuantity
      cost {
        subtotalAmount {
          amount
          currencyCode
        }
        totalAmount {
          amount
          currencyCode
        }
      }
      lines(first: 50) {
        nodes {
          id
          quantity
          cost {
            amountPerQuantity {
              amount
              currencyCode
            }
            subtotalAmount {
              amount
              currencyCode
            }
            totalAmount {
              amount
              currencyCode
            }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              sku
              image {
                url
                altText
                width
                height
              }
              selectedOptions {
                name
                value
              }
              product {
                title
                handle
                vendor
                featuredImage {
                  url
                  altText
                  width
                  height
                }
              }
            }
          }
        }
      }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = /* GraphQL */ `
  mutation UpdateCartLines(
    $cartId: ID!
    $lines: [CartLineUpdateInput!]!
  ) {
    cartLinesUpdate(
      cartId: $cartId
      lines: $lines
    ) {
      cart {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = /* GraphQL */ `
  mutation RemoveCartLines(
    $cartId: ID!
    $lineIds: [ID!]!
  ) {
    cartLinesRemove(
      cartId: $cartId
      lineIds: $lineIds
    ) {
      cart {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const ADD_LINES_TO_CART_MUTATION = /* GraphQL */ `
  mutation AddLinesToCart(
    $cartId: ID!
    $lines: [CartLineInput!]!
  ) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        checkoutUrl
        totalQuantity
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const SHOPIFY_LISTING_PRODUCTS_QUERY = /* GraphQL */ `
  query ShopifyListingProducts(
    $first: Int!
    $after: String
  ) {
    products(
      first: $first
      after: $after
      sortKey: CREATED_AT
      reverse: true
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        vendor
        productType
        tags
        availableForSale
        featuredImage {
          url
          altText
          width
          height
        }
        images(first: 2) {
          nodes {
            url
            altText
            width
            height
          }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        compareAtPriceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`;

function getShopifyDomain() {
  const raw = RAW_SHOPIFY_STORE_DOMAIN?.trim();
  if (!raw) {
    throw new Error(
      "Shopify is not configured. Add SHOPIFY_STORE_DOMAIN to .env.local using your permanent your-store.myshopify.com domain.",
    );
  }

  const domain = raw
    .replace(/^https?:\/\//i, "")
    .split("/")[0]
    .replace(/\/+$/, "")
    .toLowerCase();

  if (
    !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(
      domain,
    )
  ) {
    throw new Error(
      `Invalid SHOPIFY_STORE_DOMAIN: "${raw}". Use the full permanent domain, for example your-store.myshopify.com (without https:// or a path).`,
    );
  }

  return domain;
}

async function shopifyFetch<T>(
  query: string,
  variables: Record<string, unknown>,
  noStore = false,
  buyerIp?: string,
  cacheInUseCacheScope = false,
): Promise<T> {
  if (!SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    throw new Error(
      "Shopify is not configured. Add SHOPIFY_STOREFRONT_ACCESS_TOKEN to .env.local.",
    );
  }

  const domain = getShopifyDomain();
  const response = await fetch(
    `https://${domain}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token":
          SHOPIFY_STOREFRONT_ACCESS_TOKEN,
        ...(buyerIp
          ? {
              "Shopify-Storefront-Buyer-IP":
                buyerIp,
            }
          : {}),
      },
      body: JSON.stringify({ query, variables }),
      ...(noStore
        ? { cache: "no-store" as const }
        : cacheInUseCacheScope
          ? {}
          : { next: { revalidate: 60 } }),
    },
  );

  if (!response.ok) {
    const errorBody = await response.text();

    console.error(
      "[SHOPIFY HTTP ERROR]",
      response.status,
      errorBody,
    );

    throw new Error(
      `Shopify Storefront API request failed (${response.status}): ${errorBody.slice(0, 1000)}`,
    );
  }

  const result =
    (await response.json()) as GraphQLResponse<T>;
  if (result.errors?.length) {
    console.error(
      "[SHOPIFY GRAPHQL ERROR]",
      result.errors,
    );

    throw new Error(
      result.errors
        .map((error) => error.message)
        .join("; "),
    );
  }
  if (!result.data)
    throw new Error(
      "Shopify returned an empty response.",
    );
  return result.data;
}

export async function getProductByHandle(
  handle: string,
): Promise<ShopifyProduct | null> {
  "use cache";
  cacheLife("minutes");
  const data = await shopifyFetch<{
    product:
      | (Omit<
          ShopifyProduct,
          "images" | "variants"
        > & {
          images: { nodes: ShopifyImage[] };
          variants: { nodes: ShopifyVariant[] };
        })
      | null;
  }>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle },
    false,
    undefined,
    true,
  );

  if (!data.product) return null;

  const { images, variants, ...product } =
    data.product;
  return {
    ...product,
    images: images.nodes,
    variants: variants.nodes,
  };
}

export async function getProductRecommendations(
  productId: string,
  vendor = "",
  productType = "",
): Promise<ShopifyProductCard[]> {
  "use cache";
  cacheLife("minutes");

  const data = await shopifyFetch<{
    productRecommendations:
      | ShopifyProductCard[]
      | null;
  }>(
    PRODUCT_RECOMMENDATIONS_QUERY,
    { productId },
    false,
    undefined,
    true,
  );

  const recommended = (
    data.productRecommendations ?? []
  )
    .filter((product) => product.id !== productId)
    .slice(0, 4);

  if (recommended.length > 0) return recommended;

  // Fallback: show products from the same brand or type.
  const term = vendor || productType;
  if (!term) return [];

  const field = vendor
    ? "vendor"
    : "product_type";

  const escapedTerm = term
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');

  const fallbackData = await shopifyFetch<{
    products: { nodes: ShopifyProductCard[] };
  }>(
    RELATED_PRODUCTS_FALLBACK_QUERY,
    {
      searchQuery: `${field}:"${escapedTerm}"`,
    },
    false,
    undefined,
    true,
  );

  return fallbackData.products.nodes
    .filter((product) => product.id !== productId)
    .slice(0, 4);
}

export async function createShopifyCart(
  variantId: string,
  quantity: number,
  buyerIp?: string,
) {
  const data = await shopifyFetch<{
    cartCreate: {
      cart: {
        id: string;
        checkoutUrl: string;
        totalQuantity: number;
      } | null;
      userErrors: {
        field: string[] | null;
        message: string;
      }[];
    };
  }>(
    CREATE_CART_MUTATION,
    {
      lines: [
        { merchandiseId: variantId, quantity },
      ],
    },
    true,
    buyerIp,
  );

  const result = data.cartCreate;
  if (result.userErrors.length) {
    throw new Error(
      result.userErrors
        .map((error) => error.message)
        .join("; "),
    );
  }
  if (!result.cart)
    throw new Error(
      "Shopify could not create the cart.",
    );
  return result.cart;
}

export async function addLineToShopifyCart(
  variantId: string,
  quantity: number,
  cartId?: string | null,
  buyerIp?: string,
): Promise<ShopifyCartDetails> {
  // Fetch current inventory without using cached data.
  const inventory =
    await getShopifyVariantStock(variantId);

  // Read existing cart so previously added quantity
  // of the same variant is included in stock validation.
  const existingCart = cartId
    ? await getShopifyCart(cartId)
    : null;

  assertVariantStock(
    inventory,
    existingCart,
    quantity,
  );

  // First addition: create Shopify cart.
  if (!cartId) {
    const createdCart = await createShopifyCart(
      variantId,
      quantity,
      buyerIp,
    );

    // Fetch complete cart with lines and costs.
    const completeCart = await getShopifyCart(
      createdCart.id,
    );

    if (!completeCart) {
      throw new Error(
        "Shopify created the cart but could not load its details.",
      );
    }

    return completeCart;
  }

  // Additional products: add to existing cart.
  const data = await shopifyFetch<{
    cartLinesAdd: {
      cart: { id: string } | null;
      userErrors: {
        field: string[] | null;
        message: string;
      }[];
    };
  }>(
    ADD_LINES_TO_CART_MUTATION,
    {
      cartId,
      lines: [
        {
          merchandiseId: variantId,
          quantity,
        },
      ],
    },
    true,
    buyerIp,
  );

  const result = data.cartLinesAdd;

  if (result.userErrors.length > 0) {
    throw new Error(
      result.userErrors
        .map((error) => error.message)
        .join("; "),
    );
  }

  if (!result.cart) {
    throw new Error(
      "Shopify could not update the cart.",
    );
  }

  // Always return complete cart.
  return fetchUpdatedCart(result.cart.id);
}

export type ShopifyProductOption = {
  name: string;
  values: string[];
};

export async function getShopifyCart(
  cartId: string,
): Promise<ShopifyCartDetails | null> {
  const data = await shopifyFetch<{
    cart:
      | (Omit<ShopifyCartDetails, "lines"> & {
          lines: { nodes: ShopifyCartLine[] };
        })
      | null;
  }>(CART_QUERY, { cartId }, true);

  if (!data.cart) return null;

  const { lines, ...cart } = data.cart;

  return {
    ...cart,
    lines: lines.nodes,
  };
}

const SHOPIFY_VARIANT_STOCK_QUERY = /* GraphQL */ `
  query ShopifyVariantStock($id: ID!) {
    node(id: $id) {
      ... on ProductVariant {
        id
        availableForSale
        quantityAvailable
      }
    }
  }
`;

type ShopifyVariantStock = {
  id: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
};

async function getShopifyVariantStock(
  variantId: string,
): Promise<ShopifyVariantStock> {
  const data = await shopifyFetch<{
    node: ShopifyVariantStock | null;
  }>(
    SHOPIFY_VARIANT_STOCK_QUERY,
    { id: variantId },
    true,
  );

  if (!data.node || data.node.id !== variantId) {
    throw new Error(
      "Could not verify this product's stock.",
    );
  }

  return data.node;
}

function assertVariantStock(
  variant: ShopifyVariantStock,
  cart: ShopifyCartDetails | null,
  requestedQuantity: number,
  replacingLineId?: string,
): void {
  if (!variant.availableForSale) {
    throw new Error(
      "This product option is currently unavailable.",
    );
  }

  // If Shopify does not return a finite stock quantity,
  // let Shopify's cart mutation perform the final validation.
  if (variant.quantityAvailable == null) {
    return;
  }

  const alreadyInCart = (cart?.lines ?? [])
    .filter(
      (line) =>
        line.merchandise.id === variant.id &&
        line.id !== replacingLineId,
    )
    .reduce(
      (total, line) => total + line.quantity,
      0,
    );

  const availableToAdd = Math.max(
    0,
    variant.quantityAvailable - alreadyInCart,
  );

  if (requestedQuantity > availableToAdd) {
    if (alreadyInCart > 0) {
      throw new Error(
        `Your bag already contains ${alreadyInCart} of this item. Only ${variant.quantityAvailable} are available in total, so you can add ${availableToAdd} more.`,
      );
    }

    throw new Error(
      `Only ${variant.quantityAvailable} of this item are currently available.`,
    );
  }
}

// Internal helper: always return the complete updated cart.
async function fetchUpdatedCart(
  cartId: string,
): Promise<ShopifyCartDetails> {
  const cart = await getShopifyCart(cartId);

  if (!cart) {
    throw new Error(
      "Your Shopify cart has expired. Please add the item again.",
    );
  }

  return cart;
}

export async function updateShopifyCartLine(
  cartId: string,
  lineId: string,
  quantity: number,
): Promise<ShopifyCartDetails> {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 10
  ) {
    throw new Error("Invalid cart quantity.");
  }

  // Load the existing cart and locate the line.
  const currentCart =
    await getShopifyCart(cartId);

  if (!currentCart) {
    throw new Error(
      "Your cart has expired. Please add the item again.",
    );
  }

  const currentLine = currentCart.lines.find(
    (line) => line.id === lineId,
  );

  if (!currentLine) {
    throw new Error(
      "This cart item could not be found.",
    );
  }

  // Get latest stock for the selected variant.
  const inventory = await getShopifyVariantStock(
    currentLine.merchandise.id,
  );

  // Exclude the line being edited, then validate
  // its new quantity against all other matching lines.
  assertVariantStock(
    inventory,
    currentCart,
    quantity,
    lineId,
  );

  const data = await shopifyFetch<{
    cartLinesUpdate: {
      cart: { id: string } | null;
      userErrors: {
        field: string[] | null;
        message: string;
      }[];
    };
  }>(
    CART_LINES_UPDATE_MUTATION,
    {
      cartId,
      lines: [{ id: lineId, quantity }],
    },
    true,
  );

  const result = data.cartLinesUpdate;

  if (result.userErrors.length > 0) {
    throw new Error(
      result.userErrors
        .map((error) => error.message)
        .join("; "),
    );
  }

  if (!result.cart) {
    throw new Error(
      "Could not update cart quantity.",
    );
  }

  return fetchUpdatedCart(result.cart.id);
}

export async function removeShopifyCartLine(
  cartId: string,
  lineId: string,
): Promise<ShopifyCartDetails> {
  const data = await shopifyFetch<{
    cartLinesRemove: {
      cart: { id: string } | null;
      userErrors: {
        field: string[] | null;
        message: string;
      }[];
    };
  }>(
    CART_LINES_REMOVE_MUTATION,
    {
      cartId,
      lineIds: [lineId],
    },
    true,
  );

  const result = data.cartLinesRemove;

  if (result.userErrors.length > 0) {
    throw new Error(
      result.userErrors
        .map((error) => error.message)
        .join("; "),
    );
  }

  if (!result.cart) {
    throw new Error(
      "Could not remove cart item.",
    );
  }

  return fetchUpdatedCart(result.cart.id);
}

export async function searchShopifyProducts(
  searchTerm: string,
  limit = 6,
): Promise<ShopifyProductCard[]> {
  const term = searchTerm
    .trim()
    .replace(/\s+/g, " ");

  if (term.length < 2) return [];

  if (term.length > 100) {
    throw new Error(
      "Search term must not exceed 100 characters.",
    );
  }

  const first = Math.max(1, Math.min(limit, 24));

  // Escape special Shopify search characters.
  const escapedTerm = term.replace(
    /([\\:"()])/g,
    "\\$1",
  );

  // Search product titles, vendors, descriptions,
  // product types and tags.
  const searchQuery = [
    `"${escapedTerm}"`,
    `vendor:"${escapedTerm}"`,
    `title:"${escapedTerm}"`,
    `product_type:"${escapedTerm}"`,
    `tag:"${escapedTerm}"`,
  ].join(" OR ");

  const data = await shopifyFetch<{
    search: {
      nodes: ShopifyProductCard[];
    };
  }>(
    SHOPIFY_PRODUCT_SEARCH_QUERY,
    {
      query: searchQuery,
      first,
    },
    true,
  );

  // Remove duplicate products while preserving relevance.
  const uniqueProducts = new Map<
    string,
    ShopifyProductCard
  >();

  for (const product of data.search.nodes) {
    uniqueProducts.set(product.id, product);
  }

  return Array.from(
    uniqueProducts.values(),
  ).slice(0, first);
}

export async function getShopifyProductListing(
  first = 250,
  after: string | null = null,
  cacheInUseCacheScope = false,
): Promise<ShopifyListingPage> {
  const limit = Math.max(
    1,
    Math.min(Math.trunc(first), 250),
  );

  const data = await shopifyFetch<{
    products: {
      nodes: Array<
        Omit<ShopifyListingProduct, "images"> & {
          images: { nodes: ShopifyImage[] };
        }
      >;
      pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
      };
    };
  }>(
    SHOPIFY_LISTING_PRODUCTS_QUERY,
    { first: limit, after },
    !cacheInUseCacheScope,
    undefined,
    cacheInUseCacheScope,
  );

  return {
    products: data.products.nodes.map(
      ({ images, ...product }) => ({
        ...product,
        images: images.nodes,
      }),
    ),
    pageInfo: data.products.pageInfo,
  };
}

export async function getHomepageShopifyProductListing(): Promise<ShopifyListingPage> {
  "use cache";

  cacheLife("minutes");

  return getShopifyProductListing(
    250,
    null,
    true,
  );
}

/*
  REPLACE the previous Shopify Collections block at the bottom of lib/shopify.ts
  with this entire block. Do not append a duplicate block.

  It reuses the existing private shopifyFetch(), ShopifyImage,
  ShopifyMoney and ShopifyProductCard definitions.
*/

export type ShopifyCollectionProduct =
  ShopifyProductCard & {
    tags: string[];
    images: ShopifyImage[];
    compareAtPriceRange: {
      minVariantPrice: ShopifyMoney;
    };
  };

export type ShopifyCollectionSummary = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ShopifyImage | null;
  source?:
    | "shopify-collection"
    | "product-search";
};

export type ShopifyCollectionPageInfo = {
  hasNextPage: boolean;
  endCursor: string | null;
};

export type ShopifyCollectionListing = {
  collection: ShopifyCollectionSummary;
  products: ShopifyCollectionProduct[];
  pageInfo: ShopifyCollectionPageInfo;
};

type ShopifyCollectionCandidate =
  ShopifyCollectionSummary;

const SHOPIFY_COLLECTION_BY_HANDLE_QUERY = /* GraphQL */ `
  query ShopifyCollectionByHandle(
    $handle: String!
    $first: Int!
    $after: String
  ) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image {
        url
        altText
        width
        height
      }
      products(first: $first, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          id
          handle
          title
          vendor
          productType
          tags
          availableForSale
          featuredImage {
            url
            altText
            width
            height
          }
          images(first: 2) {
            nodes {
              url
              altText
              width
              height
            }
          }
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
          compareAtPriceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

const SHOPIFY_COLLECTION_TITLE_SEARCH_QUERY = /* GraphQL */ `
  query ShopifyCollectionTitleSearch(
    $query: String!
    $first: Int!
  ) {
    collections(
      first: $first
      query: $query
      sortKey: RELEVANCE
    ) {
      nodes {
        id
        handle
        title
        description
        image {
          url
          altText
          width
          height
        }
      }
    }
  }
`;

function normaliseShopifyCollectionName(
  value: string,
): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getShopifyCollectionMatchScore(
  requestedSlug: string,
  candidate: ShopifyCollectionCandidate,
): number {
  const wanted = normaliseShopifyCollectionName(
    requestedSlug,
  );
  const title = normaliseShopifyCollectionName(
    candidate.title,
  );
  const handle = normaliseShopifyCollectionName(
    candidate.handle,
  );

  if (!wanted || (!title && !handle)) return 0;
  if (handle === wanted) return 100;
  if (title === wanted) return 100;
  if (title.startsWith(`${wanted} `)) return 90;
  if (handle.startsWith(`${wanted} `)) return 85;

  const wantedWords = wanted
    .split(" ")
    .filter(Boolean);
  const titleWords = new Set(
    title.split(" ").filter(Boolean),
  );
  const handleWords = new Set(
    handle.split(" ").filter(Boolean),
  );

  if (
    wantedWords.length > 0 &&
    wantedWords.every((word) =>
      titleWords.has(word),
    )
  ) {
    return 75;
  }
  if (
    wantedWords.length > 0 &&
    wantedWords.every((word) =>
      handleWords.has(word),
    )
  ) {
    return 70;
  }
  if (title.includes(wanted)) return 60;
  if (handle.includes(wanted)) return 55;
  return 0;
}

async function resolveShopifyCollectionHandle(
  requestedSlug: string,
): Promise<string | null> {
  // First try the exact Shopify handle. This is the fastest and most precise path.
  const exact = await shopifyFetch<{
    collection: { handle: string } | null;
  }>(
    /* GraphQL */ `
      query ShopifyExactCollectionHandle(
        $handle: String!
      ) {
        collection(handle: $handle) {
          handle
        }
      }
    `,
    { handle: requestedSlug },
    true,
  );

  if (exact.collection?.handle)
    return exact.collection.handle;

  // If the URL slug is a short label (e.g. "hoodies") but the Shopify
  // collection is titled "Hoodies & Sweatshirts" and has a longer handle,
  // search the published Storefront collections by title and resolve it.
  const searchTerm = requestedSlug
    .replace(/-/g, " ")
    .trim();
  const escapedSearchTerm = searchTerm
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
  const searchQuery = `title:"${escapedSearchTerm}"`;

  const matches = await shopifyFetch<{
    collections: {
      nodes: ShopifyCollectionCandidate[];
    };
  }>(
    SHOPIFY_COLLECTION_TITLE_SEARCH_QUERY,
    { query: searchQuery, first: 50 },
    true,
  );

  const ranked = (
    matches.collections?.nodes ?? []
  )
    .map((candidate) => ({
      candidate,
      score: getShopifyCollectionMatchScore(
        requestedSlug,
        candidate,
      ),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score)
        return b.score - a.score;
      // When two titles are equally relevant, prefer the more specific/shorter match.
      return (
        a.candidate.title.length -
        b.candidate.title.length
      );
    });

  return ranked[0]?.candidate.handle ?? null;
}

/**
 * Fetch a Shopify collection using either its exact handle or a matching
 * published collection title. URL aliases such as /collections/hoodies can
 * therefore resolve to a Shopify collection titled "Hoodies & Sweatshirts".
 */

/*
  SHOPIFY COLLECTION + SALE HELPERS

  INTEGRATION:
  Replace the previous Shopify Collections helper block at the bottom of your
  existing lib/shopify.ts with this complete block. Do not replace the original
  Shopify helper above it. Do not append this beside the old block, or duplicate
  type/function names will be created.

  This block reuses the existing private shopifyFetch(), ShopifyImage,
  ShopifyMoney and ShopifyProductCard definitions in lib/shopify.ts.
*/

// -----------------------------------------------------------------------------
// COLLECTIONS
// -----------------------------------------------------------------------------

type ShopifyCollectionIndexPage = {
  collections: {
    nodes: ShopifyCollectionCandidate[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
};

const SHOPIFY_COLLECTION_INDEX_QUERY = /* GraphQL */ `
  query ShopifyCollectionIndex(
    $first: Int!
    $after: String
  ) {
    collections(
      first: $first
      after: $after
      sortKey: TITLE
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        description
        image {
          url
          altText
          width
          height
        }
      }
    }
  }
`;

const SHOPIFY_COLLECTION_PRODUCTS_QUERY = /* GraphQL */ `
  query ShopifyCollectionProducts(
    $handle: String!
    $first: Int!
    $after: String
  ) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image {
        url
        altText
        width
        height
      }
      products(first: $first, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          id
          handle
          title
          vendor
          productType
          tags
          availableForSale
          featuredImage {
            url
            altText
            width
            height
          }
          images(first: 2) {
            nodes {
              url
              altText
              width
              height
            }
          }
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
          compareAtPriceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

const SHOPIFY_COLLECTION_PRODUCT_SEARCH_QUERY = /* GraphQL */ `
  query ShopifyProductsForCollectionSlug(
    $query: String!
    $first: Int!
    $after: String
  ) {
    products(
      first: $first
      after: $after
      query: $query
      sortKey: RELEVANCE
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        vendor
        productType
        tags
        availableForSale
        featuredImage {
          url
          altText
          width
          height
        }
        images(first: 2) {
          nodes {
            url
            altText
            width
            height
          }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        compareAtPriceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`;

function normaliseCollectionText(
  value: string,
): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function canonicalCollectionWord(
  value: string,
): string {
  const irregular: Record<string, string> = {
    accessories: "accessory",
    hoodies: "hoodie",
    sweatshirts: "sweatshirt",
    shirts: "shirt",
    jackets: "jacket",
    tracksuits: "tracksuit",
    joggers: "jogger",
    cargos: "cargo",
    trainers: "trainer",
    sneakers: "sneaker",
    trousers: "trouser",
    jeans: "jean",
    boots: "boot",
    caps: "cap",
    bags: "bag",
    wallets: "wallet",
    watches: "watch",
  };
  if (irregular[value]) return irregular[value];
  if (value.length > 4 && value.endsWith("ies")) {
    return `${value.slice(0, -3)}y`;
  }
  if (
    value.length > 3 &&
    value.endsWith("s") &&
    !value.endsWith("ss")
  ) {
    return value.slice(0, -1);
  }
  return value;
}

function collectionWords(
  value: string,
): string[] {
  return normaliseCollectionText(value)
    .split(" ")
    .filter(Boolean)
    .map(canonicalCollectionWord);
}

function scoreCollectionCandidate(
  requestedSlug: string,
  candidate: ShopifyCollectionCandidate,
): number {
  const wanted = normaliseCollectionText(
    requestedSlug.replace(/-/g, " "),
  );
  const title = normaliseCollectionText(
    candidate.title,
  );
  const handle = normaliseCollectionText(
    candidate.handle.replace(/-/g, " "),
  );
  const wantedWords = collectionWords(wanted);
  const candidateWords = new Set([
    ...collectionWords(title),
    ...collectionWords(handle),
  ]);

  if (!wanted || !candidateWords.size) return 0;
  if (handle === wanted) return 1200;
  if (title === wanted) return 1150;
  if (title.startsWith(`${wanted} `)) return 1050;
  if (handle.startsWith(`${wanted} `))
    return 1000;
  if (
    wantedWords.every((word) =>
      candidateWords.has(word),
    )
  ) {
    return 900 + wantedWords.length;
  }
  if (
    wantedWords.length === 1 &&
    candidateWords.has(wantedWords[0])
  ) {
    return 800;
  }
  return 0;
}

async function resolveShopifyCollection(
  requestedSlug: string,
): Promise<ShopifyCollectionCandidate | null> {
  const exact = await shopifyFetch<{
    collection: ShopifyCollectionCandidate | null;
  }>(
    /* GraphQL */ `
      query ExactShopifyCollection(
        $handle: String!
      ) {
        collection(handle: $handle) {
          id
          handle
          title
          description
          image {
            url
            altText
            width
            height
          }
        }
      }
    `,
    { handle: requestedSlug },
    true,
  );

  if (exact.collection) return exact.collection;

  // Do not rely on Shopify's title search parser for short aliases such as
  // "hoodies" -> "Hoodies & Sweatshirts". Read the published collection index
  // and compare the slug with each real collection title and handle instead.
  let cursor: string | null = null;
  let best: {
    candidate: ShopifyCollectionCandidate;
    score: number;
  } | null = null;
  let pageCount = 0;
  const MAX_COLLECTION_INDEX_PAGES = 8;

  do {
    const result: ShopifyCollectionIndexPage =
      await shopifyFetch<ShopifyCollectionIndexPage>(
        SHOPIFY_COLLECTION_INDEX_QUERY,
        { first: 250, after: cursor },
      );

    for (const candidate of result.collections
      .nodes) {
      const score = scoreCollectionCandidate(
        requestedSlug,
        candidate,
      );
      if (
        score > 0 &&
        (!best ||
          score > best.score ||
          (score === best.score &&
            candidate.title.length <
              best.candidate.title.length))
      ) {
        best = { candidate, score };
      }
    }

    cursor =
      result.collections.pageInfo.endCursor;
    pageCount += 1;

    if (best?.score && best.score >= 1000) break;
    if (!result.collections.pageInfo.hasNextPage)
      break;
  } while (
    cursor &&
    pageCount < MAX_COLLECTION_INDEX_PAGES
  );

  return best?.candidate ?? null;
}

function readableCollectionTitle(
  handle: string,
): string {
  return handle
    .replace(/-/g, " ")
    .replace(/\b[a-z]/g, (letter) =>
      letter.toUpperCase(),
    );
}

function mapShopifyCollectionProducts(
  products: Array<
    Omit<ShopifyCollectionProduct, "images"> & {
      images: { nodes: ShopifyImage[] };
    }
  >,
): ShopifyCollectionProduct[] {
  return products.map(
    ({ images, ...product }) => ({
      ...product,
      images: images.nodes,
    }),
  );
}

async function searchProductsForCollectionSlug(
  slug: string,
  first: number,
  after: string | null,
): Promise<{
  products: ShopifyCollectionProduct[];
  pageInfo: ShopifyCollectionPageInfo;
}> {
  // This fallback is useful when products are present in the catalogue but the
  // merchant has not assigned them to a Shopify collection yet.
  const searchTerm = slug
    .replace(/-/g, " ")
    .trim();
  const data = await shopifyFetch<{
    products: {
      nodes: Array<
        Omit<
          ShopifyCollectionProduct,
          "images"
        > & {
          images: { nodes: ShopifyImage[] };
        }
      >;
      pageInfo: ShopifyCollectionPageInfo;
    };
  }>(
    SHOPIFY_COLLECTION_PRODUCT_SEARCH_QUERY,
    { query: searchTerm, first, after },
    true,
  );

  return {
    products: mapShopifyCollectionProducts(
      data.products.nodes,
    ),
    pageInfo: data.products.pageInfo,
  };
}

/**
 * Fetch a real Shopify collection by handle, or resolve a short URL slug against
 * published collection titles. If the collection exists but contains no
 * products, a Shopify product-search fallback tries the same slug before the
 * page displays its genuine empty state.
 */
export async function getShopifyCollectionByHandle(
  handle: string,
  first = 24,
  after: string | null = null,
  source:
    | "shopify-collection"
    | "product-search" = "shopify-collection",
): Promise<ShopifyCollectionListing | null> {
  const safeHandle = handle.trim().toLowerCase();
  if (
    !/^[a-z0-9][a-z0-9-]{0,254}$/.test(safeHandle)
  )
    return null;

  const requestedFirst = Number.isFinite(first)
    ? Math.trunc(first)
    : 24;
  const limit = Math.max(
    1,
    Math.min(requestedFirst, 250),
  );

  // Special handling for /collections/all.
  // Fetch the complete published Shopify product catalogue
  // instead of searching products for the word "all".

  if (safeHandle === "all") {
    const listing =
      await getShopifyProductListing(
        limit,
        after,
      );

    return {
      collection: {
        id: "shopify-all-products",
        handle: "all",
        title: "Shop All",
        description:
          "Explore the complete collection of products at The Dripped District.",
        image: null,
        source: "shopify-collection",
      },

      products: listing.products,

      pageInfo: listing.pageInfo,
    };
  }

  // The browser carries this source flag into pagination. Without it, an alias
  // page backed by product search could accidentally switch back to an empty
  // Shopify collection connection on its second page.
  if (source === "product-search") {
    const fallback =
      await searchProductsForCollectionSlug(
        safeHandle,
        limit,
        after,
      );
    return {
      collection: {
        id: `search:${safeHandle}`,
        handle: safeHandle,
        title:
          readableCollectionTitle(safeHandle),
        description: `Explore Shopify products matching ${readableCollectionTitle(safeHandle)}.`,
        image: null,
        source: "product-search",
      },
      products: fallback.products,
      pageInfo: fallback.pageInfo,
    };
  }

  const matchedCollection =
    await resolveShopifyCollection(safeHandle);

  if (matchedCollection) {
    const data = await shopifyFetch<{
      collection: {
        id: string;
        handle: string;
        title: string;
        description: string;
        image: ShopifyImage | null;
        products: {
          nodes: Array<
            Omit<
              ShopifyCollectionProduct,
              "images"
            > & {
              images: { nodes: ShopifyImage[] };
            }
          >;
          pageInfo: ShopifyCollectionPageInfo;
        };
      } | null;
    }>(
      SHOPIFY_COLLECTION_PRODUCTS_QUERY,
      {
        handle: matchedCollection.handle,
        first: limit,
        after,
      },
      true,
    );

    if (data.collection) {
      const collectionProducts =
        mapShopifyCollectionProducts(
          data.collection.products.nodes,
        );

      if (
        collectionProducts.length > 0 ||
        data.collection.products.pageInfo
          .hasNextPage ||
        after
      ) {
        return {
          collection: {
            id: data.collection.id,
            handle: data.collection.handle,
            title: data.collection.title,
            description:
              data.collection.description,
            image: data.collection.image,
            source: "shopify-collection",
          },
          products: collectionProducts,
          pageInfo:
            data.collection.products.pageInfo,
        };
      }

      // Keep the Shopify collection title, but do not leave the page blank just
      // because its products have not been assigned to the collection.
      const fallback =
        await searchProductsForCollectionSlug(
          safeHandle,
          limit,
          after,
        );
      return {
        collection: {
          id: data.collection.id,
          handle: safeHandle,
          title: data.collection.title,
          description:
            data.collection.description,
          image: data.collection.image,
          source: "product-search",
        },
        products: fallback.products,
        pageInfo: fallback.pageInfo,
      };
    }
  }

  // No exact/published collection matched the slug. Still attempt to return
  // products whose Shopify title, tags or product type match the URL term.
  const fallback =
    await searchProductsForCollectionSlug(
      safeHandle,
      limit,
      after,
    );
  return {
    collection: {
      id: `search:${safeHandle}`,
      handle: safeHandle,
      title: readableCollectionTitle(safeHandle),
      description: `Explore Shopify products matching ${readableCollectionTitle(safeHandle)}.`,
      image: null,
      source: "product-search",
    },
    products: fallback.products,
    pageInfo: fallback.pageInfo,
  };
}

// -----------------------------------------------------------------------------
// SALE PRODUCTS
// -----------------------------------------------------------------------------

export type ShopifySaleProduct =
  ShopifyProductCard & {
    images: ShopifyImage[];
    salePrice: ShopifyMoney;
    compareAtPrice: ShopifyMoney;
    discountPercentage: number;
  };

export type ShopifySaleListing = {
  products: ShopifySaleProduct[];
  pageInfo: ShopifyCollectionPageInfo;
  scannedProducts: number;
};

const SHOPIFY_SALE_PRODUCTS_QUERY = /* GraphQL */ `
  query ShopifySaleProducts(
    $first: Int!
    $after: String
  ) {
    products(
      first: $first
      after: $after
      sortKey: UPDATED_AT
      reverse: true
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        vendor
        productType
        availableForSale
        featuredImage {
          url
          altText
          width
          height
        }
        images(first: 2) {
          nodes {
            url
            altText
            width
            height
          }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        variants(first: 250) {
          nodes {
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

/**
 * A product qualifies for the Sale page only when at least one real Shopify
 * variant has compareAtPrice > price. This avoids the inaccurate comparison
 * of unrelated product-level minimum price ranges.
 *
 * We scan up to four Shopify pages per request, stopping once enough sale
 * products have been collected. Every discounted product in each scanned page
 * is returned, so pagination never skips the remaining discounted products in
 * a page.
 */
export async function getShopifySaleProducts(
  first = 24,
  after: string | null = null,
): Promise<ShopifySaleListing> {
  const requestedFirst = Number.isFinite(first)
    ? Math.trunc(first)
    : 24;
  const target = Math.max(
    1,
    Math.min(requestedFirst, 100),
  );
  const MAX_SCAN_PAGES = 4;
  const SHOPIFY_PAGE_SIZE = 250;

  let cursor = after;
  let hasNextPage = false;
  let scannedProducts = 0;
  let scanPages = 0;
  const saleProducts: ShopifySaleProduct[] = [];

  do {
    const data = await shopifyFetch<{
      products: {
        nodes: Array<{
          id: string;
          handle: string;
          title: string;
          vendor: string;
          productType: string;
          availableForSale: boolean;
          featuredImage: ShopifyImage | null;
          images: { nodes: ShopifyImage[] };
          priceRange: {
            minVariantPrice: ShopifyMoney;
          };
          variants: {
            nodes: Array<{
              price: ShopifyMoney;
              compareAtPrice: ShopifyMoney | null;
            }>;
          };
        }>;
        pageInfo: ShopifyCollectionPageInfo;
      };
    }>(
      SHOPIFY_SALE_PRODUCTS_QUERY,
      { first: SHOPIFY_PAGE_SIZE, after: cursor },
      true,
    );

    for (const product of data.products.nodes) {
      const discountedVariants =
        product.variants.nodes
          .filter((variant) => {
            if (!variant.compareAtPrice)
              return false;
            const current = Number(
              variant.price.amount,
            );
            const compareAt = Number(
              variant.compareAtPrice.amount,
            );
            return (
              Number.isFinite(current) &&
              Number.isFinite(compareAt) &&
              compareAt > current
            );
          })
          .map((variant) => {
            const current = Number(
              variant.price.amount,
            );
            const compareAt = Number(
              variant.compareAtPrice!.amount,
            );
            return {
              price: variant.price,
              compareAtPrice:
                variant.compareAtPrice!,
              discountPercentage: Math.round(
                ((compareAt - current) /
                  compareAt) *
                  100,
              ),
            };
          })
          .sort(
            (a, b) =>
              b.discountPercentage -
              a.discountPercentage,
          );

      if (!discountedVariants.length) continue;
      const bestOffer = discountedVariants[0];
      const productFields: ShopifyProductCard = {
        id: product.id,
        handle: product.handle,
        title: product.title,
        vendor: product.vendor,
        productType: product.productType,
        availableForSale:
          product.availableForSale,
        featuredImage: product.featuredImage,
        priceRange: product.priceRange,
      };

      saleProducts.push({
        ...productFields,
        images: product.images.nodes,
        salePrice: bestOffer.price,
        compareAtPrice: bestOffer.compareAtPrice,
        discountPercentage:
          bestOffer.discountPercentage,
      });
    }

    scannedProducts += data.products.nodes.length;
    cursor = data.products.pageInfo.endCursor;
    hasNextPage =
      data.products.pageInfo.hasNextPage;
    scanPages += 1;
  } while (
    hasNextPage &&
    cursor &&
    saleProducts.length < target &&
    scanPages < MAX_SCAN_PAGES
  );

  return {
    products: saleProducts,
    pageInfo: {
      hasNextPage,
      endCursor: cursor,
    },
    scannedProducts,
  };
}

/*
  APPEND THIS FUNCTION to the very bottom of your existing lib/shopify.ts.

  It reuses the existing ShopifyCollectionIndexPage type,
  ShopifyCollectionSummary type, SHOPIFY_COLLECTION_INDEX_QUERY constant,
  ShopifyCollectionPageInfo type and private shopifyFetch() helper from the
  Collections + Sale update. Do not duplicate those existing declarations.
*/
export async function getShopifyCollectionIndex(
  first = 250,
  after: string | null = null,
): Promise<{
  collections: ShopifyCollectionSummary[];
  pageInfo: ShopifyCollectionPageInfo;
}> {
  "use cache";
  cacheLife("minutes");

  const requestedFirst = Number.isFinite(first)
    ? Math.trunc(first)
    : 250;
  const limit = Math.max(
    1,
    Math.min(requestedFirst, 250),
  );

  const data =
    await shopifyFetch<ShopifyCollectionIndexPage>(
      SHOPIFY_COLLECTION_INDEX_QUERY,
      { first: limit, after },
      false,
      undefined,
      true,
    );

  return {
    collections: data.collections.nodes.map(
      (collection) => ({
        ...collection,
        source: "shopify-collection" as const,
      }),
    ),
    pageInfo: data.collections.pageInfo,
  };
}

/* ==========================================
   SHOPIFY STORE POLICIES
========================================== */

export type ShopifyStorePolicy = {
  id: string;
  title: string;
  handle: string;
  url: string;
  body: string;
};

export type ShopifyPolicies = {
  privacyPolicy: ShopifyStorePolicy | null;
  shippingPolicy: ShopifyStorePolicy | null;
  refundPolicy: ShopifyStorePolicy | null;
  termsOfService: ShopifyStorePolicy | null;
};

const SHOPIFY_POLICIES_QUERY = /* GraphQL */ `
  query ShopifyStorePolicies {
    shop {
      privacyPolicy {
        id
        title
        handle
        url
        body
      }

      shippingPolicy {
        id
        title
        handle
        url
        body
      }

      refundPolicy {
        id
        title
        handle
        url
        body
      }

      termsOfService {
        id
        title
        handle
        url
        body
      }
    }
  }
`;

const SHOPIFY_BLOG_QUERY = /* GraphQL */ `
  query GetBlog($handle: String!) {
    blog(handle: $handle) {
      title
      handle
      seo {
        title
        description
      }
      articles(
        first: 12
        sortKey: PUBLISHED_AT
        reverse: true
      ) {
        nodes {
          id
          title
          handle
          excerptHtml
          publishedAt
          tags
          image {
            url
            altText
          }
          authorV2 {
            name
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`;

const SHOPIFY_ARTICLE_QUERY = /* GraphQL */ `
  query GetArticle(
    $blogHandle: String!
    $articleHandle: String!
  ) {
    blog(handle: $blogHandle) {
      title
      handle
      articleByHandle(handle: $articleHandle) {
        title
        handle
        contentHtml
        excerptHtml
        publishedAt
        tags
        image {
          url
          altText
        }
        authorV2 {
          name
        }
        seo {
          title
          description
        }
      }
    }
  }
`;

// ==========================================
// SHOPIFY DYNAMIC BLOG HELPERS
// ==========================================

export type ShopifyBlogSummary = {
  title: string;
  handle: string;
};

type ShopifyBlogArticleImage = {
  url: string;
  altText: string | null;
};

export type ShopifyBlogArticleSummary = {
  id: string;
  title: string;
  handle: string;
  excerptHtml: string | null;
  publishedAt: string;
  tags: string[];
  image: ShopifyBlogArticleImage | null;
  authorV2: {
    name: string;
  } | null;
};

export type ShopifyBlogPage = {
  title: string;
  handle: string;
  seo: ShopifySEO | null;
  articles: {
    nodes: ShopifyBlogArticleSummary[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
};

export type ShopifyArticleDetail = {
  title: string;
  handle: string;
  contentHtml: string;
  excerptHtml: string | null;
  publishedAt: string;
  tags: string[];
  image: ShopifyBlogArticleImage | null;
  authorV2: {
    name: string;
  } | null;
  seo: ShopifySEO | null;
};

export type ShopifyArticlePageData = {
  blogTitle: string;
  blogHandle: string;
  article: ShopifyArticleDetail;
};

// Fetch all available Shopify blogs.
const SHOPIFY_BLOGS_INDEX_QUERY = /* GraphQL */ `
  query ShopifyBlogsIndex($first: Int!) {
    blogs(first: $first) {
      nodes {
        title
        handle
      }
    }
  }
`;

// Get available blogs.
export async function getShopifyBlogs(): Promise<
  ShopifyBlogSummary[]
> {
  "use cache";
  cacheLife("minutes");

  const data = await shopifyFetch<{
    blogs: {
      nodes: ShopifyBlogSummary[];
    };
  }>(
    SHOPIFY_BLOGS_INDEX_QUERY,
    { first: 100 },
    false,
    undefined,
    true,
  );

  return data.blogs.nodes;
}

// Get a specific blog and its latest articles.
export async function getShopifyBlogByHandle(
  handle: string,
): Promise<ShopifyBlogPage | null> {
  "use cache";
  cacheLife("minutes");

  const cleanHandle = handle.trim().toLowerCase();

  if (!cleanHandle) return null;

  const data = await shopifyFetch<{
    blog: ShopifyBlogPage | null;
  }>(
    SHOPIFY_BLOG_QUERY,
    { handle: cleanHandle },
    false,
    undefined,
    true,
  );

  return data.blog;
}

// Get one article using its blog and article handles.
export async function getShopifyArticleByHandle(
  blogHandle: string,
  articleHandle: string,
): Promise<ShopifyArticlePageData | null> {
  "use cache";
  cacheLife("minutes");

  const cleanBlogHandle = blogHandle
    .trim()
    .toLowerCase();
  const cleanArticleHandle = articleHandle
    .trim()
    .toLowerCase();

  if (!cleanBlogHandle || !cleanArticleHandle) {
    return null;
  }

  const data = await shopifyFetch<{
    blog: {
      title: string;
      handle: string;
      articleByHandle: ShopifyArticleDetail | null;
    } | null;
  }>(
    SHOPIFY_ARTICLE_QUERY,
    {
      blogHandle: cleanBlogHandle,
      articleHandle: cleanArticleHandle,
    },
    false,
    undefined,
    true,
  );

  if (!data.blog?.articleByHandle) return null;

  return {
    blogTitle: data.blog.title,
    blogHandle: data.blog.handle,
    article: data.blog.articleByHandle,
  };
}

// Resolve any unknown blog URL to an available Shopify blog.
export function resolveShopifyBlogHandle(
  requestedHandle: string,
  blogs: ShopifyBlogSummary[],
): string | null {
  if (!blogs.length) return null;

  const normalise = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const requested = normalise(requestedHandle);

  const exactMatch = blogs.find(
    (blog) =>
      normalise(blog.handle) === requested ||
      normalise(blog.title) === requested,
  );

  // Use the exact match when available.
  if (exactMatch) return exactMatch.handle;

  // For an unknown or misspelled slug, use the closest
  // available blog. Currently the store has one blog: News.
  const levenshtein = (
    a: string,
    b: string,
  ): number => {
    const previous = Array.from(
      { length: b.length + 1 },
      (_, i) => i,
    );

    for (let i = 1; i <= a.length; i++) {
      const current = [i];

      for (let j = 1; j <= b.length; j++) {
        current[j] = Math.min(
          current[j - 1] + 1,
          previous[j] + 1,
          previous[j - 1] +
            (a[i - 1] === b[j - 1] ? 0 : 1),
        );
      }

      for (let j = 0; j <= b.length; j++) {
        previous[j] = current[j];
      }
    }

    return previous[b.length];
  };

  const ranked = blogs
    .map((blog) => ({
      handle: blog.handle,
      distance: Math.min(
        levenshtein(
          requested,
          normalise(blog.handle),
        ),
        levenshtein(
          requested,
          normalise(blog.title),
        ),
      ),
    }))
    .sort((a, b) => a.distance - b.distance);

  return ranked[0]?.handle ?? blogs[0].handle;
}

// ==========================================
// SHOPIFY BLOGS + ARTICLES SITEMAP
// ==========================================

export type ShopifySitemapBlog = {
  handle: string;
};

export type ShopifySitemapBlogArticle = {
  blogHandle: string;
  handle: string;
};

export type ShopifySitemapBlogData = {
  blogs: ShopifySitemapBlog[];
  articles: ShopifySitemapBlogArticle[];
};

const SHOPIFY_SITEMAP_BLOGS_QUERY = /* GraphQL */ `
  query ShopifySitemapBlogs(
    $first: Int!
    $after: String
  ) {
    blogs(first: $first, after: $after) {
      nodes {
        handle
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const SHOPIFY_SITEMAP_BLOG_ARTICLES_QUERY = /* GraphQL */ `
  query ShopifySitemapBlogArticles(
    $handle: String!
    $first: Int!
    $after: String
  ) {
    blog(handle: $handle) {
      handle
      articles(
        first: $first
        after: $after
        sortKey: PUBLISHED_AT
        reverse: true
      ) {
        nodes {
          handle
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`;

type ShopifySitemapBlogsResponse = {
  blogs: {
    nodes: ShopifySitemapBlog[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
};

type ShopifySitemapBlogArticlesResponse = {
  blog: {
    handle: string;
    articles: {
      nodes: {
        handle: string;
      }[];
      pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
      };
    };
  } | null;
};

export async function getAllShopifySitemapBlogData(): Promise<ShopifySitemapBlogData> {
  "use cache";
  cacheLife("hours");

  const allBlogs: ShopifySitemapBlog[] = [];
  const allArticles: ShopifySitemapBlogArticle[] =
    [];

  let blogCursor: string | null = null;

  // Fetch every Shopify blog.
  while (true) {
    const blogData =
      await shopifyFetch<ShopifySitemapBlogsResponse>(
        SHOPIFY_SITEMAP_BLOGS_QUERY,
        {
          first: 250,
          after: blogCursor,
        },
        false,
        undefined,
        true,
      );

    allBlogs.push(...blogData.blogs.nodes);

    // Fetch every published article inside each blog.
    for (const blog of blogData.blogs.nodes) {
      if (!blog.handle) continue;

      let articleCursor: string | null = null;

      while (true) {
        const articleData =
          await shopifyFetch<ShopifySitemapBlogArticlesResponse>(
            SHOPIFY_SITEMAP_BLOG_ARTICLES_QUERY,
            {
              handle: blog.handle,
              first: 250,
              after: articleCursor,
            },
            false,
            undefined,
            true,
          );

        const connection =
          articleData.blog?.articles;

        if (!connection) break;

        for (const article of connection.nodes) {
          if (!article.handle) continue;

          allArticles.push({
            blogHandle: blog.handle,
            handle: article.handle,
          });
        }

        const nextArticleCursor: any =
          connection.pageInfo.endCursor;

        if (
          !connection.pageInfo.hasNextPage ||
          !nextArticleCursor ||
          nextArticleCursor === articleCursor
        ) {
          break;
        }

        articleCursor = nextArticleCursor;
      }
    }

    const nextBlogCursor: any =
      blogData.blogs.pageInfo.endCursor;

    if (
      !blogData.blogs.pageInfo.hasNextPage ||
      !nextBlogCursor ||
      nextBlogCursor === blogCursor
    ) {
      break;
    }

    blogCursor = nextBlogCursor;
  }

  return {
    blogs: allBlogs,
    articles: allArticles,
  };
}

export async function getShopifyPolicies(): Promise<ShopifyPolicies> {
  "use cache";
  cacheLife("minutes");

  const data = await shopifyFetch<{
    shop: ShopifyPolicies;
  }>(
    SHOPIFY_POLICIES_QUERY,
    {},
    false,
    undefined,
    true,
  );

  return data.shop;
}

/* ==========================================
   SHOPIFY DYNAMIC SITEMAP
   Automatically fetches ALL published products
   and collections using Shopify pagination.
========================================== */

/* TYPES */

export type ShopifySitemapEntry = {
  handle: string;
  updatedAt: string;
};

type ShopifySitemapPageInfo = {
  hasNextPage: boolean;
  endCursor: string | null;
};

type ShopifySitemapConnection = {
  nodes: ShopifySitemapEntry[];
  pageInfo: ShopifySitemapPageInfo;
};

type ShopifySitemapProductsResponse = {
  products: ShopifySitemapConnection;
};

type ShopifySitemapCollectionsResponse = {
  collections: {
    nodes: Array<
      ShopifySitemapEntry & {
        products: {
          nodes: Array<{
            id: string;
          }>;
        };
      }
    >;

    pageInfo: ShopifySitemapPageInfo;
  };
};

type ShopifySitemapVariables = {
  first: number;
  after: string | null;
};

/* GRAPHQL QUERIES */

const SHOPIFY_SITEMAP_PRODUCTS_QUERY = /* GraphQL */ `
  query ShopifySitemapProducts(
    $first: Int!
    $after: String
  ) {
    products(
      first: $first
      after: $after
      sortKey: UPDATED_AT
      reverse: true
    ) {
      nodes {
        handle
        updatedAt
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const SHOPIFY_SITEMAP_COLLECTIONS_QUERY = /* GraphQL */ `
  query ShopifySitemapCollections(
    $first: Int!
    $after: String
  ) {
    collections(
      first: $first
      after: $after
      sortKey: UPDATED_AT
      reverse: true
    ) {
      nodes {
        handle
        updatedAt

        products(first: 1) {
          nodes {
            id
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Fetch every published Shopify product.
 * Shopify returns up to 250 products per request.
 * Cursor pagination continues until there are no more pages.
 */

export async function getAllShopifySitemapProducts(): Promise<
  ShopifySitemapEntry[]
> {
  "use cache";
  cacheLife("hours");

  const allProducts: ShopifySitemapEntry[] = [];

  let after: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const variables: ShopifySitemapVariables = {
      first: 250,
      after,
    };

    const data =
      await shopifyFetch<ShopifySitemapProductsResponse>(
        SHOPIFY_SITEMAP_PRODUCTS_QUERY,
        variables,
      );

    allProducts.push(...data.products.nodes);

    const nextCursor: string | null =
      data.products.pageInfo.endCursor;

    hasNextPage =
      data.products.pageInfo.hasNextPage;

    if (
      !hasNextPage ||
      !nextCursor ||
      nextCursor === after
    ) {
      break;
    }

    after = nextCursor;
  }

  return allProducts;
}

/**
 * Fetch every published Shopify collection.
 */

export async function getAllShopifySitemapCollections(): Promise<
  ShopifySitemapEntry[]
> {
  "use cache";
  cacheLife("hours");

  const allCollections: ShopifySitemapEntry[] =
    [];

  let after: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const variables: ShopifySitemapVariables = {
      first: 250,
      after,
    };

    const data =
      await shopifyFetch<ShopifySitemapCollectionsResponse>(
        SHOPIFY_SITEMAP_COLLECTIONS_QUERY,
        variables,
      );

    const nonEmptyCollections =
      data.collections.nodes.filter(
        (collection) =>
          collection.products.nodes.length > 0,
      );

    allCollections.push(
      ...nonEmptyCollections.map(
        ({ products, ...collection }) =>
          collection,
      ),
    );

    const nextCursor: string | null =
      data.collections.pageInfo.endCursor;

    hasNextPage =
      data.collections.pageInfo.hasNextPage;

    if (
      !hasNextPage ||
      !nextCursor ||
      nextCursor === after
    ) {
      break;
    }

    after = nextCursor;
  }

  return allCollections;
}

export type ShopifyCollectionSEO = {
  id: string;
  handle: string;
  title: string;
  description: string;
  seo: ShopifySEO;
  image: ShopifyImage | null;
};

export async function getCollectionSeoByHandle(
  handle: string,
): Promise<ShopifyCollectionSEO | null> {
  const cleanHandle = handle.trim();

  if (!cleanHandle) {
    return null;
  }

  const data = await shopifyFetch<{
    collection: ShopifyCollectionSEO | null;
  }>(COLLECTION_SEO_BY_HANDLE_QUERY, {
    handle: cleanHandle,
  });

  return data.collection;
}
