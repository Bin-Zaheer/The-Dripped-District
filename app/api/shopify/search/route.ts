import { NextResponse } from "next/server";
import { searchShopifyProducts } from "@/lib/shopify";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (
    searchParams.get("q") || ""
  ).trim();

  if (query.length < 2) {
    return NextResponse.json(
      { products: [] },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  if (query.length > 100) {
    return NextResponse.json(
      { error: "Search query is too long." },
      { status: 400 },
    );
  }

  try {
    const products = await searchShopifyProducts(
      query,
      6,
    );
    return NextResponse.json(
      { products },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error(
      "Shopify product search error:",
      error,
    );
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Shopify product search is unavailable.",
      },
      {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
