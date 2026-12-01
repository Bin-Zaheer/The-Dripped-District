-- The Dripped District SEO Keyword Studio
-- Run this once in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.seo_keyword_candidates (
  id uuid primary key default gen_random_uuid(),
  keyword text not null unique,
  search_volume integer,
  difficulty integer,
  competition numeric,
  competition_label text,
  cpc numeric,
  monthly_searches jsonb,
  source text,
  status text not null default 'candidate'
    check (status in ('candidate', 'draft', 'published', 'rejected')),
  slug text unique,
  seo_title text,
  meta_description text,
  h1 text,
  intro text,
  secondary_keywords jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  target_collection_handle text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- Keep this migration safe when the table was created from an earlier package.
alter table public.seo_keyword_candidates
  add column if not exists competition_label text;

create index if not exists seo_keyword_candidates_status_volume_idx
  on public.seo_keyword_candidates (status, search_volume desc nulls last);

create table if not exists public.search_query_events (
  query text primary key,
  search_count bigint not null default 0,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create or replace function public.set_seo_keyword_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists seo_keyword_candidates_updated_at
  on public.seo_keyword_candidates;
create trigger seo_keyword_candidates_updated_at
before update on public.seo_keyword_candidates
for each row execute function public.set_seo_keyword_updated_at();

create or replace function public.record_store_search(p_query text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_query is null or length(trim(p_query)) < 2 or length(trim(p_query)) > 80 then
    return;
  end if;

  insert into public.search_query_events (query, search_count, first_seen, last_seen)
  values (lower(trim(p_query)), 1, now(), now())
  on conflict (query) do update
    set search_count = public.search_query_events.search_count + 1,
        last_seen = now();
end;
$$;

alter table public.seo_keyword_candidates enable row level security;
alter table public.search_query_events enable row level security;

-- No anon/authenticated policies are created. The server-only service-role
-- key used by the Next.js routes bypasses RLS. Never expose it to the browser.
revoke all on function public.record_store_search(text) from public, anon, authenticated;
grant execute on function public.record_store_search(text) to service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.seo_keyword_candidates
TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.search_query_events
TO service_role;