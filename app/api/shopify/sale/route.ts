import { NextResponse } from "next/server";
import { getShopifySaleProducts } from "@/lib/shopify";

const DEFAULT_PAGE_SIZE = 24;
const MAX_CURSOR_LENGTH = 4096;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawFirst = Number(searchParams.get("first") ?? DEFAULT_PAGE_SIZE);
  const first = Number.isFinite(rawFirst)
    ? Math.max(1, Math.min(Math.trunc(rawFirst), 100))
    : DEFAULT_PAGE_SIZE;
  const after = searchParams.get("after");

  if (after && (after.length > MAX_CURSOR_LENGTH || /[\r\n]/.test(after))) {
    return NextResponse.json(
      { error: "The Shopify pagination cursor is invalid." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await getShopifySaleProducts(first, after);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Shopify sale products request failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Sale products could not be loaded from Shopify.",
      },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
