import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type {
  SeoKeywordCandidate,
  SeoSearchTerm,
} from "./types";

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getSupabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SEO storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return {
    baseUrl: `${SUPABASE_URL}/rest/v1`,
    key: SUPABASE_SERVICE_ROLE_KEY,
  };
}

async function supabaseRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const config = getSupabaseConfig();
  const response = await fetch(`${config.baseUrl}/${path}`, {
    ...init,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `SEO database request failed (${response.status}). ${detail.slice(0, 500)}`,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function normaliseSearchQuery(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export async function recordStoreSearch(query: string): Promise<void> {
  await supabaseRequest<void>("rpc/record_store_search", {
    method: "POST",
    body: JSON.stringify({ p_query: query }),
  });
}

export async function upsertKeywordCandidates(
  rows: Array<{
    keyword: string;
    search_volume: number | null;
    difficulty: number | null;
    competition: number | null;
    competition_label: string | null;
    cpc: number | null;
    monthly_searches: Array<{
      year: number;
      month: number;
      search_volume: number;
    }> | null;
    source: string;
  }>,
): Promise<SeoKeywordCandidate[]> {
  if (rows.length === 0) return [];
  return supabaseRequest<SeoKeywordCandidate[]>(
    "seo_keyword_candidates?on_conflict=keyword",
    {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(rows),
    },
  );
}

export async function getSeoKeywordCandidates(
  limit = 100,
): Promise<SeoKeywordCandidate[]> {
  const params = new URLSearchParams({
    select:
      "id,keyword,search_volume,difficulty,competition,competition_label,cpc,monthly_searches,source,status,slug,seo_title,meta_description,h1,intro,sections,faqs,secondary_keywords,target_collection_handle,published_at,updated_at",
    order: "search_volume.desc.nullslast,updated_at.desc",
    limit: String(Math.max(1, Math.min(limit, 200))),
  });
  return supabaseRequest<SeoKeywordCandidate[]>(
    `seo_keyword_candidates?${params.toString()}`,
  );
}

export async function getTopStoreSearches(
  limit = 30,
): Promise<SeoSearchTerm[]> {
  const params = new URLSearchParams({
    select: "query,search_count,last_seen",
    order: "search_count.desc,last_seen.desc",
    limit: String(Math.max(1, Math.min(limit, 100))),
  });
  return supabaseRequest<SeoSearchTerm[]>(
    `search_query_events?${params.toString()}`,
  );
}

export async function getSeoCandidateByKeyword(
  keyword: string,
): Promise<SeoKeywordCandidate | null> {
  const params = new URLSearchParams({
    select: "*",
    keyword: `eq.${normaliseSearchQuery(keyword)}`,
    limit: "1",
  });
  const rows = await supabaseRequest<SeoKeywordCandidate[]>(
    `seo_keyword_candidates?${params.toString()}`,
  );
  return rows[0] ?? null;
}

export async function getSeoCandidateById(
  id: string,
): Promise<SeoKeywordCandidate | null> {
  const params = new URLSearchParams({ select: "*", id: `eq.${id}`, limit: "1" });
  const rows = await supabaseRequest<SeoKeywordCandidate[]>(
    `seo_keyword_candidates?${params.toString()}`,
  );
  return rows[0] ?? null;
}

export async function updateSeoCandidate(
  id: string,
  patch: Partial<SeoKeywordCandidate>,
): Promise<SeoKeywordCandidate> {
  const params = new URLSearchParams({ id: `eq.${id}`, select: "*" });
  const rows = await supabaseRequest<SeoKeywordCandidate[]>(
    `seo_keyword_candidates?${params.toString()}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    },
  );
  if (!rows[0]) throw new Error("The SEO keyword record could not be updated.");
  return rows[0];
}

export async function getPublishedSeoLandingPages(): Promise<
  Array<Pick<SeoKeywordCandidate, "slug" | "updated_at" | "published_at">>
> {
  "use cache";
  cacheLife("hours");
  cacheTag("seo-pages");

  const params = new URLSearchParams({
    select: "slug,updated_at,published_at",
    status: "eq.published",
    order: "published_at.desc",
    limit: "500",
  });
  return supabaseRequest<Array<Pick<SeoKeywordCandidate, "slug" | "updated_at" | "published_at">>>(
    `seo_keyword_candidates?${params.toString()}`,
  );
}

export async function getPublishedSeoLandingPageBySlug(
  slug: string,
): Promise<SeoKeywordCandidate | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("seo-pages");

  const params = new URLSearchParams({
    select: "*",
    slug: `eq.${slug}`,
    status: "eq.published",
    limit: "1",
  });
  const rows = await supabaseRequest<SeoKeywordCandidate[]>(
    `seo_keyword_candidates?${params.toString()}`,
  );
  return rows[0] ?? null;
}
