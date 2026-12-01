import { createSign } from "node:crypto";
import { NextResponse } from "next/server";
import { isSeoAdminRequest } from "@/lib/seo/security";

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

type SearchAnalyticsResponse = {
  rows?: Array<{
    keys?: string[];
    clicks?: number;
    impressions?: number;
    ctr?: number;
    position?: number;
  }>;
};

function base64Url(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function createServiceAccountJwt(email: string, privateKey: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claims}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const signature = signer.sign(privateKey.replace(/\\n/g, "\n"), "base64url");
  return `${unsigned}.${signature}`;
}

async function getGoogleAccessToken(email: string, privateKey: string): Promise<string> {
  const assertion = createServiceAccountJwt(email, privateKey);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  const payload = (await response.json()) as GoogleTokenResponse;
  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error_description || payload.error || "Google could not authorise the Search Console service account.");
  }
  return payload.access_token;
}

export async function POST(request: Request) {
  if (!isSeoAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  const siteUrl = process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY;
  if (!email || !privateKey || !siteUrl) {
    return NextResponse.json(
      {
        error:
          "Set GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY and GOOGLE_SEARCH_CONSOLE_PROPERTY. Also add the service-account email as a user of the verified Search Console property.",
      },
      { status: 503 },
    );
  }

  try {
    const accessToken = await getGoogleAccessToken(email, privateKey);
    const end = new Date();
    end.setUTCDate(end.getUTCDate() - 3);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 27);
    const toDate = (date: Date) => date.toISOString().slice(0, 10);

    const endpoint =
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate: toDate(start),
        endDate: toDate(end),
        dimensions: ["query", "page"],
        rowLimit: 1000,
      }),
      cache: "no-store",
    });

    const payload = (await response.json()) as SearchAnalyticsResponse & {
      error?: { message?: string };
    };
    if (!response.ok) {
      throw new Error(payload.error?.message || `Search Console returned HTTP ${response.status}.`);
    }

    const rows = (payload.rows ?? []).map((row) => ({
      query: row.keys?.[0] ?? "",
      page: row.keys?.[1] ?? "",
      clicks: row.clicks ?? 0,
      impressions: row.impressions ?? 0,
      ctr: row.ctr ?? 0,
      position: row.position ?? 0,
    })).filter((row) => row.query && row.page)
      .sort((a, b) => b.impressions - a.impressions);

    return NextResponse.json({
      property: siteUrl,
      startDate: toDate(start),
      endDate: toDate(end),
      rows,
      note: "Search Console metrics are aggregated performance data. Average position is not a fixed rank and can vary by user, location and device.",
    });
  } catch (error) {
    console.error("Search Console SEO report failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Search Console data could not be loaded." },
      { status: 502 },
    );
  }
}
