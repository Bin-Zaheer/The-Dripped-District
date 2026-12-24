import Link from "next/link";
import { redirect } from "next/navigation";
import {
  getShopifyBlogs,
  getShopifyBlogByHandle,
  resolveShopifyBlogHandle,
  type ShopifyBlogArticleSummary,
} from "@/lib/shopify";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{
    blogHandle: string;
  }>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function stripHtml(html: string | null) {
  return (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

function ArticleCard({
  article,
  blogHandle,
}: {
  article: ShopifyBlogArticleSummary;
  blogHandle: string;
}) {
  return (
    <Link
      href={`/blogs/${blogHandle}/${article.handle}`}
      className="group block"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        {article.image?.url ? (
          <img
            src={article.image.url}
            alt={
              article.image.altText ||
              article.title
            }
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-neutral-400">
            The Dripped District
          </div>
        )}
      </div>

      <div className="pt-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
          {formatDate(article.publishedAt)}
        </p>

        <h2 className="mt-3 text-xl font-semibold leading-snug transition group-hover:text-neutral-500">
          {article.title}
        </h2>

        <p className="mt-3 text-sm leading-7 text-neutral-600">
          {stripHtml(article.excerptHtml) ||
            "Discover the latest news, releases and style updates from The Dripped District."}
        </p>

        <span className="mt-5 inline-block border-b border-black pb-1 text-[10px] font-semibold uppercase tracking-[0.2em]">
          Read Article
        </span>
      </div>
    </Link>
  );
}

export default function BlogPage({
  params,
}: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[60vh] bg-white px-6 py-24 text-center text-black">
          <p className="text-xs uppercase tracking-widest text-neutral-500">
            The Dripped District
          </p>
          <h1 className="mt-4 text-2xl font-semibold">
            Loading Journal...
          </h1>
        </main>
      }
    >
      <BlogPageContent params={params} />
    </Suspense>
  );
}

async function BlogPageContent({
  params,
}: PageProps) {
  const { blogHandle } = await params;

  let blogs;

  try {
    blogs = await getShopifyBlogs();
  } catch (error) {
    console.error(
      "[BLOG DETAIL FETCH ERROR]",
      error,
    );

    return (
      <main className="min-h-screen bg-white px-6 py-24 text-center text-black">
        <h1 className="text-3xl font-semibold">
          Journal Temporarily Unavailable
        </h1>
        <p className="mt-4 text-sm text-neutral-500">
          Please come back shortly.
        </p>
      </main>
    );
  }

  if (!blogs.length) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white px-6 text-center text-black">
        <div>
          <h1 className="text-3xl font-semibold">
            Our Journal
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            New stories are coming soon.
          </p>
        </div>
      </main>
    );
  }

  const correctHandle =
    resolveShopifyBlogHandle(blogHandle, blogs) ??
    blogs[0].handle;

  // Redirect incorrect blog URLs to the real Shopify blog.
  if (blogHandle !== correctHandle) {
    redirect(`/blogs/${correctHandle}`);
  }

  let blog;

  try {
    blog = await getShopifyBlogByHandle(
      correctHandle,
    );
  } catch {
    return (
      <main className="min-h-screen bg-white px-6 py-24 text-center text-black">
        <h1 className="text-3xl font-semibold">
          Journal Temporarily Unavailable
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block text-xs font-semibold uppercase underline"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  if (!blog) {
    return (
      <main className="min-h-[60vh] bg-white px-6 py-24 text-center text-black">
        <h1 className="text-3xl font-semibold">
          Our Journal
        </h1>
        <p className="mt-4 text-neutral-500">
          Articles are currently being updated.
        </p>
      </main>
    );
  }

  const articles = blog.articles.nodes;
  const featuredArticle = articles[0];
  const otherArticles = articles.slice(1);

  const topics = Array.from(
    new Set(
      articles.flatMap((article) => article.tags),
    ),
  ).slice(0, 6);

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 md:py-20">
        {/* HERO */}
        <section className="border-b border-neutral-200 pb-12">
          {/* <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-neutral-500">
            The Dripped District News
          </p> */}

          <h1 className="mt-5 text-5xl font-semibold tracking-tight sm:text-6xl md:text-8xl">
            The Dripped District News
            <span className="text-neutral-400">
              .
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-neutral-600">
            Stay up to date with the latest news
            within the clothes, sneaker and
            fashion world right here at The
            Dripped District. Here you’ll find
            everything from runway shows to
            streetwear style guides, meaning that
            you’re never far from inspiration to
            create your next outfit or finding the
            perfect size.
          </p>
        </section>

        {/* TOPICS */}
        {topics.length > 0 && (
          <nav className="flex flex-wrap gap-3 border-b border-neutral-200 py-7">
            {/* <span className="mr-3 text-[10px] font-semibold uppercase tracking-widest">
              Explore:
            </span> */}

            {topics.map((topic) => (
              <span
                key={topic}
                className="border border-neutral-300 px-3 py-2 text-[10px] uppercase tracking-wider text-neutral-600"
              >
                {topic}
              </span>
            ))}
          </nav>
        )}

        {/* FEATURED ARTICLE */}
        {featuredArticle && (
          <section className="py-10 md:py-16">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500">
                  The latest from our journal
                </p>
                <h2 className="mt-2 text-xl font-semibold uppercase tracking-tight">
                  Latest Story
                </h2>
              </div>

              {/* <span className="text-[10px] uppercase tracking-widest text-neutral-400">
                01 / Featured
              </span> */}
            </div>

            <Link
              href={`/blogs/${blog.handle}/${featuredArticle.handle}`}
              className="group grid overflow-hidden border border-neutral-200 bg-white md:grid-cols-2"
            >
              {/* IMAGE */}
              <div className="relative h-[260px] overflow-hidden bg-neutral-100 sm:h-[340px] md:h-[400px]">
                {featuredArticle.image?.url ? (
                  <img
                    src={
                      featuredArticle.image.url
                    }
                    alt={
                      featuredArticle.image
                        .altText ||
                      featuredArticle.title
                    }
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-neutral-400">
                    The Dripped District
                  </div>
                )}
              </div>

              {/* CONTENT */}
              <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
                {/* <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                    Latest Article
                    </span> */}

                <h2 className="mt-5 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                  {featuredArticle.title}
                </h2>

                <p className="mt-5 text-[10px] uppercase tracking-widest text-neutral-500">
                  {formatDate(
                    featuredArticle.publishedAt,
                  )}
                  {featuredArticle.authorV2?.name
                    ? ` / ${featuredArticle.authorV2.name}`
                    : ""}
                </p>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  {stripHtml(
                    featuredArticle.excerptHtml,
                  ) ||
                    "Discover the latest streetwear trends, sneaker releases and fashion updates from The Dripped District."}
                </p>

                <span className="mt-8 inline-flex w-fit items-center gap-3 border-b border-black pb-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Read Story
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </div>
            </Link>
          </section>
        )}

        {/* ALL ARTICLES */}
        {otherArticles.length > 0 && (
          <section className="border-t border-neutral-200 py-12 md:py-16">
            <h2 className="mb-9 text-xs font-semibold uppercase tracking-[0.2em]">
              More Stories
            </h2>

            <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {otherArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  blogHandle={blog.handle}
                />
              ))}
            </div>
          </section>
        )}

        {/* EMPTY ARTICLES */}
        {articles.length === 0 && (
          <section className="py-24 text-center">
            <h2 className="text-2xl font-semibold">
              Stories Coming Soon
            </h2>
            <p className="mt-4 text-sm text-neutral-500">
              We are working on something fresh.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
