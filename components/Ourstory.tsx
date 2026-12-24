import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Our Story",

  description:
    "Discover The Dripped District, an independent streetwear and footwear retailer based in Leeds, United Kingdom. Explore clothing, trainers and accessories.",

  alternates: {
    canonical:
      "https://www.thedrippeddistrict.com/ourstory",
  },

  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "The Dripped District",
    title: "Our Story | The Dripped District",
    description:
      "Discover the story behind The Dripped District, an independent streetwear and footwear retailer based in Leeds, United Kingdom.",
    url: "https://www.thedrippeddistrict.com/ourstory",
  },

  twitter: {
    card: "summary",
    title: "Our Story | The Dripped District",
    description:
      "Discover the story behind The Dripped District, an independent streetwear and footwear retailer based in Leeds, United Kingdom.",
  },
};

const categories = [
  {
    number: "01",
    title: "CLOTHING",
    description:
      "Explore streetwear, everyday essentials and coordinated clothing sets.",
    href: "/collections/clothing",
  },
  {
    number: "02",
    title: "FOOTWEAR",
    description:
      "Discover trainers and footwear from a selection of recognised labels.",
    href: "/collections/footwear",
  },
  {
    number: "03",
    title: "ACCESSORIES",
    description:
      "Explore additional pieces to complement your everyday rotation.",
    href: "/collections/accessories",
  },
];

const brands = [
  "NIKE",
  "JORDAN",
  "ADIDAS",
  "ASICS",
  "NEW BALANCE",
  "UGG",
  "SUPREME",
  "CORTEIZ",
  "REPRESENT",
];

