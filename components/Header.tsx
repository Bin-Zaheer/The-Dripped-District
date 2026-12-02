"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  LoaderCircle,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { ShopifyCartTrigger } from "./ShopifyCartProvider";

type MegaMenuColumn = {
  heading: string;
  links: { label: string; href: string }[];
};

type NavItem = {
  label: string;
  href: string;
  hasIcon?: boolean;
  isSale?: boolean;
  megaMenu?: {
    columns: MegaMenuColumn[];
    featured: {
      title: string;
      subtitle: string;
      href: string;
      tag: string;
    };
  };
};

type SearchProduct = {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  availableForSale: boolean;
  featuredImage: {
    url: string;
    altText: string | null;
  } | null;
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
};

type SearchResponse = {
  products?: SearchProduct[];
  error?: string;
};

type HeaderCustomer = {
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  imageUrl: string | null;
};

type AccountResponse = {
  authenticated?: boolean;
  customer?: HeaderCustomer;
};

const navItems: NavItem[] = [
  {
    label: "LATEST ARRIVALS",
    href: "/latest-arrivals",
  },
  // {
  //   label: "BRANDS",
  //   href: "/brands",
  //   megaMenu: {
  //     columns: [
  //       {
  //         heading: "FEATURED BRANDS",
  //         links: [
  //           {
  //             label: "Nike",
  //             href: "/brands/nike",
  //           },
  //           {
  //             label: "Jordan",
  //             href: "/brands/jordan",
  //           },
  //           {
  //             label: "Yeezy",
  //             href: "/brands/yeezy",
  //           },
  //           {
  //             label: "New Balance",
  //             href: "/brands/new-balance",
  //           },
  //           {
  //             label: "Asics",
  //             href: "/brands/asics",
  //           },
  //         ],
  //       },
  //       {
  //         heading: "LUXURY & STREETWEAR",
  //         links: [
  //           {
  //             label: "Trapstar",
  //             href: "/brands/trapstar",
  //           },
  //           {
  //             label: "Corteiz",
  //             href: "/brands/corteiz",
  //           },
  //           {
  //             label: "Represent",
  //             href: "/brands/represent",
  //           },
  //           {
  //             label: "Essentials",
  //             href: "/brands/essentials",
  //           },
  //           {
  //             label: "Stussy",
  //             href: "/brands/stussy",
  //           },
  //         ],
  //       },
  //     ],
  //     featured: {
  //       title: "A–Z BRAND DIRECTORY",
  //       subtitle:
  //         "Explore curated luxury and streetwear labels.",
  //       href: "/brands",
  //       tag: "DISCOVER",
  //     },
  //   },
  // },
  {
    label: "Collections",
    href: "/collections",
    megaMenu: {
      columns: [
        {
          heading: "TOPS & OUTERWEAR",
          links: [
            {
              label: "Hoodies & Sweatshirts",
              href: "/collections/hoodies-sweaters",
            },
            {
              label: "T-Shirts / Polos",
              href: "/collections/t-shirts-polos",
            },
            {
              label: "Jackets",
              href: "/collections/jackets",
            },
            // {
            //   label: "Shorts",
            //   href: "/collections/shorts",
            // },
            {
              label: "Streetwear",
              href: "/collections/streetwear",
            },
            {
              label: "Sets",
              href: "/collections/sets",
            },
          ],
        },
        // {
        //   heading: "BOTTOMS",
        //   links: [
        //     {
        //       label: "Cargo Pants",
        //       href: "/clothing/cargos",
        //     },
        //     {
        //       label: "Joggers",
        //       href: "/clothing/joggers",
        //     },
        //     {
        //       label: "Denim & Jeans",
        //       href: "/clothing/denim",
        //     },
        //     {
        //       label: "Shorts",
        //       href: "/clothing/shorts",
        //     },
        //   ],
        // },
      ],
      featured: {
        title: "NEW SEASON APPAREL",
        subtitle:
          "Explore the latest streetwear and everyday essentials.",
        href: "/collections",
        tag: "NEW IN",
      },
    },
  },
  // { label: "ACTIVEWEAR", href: "/activewear" },
  {
    label: "FOOTWEAR",
    href: "/collections/footwear",
    // megaMenu: {
    //   columns: [
    //     {
    //       heading: "SILHOUETTES",
    //       links: [
    //         {
    //           label: "Air Jordan 1",
    //           href: "/footwear/air-jordan-1",
    //         },
    //         {
    //           label: "Air Jordan 4",
    //           href: "/footwear/air-jordan-4",
    //         },
    //         {
    //           label: "Nike Dunk",
    //           href: "/footwear/nike-dunk",
    //         },
    //         {
    //           label: "New Balance 9060",
    //           href: "/footwear/nb-9060",
    //         },
    //       ],
    //     },
    //     {
    //       heading: "CATEGORIES",
    //       links: [
    //         {
    //           label: "High-Top Trainers",
    //           href: "/footwear/high-tops",
    //         },
    //         {
    //           label: "Low-Top Trainers",
    //           href: "/footwear/low-tops",
    //         },
    //         {
    //           label: "Slides & Sandals",
    //           href: "/footwear/slides",
    //         },
    //         {
    //           label: "Kids Footwear",
    //           href: "/footwear/kids",
    //         },
    //       ],
    //     },
    //   ],
    //   featured: {
    //     title: "THE FOOTWEAR EDIT",
    //     subtitle:
    //       "Explore standout pairs and everyday rotation staples.",
    //     href: "/footwear",
    //     tag: "EXPLORE",
    //   },
    // },
  },
  // { label: "ACCESSORIES", href: "/accessories" },
  // { label: "FEATURES", href: "/features" },
  // {
  //   label: "PRELOVED",
  //   href: "/preloved",
  //   hasIcon: true,
  // },
  // {
  //   label: "SELL WITH US",
  //   href: "/sell-with-us",
  // },
  {
    label: "SALE",
    href: "/sale",
    isSale: true,
  },
];

