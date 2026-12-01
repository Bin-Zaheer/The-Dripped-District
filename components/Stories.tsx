"use client";

import React, {
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";

interface CategoryItem {
  id: number;
  title: string;
  href: string;
  image: string;
}

const categories: CategoryItem[] = [
  {
    id: 1,
    title: "Reef",
    href: "/collections/reef",
    image:
      "https://www.reef.com/cdn/shop/files/PDP-CJ2814-PDPALT-2.webp?v=1758824175&width=904",
  },
  {
    id: 2,
    title: "Jackets",
    href: "/collections/jackets",
    image:
      "https://do2padres.com/cdn/shop/files/1252114008-60_3_1200x.png?v=1770646478",
  },
  {
    id: 3,
    title: "Hoodies",
    href: "/collections/hoodies",
    image:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=640&q=85",
  },
  {
    id: 4,
    title: "Sweatpants",
    href: "/collections/sweatpants",
    image:
      "https://us.organicbasics.com/cdn/shop/files/dg_organic_basics-men-organic_cotton-weekend-joggers-black-studio-1.jpg?v=1753273397&width=533",
  },
  {
    id: 5,
    title: "Hermès",
    href: "/collections/hermes",
    image:
      "https://secondhandbags.ch/cdn/shop/collections/Screenshot_2026-04-08_at_14.33.53_2048x2048.png?v=1775651794",
  },
  {
    id: 6,
    title: "Essentials",
    href: "/collections/essentials",
    image:
      "https://afewvibe.com/cdn/shop/files/fear-of-god-essentials-fleece-hoodie-ii-desert-sand-9620055.jpg?v=1781516947&width=2048",
  },
  {
    id: 7,
    title: "Suave London",
    href: "/collections/suave-london",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=640&q=85",
  },
  {
    id: 8,
    title: "Nike Mind",
    href: "/collections/nike-mind",
    image:
      "https://hoodlumsuk.com/cdn/shop/files/Generated_Image_April_07_2026_-_5_12AM.jpg?v=1775535178&width=1080",
  },
  {
    id: 9,
    title: "Asics",
    href: "/collections/asics",
    image:
      "https://i0.wp.com/blog.afew-store.com/wp-content/uploads/2020/12/Asics-BLog.jpg?fit=2400%2C1600&ssl=1",
  },
  {
    id: 10,
    title: "Saucony",
    href: "/collections/saucony",
    image:
      "https://brooklynstore.com.ua/content/images/9/originalnye-krossovki-saucony-shadow-original-vintage-s70424-2-0-30184299622972.jpg",
  },
  {
    id: 11,
    title: "Nike P-6000",
    href: "/collections/nike-p-6000",
    image:
      "https://images.novelship.com/product-lookbook/31448107448-1751287858187.png?auto=format%2Ccompress",
  },
  {
    id: 12,
    title: "Loro Piana",
    href: "/collections/loro-piana",
    image:
      "https://product.hstatic.net/200000456445/product/ts_giay-nam-loro-piana-tennis-walk-sneaker-tundra-green-fan8505-511z-1_71ff66927bb8477598f97c6bbb3b21a8.jpg",
  },
  {
    id: 13,
    title: "Represent",
    href: "/collections/represent",
    image:
      "https://www.datocms-assets.com/24293/1702288804-s1_heatmvmnt_banner.png?fm=jpg&max-h=420&max-w=645",
  },
];

export default function Stories() {
  const sliderRef = useRef<HTMLDivElement>(null);

  const draggingRef = useRef(false);
  const draggedRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const animationRef = useRef<number | null>(
    null,
  );

  const [isDragging, setIsDragging] =
    useState(false);

  // Smooth momentum after mouse drag
  const startMomentum = () => {
    const element = sliderRef.current;
    if (!element) return;

    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
    }

    let velocity = velocityRef.current;

    const animate = () => {
      const slider = sliderRef.current;
      if (!slider || Math.abs(velocity) < 0.025) {
        animationRef.current = null;
        return;
      }

      velocity *= 0.94;
      slider.scrollLeft += velocity * 16;

      animationRef.current =
        requestAnimationFrame(animate);
    };

    animationRef.current =
      requestAnimationFrame(animate);
  };

  // Start dragging
  const handleMouseDown = (
    e: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (!sliderRef.current || e.button !== 0)
      return;

    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    draggingRef.current = true;
    draggedRef.current = false;

    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    startScrollRef.current =
      sliderRef.current.scrollLeft;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;

    setIsDragging(true);
  };

  // Track dragging and calculate release velocity
  const handleMouseMove = (
    e: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (
      !draggingRef.current ||
      !sliderRef.current
    )
      return;

    const distance =
      e.clientX - startXRef.current;

    if (Math.abs(distance) > 5) {
      draggedRef.current = true;
      e.preventDefault();

      sliderRef.current.scrollLeft =
        startScrollRef.current - distance;

      const now = performance.now();
      const elapsed = Math.max(
        1,
        now - lastTimeRef.current,
      );

      velocityRef.current = Math.max(
        -2,
        Math.min(
          2,
          -(e.clientX - lastXRef.current) /
            elapsed,
        ),
      );

      lastXRef.current = e.clientX;
      lastTimeRef.current = now;
    }
  };

  // Release and continue sliding naturally
  const handleMouseUp = () => {
    if (!draggingRef.current) return;

    draggingRef.current = false;
    setIsDragging(false);

    if (draggedRef.current) {
      startMomentum();
    }
  };

  useEffect(() => {
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(
          animationRef.current,
        );
      }
    };
  }, []);

  return (
    <section className="w-full border-b border-black/[0.07] bg-[#fbfaf8]">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-7 lg:px-10">
        <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-7">
          {/* SECTION LABEL */}
          <div className="flex shrink-0 items-center justify-between lg:w-[155px]">
            <div>
              <p className="text-[8px] font-medium uppercase tracking-[0.23em] text-black/40">
                THE DRIPPED DISTRICT
              </p>

              <h2 className="mt-1 text-[11px] font-black uppercase tracking-[-0.025em] text-black">
                Explore the edit
              </h2>
            </div>

            <span className="hidden h-8 w-px bg-black/10 lg:block" />
          </div>

          {/* SMOOTH CATEGORY TRACK */}
          <div
            ref={sliderRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDragStart={(e) =>
              e.preventDefault()
            }
            aria-label="Shop product categories"
            className={`flex min-w-0 flex-1 snap-x snap-proximity items-center gap-0 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden ${
              isDragging
                ? "cursor-grabbing"
                : "cursor-grab"
            }`}
          >
            {categories.map((item, index) => (
              <Link
                key={item.id}
                href={item.href}
                draggable={false}
                onClick={(e) => {
                  if (draggedRef.current) {
                    e.preventDefault();
                    draggedRef.current = false;
                  }
                }}
                className="group flex min-w-[125px] shrink-0 snap-start items-center gap-2.5 border-r border-black/[0.07] px-2.5 first:pl-0 last:border-0 sm:min-w-[140px] sm:px-3"
              >
                {/* IMAGE */}
                <div className="relative h-[48px] w-[43px] shrink-0 overflow-hidden bg-[#eeede9]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  <div className="absolute inset-0 ring-1 ring-inset ring-black/[0.04]" />
                </div>

                {/* CATEGORY TITLE */}
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <span className="truncate text-[10px] font-semibold uppercase tracking-[-0.015em] text-black transition-colors duration-300 group-hover:text-black/55">
                    {item.title}
                  </span>

                  <span className="mt-1.5 h-px w-0 bg-black transition-all duration-500 group-hover:w-full" />
                </div>

                <span className="text-[7px] font-medium tabular-nums text-black/25">
                  {String(index + 1).padStart(
                    2,
                    "0",
                  )}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
