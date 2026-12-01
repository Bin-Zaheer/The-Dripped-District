import {
  connection,
  NextRequest,
  NextResponse,
} from "next/server";
import {
  clearShopifyAuthCookies,
  exchangeShopifyAuthorizationCode,
  getShopifyAuthConfig,
  readShopifyPendingAuth,
  safeShopifyReturnTo,
  setShopifySessionCookie,
  verifyShopifyIdToken,
} from "@/lib/shopify-customer-auth";

// export const runtime = "nodejs";

function accountErrorUrl(
  appUrl: string,
  code: string,
) {
  const url = new URL("/account", appUrl);
  url.searchParams.set("authError", code);
  return url;
}

export async function GET(request: NextRequest) {
  await connection();

  const auth = getShopifyAuthConfig();
  const pending = readShopifyPendingAuth(request);

  if (!pending) {
    const response = NextResponse.redirect(
      accountErrorUrl(
        auth.appUrl,
        "session_expired",
      ),
    );
    clearShopifyAuthCookies(response);
    return response;
  }

  const providerError =
    request.nextUrl.searchParams.get("error");
  if (providerError) {
    const returnedState =
      request.nextUrl.searchParams.get("state");
    if (returnedState !== pending.state) {
      const response = NextResponse.redirect(
        accountErrorUrl(
          auth.appUrl,
          "state_mismatch",
        ),
      );
      clearShopifyAuthCookies(response);
      return response;
    }

    if (
      pending.promptNone &&
      providerError === "login_required"
    ) {
      const loginUrl = new URL(
        "/api/auth/shopify/login",
        auth.appUrl,
      );
      loginUrl.searchParams.set(
        "returnTo",
        pending.returnTo,
      );
      const response =
        NextResponse.redirect(loginUrl);
      clearShopifyAuthCookies(response);
      return response;
    }

    const response = NextResponse.redirect(
      accountErrorUrl(
        auth.appUrl,
        "shopify_login_cancelled",
      ),
    );
    clearShopifyAuthCookies(response);
    return response;
  }

  const code =
    request.nextUrl.searchParams.get("code");
  const state =
    request.nextUrl.searchParams.get("state");
  if (!code || state !== pending.state) {
    const response = NextResponse.redirect(
      accountErrorUrl(
        auth.appUrl,
        "invalid_callback",
      ),
    );
    clearShopifyAuthCookies(response);
    return response;
  }

  try {
    const session =
      await exchangeShopifyAuthorizationCode(
        code,
      );
    await verifyShopifyIdToken(
      session.idToken,
      pending.nonce,
    );

    const response = NextResponse.redirect(
      new URL(
        safeShopifyReturnTo(pending.returnTo),
        auth.appUrl,
      ),
    );
    clearShopifyAuthCookies(response);
    setShopifySessionCookie(response, session);
    return response;
  } catch (error) {
    console.error(
      "Shopify login callback failed:",
      error,
    );
    const response = NextResponse.redirect(
      accountErrorUrl(
        auth.appUrl,
        "token_exchange_failed",
      ),
    );
    clearShopifyAuthCookies(response);
    return response;
  }
}
