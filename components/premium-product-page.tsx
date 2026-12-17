"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import ProductPrice, {
  hasDisplayablePrice,
  isDiscountedPrice,
} from "@/components/ProductPrice";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Minus,
  PackageCheck,
  Plus,
  Ruler,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";

import { FaWhatsapp } from "react-icons/fa";

import type {
  ShopifyProduct,
  ShopifyProductCard,
  ShopifyProductOption,
  ShopifyVariant,
} from "@/lib/shopify";
import { useShopifyCart } from "./ShopifyCartProvider";

type Props = {
  product: ShopifyProduct;
  relatedProducts?: ShopifyProductCard[];
};

type CartResult = {
  cartId: string;
  checkoutUrl: string;
  totalQuantity: number;
};

const STORE_NAME =
  process.env.NEXT_PUBLIC_STORE_NAME ||
  "THE DRIPPED DISTRICT";

function money(value: {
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

function getProductImageAlt(
  product: ShopifyProduct,
  image: { altText: string | null },
  index: number,
) {
  const existing = image.altText?.trim();

  if (
    existing &&
    !/^(image|img|photo|product image)$/i.test(
      existing,
    )
  ) {
    return existing;
  }

  const brand =
    product.vendor &&
    !product.title
      .toLowerCase()
      .includes(product.vendor.toLowerCase())
      ? `${product.vendor} `
      : "";

  return `${brand}${product.title} – ${
    index === 0
      ? "main product image"
      : `product view ${index + 1}`
  }`;
}

const COLOR_SWATCHES: Record<string, string> = {
  black: "#171717",
  blk: "#171717",

  white: "#FFFFFF",
  wht: "#FFFFFF",
  "off white": "#F5F1E8",
  cream: "#F3E9D2",
  ivory: "#FFFFF0",

  grey: "#808080",
  gray: "#808080",
  gry: "#808080",
  "light grey": "#D1D5DB",
  "dark grey": "#4B5563",
  "glacier grey": "#A5A9AE",
  charcoal: "#36454F",
  silver: "#C0C0C0",

  navy: "#172554",
  "navy blue": "#172554",
  blue: "#2563EB",
  "light blue": "#93C5FD",
  "sky blue": "#7DD3FC",
  "royal blue": "#2563EB",

  red: "#DC2626",
  burgundy: "#800020",
  maroon: "#800000",
  pink: "#EC4899",
  blush: "#F4C2C2",

  purple: "#7E22CE",
  lilac: "#C8A2C8",
  lavender: "#B9A0DC",

  green: "#15803D",
  olive: "#6B7132",
  khaki: "#A89F73",
  sage: "#9CAF88",
  mint: "#A7F3D0",

  brown: "#783F24",
  chocolate: "#4B2E24",
  tan: "#D2B48C",
  beige: "#D6C3A5",
  camel: "#C19A6B",
  stone: "#B8AA96",
  taupe: "#8B8178",

  orange: "#EA580C",
  yellow: "#EAB308",
  gold: "#D4AF37",
};

function getColorSwatchStyle(
  value: string,
): CSSProperties {
  const normalised = value
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[()[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Allow manually supplied HEX colours too.
  const hexColours = normalised.match(
    /#[0-9a-f]{3,8}\b/gi,
  );

  if (hexColours?.length) {
    const colours = [...new Set(hexColours)];

    if (colours.length === 1) {
      return {
        backgroundColor: colours[0],
      };
    }

    const stops = colours
      .map((colour, index) => {
        const start =
          (index / colours.length) * 100;
        const end =
          ((index + 1) / colours.length) * 100;

        return `${colour} ${start}% ${end}%`;
      })
      .join(", ");

    return {
      backgroundImage: `linear-gradient(135deg, ${stops})`,
    };
  }

  const keys = Object.keys(COLOR_SWATCHES).sort(
    (a, b) => b.length - a.length,
  );

  const segments = normalised
    .split(/\s*(?:\/|\+|&|\band\b)\s*/i)
    .filter(Boolean);

  const resolveColour = (
    segment: string,
  ): string | undefined => {
    if (COLOR_SWATCHES[segment]) {
      return COLOR_SWATCHES[segment];
    }

    const match = keys.find((key) =>
      segment.includes(key),
    );

    return match
      ? COLOR_SWATCHES[match]
      : undefined;
  };

  let colours = segments
    .map(resolveColour)
    .filter((colour): colour is string =>
      Boolean(colour),
    );

  // Handle names such as "Black Glacier Grey".
  if (colours.length === 0) {
    const matches = keys.filter((key) =>
      normalised.includes(key),
    );

    const filtered = matches.filter(
      (key) =>
        !matches.some(
          (other) =>
            other !== key && other.includes(key),
        ),
    );

    colours = filtered.map(
      (key) => COLOR_SWATCHES[key],
    );
  }

  colours = [...new Set(colours)];

  // Unknown colour: use a neutral striped fallback
  // rather than guessing the product's colour.
  if (colours.length === 0) {
    return {
      backgroundImage:
        "repeating-linear-gradient(135deg, #F3F4F6 0px, #F3F4F6 7px, #D1D5DB 7px, #D1D5DB 14px)",
    };
  }

  if (colours.length === 1) {
    return {
      backgroundColor: colours[0],
    };
  }

  const stops = colours
    .map((colour, index) => {
      const start =
        (index / colours.length) * 100;
      const end =
        ((index + 1) / colours.length) * 100;

      return `${colour} ${start}% ${end}%`;
    })
    .join(", ");

  return {
    backgroundImage: `linear-gradient(135deg, ${stops})`,
  };
}

function optionsFromVariant(
  variant?: ShopifyVariant,
) {
  return Object.fromEntries(
    (variant?.selectedOptions ?? []).map(
      (option) => [option.name, option.value],
    ),
  );
}

function isDefaultOption(
  option: ShopifyProductOption,
) {
  return (
    option.name.toLowerCase() === "title" &&
    option.values.length === 1 &&
    option.values[0] === "Default Title"
  );
}

function findTagValue(
  tags: string[],
  prefix: string,
) {
  const tag = tags.find((item) =>
    item
      .toLowerCase()
      .startsWith(`${prefix.toLowerCase()}:`),
  );
  return tag
    ? tag.slice(tag.indexOf(":") + 1).trim()
    : "";
}

export default function PremiumProductPage({
  product,
  relatedProducts = [],
}: Props) {
  const { addItem, openCart } = useShopifyCart();
  const gallery = useMemo(() => {
    const source = product.images.length
      ? product.images
      : product.featuredImage
        ? [product.featuredImage]
        : [];
    const seen = new Set<string>();
    return source.filter((image) => {
      if (!image.url || seen.has(image.url))
        return false;
      seen.add(image.url);
      return true;
    });
  }, [product.images, product.featuredImage]);

  const visibleOptions = useMemo(
    () =>
      product.options.filter(
        (option) => !isDefaultOption(option),
      ),
    [product.options],
  );

  const colorOption = visibleOptions.find(
    (option) =>
      /colou?r|colourway/i.test(option.name),
  );

  const sizeOption = visibleOptions.find(
    (option) => /size/i.test(option.name),
  );
  // Always keep this variable because the existing
  // selectedVariant and priceVariant logic uses it.
  const firstAvailableVariant =
    product.variants.find(
      (variant) => variant.availableForSale,
    ) ?? product.variants[0];

  // Read a variant selected through the URL.
  const searchParams = useSearchParams();

  const requestedVariantId =
    searchParams.get("variant");

  const urlVariant = product.variants.find(
    (variant) =>
      variant.id === requestedVariantId,
  );

  // Prefer the URL variant, otherwise use available variant.
  const initialVariant =
    urlVariant ?? firstAvailableVariant;

  const initialImageIndex = initialVariant?.image
    ?.url
    ? gallery.findIndex(
        (image) =>
          image.url === initialVariant.image?.url,
      )
    : 0;

  const [activeImage, setActiveImage] = useState(
    initialImageIndex >= 0
      ? initialImageIndex
      : 0,
  );

  const mobileGalleryRef =
    useRef<HTMLDivElement | null>(null);

  const [selectedOptions, setSelectedOptions] =
    useState<Record<string, string>>(() => {
      const options = optionsFromVariant(
        initialVariant,
      );

      // By default, do not preselect a size.
      // An explicitly selected URL variant is preserved.
      if (!urlVariant && sizeOption) {
        delete options[sizeOption.name];
      }

      return options;
    });
  const [quantity, setQuantity] = useState(1);

  const [wishlistValues, setWishlistValues] =
    useState<string[]>([]);

  const [sizeGuideOpen, setSizeGuideOpen] =
    useState(false);

  const [adding, setAdding] = useState(false);

  const [cartError, setCartError] = useState("");

  const selectedVariant =
    product.variants.find((variant) =>
      variant.selectedOptions.every(
        (option) =>
          selectedOptions[option.name] ===
          option.value,
      ),
    ) ??
    (visibleOptions.length === 0
      ? firstAvailableVariant
      : null);

  const priceVariant =
    selectedVariant ?? firstAvailableVariant;
  const salePrice = priceVariant?.price;
  const compareAtPrice =
    priceVariant?.compareAtPrice;
  const hasVisiblePrice =
    hasDisplayablePrice(salePrice);

  const hasDiscount = isDiscountedPrice(
    salePrice,
    compareAtPrice,
  );
  const discount =
    hasDiscount && salePrice && compareAtPrice
      ? Math.round(
          (1 -
            Number(salePrice.amount) /
              Number(compareAtPrice.amount)) *
            100,
        )
      : null;
  const isAvailable = Boolean(
    selectedVariant?.availableForSale,
  );

  const availableStock =
    selectedVariant?.quantityAvailable;

  const hasAllOptionsSelected =
    visibleOptions.every((option) =>
      Boolean(selectedOptions[option.name]),
    );

  const needsSizeSelection = Boolean(
    sizeOption &&
    !selectedOptions[sizeOption.name],
  );

  // Show the quantity warning only when the
  // selected variant actually has available stock.
  const exceedsAvailableStock =
    isAvailable &&
    typeof availableStock === "number" &&
    availableStock > 0 &&
    quantity > availableStock;
  const currentImage =
    gallery[activeImage] ?? null;

  const changeImage = (
    direction: "next" | "previous",
  ) => {
    if (!gallery.length) return;
    setActiveImage((current) =>
      direction === "next"
        ? (current + 1) % gallery.length
        : (current - 1 + gallery.length) %
          gallery.length,
    );
  };

  const goToMobileImage = (index: number) => {
    setActiveImage(index);

    const slider = mobileGalleryRef.current;

    if (!slider || !slider.clientWidth) return;

    slider.scrollTo({
      left: index * slider.clientWidth,
      behavior: "smooth",
    });
  };

  const optionValueAvailable = (
    optionName: string,
    value: string,
  ) => {
    return product.variants.some(
      (variant) =>
        variant.selectedOptions.some(
          (option) =>
            option.name === optionName &&
            option.value === value,
        ) &&
        variant.selectedOptions.every(
          (option) => {
            if (option.name === optionName) {
              return true;
            }

            const currentValue =
              selectedOptions[option.name];

            return (
              !currentValue ||
              currentValue === option.value
            );
          },
        ),
    );
  };
  const updateOption = (
    name: string,
    value: string,
  ) => {
    const compatibleVariants =
      product.variants.filter(
        (variant) =>
          variant.selectedOptions.some(
            (option) =>
              option.name === name &&
              option.value === value,
          ) &&
          variant.selectedOptions.every(
            (option) => {
              if (option.name === name)
                return true;

              const currentValue =
                selectedOptions[option.name];

              return (
                !currentValue ||
                currentValue === option.value
              );
            },
          ),
      );

    const matchingVariant =
      compatibleVariants.find(
        (variant) => variant.availableForSale,
      ) ??
      compatibleVariants[0] ??
      product.variants.find((variant) =>
        variant.selectedOptions.some(
          (option) =>
            option.name === name &&
            option.value === value,
        ),
      );

    const nextSelection = {
      ...selectedOptions,
      [name]: value,
    };

    setSelectedOptions(nextSelection);
    setCartError("");

    // Find the exact Shopify variant for this selection.
    const nextVariant = product.variants.find(
      (variant) =>
        variant.selectedOptions.every(
          (option) =>
            nextSelection[option.name] ===
            option.value,
        ),
    );

    // Keep the selected variant in the URL.
    // This allows direct links to specific sizes and colours.
    const nextParams = new URLSearchParams(
      window.location.search,
    );

    if (nextVariant) {
      nextParams.set("variant", nextVariant.id);
    } else {
      nextParams.delete("variant");
    }

    const query = nextParams.toString();

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${
        query ? `?${query}` : ""
      }${window.location.hash}`,
    );

    // Change to the matching colour image, when available.
    if (
      name === colorOption?.name &&
      matchingVariant?.image?.url
    ) {
      const imageIndex = gallery.findIndex(
        (image) =>
          image.url ===
          matchingVariant.image?.url,
      );

      if (imageIndex >= 0) {
        goToMobileImage(imageIndex);
      }
    }
  };

  const toggleWishlist = (
    optionName: string,
    value: string,
  ) => {
    const key = `${optionName}:${value}`;
    setWishlistValues((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key],
    );
  };

  const variantImageForOption = (
    optionName: string,
    value: string,
  ) => {
    const match =
      product.variants.find(
        (variant) =>
          variant.availableForSale &&
          variant.selectedOptions.some(
            (option) =>
              option.name === optionName &&
              option.value === value,
          ),
      ) ??
      product.variants.find((variant) =>
        variant.selectedOptions.some(
          (option) =>
            option.name === optionName &&
            option.value === value,
        ),
      );
    const image = match?.image ?? null;
    // Shopify variant.image can fall back to the product's featured image.
    // Treat that as no dedicated colour swatch rather than repeating one image.
    if (
      image &&
      product.featuredImage?.url === image.url
    )
      return null;
    return image;
  };

  useEffect(() => {
    const slider = mobileGalleryRef.current;

    if (
      !slider ||
      !slider.clientWidth ||
      activeImage === 0
    ) {
      return;
    }

    slider.scrollTo({
      left: activeImage * slider.clientWidth,
      behavior: "auto",
    });
  }, [activeImage]);

  const addToBag = async () => {
    if (
      !selectedVariant ||
      !hasAllOptionsSelected
    ) {
      setCartError(
        sizeOption &&
          !selectedOptions[sizeOption.name]
          ? "Please select a size first."
          : "Please select all available product options first.",
      );
      return;
    }

    if (!selectedVariant.availableForSale) {
      setCartError(
        "This product option is currently unavailable.",
      );
      return;
    }

    if (
      typeof selectedVariant.quantityAvailable ===
        "number" &&
      selectedVariant.quantityAvailable > 0 &&
      quantity > selectedVariant.quantityAvailable
    ) {
      setCartError(
        `Only ${selectedVariant.quantityAvailable} items are currently available. Please reduce your quantity.`,
      );
      return;
    }

    setAdding(true);
    setCartError("");

    try {
      // Add product to the shared Shopify cart.
      await addItem(selectedVariant.id, quantity);

      // Open the same global side cart used by the header.
      openCart();
    } catch (error) {
      setCartError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setAdding(false);
    }
  };

  const selectedColor = colorOption
    ? (selectedOptions[colorOption.name] ?? "")
    : "";

  const selectedOptionsMessage = Object.entries(
    selectedOptions,
  )
    .filter(
      ([, value]) =>
        value && value !== "Default Title",
    )
    .map(([name, value]) => `${name}: ${value}`)
    .join(", ");

  const whatsappMessage =
    `Hi, I'm interested in ${product.title}` +
    (selectedOptionsMessage
      ? ` (${selectedOptionsMessage})`
      : "") +
    ". Could you please help me with availability or sourcing?";

  const genderTag = product.tags.find((tag) =>
    /^(men|mens|women|womens|unisex)$/i.test(tag),
  );
  const composition =
    findTagValue(product.tags, "composition") ||
    findTagValue(product.tags, "material");
  const fit = findTagValue(product.tags, "fit");

  const specificationRows = [
    {
      label: "Category",
      value: product.productType,
    },
    {
      label: "Manufacturer SKU",
      value: priceVariant?.sku ?? "",
    },
    { label: "Gender", value: genderTag ?? "" },
    { label: "Colourway", value: selectedColor },
    { label: "Brand", value: product.vendor },
    { label: "Composition", value: composition },
    { label: "Fit", value: fit },
  ].filter((item) => item.value);

  const formattedBrand =
    product.vendor || STORE_NAME;

  return (
    <main className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      {/* Breadcrumb */}
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45"
        >
          <Link
            href="/"
            className="shrink-0 transition-colors hover:text-black"
          >
            Home
          </Link>
          <span>/</span>
          <Link
            href="/collections/all"
            className="shrink-0 transition-colors hover:text-black"
          >
            Shop
          </Link>
          <span>/</span>
          <span className="truncate text-black">
            {product.title}
          </span>
        </nav>
        <span className="hidden shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em] text-black/40 sm:block">
          {product.productType || "Product"} /{" "}
          {product.handle}
        </span>
      </div>

      {/* Editorial product layout: image story + sticky product panel */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(380px,0.78fr)] lg:gap-12 lg:px-10 lg:pb-24">
        {/* Product images: one large lead image, then a two-column image story */}
        <div className="min-w-0">
          {/* <div className="mb-3 flex items-center justify-between border-y border-black py-3">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.25em] text-black/45">
                Product archive
              </p>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.13em]">
                {formattedBrand}
              </p>
            </div>
            <span className="text-[9px] font-bold tabular-nums tracking-[0.15em] text-black/45">
              {gallery.length
                ? `${String(activeImage + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`
                : "00 / 00"}
            </span>
          </div> */}

          {/* Mobile Swipeable Product Gallery */}
          <div className="lg:hidden">
            {gallery.length > 0 ? (
              <div
                ref={mobileGalleryRef}
                onScroll={(event) => {
                  const slider =
                    event.currentTarget;

                  if (!slider.clientWidth) return;

                  const nextIndex = Math.round(
                    slider.scrollLeft /
                      slider.clientWidth,
                  );

                  setActiveImage((current) =>
                    current === nextIndex
                      ? current
                      : nextIndex,
                  );
                }}
                className="flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {gallery.map((image, index) => (
                  <div
                    key={`${image.url}-${index}`}
                    className="w-full shrink-0 snap-start"
                  >
                    <div className="group relative aspect-[4/4.55] w-full overflow-hidden border border-black/10 bg-white sm:aspect-[4/4.25]">
                      <span className="absolute left-4 top-4 z-10 text-[8px] font-bold uppercase tracking-[0.2em] text-black/50 sm:left-6 sm:top-6">
                        {String(
                          index + 1,
                        ).padStart(2, "0")}{" "}
                        /{" "}
                        {index === 0
                          ? "Featured view"
                          : "View"}
                      </span>

                      <img
                        src={image.url}
                        alt={
                          image.altText ||
                          `${product.title} view ${index + 1}`
                        }
                        loading={
                          index === 0
                            ? "eager"
                            : "lazy"
                        }
                        fetchPriority={
                          index === 0
                            ? "high"
                            : undefined
                        }
                        className="h-full w-full object-contain p-5 transition-transform duration-700 ease-out group-hover:scale-[1.025] sm:p-9"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex aspect-[4/4.55] items-center justify-center border border-black/10 text-[9px] font-bold uppercase tracking-[0.2em] text-black/35">
                Product image unavailable
              </div>
            )}

            {/* Slider Dots */}
            {gallery.length > 1 && (
              <div
                role="group"
                aria-label="Choose product image"
                className="mt-5 flex items-center justify-center gap-2"
              >
                {gallery.map((image, index) => (
                  <button
                    key={`${image.url}-dot-${index}`}
                    type="button"
                    onClick={() =>
                      goToMobileImage(index)
                    }
                    aria-label={`Go to product image ${index + 1}`}
                    aria-current={
                      activeImage === index
                        ? "true"
                        : undefined
                    }
                    className={`h-2 w-2 rounded-full transition-all duration-300 ${
                      activeImage === index
                        ? "scale-125 bg-black"
                        : "bg-black/25 hover:bg-black/50"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="hidden lg:grid lg:grid-cols-1 lg:gap-2">
            <button
              type="button"
              onClick={() => changeImage("next")}
              aria-label="Show next product image"
              className="group relative block aspect-[4/4.55] w-full overflow-hidden border border-black/10 bg-white text-left sm:aspect-[4/4.25]"
            >
              <span className="absolute left-4 top-4 z-10 text-[8px] font-bold uppercase tracking-[0.2em] text-black/50 sm:left-6 sm:top-6">
                01 / Featured view
              </span>
              {currentImage ? (
                <img
                  src={currentImage.url}
                  alt={
                    currentImage.altText ||
                    product.title
                  }
                  fetchPriority="high"
                  className="h-full w-full object-contain p-5 transition-transform duration-700 ease-out group-hover:scale-[1.025] sm:p-9 lg:p-12"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[9px] font-bold uppercase tracking-[0.2em] text-black/35">
                  Product image unavailable
                </div>
              )}
              {gallery.length > 1 && (
                <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-black/20 bg-white transition-colors group-hover:bg-black group-hover:text-white sm:bottom-6 sm:right-6">
                  <ArrowUpRight size={16} />
                </span>
              )}
            </button>

            {gallery.length > 1 && (
              <div className="grid grid-cols-2 gap-2">
                {gallery.map((image, index) => {
                  if (index === activeImage)
                    return null;
                  return (
                    <button
                      key={`${image.url}-${index}`}
                      type="button"
                      onClick={() =>
                        setActiveImage(index)
                      }
                      aria-label={`Make product image ${index + 1} the featured image`}
                      className="group relative aspect-[4/4.55] overflow-hidden border border-black/10 bg-white text-left"
                    >
                      <span className="absolute left-3 top-3 z-10 text-[8px] font-bold uppercase tracking-[0.18em] text-black/45">
                        {String(
                          index + 1,
                        ).padStart(2, "0")}{" "}
                        / View
                      </span>
                      <img
                        src={image.url}
                        alt={getProductImageAlt(
                          product,
                          image,
                          index,
                        )}
                        loading="lazy"
                        className="h-full w-full object-contain p-3 transition-transform duration-700 group-hover:scale-[1.04] sm:p-6"
                      />
                      <span className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-black transition-transform duration-300 group-hover:scale-x-100" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-black/15 pt-3 text-[8px] font-bold uppercase tracking-[0.18em] text-black/40">
            <span>
              Product imagery supplied by the
              store
            </span>
            <span>{gallery.length} views</span>
          </div>
        </div>

        {/* Sticky information panel */}
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <div className="border-b border-black pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[10px] font-black uppercase tracking-[0.18em]">
                {formattedBrand}
              </p>
              <span className="inline-flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.15em] text-black/55">
                <span
                  className={`h-2 w-2 rounded-full border border-black ${isAvailable ? "bg-black" : "bg-white"}`}
                />
                {!hasAllOptionsSelected ||
                !selectedVariant
                  ? needsSizeSelection
                    ? "Select a size"
                    : "Select options"
                  : isAvailable
                    ? "Available online"
                    : "Currently unavailable"}
              </span>
            </div>
            <h1 className="mt-5 max-w-[620px] text-[clamp(30px,3.4vw,48px)] font-black uppercase leading-[0.96] tracking-[-0.075em]">
              {product.title}
            </h1>
            {product.description && (
              <p className="mt-4 line-clamp-4 max-w-xl text-[11px] leading-6 text-black/55">
                Condition • New
              </p>
            )}
          </div>

          {/* Price */}
          {/* Price */}
          {hasVisiblePrice && (
            <div className="flex items-end justify-between gap-4 border-b border-black/15 py-5">
              <div>
                <ProductPrice
                  price={salePrice}
                  compareAtPrice={compareAtPrice}
                  className="flex flex-wrap items-center gap-3"
                  priceClassName="text-[23px] font-black tracking-[-0.055em]"
                  salePriceClassName="text-[23px] font-black tracking-[-0.055em]"
                  compareAtClassName="text-[13px] font-medium text-black/40 line-through"
                />
              </div>

              {discount !== null && (
                <span className="border border-black bg-black px-3 py-2 text-[8px] font-black uppercase tracking-[0.15em] text-white">
                  Save {discount}%
                </span>
              )}
            </div>
          )}

          {/* Fit note only appears when a fit tag exists in Shopify */}
          {fit && (
            <div className="flex items-center gap-2 border-b border-black/15 py-4 text-[10px] text-black/60">
              <Ruler size={14} />
              <span>Fit: {fit}</span>
            </div>
          )}

          {/* Size, colour and all other Shopify product options */}
          {visibleOptions.map((option) => {
            const isSize = /size/i.test(
              option.name,
            );
            const isColour =
              /colou?r|colourway/i.test(
                option.name,
              );
            return (
              <div
                key={option.name}
                className="border-b border-black/15 py-5"
              >
                {isSize ? (
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      {/* <svg
                        width="21"
                        height="21"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 7a2.5 2.5 0 1 0-2.5-2.5" />
                        <path d="M12 9v1.5" />
                        <path d="m12 10.5-9 5.2a1 1 0 0 0 .5 1.8h17a1 1 0 0 0 .5-1.8z" />
                      </svg> */}

                      {/* <span className="text-[12px] font-medium tracking-[0.015em] text-black/80">
                        We suggest going a full
                        size down
                      </span> */}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSizeGuideOpen(true)
                      }
                      className="shrink-0 text-[8px] font-bold uppercase tracking-wider underline underline-offset-4"
                    >
                      Size guide
                    </button>
                  </div>
                ) : (
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-[9px] font-black uppercase tracking-[0.19em]">
                      {option.name}:{" "}
                      <span className="font-medium text-black/55">
                        {selectedOptions[
                          option.name
                        ] || "Select"}
                      </span>
                    </p>
                  </div>
                )}

                {isSize ? (
                  <div className="flex flex-wrap gap-3">
                    {option.values.map(
                      (value) => {
                        const selected =
                          selectedOptions[
                            option.name
                          ] === value;

                        const available =
                          optionValueAvailable(
                            option.name,
                            value,
                          );

                        const wishKey = `${option.name}:${value}`;
                        const wished =
                          wishlistValues.includes(
                            wishKey,
                          );

                        return (
                          <div
                            key={value}
                            className="group relative h-[53px] w-[132px]"
                          >
                            <button
                              type="button"
                              disabled={
                                !available
                              }
                              onClick={() =>
                                updateOption(
                                  option.name,
                                  value,
                                )
                              }
                              aria-pressed={
                                selected
                              }
                              className={`
    relative flex h-full w-full
    items-center justify-center
    border transition-all duration-200
    ${
      selected
        ? "border-black bg-black"
        : "border-[#DEDEDE] bg-white hover:border-black"
    }
    ${!available ? "opacity-40" : ""}
  `}
                            >
                              {/* Small rocket icon */}
                              <svg
                                className={`absolute left-[6px] top-[5px] ${
                                  selected
                                    ? "text-white/60"
                                    : "text-[#777777]"
                                }`}
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M14 4c3-2 6-2 6-2s0 3-2 6l-8 8-4-4z" />
                                <path d="m6 12-3 1-1 4 5-2" />
                                <path d="m12 18-1 3-4 1 2-5" />
                                <circle
                                  cx="16"
                                  cy="6"
                                  r="1"
                                />
                              </svg>

                              {/* Size text */}
                              <span
                                className={`text-[13px] font-medium tracking-[0.01em] ${
                                  selected
                                    ? "text-white"
                                    : "text-[#171717]"
                                }`}
                              >
                                {value}
                              </span>
                            </button>

                            {/* Existing wishlist functionality, kept subtle */}
                            <button
                              type="button"
                              onClick={() =>
                                toggleWishlist(
                                  option.name,
                                  value,
                                )
                              }
                              aria-label={`${wished ? "Remove" : "Save"} ${value} ${option.name}`}
                              aria-pressed={
                                wished
                              }
                              className="absolute right-1.5 top-1.5 z-10 flex h-4 w-4 items-center justify-center text-black/25 transition-colors hover:text-black/70"
                            >
                              <Heart
                                size={10}
                                strokeWidth={1.4}
                                className={
                                  wished
                                    ? "fill-current"
                                    : ""
                                }
                              />
                            </button>
                          </div>
                        );
                      },
                    )}
                  </div>
                ) : isColour ? (
                  /* PREMIUM COLOUR SWATCH COLLECTION */
                  <div className="flex flex-wrap items-start gap-x-6 gap-y-5">
                    {option.values.map(
                      (value) => {
                        const selected =
                          selectedOptions[
                            option.name
                          ] === value;

                        const available =
                          optionValueAvailable(
                            option.name,
                            value,
                          );

                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() =>
                              updateOption(
                                option.name,
                                value,
                              )
                            }
                            aria-label={`Select colour ${value}${
                              available
                                ? ""
                                : ", currently unavailable"
                            }`}
                            aria-pressed={
                              selected
                            }
                            title={value}
                            className="group flex w-[58px] flex-col items-center gap-2.5"
                          >
                            <span
                              className={`
              relative flex h-[43px] w-[43px]
              items-center justify-center
              border bg-white p-[3px]
              transition-all duration-300
              ${
                selected
                  ? "border-black outline outline-1 outline-offset-[3px] outline-black"
                  : "border-black/15 group-hover:border-black"
              }
            `}
                            >
                              <span
                                aria-hidden="true"
                                className="h-full w-full border border-black/10"
                                style={getColorSwatchStyle(
                                  value,
                                )}
                              />

                              {selected && (
                                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center bg-black text-[9px] text-white">
                                  ✓
                                </span>
                              )}
                            </span>

                            <span
                              className={`
              w-full truncate text-center
              text-[8px] font-bold uppercase
              tracking-[0.08em] transition-colors
              ${
                selected
                  ? "text-black"
                  : "text-black/40 group-hover:text-black"
              }
            `}
                            >
                              {value}
                            </span>
                          </button>
                        );
                      },
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {option.values.map(
                      (value) => {
                        const selected =
                          selectedOptions[
                            option.name
                          ] === value;

                        const available =
                          optionValueAvailable(
                            option.name,
                            value,
                          );

                        return (
                          <button
                            key={value}
                            type="button"
                            aria-label={`${value}${
                              available
                                ? ""
                                : ", currently unavailable. Select to enquire on WhatsApp."
                            }`}
                            title={
                              !available
                                ? "Currently unavailable — select to enquire on WhatsApp"
                                : undefined
                            }
                            onClick={() =>
                              updateOption(
                                option.name,
                                value,
                              )
                            }
                            aria-pressed={
                              selected
                            }
                            className={`
            min-h-10 border px-4
            text-[9px] font-bold uppercase
            tracking-[0.12em] transition-colors
            ${
              selected
                ? "border-black bg-black text-white"
                : "border-black/20 bg-white text-black hover:border-black"
            }
          `}
                          >
                            {value}
                          </button>
                        );
                      },
                    )}
                  </div>
                )}

                {isSize && (
                  <p className="mt-3 text-[9px] text-black/50">
                    Can&apos;t find your size?{" "}
                    <Link
                      href="/contact"
                      className="font-bold text-black underline underline-offset-2"
                    >
                      Contact our team
                    </Link>
                    .
                  </p>
                )}
              </div>
            );
          })}

          {visibleOptions.length === 0 && (
            <p className="border-b border-black/15 py-5 text-[9px] font-bold uppercase tracking-[0.16em] text-black/45">
              One standard product option
            </p>
          )}

          {(!product.variants.some(
            (variant) => variant.availableForSale,
          ) ||
            (selectedVariant &&
              !isAvailable)) && (
            <a
              href={`https://wa.me/447908109637?text=${encodeURIComponent(
                whatsappMessage,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-[50px] w-full items-center justify-center gap-2 border border-[#171717] bg-[#171717] text-[9px]  font-black uppercase tracking-[0.15em] text-[#02dc4e] transition-all duration-300 hover:bg-[#25D366] hover:text-white"
            >
              <FaWhatsapp size={30} />
              Need It Urgently? Contact Us on
              WhatsApp
            </a>
          )}

          {/* Quantity and add to bag */}
          <div className="mt-6 flex gap-2">
            <div className="flex h-[54px] w-[112px] shrink-0 items-center justify-between border border-black px-3">
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) =>
                    Math.max(1, current - 1),
                  )
                }
                aria-label="Decrease quantity"
                className="p-1 transition-opacity hover:opacity-50"
              >
                <Minus size={13} />
              </button>
              <span className="text-[11px] font-black tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(10, current + 1),
                  )
                }
                aria-label="Increase quantity"
                className="p-1 transition-opacity hover:opacity-50"
              >
                <Plus size={13} />
              </button>
            </div>

            <button
              type="button"
              onClick={addToBag}
              disabled={
                adding ||
                !hasAllOptionsSelected ||
                !selectedVariant ||
                !isAvailable ||
                exceedsAvailableStock
              }
              className="group flex h-[54px] flex-1 items-center justify-between bg-black px-5 text-left text-white transition-colors hover:bg-white hover:text-black hover:outline hover:outline-1 hover:outline-black disabled:cursor-not-allowed disabled:bg-black/35 disabled:text-white sm:px-6"
            >
              <span className="text-[9px] font-black uppercase tracking-[0.18em]">
                {adding
                  ? "Adding to bag…"
                  : !hasAllOptionsSelected ||
                      !selectedVariant
                    ? needsSizeSelection
                      ? "Select the size"
                      : "Select options"
                    : isAvailable
                      ? "Add to bag"
                      : "Unavailable"}
              </span>

              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-current transition-transform group-hover:translate-x-1">
                <ArrowUpRight size={15} />
              </span>
            </button>
          </div>
          {exceedsAvailableStock &&
            typeof availableStock ===
              "number" && (
              <div className="mt-3 border border-red-200 bg-red-50 px-3 py-3">
                <p
                  role="alert"
                  className="text-[10px] font-semibold text-red-700"
                >
                  Only {availableStock}{" "}
                  {availableStock === 1
                    ? "item"
                    : "items"}{" "}
                  currently available.
                </p>

                <p className="mt-1 text-[10px] text-black/65">
                  Need more? Contact us on
                  WhatsApp and we'll provide you.
                </p>

                <a
                  href={`https://wa.me/447908109637?text=${encodeURIComponent(
                    `Hi, I'm interested in ordering ${quantity} units of ${product.title}` +
                      (selectedOptionsMessage
                        ? ` (${selectedOptionsMessage})`
                        : "") +
                      `. Your website shows only ${availableStock} available. Could you help me source the additional quantity?`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-2 bg-black px-4 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#25D366]"
                >
                  <FaWhatsapp size={15} />
                  Need More? WhatsApp Us
                </a>
              </div>
            )}

          {cartError && (
            <p
              role="alert"
              className="mt-3 text-[10px] font-semibold text-black"
            >
              {cartError}
            </p>
          )}
          {!selectedVariant &&
            visibleOptions.length > 0 && (
              <p className="mt-2 text-[9px] text-black/55">
                Select each required option to
                continue.
              </p>
            )}
          {/* <p className="mt-3 text-center text-[8px] font-bold uppercase tracking-[0.16em] text-black/40">
            Secure checkout / Powered by BI-ZAHEER
          </p> */}

          {/* Three factual store-service notes */}
          <div className="mt-7 grid grid-cols-3 border-y border-black/15 py-5">
            <div className="flex flex-col items-center gap-2 border-r border-black/10 px-2 text-center">
              <PackageCheck
                size={17}
                strokeWidth={1.5}
              />
              <span className="text-[7px] font-bold uppercase leading-4 tracking-[0.1em]">
                Live product data
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 border-r border-black/10 px-2 text-center">
              <ShieldCheck
                size={17}
                strokeWidth={1.5}
              />
              <span className="text-[7px] font-bold uppercase leading-4 tracking-[0.1em]">
                Shopify checkout
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 px-2 text-center">
              <Truck
                size={17}
                strokeWidth={1.5}
              />
              <span className="text-[7px] font-bold uppercase leading-4 tracking-[0.1em]">
                Shipping at checkout
              </span>
            </div>
          </div>

          {/* Product accordions */}
          <div className="mt-2">
            <details
              className="group border-b border-black/15"
              open
            >
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-4">
                  <span className="text-[8px] font-bold text-black/40">
                    01
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-[0.17em]">
                    Description
                  </span>
                </span>
                <Plus
                  size={14}
                  className="transition-transform duration-300 group-open:rotate-45"
                />
              </summary>
              {product.descriptionHtml?.trim() ? (
                <div
                  className="shopify-product-description pb-5 pl-8 text-[11px] leading-6 text-black/60"
                  dangerouslySetInnerHTML={{
                    __html:
                      product.descriptionHtml,
                  }}
                />
              ) : (
                <p className="pb-5 pl-8 text-[11px] leading-6 text-black/60">
                  {product.description ||
                    "No description has been added to this product yet."}
                </p>
              )}
            </details>
            <details className="group border-b border-black/15">
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-4">
                  <span className="text-[8px] font-bold text-black/40">
                    02
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-[0.17em]">
                    Specifications
                  </span>
                </span>
                <Plus
                  size={14}
                  className="transition-transform duration-300 group-open:rotate-45"
                />
              </summary>
              <div className="space-y-3 pb-5 pl-8 text-[10px] text-black/55">
                {specificationRows.length > 0 ? (
                  specificationRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-4"
                    >
                      <span>{row.label}</span>
                      <span className="max-w-[65%] text-right font-semibold text-black">
                        {row.value}
                      </span>
                    </div>
                  ))
                ) : (
                  <p>
                    Product specifications have
                    not been added to the Shopify
                    listing.
                  </p>
                )}
              </div>
            </details>
            <details className="group border-b border-black/15">
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-4">
                  <span className="text-[8px] font-bold text-black/40">
                    03
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-[0.17em]">
                    Shipping & returns
                  </span>
                </span>
                <Plus
                  size={14}
                  className="transition-transform duration-300 group-open:rotate-45"
                />
              </summary>
              <div className="pb-5 pl-8 text-[11px] leading-6 text-black/60">
                Delivery options, shipping rates
                and estimated dates are shown
                during Shopify checkout. Read the
                store&apos;s{" "}
                <Link
                  href="/policies/shipping-policy"
                  className="font-bold text-black underline underline-offset-2"
                >
                  shipping policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/policies/refund-policy"
                  className="font-bold text-black underline underline-offset-2"
                >
                  returns policy
                </Link>{" "}
                for the full terms.
              </div>
            </details>
            <details className="group border-b border-black/15">
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-4">
                  <span className="text-[8px] font-bold text-black/40">
                    04
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-[0.17em]">
                    Product care
                  </span>
                </span>
                <Plus
                  size={14}
                  className="transition-transform duration-300 group-open:rotate-45"
                />
              </summary>
              <p className="pb-5 pl-8 text-[11px] leading-6 text-black/60">
                Please follow the care
                instructions on the product label.
                Any additional care information
                should be supplied in the product
                description or store policies.
              </p>
            </details>
          </div>
        </aside>
      </section>

      {/* Description and specifications editorial section */}
      <section className="border-y border-black bg-black text-white">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:py-20 lg:px-10 lg:py-24">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.28em] text-white/45">
              The product / in detail
            </p>
            <h2 className="mt-6 max-w-[650px] text-[clamp(38px,6vw,76px)] font-black uppercase leading-[0.84] tracking-[-0.085em]">
              DETAILS
              <br />
              <span className="text-white/35">
                DEFINE IT.
              </span>
            </h2>
          </div>
          <div className="self-end">
            <div className="mb-5 flex items-center justify-between border-b border-white/35 pb-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">
                Product specifications
              </h3>
              <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/40">
                Store data
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-8">
              {specificationRows.map((row) => (
                <div
                  key={row.label}
                  className="border-b border-white/15 py-4"
                >
                  <p className="text-[8px] font-bold uppercase tracking-[0.17em] text-white/40">
                    {row.label}
                  </p>
                  <p className="mt-2 break-words text-[11px] font-semibold uppercase tracking-[0.04em] text-white">
                    {row.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recommendations supplied by Shopify Storefront productRecommendations */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-5 border-b border-black pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.28em] text-black/45">
                Keep discovering
              </p>
              <h2 className="mt-3 text-[clamp(34px,5.5vw,70px)] font-black uppercase leading-[0.86] tracking-[-0.085em]">
                YOU MAY ALSO LIKE.
              </h2>
            </div>
            <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-black/45">
              Selected for you /{" "}
              {relatedProducts.length} pieces
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {relatedProducts
              .slice(0, 4)
              .map((item, index) => (
                <Link
                  key={item.id}
                  href={`/products/${item.handle}`}
                  className="group min-w-0"
                >
                  <div className="relative overflow-hidden border border-black/10 bg-white">
                    <div className="absolute left-3 top-3 z-10 text-[8px] font-black uppercase tracking-[0.17em] text-black/50">
                      0{index + 1} / Discover
                    </div>
                    <div className="aspect-[4/5] overflow-hidden">
                      {item.featuredImage ? (
                        <img
                          src={
                            item.featuredImage.url
                          }
                          alt={
                            item.featuredImage
                              .altText ||
                            item.title
                          }
                          loading="lazy"
                          className="h-full w-full object-contain p-3 transition-transform duration-700 group-hover:scale-[1.045] sm:p-5"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[8px] font-bold uppercase tracking-[0.18em] text-black/35">
                          Image unavailable
                        </div>
                      )}
                    </div>
                    <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black text-white transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                  <p className="mt-4 text-[8px] font-black uppercase tracking-[0.18em] text-black/45">
                    {item.vendor || STORE_NAME}
                  </p>
                  <h3 className="mt-2 line-clamp-2 min-h-[40px] text-[12px] font-bold uppercase leading-5 tracking-[-0.025em] transition-opacity group-hover:opacity-55 sm:text-[13px]">
                    {item.title}
                  </h3>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/15 pt-3">
                    <ProductPrice
                      price={
                        item.priceRange
                          .minVariantPrice
                      }
                      className=""
                      priceClassName="text-[11px] font-black"
                      salePriceClassName="text-[11px] font-black"
                    />
                    <span className="inline-flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.12em] text-black/45">
                      View{" "}
                      <ArrowUpRight size={11} />
                    </span>
                  </div>
                </Link>
              ))}
          </div>
        </section>
      )}

      {/* Size guide modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            )
              setSizeGuideOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            className="relative w-full max-w-[470px] border border-black bg-white p-7 text-black shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() =>
                setSizeGuideOpen(false)
              }
              aria-label="Close size guide"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center border border-black transition-colors hover:bg-black hover:text-white"
            >
              <X size={15} />
            </button>
            <p className="text-[8px] font-black uppercase tracking-[0.25em] text-black/45">
              Fit information / {formattedBrand}
            </p>
            <h2
              id="size-guide-title"
              className="mt-5 text-4xl font-black uppercase leading-[0.9] tracking-[-0.08em]"
            >
              FIND
              <br />
              YOUR FIT.
            </h2>
            <p className="mt-5 text-[11px] leading-6 text-black/60">
              Select from the sizes supplied with
              this Shopify product. Exact body or
              garment measurements are not
              assumed. Use the brand&apos;s
              verified size chart or contact the
              store for fit advice.
            </p>
            <div className="mt-7 border-y border-black/20 py-4">
              <div className="flex justify-between gap-4 text-[9px] font-bold uppercase tracking-[0.12em]">
                <span>Product</span>
                <span className="max-w-[65%] text-right">
                  {product.title}
                </span>
              </div>
              <div className="mt-4 flex justify-between gap-4 text-[9px] font-bold uppercase tracking-[0.12em]">
                <span>Size options</span>
                <span>
                  {sizeOption?.values.join(
                    " / ",
                  ) || "Standard"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setSizeGuideOpen(false)
              }
              className="mt-7 flex h-12 w-full items-center justify-between bg-black px-5 text-[9px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-black hover:outline hover:outline-1 hover:outline-black"
            >
              <span>Back to product</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
