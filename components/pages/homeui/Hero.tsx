import Link from "next/dist/client/link";
import React from "react";

const Hero = () => {
  return (
    // <div className="relative w-full h-[600px]">
    <Link href="/collections">
      <div className="relative w-full h-[500px] lg:h-[700px] lg:h-[600px] overflow-hidden">
        <picture className="absolute inset-0 block h-full w-full">
          <source
            media="(max-width: 629px)"
            srcSet="/mobile.webp"
          />
          <source
            media="(max-width: 1020px)"
            srcSet="/hero-mobile.webp"
          />

          <img
            src="/hero.webp"
            alt="Hero"
            className="h-full w-full object-cover object-center"
          />
        </picture>
      </div>
    </Link>
  );
};

export default Hero;
