import Link from "next/link";
import { redirect } from "next/navigation";
import { getShopifyBlogs } from "@/lib/shopify";

export default async function BlogsRedirectPage() {
  let blogs;

  try {
    blogs = await getShopifyBlogs();
  } catch {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white px-6 text-center text-black">
        <div>
          <h1 className="text-3xl font-semibold">
            Our Journal
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            Our stories are temporarily
            unavailable. Please check back soon.
          </p>
        </div>
      </main>
    );
  }

  if (blogs.length > 0) {
    redirect(`/blogs/${blogs[0].handle}`);
  }

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-white px-6 text-center text-black">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
          The Dripped District
        </p>
        <h1 className="mt-4 text-3xl font-semibold">
          Our Journal
        </h1>
        <p className="mt-3 text-sm text-neutral-500">
          New stories and updates are coming soon.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block border border-black px-6 py-3 text-xs font-semibold uppercase tracking-wider transition hover:bg-black hover:text-white"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
