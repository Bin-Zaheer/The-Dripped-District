import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Plus,
} from "lucide-react";
import { FaTiktok } from "react-icons/fa6";
import { FaSnapchatGhost } from "react-icons/fa";

import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";

import type { IconType } from "react-icons";

type FooterProps = {
  brandName?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  contactEmail?: string;
  whatsappGroupUrl?: string;
};

type SocialLink = {
  label: string;
  href: string;
  icon: IconType;
};

const shopLinks = [
  {
    label: "Shop Everything",
    href: "/collections/all",
  },
  {
    label: "New Arrivals",
    href: "/latest-arrivals",
  },
  {
    label: "Clothing",
    href: "/collections/clothing",
  },
  {
    label: "Footwear",
    href: "/collections/footwear",
  },
  {
    label: "Accessories",
    href: "/collections/accessories",
  },
];

const supportLinks = [
  { label: "Contact Us", href: "/contact" },
  // { label: "FAQs", href: "" },
  // { label: "Delivery", href: "" },
  {
    label: "Returns & Exchanges",
    href: "/policies/refund-policy",
  },
  // {
  //   label: "Size Guide",
  //   href: "/",
  // },
];

const informationLinks = [
  { label: "Our Story", href: "/ourstory" },
  {
    label: "Privacy Policy",
    href: "/policies/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    href: "/policies/terms-of-service",
  },
  {
    label: "Refund Policy",
    href: "/policies/refund-policy",
  },
  {
    label: "Shipping Policy",
    href: "/policies/shipping-policy",
  },
];

