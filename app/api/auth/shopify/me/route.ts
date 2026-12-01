import {
  connection,
  NextRequest,
  NextResponse,
} from "next/server";

import {
  getShopifyCustomerDashboard,
  readShopifyCustomerSession,
  refreshShopifyCustomerSession,
  setShopifySessionCookie,
  type ShopifyCustomerSession,
} from "@/lib/shopify-customer-auth";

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
          error instanceof Error
            ? error.message
            : "Your Shopify session expired. Please sign in again.",
      },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const dashboard =
      await getShopifyCustomerDashboard(
        validSession.accessToken,
      );

    const response = NextResponse.json(
      {
        authenticated: true,
        ...dashboard,
      },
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
      "Shopify customer dashboard retrieval failed:",
      error,
    );

    const response = NextResponse.json(
      {
        authenticated: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to load your Shopify account.",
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
