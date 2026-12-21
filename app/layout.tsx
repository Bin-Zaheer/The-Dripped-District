import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
} from "next/font/google";

import "./globals.css";

import Header from "@/components/Header";
import Announcement from "@/components/Announcement";
import Stories from "@/components/Stories";
import Footer from "@/components/Footer";

import { ShopifyCartProvider } from "@/components/ShopifyCartProvider";
import { Providers } from "./providers";
import Script from "next/script";
import { ShopifyScriptsWithNavigation } from "@/components/ShopifyScriptsWithNavigation";
import { ShopifyPageViewTracker } from "@/components/ShopifyPageViewTracker";

import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
} from "@/lib/site";
import GlobalJsonLd from "@/components/seo/GlobalJsonLd";
import { Suspense } from "react";

const shopConfig = {
  shopId: process.env.NEXT_PUBLIC_SHOP_ID!,
  storefrontId:
    process.env.NEXT_PUBLIC_STOREFRONT_ID || "0",
  myshopifyDomain:
    process.env.NEXT_PUBLIC_STORE_DOMAIN!,
};

const shopifyI18n = {
  country: "GB",
  language: "EN",
  currency: "GBP",
} as const;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DEFAULT_DESCRIPTION =
  "Discover streetwear, sneakers and accessories at The Dripped District. Explore our collection of clothing and footwear from popular brands and independent designers.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default:
      "The Dripped District | Premium Streetwear, Tracksuits & Trainers",
    template: "%s | The Dripped District",
  },

  description: SITE_DESCRIPTION,

  applicationName: SITE_NAME,

  creator: SITE_NAME,

  publisher: SITE_NAME,

  category: "fashion",

  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
    title:
      "The Dripped District | Premium Streetwear, Tracksuits & Trainers",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },

  twitter: {
    card: "summary",
    title:
      "The Dripped District | Premium Streetwear, Tracksuits & Trainers",
    description: SITE_DESCRIPTION,
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: [
      { url: "/favicon.ico" },
      {
        url: "/icon.png",
        type: "image/png",
        sizes: "144x144",
      }, // agar aap ki icon.png 96x96 hai
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ShopifyScriptsWithNavigation
          shop={shopConfig}
          i18n={shopifyI18n}
        />
      </head>

      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <ShopifyPageViewTracker />
        </Suspense>

        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PSMMW2HR"
            height="0"
            width="0"
            style={{
              display: "none",
              visibility: "hidden",
            }}
          />
        </noscript>

        {/* Google Tag Manager Script */}

        {/* Google Tag Manager */}
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;
      f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','GTM-PSMMW2HR');
    `,
          }}
        />

        <Providers>
          <ShopifyCartProvider>
            <GlobalJsonLd />
            <Announcement />

            <Header />

            {children}

            <section className="w-full bg-white border-t border-b border-neutral-200 py-8 px-4 sm:px-8 lg:px-12 mt-20">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 text-neutral-900 mt-0.5">
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="M9 12l2 2 4-4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-[11px] font-bold tracking-[0.08em] uppercase text-neutral-900 leading-snug">
                      Authenticity Guaranteed
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-[1.55] text-neutral-500 font-normal">
                      All our products are
                      rigorously authenticated by
                      our expert team, so shop
                      with confidence today.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4"></div>

                <div className="flex items-start gap-4">
                  <div className="shrink-0 text-neutral-900 mt-0.5">
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
                      <path d="M3.3 7.8L12 12.5l8.7-4.7" />
                      <path d="M12 22V12.5" />
                      <path d="M7.5 5.5l9 4.8" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-[11px] font-bold tracking-[0.08em] uppercase text-neutral-900 leading-snug">
                      CLEAR RETURNS. CUSTOMER
                      SUPPORT.
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-[1.55] text-neutral-500 font-normal">
                      Need help with a return or
                      refund? Explore our Returns
                      & Refunds Policy for
                      information about
                      eligibility, cancellation
                      rights and how to make a
                      return request.
                    </p>
                  </div>
                </div>
              </div>
            </section>
            <Footer
              brandName="THE DRIPPED DISTRICT"
              instagramUrl="https://www.instagram.com/thedrippeddistrict1/"
              facebookUrl="https://www.snapchat.com/t/EG6zzIWB"
              youtubeUrl="https://www.tiktok.com/@the.dripped.district?_r=1&_t=ZN-96nI2xoyLgs"
              contactEmail="thedrippeddistrict@gmail.com"
              whatsappGroupUrl="https://chat.whatsapp.com/KI0hjMJz0IrGChM5Pu8Ow8"
            />
          </ShopifyCartProvider>
        </Providers>
      </body>
    </html>
  );
}
