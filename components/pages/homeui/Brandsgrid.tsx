"use client";

import React from "react";
import Link from "next/link";

interface BrandItem {
  name: string;
  href: string;
  logo: React.ReactNode;
}

const brands: BrandItem[] = [
  // ROW 1
  {
    name: "Nike",
    href: "/brands/nike",
    logo: (
      <svg
        viewBox="0 0 120 48"
        className="h-7   w-auto fill-current"
      >
        <path d="M35.8 33.4c-3.4 1.4-6.3 2.1-8.8 2.1-3.6 0-6.1-1.3-7.4-3.8-1.2-2.2-1.1-5.4.3-9.3 1-2.8 2.6-5.7 4.7-8.7-1.1 2.5-1.6 4.7-1.5 6.5.2 2.7 1.7 4.3 4.5 4.7 2.2.3 5.2-.3 9-1.7L98 6.8 35.8 33.4z" />
        <text
          x="41"
          y="21"
          fontFamily="Arial Black, Impact, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="11.5"
          letterSpacing="-0.5"
        >
          NIKE
        </text>
      </svg>
    ),
  },
  {
    name: "Jordan",
    href: "/brands/jordan",
    logo: (
      <svg
        viewBox="0 0 64 64"
        className="h-9 w-auto fill-current"
      >
        <circle cx="29" cy="11" r="2.2" />
        <path d="M32.5 14.5c-.8-.6-2-.4-2.8.3l-4.6 4.2-6.2-5.4c-.6-.5-1.5-.4-2 .2-.4.5-.4 1.3.1 1.8l6.8 6.4-2.1 6.8-7.4 12.2c-.5.8-.2 1.8.6 2.3.8.5 1.8.2 2.3-.6l6.8-10.4 4.1 3.2 6.8 9.2c.6.8 1.7.9 2.4.3.7-.6.8-1.6.3-2.4l-6.4-9.5-3.4-3.4 2.3-6.6 5.4-3.6c.7-.5.9-1.4.4-2.1l-3.4-3.1z" />
        <circle cx="15" cy="12" r="2.4" />
      </svg>
    ),
  },
  {
    name: "Yeezy",
    href: "/brands/yeezy",
    logo: (
      <span className="font-sans text-[14px] font-extrabold tracking-[0.22em] uppercase">
        YEEZY
      </span>
    ),
  },
  {
    name: "Adidas",
    href: "/brands/adidas",
    logo: (
      <svg
        viewBox="0 0 90 54"
        className="h-8 w-auto fill-current"
      >
        <polygon points="44,10 51,10 64,32 57,32" />
        <polygon points="34,17 41,17 50,32 43,32" />
        <polygon points="24,24 31,24 36,32 29,32" />
        <text
          x="45"
          y="45"
          textAnchor="middle"
          fontFamily="Helvetica, Arial, sans-serif"
          fontWeight="800"
          fontSize="11.5"
          letterSpacing="-0.3"
        >
          adidas
        </text>
      </svg>
    ),
  },
  {
    name: "Off-White",
    href: "/brands/off-white",
    logo: (
      <span className="font-sans text-[13px] font-bold tracking-[-0.02em]">
        Off-White
        <sup className="text-[7px] font-bold ml-0.5">
          TM
        </sup>
      </span>
    ),
  },
  {
    name: "New Balance",
    href: "/brands/new-balance",
    logo: (
      <svg
        viewBox="0 0 96 46"
        className="h-7 w-auto fill-current"
      >
        <path d="M18 33l5-19h7l3 10 3-10h6l-5 19h-6l-3-10-3 10h-7z" />
        <path d="M44 14h15c4 0 6 2 5 5-.5 2-2 3.3-4 3.8 2.2.5 3.3 2.1 2.7 4.4-.9 3.6-4.2 5.8-8.8 5.8H39l5-19zm7 7.5h4.5c1.5 0 2.5-.6 2.8-1.7.3-1.1-.4-1.7-1.9-1.7H52l-1 3.4zm-1.8 7.4h5c1.7 0 2.9-.7 3.2-1.9.3-1.2-.5-1.9-2.2-1.9h-5l-1 3.8z" />
        <line
          x1="12"
          y1="18"
          x2="26"
          y2="18"
          stroke="white"
          strokeWidth="1.4"
        />
        <line
          x1="10"
          y1="23"
          x2="24"
          y2="23"
          stroke="white"
          strokeWidth="1.4"
        />
        <line
          x1="8"
          y1="28"
          x2="22"
          y2="28"
          stroke="white"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    name: "Asics",
    href: "/brands/asics",
    logo: (
      <div className="flex items-center gap-1">
        <svg
          viewBox="0 0 28 28"
          className="h-5 w-5 fill-none stroke-current"
          strokeWidth="2.6"
        >
          <path d="M21 10c-2-3.5-6.5-4.5-10.5-2-4 2.5-5.5 7.5-3.5 11 2 3.2 6.5 3.8 10.5 1.2 3-2 4.5-5.5 3.5-10.2z" />
          <path d="M13 15c2.5-1.5 5.5-1.5 8 0" />
        </svg>
        <span className="font-sans italic font-extrabold text-[15px] tracking-tight lowercase">
          asics
        </span>
      </div>
    ),
  },
  {
    name: "UGG",
    href: "/brands/ugg",
    logo: (
      <div className="flex flex-col items-center leading-none">
        <span className="font-serif font-black text-[18px] tracking-[0.04em]">
          UGG
        </span>
        <span className="text-[6.5px] tracking-[0.26em] uppercase mt-0.5 text-neutral-700">
          australia
        </span>
      </div>
    ),
  },

  // ROW 2
  {
    name: "Supreme",
    href: "/brands/supreme",
    logo: (
      <span className="bg-black text-white font-sans italic font-black text-[13px] tracking-tight px-2.5 py-1 inline-block">
        Supreme
      </span>
    ),
  },
  {
    name: "Chrome Hearts",
    href: "/brands/chrome-hearts",
    logo: (
      <svg
        viewBox="0 0 64 64"
        className="h-10 w-10 stroke-current fill-none"
        strokeWidth="1.4"
      >
        <circle
          cx="32"
          cy="32"
          r="22"
          strokeDasharray="3 2"
        />
        <circle cx="32" cy="32" r="16" />
        <path
          d="M32 14v36M14 32h36"
          strokeWidth="3.2"
        />
        <path
          d="M28 16h8M28 48h8M16 28v8M48 28v8"
          strokeWidth="2"
        />
        <circle
          cx="32"
          cy="32"
          r="4.5"
          fill="white"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    name: "Corteiz",
    href: "/brands/corteiz",
    logo: (
      <div className="flex flex-col items-center leading-none">
        <span className="text-[7px] font-black tracking-[0.18em] uppercase">
          CORTEIZ
        </span>
        <div className="my-0.5 w-14 h-4 rounded-full border border-black flex items-center justify-center bg-neutral-900 text-white">
          <span className="text-[5.5px] tracking-widest font-bold">
            ALCATRAZ
          </span>
        </div>
        <span className="text-[5.5px] font-bold tracking-[0.14em] uppercase">
          RULES THE WORLD
        </span>
      </div>
    ),
  },
  {
    name: "On Running",
    href: "/brands/on",
    logo: (
      <svg
        viewBox="0 0 48 64"
        className="h-9 w-auto stroke-current fill-none"
        strokeWidth="4.2"
      >
        <circle cx="24" cy="21" r="9.5" />
        <line
          x1="33.5"
          y1="10"
          x2="33.5"
          y2="23"
        />
        <path d="M15 52V41a9 9 0 0118 0v11" />
      </svg>
    ),
  },
  {
    name: "Broken Planet",
    href: "/brands/broken-planet",
    logo: (
      <div className="flex flex-col items-center leading-[0.95] italic font-black text-[12.5px] tracking-tight lowercase">
        <span>broken</span>
        <span>planet</span>
      </div>
    ),
  },
  {
    name: "Louis Vuitton",
    href: "/brands/louis-vuitton",
    logo: (
      <span className="font-serif text-[25px] font-normal tracking-[-0.14em] italic">
        LV
      </span>
    ),
  },
  {
    name: "Dior",
    href: "/brands/dior",
    logo: (
      <span className="font-serif text-[21px] font-normal tracking-[0.02em]">
        Dior
      </span>
    ),
  },
  {
    name: "Loro Piana",
    href: "/brands/loro-piana",
    logo: (
      <div className="flex items-center gap-1.5">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 stroke-current fill-none"
          strokeWidth="1.3"
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v16M4 12h16M7 7l10 10M17 7L7 17" />
        </svg>
        <span className="font-serif italic text-[13px] tracking-tight">
          Loro Piana
        </span>
      </div>
    ),
  },

  // ROW 3
  {
    name: "Reef",
    href: "/brands/reef",
    logo: (
      <div className="flex flex-col items-center leading-none">
        <svg
          viewBox="0 0 36 24"
          className="h-5 w-auto stroke-current fill-none mb-1"
          strokeWidth="1.4"
        >
          <path d="M8 18h20l2-9-6 4-6-7-6 7-6-4 2 9z" />
          <line x1="10" y1="21" x2="26" y2="21" />
        </svg>
        <span className="font-serif text-[9px] font-semibold tracking-[0.26em] uppercase">
          REEF
        </span>
      </div>
    ),
  },
  {
    name: "Gallery Dept.",
    href: "/brands/gallery-dept",
    logo: (
      <div className="flex flex-col items-center leading-[1.05] font-sans font-extrabold text-[11px] tracking-[0.06em] uppercase">
        <span>GALLERY</span>
        <span>DEPT.</span>
      </div>
    ),
  },
  {
    name: "Casablanca",
    href: "/brands/casablanca",
    logo: (
      <div className="flex flex-col items-center leading-[0.95] font-serif text-[12px] tracking-[0.08em] uppercase">
        <span>CASA</span>
        <span>BLANCA</span>
      </div>
    ),
  },
  {
    name: "Amiri",
    href: "/brands/amiri",
    logo: (
      <span className="font-serif text-[16px] font-normal tracking-[0.18em] uppercase">
        AMIRI
      </span>
    ),
  },
  {
    name: "Represent",
    href: "/brands/represent",
    logo: (
      <span className="font-sans text-[11.5px] font-extrabold tracking-[0.14em] uppercase">
        REPRESENT
      </span>
    ),
  },
  {
    name: "Dita",
    href: "/brands/dita",
    logo: (
      <span className="font-serif text-[16px] font-black tracking-[0.22em] uppercase">
        DITA
      </span>
    ),
  },
  {
    name: "Hermès",
    href: "/brands/hermes",
    logo: (
      <div className="flex flex-col items-center leading-none">
        <svg
          viewBox="0 0 48 20"
          className="h-4 w-auto stroke-current fill-none mb-1"
          strokeWidth="1.3"
        >
          <rect
            x="8"
            y="6"
            width="14"
            height="8"
            rx="1"
          />
          <circle cx="11" cy="16" r="2.5" />
          <circle cx="19" cy="16" r="2.5" />
          <path d="M22 12h12l4-5 3 2-2 6h-5" />
        </svg>
        <span className="font-serif text-[10px] font-semibold tracking-[0.2em] uppercase">
          HERMÈS
        </span>
        <span className="text-[5.5px] tracking-[0.28em] uppercase mt-0.5 text-neutral-600">
          PARIS
        </span>
      </div>
    ),
  },
  {
    name: "Cartier",
    href: "/brands/cartier",
    logo: (
      <span className="font-serif italic text-[20px] font-medium tracking-tight">
        Cartier
      </span>
    ),
  },
];

export default function Brandsgrid() {
  return (
    <section className="w-full bg-white py-12 text-neutral-950 sm:py-16 lg:py-5">
      <div className="mx-auto max-w-[1440px] px-4 ">
        {/* SECTION HEADER */}
        <div className="mb-7 flex items-end justify-between border-b border-neutral-200 pb-5 sm:mb-9">
          <div>
            <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.28em] text-neutral-400">
              THE DRIPPED DISTRICT / OUR SELECTION
            </p>

            <h2 className="text-[21px] font-semibold uppercase tracking-[-0.7px] sm:text-[26px]">
              Discover our brands
              <span className="text-neutral-400">
                .
              </span>
            </h2>

            <p className="mt-2 text-[11px] text-neutral-500 sm:text-xs">
              Explore the labels defining
              contemporary style.
            </p>
          </div>

          {/* <Link
            href="/brands"
            className="group hidden items-center gap-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-600 transition-colors hover:text-black sm:inline-flex"
          >
            A–Z DIRECTORY
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link> */}
        </div>

        {/* BRAND COUNT */}
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-neutral-400">
            BRAND DIRECTORY
          </span>

          <span className="text-[9px] tracking-wider text-neutral-400">
            {brands.length} BRANDS
          </span>
        </div>

        {/* PREMIUM BRAND GRID */}
        <div className="grid grid-cols-4 gap-px overflow-hidden border border-[#e9e7e2] bg-[#e9e7e2] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {brands.map((brand) => (
            <Link
              key={brand.name}
              href={""}
              title={`Explore ${brand.name}`}
              aria-label={`Explore ${brand.name}`}
              className="group relative flex min-h-[125px] flex-col items-center justify-center gap-3 overflow-hidden bg-white px-3 py-5 transition-colors duration-300 hover:bg-[#faf9f6] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black sm:min-h-[140px] sm:gap-4"
            >
              {/* HOVER BACKGROUND DETAIL */}
              <span className="pointer-events-none absolute inset-x-4 top-0 h-px origin-left scale-x-0 bg-neutral-900 transition-transform duration-500 group-hover:scale-x-100" />

              {/* BRAND LOGO */}
              <div className="flex h-12 w-full items-center justify-center text-neutral-900 transition-transform duration-500 ease-out group-hover:scale-110 [&_svg]:max-h-10 [&_svg]:max-w-[110px] [&_svg]:shrink [&_svg]:overflow-visible">
                {brand.logo}
              </div>

              {/* BRAND NAME */}
              <div className="flex w-full items-center justify-center gap-1.5">
                <span className="truncate text-center text-[9px] font-semibold uppercase tracking-[0.12em] text-neutral-500 transition-colors duration-300 group-hover:text-black sm:text-[11px]">
                  {brand.name}
                </span>

                <span className="hidden text-[9px] text-neutral-400 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 sm:inline">
                  ↗
                </span>
              </div>

              {/* SUBTLE BOTTOM DETAIL */}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-neutral-900 opacity-0 transition-opacity duration-300 group-hover:opacity-10" />
            </Link>
          ))}
        </div>

        {/* MOBILE DIRECTORY LINK */}
        <div className="mt-7 flex justify-center sm:hidden">
          <Link
            href="/brands"
            className="inline-flex items-center gap-3 border border-black px-7 py-3 text-[9px] font-semibold uppercase tracking-[0.17em] transition-colors hover:bg-black hover:text-white"
          >
            VIEW ALL BRANDS
            <span>→</span>
          </Link>
        </div>

        {/* BOTTOM NOTE */}
        <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4">
          <span className="text-[8px] uppercase tracking-[0.16em] text-neutral-400">
            CURATED FOR YOUR ROTATION
          </span>

          <span className="text-[8px] uppercase tracking-[0.16em] text-neutral-400">
            THE DRIPPED DISTRICT
          </span>
        </div>
      </div>
    </section>
  );
}
