"use client";

import {
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
} from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";

import ProductPrice, {
  isDiscountedPrice,
} from "@/components/ProductPrice";

type NewarrivalsProps = {
  initialPage?: ListingPage | null;
};

type Category =
  | "ALL"
  | "CLOTHING"
  | "FOOTWEAR"
  | "ACCESSORIES";

type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

type ShopifyImage = {
  url: string;
  altText: string | null;
  width?: number | null;
  height?: number | null;
};

type ShopifyListingProduct = {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  productType?: string;
  tags: string[];
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  images: ShopifyImage[];
  priceRange: {
    minVariantPrice: ShopifyMoney;
  };
  compareAtPriceRange: {
    minVariantPrice: ShopifyMoney;
  };
};

type ListingPage = {
  products: ShopifyListingProduct[];
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
};

type ListingResponse = Partial<ListingPage> & {
  error?: string;
};

const PAGE_SIZE = 18;
const INITIAL_VISIBLE_COUNT = 24;
const REFRESH_INTERVAL = 30_000;
const NEW_ARRIVALS_QUERY_KEY = [
  "shopify",
  "new-arrivals",
  PAGE_SIZE,
] as const;

const filterTabs: Category[] = [
  "ALL",
  "CLOTHING",
  "FOOTWEAR",
  "ACCESSORIES",
];

async function fetchProductPage(
  after: string | null,
  signal: AbortSignal,
): Promise<ListingPage> {
  const params = new URLSearchParams({
    first: String(PAGE_SIZE),
  });
  if (after) params.set("after", after);

  const response = await fetch(
    `/api/shopify/products?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
      signal,
    },
  );

  const payload = (await response
    .json()
    .catch(() => null)) as ListingResponse | null;

  if (!response.ok) {
    throw new Error(
      payload?.error ||
        "Shopify products could not be loaded.",
    );
  }

  if (
    !payload ||
    !Array.isArray(payload.products) ||
    !payload.pageInfo
  ) {
    throw new Error(
      "Shopify returned an invalid product listing response.",
    );
  }

  return {
    products: payload.products,
    pageInfo: {
      hasNextPage: Boolean(
        payload.pageInfo.hasNextPage,
      ),
      endCursor:
        payload.pageInfo.endCursor ?? null,
    },
  };
}

function normalise(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchesAny(
  value: string,
  terms: string[],
) {
  return terms.some((term) =>
    value.includes(term),
  );
}

// Shopify productType and tags take priority; title is the fallback.
function getProductCategory(
  product: ShopifyListingProduct,
) {
  const metadata = normalise(
    `${product.productType} ${product.tags.join(" ")}`,
  );
  const searchable = `${metadata} ${normalise(product.title)}`;

  const footwearTerms = [
    "footwear",
    "shoe",
    "shoes",
    "trainer",
    "trainers",
    "sneaker",
    "sneakers",
    "boot",
    "boots",
    "sandal",
    "sandals",
    "slides",
    "slipper",
    "slippers",
    "clog",
    "clogs",
  ];

  const accessoryTerms = [
    "accessory",
    "accessories",
    "watch",
    "watches",
    "bag",
    "bags",
    "handbag",
    "handbags",
    "wallet",
    "wallets",
    "belt",
    "belts",
    "cap",
    "caps",
    "hat",
    "hats",
    "scarf",
    "scarves",
    "sunglasses",
    "eyewear",
    "jewellery",
    "jewelry",
    "bracelet",
    "necklace",
    "socks",
  ];

  const clothingTerms = [
    "clothing",
    "apparel",
    "garment",
    "garments",
    "streetwear",
    "t shirt",
    "t shirts",
    "tee",
    "tees",
    "shirt",
    "shirts",
    "hoodie",
    "hoodies",
    "sweatshirt",
    "sweatshirts",
    "jacket",
    "jackets",
    "coat",
    "coats",
    "trouser",
    "trousers",
    "pants",
    "jogger",
    "joggers",
    "jeans",
    "denim",
    "shorts",
    "tracksuit",
    "tracksuits",
    "knitwear",
    "polo",
    "sweater",
    "sweaters",
    "jumper",
    "jumpers",
    "vest",
    "vests",
    "cargo",
  ];

  if (matchesAny(searchable, footwearTerms))
    return "FOOTWEAR" as const;
  if (matchesAny(searchable, accessoryTerms))
    return "ACCESSORIES" as const;
  if (matchesAny(searchable, clothingTerms))
    return "CLOTHING" as const;

  return "OTHER" as const;
}

function formatMoney(value: ShopifyMoney) {
  const amount = Number(value.amount);
  if (!Number.isFinite(amount))
    return `${value.amount} ${value.currencyCode}`;

  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: value.currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${value.amount} ${value.currencyCode}`;
  }
}

