import Bestsellers from "@/components/pages/homeui/Bestsellers";
import Brandsgrid from "@/components/pages/homeui/Brandsgrid";
import Hero from "@/components/pages/homeui/Hero";
import Newarrivals from "@/components/pages/homeui/Newarrivals";
import Stories from "@/components/Stories";
import Image from "next/image";

export default function Home() {
  return (
    <>
      {/* <Stories /> */}
      <Hero />
      <Newarrivals />
      <Brandsgrid />
      <Bestsellers />
    </>
  );
}
