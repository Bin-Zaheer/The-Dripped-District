import { NextResponse } from "next/server";
import { getShopifyCollectionByHandle } from "@/lib/shopify";

const DEFAULT_PAGE_SIZE = 24;
const MAX_CURSOR_LENGTH = 4096;
const HANDLE_PATTERN =
  /^[a-z0-9][a-z0-9-]{0,254}$/;

type RouteContext = {
  params: Promise<{ handle: string }>;
};

export async function GET(
  request: Request,
  context: RouteContext,
) {
  const { handle: rawHandle } =
    await context.params;
  const handle = rawHandle.trim().toLowerCase();

  if (!HANDLE_PATTERN.test(handle)) {
    return NextResponse.json(
      {
        error: "The collection URL is not valid.",
      },
      {
        status: 400,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const { searchParams } = new URL(request.url);
  const rawFirst = Number(
    searchParams.get("first") ??
      DEFAULT_PAGE_SIZE,
  );
  const first = Number.isFinite(rawFirst)
    ? Math.max(
        1,
        Math.min(Math.trunc(rawFirst), 250),
      )
    : DEFAULT_PAGE_SIZE;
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
      {
        status: 400,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const result =
      await getShopifyCollectionByHandle(
        handle,
        first,
        after,
      );

    if (!result) {
      return NextResponse.json(
        {
          error:
            "No published Shopify collection matched this URL slug or collection title. Check that the collection is published to the Headless storefront sales channel.",
        },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(
      "Shopify collection request failed:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "The collection could not be loaded from Shopify. Please try again.",
      },
      {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
