import { NextResponse } from "next/server";
import { getAllShopifySitemapCollections } from "@/lib/shopify";
import { isSeoAdminRequest } from "@/lib/seo/security";
import { getSeoKeywordCandidates, getTopStoreSearches } from "@/lib/seo/storage";

export async function GET(request: Request) {
  if (!isSeoAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  try {
    const [candidates, searchTerms, collections] = await Promise.all([
      getSeoKeywordCandidates(150),
      getTopStoreSearches(30),
      getAllShopifySitemapCollections(),
    ]);

    return NextResponse.json({ candidates, searchTerms, collections });
  } catch (error) {
    console.error("Could not load SEO dashboard data:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "SEO dashboard data could not be loaded." },
      { status: 502 },
    );
  }
}
