export type SeoKeywordCandidate = {
  id: string;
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
  source: string | null;
  status: "candidate" | "draft" | "published" | "rejected";
  slug: string | null;
  seo_title: string | null;
  meta_description: string | null;
  h1: string | null;
  intro: string | null;
  sections: SeoContentSection[];
  faqs: SeoFaq[];
  secondary_keywords: string[];
  target_collection_handle: string | null;
  published_at: string | null;
  updated_at: string;
};

export type SeoContentSection = {
  heading: string;
  paragraphs: string[];
  bulletPoints: string[];
};

export type SeoFaq = {
  question: string;
  answer: string;
};

export type SeoSearchTerm = {
  query: string;
  search_count: number;
  last_seen: string;
};

export type SeoCollectionOption = {
  handle: string;
  updatedAt: string;
};

export type GeneratedSeoContent = {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  secondaryKeywords: string[];
  sections: SeoContentSection[];
  faqs: SeoFaq[];
};
