import Link from "next/link";
import { redirect } from "next/navigation";

import {
  getShopifyBlogs,
  getShopifyArticleByHandle,
  resolveShopifyBlogHandle,
} from "@/lib/shopify";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{
    blogHandle: string;
    articleHandle: string;
  }>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export default function ArticlePage({
  params,
}: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[60vh] bg-white px-6 py-24 text-center text-black">
          <h1 className="text-2xl font-semibold">
            Loading Article...
          </h1>
        </main>
      }
    >
      <ArticlePageContent params={params} />
    </Suspense>
  );
}

async function ArticlePageContent({
  params,
}: PageProps) {
  const { blogHandle, articleHandle } =
    await params;

  let blogs;

  try {
    blogs = await getShopifyBlogs();
  } catch {
    return (
      <main className="min-h-screen bg-white px-6 py-24 text-center text-black">
        <h1 className="text-3xl font-semibold">
          Article Temporarily Unavailable
        </h1>
        <Link
          href="/blogs"
          className="mt-6 inline-block text-xs font-semibold uppercase underline"
        >
          Visit Journal
        </Link>
      </main>
    );
  }

  if (!blogs.length) {
    return (
      <main className="min-h-[60vh] bg-white px-6 py-24 text-center text-black">
        <h1 className="text-3xl font-semibold">
          Our Journal
        </h1>
        <p className="mt-4 text-neutral-500">
          New stories are coming soon.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block underline"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  const preferredHandle =
    resolveShopifyBlogHandle(blogHandle, blogs) ??
    blogs[0].handle;

  const orderedBlogs = [
    blogs.find(
      (blog) => blog.handle === preferredHandle,
    )!,
    ...blogs.filter(
      (blog) => blog.handle !== preferredHandle,
    ),
  ];

  let articleData = null;

  try {
    // First look in the resolved blog, then search
    // other available blogs if necessary.
    for (const candidateBlog of orderedBlogs) {
      const result =
        await getShopifyArticleByHandle(
          candidateBlog.handle,
          articleHandle,
        );

      if (result) {
        articleData = result;
        break;
      }
    }
  } catch (error) {
    console.error(
      "[ARTICLE BLOG INDEX ERROR]",
      error,
    );
    return (
      <main className="min-h-screen bg-white px-6 py-24 text-center text-black">
        <h1 className="text-3xl font-semibold">
          Article Temporarily Unavailable
        </h1>
        <p className="mt-4 text-sm text-neutral-500">
          Please try again shortly.
        </p>
        <Link
          href={`/blogs/${preferredHandle}`}
          className="mt-6 inline-block text-xs font-semibold uppercase underline"
        >
          Back to Journal
        </Link>
      </main>
    );
  }

  // If article doesn't exist, take the visitor
  // to an actual available blog instead of a 404.
  if (!articleData) {
    redirect(`/blogs/${preferredHandle}`);
  }

  const correctUrl = `/blogs/${articleData.blogHandle}/${articleData.article.handle}`;

  // Redirect incorrect blog/article URLs to canonical URL.
  if (
    blogHandle !== articleData.blogHandle ||
    articleHandle !== articleData.article.handle
  ) {
    redirect(correctUrl);
  }

  const article = articleData.article;

  return (
    <main className="min-h-screen bg-white text-black">
      <article className="mx-auto max-w-[1000px] px-5 py-12 sm:px-8 md:py-20">
        {/* BREADCRUMBS */}
        <nav className="mb-10 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-widest text-neutral-500">
          <Link
            href="/"
            className="hover:text-black"
          >
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/blogs/${articleData.blogHandle}`}
            className="hover:text-black"
          >
            Journal
          </Link>
          <span>/</span>
          <span className="text-black">
            Article
          </span>
        </nav>

        {/* ARTICLE HEADER */}
        <header className="mx-auto max-w-3xl text-center">
          {/* <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-neutral-500">
            The Dripped District News
          </p> */}

          <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-6xl">
            {article.title}
          </h1>

          <div className="mt-7 flex flex-wrap justify-center gap-4 text-[10px] uppercase tracking-widest text-neutral-500">
            {article.authorV2?.name && (
              <span>
                By {article.authorV2.name}
              </span>
            )}

            <span>
              {formatDate(article.publishedAt)}
            </span>
          </div>

          {article.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-neutral-200 px-3 py-2 text-[9px] uppercase tracking-wider text-neutral-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* FEATURED IMAGE */}
        {/* ARTICLE COVER IMAGE */}
        {article.image?.url && (
          <div className="mx-auto mt-10 max-w-[960px] overflow-hidden bg-neutral-50">
            <div className="flex h-[230px] w-full items-center justify-center p-3 sm:h-[320px] sm:p-5 lg:h-[400px]">
              <img
                src={article.image.url}
                alt={
                  article.image.altText ||
                  article.title
                }
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        )}

        {/* ARTICLE CONTENT */}
        <div
          className="mx-auto mt-14 max-w-3xl text-[15px] leading-8 text-neutral-700
          [&_h1]:mb-6 [&_h1]:mt-10 [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:leading-tight [&_h1]:text-black
          [&_h2]:mb-5 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:text-black
          [&_h3]:mb-4 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-black
          [&_p]:mb-6 [&_a]:underline [&_a]:underline-offset-4
          [&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full
          [&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-6
          [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:pl-6
          [&_li]:mb-2
          [&_strong]:font-semibold [&_strong]:text-black"
          dangerouslySetInnerHTML={{
            __html: article.contentHtml,
          }}
        />

        {/* BACK TO JOURNAL */}
        <div className="mt-20 border-t border-neutral-200 pt-10 text-center">
          <Link
            href={`/blogs/${articleData.blogHandle}`}
            className="inline-block border border-black px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] transition hover:bg-black hover:text-white"
          >
            Back to Journal
          </Link>
        </div>
      </article>
    </main>
  );
}
