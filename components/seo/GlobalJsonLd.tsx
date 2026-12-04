import { SITE_URL, SITE_NAME } from "@/lib/site";

export default function GlobalJsonLd() {
  const structuredData = {
    "@context": "https://schema.org",

    "@graph": [
      {
        "@type": "Organization",

        "@id": `${SITE_URL}/#organization`,

        name: SITE_NAME,

        url: `${SITE_URL}/`,
      },

      {
        "@type": "WebSite",

        "@id": `${SITE_URL}/#website`,

        name: SITE_NAME,

        alternateName: "TDD",

        url: `${SITE_URL}/`,

        inLanguage: "en-GB",

        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(
          structuredData,
        ).replace(/</g, "\\u003c"),
      }}
    />
  );
}
