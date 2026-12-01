import {
  connection,
  NextRequest,
  NextResponse,
} from "next/server";
import {
  getShopifyCustomerIdentity,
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
      "Shopify account status refresh failed:",
      error,
    );

    return NextResponse.json(
      { authenticated: false },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  try {
    const customer =
      await getShopifyCustomerIdentity(
        validSession.accessToken,
      );

    const response = NextResponse.json(
      { authenticated: true, customer },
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
      "Shopify account identity request failed:",
      error,
    );

    const response = NextResponse.json(
      { authenticated: false },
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
