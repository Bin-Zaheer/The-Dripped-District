import type { Metadata } from "next";
import SaleClient from "./sale-client";
import { getShopifySaleProducts } from "@/lib/shopify";
import { unstable_rethrow } from "next/navigation";

export const metadata: Metadata = {
  title: "Sale | The Dripped District",
  description:
    "Shop products currently discounted at The Dripped District.",
};

const INITIAL_SALE_TARGET = 24;

export default async function SalePage() {
  try {
    const result = await getShopifySaleProducts(
      INITIAL_SALE_TARGET,
    );

    return (
      <SaleClient
        initialProducts={result.products}
        initialPageInfo={result.pageInfo}
      />
    );
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      "Could not render Shopify Sale page:",
      error,
    );

    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-white px-5 py-16 text-black">
        <div className="max-w-[560px] text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.24em] text-black/40">
            THE DRIPPED DISTRICT / SALE
          </p>
          <h1 className="mt-5 text-3xl font-black uppercase tracking-[-0.06em] sm:text-4xl">
            Sale page unavailable
          </h1>
          <p className="mt-4 text-sm leading-6 text-black/55">
            We could not connect to Shopify to
            check discounted variants. Please
            refresh the page or try again shortly.
          </p>
          <a
            href="/sale"
            className="mt-7 inline-flex h-12 items-center justify-center border border-black bg-black px-7 text-[9px] font-black uppercase tracking-[0.17em] text-white transition-colors hover:bg-white hover:text-black"
          >
            Try again
          </a>
        </div>
      </main>
    );
  }
}
