import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  ShoppingBag,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-white text-black">
      {/* TOP HEADER */}
      <header className="relative z-10 border-b border-black/10">
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-5 sm:px-10 lg:px-14">
          <Link
            href="/"
            aria-label="The Dripped District home"
            className="text-[18px] font-black uppercase tracking-[-0.08em] sm:text-[21px]"
          >
            THE DRIPPED DISTRICT
            <span className="ml-1">.</span>
          </Link>

          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] transition-opacity hover:opacity-50"
          >
            <ShoppingBag
              size={15}
              strokeWidth={1.7}
            />
            <span>Shop Collections</span>
          </Link>
        </div>
      </header>

      {/* BACKGROUND DESIGN */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-48 top-[20%] h-[440px] w-[440px] rounded-full border border-black/[0.035]" />
        <div className="absolute -left-28 top-[25%] h-[320px] w-[320px] rounded-full border border-black/[0.045]" />
        <div className="absolute -right-40 bottom-[-100px] h-[520px] w-[520px] rounded-full border border-black/[0.04]" />
        <div className="absolute right-[-70px] bottom-[-40px] h-[340px] w-[340px] rounded-full border border-black/[0.05]" />
      </div>

      {/* MAIN CONTENT */}
      <section className="relative flex flex-1 items-center justify-center px-5 py-16 sm:px-10 sm:py-20">
        <div className="mx-auto w-full max-w-[1000px] text-center">
          {/* EYEBROW */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="h-px w-9 bg-black" />
            <p className="text-[9px] font-black uppercase tracking-[0.28em] text-black/45">
              THE DRIPPED DISTRICT / ERROR 404
            </p>
            <span className="h-px w-9 bg-black" />
          </div>

          {/* 404 NUMBER */}
          <div className="relative select-none">
            <h1 className="text-[clamp(130px,28vw,340px)] font-black leading-[0.75] tracking-[-0.12em] text-black">
              404
            </h1>

            <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[8px] font-black uppercase tracking-[0.3em] text-white mix-blend-difference sm:text-[11px]">
              PAGE NOT FOUND
            </span>
          </div>

          {/* MESSAGE */}
          <div className="mx-auto mt-12 max-w-[570px]">
            <h2 className="text-[27px] font-black uppercase leading-[0.95] tracking-[-0.07em] sm:text-[42px]">
              THIS PAGE IS
              <br />
              <span className="text-black/35">
                OUT OF ROTATION.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-[420px] text-[11px] leading-7 text-black/50 sm:text-[13px]">
              Looks like this page has moved, been
              removed or never existed. Don't
              worry, there's plenty more to
              discover at The Dripped District.
            </p>

            {/* BUTTONS */}
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="group inline-flex h-[54px] items-center justify-center gap-4 bg-black px-8 text-[9px] font-black uppercase tracking-[0.17em] text-white transition-all duration-300 hover:bg-neutral-800"
              >
                <ArrowLeft size={15} />
                Back To Homepage
              </Link>

              <Link
                href="/collections"
                className="group inline-flex h-[54px] items-center justify-center gap-4 border border-black px-8 text-[9px] font-black uppercase tracking-[0.17em] text-black transition-all duration-300 hover:bg-black hover:text-white"
              >
                Explore Collections
                <ArrowUpRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div className="mx-auto mt-16 max-w-[620px] border-t border-black/15 pt-7">
            <p className="mb-5 text-[8px] font-black uppercase tracking-[0.23em] text-black/35">
              OR DISCOVER SOMETHING ELSE
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
              {[
                {
                  label: "Latest Arrivals",
                  href: "/latest-arrivals",
                },
                {
                  label: "All Collections",
                  href: "/collections",
                },
                { label: "Sale", href: "/sale" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-black/55 transition-colors hover:text-black"
                >
                  {item.label}
                  <ArrowUpRight
                    size={11}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER
      <footer className="relative z-10 border-t border-black/10">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 px-5 py-6 sm:flex-row sm:px-10 lg:px-14">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-black/40">
            © {new Date().getFullYear()} THE
            DRIPPED DISTRICT
          </p>

          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-black/40">
            BUILT FOR THE CULTURE. WORN YOUR WAY.
          </p>
        </div>
      </footer> */}
    </main>
  );
}
