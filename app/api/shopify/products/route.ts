import { NextResponse } from "next/server";
import { getShopifyProductListing } from "@/lib/shopify";

const MAX_CURSOR_LENGTH = 4096;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawFirst = Number(
    searchParams.get("first") ?? 250,
  );
  const first = Number.isFinite(rawFirst)
    ? Math.max(
        1,
        Math.min(Math.trunc(rawFirst), 250),
      )
    : 250;
  const after = searchParams.get("after");

  if (
    after &&
    (after.length > MAX_CURSOR_LENGTH ||
      /[\r\n]/.test(after))
  ) {
    return NextResponse.json(
      {
        error:
          "The Shopify pagination cursor is invalid.",
      },
      { status: 400 },
    );
  }

  try {
    const result = await getShopifyProductListing(
      first,
      after,
    );

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(
      "Shopify product listing error:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Shopify products could not be loaded.",
      },
      {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
