import { NextResponse } from "next/server";

import {
  addLineToShopifyCart,
  getShopifyCart,
  removeShopifyCartLine,
  updateShopifyCartLine,
} from "@/lib/shopify";

function isGid(
  value: unknown,
  prefix: string,
): value is string {
  return (
    typeof value === "string" &&
    value.startsWith(prefix) &&
    value.length <= 4096 &&
    !/[\r\n]/.test(value)
  );
}

function validQuantity(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 10
  );
}

async function readJson(request: Request) {
  try {
    return (await request.json()) as Record<
      string,
      unknown
    >;
  } catch {
    return null;
  }
}

function errorResponse(
  error: unknown,
  fallback: string,
) {
  const message =
    error instanceof Error
      ? error.message
      : fallback;

  const expired =
    /cart.*(not found|expired|invalid|does not exist|could not be found|not available)|invalid.*cart/i.test(
      message,
    );

  const insufficientStock =
    /only \d+ of this item are currently available|your bag already contains .* of this item|not enough stock|insufficient stock|exceeds.*available stock/i.test(
      message,
    );

  const status = expired
    ? 404
    : insufficientStock
      ? 409
      : 502;

  return NextResponse.json(
    {
      error: message,
      code: expired
        ? "CART_NOT_FOUND"
        : insufficientStock
          ? "INSUFFICIENT_STOCK"
          : "CART_ERROR",
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

// GET: Restore and read the existing Shopify cart.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cartId = searchParams.get("cartId");

  if (!isGid(cartId, "gid://shopify/Cart/")) {
    return NextResponse.json(
      { error: "Invalid Shopify cart ID." },
      { status: 400 },
    );
  }

  try {
    const cart = await getShopifyCart(cartId);

    if (!cart) {
      return NextResponse.json(
        {
          error: "Your cart has expired.",
          code: "CART_NOT_FOUND",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { cart },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error(
      "Shopify cart GET error:",
      error,
    );
    return errorResponse(
      error,
      "Unable to load your cart.",
    );
  }
}

// POST: Create a cart or add a product to the existing cart.
export async function POST(request: Request) {
  const body = await readJson(request);

  if (!body) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const { variantId, quantity, cartId } = body;

  if (
    !isGid(
      variantId,
      "gid://shopify/ProductVariant/",
    )
  ) {
    return NextResponse.json(
      {
        error: "Invalid Shopify product variant.",
      },
      { status: 400 },
    );
  }

  if (!validQuantity(quantity)) {
    return NextResponse.json(
      {
        error:
          "Quantity must be between 1 and 10.",
      },
      { status: 400 },
    );
  }

  if (
    cartId != null &&
    !isGid(cartId, "gid://shopify/Cart/")
  ) {
    return NextResponse.json(
      { error: "Invalid Shopify cart ID." },
      { status: 400 },
    );
  }

  try {
    const cart = await addLineToShopifyCart(
      variantId,
      quantity,
      (cartId as string | null) ?? null,
    );

    // IMPORTANT: Return the complete cart, including its lines.
    return NextResponse.json(
      { cart },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error(
      "Shopify cart POST error:",
      error,
    );
    return errorResponse(
      error,
      "Unable to add product to cart.",
    );
  }
}

// PATCH: Update the quantity of an existing cart line.
export async function PATCH(request: Request) {
  const body = await readJson(request);

  if (!body) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const { cartId, lineId, quantity } = body;

  if (!isGid(cartId, "gid://shopify/Cart/")) {
    return NextResponse.json(
      { error: "Invalid Shopify cart ID." },
      { status: 400 },
    );
  }

  if (!isGid(lineId, "gid://shopify/CartLine/")) {
    return NextResponse.json(
      { error: "Invalid Shopify cart line ID." },
      { status: 400 },
    );
  }

  if (!validQuantity(quantity)) {
    return NextResponse.json(
      {
        error:
          "Quantity must be between 1 and 10.",
      },
      { status: 400 },
    );
  }

  try {
    const cart = await updateShopifyCartLine(
      cartId,
      lineId,
      quantity,
    );

    return NextResponse.json(
      { cart },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error(
      "Shopify cart PATCH error:",
      error,
    );
    return errorResponse(
      error,
      "Unable to update cart quantity.",
    );
  }
}

// DELETE: Remove a product from the cart.
export async function DELETE(request: Request) {
  const body = await readJson(request);

  if (!body) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const { cartId, lineId } = body;

  if (!isGid(cartId, "gid://shopify/Cart/")) {
    return NextResponse.json(
      { error: "Invalid Shopify cart ID." },
      { status: 400 },
    );
  }

  if (!isGid(lineId, "gid://shopify/CartLine/")) {
    return NextResponse.json(
      { error: "Invalid Shopify cart line ID." },
      { status: 400 },
    );
  }

  try {
    const cart = await removeShopifyCartLine(
      cartId,
      lineId,
    );

    return NextResponse.json(
      { cart },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error(
      "Shopify cart DELETE error:",
      error,
    );
    return errorResponse(
      error,
      "Unable to remove cart item.",
    );
  }
}
