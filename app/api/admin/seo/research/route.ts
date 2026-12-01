import { NextResponse } from "next/server";
import { isSeoAdminRequest } from "@/lib/seo/security";
import { upsertKeywordCandidates } from "@/lib/seo/storage";

const GOOGLE_ADS_API_VERSION = (
  process.env.GOOGLE_ADS_API_VERSION || "v26"
).replace(/^v/i, "");

const MONTH_NUMBER: Record<string, number> = {
  JANUARY: 1,
  FEBRUARY: 2,
  MARCH: 3,
  APRIL: 4,
  MAY: 5,
  JUNE: 6,
  JULY: 7,
  AUGUST: 8,
  SEPTEMBER: 9,
  OCTOBER: 10,
  NOVEMBER: 11,
  DECEMBER: 12,
};

const ECOMMERCE_FASHION_TERMS = [
  "streetwear",
  "clothing",
  "clothes",
  "fashion",
  "hoodie",
  "hoodies",
  "sweatshirt",
  "sweatshirts",
  "tracksuit",
  "tracksuits",
  "trainer",
  "trainers",
  "sneaker",
  "sneakers",
  "shoes",
  "footwear",
  "t shirt",
  "t-shirt",
  "tshirt",
  "tee",
  "shirt",
  "shirts",
  "jogger",
  "joggers",
  "cargo",
  "trouser",
  "trousers",
  "jeans",
  "denim",
  "shorts",
  "jacket",
  "jackets",
  "coat",
  "coats",
  "activewear",
  "sportswear",
  "accessories",
  "cap",
  "caps",
  "bag",
  "bags",
  "wallet",
  "wallets",
  "essentials",
  "nike",
  "jordan",
  "adidas",
  "asics",
  "new balance",
  "corteiz",
  "trapstar",
  "represent",
  "stussy",
  "yeezy",
  "puma",
  "under armour",
];

type GoogleAdsKeywordIdea = {
  text?: string;
  keywordIdeaMetrics?: {
    avgMonthlySearches?: string | number;
    competition?: "UNSPECIFIED" | "UNKNOWN" | "LOW" | "MEDIUM" | "HIGH";
    competitionIndex?: string | number;
    averageCpcMicros?: string | number;
    monthlySearchVolumes?: Array<{
      year?: string | number;
      month?: string | number;
      monthlySearches?: string | number;
    }>;
  };
};

type GoogleAdsKeywordIdeasResponse = {
  results?: GoogleAdsKeywordIdea[];
  nextPageToken?: string;
  totalSize?: string | number;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};

type GoogleTokenResponse = {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

function toSiteSeed(value: string): string {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const url = new URL(candidate);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("GOOGLE_ADS_SITE_SEED must be a valid website URL or domain.");
  }
  return url.hostname.toLowerCase();
}

function normaliseKeyword(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function isEcommerceFashionKeyword(keyword: string): boolean {
  return ECOMMERCE_FASHION_TERMS.some((term) => keyword.includes(term));
}

function numberOrNull(value: string | number | undefined): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getMonthNumber(value: string | number | undefined): number | null {
  if (value === undefined || value === null) return null;
  const numeric = Number(value);
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= 12) {
    return numeric;
  }
  return MONTH_NUMBER[String(value).toUpperCase()] ?? null;
}

async function getGoogleAdsAccessToken(): Promise<string> {
  const clientId = process.env.GOOGLE_ADS_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_ADS_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Google Ads OAuth is not configured. Set GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET and GOOGLE_ADS_REFRESH_TOKEN in the server environment.",
    );
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as GoogleTokenResponse;
  if (!response.ok || !payload.access_token) {
    const detail = payload.error_description || payload.error || `HTTP ${response.status}`;
    throw new Error(
      `Google OAuth token refresh failed: ${detail}. Check that the refresh token is valid and was authorised with the https://www.googleapis.com/auth/adwords scope.`,
    );
  }

  return payload.access_token;
}

async function fetchGoogleAdsKeywordIdeas(
  accessToken: string,
  customerId: string,
  siteSeed: string,
  languageId: string,
  geoTargetConstant: string,
  loginCustomerId?: string,
): Promise<{ ideas: GoogleAdsKeywordIdea[]; totalSize: number }> {
  const endpoint = `https://googleads.googleapis.com/v${GOOGLE_ADS_API_VERSION}/customers/${customerId}:generateKeywordIdeas`;
  const ideas: GoogleAdsKeywordIdea[] = [];
  let pageToken: string | undefined;
  let totalSize = 0;
  let pageCount = 0;

  // Google allows up to 10,000 ideas per page. Read at most five pages per
  // admin run to keep the research request bounded and predictable.
  do {
    const requestBody: Record<string, unknown> = {
      siteSeed: { site: siteSeed },
      language: `languageConstants/${languageId}`,
      geoTargetConstants: [geoTargetConstant],
      keywordPlanNetwork: "GOOGLE_SEARCH",
      includeAdultKeywords: false,
      pageSize: 10000,
      historicalMetricsOptions: { includeAverageCpc: true },
    };

    if (pageToken) requestBody.pageToken = pageToken;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };
    if (loginCustomerId) headers["login-customer-id"] = loginCustomerId;

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => ({}))) as GoogleAdsKeywordIdeasResponse;
    if (!response.ok) {
      const googleMessage = payload.error?.message || `HTTP ${response.status}`;
      if (response.status === 403) {
        throw new Error(
          `Google Ads API rejected keyword planning: ${googleMessage} Check that the Google Cloud project has Basic access. Explorer access does not include KeywordPlanIdeaService. Also confirm the OAuth user can access the Google Ads customer account.`,
        );
      }
      throw new Error(`Google Ads keyword research failed: ${googleMessage}`);
    }

    ideas.push(...(payload.results ?? []));
    totalSize = numberOrNull(payload.totalSize) ?? totalSize;
    pageToken = payload.nextPageToken;
    pageCount += 1;
  } while (pageToken && pageCount < 5);

  return { ideas, totalSize };
}