function FooterLink({
  label,
  href,
}: {
  label: string;
  href: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group inline-flex items-center gap-2 text-[12px] font-medium text-white/45 transition-all duration-300 hover:translate-x-1 hover:text-[#e8e8e8]"
      >
        {label}
        <ArrowUpRight
          size={12}
          className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </Link>
    </li>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <div className="mb-7 flex items-center gap-3">
        <span className="h-4 w-[2px] bg-[#e8e8e8]" />
        <h3 className="text-[9px] font-black uppercase tracking-[0.22em] text-white">
          {title}
        </h3>
      </div>

      <ul className="space-y-5">
        {links.map((link) => (
          <FooterLink
            key={link.label}
            {...link}
          />
        ))}
      </ul>
    </div>
  );
}

export default function Footer({
  brandName = "THE DRIPPED DISTRICT",
  instagramUrl,
  facebookUrl,
  youtubeUrl,
  contactEmail,
  whatsappGroupUrl,
}: FooterProps) {
  const currentYear = 2026;

  const socials: SocialLink[] = [
    ...(instagramUrl
      ? [
          {
            label: "Instagram",
            href: instagramUrl,
            icon: FaInstagram,
          },
        ]
      : []),
    ...(facebookUrl
      ? [
          {
            label: "Facebook",
            href: facebookUrl,
            icon: FaSnapchatGhost,
          },
        ]
      : []),
    ...(youtubeUrl
      ? [
          {
            label: "YouTube",
            href: youtubeUrl,
            icon: FaTiktok,
          },
        ]
      : []),
  ];

  return (
    <footer className="relative isolate mt-16 overflow-hidden bg-[#090909] text-white">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full border border-white/[0.035]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-40 h-[350px] w-[350px] rounded-full border border-white/[0.04]"
      />

      {/* Lime announcement strip */}
      <div className="overflow-hidden bg-[#e8e8e8] py-3.5 text-black">
        <div className="flex min-w-max animate-[marquee_25s_linear_infinite] items-center justify-around gap-10 px-6 text-[9px] font-black uppercase tracking-[0.23em] sm:gap-16 sm:text-[10px]">
          {Array.from({ length: 2 }).map(
            (_, index) => (
              <div
                key={index}
                className="flex items-center gap-10 sm:gap-16"
              >
                <span>THE NEW STANDARD</span>
                <span>✳</span>
                <span>
                  BUILT ON INDIVIDUALITY
                </span>
                <span>✳</span>
                <span>EVERYDAY. ELEVATED.</span>
                <span>✳</span>
              </div>
            ),
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-12">
        {/* Editorial hero */}
        <section className="grid gap-12 border-b border-white/10 py-16 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="relative z-10 lg:col-span-7">
            <div className="mb-8 flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#e8e8e8]" />
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/45">
                MORE THAN JUST FASHION
              </p>
            </div>

            <h2 className="text-[clamp(4rem,10vw,9.5rem)] font-black uppercase leading-[0.78] tracking-[-0.095em]">
              WEAR
              <br />
              YOUR
              <span className="mt-2 block text-[#e8e8e8]">
                IDENTITY.
              </span>
            </h2>

            <div className="mt-9 flex items-center gap-4">
              <p className="max-w-[330px] text-[12px] leading-6 text-white/45">
                Distinctive pieces. Individual
                expression. A collection that
                moves beyond the ordinary.
              </p>
              <Link
                href="/collections/all"
                aria-label="Explore all collections"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 transition-all duration-300 hover:border-[#e8e8e8] hover:bg-[#e8e8e8] hover:text-black"
              >
                <ArrowUpRight size={19} />
              </Link>
            </div>
          </div>

          {/* WhatsApp community feature */}
          <div className="relative z-10 lg:col-span-5 lg:pl-8">
            <div className="relative overflow-hidden border border-[#e8e8e8]/30 bg-[#11130a] p-7 sm:p-9">
              <div
                aria-hidden="true"
                className="absolute -right-12 -top-12 h-44 w-44 rounded-full border border-[#e8e8e8]/15"
              />
              <div
                aria-hidden="true"
                className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-[#e8e8e8]/15"
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <span className="border border-[#e8e8e8]/30 px-3 py-2 text-[8px] font-black uppercase tracking-[0.2em] text-[#e8e8e8]">
                    THE COMMUNITY
                  </span>

                  <FaWhatsapp
                    size={24}
                    className="text-[#35d212]"
                  />
                </div>

                <h3 className="mt-12 max-w-[370px] text-[clamp(2.4rem,5vw,4rem)] font-black uppercase leading-[0.86] tracking-[-0.075em]">
                  STAY IN
                  <br />
                  THE
                  <br />
                  <span className="text-[#e8e8e8]">
                    LOOP.
                  </span>
                </h3>

                <p className="mt-6 max-w-[330px] text-[12px] leading-6 text-white/50">
                  Join our WhatsApp community for
                  store updates, new arrivals and
                  the latest announcements.
                </p>

                {whatsappGroupUrl ? (
                  <a
                    href={whatsappGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-9 flex min-h-[56px] w-full items-center justify-between bg-[#e8e8e8] px-5 text-black transition-all duration-300 hover:bg-white"
                  >
                    <span className="flex items-center gap-3">
                      <FaWhatsapp size={20} />
                      <span className="text-[9px] font-black uppercase tracking-[0.16em]">
                        JOIN OUR WHATSAPP GROUP
                      </span>
                    </span>

                    <ArrowUpRight
                      size={19}
                      className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </a>
                ) : (
                  <p className="mt-9 border border-[#e8e8e8]/25 px-4 py-4 text-[9px] font-bold uppercase tracking-[0.13em] text-[#e8e8e8]/70">
                    WhatsApp community link coming
                    soon.
                  </p>
                )}

                <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-white/30">
                  CONNECT WITH THE COMMUNITY
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Brand and navigation */}
        <section className="grid gap-14 border-b border-white/10 py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label={`${brandName} home`}
              className="inline-block text-2xl font-black uppercase leading-none tracking-[-0.085em] sm:text-3xl"
            >
              {brandName}
              <span className="text-[#e8e8e8]">
                .
              </span>
            </Link>

            <p className="mt-6 max-w-[300px] text-[12px] leading-7 text-white/40">
              Not here to follow trends. Here to
              define your own. Discover pieces
              that reflect who you are.
            </p>

            <div className="mt-9">
              <p className="mb-5 text-[8px] font-black uppercase tracking-[0.24em] text-white/35">
                FOLLOW OUR JOURNEY
              </p>

              <div className="flex items-center gap-2.5">
                {socials.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-300 hover:border-[#e8e8e8] hover:bg-[#e8e8e8] hover:text-black"
                    >
                      <Icon size={15} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 gap-x-7 gap-y-12 sm:grid-cols-3 lg:col-span-8 lg:pl-8">
            <FooterColumn
              title="THE COLLECTION"
              links={shopLinks}
            />
            <FooterColumn
              title="CUSTOMER CARE"
              links={supportLinks}
            />
            <FooterColumn
              title="INFORMATION"
              links={informationLinks}
            />
          </div>
        </section>

        {/* Contact strip */}
        <section className="grid grid-cols-1 gap-9 border-b border-white/10 py-9 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left: Contact heading */}
          <div className="lg:col-span-4">
            <p className="text-[9px] font-black uppercase tracking-[0.23em] text-[#e8e8e8]">
              NEED A HAND?
            </p>

            <h3 className="mt-2 text-xl font-black uppercase tracking-[-0.045em] sm:text-2xl">
              WE'RE HERE TO HELP.
            </h3>

            <p className="mt-3 max-w-[260px] text-[11px] leading-6 text-white/40">
              Get in touch with our team for
              assistance with orders and general
              enquiries.
            </p>
          </div>

          {/* Right: Structured business information */}
          <div
            itemScope
            itemType="https://schema.org/Organization"
            aria-label="Business contact information"
            className="lg:col-span-8"
          >
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
                BUSINESS INFORMATION
              </p>

              {/* <span className="text-[8px] font-semibold uppercase tracking-[0.15em] text-white/25">
                THE DRIPPED DISTRICT
              </span> */}
            </div>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3">
              {/* Business name */}
              <div className="border-l border-white/15 pl-4">
                <p className="mb-3 text-[8px] font-bold uppercase tracking-[0.18em] text-white/35">
                  Business name
                </p>

                <p
                  itemProp="name"
                  className="text-[12px] font-medium tracking-[0.01em] text-white/85"
                >
                  The Dripped District
                </p>
              </div>

              {/* Business address */}
              <div
                itemProp="address"
                itemScope
                itemType="https://schema.org/PostalAddress"
                className="border-l border-white/15 pl-4"
              >
                <p className="mb-3 text-[8px] font-bold uppercase tracking-[0.18em] text-white/35">
                  Business address
                </p>

                <address className="not-italic text-[11px] font-normal leading-[1.9] text-white/70">
                  <span itemProp="streetAddress">
                    338 Easterly Road
                  </span>
                  <br />

                  <span itemProp="addressLocality">
                    Leeds
                  </span>
                  {", "}
                  <span itemProp="postalCode">
                    LS8 3AT
                  </span>
                  <br />

                  <span itemProp="addressCountry">
                    United Kingdom
                  </span>
                </address>
              </div>

              {/* Contact information */}
              <div className="border-l border-white/15 pl-4 sm:col-span-2 xl:col-span-1">
                <p className="mb-3 text-[8px] font-bold uppercase tracking-[0.18em] text-white/35">
                  Customer support
                </p>

                <div className="space-y-4">
                  <div>
                    <p className="mb-1 text-[8px] uppercase tracking-[0.13em] text-white/30">
                      Phone
                    </p>

                    <a
                      href="tel:+447908109637"
                      itemProp="telephone"
                      className="text-[11px] font-medium text-white/75 transition-colors hover:text-white"
                    >
                      +44 7908 109637
                    </a>
                  </div>

                  <div>
                    <p className="mb-1 text-[8px] uppercase tracking-[0.13em] text-white/30">
                      Email
                    </p>

                    <a
                      href="mailto:thedrippeddistrict@gmail.com"
                      itemProp="email"
                      className="break-all text-[11px] font-medium text-white/75 transition-colors hover:text-white"
                    >
                      thedrippeddistrict@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Business information */}

        {/* Oversized brand watermark */}
        <div className="overflow-hidden py-12 sm:py-16">
          <p
            aria-hidden="true"
            className="select-none whitespace-nowrap text-center text-[clamp(4rem,15vw,13rem)] font-black uppercase leading-[0.8] tracking-[-0.11em] text-white/[0.055]"
          >
            DRIPPED.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 py-4">
          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-[#1434CB] text-white font-extrabold italic text-[11px] tracking-tighter border border-black/10">
            VISA
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-[#252525] border border-black/10">
            <svg
              className="w-6 h-4"
              viewBox="0 0 36 24"
              fill="none"
            >
              <circle
                cx="13"
                cy="12"
                r="7.5"
                fill="#EB001B"
              />
              <circle
                cx="23"
                cy="12"
                r="7.5"
                fill="#F79E1B"
                fill-opacity="0.9"
              />
            </svg>
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-white border border-neutral-200">
            <svg
              className="w-6 h-4"
              viewBox="0 0 36 24"
              fill="none"
            >
              <circle
                cx="13"
                cy="12"
                r="7.5"
                fill="#EB001B"
              />
              <circle
                cx="23"
                cy="12"
                r="7.5"
                fill="#00A2E5"
                fill-opacity="0.9"
              />
            </svg>
          </span>

          <span className="inline-flex flex-col items-center justify-center w-11 h-7 rounded bg-[#006FCF] text-white font-black text-[8px] leading-[1.05] tracking-tight border border-black/10">
            <span>AM</span>
            <span>EX</span>
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-white text-black font-semibold text-[10px] tracking-tight border border-neutral-300">
             Pay
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-white text-neutral-700 font-semibold text-[10px] tracking-tight border border-neutral-200">
            <span className="text-[#4285F4] font-bold mr-0.5">
              G
            </span>
            Pay
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-white font-extrabold italic text-[9.5px] tracking-tight border border-neutral-200">
            <span className="text-[#003087]">
              Pay
            </span>
            <span className="text-[#0079C1]">
              Pal
            </span>
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-[#FFB3C7] text-black font-extrabold text-[9.5px] tracking-tight border border-black/5">
            Klarna.
          </span>

          <span className="inline-flex items-center justify-center w-11 h-7 rounded bg-[#5A31F4] text-white font-bold text-[10px] tracking-tight border border-black/10">
            shop
          </span>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-5 border-t border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/35">
            © {currentYear} {brandName}. ALL
            RIGHTS RESERVED.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            {/* <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-white/35">
              DESIGNED BY{" "}
              <Link
                href="https://bin-zaheer.vercel.app"
                className="group inline-flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.16em] transition-colors hover:text-[#e8e8e8]"
              >
                BIN-ZAHEER.
              </Link>
            </span> */}

            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.16em] transition-colors hover:text-[#e8e8e8]"
            >
              BACK TO TOP
              <ArrowRight
                size={13}
                className="-rotate-45 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
