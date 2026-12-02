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
  ShopifySaleProduct,
} from "@/lib/shopify";

type SaleClientProps = {
  initialProducts: ShopifySaleProduct[];
  initialPageInfo: ShopifyCollectionPageInfo;
};

type SaleApiResponse = {
  products?: ShopifySaleProduct[];
  pageInfo?: ShopifyCollectionPageInfo;
  scannedProducts?: number;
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
  product: ShopifySaleProduct,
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

export default function SaleClient({
  initialProducts,
  initialPageInfo,
}: SaleClientProps) {
  const [products, setProducts] = useState(
    initialProducts,
  );
  const [pageInfo, setPageInfo] = useState(
    initialPageInfo,
  );
  const [visibleCount, setVisibleCount] =
    useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] =
    useState(false);
  const [loadMoreError, setLoadMoreError] =
    useState<string | null>(null);

  const visibleProducts = products.slice(
    0,
    visibleCount,
  );

  const loadMore = async () => {
    if (visibleCount < products.length) {
      setVisibleCount(
        (current) => current + PAGE_SIZE,
      );
      return;
    }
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
      const response = await fetch(
        `/api/shopify/sale?${params.toString()}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );
      const payload = (await response
        .json()
        .catch(
          () => null,
        )) as SaleApiResponse | null;

      if (!response.ok) {
        throw new Error(
          payload?.error ||
            "More sale products could not be loaded.",
        );
      }
      if (
        !payload ||
        !Array.isArray(payload.products) ||
        !payload.pageInfo
      ) {
        throw new Error(
          "Shopify returned an incomplete sale listing.",
        );
      }

      setProducts((current) => {
        const existingIds = new Set(
          current.map((product) => product.id),
        );
        return [
          ...current,
          ...payload.products!.filter(
            (product) =>
              !existingIds.has(product.id),
          ),
        ];
      });
      setPageInfo(payload.pageInfo);
      setVisibleCount(
        (current) => current + PAGE_SIZE,
      );
    } catch (error) {
      setLoadMoreError(
        error instanceof Error
          ? error.message
          : "More sale products could not be loaded. Please try again.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  };

  const canLoadMore =
    visibleCount < products.length ||
    pageInfo.hasNextPage;

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="overflow-hidden bg-black text-white">
        <div className="mx-auto max-w-[1600px] px-5 pb-11 pt-8 sm:px-8 sm:pb-16 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.18em] text-white/45"
          >
            <Link
              href="/"
              className="transition-colors hover:text-white"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">
              Sale
            </span>
          </nav>

          <div className="mt-12 flex flex-col justify-between gap-8 md:mt-16 md:flex-row md:items-end">
            <div className="max-w-[900px]">
              <p className="text-[9px] font-black uppercase tracking-[0.28em] text-white/45">
                THE DRIPPED DISTRICT / SPECIAL
                PRICES
              </p>
              <h1 className="mt-4 text-[clamp(54px,10vw,124px)] font-black uppercase leading-[0.8] tracking-[-0.09em]">
                SALE
                <span className="text-white/35">
                  .
                </span>
              </h1>
              <p className="mt-7 max-w-[540px] text-[11px] leading-6 text-white/60 sm:text-[13px]">
                Selected pieces, reduced. Every
                item shown here has at least one
                Shopify variant with a genuine
                compare-at price higher than its
                current price.
              </p>
            </div>
            <div className="border-l border-white/25 pl-5 md:mb-1">
              <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/45">
                The current edit
              </p>
              {/* <p className="mt-2 text-3xl font-black tabular-nums">{products.length}{pageInfo.hasNextPage ? "+" : ""}</p> */}
              <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-white/45">
                Discounted products found
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-4 py-9 sm:px-8 sm:py-12 lg:px-12">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-black/15 pb-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.22em] text-black/40">
              SHOP THE OFFERS
            </p>
            <h2 className="mt-2 text-xl font-black uppercase tracking-[-0.055em] sm:text-2xl">
              Sale
            </h2>
          </div>
          <p className="text-right text-[8px] font-bold uppercase tracking-[0.15em] text-black/45">
            {products.length}
            {pageInfo.hasNextPage ? "+" : ""}{" "}
            items loaded
          </p>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5">
            {visibleProducts.map((product) => {
              const images =
                productImages(product);
              const primaryImage =
                images[0] ?? null;
              const secondaryImage =
                images[1] ?? null;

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
                    <div className="relative aspect-[4/5] overflow-hidden border border-black/10 bg-[#f5f5f5]">
                      {primaryImage ? (
                        <>
                          <img
                            src={primaryImage.url}
                            alt={
                              primaryImage.altText ||
                              product.title
                            }
                            loading="lazy"
                            className={`absolute inset-0 h-full w-full object-contain p-3 transition-all duration-500 sm:p-5 ${secondaryImage ? "group-hover:scale-[1.035] group-hover:opacity-0" : "group-hover:scale-[1.035]"}`}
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
                              className="absolute inset-0 h-full w-full object-contain p-3 opacity-0 transition-all duration-500 group-hover:scale-[1.035] group-hover:opacity-100 sm:p-5"
                            />
                          ) : null}
                        </>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-[8px] font-bold uppercase tracking-[0.15em] text-black/35">
                          Image unavailable
                        </div>
                      )}

                      <span className="absolute left-0 top-0 bg-black px-2.5 py-2 text-[8px] font-black uppercase tracking-[0.14em] text-white">
                        {
                          product.discountPercentage
                        }
                        % off
                      </span>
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
                        <span className="text-[10px] font-medium text-black/40 line-through">
                          {formatMoney(
                            product.compareAtPrice,
                          )}
                        </span>
                        <span className="text-[12px] font-black tabular-nums">
                          {formatMoney(
                            product.salePrice,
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
              {pageInfo.hasNextPage
                ? "Still checking the catalogue"
                : "No active reductions"}
            </p>
            <h3 className="mt-3 text-xl font-black uppercase tracking-[-0.05em]">
              {pageInfo.hasNextPage
                ? "No sale items in this batch"
                : "Nothing on sale right now"}
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-black/55">
              {pageInfo.hasNextPage
                ? "Shopify has more products to check. Continue to scan the next batch for genuine compare-at price reductions."
                : "When a product has a variant with a compare-at price higher than its current price, it will appear here automatically."}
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

        {canLoadMore ? (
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
                  />{" "}
                  Checking Shopify
                </>
              ) : (
                <>
                  {visibleCount < products.length
                    ? "Load more sale items"
                    : "Check more products"}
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