function getProductImages(
  product: ShopifyListingProduct,
) {
  const images =
    product.images?.filter(
      (image) => image?.url,
    ) ?? [];
  const combined = product.featuredImage
    ? [product.featuredImage, ...images]
    : images;
  const seen = new Set<string>();

  return combined.filter((image) => {
    if (!image.url || seen.has(image.url))
      return false;
    seen.add(image.url);
    return true;
  });
}

function isOnSale(
  product: ShopifyListingProduct,
) {
  const current = Number(
    product.priceRange.minVariantPrice.amount,
  );
  const compareAt = Number(
    product.compareAtPriceRange.minVariantPrice
      .amount,
  );

  return (
    Number.isFinite(current) &&
    Number.isFinite(compareAt) &&
    compareAt > current
  );
}

function NewarrivalsContent({
  initialPage = null,
}: NewarrivalsProps) {
  const [selectedTab, setSelectedTab] =
    useState<Category>("ALL");
  const [quickviewProduct, setQuickviewProduct] =
    useState<ShopifyListingProduct | null>(null);
  const [visibleCount, setVisibleCount] =
    useState(INITIAL_VISIBLE_COUNT);

  const productsQuery = useInfiniteQuery({
    initialData: initialPage
      ? {
          pages: [initialPage],
          pageParams: [null],
        }
      : undefined,

    queryKey: NEW_ARRIVALS_QUERY_KEY,
    queryFn: ({ pageParam, signal }) =>
      fetchProductPage(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => {
      if (!lastPage.pageInfo.hasNextPage)
        return undefined;
      return (
        lastPage.pageInfo.endCursor ?? undefined
      );
    },
    // Cached products appear immediately; stale data is refreshed in the background.
    staleTime: REFRESH_INTERVAL,
    gcTime: 24 * 60 * 60 * 1000,
    // Refresh all pages currently loaded, so visible products stay in sync with Shopify.
    refetchInterval: REFRESH_INTERVAL,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
    retry: 1,
  });

  const products = useMemo(() => {
    const seen = new Set<string>();
    const loadedProducts =
      productsQuery.data?.pages.flatMap(
        (page) => page.products,
      ) ?? [];

    return loadedProducts.filter((product) => {
      if (seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    });
  }, [productsQuery.data]);

  const filteredProducts = useMemo(() => {
    if (selectedTab === "ALL") return products;
    return products.filter(
      (product) =>
        getProductCategory(product) ===
        selectedTab,
    );
  }, [products, selectedTab]);

  const visibleProducts = filteredProducts.slice(
    0,
    visibleCount,
  );
  const canLoadMore =
    visibleCount < filteredProducts.length ||
    productsQuery.hasNextPage;

  useEffect(() => {
    if (!quickviewProduct) return;

    const previousOverflow =
      document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape")
        setQuickviewProduct(null);
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [quickviewProduct]);

  const loadMore = async () => {
    if (visibleCount < filteredProducts.length) {
      setVisibleCount(
        (current) =>
          current + INITIAL_VISIBLE_COUNT,
      );
      return;
    }

    if (
      !productsQuery.hasNextPage ||
      productsQuery.isFetchingNextPage
    )
      return;

    const result =
      await productsQuery.fetchNextPage();
    if (!result.isError) {
      setVisibleCount(
        (current) =>
          current + INITIAL_VISIBLE_COUNT,
      );
    }
  };

  const isInitialLoading =
    productsQuery.isPending;
  const errorMessage =
    productsQuery.error?.message ?? null;
  const isBackgroundSyncing =
    productsQuery.isFetching &&
    !productsQuery.isPending &&
    !productsQuery.isFetchingNextPage;
  const quickviewImages = quickviewProduct
    ? getProductImages(quickviewProduct)
    : [];
  const quickviewImage =
    quickviewImages[0] ?? null;

  return (
    <section className="w-full bg-white py-12 text-black sm:py-16">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-10">
        {/* SECTION HEADING */}
        <div className="mb-7 flex flex-col justify-between gap-5 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              THE DRIPPED DISTRICT / CURATED
              SELECTION
            </p>
            <h2 className="text-[22px] font-semibold uppercase tracking-[-0.7px] sm:text-[26px]">
              New Arrivals
              <span className="ml-2 font-light text-neutral-400">
                .
              </span>
            </h2>
          </div>

          {/* CATEGORY FILTERS */}
          <div className="flex max-w-full items-center gap-5 overflow-x-auto pb-1 sm:gap-7">
            {filterTabs.map((tab) => {
              const active = selectedTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setSelectedTab(tab);
                    setVisibleCount(
                      INITIAL_VISIBLE_COUNT,
                    );
                  }}
                  aria-pressed={active}
                  className={`shrink-0 border-b pb-1.5 text-[10px] uppercase tracking-[0.13em] transition-all duration-200 ${
                    active
                      ? "border-black font-bold text-black"
                      : "border-transparent font-medium text-neutral-400 hover:border-neutral-400 hover:text-black"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* PRODUCT COUNT + LIVE CACHE STATUS */}
        <div className="mb-5 flex items-center justify-between gap-3">
          {/* <p className="text-[10px] font-medium tracking-wider text-neutral-500">
            {isInitialLoading
              ? "LOADING PRODUCTS"
              : `${filteredProducts.length} ${productsQuery.hasNextPage ? "PRODUCTS LOADED" : "PRODUCTS"}`}
          </p> */}

          <span
            className="text-right text-[9px] uppercase tracking-[0.14em] text-neutral-400"
            aria-live="polite"
          >
            {isBackgroundSyncing
              ? "Syncing with Shopify…"
              : "Live Shopify collection"}
          </span>
        </div>

        {/* LOADING / ERROR / PRODUCT GRID */}
        {isInitialLoading ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-6 xl:gap-x-5">
            {Array.from({ length: 12 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="min-w-0 animate-pulse"
                >
                  <div className="aspect-[3/4] w-full bg-[#f4f3f0]" />
                  <div className="mt-4 h-2 w-1/3 bg-neutral-200" />
                  <div className="mt-3 h-3 w-4/5 bg-neutral-200" />
                  <div className="mt-3 h-3 w-1/2 bg-neutral-200" />
                </div>
              ),
            )}
          </div>
        ) : productsQuery.isError &&
          products.length === 0 ? (
          <div className="border border-neutral-200 px-5 py-14 text-center">
            <p className="text-sm font-semibold">
              Products could not be loaded.
            </p>
            <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-neutral-500">
              {errorMessage ||
                "Please try again shortly."}
            </p>
            <button
              type="button"
              onClick={() =>
                void productsQuery.refetch()
              }
              className="mt-5 border border-black px-6 py-3 text-[9px] font-bold uppercase tracking-[0.16em] transition-colors hover:bg-black hover:text-white"
            >
              Try again
            </button>
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-6 xl:gap-x-5">
            {visibleProducts.map((product) => {
              const images =
                getProductImages(product);
              const primaryImage =
                images[0] ?? null;
              const secondaryImage =
                images[1] ?? null;
              const onSale = isDiscountedPrice(
                product.priceRange
                  .minVariantPrice,
                product.compareAtPriceRange
                  .minVariantPrice,
              );
              const productHref = `/products/${product.handle}`;

              return (
                <article
                  key={product.id}
                  className="group min-w-0"
                >
                  {/* PRODUCT IMAGE */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f4f3f0] border border-black/10">
                    <Link
                      href={productHref}
                      className="absolute inset-0 block"
                      aria-label={`View ${product.title}`}
                    >
                      {primaryImage ? (
                        <img
                          src={primaryImage.url}
                          alt={
                            primaryImage.altText ||
                            product.title
                          }
                          loading="lazy"
                          className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out ${
                            secondaryImage
                              ? "group-hover:scale-[1.025] group-hover:opacity-0"
                              : "group-hover:scale-[1.035]"
                          }`}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-[9px] font-medium uppercase tracking-[0.15em] text-neutral-400">
                          Image unavailable
                        </div>
                      )}

                      {secondaryImage && (
                        <img
                          src={secondaryImage.url}
                          alt={
                            secondaryImage.altText ||
                            `${product.title} alternate view`
                          }
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.035] group-hover:opacity-100"
                        />
                      )}
                    </Link>

                    {/* SHOPIFY-DRIVEN BADGES */}
                    {onSale && (
                      <span className="absolute left-0 top-0 z-10 bg-black px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-[0.13em] text-white">
                        Sale
                      </span>
                    )}

                    {!product.availableForSale && (
                      <span className="absolute right-0 top-0 z-10 bg-[#f0efef] px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-[0.13em] text-black">
                        Sold out
                      </span>
                    )}

                    {/* QUICK VIEW */}
                    <button
                      type="button"
                      onClick={() =>
                        setQuickviewProduct(
                          product,
                        )
                      }
                      className="absolute bottom-0 left-0 z-20 flex w-full items-center justify-between border-t border-neutral-200 bg-white/95 px-3 py-3 text-left opacity-100 backdrop-blur-sm transition-all duration-300 sm:translate-y-full sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                      aria-label={`Quick view ${product.title}`}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                        Quick view
                      </span>
                      <span className="text-[15px] leading-none">
                        ＋
                      </span>
                    </button>
                  </div>

                  {/* LIVE SHOPIFY DETAILS */}
                  <div className="flex flex-col pt-3">
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.06em] text-neutral-500">
                      {product.vendor ||
                        "THE DRIPPED DISTRICT"}
                    </p>

                    <Link
                      href={productHref}
                      className="min-h-[35px] text-[11px] font-medium leading-[1.5] text-neutral-900 transition-colors hover:text-neutral-500 sm:text-xs"
                    >
                      {product.title}
                    </Link>

                    <ProductPrice
                      price={
                        product.priceRange
                          .minVariantPrice
                      }
                      compareAtPrice={
                        product
                          .compareAtPriceRange
                          .minVariantPrice
                      }
                      className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1"
                      compareAtClassName="text-[13px] text-neutral-400 line-through"
                      priceClassName="text-[14px] font-semibold text-neutral-900"
                      salePriceClassName="text-[14px] font-semibold text-red-700"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="border border-neutral-200 px-5 py-16 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              No products found
            </p>
            <p className="mt-3 text-sm font-medium text-neutral-900">
              There are no Shopify products
              matching this category yet.
            </p>
          </div>
        )}

        {/* KEEP CACHED PRODUCTS VISIBLE IF A BACKGROUND REFRESH FAILS */}
        {productsQuery.isError &&
          products.length > 0 && (
            <p
              role="alert"
              className="mt-5 text-center text-xs text-neutral-500"
            >
              Shopify could not refresh the
              collection. Your saved products are
              still shown. {errorMessage}
            </p>
          )}

        {/* LOAD MORE */}
        {canLoadMore && !isInitialLoading && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={
                productsQuery.isFetchingNextPage
              }
              className="group inline-flex min-w-[180px] items-center justify-center gap-5 border border-black px-8 py-3.5 text-[10px] font-semibold uppercase tracking-[0.17em] transition-all duration-300 hover:bg-black hover:text-white disabled:cursor-wait disabled:opacity-50"
            >
              {productsQuery.isFetchingNextPage
                ? "Loading..."
                : "Load more"}
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>
        )}

        {/* VIEW ALL PRODUCTS */}
        {!canLoadMore && products.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Link
              href="/collections/all"
              className="group inline-flex min-w-[180px] items-center justify-center gap-5 border border-black px-8 py-3.5 text-[10px] font-semibold uppercase tracking-[0.17em] transition-all duration-300 hover:bg-black hover:text-white"
            >
              View all
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        )}
      </div>

      {/* QUICK VIEW: LIVE SHOPIFY DATA ONLY */}
      {quickviewProduct && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-[3px] sm:p-6"
          onMouseDown={(
            event: MouseEvent<HTMLDivElement>,
          ) => {
            if (
              event.target === event.currentTarget
            )
              setQuickviewProduct(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${quickviewProduct.title}`}
            className="relative grid max-h-[90vh] w-full max-w-[850px] grid-cols-1 overflow-y-auto bg-white shadow-2xl sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() =>
                setQuickviewProduct(null)
              }
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center bg-white text-black shadow-sm transition-colors hover:bg-black hover:text-white"
            >
              ×
            </button>

            <div className="relative min-h-[260px] overflow-hidden bg-[#f4f3f0] sm:min-h-[520px]">
              {quickviewImage ? (
                <img
                  src={quickviewImage.url}
                  alt={
                    quickviewImage.altText ||
                    quickviewProduct.title
                  }
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-wider text-neutral-400">
                  Image unavailable
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-neutral-400">
                {quickviewProduct.vendor ||
                  "THE DRIPPED DISTRICT"}
              </p>

              <h3 className="text-[19px] font-semibold leading-[1.35] tracking-tight">
                {quickviewProduct.title}
              </h3>

              <ProductPrice
                price={
                  quickviewProduct.priceRange
                    .minVariantPrice
                }
                compareAtPrice={
                  quickviewProduct
                    .compareAtPriceRange
                    .minVariantPrice
                }
                className="mt-4 flex flex-wrap items-center gap-3"
                compareAtClassName="text-sm text-neutral-400 line-through"
                priceClassName="text-base font-semibold text-neutral-900"
                salePriceClassName="text-base font-semibold text-red-700"
              />

              <div className="my-7 h-px w-full bg-neutral-200" />

              <p className="text-[10px] leading-6 text-neutral-500">
                Product details, available sizes
                and options are shown on the full
                product page.
              </p>

              <Link
                href={`/products/${quickviewProduct.handle}`}
                onClick={() =>
                  setQuickviewProduct(null)
                }
                className="mt-8 flex w-full items-center justify-center bg-black px-5 py-4 text-[10px] font-bold uppercase tracking-[0.17em] text-white transition-colors duration-300 hover:bg-neutral-800"
              >
                View product
                <span className="ml-3">→</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function NewarrivalsFallback() {
  return (
    <section className="w-full bg-white py-12 text-black sm:py-16">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-10">
        <div className="mb-7 border-b border-neutral-200 pb-5">
          <div className="h-2 w-40 animate-pulse bg-neutral-200" />
          <div className="mt-4 h-7 w-48 animate-pulse bg-neutral-200" />
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }).map(
            (_, index) => (
              <div
                key={index}
                className="min-w-0 animate-pulse"
              >
                <div className="aspect-[3/4] w-full bg-[#f4f3f0]" />
                <div className="mt-4 h-2 w-1/3 bg-neutral-200" />
                <div className="mt-3 h-3 w-4/5 bg-neutral-200" />
                <div className="mt-3 h-3 w-1/2 bg-neutral-200" />
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

export default function Newarrivals(
  props: NewarrivalsProps,
) {
  return (
    <Suspense fallback={<NewarrivalsFallback />}>
      <NewarrivalsContent {...props} />
    </Suspense>
  );
}
