"use client";

import { useState, type ChangeEvent } from "react";
import type {
  SeoKeywordCandidate,
  SeoSearchTerm,
  SeoCollectionOption,
} from "@/lib/seo/types";

type DashboardData = {
  candidates: SeoKeywordCandidate[];
  searchTerms: SeoSearchTerm[];
  collections: SeoCollectionOption[];
};

type GscRow = {
  query: string;
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export default function SeoAdminClient() {
  const [adminSecret, setAdminSecret] = useState("");
  const [collectionHandle, setCollectionHandle] = useState("");
  const [data, setData] = useState<DashboardData>({ candidates: [], searchTerms: [], collections: [] });
  const [selectedDraft, setSelectedDraft] = useState<SeoKeywordCandidate | null>(null);
  const [gscRows, setGscRows] = useState<GscRow[]>([]);
  const [gscPeriod, setGscPeriod] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(path, {
      ...init,
      headers: {
        Authorization: `Bearer ${adminSecret}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      cache: "no-store",
    });
    const payload = await response.json().catch(() => ({})) as T & { error?: string };
    if (!response.ok) throw new Error(payload.error || `Request failed (${response.status}).`);
    return payload;
  }

  async function loadDashboard() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = await api<DashboardData>("/api/admin/seo/candidates");
      setData(payload);
      if (!collectionHandle && payload.collections.length > 0) {
        setCollectionHandle(payload.collections[0].handle);
      }
      setNotice("SEO dashboard data loaded.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load dashboard data.");
    } finally {
      setBusy(false);
    }
  }

  async function runResearch() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = await api<{ candidates: SeoKeywordCandidate[]; resultCount: number; siteSeed: string }>(
        "/api/admin/seo/research",
        { method: "POST", body: JSON.stringify({}) },
      );
      setNotice(`Google Ads keyword research complete: ${payload.resultCount} qualifying UK ecommerce keywords saved from ${payload.siteSeed}.`);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Keyword research failed.");
    } finally {
      setBusy(false);
    }
  }

  async function syncSearchConsole() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = await api<{ rows: GscRow[]; startDate: string; endDate: string }>(
        "/api/admin/seo/gsc",
        { method: "POST", body: JSON.stringify({}) },
      );
      setGscRows(payload.rows);
      setGscPeriod(`${payload.startDate} to ${payload.endDate}`);
      setNotice(`Search Console loaded ${payload.rows.length} query/page rows.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Search Console data could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  async function generateDraft(keyword: string) {
    if (!collectionHandle) {
      setError("Choose a Shopify collection before generating a page.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = await api<{ candidate: SeoKeywordCandidate }>(
        "/api/admin/seo/generate",
        { method: "POST", body: JSON.stringify({ keyword, collectionHandle }) },
      );
      setSelectedDraft(payload.candidate);
      setNotice(`AI draft created for “${keyword}”. Review it before publishing.`);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "AI draft generation failed.");
    } finally {
      setBusy(false);
    }
  }

  async function publishDraft(candidate: SeoKeywordCandidate) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = await api<{ path: string }>(
        "/api/admin/seo/publish",
        { method: "POST", body: JSON.stringify({ id: candidate.id }) },
      );
      setNotice(`Published successfully: ${payload.path}`);
      setSelectedDraft(null);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not publish this page.");
    } finally {
      setBusy(false);
    }
  }


  return (
    <main className="min-h-screen bg-[#f6f5f2] px-4 py-8 text-black sm:px-8 sm:py-12">
      <div className="mx-auto max-w-[1200px]">
        <p className="text-[9px] font-black uppercase tracking-[0.25em] text-black/40">THE DRIPPED DISTRICT / INTERNAL TOOL</p>
        <h1 className="mt-3 text-3xl font-black uppercase tracking-[-0.07em] sm:text-5xl">SEO Keyword Studio</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-black/60">Research UK search demand, review AI-written collection landing pages and publish only pages linked to real Shopify inventory.</p>

        <section className="mt-8 border border-black/15 bg-white p-5 sm:p-7">
          <h2 className="text-sm font-black uppercase tracking-[0.13em]">Admin access</h2>
          <p className="mt-2 text-xs leading-5 text-black/50">Enter the SEO admin secret configured on your server. It is held in this page's memory only and is not saved to local storage.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="password"
              autoComplete="current-password"
              value={adminSecret}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setAdminSecret(event.target.value)}
              placeholder="SEO_ADMIN_SECRET"
              className="h-11 min-w-0 flex-1 border border-black/20 px-3 text-sm outline-none focus:border-black"
            />
            <button type="button" onClick={() => void loadDashboard()} disabled={!adminSecret || busy} className="h-11 bg-black px-6 text-[9px] font-black uppercase tracking-[0.15em] text-white disabled:opacity-40">Connect / refresh</button>
          </div>
        </section>

        {error && <p role="alert" className="mt-5 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-5 border border-black/15 bg-white px-4 py-3 text-sm">{notice}</p>}

        <section className="mt-6 border border-black/15 bg-white p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.13em]">Google Search Console performance</h2>
              <p className="mt-2 text-xs leading-5 text-black/50">See the queries and pages already earning impressions and clicks on Google. This is your site's actual Search Console data, not a third-party volume estimate.</p>
              {gscPeriod && <p className="mt-2 text-[9px] font-bold uppercase tracking-wider text-black/40">Reporting window: {gscPeriod}</p>}
            </div>
            <button type="button" onClick={() => void syncSearchConsole()} disabled={!adminSecret || busy} className="h-11 shrink-0 bg-black px-6 text-[9px] font-black uppercase tracking-[0.15em] text-white disabled:opacity-40">Sync Search Console</button>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead><tr className="border-y border-black/15 text-[8px] font-black uppercase tracking-[0.14em] text-black/45"><th className="py-3 pr-4">Google query</th><th className="py-3 pr-4">Impressions</th><th className="py-3 pr-4">Clicks</th><th className="py-3 pr-4">CTR</th><th className="py-3 pr-4">Avg. position</th></tr></thead>
              <tbody>
                {gscRows.slice(0, 30).map((row, index) => (
                  <tr key={`${row.query}-${row.page}-${index}`} className="border-b border-black/10">
                    <td className="py-3 pr-4"><p className="font-semibold">{row.query}</p><p className="mt-1 max-w-[250px] truncate text-[9px] text-black/40">{row.page}</p></td>
                    <td className="py-3 pr-4 tabular-nums">{row.impressions.toLocaleString("en-GB")}</td>
                    <td className="py-3 pr-4 tabular-nums">{row.clicks.toLocaleString("en-GB")}</td>
                    <td className="py-3 pr-4 tabular-nums">{(row.ctr * 100).toFixed(1)}%</td>
                    <td className="py-3 pr-4 tabular-nums">{row.position.toFixed(1)}</td>
                  </tr>
                ))}
                {gscRows.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-black/45">Connect Search Console credentials to load your site's Google queries.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[9px] leading-5 text-black/40">Average position is an aggregate metric, not a fixed rank. Search Console data is subject to reporting delays and row limits.</p>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="border border-black/15 bg-white p-5 sm:p-7">
            <h2 className="text-sm font-black uppercase tracking-[0.13em]">1. Automatic keyword research</h2>
            <p className="mt-2 text-xs leading-5 text-black/50">No keyword entry is required. Google Ads SiteSeed analyses your public storefront domain and discovers UK English ecommerce fashion keyword ideas automatically.</p>
            <div className="mt-5 border border-black/10 bg-[#f7f6f2] p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-black/45">Automatic filters</p>
              <p className="mt-2 text-xs leading-6">United Kingdom · English · Google Search only</p>
              <p className="text-xs leading-6">Minimum 100 average monthly searches · LOW Google Ads competition</p>
              <p className="mt-2 text-[9px] leading-5 text-black/45">These defaults can be changed in .env.local. Google Ads competition measures advertiser competition, not organic SEO difficulty.</p>
            </div>
            <button type="button" onClick={() => void runResearch()} disabled={!adminSecret || busy} className="mt-4 h-11 bg-black px-6 text-[9px] font-black uppercase tracking-[0.15em] text-white disabled:opacity-40">{busy ? "Working…" : "Discover ecommerce keywords automatically"}</button>
          </div>

          <div className="border border-black/15 bg-white p-5 sm:p-7">
            <h2 className="text-sm font-black uppercase tracking-[0.13em]">2. Store search insights</h2>
            <p className="mt-2 text-xs leading-5 text-black/50">Submitted customer searches appear here as first-party insights. Keyword research discovers ideas automatically from your storefront domain; no manual keyword list is needed.</p>
            <div className="mt-4 space-y-2">
              {data.searchTerms.length === 0 ? (
                <p className="border border-dashed border-black/20 px-3 py-6 text-center text-xs text-black/45">No submitted search data yet.</p>
              ) : data.searchTerms.slice(0, 15).map((item) => (
                <div key={item.query} className="flex items-center justify-between gap-3 border-b border-black/10 py-2">
                  <div className="min-w-0"><p className="truncate text-xs font-semibold">{item.query}</p><p className="mt-1 text-[9px] uppercase tracking-wider text-black/40">{item.search_count} searches</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 border border-black/15 bg-white p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.13em]">3. Keyword opportunities</h2>
              <p className="mt-2 text-xs leading-5 text-black/50">These are Google Keyword Planner monthly-search estimates and advertiser-competition metrics. Google Ads competition is not organic SEO difficulty; every keyword must still match the selected Shopify collection.</p>
            </div>
            <div className="min-w-[220px]">
              <label className="block text-[9px] font-black uppercase tracking-[0.15em] text-black/55">Shopify collection for draft</label>
              <select value={collectionHandle} onChange={(event: ChangeEvent<HTMLSelectElement>) => setCollectionHandle(event.target.value)} className="mt-2 h-11 w-full border border-black/20 bg-white px-3 text-xs outline-none focus:border-black">
                {data.collections.length === 0 && <option value="">Load collections first</option>}
                {data.collections.map((collection) => <option key={collection.handle} value={collection.handle}>{collection.handle}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead><tr className="border-y border-black/15 text-[8px] font-black uppercase tracking-[0.14em] text-black/45"><th className="py-3 pr-4">Keyword</th><th className="py-3 pr-4">Avg. searches / month</th><th className="py-3 pr-4">Google Ads competition</th><th className="py-3 pr-4">Competition index</th><th className="py-3 pr-4">Status</th><th className="py-3">Action</th></tr></thead>
              <tbody>
                {data.candidates.map((candidate) => (
                  <tr key={candidate.id} className="border-b border-black/10">
                    <td className="py-3 pr-4 font-semibold">{candidate.keyword}</td>
                    <td className="py-3 pr-4 tabular-nums">{candidate.search_volume?.toLocaleString("en-GB") ?? "No data"}</td>
                    <td className="py-3 pr-4">{candidate.competition_label ?? "Unknown"}</td>
                    <td className="py-3 pr-4 tabular-nums">{candidate.competition === null ? "—" : `${candidate.competition}/100`}</td>
                    <td className="py-3 pr-4"><span className="rounded-full bg-black/5 px-2 py-1 text-[9px] uppercase">{candidate.status}</span></td>
                    <td className="py-3"><button type="button" disabled={busy || candidate.status === "published" || !collectionHandle} onClick={() => void generateDraft(candidate.keyword)} className="border border-black px-3 py-2 text-[8px] font-black uppercase tracking-wider hover:bg-black hover:text-white disabled:opacity-35">AI draft</button></td>
                  </tr>
                ))}
                {data.candidates.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-black/45">Run keyword research to populate this list.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        {selectedDraft && (
          <section className="mt-6 border border-black/15 bg-white p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div><p className="text-[9px] font-black uppercase tracking-[0.18em] text-black/40">Draft preview / {selectedDraft.status}</p><h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.05em]">{selectedDraft.h1}</h2><p className="mt-2 text-xs text-black/50">/shop-by/{selectedDraft.slug}</p></div>
              {selectedDraft.status !== "published" && <button type="button" disabled={busy} onClick={() => void publishDraft(selectedDraft)} className="h-11 bg-black px-5 text-[9px] font-black uppercase tracking-[0.15em] text-white disabled:opacity-40">Approve & publish</button>}
            </div>
            <p className="mt-5 text-xs"><strong>SEO title:</strong> {selectedDraft.seo_title}</p>
            <p className="mt-2 text-xs leading-5"><strong>Meta description:</strong> {selectedDraft.meta_description}</p>
            <p className="mt-4 text-sm leading-7 text-black/65">{selectedDraft.intro}</p>
            <div className="mt-5 space-y-5">{selectedDraft.sections.map((section, index) => <article key={index} className="border-t border-black/10 pt-4"><h3 className="font-black">{section.heading}</h3>{section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex} className="mt-2 text-sm leading-6 text-black/65">{paragraph}</p>)}{section.bulletPoints.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-black/65">{section.bulletPoints.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>}</article>)}</div>
            <div className="mt-5 border-t border-black/10 pt-4"><h3 className="font-black">FAQs</h3>{selectedDraft.faqs.map((faq, index) => <div key={index} className="mt-3"><p className="text-sm font-bold">{faq.question}</p><p className="mt-1 text-sm leading-6 text-black/60">{faq.answer}</p></div>)}</div>
            <p className="mt-5 text-[10px] leading-5 text-black/45">Review every product statement and policy reference before publishing. The generated content is a draft, not a guarantee of ranking.</p>
          </section>
        )}

        <p className="mt-8 text-[10px] leading-5 text-black/40">This tool stores aggregate on-site search terms, not customer names, email addresses, IP addresses or account IDs. Google Ads API keyword research is free to use subject to API access eligibility. AI content generation uses the configured OpenAI API and may incur separate usage charges.</p>
      </div>
    </main>
  );
}