export default function Ourstory() {
  return (
    <main className="min-h-screen bg-white text-black">
      {/* HERO */}
      <section className="border-b border-black/15">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.3fr_0.7fr] lg:gap-20 lg:px-16 lg:pb-28">
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-8 flex items-center gap-3">
                <span className="h-px w-10 bg-black" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] sm:text-xs">
                  The Dripped District / Our Story
                </p>
              </div>

              <h1 className="max-w-4xl text-[clamp(3.5rem,9vw,8.5rem)] font-semibold uppercase leading-[0.84] tracking-[-0.075em]">
                MORE THAN
                <br />
                JUST
                <br />
                FASHION
                <span className="font-normal">
                  .
                </span>
              </h1>

              <p className="mt-9 max-w-xl text-base leading-8 text-black/70 sm:text-lg">
                An independent streetwear
                destination built around
                individuality, considered
                selections and everyday rotation.
              </p>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-6">
              <Link
                href="/collections/all"
                className="inline-flex items-center gap-4 border border-black bg-black px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-black"
              >
                Explore the collection
                <ArrowUpRight size={16} />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] underline underline-offset-8 transition-opacity hover:opacity-60"
              >
                Get in touch
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* EDITORIAL TYPOGRAPHY PANEL */}
          {/* <div className="relative flex min-h-[360px] flex-col justify-between border border-black p-7 sm:min-h-[480px] sm:p-10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                Independent streetwear
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em]">
                Est. 2026
              </span>
            </div>

            <div className="my-12">
              <p className="text-[clamp(5rem,13vw,11rem)] font-black leading-[0.8] tracking-[-0.1em]">
                TDD
              </p>
              <div className="mt-7 h-px w-full bg-black" />
              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.24em]">
                Individuality / Everyday / Style
              </p>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                  Based in
                </p>
                <p className="mt-2 text-sm font-semibold uppercase tracking-[0.14em]">
                  Leeds, United Kingdom
                </p>
              </div>

              <ArrowDown
                size={25}
                strokeWidth={1}
              />
            </div>
          </div> */}
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-16 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:gap-24">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
              01 / Who We Are
            </p>
            <div className="mt-6 h-px w-14 bg-black" />
          </div>

          <div>
            <h2 className="max-w-4xl text-3xl font-medium leading-[1.15] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              A considered selection. A personal
              approach to style.
            </h2>

            <div className="mt-9 grid gap-6 text-sm leading-8 text-black/70 sm:grid-cols-2 sm:text-base">
              <p>
                The Dripped District is an
                independent online retailer based
                in Leeds, United Kingdom.
                Established in 2026, our store
                brings together a considered
                selection of streetwear, trainers,
                clothing and accessories.
              </p>

              <p>
                We believe style is personal. Our
                approach is centred on giving
                customers a place to explore
                different labels, discover
                individual pieces and build a
                collection that reflects their own
                everyday rotation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR SELECTION */}
      <section className="border-y border-black/15">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-16 lg:py-28">
          <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
                02 / What We Bring Together
              </p>
              <h2 className="mt-5 text-4xl font-semibold uppercase leading-none tracking-[-0.06em] sm:text-6xl">
                THE SELECTION.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-black/60">
              Explore different categories and
              discover pieces selected for a range
              of everyday styles.
            </p>
          </div>

          <div className="grid border-l border-t border-black/15 sm:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.number}
                href={category.href}
                className="group flex min-h-[250px] flex-col justify-between border-b border-r border-black/15 p-6 transition-colors hover:bg-black hover:text-white sm:min-h-[300px] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-[0.2em]">
                    {category.number}
                  </span>
                  <ArrowUpRight
                    size={19}
                    strokeWidth={1.4}
                    className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>

                <div>
                  <h3 className="text-3xl font-semibold uppercase tracking-[-0.05em] sm:text-4xl">
                    {category.title}
                  </h3>
                  <p className="mt-4 max-w-xs text-sm leading-7 opacity-65">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BRAND DIRECTORY */}
      {/* <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-16 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:gap-24">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
              03 / The Brands
            </p>
            <h2 className="mt-5 text-4xl font-semibold uppercase leading-none tracking-[-0.06em] sm:text-5xl">
              A WIDER
              <br />
              PERSPECTIVE.
            </h2>
          </div>

          <div>
            <p className="max-w-2xl text-sm leading-8 text-black/65 sm:text-base">
              Our online store features a
              selection of labels spanning
              streetwear, sportswear and
              contemporary footwear. Explore the
              brands available across our
              collection, with products and
              availability varying over time.
            </p>

            <div className="mt-10 grid grid-cols-2 border-l border-t border-black/15 sm:grid-cols-3">
              {brands.map((brand) => (
                <div
                  key={brand}
                  className="flex min-h-[76px] items-center justify-center border-b border-r border-black/15 px-3 text-center text-xs font-semibold tracking-[0.1em] sm:min-h-[95px] sm:text-sm"
                >
                  {brand}
                </div>
              ))}
            </div>

            <Link
              href="/collections/all"
              className="mt-8 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.17em] underline underline-offset-8 hover:opacity-60"
            >
              View the collection
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section> */}

      {/* SHOP WITH CLARITY */}
      <section className="border-y border-black/15">
        <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-16 lg:py-32">
          <div className="max-w-3xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
              03 / Shopping With Clarity
            </p>

            <h2 className="mt-6 text-4xl font-semibold uppercase leading-[0.98] tracking-[-0.06em] sm:text-6xl">
              KNOW WHAT YOU'RE BUYING.
            </h2>

            <p className="mt-7 text-sm leading-8 text-black/65 sm:text-base">
              We want customers to have the
              information they need before placing
              an order. Product information,
              displayed prices, available options
              and stock availability can be
              checked on individual product pages.
              Delivery options and applicable
              charges are shown during checkout.
            </p>
          </div>

          <div className="mt-16 grid gap-0 border-l border-t border-black/15 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "PRODUCT DETAILS",
                description:
                  "Review each listing for product descriptions, images, available sizes, variants and current pricing.",
              },
              {
                number: "02",
                title: "DELIVERY INFORMATION",
                description:
                  "Check available delivery methods, applicable charges and estimated delivery information before checkout.",
              },
              {
                number: "03",
                title: "RETURNS & SUPPORT",
                description:
                  "Read our published returns policy and contact our team if you need assistance with an order.",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="min-h-[230px] border-b border-r border-black/15 p-6 sm:p-8"
              >
                <p className="text-xs tracking-[0.2em]">
                  {item.number}
                </p>
                <h3 className="mt-12 text-lg font-semibold tracking-[-0.025em]">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-black/65">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-5">
            <Link
              href="/policies/shipping-policy"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] underline underline-offset-8 hover:opacity-60"
            >
              Shipping policy{" "}
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/policies/refund-policy"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] underline underline-offset-8 hover:opacity-60"
            >
              Returns & refunds{" "}
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/policies/terms-of-service"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] underline underline-offset-8 hover:opacity-60"
            >
              Terms & conditions{" "}
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/policies/privacy-policy"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] underline underline-offset-8 hover:opacity-60"
            >
              Privacy policy{" "}
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* BUSINESS INFORMATION */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-16 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:gap-24">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
              04 / Business Information
            </p>
            <h2 className="mt-5 text-4xl font-semibold uppercase leading-none tracking-[-0.06em] sm:text-5xl">
              HERE TO HELP.
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-black/65">
              Clear information and accessible
              customer support are an important
              part of shopping with us.
            </p>

            {/* <Link
              href="/contact"
              className="mt-8 inline-flex items-center gap-3 border border-black px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors hover:bg-black hover:text-white"
            >
              Contact our team
              <ArrowUpRight size={15} />
            </Link> */}
          </div>

          <div className="border-t border-black">
            <div className="grid gap-7 border-b border-black/15 py-8 sm:grid-cols-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                  Store name
                </p>
                <p className="mt-3 text-lg font-semibold">
                  The Dripped District
                </p>
                <p className="mt-1 text-sm text-black/65">
                  THE DRIPPED DISTRICT LTD
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                  Location
                </p>
                <p className="mt-3 text-lg font-semibold">
                  Leeds, United Kingdom
                </p>
                <p className="mt-1 text-sm text-black/65">
                  Independent online retailer ·
                  Est. 2026
                </p>
              </div>
            </div>

            {/* <div className="grid gap-7 border-b border-black/15 py-8 sm:grid-cols-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                  Business correspondence address
                </p>
                <p className="mt-4 text-sm leading-7">
                  21 Hyde Park Road,
                  <br />
                  Burley, Leeds,
                  <br />
                  LS6 1PY,
                  <br />
                  United Kingdom.
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                  Dispatch & fulfilment address
                </p>
                <p className="mt-4 text-sm leading-7">
                  338 Easterly Road,
                  <br />
                  Leeds,
                  <br />
                  LS8 3AT,
                  <br />
                  United Kingdom.
                </p>
                <p className="mt-3 text-xs leading-6 text-black/55">
                  Please contact us before sending
                  any returns. We will provide the
                  appropriate return instructions.
                </p>
              </div>
            </div> */}

            <div className="grid gap-7 py-8 sm:grid-cols-2">
              <a
                href="mailto:thedrippeddistrict@gmail.com"
                className="group flex items-start gap-4"
              >
                <Mail
                  size={19}
                  strokeWidth={1.4}
                />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                    Email
                  </p>
                  <p className="mt-2 text-sm font-medium break-all underline underline-offset-4">
                    thedrippeddistrict@gmail.com
                  </p>
                </div>
              </a>

              <a
                href="tel:+447908109637"
                className="group flex items-start gap-4"
              >
                <Phone
                  size={19}
                  strokeWidth={1.4}
                />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                    Phone / WhatsApp
                  </p>
                  <p className="mt-2 text-sm font-medium underline underline-offset-4">
                    +44 7908 109637
                  </p>
                </div>
              </a>
            </div>

            <div className="border-t border-black/15 pt-7">
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] hover:opacity-60"
              >
                View contact information
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="border-t border-black">
        <div className="mx-auto max-w-[1440px] px-5 py-20 text-center sm:px-8 sm:py-28 lg:px-16">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
            The Dripped District / Everyday.
            Elevated.
          </p>

          <h2 className="mx-auto mt-7 max-w-5xl text-5xl font-semibold uppercase leading-[0.9] tracking-[-0.075em] sm:text-7xl lg:text-8xl">
            FIND YOUR
            <br />
            EVERYDAY ROTATION.
          </h2>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-black/65">
            Discover the collection and explore
            pieces that reflect your own approach
            to everyday style.
          </p>

          <Link
            href="/collections/all"
            className="mt-10 inline-flex items-center gap-5 border border-black bg-white px-7 py-5 text-[11px] font-semibold uppercase tracking-[0.17em] transition-colors hover:bg-black hover:text-white"
          >
            Shop the collection
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
