import { NextResponse } from "next/server";
import {
  normaliseSearchQuery,
  recordStoreSearch,
} from "@/lib/seo/storage";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: unknown };
    if (typeof body.query !== "string") {
      return NextResponse.json({ error: "A search query is required." }, { status: 400 });
    }

    const query = normaliseSearchQuery(body.query);
    if (query.length < 2 || query.length > 80) {
      return NextResponse.json({ ok: true });
    }

    // Do not retain obvious personal data entered accidentally into the search box.
    const looksLikeEmail = /\b[^\s@]+@[^\s@]+\.[^\s@]+\b/.test(query);
    const looksLikePhone = /(?:\+?\d[\d\s().-]{6,}\d)/.test(query);
    if (looksLikeEmail || looksLikePhone) {
      return NextResponse.json({ ok: true });
    }

    await recordStoreSearch(query);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not record the store search query:", error);
    // Tracking must never block a customer's product search.
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
