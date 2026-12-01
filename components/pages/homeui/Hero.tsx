import React from "react";

const Hero = () => {
  return (
    <div className="relative w-full h-[600px]">
      <div className="absolute inset-0">
        <img
          src="/hero.webp"
          alt="Hero"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default Hero;
