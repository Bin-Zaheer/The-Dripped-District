import { gql } from "@shopify/hydrogen";
import { NextResponse } from "next/server";

import { storefrontStaticClient } from "@/lib/hydrogen/storefront-static";

// export const dynamic = "force-dynamic";

const SHOP_QUERY = gql(`
  query HydrogenShopConnection {
    shop {
      name
    }
  }
`);

export async function GET() {
  try {
    const { data } =
      await storefrontStaticClient.graphql(
        SHOP_QUERY,
      );

    return NextResponse.json({
      success: true,
      shop: data?.shop?.name ?? null,
      integration: "Hydrogen Storefront API",
    });
  } catch (error) {
    console.error(
      "Hydrogen connection test:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Hydrogen connection failed.",
      },
      { status: 500 },
    );
  }
}
