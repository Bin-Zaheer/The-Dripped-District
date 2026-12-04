import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { searchShopifyProducts } from "@/lib/shopify";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search | The Dripped District",

  robots: {
    index: false,
    follow: true,
  },
};

type SearchPageProps = {
  searchParams: Promise<{
    q?: string | string[];
  }>;
};

function formatMoney(value: {
  amount: string;
  currencyCode: string;
}) {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: value.currencyCode,
      maximumFractionDigits: 2,
    }).format(Number(value.amount));
  } catch {
    return `${value.amount} ${value.currencyCode}`;
  }
}

async function SearchPageContent({
  searchParams,
}: SearchPageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q)
    ? params.q[0]
    : params.q;
  const query = (rawQuery || "")
    .trim()
    .slice(0, 100);

  let products = [] as Awaited<
    ReturnType<typeof searchShopifyProducts>
  >;
  let searchError: string | null = null;

  if (query.length >= 2) {
    try {
      products = await searchShopifyProducts(
        query,
        24,
      );
    } catch (error) {
      unstable_rethrow(error);

      searchError =
        error instanceof Error
          ? error.message
          : "Product search is temporarily unavailable.";
    }
  }

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 md:py-16 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-black pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.22em] text-black/45">
              {query
                ? `SEARCH RESULTS FOR “${query}”`
                : "SHOP THE COLLECTION"}
            </p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.06em] sm:text-3xl">
              {query
                ? `${products.length} PRODUCTS FOUND`
                : "SEARCH PRODUCTS"}
            </h2>
          </div>
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.16em] underline underline-offset-4"
          >
            Browse all products{" "}
            <ArrowUpRight size={13} />
          </Link>
        </div>

        {searchError ? (
          <div className="border border-black/15 px-5 py-10 text-center">
            <p className="text-sm font-bold">
              Search could not be completed.
            </p>
            <p className="mt-2 text-xs text-black/55">
              {searchError}
            </p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.handle}`}
                className="group min-w-0"
              >
                <div className="relative overflow-hidden border border-black/10 bg-white">
                  <div className="aspect-[4/5] overflow-hidden">
                    {product.featuredImage ? (
                      <img
                        src={
                          product.featuredImage
                            .url
                        }
                        alt={
                          product.featuredImage
                            .altText ||
                          product.title
                        }
                        loading="lazy"
                        className="h-full w-full object-contain p-3 transition-transform duration-700 group-hover:scale-[1.04] sm:p-5"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[8px] font-bold uppercase tracking-[0.15em] text-black/35">
                        Image unavailable
                      </div>
                    )}
                  </div>
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black text-white transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">
                    <ArrowUpRight size={15} />
                  </span>
                </div>
                <p className="mt-4 text-[8px] font-black uppercase tracking-[0.17em] text-black/45">
                  {product.vendor ||
                    "THE DRIPPED DISTRICT"}
                </p>
                <h3 className="mt-2 line-clamp-2 min-h-[40px] text-[12px] font-bold uppercase leading-5 tracking-[-0.02em] group-hover:opacity-55 sm:text-[13px]">
                  {product.title}
                </h3>
                <p className="mt-3 border-t border-black/15 pt-3 text-[11px] font-black">
                  {formatMoney(
                    product.priceRange
                      .minVariantPrice,
                  )}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="border border-black/15 px-5 py-16 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/45">
              {query.length >= 2
                ? "No matching products"
                : "Start your search"}
            </p>
            <p className="mt-3 text-sm font-semibold">
              {query.length >= 2
                ? "Try a different product name or brand."
                : "Search products, brands and styles from the store."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default function SearchPage({
  searchParams,
}: SearchPageProps) {
  return (
    <Suspense fallback={<SearchPageLoading />}>
      <SearchPageContent
        searchParams={searchParams}
      />
    </Suspense>
  );
}

function SearchPageLoading() {
  return (
    <main
      className="min-h-screen bg-white text-black"
      aria-busy="true"
    >
      <section className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 md:py-16 lg:px-12">
        <div className="mb-8 flex items-end justify-between gap-3 border-b border-black pb-5">
          <div>
            <div className="h-3 w-48 animate-pulse bg-black/10" />
            <div className="mt-3 h-8 w-56 animate-pulse bg-black/10" />
          </div>
          <div className="h-3 w-32 animate-pulse bg-black/10" />
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {Array.from(
            { length: 8 },
            (_, index) => (
              <div key={index}>
                <div className="aspect-[4/5] animate-pulse bg-black/[0.06]" />
                <div className="mt-4 h-3 w-3/4 animate-pulse bg-black/10" />
                <div className="mt-3 h-3 w-1/3 animate-pulse bg-black/10" />
              </div>
            ),
          )}
        </div>
      </section>
    </main>
  );
}