function formatMoney(value: {
  amount: string;
  currencyCode: string;
}) {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: value.currencyCode,
      maximumFractionDigits: 2,
    }).format(Number(value.amount));
  } catch {
    return `${value.amount} ${value.currencyCode}`;
  }
}

export default function Header() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] =
    useState("");
  const [searchFocused, setSearchFocused] =
    useState(false);
  const [searchResults, setSearchResults] =
    useState<SearchProduct[]>([]);
  const [searchLoading, setSearchLoading] =
    useState(false);
  const [searchError, setSearchError] = useState<
    string | null
  >(null);
  const [activeMenu, setActiveMenu] = useState<
    string | null
  >(null);
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const accountMenuRef =
    useRef<HTMLDivElement>(null);
  const [accountCustomer, setAccountCustomer] =
    useState<HeaderCustomer | null>(null);
  const [
    accountStatusChecked,
    setAccountStatusChecked,
  ] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] =
    useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCustomerSession() {
      try {
        const response = await fetch(
          "/api/auth/shopify/status",
          {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          setAccountCustomer(null);
          return;
        }

        const payload =
          (await response.json()) as AccountResponse;
        setAccountCustomer(
          payload.authenticated &&
            payload.customer
            ? payload.customer
            : null,
        );
      } catch {
        if (!controller.signal.aborted)
          setAccountCustomer(null);
      } finally {
        if (!controller.signal.aborted)
          setAccountStatusChecked(true);
      }
    }

    void loadCustomerSession();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!searchFocused || query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const response = await fetch(
          `/api/shopify/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const payload =
          (await response.json()) as SearchResponse;
        if (!response.ok) {
          throw new Error(
            payload.error ||
              "Product search is unavailable.",
          );
        }
        setSearchResults(
          Array.isArray(payload.products)
            ? payload.products
            : [],
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        setSearchResults([]);
        setSearchError(
          error instanceof Error
            ? error.message
            : "Unable to search products.",
        );
      } finally {
        if (!controller.signal.aborted)
          setSearchLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, searchFocused]);

  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent,
    ) {
      if (
        searchRef.current &&
        !searchRef.current.contains(
          event.target as Node,
        )
      ) {
        setSearchFocused(false);
      }
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(
          event.target as Node,
        )
      ) {
        setAccountMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSearchFocused(false);
        setActiveMenu(null);
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    );
    document.addEventListener(
      "keydown",
      handleEscape,
    );
    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, []);

  const currentMegaMenu = useMemo(
    () =>
      navItems.find(
        (item) => item.label === activeMenu,
      )?.megaMenu,
    [activeMenu],
  );

  const submitSearch = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query.length < 2) return;
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(
      `/search?q=${encodeURIComponent(query)}`,
    );
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setActiveMenu(null);
    setSearchFocused(false);
  };

  const showSearchDropdown =
    searchFocused &&
    searchQuery.trim().length >= 2;

  const submitSearchFromButton = () => {
    const query = searchQuery.trim();
    if (query.length < 2) return;
    setSearchFocused(false);
    router.push(
      `/search?q=${encodeURIComponent(query)}`,
    );
  };

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-black/15 bg-white text-black"
      onMouseLeave={() => setActiveMenu(null)}
    >
      {/* Top line: a restrained brand signature, not a copied announcement bar. */}
      <div className="hidden border-b border-black/10 md:block">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-2.5 text-[8px] font-bold uppercase tracking-[0.23em] text-black/45 lg:px-10">
          <span>
            Independent streetwear / everyday
            rotation
          </span>
          <span>
            THE DRIPPED DISTRICT — EST. 2026
          </span>
          {/* <Link
            href="/contact"
            className="transition-colors hover:text-black"
          >
            Need help? Get in touch
          </Link> */}
        </div>
      </div>

      {/* Main header. Equal side columns keep the wordmark mathematically centred. */}
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="grid min-h-[78px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 md:min-h-[96px]">
          {/* Left: mobile menu / desktop live Shopify search */}
          <div className="flex min-w-0 items-center justify-start">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(
                  (open) => !open,
                );
                setActiveMenu(null);
              }}
              className="-ml-2 flex h-10 w-10 items-center justify-center transition-colors hover:bg-black hover:text-white lg:hidden"
              aria-label={
                mobileMenuOpen
                  ? "Close menu"
                  : "Open menu"
              }
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X size={21} />
              ) : (
                <Menu size={21} />
              )}
            </button>

            <div
              ref={searchRef}
              className="relative hidden w-full max-w-[310px] lg:block"
            >
              <form
                onSubmit={submitSearch}
                className="flex items-center gap-3 border-b border-black/50 pb-2 transition-colors focus-within:border-black"
              >
                <Search
                  size={17}
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() =>
                    setSearchFocused(true)
                  }
                  onChange={(event) =>
                    setSearchQuery(
                      event.target.value,
                    )
                  }
                  placeholder="Search the collection"
                  aria-label="Search Shopify products"
                  className="min-w-0 flex-1 bg-transparent text-[11px] font-medium tracking-[0.04em] outline-none placeholder:text-black/40"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                    aria-label="Clear search"
                    className="text-black/45 transition-colors hover:text-black"
                  >
                    <X size={14} />
                  </button>
                )}
              </form>

              {showSearchDropdown && (
                <div className="absolute left-0 top-full z-[80] mt-3 w-[min(440px,calc(100vw-32px))] border border-black/15 bg-white shadow-[0_20px_55px_rgba(0,0,0,0.16)]">
                  <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.22em] text-black/45">
                        Shopify product search
                      </p>
                      <p className="mt-1 text-[11px] font-bold">
                        Results for “
                        {searchQuery.trim()}”
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSearchFocused(false)
                      }
                      aria-label="Close search results"
                      className="flex h-8 w-8 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {searchLoading ? (
                    <div className="flex items-center justify-center gap-3 px-5 py-9 text-[9px] font-bold uppercase tracking-[0.18em] text-black/50">
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />{" "}
                      Searching products
                    </div>
                  ) : searchError ? (
                    <p className="px-5 py-7 text-center text-[11px] text-black/60">
                      {searchError}
                    </p>
                  ) : searchResults.length > 0 ? (
                    <>
                      <ul className="divide-y divide-black/10">
                        {searchResults
                          .slice(0, 6)
                          .map((product) => (
                            <li key={product.id}>
                              <Link
                                href={`/products/${product.handle}`}
                                onClick={() =>
                                  setSearchFocused(
                                    false,
                                  )
                                }
                                className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-black/[0.035]"
                              >
                                <div className="h-[66px] w-[55px] shrink-0 overflow-hidden border border-black/10 bg-white">
                                  {product.featuredImage ? (
                                    <img
                                      src={
                                        product
                                          .featuredImage
                                          .url
                                      }
                                      alt={
                                        product
                                          .featuredImage
                                          .altText ||
                                        product.title
                                      }
                                      className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-[7px] font-bold uppercase text-black/35">
                                      No image
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[8px] font-black uppercase tracking-[0.16em] text-black/40">
                                    {product.vendor ||
                                      "The Dripped District"}
                                  </p>
                                  <p className="mt-1 line-clamp-2 text-[11px] font-bold leading-4 transition-opacity group-hover:opacity-55">
                                    {
                                      product.title
                                    }
                                  </p>
                                  <p className="mt-1 text-[10px] font-semibold">
                                    {formatMoney(
                                      product
                                        .priceRange
                                        .minVariantPrice,
                                    )}
                                  </p>
                                </div>
                                <ArrowUpRight
                                  size={15}
                                  className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
                              </Link>
                            </li>
                          ))}
                      </ul>
                      <button
                        type="button"
                        onClick={
                          submitSearchFromButton
                        }
                        className="flex w-full items-center justify-between border-t border-black bg-black px-4 py-3 text-left text-[9px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-black"
                      >
                        View all search results{" "}
                        <ArrowUpRight size={14} />
                      </button>
                    </>
                  ) : (
                    <p className="px-5 py-8 text-center text-[11px] text-black/50">
                      No products found. Try
                      another search.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Centre logo stays centred regardless of the side content width. */}
          <Link
            href="/"
            aria-label="The Dripped District home"
            className="group justify-self-center text-center leading-none"
          >
            <span className="block whitespace-nowrap text-[15px] font-black uppercase tracking-[0.105em] transition-opacity group-hover:opacity-65 sm:text-[20px] sm:tracking-[0.14em] md:text-[23px]">
              THE DRIPPED
            </span>
            <span className="mt-[5px] block text-[9px] font-bold uppercase tracking-[0.48em] sm:text-[11px] sm:tracking-[0.55em]">
              DISTRICT
            </span>
            <span className="mx-auto mt-2 block h-[2px] w-7 bg-black transition-all duration-300 group-hover:w-12" />
          </Link>

          {/* Right: account and shared Shopify cart */}
          <div className="flex items-center justify-end gap-2 sm:gap-4">
            {!accountStatusChecked ? (
              <div
                aria-hidden="true"
                className="h-10 w-10"
              />
            ) : accountCustomer ? (
              <div
                ref={accountMenuRef}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() =>
                    setAccountMenuOpen(
                      (open) => !open,
                    )
                  }
                  aria-label={`Open account menu for ${accountCustomer.displayName}`}
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  className="group inline-flex h-10 items-center gap-2 border border-transparent px-1.5 text-black transition-colors hover:border-black/15 hover:bg-black/[0.03] sm:px-2"
                >
                  {accountCustomer.imageUrl ? (
                    <img
                      src={
                        accountCustomer.imageUrl
                      }
                      alt=""
                      className="h-8 w-8 rounded-full border border-black/10 object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-[10px] font-black uppercase text-white">
                      {(
                        accountCustomer
                          .firstName?.[0] ||
                        accountCustomer
                          .displayName[0] ||
                        "A"
                      ).toUpperCase()}
                      {(
                        accountCustomer
                          .lastName?.[0] || ""
                      ).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-[110px] truncate text-[9px] font-black uppercase tracking-[0.12em] sm:block">
                    {accountCustomer.firstName ||
                      accountCustomer.displayName.split(
                        " ",
                      )[0] ||
                      "Account"}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`hidden transition-transform sm:block ${accountMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-[95] mt-3 w-[min(280px,calc(100vw-28px))] border border-black/15 bg-white text-black shadow-[0_18px_45px_rgba(0,0,0,0.16)]"
                  >
                    <div className="border-b border-black/10 px-4 py-4">
                      <p className="text-[10px] font-black uppercase tracking-[0.12em]">
                        {
                          accountCustomer.displayName
                        }
                      </p>
                      {accountCustomer.email && (
                        <p className="mt-1 break-all text-[10px] text-black/50">
                          {accountCustomer.email}
                        </p>
                      )}
                      <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.16em] text-black/35">
                        Shopify customer account
                      </p>
                    </div>
                    <Link
                      href="/account"
                      role="menuitem"
                      onClick={() =>
                        setAccountMenuOpen(false)
                      }
                      className="flex items-center justify-between px-4 py-3 text-[9px] font-black uppercase tracking-[0.14em] transition-colors hover:bg-black hover:text-white"
                    >
                      My account{" "}
                      <ArrowUpRight size={13} />
                    </Link>
                    <Link
                      href="/account#orders"
                      role="menuitem"
                      onClick={() =>
                        setAccountMenuOpen(false)
                      }
                      className="flex items-center justify-between border-t border-black/10 px-4 py-3 text-[9px] font-black uppercase tracking-[0.14em] transition-colors hover:bg-black hover:text-white"
                    >
                      My orders{" "}
                      <ArrowUpRight size={13} />
                    </Link>
                    <a
                      href="/api/auth/shopify/logout"
                      role="menuitem"
                      className="flex items-center justify-between border-t border-black/10 px-4 py-3 text-[9px] font-black uppercase tracking-[0.14em] text-black/60 transition-colors hover:bg-black hover:text-white"
                    >
                      Sign out{" "}
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/api/auth/shopify/login?returnTo=%2Faccount"
                aria-label="Login to your Shopify account"
                title="Login to your account"
                className="flex h-10 w-10 items-center justify-center transition-colors hover:bg-black hover:text-white"
              >
                <UserRound
                  size={19}
                  strokeWidth={1.5}
                />
              </Link>
            )}
            <ShopifyCartTrigger className="[&_span:first-child]:h-10 [&_span:first-child]:w-10 [&_span:first-child]:border-0 [&_span:first-child]:transition-colors [&_span:first-child:hover]:bg-black [&_span:first-child:hover]:text-white" />
          </div>
        </div>
      </div>

      {/* Desktop navigation */}
      <nav
        aria-label="Main navigation"
        className="relative hidden border-t border-black/10 lg:block"
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-center gap-5 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:gap-7">
          {navItems.map((item) => {
            const isActive =
              activeMenu === item.label;
            return (
              <div
                key={item.label}
                className="relative shrink-0"
                onMouseEnter={() =>
                  setActiveMenu(
                    item.megaMenu
                      ? item.label
                      : null,
                  )
                }
              >
                <Link
                  href={item.href}
                  aria-haspopup={
                    item.megaMenu
                      ? "true"
                      : undefined
                  }
                  aria-expanded={
                    item.megaMenu
                      ? isActive
                      : undefined
                  }
                  className={`group flex items-center gap-1.5 py-[17px] text-[9px] font-black uppercase tracking-[0.13em] transition-colors xl:text-[10px] ${
                    item.isSale
                      ? "text-black underline decoration-1 underline-offset-4"
                      : "text-black/75 hover:text-black"
                  }`}
                >
                  {item.label}
                  {item.hasIcon && (
                    <ArrowUpRight size={11} />
                  )}
                  {item.megaMenu && (
                    <ChevronDown
                      size={12}
                      className={`transition-transform duration-200 ${isActive ? "rotate-180" : ""}`}
                    />
                  )}
                </Link>
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-black transition-all duration-300 ${isActive ? "w-full" : "w-0 group-hover:w-full"}`}
                />
              </div>
            );
          })}
        </div>

        {currentMegaMenu && (
          <div className="absolute left-1/2 top-full z-[70] w-screen max-w-[1600px] -translate-x-1/2 border-y border-black/15 bg-white shadow-[0_24px_55px_rgba(0,0,0,0.12)]">
            <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_1fr_1.15fr] gap-12 px-10 py-10 xl:px-14">
              {currentMegaMenu.columns.map(
                (column, index) => (
                  <div
                    key={column.heading}
                    className={
                      index > 0
                        ? "border-l border-black/10 pl-10"
                        : ""
                    }
                  >
                    <h3 className="mb-6 text-[9px] font-black uppercase tracking-[0.22em] text-black/40">
                      {column.heading}
                    </h3>
                    <ul className="space-y-4">
                      {column.links.map(
                        (link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() =>
                                setActiveMenu(
                                  null,
                                )
                              }
                              className="group inline-flex items-center gap-2 text-[13px] font-semibold transition-transform duration-200 hover:translate-x-1"
                            >
                              {link.label}
                              <ArrowUpRight
                                size={12}
                                className="opacity-0 transition-opacity group-hover:opacity-100"
                              />
                            </Link>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                ),
              )}
              <Link
                href={
                  currentMegaMenu.featured.href
                }
                onClick={() =>
                  setActiveMenu(null)
                }
                className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden bg-black p-7 text-white transition-colors hover:bg-[#202020]"
              >
                <span className="text-[8px] font-black uppercase tracking-[0.25em] text-white/50">
                  {currentMegaMenu.featured.tag} /
                  THE DRIPPED DISTRICT
                </span>
                <div>
                  <h3 className="max-w-[300px] text-[31px] font-black uppercase leading-[0.92] tracking-[-0.065em]">
                    {
                      currentMegaMenu.featured
                        .title
                    }
                  </h3>
                  <p className="mt-4 max-w-[280px] text-[10px] leading-5 text-white/55">
                    {
                      currentMegaMenu.featured
                        .subtitle
                    }
                  </p>
                  <span className="mt-6 inline-flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.18em]">
                    Explore the edit{" "}
                    <ArrowUpRight
                      size={15}
                      className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-12 -right-5 text-[130px] font-black leading-none tracking-[-0.12em] text-white/[0.045]"
                >
                  TDD
                </span>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-black/15 bg-white lg:hidden">
          <div className="max-h-[calc(100dvh-78px)] overflow-y-auto px-5 py-5">
            <form
              onSubmit={submitSearch}
              className="mb-5 flex items-center gap-3 border-b border-black pb-3"
            >
              <Search size={17} />
              <input
                type="text"
                value={searchQuery}
                onFocus={() =>
                  setSearchFocused(true)
                }
                onChange={(event) =>
                  setSearchQuery(
                    event.target.value,
                  )
                }
                placeholder="Search Shopify products"
                aria-label="Search products"
                className="w-full bg-transparent text-[12px] outline-none placeholder:text-black/40"
              />
              {searchLoading && (
                <LoaderCircle
                  size={15}
                  className="animate-spin"
                />
              )}
              <button
                type="submit"
                aria-label="Submit search"
                className="text-[9px] font-black uppercase tracking-[0.15em]"
              >
                Go
              </button>
            </form>

            {showSearchDropdown && (
              <div className="mb-6 border border-black/15">
                {searchLoading ? (
                  <p className="px-4 py-4 text-[10px] text-black/50">
                    Searching Shopify products…
                  </p>
                ) : searchError ? (
                  <p className="px-4 py-4 text-[10px] text-black/60">
                    {searchError}
                  </p>
                ) : searchResults.length ? (
                  searchResults
                    .slice(0, 4)
                    .map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.handle}`}
                        onClick={closeMobileMenu}
                        className="flex items-center gap-3 border-b border-black/10 px-3 py-3 last:border-b-0"
                      >
                        <div className="h-12 w-10 shrink-0 border border-black/10">
                          {product.featuredImage && (
                            <img
                              src={
                                product
                                  .featuredImage
                                  .url
                              }
                              alt={
                                product
                                  .featuredImage
                                  .altText ||
                                product.title
                              }
                              className="h-full w-full object-contain"
                            />
                          )}
                        </div>
                        <span className="min-w-0 flex-1 text-[10px] font-bold leading-4">
                          {product.title}
                        </span>
                        <ArrowUpRight size={13} />
                      </Link>
                    ))
                ) : (
                  <p className="px-4 py-4 text-[10px] text-black/50">
                    No matching products found.
                  </p>
                )}
              </div>
            )}

            <div className="divide-y divide-black/10">
              {navItems.map((item) => {
                const isExpanded =
                  activeMenu === item.label;
                return (
                  <div
                    key={item.label}
                    className="py-1"
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={closeMobileMenu}
                        className={`flex-1 py-3 text-[11px] font-black uppercase tracking-[0.13em] ${item.isSale ? "underline underline-offset-4" : ""}`}
                      >
                        {item.label}
                      </Link>
                      {item.megaMenu && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenu(
                              isExpanded
                                ? null
                                : item.label,
                            )
                          }
                          aria-label={`Toggle ${item.label} submenu`}
                          aria-expanded={
                            isExpanded
                          }
                          className="flex h-10 w-10 items-center justify-center"
                        >
                          <ChevronDown
                            size={15}
                            className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          />
                        </button>
                      )}
                    </div>
                    {item.megaMenu &&
                      isExpanded && (
                        <div className="grid grid-cols-2 gap-6 pb-5 pl-3">
                          {item.megaMenu.columns.map(
                            (column) => (
                              <div
                                key={
                                  column.heading
                                }
                              >
                                <h4 className="mb-3 text-[8px] font-black uppercase tracking-[0.18em] text-black/40">
                                  {column.heading}
                                </h4>
                                <ul className="space-y-3">
                                  {column.links.map(
                                    (link) => (
                                      <li
                                        key={
                                          link.href
                                        }
                                      >
                                        <Link
                                          href={
                                            link.href
                                          }
                                          onClick={
                                            closeMobileMenu
                                          }
                                          className="block text-[11px] font-medium text-black/70"
                                        >
                                          {
                                            link.label
                                          }
                                        </Link>
                                      </li>
                                    ),
                                  )}
                                </ul>
                              </div>
                            ),
                          )}
                          <Link
                            href={
                              item.megaMenu
                                .featured.href
                            }
                            onClick={
                              closeMobileMenu
                            }
                            className="col-span-2 bg-black p-4 text-white"
                          >
                            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/50">
                              {
                                item.megaMenu
                                  .featured.tag
                              }
                            </span>
                            <span className="mt-2 block text-[16px] font-black uppercase tracking-[-0.04em]">
                              {
                                item.megaMenu
                                  .featured.title
                              }
                            </span>
                            <span className="mt-1 block text-[10px] text-white/60">
                              {
                                item.megaMenu
                                  .featured
                                  .subtitle
                              }
                            </span>
                          </Link>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
