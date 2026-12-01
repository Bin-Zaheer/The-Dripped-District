import {
  connection,
  NextRequest,
  NextResponse,
} from "next/server";
import {
  getShopifyCustomerOrders,
  readShopifyCustomerSession,
  refreshShopifyCustomerSession,
  setShopifySessionCookie,
  type ShopifyCustomerSession,
} from "@/lib/shopify-customer-auth";

const MAX_CURSOR_LENGTH = 4096;

export async function GET(request: NextRequest) {
  await connection();
  
  const session =
    readShopifyCustomerSession(request);

  if (!session) {
    return NextResponse.json(
      { authenticated: false },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const after =
    request.nextUrl.searchParams.get("after");

  if (
    !after ||
    after.length > MAX_CURSOR_LENGTH ||
    /[\r\n]/.test(after)
  ) {
    return NextResponse.json(
      {
        error:
          "A valid Shopify orders cursor is required.",
      },
      {
        status: 400,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  let validSession: ShopifyCustomerSession;

  try {
    validSession =
      await refreshShopifyCustomerSession(
        session,
      );
  } catch (error) {
    console.error(
      "Shopify customer token refresh failed:",
      error,
    );

    return NextResponse.json(
      {
        authenticated: false,
        error:
          "Your Shopify session expired. Please sign in again.",
      },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const result = await getShopifyCustomerOrders(
      validSession.accessToken,
      after,
      8,
    );

    const response = NextResponse.json(
      { authenticated: true, ...result },
      {
        headers: {
          "Cache-Control": "no-store, private",
        },
      },
    );

    if (validSession !== session) {
      setShopifySessionCookie(
        response,
        validSession,
      );
    }

    return response;
  } catch (error) {
    console.error(
      "Shopify customer orders retrieval failed:",
      error,
    );

    const response = NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load more orders.",
      },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store, private",
        },
      },
    );

    if (validSession !== session) {
      setShopifySessionCookie(
        response,
        validSession,
      );
    }

    return response;
  }
}
