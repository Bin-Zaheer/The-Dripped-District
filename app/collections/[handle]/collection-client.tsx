"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";
import type {
  ShopifyCollectionPageInfo,
  ShopifyCollectionProduct,
  ShopifyCollectionSummary,
} from "@/lib/shopify";

type CollectionClientProps = {
  collection: ShopifyCollectionSummary;
  initialProducts: ShopifyCollectionProduct[];
  initialPageInfo: ShopifyCollectionPageInfo;
};

type CollectionApiResponse = {
  collection?: ShopifyCollectionSummary;
  products?: ShopifyCollectionProduct[];
  pageInfo?: ShopifyCollectionPageInfo;
  error?: string;
};

const PAGE_SIZE = 24;

function formatMoney(value: {
  amount: string;
  currencyCode: string;
}) {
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

function productImages(
  product: ShopifyCollectionProduct,
) {
  const source = [
    ...(product.featuredImage
      ? [product.featuredImage]
      : []),
    ...(product.images ?? []),
  ];
  const seen = new Set<string>();
  return source.filter((image) => {
    if (!image?.url || seen.has(image.url))
      return false;
    seen.add(image.url);
    return true;
  });
}

function isOnSale(
  product: ShopifyCollectionProduct,
) {
  const current = Number(
    product.priceRange.minVariantPrice.amount,
  );
  const compareAt = Number(
    product.compareAtPriceRange?.minVariantPrice
      ?.amount,
  );
  return (
    Number.isFinite(current) &&
    Number.isFinite(compareAt) &&
    compareAt > current
  );
}

export default function CollectionClient({
  collection,
  initialProducts,
  initialPageInfo,
}: CollectionClientProps) {
  const [products, setProducts] = useState(
    initialProducts,
  );
  const [pageInfo, setPageInfo] = useState(
    initialPageInfo,
  );
  const [isLoadingMore, setIsLoadingMore] =
    useState(false);
  const [loadMoreError, setLoadMoreError] =
    useState<string | null>(null);

  const loadMore = async () => {
    if (
      !pageInfo.hasNextPage ||
      !pageInfo.endCursor ||
      isLoadingMore
    )
      return;

    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const params = new URLSearchParams({
        first: String(PAGE_SIZE),
      });
      params.set("after", pageInfo.endCursor);
      if (
        collection.source === "product-search"
      ) {
        params.set("source", "product-search");
      }

      const response = await fetch(
        `/api/shopify/collections/${encodeURIComponent(collection.handle)}?${params.toString()}`,
        { method: "GET", cache: "no-store" },
      );
      const payload = (await response
        .json()
        .catch(
          () => null,
        )) as CollectionApiResponse | null;

      if (!response.ok) {
        throw new Error(
          payload?.error ||
            "More products could not be loaded.",
        );
      }

      if (
        !payload ||
        !Array.isArray(payload.products) ||
        !payload.pageInfo
      ) {
        throw new Error(
          "Shopify returned an incomplete collection response.",
        );
      }

      setProducts((current) => {
        const existingIds = new Set(
          current.map((product) => product.id),
        );
        const nextProducts =
          payload.products!.filter(
            (product) =>
              !existingIds.has(product.id),
          );
        return [...current, ...nextProducts];
      });
      setPageInfo(payload.pageInfo);
    } catch (error) {
      setLoadMoreError(
        error instanceof Error
          ? error.message
          : "More products could not be loaded. Please try again.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-black">
      {/* Monochrome collection masthead */}
      <section className="overflow-hidden bg-black text-white">
        <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-7 sm:px-8 sm:pb-14 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[8px] font-bold uppercase tracking-[0.18em] text-white/45"
          >
            <Link
              href="/"
              className="transition-colors hover:text-white"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span>Collections</span>
            <span aria-hidden="true">/</span>
            <span className="text-white">
              {collection.title}
            </span>
          </nav>

          <div className="mt-9 grid items-end gap-8 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(220px,360px)] md:gap-12">
            <div className="max-w-[900px]">
              <p className="text-[9px] font-black uppercase tracking-[0.28em] text-white/45">
                THE DRIPPED DISTRICT / COLLECTION
              </p>
              <h1 className="mt-4 break-words text-[clamp(42px,8vw,100px)] font-black uppercase leading-[0.84] tracking-[-0.085em]">
                {collection.title}
                <span className="text-white/35">
                  .
                </span>
              </h1>
              {collection.description ? (
                <p className="mt-6 max-w-[650px] whitespace-pre-line text-[12px] leading-6 text-white/65 sm:text-[13px]">
                  {collection.description}
                </p>
              ) : (
                <p className="mt-6 max-w-[520px] text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                  Explore the collection.
                </p>
              )}
            </div>

            {collection.image?.url ? (
              <div className="relative hidden aspect-[5/4] overflow-hidden border border-white/15 bg-white/5 md:block">
                <img
                  src={collection.image.url}
                  alt={
                    collection.image.altText ||
                    collection.title
                  }
                  className="h-full w-full object-cover grayscale"
                />
                <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                  <ArrowUpRight size={16} />
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-white/20 pt-4 text-[8px] font-bold uppercase tracking-[0.2em] text-white/45 sm:mt-12">
            <span>
              Curated by The Dripped District
            </span>
            <span>
              {products.length}
              {pageInfo.hasNextPage
                ? "+"
                : ""}{" "}
              products loaded
            </span>
          </div>
        </div>
      </section>

      {/* Shopify collection products */}
      <section className="mx-auto max-w-[1600px] px-4 py-9 sm:px-8 sm:py-12 lg:px-12">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-black/15 pb-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.22em] text-black/40">
              SHOP THE EDIT
            </p>
            <h2 className="mt-2 text-xl font-black uppercase tracking-[-0.055em] sm:text-2xl">
              {collection.title}
            </h2>
          </div>
          <p className="text-right text-[8px] font-bold uppercase tracking-[0.15em] text-black/45">
            {products.length}
            {pageInfo.hasNextPage ? "+" : ""}{" "}
            items
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5">
            {products.map((product) => {
              const images =
                productImages(product);
              const primaryImage =
                images[0] ?? null;
              const secondaryImage =
                images[1] ?? null;
              const onSale = isOnSale(product);

              return (
                <article
                  key={product.id}
                  className="group min-w-0"
                >
                  <Link
                    href={`/products/${product.handle}`}
                    className="block"
                    aria-label={`View ${product.title}`}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden border border-black/10 ">
                      {primaryImage ? (
                        <>
                          <img
                            src={primaryImage.url}
                            alt={
                              primaryImage.altText ||
                              product.title
                            }
                            loading="lazy"
                            className={`absolute inset-0 h-full w-full object-cover  transition-all duration-500  ${
                              secondaryImage
                                ? "group-hover:scale-[1.035] group-hover:opacity-0"
                                : "group-hover:scale-[1.035]"
                            }`}
                          />
                          {secondaryImage ? (
                            <img
                              src={
                                secondaryImage.url
                              }
                              alt={
                                secondaryImage.altText ||
                                `${product.title} alternate view`
                              }
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 group-hover:scale-[1.035] group-hover:opacity-100"
                            />
                          ) : null}
                        </>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-[8px] font-bold uppercase tracking-[0.15em] text-black/35">
                          Image unavailable
                        </div>
                      )}

                      {onSale ? (
                        <span className="absolute left-0 top-0 bg-black px-2.5 py-2 text-[8px] font-black uppercase tracking-[0.14em] text-white">
                          Sale
                        </span>
                      ) : null}
                      {!product.availableForSale ? (
                        <span className="absolute right-0 top-0 border-b border-l border-black/10 bg-white/95 px-2.5 py-2 text-[8px] font-black uppercase tracking-[0.12em] text-black">
                          Sold out
                        </span>
                      ) : null}
                      <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black text-white opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>

                    <div className="pt-3">
                      <p className="mb-1 text-[8px] font-black uppercase tracking-[0.15em] text-black/45">
                        {product.vendor ||
                          "THE DRIPPED DISTRICT"}
                      </p>
                      <h3 className="line-clamp-2 min-h-[36px] text-[10px] font-bold uppercase leading-[1.55] tracking-[-0.015em] transition-opacity group-hover:opacity-55 sm:text-[11px]">
                        {product.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-black/10 pt-2.5">
                        {onSale ? (
                          <span className="text-[10px] font-medium text-black/40 line-through">
                            {formatMoney(
                              product
                                .compareAtPriceRange
                                .minVariantPrice,
                            )}
                          </span>
                        ) : null}
                        <span className="text-[12px] font-black tabular-nums">
                          {formatMoney(
                            product.priceRange
                              .minVariantPrice,
                          )}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="border border-black/15 px-5 py-16 text-center">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-black/45">
              Collection is empty
            </p>
            <h3 className="mt-3 text-xl font-black uppercase tracking-[-0.05em]">
              No products found
            </h3>
            <p className="mt-2 text-xs leading-6 text-black/55">
              This Shopify collection does not
              currently contain any products.
            </p>
          </div>
        )}

        {loadMoreError ? (
          <div
            className="mt-7 border border-black/15 px-4 py-3 text-center text-[10px] font-medium text-black/65"
            role="alert"
          >
            {loadMoreError}
          </div>
        ) : null}

        {pageInfo.hasNextPage ? (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={isLoadingMore}
              className="group inline-flex min-w-[190px] items-center justify-center gap-5 border border-black bg-black px-8 py-4 text-[9px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-50"
            >
              {isLoadingMore ? (
                <>
                  <LoaderCircle
                    size={14}
                    className="animate-spin"
                  />
                  Loading products
                </>
              ) : (
                <>
                  Load more
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </div>
        ) : null}
      </section>
    </main>
  );
}
