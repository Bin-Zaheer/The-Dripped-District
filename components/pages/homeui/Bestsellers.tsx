"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import ProductPrice, {
  isDiscountedPrice,
} from "@/components/ProductPrice";

type Brand =
  | "ASICS"
  | "ESSENTIALS"
  | "NIKE"
  | "DIOR";

type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

type BestsellersProps = {
  initialPage?: ListingPage | null;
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

const PAGE_SIZE = 250;
const INITIAL_VISIBLE_COUNT = 24;
const REFRESH_INTERVAL = 30_000;

/**
 * This key intentionally matches Newarrivals.tsx so both components share
 * the same infinite-query data and the same persisted localStorage cache.
 */
const SHOPIFY_PRODUCTS_QUERY_KEY = [
  "shopify",
  "new-arrivals",
  PAGE_SIZE,
] as const;

const brandTabs: Brand[] = [
  "ASICS",
  "ESSENTIALS",
  "NIKE",
  "DIOR",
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

function containsPhrase(
  value: string,
  phrase: string,
) {
  const text = ` ${normalise(value)} `;
  const target = ` ${normalise(phrase)} `;
  return text.includes(target);
}

function matchesBrand(
  value: string,
  brand: Brand,
) {
  const aliases: Record<Brand, string[]> = {
    ASICS: ["asics"],
    ESSENTIALS: [
      "fear of god essentials",
      "fear of god",
      "essentials",
    ],
    NIKE: ["nike"],
    DIOR: ["christian dior", "dior"],
  };

  return aliases[brand].some((alias) =>
    containsPhrase(value, alias),
  );
}

/** Prefer Shopify's vendor field; use tags/title only as a fallback. */
function getProductBrand(
  product: ShopifyListingProduct,
): Brand | null {
  const vendor = product.vendor || "";
  const fallback = `${product.tags.join(" ")} ${product.title}`;

  // Check the explicit Shopify vendor first to avoid ambiguous title matches.
  for (const brand of brandTabs) {
    if (matchesBrand(vendor, brand)) return brand;
  }

  for (const brand of brandTabs) {
    if (matchesBrand(fallback, brand))
      return brand;
  }

  return null;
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

function BestsellersContent({
  initialPage = null,
}: BestsellersProps) {
  const [selectedBrand, setSelectedBrand] =
    useState<Brand>("ASICS");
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

    queryKey: SHOPIFY_PRODUCTS_QUERY_KEY,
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
    staleTime: REFRESH_INTERVAL,
    gcTime: 24 * 60 * 60 * 1000,
    refetchInterval: REFRESH_INTERVAL,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
    retry: 1,
  });

  const products = useMemo(() => {
    const pages = productsQuery.data?.pages ?? [];
    const seen = new Set<string>();
    const loadedProducts = pages.flatMap(
      (page) => page.products,
    );

    return loadedProducts.filter((product) => {
      if (seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    });
  }, [productsQuery.data]);

  const brandProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          getProductBrand(product) ===
          selectedBrand,
      ),
    [products, selectedBrand],
  );

  const visibleProducts = brandProducts.slice(
    0,
    visibleCount,
  );
  const canLoadMore =
    visibleCount < brandProducts.length ||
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

  const handleBrandChange = (brand: Brand) => {
    setSelectedBrand(brand);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  const loadMore = async () => {
    if (visibleCount < brandProducts.length) {
      setVisibleCount(
        (current) =>
          current + INITIAL_VISIBLE_COUNT,
      );
      return;
    }

    if (
      !productsQuery.hasNextPage ||
      productsQuery.isFetchingNextPage
    ) {
      return;
    }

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

  const quickviewImage = quickviewProduct
    ? (getProductImages(quickviewProduct)[0] ??
      null)
    : null;
  const quickviewOnSale = quickviewProduct
    ? isDiscountedPrice(
        quickviewProduct.priceRange
          .minVariantPrice,
        quickviewProduct.compareAtPriceRange
          .minVariantPrice,
      )
    : false;

  return (
    <section className="w-full bg-white py-12 text-neutral-950 sm:py-16 lg:py-5">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-10">
        {/* SECTION HEADER */}
        <div className="mb-7 flex flex-col justify-between gap-5 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              THE DRIPPED DISTRICT / MOST WANTED
            </p>

            <h2 className="text-[22px] font-semibold uppercase tracking-[-0.7px] sm:text-[26px]">
              Best Sellers
              <span className="ml-1 text-neutral-400">
                .
              </span>
            </h2>

            <p className="mt-2 text-[11px] text-neutral-500 sm:text-xs">
              Explore the brands everyone has
              their eye on.
            </p>
          </div>

          {/* BRAND FILTERS */}
          <div
            className="flex max-w-full items-center gap-5 overflow-x-auto pb-1 sm:gap-7"
            aria-label="Filter best sellers by brand"
          >
            {brandTabs.map((brand) => {
              const active =
                selectedBrand === brand;

              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() =>
                    handleBrandChange(brand)
                  }
                  aria-pressed={active}
                  className={`shrink-0 border-b pb-1.5 text-[10px] uppercase tracking-[0.13em] transition-all duration-200 ${
                    active
                      ? "border-black font-bold text-black"
                      : "border-transparent font-medium text-neutral-400 hover:border-neutral-400 hover:text-black"
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>

        {/* PRODUCT COUNT + LIVE SYNC STATUS */}
        <div className="mb-5 flex items-center justify-between gap-3">
          {/* <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">
            {isInitialLoading
              ? "LOADING PRODUCTS"
              : `${brandProducts.length} ${productsQuery.hasNextPage ? "PRODUCTS LOADED" : "PRODUCTS"}`}
          </p> */}

          <span
            className="text-right text-[9px] uppercase tracking-[0.14em] text-neutral-400"
            aria-live="polite"
          >
            {isBackgroundSyncing
              ? "Syncing with Shopify…"
              : `${selectedBrand} / Live Shopify products`}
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
                  <div className="aspect-[3/4] w-full bg-[#f6f5f2]" />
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
                  <div className="relative aspect-[3/4] w-full overflow-hidden border border-black/10">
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
                          decoding="async"
                          draggable={false}
                          className={`absolute inset-0 h-full w-full object-cover mix-blend-multiply transition-all duration-500 ease-out ${
                            secondaryImage
                              ? "group-hover:scale-[1.035] group-hover:opacity-0"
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
                          decoding="async"
                          draggable={false}
                          className="absolute inset-0 h-full w-full scale-[1.025] object-cover opacity-0 mix-blend-multiply transition-all duration-500 ease-out group-hover:scale-100 group-hover:opacity-100"
                        />
                      )}
                    </Link>

                    {/* SHOPIFY-DRIVEN BADGES */}
                    {onSale && (
                      <span className="pointer-events-none absolute left-0 top-0 z-10 bg-black px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-[0.13em] text-white">
                        Sale
                      </span>
                    )}

                    {!product.availableForSale && (
                      <span className="pointer-events-none absolute right-0 top-0 z-10 bg-[#f0efef] px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-[0.13em] text-black">
                        Sold out
                      </span>
                    )}

                    {/* QUICK VIEW BUTTON */}
                    <button
                      type="button"
                      onClick={() =>
                        setQuickviewProduct(
                          product,
                        )
                      }
                      aria-label={`Quick view ${product.title}`}
                      className="absolute bottom-0 left-0 z-20 flex w-full translate-y-0 items-center justify-between border-t border-neutral-200 bg-white/95 px-3 py-3 text-left text-black opacity-100 backdrop-blur-sm transition-all duration-300 sm:translate-y-full sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                        Quick view
                      </span>
                      <svg
                        className="h-5 w-5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M7 7h10l1 14H6L7 7Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 9V6a3 3 0 0 1 6 0v3"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* LIVE SHOPIFY DETAILS */}
                  <div className="flex flex-col pt-3">
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.06em] text-neutral-500">
                      {product.vendor ||
                        selectedBrand}
                    </p>

                    <Link
                      href={productHref}
                      className="min-h-[37px] line-clamp-2 text-[11px] font-medium leading-[1.5] text-neutral-900 transition-colors hover:text-neutral-500 sm:text-xs"
                    >
                      {product.title}
                    </Link>

                    {/* Shopify price range: the displayed price is the lowest variant price. */}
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
                      showFrom
                      className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1"
                      prefixClassName="text-[12px] text-neutral-500"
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
          <div className="flex min-h-[220px] flex-col items-center justify-center border border-neutral-200 px-5 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider">
              No {selectedBrand} products found
            </p>
            <p className="mt-2 max-w-md text-xs leading-6 text-neutral-500">
              No products matched this brand in
              the Shopify products currently
              loaded. Check the product Vendor
              field in Shopify, or load more
              products below.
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
              products. Your saved products are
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

        {/* VIEW ALL */}
        <div className="mt-12 flex justify-center">
          {/* <Link
            href="/collections/best-sellers"
            className="group inline-flex min-w-[190px] items-center justify-center gap-5 border border-black px-8 py-3.5 text-[10px] font-semibold uppercase tracking-[0.17em] transition-all duration-300 hover:bg-black hover:text-white"
          >
            View all best sellers
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link> */}
        </div>
      </div>

      {/* QUICK VIEW: LIVE SHOPIFY PRODUCT DATA */}
      {quickviewProduct && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-[3px] sm:p-6"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              setQuickviewProduct(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${quickviewProduct.title}`}
            className="relative grid max-h-[90vh] w-full max-w-[850px] grid-cols-1 overflow-y-auto bg-white text-black shadow-2xl sm:grid-cols-2"
          >
            {/* CLOSE */}
            <button
              type="button"
              onClick={() =>
                setQuickviewProduct(null)
              }
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center bg-white text-sm text-black shadow-sm transition-colors hover:bg-black hover:text-white"
            >
              ×
            </button>

            {/* MODAL IMAGE */}
            <div className="relative min-h-[270px] overflow-hidden bg-[#f6f5f2] sm:min-h-[530px]">
              {quickviewImage ? (
                <img
                  src={quickviewImage.url}
                  alt={
                    quickviewImage.altText ||
                    quickviewProduct.title
                  }
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-contain mix-blend-multiply"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-wider text-neutral-400">
                  Image unavailable
                </div>
              )}

              {quickviewOnSale && (
                <span className="absolute left-0 top-0 bg-black px-3 py-2 text-[9px] font-semibold uppercase tracking-wider text-white">
                  Sale
                </span>
              )}
            </div>

            {/* MODAL INFORMATION */}
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-neutral-400">
                {quickviewProduct.vendor ||
                  selectedBrand}
              </p>

              <h3 className="text-[19px] font-semibold leading-[1.4] tracking-tight">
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
                showFrom
                className="mt-4 flex flex-wrap items-center gap-2.5"
                prefixClassName="text-xs text-neutral-500"
                compareAtClassName="text-sm text-neutral-400 line-through"
                priceClassName="text-base font-semibold text-neutral-950"
                salePriceClassName="text-base font-semibold text-red-700"
              />

              <div className="my-7 h-px w-full bg-neutral-200" />

              <p className="text-[10px] leading-6 text-neutral-500">
                Product sizes and available
                options are shown on the full
                product page. Stock availability
                is updated from Shopify.
              </p>

              {!quickviewProduct.availableForSale && (
                <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                  Currently unavailable
                </p>
              )}

              <Link
                href={`/products/${quickviewProduct.handle}`}
                onClick={() =>
                  setQuickviewProduct(null)
                }
                className="mt-8 flex w-full items-center justify-center gap-3 bg-black px-5 py-4 text-[10px] font-bold uppercase tracking-[0.17em] text-white transition-colors duration-300 hover:bg-neutral-800"
              >
                View product
                <span>→</span>
              </Link>

              <p className="mt-4 text-center text-[9px] leading-5 text-neutral-400">
                View the full product details and
                select your options.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function BestsellersFallback() {
  return (
    <section className="w-full bg-white py-12 text-neutral-950 sm:py-16">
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
                <div className="aspect-[3/4] w-full bg-[#f6f5f2]" />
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

export default function Bestsellers(
  props: BestsellersProps,
) {
  return (
    <Suspense fallback={<BestsellersFallback />}>
      <BestsellersContent {...props} />
    </Suspense>
  );
}
