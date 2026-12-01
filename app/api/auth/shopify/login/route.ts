import { randomBytes } from "node:crypto";
import {
  NextRequest,
  NextResponse,
  connection,
} from "next/server";

import {
  getShopifyAuthConfig,
  getShopifyOpenIdConfiguration,
  safeShopifyReturnTo,
  setShopifyPendingCookie,
  type ShopifyPendingAuth,
} from "@/lib/shopify-customer-auth";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const searchParams =
      request.nextUrl.searchParams;

    const returnTo = safeShopifyReturnTo(
      searchParams.get("returnTo"),
    );

    const promptNone =
      searchParams.get("prompt") === "none";

    const auth = getShopifyAuthConfig();
    const openId =
      await getShopifyOpenIdConfiguration();

    const pending: ShopifyPendingAuth = {
      state:
        randomBytes(32).toString("base64url"),
      nonce:
        randomBytes(32).toString("base64url"),
      returnTo,
      promptNone,
    };

    const authorizationUrl = new URL(
      openId.authorization_endpoint,
    );

    authorizationUrl.searchParams.set(
      "scope",
      auth.scopes,
    );
    authorizationUrl.searchParams.set(
      "client_id",
      auth.clientId,
    );
    authorizationUrl.searchParams.set(
      "response_type",
      "code",
    );
    authorizationUrl.searchParams.set(
      "redirect_uri",
      auth.redirectUri,
    );
    authorizationUrl.searchParams.set(
      "state",
      pending.state,
    );
    authorizationUrl.searchParams.set(
      "nonce",
      pending.nonce,
    );

    if (promptNone) {
      authorizationUrl.searchParams.set(
        "prompt",
        "none",
      );
    }

    const response = NextResponse.redirect(
      authorizationUrl,
    );

    setShopifyPendingCookie(response, pending);

    return response;
  } catch (error) {
    console.error(
      "Shopify login start failed:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to start Shopify customer login.",
      },
      { status: 500 },
    );
  }
}