export async function POST(request: Request) {
  if (!isSeoAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID?.replace(/-/g, "");
  const configuredSite = process.env.GOOGLE_ADS_SITE_SEED || process.env.NEXT_PUBLIC_SITE_URL;
  const languageId = process.env.GOOGLE_ADS_LANGUAGE_ID || "1000";
  const geoTargetConstant = process.env.GOOGLE_ADS_GEO_TARGET_CONSTANT || "geoTargetConstants/2826";
  const minSearchVolume = Math.max(
    0,
    Number.parseInt(process.env.SEO_KEYWORD_MIN_AVG_MONTHLY_SEARCHES || "100", 10) || 100,
  );
  const competitionFilter = (process.env.SEO_KEYWORD_AD_COMPETITION_FILTER || "LOW").toUpperCase();

  if (!customerId || !/^\d{10}$/.test(customerId)) {
    return NextResponse.json(
      { error: "Set GOOGLE_ADS_CUSTOMER_ID to your 10-digit Google Ads customer ID without hyphens." },
      { status: 503 },
    );
  }

  if (!configuredSite) {
    return NextResponse.json(
      { error: "Set GOOGLE_ADS_SITE_SEED or NEXT_PUBLIC_SITE_URL to your public storefront domain." },
      { status: 503 },
    );
  }

  if (!["LOW", "MEDIUM", "HIGH", "ANY"].includes(competitionFilter)) {
    return NextResponse.json(
      { error: "SEO_KEYWORD_AD_COMPETITION_FILTER must be LOW, MEDIUM, HIGH or ANY." },
      { status: 500 },
    );
  }

  try {
    const siteSeed = toSiteSeed(configuredSite);
    const accessToken = await getGoogleAdsAccessToken();
    const loginCustomerId = process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID?.replace(/-/g, "").trim();

    if (loginCustomerId && !/^\d{10}$/.test(loginCustomerId)) {
      return NextResponse.json(
        { error: "GOOGLE_ADS_LOGIN_CUSTOMER_ID must be a 10-digit Manager Account ID without hyphens, or left blank." },
        { status: 400 },
      );
    }

    const { ideas, totalSize } = await fetchGoogleAdsKeywordIdeas(
      accessToken,
      customerId,
      siteSeed,
      languageId,
      geoTargetConstant,
      loginCustomerId || undefined,
    );

    const unique = new Map<string, GoogleAdsKeywordIdea>();
    for (const item of ideas) {
      const keyword = normaliseKeyword(item.text ?? "");
      if (!keyword || !isEcommerceFashionKeyword(keyword)) continue;

      const metrics = item.keywordIdeaMetrics;
      const volume = numberOrNull(metrics?.avgMonthlySearches);
      const competitionLabel = metrics?.competition ?? "UNKNOWN";
      if (volume === null || volume < minSearchVolume) continue;
      if (competitionFilter !== "ANY" && competitionLabel !== competitionFilter) continue;
      if (!unique.has(keyword)) unique.set(keyword, item);
    }

    const rows = Array.from(unique.entries()).map(([keyword, item]) => {
      const metrics = item.keywordIdeaMetrics;
      const monthlySearches = (metrics?.monthlySearchVolumes ?? [])
        .map((month) => ({
          year: numberOrNull(month.year) ?? 0,
          month: getMonthNumber(month.month) ?? 0,
          search_volume: numberOrNull(month.monthlySearches) ?? 0,
        }))
        .filter((month) => month.year > 0 && month.month > 0);

      const averageCpcMicros = numberOrNull(metrics?.averageCpcMicros);

      return {
        keyword,
        search_volume: numberOrNull(metrics?.avgMonthlySearches),
        // Google Ads does not provide organic SEO difficulty. Keep this null.
        difficulty: null,
        competition: numberOrNull(metrics?.competitionIndex),
        competition_label: metrics?.competition ?? "UNKNOWN",
        cpc: averageCpcMicros === null ? null : averageCpcMicros / 1_000_000,
        monthly_searches: monthlySearches.length > 0 ? monthlySearches : null,
        source: `Google Ads API Keyword Planner / SiteSeed / ${siteSeed} / United Kingdom`,
      };
    });

    rows.sort((a, b) => (b.search_volume ?? -1) - (a.search_volume ?? -1));

    const saved = await upsertKeywordCandidates(rows.slice(0, 2000));
    saved.sort((a, b) => (b.search_volume ?? -1) - (a.search_volume ?? -1));

    return NextResponse.json({
      provider: "Google Ads API KeywordPlanIdeaService",
      country: "United Kingdom",
      language: "English",
      siteSeed,
      seedMode: "Automatic website SiteSeed; no manual keywords required",
      totalIdeasAvailable: totalSize,
      ideasInspected: ideas.length,
      ecommerceFilter: "Fashion and streetwear product / shopping terms",
      minimumAverageMonthlySearches: minSearchVolume,
      googleAdsCompetitionFilter: competitionFilter,
      resultCount: saved.length,
      candidates: saved,
      note: "Google Ads competition measures advertiser competition, not organic SEO difficulty. Search volume is historical average demand, not a ranking or traffic guarantee. Only approved, useful landing pages are added to the sitemap.",
      accessRequirement: "Google Ads API Basic access is required for KeywordPlanIdeaService; Explorer access is not sufficient.",
    });
  } catch (error) {
    console.error("Google Ads SEO keyword research failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Google Ads keyword research failed." },
      { status: 502 },
    );
  }
}
