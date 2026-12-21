import {
  createShopifyRequestContext,
  createStorefrontClient,
  handleShopifyRoutes,
} from "@shopify/hydrogen";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import { i18n } from "@/lib/hydrogen/i18n";
import { routeTemplates } from "@/lib/hydrogen/route-templates";

export async function proxy(
  request: NextRequest,
) {
  const requestContext =
    createShopifyRequestContext({
      request,
      i18n,
    });

  const storefrontClient = createStorefrontClient(
    {
      type: "public",
      requestContext,
      config: {
        storeDomain:
          process.env.NEXT_PUBLIC_STORE_DOMAIN!,
        publicStorefrontToken:
          process.env
            .NEXT_PUBLIC_STOREFRONT_API_TOKEN,
      },
    },
  );

  const shopifyRoute = handleShopifyRoutes({
    request,
    requestContext,
    storefrontClient,
    routeTemplates,
  });

  if (shopifyRoute) {
    return shopifyRoute;
  }

  const requestHeaders =
    requestContext.getForwardedRequestHeaders();

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Preserve the Link header created by Next.js.
  const link = response.headers.get("link");

  requestContext.applyResponseHeaders(
    response.headers,
  );

  if (link === null) {
    response.headers.delete("link");
  } else {
    response.headers.set("link", link);
  }

  return response;
}

export const config = {
  matcher: [    
    "/((?!_next/static|_next/image|_next/data|favicon.ico).*)",
  ],
};
