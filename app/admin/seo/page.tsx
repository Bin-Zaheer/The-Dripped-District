import type { Metadata } from "next";
import SeoAdminClient from "./seo-admin-client";

export const metadata: Metadata = {
  title: "SEO Keyword Studio | The Dripped District",
  robots: { index: false, follow: false },
};

export default function SeoAdminPage() {
  return <SeoAdminClient />;
}
