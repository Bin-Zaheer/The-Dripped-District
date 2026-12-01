import {
  connection,
  NextRequest,
  NextResponse,
} from "next/server";
import {
  clearShopifyAuthCookies,
  getShopifyAuthConfig,
  getShopifyOpenIdConfiguration,
  readShopifyCustomerSession,
} from "@/lib/shopify-customer-auth";

// export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  await connection();
  
  const auth = getShopifyAuthConfig();
  const session =
    readShopifyCustomerSession(request);

  if (!session) {
    const response = NextResponse.redirect(
      new URL("/", auth.appUrl),
    );
    clearShopifyAuthCookies(response);
    return response;
  }

  try {
    const openId =
      await getShopifyOpenIdConfiguration();
    const logoutUrl = new URL(
      openId.end_session_endpoint,
    );
    logoutUrl.searchParams.set(
      "id_token_hint",
      session.idToken,
    );
    logoutUrl.searchParams.set(
      "post_logout_redirect_uri",
      auth.logoutRedirectUri,
    );
    const response =
      NextResponse.redirect(logoutUrl);
    clearShopifyAuthCookies(response);
    return response;
  } catch (error) {
    console.error(
      "Shopify logout failed:",
      error,
    );
    const response = NextResponse.redirect(
      new URL("/", auth.appUrl),
    );
    clearShopifyAuthCookies(response);
    return response;
  }
}
