import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getShopifyCollectionIndex } from "@/lib/shopify";

export const metadata: Metadata = {
  title: "All Collections | The Dripped District",
  description:
    "Explore all available collections from The Dripped District.",
};

export default async function CollectionsIndexPage() {
  let collections: Awaited<
    ReturnType<typeof getShopifyCollectionIndex>
  >["collections"] = [];
  let loadError: string | null = null;

  try {
    const result =
      await getShopifyCollectionIndex(250);
    collections = result.collections;
  } catch (error) {
    console.error(
      "Could not load Shopify collections index:",
      error,
    );
    loadError =
      error instanceof Error
        ? error.message
        : "Shopify collections could not be loaded.";
  }

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="bg-black text-white">
        <div className="mx-auto max-w-[1600px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/45">
            THE DRIPPED DISTRICT / DIRECTORY
          </p>
          <div className="mt-5 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="max-w-4xl text-[clamp(42px,8vw,88px)] font-black uppercase leading-[0.86] tracking-[-0.085em]">
                SHOP BY
                <br />
                COLLECTION.
              </h1>
              <p className="mt-6 max-w-xl text-[12px] leading-6 text-white/55 sm:text-[13px]">
                Explore the collections available
                from The Dripped District. Choose
                a collection to discover its
                latest pieces.
              </p>
            </div>
            <Link
              href="/sale"
              className="inline-flex h-12 shrink-0 items-center justify-between gap-8 border border-white/35 px-5 text-[9px] font-black uppercase tracking-[0.17em] transition-colors hover:bg-white hover:text-black"
            >
              Shop sale <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-black pb-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-black/40">
              THE SHOP / ALL COLLECTIONS
            </p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.06em] sm:text-3xl">
              {loadError
                ? "COLLECTIONS"
                : `COLLECTIONS`}
            </h2>
          </div>
          <span className="text-right text-[8px] font-bold uppercase tracking-[0.14em] text-black/40">
            Shopify live catalogue
          </span>
        </div>

        {loadError ? (
          <div className="border border-black/15 px-5 py-12 text-center">
            <h3 className="text-lg font-black uppercase tracking-[-0.04em]">
              Collections unavailable
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-black/55">
              We could not load the collections
              from Shopify. Check the server
              terminal for the Shopify API error,
              then refresh this page.
            </p>
            <p className="mt-3 break-words text-[10px] text-black/40">
              {loadError}
            </p>
            <Link
              href="/collections"
              className="mt-6 inline-flex h-11 items-center justify-center bg-black px-6 text-[9px] font-black uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-black hover:outline hover:outline-1 hover:outline-black"
            >
              Try again
            </Link>
          </div>
        ) : collections.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.handle}`}
                className="group min-w-0"
              >
                <div className="relative aspect-[4/5] overflow-hidden border border-black/10 bg-[#f4f3f0]">
                  {collection.image?.url ? (
                    <img
                      src={collection.image.url}
                      alt={
                        collection.image
                          .altText ||
                        collection.title
                      }
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-white p-5 text-center">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-black/35">
                        {collection.title}
                      </span>
                    </div>
                  )}
                  <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center bg-black text-white transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-3 border-b border-black/15 pb-3">
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-black uppercase leading-5 tracking-[-0.02em] sm:text-xs">
                      {collection.title}
                    </h3>
                    {collection.description && (
                      <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-black/45">
                        {collection.description}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 pt-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-black/40">
                    Explore
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="border border-black/15 px-5 py-16 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/45">
              No published collections
            </p>
            <p className="mt-3 text-sm font-semibold">
              No collections were returned by
              Shopify for this storefront.
            </p>
            <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-black/50">
              Make sure your collections are
              published to the Headless storefront
              sales channel and that your
              Storefront API token has
              product-listing read access.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
