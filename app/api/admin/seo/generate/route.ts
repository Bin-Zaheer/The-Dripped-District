import { NextResponse } from "next/server";
import { getShopifyCollectionByHandle } from "@/lib/shopify";
import { isSeoAdminRequest, slugifySeoKeyword } from "@/lib/seo/security";
import {
  getSeoCandidateByKeyword,
  getSeoKeywordCandidates,
  updateSeoCandidate,
} from "@/lib/seo/storage";
import type { GeneratedSeoContent } from "@/lib/seo/types";

const SEO_PAGE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    seoTitle: { type: "string" },
    metaDescription: { type: "string" },
    h1: { type: "string" },
    intro: { type: "string" },
    secondaryKeywords: { type: "array", items: { type: "string" } },
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          heading: { type: "string" },
          paragraphs: { type: "array", items: { type: "string" } },
          bulletPoints: { type: "array", items: { type: "string" } },
        },
        required: ["heading", "paragraphs", "bulletPoints"],
      },
    },
    faqs: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          question: { type: "string" },
          answer: { type: "string" },
        },
        required: ["question", "answer"],
      },
    },
  },
  required: [
    "seoTitle",
    "metaDescription",
    "h1",
    "intro",
    "secondaryKeywords",
    "sections",
    "faqs",
  ],
} as const;

type OpenAIResponse = {
  output_text?: string;
  output?: Array<{
    content?: Array<{ type?: string; text?: string }>;
  }>;
};

function extractOutputText(response: OpenAIResponse): string {
  if (response.output_text) return response.output_text;
  const pieces = response.output?.flatMap((item) =>
    item.content?.filter((part) => part.type === "output_text").map((part) => part.text ?? "") ?? [],
  ) ?? [];
  return pieces.join("\n");
}

function validateGeneratedContent(value: unknown): value is GeneratedSeoContent {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.seoTitle === "string" &&
    typeof row.metaDescription === "string" &&
    typeof row.h1 === "string" &&
    typeof row.intro === "string" &&
    Array.isArray(row.secondaryKeywords) &&
    Array.isArray(row.sections) &&
    Array.isArray(row.faqs) &&
    row.sections.length >= 2 &&
    row.faqs.length >= 2
  );
}

export async function POST(request: Request) {
  if (!isSeoAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_SEO_MODEL;
  if (!apiKey || !model) {
    return NextResponse.json(
      { error: "Set OPENAI_API_KEY and OPENAI_SEO_MODEL to generate AI SEO drafts." },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as {
      keyword?: unknown;
      collectionHandle?: unknown;
    };
    if (typeof body.keyword !== "string" || typeof body.collectionHandle !== "string") {
      return NextResponse.json({ error: "A researched keyword and Shopify collection are required." }, { status: 400 });
    }

    const keyword = body.keyword.trim().toLowerCase();
    const collectionHandle = body.collectionHandle.trim().toLowerCase();
    if (!keyword || !/^[a-z0-9][a-z0-9-]{0,254}$/.test(collectionHandle)) {
      return NextResponse.json({ error: "The keyword or collection handle is invalid." }, { status: 400 });
    }

    const candidate = await getSeoCandidateByKeyword(keyword);
    if (!candidate) {
      return NextResponse.json({ error: "Run keyword research first; this keyword is not in the research database." }, { status: 404 });
    }

    const listing = await getShopifyCollectionByHandle(collectionHandle, 12, null, "shopify-collection");
    if (!listing || listing.collection.handle !== collectionHandle || listing.products.length === 0) {
      return NextResponse.json(
        { error: "Choose a real Shopify collection handle that contains published products." },
        { status: 422 },
      );
    }

    const relatedCandidates = await getSeoKeywordCandidates(150);
    const researchedKeywords = relatedCandidates
      .filter((item) => item.keyword !== keyword)
      .slice(0, 100)
      .map((item) => item.keyword);

    const productFacts = listing.products.slice(0, 12).map((product) => ({
      title: product.title,
      vendor: product.vendor,
      productType: product.productType,
      tags: product.tags.slice(0, 10),
      availableForSale: product.availableForSale,
    }));

    const prompt = {
      brand: "The Dripped District",
      primaryKeyword: keyword,
      targetCountry: "United Kingdom",
      collection: {
        title: listing.collection.title,
        handle: listing.collection.handle,
        description: listing.collection.description,
      },
      products: productFacts,
      researchedRelatedKeywords: researchedKeywords,
      requirements: [
        "Write in natural UK English (trainers, colour, favourite, organise).",
        "Create a genuinely useful shopping landing page, not a doorway page or keyword-stuffed article.",
        "Use the primary keyword naturally in the title, H1, opening paragraph and one relevant section where it reads naturally.",
        "Use only closely relevant secondary keywords from the supplied researched keyword list; do not force them in.",
        "Make the page materially useful: explain the collection, selection considerations, styling/use cases and how to browse the supplied products.",
        "Use only product and collection facts supplied. Do not invent materials, fits, stock, prices, discounts, shipping times, returns terms, authenticity or brand authorisation claims.",
        "Do not claim the shop is official, authorised or number one.",
        "Do not repeat the collection description with superficial wording changes.",
        "Write 3 to 5 distinct content sections and 3 to 5 practical FAQs. Keep paragraphs concise and specific.",
        "SEO title should be compelling and ideally no longer than 60 characters. Meta description should be useful and ideally 140 to 160 characters.",
        "Avoid keyword stuffing, unsupported superlatives and generic filler.",
      ],
    };

    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions:
          "You are an ecommerce SEO editor for a UK streetwear shop. Produce fact-checked, helpful, differentiated content. Return only the requested structured output.",
        input: JSON.stringify(prompt),
        max_output_tokens: 2600,
        text: {
          format: {
            type: "json_schema",
            name: "seo_landing_page",
            strict: true,
            schema: SEO_PAGE_SCHEMA,
          },
        },
      }),
      cache: "no-store",
    });

    const aiPayload = (await aiResponse.json()) as OpenAIResponse & { error?: { message?: string } };
    if (!aiResponse.ok) {
      throw new Error(aiPayload.error?.message || `OpenAI returned HTTP ${aiResponse.status}.`);
    }

    const outputText = extractOutputText(aiPayload);
    if (!outputText) throw new Error("The AI model returned no text output.");
    const parsed = JSON.parse(outputText) as unknown;
    if (!validateGeneratedContent(parsed)) {
      throw new Error("The AI output did not match the required SEO content structure.");
    }

    const slug = slugifySeoKeyword(keyword);
    if (!slug) throw new Error("A valid page URL could not be created from this keyword.");

    const updated = await updateSeoCandidate(candidate.id, {
      status: "draft",
      slug,
      seo_title: parsed.seoTitle.trim().slice(0, 70),
      meta_description: parsed.metaDescription.trim().slice(0, 180),
      h1: parsed.h1.trim().slice(0, 120),
      intro: parsed.intro.trim().slice(0, 1200),
      secondary_keywords: parsed.secondaryKeywords.slice(0, 15),
      sections: parsed.sections.slice(0, 6),
      faqs: parsed.faqs.slice(0, 6),
      target_collection_handle: listing.collection.handle,
    });

    return NextResponse.json({ candidate: updated, previewPath: `/shop-by/${slug}` });
  } catch (error) {
    console.error("AI SEO draft generation failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI SEO draft generation failed." },
      { status: 502 },
    );
  }
}
