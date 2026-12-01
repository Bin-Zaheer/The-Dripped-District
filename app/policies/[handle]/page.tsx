import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";

import {
  getShopifyPolicies,
  type ShopifyPolicies,
} from "@/lib/shopify";

type PolicyKey = keyof ShopifyPolicies;

const POLICY_MAP: Record<
  string,
  { key: PolicyKey; title: string }
> = {
  "privacy-policy": {
    key: "privacyPolicy",
    title: "Privacy Policy",
  },
  privacy: {
    key: "privacyPolicy",
    title: "Privacy Policy",
  },

  "shipping-policy": {
    key: "shippingPolicy",
    title: "Shipping Policy",
  },
  shipping: {
    key: "shippingPolicy",
    title: "Shipping Policy",
  },

  "refund-policy": {
    key: "refundPolicy",
    title: "Returns & Refunds",
  },
  "return-policy": {
    key: "refundPolicy",
    title: "Returns & Refunds",
  },
  "returns-policy": {
    key: "refundPolicy",
    title: "Returns & Refunds",
  },

  "terms-of-service": {
    key: "termsOfService",
    title: "Terms of Service",
  },
  "terms-and-conditions": {
    key: "termsOfService",
    title: "Terms & Conditions",
  },
  terms: {
    key: "termsOfService",
    title: "Terms of Service",
  },
};

type PageProps = {
  params: Promise<{
    handle: string;
  }>;
};

export default async function PolicyPage({
  params,
}: PageProps) {
  const { handle } = await params;

  const selectedPolicy =
    POLICY_MAP[handle.toLowerCase()];

  if (!selectedPolicy) {
    notFound();
  }

  let policy: ShopifyPolicies[PolicyKey] = null;

  try {
    const policies = await getShopifyPolicies();
    policy = policies[selectedPolicy.key];
  } catch (error) {
    console.error("Shopify policy error:", error);

    return (
      <main className="min-h-screen bg-white px-5 py-24 text-black">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/40">
            THE DRIPPED DISTRICT
          </p>

          <h1 className="mt-5 text-4xl font-black uppercase">
            {selectedPolicy.title}
          </h1>

          <p className="mt-6 text-sm leading-7 text-black/60">
            We could not load this policy at the
            moment. Please try again later.
          </p>
        </div>
      </main>
    );
  }

  if (!policy) {
    return (
      <main className="min-h-screen bg-white px-5 py-24 text-black">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/40">
            THE DRIPPED DISTRICT
          </p>

          <h1 className="mt-5 text-4xl font-black uppercase">
            {selectedPolicy.title}
          </h1>

          <p className="mt-6 text-sm leading-7 text-black/60">
            This policy has not been added to the
            Shopify store yet.
          </p>
        </div>
      </main>
    );
  }

  const safeBody = sanitizeHtml(policy.body, {
    allowedTags:
      sanitizeHtml.defaults.allowedTags,
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
    },
    allowedSchemes: [
      "http",
      "https",
      "mailto",
      "tel",
    ],
  });

  return (
    <main className="min-h-screen bg-white px-5 py-16 text-black sm:px-8 sm:py-24">
      <article className="mx-auto max-w-3xl">
        {/* HEADER */}
        <div className="border-b border-black/15 pb-8">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-black/40">
            THE DRIPPED DISTRICT / CUSTOMER
            INFORMATION
          </p>

          <h1 className="mt-5 text-4xl font-black uppercase tracking-tight sm:text-5xl">
            {policy.title || selectedPolicy.title}
          </h1>
        </div>

        {/* SHOPIFY POLICY CONTENT */}
        <div
          className="
            mt-10 text-sm leading-8 text-black/70
            [&_p]:mb-5
            [&_h1]:mb-5 [&_h1]:mt-10 [&_h1]:text-2xl [&_h1]:font-bold
            [&_h2]:mb-4 [&_h2]:mt-9 [&_h2]:text-xl [&_h2]:font-bold
            [&_h3]:mb-3 [&_h3]:mt-7 [&_h3]:font-bold
            [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6
            [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6
            [&_li]:mb-2
            [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2
            [&_strong]:font-bold
          "
          dangerouslySetInnerHTML={{
            __html: safeBody,
          }}
        />

        {/* FOOTER */}
        <div className="mt-16 border-t border-black/15 pt-6">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/40">
            THE DRIPPED DISTRICT
          </p>
        </div>
      </article>
    </main>
  );
}
