import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getShopifyCollectionByHandle } from "@/lib/shopify";
import { isSeoAdminRequest } from "@/lib/seo/security";
import { getSeoCandidateById, updateSeoCandidate } from "@/lib/seo/storage";

export async function POST(request: Request) {
  if (!isSeoAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: unknown };
    if (typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) {
      return NextResponse.json({ error: "A valid draft ID is required." }, { status: 400 });
    }

    const candidate = await getSeoCandidateById(body.id);
    if (!candidate || candidate.status === "rejected") {
      return NextResponse.json({ error: "This SEO draft cannot be published." }, { status: 404 });
    }

    if (
      !candidate.slug ||
      !candidate.seo_title ||
      !candidate.meta_description ||
      !candidate.h1 ||
      !candidate.intro ||
      !candidate.target_collection_handle ||
      candidate.sections.length < 2
    ) {
      return NextResponse.json({ error: "The SEO draft is incomplete." }, { status: 422 });
    }

    const collection = await getShopifyCollectionByHandle(
      candidate.target_collection_handle,
      1,
      null,
      "shopify-collection",
    );
    if (
      !collection ||
      collection.collection.handle !== candidate.target_collection_handle ||
      collection.products.length === 0
    ) {
      return NextResponse.json({ error: "The linked Shopify collection is no longer available or has no published products." }, { status: 422 });
    }

    const published = await updateSeoCandidate(candidate.id, {
      status: "published",
      published_at: new Date().toISOString(),
    });

    revalidateTag("seo-pages", "max");
    revalidatePath("/sitemap.xml");
    revalidatePath(`/shop-by/${published.slug}`);

    return NextResponse.json({
      ok: true,
      slug: published.slug,
      path: `/shop-by/${published.slug}`,
    });
  } catch (error) {
    console.error("SEO page publish failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "SEO page could not be published." },
      { status: 502 },
    );
  }
}
