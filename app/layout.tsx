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

import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
} from "@/lib/site";
import GlobalJsonLd from "@/components/seo/GlobalJsonLd";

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
      <body className="min-h-full flex flex-col">
        <Providers>
          <ShopifyCartProvider>
            <GlobalJsonLd />
            <Announcement />

            <Header />

            {children}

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
