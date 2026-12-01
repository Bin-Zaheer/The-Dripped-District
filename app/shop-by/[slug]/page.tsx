import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getShopifyCollectionByHandle } from "@/lib/shopify";
import { getPublishedSeoLandingPageBySlug } from "@/lib/seo/storage";
import type { ShopifyMoney } from "@/lib/shopify";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

type PageProps = {
  params: Promise<{ slug: string }>;
};

function formatMoney(value: ShopifyMoney): string {
  const amount = Number(value.amount);
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: value.currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${value.amount} ${value.currencyCode}`;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedSeoLandingPageBySlug(slug);
  if (!page) return { robots: { index: false, follow: false } };

  return {
    title: page.seo_title ?? page.h1 ?? page.keyword,
    description: page.meta_description ?? undefined,
    alternates: { canonical: `/shop-by/${page.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: page.seo_title ?? page.h1 ?? page.keyword,
      description: page.meta_description ?? undefined,
      type: "website",
      url: SITE_URL ? `${SITE_URL}/shop-by/${page.slug}` : undefined,
    },
  };
}

export default async function SeoLandingPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await getPublishedSeoLandingPageBySlug(slug);
  if (!page?.target_collection_handle) notFound();

  await connection();
  const collection = await getShopifyCollectionByHandle(
    page.target_collection_handle,
    12,
    null,
    "shopify-collection",
  );
  if (!collection || collection.collection.handle !== page.target_collection_handle) {
    notFound();
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL ? `${SITE_URL}/` : "/" },
      { "@type": "ListItem", position: 2, name: "Shop by", item: SITE_URL ? `${SITE_URL}/shop-by` : "/shop-by" },
      { "@type": "ListItem", position: 3, name: page.h1 ?? page.keyword, item: SITE_URL ? `${SITE_URL}/shop-by/${page.slug}` : `/shop-by/${page.slug}` },
    ],
  };

  return (
    <main className="min-h-screen bg-white text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />

      <section className="border-b border-black/10 bg-[#f7f6f2]">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
          <nav aria-label="Breadcrumb" className="mb-7 text-[9px] font-bold uppercase tracking-[0.18em] text-black/45">
            <Link href="/" className="hover:text-black">Home</Link>
            <span className="mx-2">/</span>
            <Link href={`/collections/${collection.collection.handle}`} className="hover:text-black">{collection.collection.title}</Link>
          </nav>
          <p className="text-[9px] font-black uppercase tracking-[0.24em] text-black/40">THE DRIPPED DISTRICT / COLLECTION GUIDE</p>
          <h1 className="mt-5 max-w-5xl text-[clamp(38px,7vw,78px)] font-black uppercase leading-[0.92] tracking-[-0.075em]">
            {page.h1}
          </h1>
          <p className="mt-7 max-w-3xl text-sm leading-7 text-black/65 sm:text-base sm:leading-8">
            {page.intro}
          </p>
          <Link
            href={`/collections/${collection.collection.handle}`}
            className="mt-8 inline-flex h-12 items-center justify-between gap-8 bg-black px-6 text-[9px] font-black uppercase tracking-[0.17em] text-white transition-colors hover:bg-white hover:text-black hover:outline hover:outline-1 hover:outline-black"
          >
            Shop {collection.collection.title}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-black pb-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-black/40">THE SHOP / LIVE SHOPIFY PRODUCTS</p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.06em] sm:text-3xl">Shop the edit</h2>
          </div>
          <Link href={`/collections/${collection.collection.handle}`} className="text-[9px] font-black uppercase tracking-[0.14em] underline underline-offset-4">View collection</Link>
        </div>

        {collection.products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {collection.products.slice(0, 12).map((product) => (
              <article key={product.id} className="group min-w-0">
                <Link href={`/products/${product.handle}`} className="block">
                  <div className="aspect-[3/4] overflow-hidden bg-[#f3f2ef]">
                    {product.featuredImage?.url ? (
                      <img src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
                    ) : (
                      <div className="flex h-full items-center justify-center p-4 text-center text-[9px] uppercase tracking-wider text-black/35">Image unavailable</div>
                    )}
                  </div>
                  <p className="mt-3 text-[9px] font-bold uppercase tracking-wider text-black/45">{product.vendor || "THE DRIPPED DISTRICT"}</p>
                  <h3 className="mt-1 text-[11px] font-semibold leading-5 sm:text-xs">{product.title}</h3>
                  <p className="mt-2 text-sm font-bold">{formatMoney(product.priceRange.minVariantPrice)}</p>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <p className="border border-black/10 p-8 text-center text-sm text-black/55">There are currently no products in this collection.</p>
        )}
      </section>

      <section className="mx-auto max-w-[980px] px-5 pb-14 sm:px-8 sm:pb-20">
        <div className="space-y-9">
          {page.sections.map((section, index) => (
            <article key={`${section.heading}-${index}`} className="border-t border-black/15 pt-7">
              <h2 className="text-xl font-black uppercase tracking-[-0.045em] sm:text-2xl">{section.heading}</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-black/65">
                {section.paragraphs.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
              </div>
              {section.bulletPoints.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-black/65">
                  {section.bulletPoints.map((point, pointIndex) => <li key={pointIndex}>{point}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>

        {page.faqs.length > 0 && (
          <section className="mt-14 border-t border-black pt-8">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-black/40">HELP & INFORMATION</p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.06em]">Frequently asked questions</h2>
            <div className="mt-6 divide-y divide-black/15">
              {page.faqs.map((faq, index) => (
                <details key={`${faq.question}-${index}`} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="text-xl transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-3xl pt-3 text-sm leading-7 text-black/60">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-12 border-t border-black/15 pt-6 text-[9px] text-black/40">
          <Link href={`/collections/${collection.collection.handle}`} className="font-bold uppercase tracking-[0.15em] text-black underline underline-offset-4">Explore the full {collection.collection.title} collection</Link>
        </div>
      </section>
    </main>
  );
}
