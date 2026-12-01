"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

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

type LatestProduct = {
  id: string;
  handle: string;
  createdAt?: string | null;
  title: string;
  vendor: string;
  productType: string;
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

type ListingResponse = {
  products?: LatestProduct[];
  pageInfo?: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
  error?: string;
};

type ListingPage = {
  products: LatestProduct[];
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
};

const PAGE_SIZE = 250;
const INITIAL_VISIBLE_COUNT = 24;
const VISIBLE_BATCH = 24;
const NEW_PRODUCT_DAYS = 30;

const CATEGORY_TABS: {
  value: Category;
  label: string;
}[] = [
  { value: "ALL", label: "All Products" },
  { value: "CLOTHING", label: "Clothing" },
  { value: "FOOTWEAR", label: "Footwear" },
  { value: "ACCESSORIES", label: "Accessories" },
];

const FOOTWEAR_TERMS = [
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

const ACCESSORY_TERMS = [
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

const CLOTHING_TERMS = [
  "clothing",
  "apparel",
  "garment",
  "garments",
  "streetwear",
  "activewear",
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

async function fetchShopifyProducts(
  after: string | null = null,
  signal?: AbortSignal,
): Promise<ListingPage> {
  const params = new URLSearchParams({
    first: String(PAGE_SIZE),
  });

  if (after) {
    params.set("after", after);
  }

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

function normalise(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchesAny(
  value: string,
  terms: string[],
): boolean {
  const searchable = ` ${normalise(value)} `;

  return terms.some((term) => {
    const normalisedTerm = normalise(term);
    return searchable.includes(
      ` ${normalisedTerm} `,
    );
  });
}

function categoryForValue(
  value: string,
): Category | null {
  if (matchesAny(value, FOOTWEAR_TERMS)) {
    return "FOOTWEAR";
  }

  if (matchesAny(value, ACCESSORY_TERMS)) {
    return "ACCESSORIES";
  }

  if (matchesAny(value, CLOTHING_TERMS)) {
    return "CLOTHING";
  }

  return null;
}

function getProductCategory(
  product: LatestProduct,
): Category | "OTHER" {
  const metadata = [
    product.productType,
    ...(product.tags ?? []),
  ].join(" ");

  const metadataCategory =
    categoryForValue(metadata);

  if (metadataCategory) {
    return metadataCategory;
  }

  const titleCategory = categoryForValue(
    product.title,
  );

  return titleCategory ?? "OTHER";
}

function formatMoney(
  value: ShopifyMoney,
): string {
  const amount = Number(value.amount);

  if (!Number.isFinite(amount)) {
    return `${value.amount} ${value.currencyCode}`;
  }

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
  product: LatestProduct,
): ShopifyImage[] {
  const combined = [
    ...(product.featuredImage
      ? [product.featuredImage]
      : []),
    ...(product.images ?? []),
  ];

  const seen = new Set<string>();

  return combined.filter((image) => {
    if (!image?.url || seen.has(image.url)) {
      return false;
    }

    seen.add(image.url);
    return true;
  });
}

function getSaleDetails(product: LatestProduct) {
  const current = Number(
    product.priceRange?.minVariantPrice?.amount,
  );

  const compareAt = Number(
    product.compareAtPriceRange?.minVariantPrice
      ?.amount,
  );

  if (
    !Number.isFinite(current) ||
    !Number.isFinite(compareAt) ||
    current < 0 ||
    compareAt <= current
  ) {
    return null;
  }

  const discount =
    compareAt > 0
      ? Math.round(
          (1 - current / compareAt) * 100,
        )
      : 0;

  return {
    originalPrice:
      product.compareAtPriceRange.minVariantPrice,
    discount,
  };
}

function isNewProduct(
  product: LatestProduct,
): boolean {
  if (!product.createdAt) {
    return false;
  }

  const created = new Date(
    product.createdAt,
  ).getTime();

  if (!Number.isFinite(created)) {
    return false;
  }

  const age = Date.now() - created;
  const maximumAge =
    NEW_PRODUCT_DAYS * 24 * 60 * 60 * 1000;

  return age >= 0 && age <= maximumAge;
}

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] w-full bg-[#f1f1f1]" />
      <div className="mt-4 h-2 w-1/3 bg-neutral-200" />
      <div className="mt-3 h-3 w-4/5 bg-neutral-200" />
      <div className="mt-3 h-3 w-1/2 bg-neutral-200" />
    </div>
  );
}

export default function LatestArrivalsPage() {
  const [products, setProducts] = useState<
    LatestProduct[]
  >([]);
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("ALL");

  const [visibleCount, setVisibleCount] =
    useState(INITIAL_VISIBLE_COUNT);

  const [hasNextPage, setHasNextPage] =
    useState(false);
  const [endCursor, setEndCursor] = useState<
    string | null
  >(null);

  const [isLoading, setIsLoading] =
    useState(true);
  const [isLoadingMore, setIsLoadingMore] =
    useState(false);
  const [error, setError] = useState<
    string | null
  >(null);

  const [quickViewProduct, setQuickViewProduct] =
    useState<LatestProduct | null>(null);

  const loadInitialProducts = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetchShopifyProducts(
          null,
          signal,
        );

        if (signal?.aborted) return;

        setProducts(result.products);
        setHasNextPage(
          result.pageInfo.hasNextPage,
        );
        setEndCursor(result.pageInfo.endCursor);
        setVisibleCount(INITIAL_VISIBLE_COUNT);
      } catch (cause) {
        if (signal?.aborted) return;

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load the latest arrivals.",
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    void loadInitialProducts(controller.signal);

    return () => controller.abort();
  }, [loadInitialProducts]);

  useEffect(() => {
    if (!quickViewProduct) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setQuickViewProduct(null);
      }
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
  }, [quickViewProduct]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "ALL") {
      return products;
    }

    return products.filter(
      (product) =>
        getProductCategory(product) ===
        selectedCategory,
    );
  }, [products, selectedCategory]);

  const visibleProducts = filteredProducts.slice(
    0,
    visibleCount,
  );

  const canLoadMore =
    visibleCount < filteredProducts.length ||
    (hasNextPage && Boolean(endCursor));

  const loadMore = async () => {
    if (isLoadingMore || isLoading) return;

    // First reveal products already fetched from Shopify.
    if (visibleCount < filteredProducts.length) {
      setVisibleCount((current) =>
        Math.min(
          current + VISIBLE_BATCH,
          filteredProducts.length,
        ),
      );
      return;
    }

    if (!hasNextPage || !endCursor) return;

    setIsLoadingMore(true);
    setError(null);

    try {
      const result =
        await fetchShopifyProducts(endCursor);

      setProducts((current) => {
        const existingIds = new Set(
          current.map((product) => product.id),
        );

        const uniqueProducts =
          result.products.filter(
            (product) =>
              !existingIds.has(product.id),
          );

        return [...current, ...uniqueProducts];
      });

      setHasNextPage(result.pageInfo.hasNextPage);
      setEndCursor(result.pageInfo.endCursor);

      setVisibleCount(
        (current) => current + VISIBLE_BATCH,
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "More products could not be loaded.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  };

  const newProductsCount = useMemo(
    () => products.filter(isNewProduct).length,
    [products],
  );

  const quickViewImages = quickViewProduct
    ? getProductImages(quickViewProduct)
    : [];

  const quickViewSale = quickViewProduct
    ? getSaleDetails(quickViewProduct)
    : null;

  return (
    <main className="min-h-screen bg-white text-black">
      {/* HERO */}
      <section className="relative overflow-hidden bg-black text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[430px] w-[430px] rounded-full border border-white/[0.09]" />
        <div className="pointer-events-none absolute -right-12 -top-20 h-[280px] w-[280px] rounded-full border border-white/[0.12]" />
        <div className="pointer-events-none absolute right-12 top-12 h-28 w-28 rounded-full border border-white/[0.15]" />

        <div className="relative mx-auto grid max-w-[1600px] items-end gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.4fr_0.6fr] lg:px-12 lg:py-24">
          <div>
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-10 bg-white" />
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-white/55">
                THE DRIPPED DISTRICT / NEW SEASON
              </p>
            </div>

            <h1 className="max-w-[900px] text-[clamp(48px,9vw,120px)] font-black uppercase leading-[0.81] tracking-[-0.09em]">
              LATEST
              <br />
              <span className="text-white/45">
                ARRIVALS.
              </span>
            </h1>

            <p className="mt-8 max-w-[510px] text-[12px] leading-7 text-white/60 sm:text-sm">
              Fresh additions. New energy.
              Discover the latest pieces added to
              The Dripped District and find your
              next favourite.
            </p>

            {/* <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#latest-products"
                className="group inline-flex h-12 items-center gap-5 bg-white px-6 text-[9px] font-black uppercase tracking-[0.17em] text-black transition-colors hover:bg-neutral-200"
              >
                Explore New In
                <ArrowUpRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>

              <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/40">
                Updated from Shopify
              </span>
            </div> */}
          </div>

          <div className="border-t border-white/20 pt-6 lg:border-l lg:border-t-0 lg:pl-9">
            <p className="text-[8px] font-bold uppercase tracking-[0.24em] text-white/40">
              THE NEW IN EDIT
            </p>

            <h2 className="mt-5 max-w-[260px] text-3xl font-black uppercase leading-[0.95] tracking-[-0.07em] sm:text-4xl">
              FRESH FROM THE STORE.
            </h2>

            <p className="mt-5 max-w-[290px] text-[11px] leading-6 text-white/50">
              Every new product, brand and style
              in one place. Explore the newest
              additions, all in real time.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-5 border-t border-white/20 pt-5">
              <div>
                <p className="text-3xl font-black tabular-nums">
                  {isLoading
                    ? "—"
                    : products.length}
                  {hasNextPage ? "+" : ""}
                </p>
                <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.17em] text-white/40">
                  Products loaded
                </p>
              </div>

              <div>
                <p className="text-3xl font-black tabular-nums">
                  {isLoading
                    ? "—"
                    : newProductsCount}
                </p>
                <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.17em] text-white/40">
                  New in 30 days
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section
        id="latest-products"
        className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12"
      >
        {/* BREADCRUMB */}
        <div className="mb-10 flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.15em] text-black/40">
          <Link
            href="/"
            className="transition-colors hover:text-black"
          >
            Home
          </Link>
          <span>/</span>
          <span className="text-black">
            Latest Arrivals
          </span>
        </div>

        {/* SECTION INTRO */}
        <div className="flex flex-col justify-between gap-6 border-b border-black pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.22em] text-black/40">
              DISCOVER WHAT'S NEW
            </p>

            <h2 className="text-3xl font-black uppercase leading-none tracking-[-0.07em] sm:text-5xl">
              JUST LANDED.
            </h2>

            <p className="mt-4 max-w-lg text-[11px] leading-6 text-black/50">
              Explore the newest pieces added to
              our collection. Updated with
              products directly from Shopify.
            </p>
          </div>

          <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.14em]">
            {/* <span className="h-2 w-2 rounded-full bg-black" />
            Live Shopify Collection */}
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex flex-col justify-between gap-5 border-b border-black/10 py-6 lg:flex-row lg:items-center">
          <div className="flex max-w-full items-center gap-6 overflow-x-auto pb-1 sm:gap-8">
            {CATEGORY_TABS.map((tab) => {
              const active =
                selectedCategory === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(
                      tab.value,
                    );
                    setVisibleCount(
                      INITIAL_VISIBLE_COUNT,
                    );
                  }}
                  aria-pressed={active}
                  className={`shrink-0 border-b-2 pb-2 text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "border-black text-black"
                      : "border-transparent text-black/40 hover:border-black/40 hover:text-black"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.14em] text-black/45">
            {isLoading
              ? "Loading latest products..."
              : `${filteredProducts.length} products ${
                  hasNextPage
                    ? "loaded so far"
                    : "available"
                }`}
          </p>
        </div>

        {/* SORTING INFORMATION */}
        <div className="flex items-center justify-between gap-3 py-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em]">
            Showing newest first
          </p>

          <p className="text-[8px] font-medium uppercase tracking-[0.12em] text-black/35">
            The Dripped District / New In
          </p>
        </div>

        {/* INITIAL LOADING */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5 2xl:grid-cols-6">
            {Array.from({ length: 12 }).map(
              (_, index) => (
                <ProductSkeleton key={index} />
              ),
            )}
          </div>
        )}

        {/* INITIAL ERROR */}
        {!isLoading &&
          error &&
          products.length === 0 && (
            <div className="border border-black/15 px-5 py-16 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">
                Products unavailable
              </p>

              <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-black/50">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  void loadInitialProducts()
                }
                className="mt-7 inline-flex h-12 items-center gap-3 bg-black px-6 text-[9px] font-black uppercase tracking-[0.16em] text-white transition-colors hover:bg-neutral-800"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          )}

        {/* PRODUCT GRID */}
        {!isLoading &&
          products.length > 0 &&
          visibleProducts.length > 0 && (
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5 2xl:grid-cols-6">
              {visibleProducts.map(
                (product, index) => {
                  const images =
                    getProductImages(product);
                  const primaryImage =
                    images[0] ?? null;
                  const secondaryImage =
                    images[1] ?? null;
                  const sale =
                    getSaleDetails(product);
                  const isNew =
                    isNewProduct(product);
                  const productHref = `/products/${product.handle}`;

                  return (
                    <article
                      key={product.id}
                      className="group min-w-0"
                    >
                      {/* IMAGE */}
                      <div className="relative aspect-[4/5] overflow-hidden border border-black/[0.06] bg-[#f3f3f3]">
                        <Link
                          href={productHref}
                          aria-label={`View ${product.title}`}
                          className="absolute inset-0"
                        >
                          {primaryImage ? (
                            <img
                              src={
                                primaryImage.url
                              }
                              alt={
                                primaryImage.altText ||
                                product.title
                              }
                              loading={
                                index < 4
                                  ? "eager"
                                  : "lazy"
                              }
                              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                                secondaryImage
                                  ? "group-hover:scale-[1.025] group-hover:opacity-0"
                                  : "group-hover:scale-[1.035]"
                              }`}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center px-5 text-center text-[9px] font-bold uppercase tracking-[0.15em] text-black/30">
                              Image unavailable
                            </div>
                          )}

                          {secondaryImage && (
                            <img
                              src={
                                secondaryImage.url
                              }
                              alt={
                                secondaryImage.altText ||
                                `${product.title} alternate view`
                              }
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.035] group-hover:opacity-100"
                            />
                          )}
                        </Link>

                        {/* BADGES */}
                        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
                          {isNew && (
                            <span className="border border-black bg-white px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.13em] text-black">
                              New
                            </span>
                          )}

                          {sale && (
                            <span className="bg-black px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.13em] text-white">
                              {sale.discount > 0
                                ? `Sale -${sale.discount}%`
                                : "Sale"}
                            </span>
                          )}
                        </div>

                        {!product.availableForSale && (
                          <span className="pointer-events-none absolute right-3 top-3 z-10 bg-white px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.13em] text-black">
                            Sold Out
                          </span>
                        )}

                        {/* QUICK VIEW */}
                        <button
                          type="button"
                          onClick={() =>
                            setQuickViewProduct(
                              product,
                            )
                          }
                          aria-label={`Quick view ${product.title}`}
                          className="absolute bottom-0 left-0 z-20 flex w-full translate-y-0 items-center justify-between border-t border-black/10 bg-white/95 px-3 py-3 text-left opacity-100 backdrop-blur-sm transition-all duration-300 sm:translate-y-full sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                        >
                          <span className="text-[9px] font-black uppercase tracking-[0.15em]">
                            Quick View
                          </span>
                          <ArrowUpRight
                            size={14}
                          />
                        </button>
                      </div>

                      {/* PRODUCT DETAILS */}
                      <div className="pt-4">
                        <p className="mb-2 truncate text-[9px] font-bold uppercase tracking-[0.15em] text-black/40">
                          {product.vendor ||
                            "THE DRIPPED DISTRICT"}
                        </p>

                        <Link
                          href={productHref}
                          className="block min-h-[38px] text-[11px] font-bold uppercase leading-[1.5] tracking-[-0.015em] text-black transition-opacity hover:opacity-50 sm:text-xs"
                        >
                          {product.title}
                        </Link>

                        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-black/10 pt-3">
                          {sale && (
                            <span className="text-[11px] font-medium text-black/40 line-through">
                              {formatMoney(
                                sale.originalPrice,
                              )}
                            </span>
                          )}

                          <span className="text-[13px] font-black tabular-nums text-black">
                            {formatMoney(
                              product.priceRange
                                .minVariantPrice,
                            )}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          )}

        {/* EMPTY CATEGORY */}
        {!isLoading &&
          products.length > 0 &&
          visibleProducts.length === 0 && (
            <div className="border border-black/10 px-5 py-16 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">
                No products in this category yet
              </p>

              <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-black/45">
                Try another category or load more
                products from the Shopify store.
              </p>

              <button
                type="button"
                onClick={() =>
                  setSelectedCategory("ALL")
                }
                className="mt-6 border border-black px-6 py-3 text-[9px] font-black uppercase tracking-[0.15em] transition-colors hover:bg-black hover:text-white"
              >
                View All Products
              </button>
            </div>
          )}

        {/* PAGINATION ERROR */}
        {!isLoading &&
          error &&
          products.length > 0 && (
            <div
              role="alert"
              className="mt-7 border border-black/15 px-4 py-4 text-center text-[10px] font-medium text-black/60"
            >
              {error}
            </div>
          )}

        {/* LOAD MORE */}
        {!isLoading && canLoadMore && (
          <div className="mt-16 flex justify-center">
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={isLoadingMore}
              className="group inline-flex min-w-[220px] items-center justify-center gap-5 bg-black px-9 py-4 text-[9px] font-black uppercase tracking-[0.19em] text-white transition-all duration-300 hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-50"
            >
              {isLoadingMore ? (
                <>
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                  Loading Products
                </>
              ) : (
                <>
                  Load More Products
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </div>
        )}

        {/* END OF COLLECTION */}
        {!isLoading &&
          products.length > 0 &&
          !canLoadMore &&
          visibleProducts.length > 0 && (
            <div className="mt-16 border-t border-black/15 pt-7 text-center">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-black/45">
                YOU'RE ALL CAUGHT UP
              </p>

              <p className="mt-3 text-xs text-black/55">
                You've seen all the latest
                products currently available in
                the store.
              </p>
            </div>
          )}
      </section>

      {/* QUICK VIEW MODAL */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 p-3 backdrop-blur-[3px] sm:p-6"
          onMouseDown={(
            event: ReactMouseEvent<HTMLDivElement>,
          ) => {
            if (
              event.target === event.currentTarget
            ) {
              setQuickViewProduct(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${quickViewProduct.title}`}
            className="relative grid max-h-[90vh] w-full max-w-[900px] grid-cols-1 overflow-y-auto bg-white text-black shadow-2xl sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() =>
                setQuickViewProduct(null)
              }
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-30 flex h-10 w-10 items-center justify-center border border-black/10 bg-white text-black transition-colors hover:bg-black hover:text-white"
            >
              <X size={17} />
            </button>

            {/* QUICK VIEW IMAGE */}
            <div className="relative min-h-[300px] overflow-hidden bg-[#f3f3f3] sm:min-h-[550px]">
              {quickViewImages[0] ? (
                <img
                  src={quickViewImages[0].url}
                  alt={
                    quickViewImages[0].altText ||
                    quickViewProduct.title
                  }
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[300px] items-center justify-center text-[9px] font-bold uppercase tracking-[0.15em] text-black/35">
                  Image unavailable
                </div>
              )}

              {quickViewSale && (
                <span className="absolute bottom-4 left-4 bg-black px-3 py-2 text-[9px] font-black uppercase tracking-[0.15em] text-white">
                  {quickViewSale.discount > 0
                    ? `Sale -${quickViewSale.discount}%`
                    : "On Sale"}
                </span>
              )}
            </div>

            {/* QUICK VIEW DETAILS */}
            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="text-[8px] font-black uppercase tracking-[0.24em] text-black/40">
                THE DRIPPED DISTRICT / QUICK VIEW
              </p>

              {isNewProduct(quickViewProduct) && (
                <p className="mt-7 text-[9px] font-black uppercase tracking-[0.18em]">
                  JUST ARRIVED
                </p>
              )}

              <p className="mt-7 text-[9px] font-bold uppercase tracking-[0.15em] text-black/40">
                {quickViewProduct.vendor ||
                  "THE DRIPPED DISTRICT"}
              </p>

              <h3 className="mt-3 text-2xl font-black uppercase leading-[1.08] tracking-[-0.06em] sm:text-3xl">
                {quickViewProduct.title}
              </h3>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-black/15 py-5">
                {quickViewSale && (
                  <span className="text-base text-black/40 line-through">
                    {formatMoney(
                      quickViewSale.originalPrice,
                    )}
                  </span>
                )}

                <span className="text-xl font-black tabular-nums">
                  {formatMoney(
                    quickViewProduct.priceRange
                      .minVariantPrice,
                  )}
                </span>
              </div>

              <p className="mt-6 text-[11px] leading-6 text-black/50">
                Explore the full product page for
                available sizes, product options
                and further details.
              </p>

              <Link
                href={`/products/${quickViewProduct.handle}`}
                onClick={() =>
                  setQuickViewProduct(null)
                }
                className="mt-8 flex h-14 w-full items-center justify-between bg-black px-5 text-[9px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                View Full Product
                <ArrowUpRight size={16} />
              </Link>

              <button
                type="button"
                onClick={() =>
                  setQuickViewProduct(null)
                }
                className="mt-4 py-3 text-[9px] font-bold uppercase tracking-[0.15em] text-black/45 transition-colors hover:text-black"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
