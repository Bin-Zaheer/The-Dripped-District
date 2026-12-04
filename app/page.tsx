import Bestsellers from "@/components/pages/homeui/Bestsellers";
import Brandsgrid from "@/components/pages/homeui/Brandsgrid";
import Hero from "@/components/pages/homeui/Hero";
import Newarrivals from "@/components/pages/homeui/Newarrivals";
import Stories from "@/components/Stories";
import { getHomepageShopifyProductListing } from "@/lib/shopify";

export default async function Home() {
  let homepageInitialPage = null;

  try {
    const shopifyPage =
      await getHomepageShopifyProductListing();

    homepageInitialPage = {
      ...shopifyPage,

      products: shopifyPage.products.map(
        (product) => ({
          ...product,
          productType: product.productType ?? "",
        }),
      ),
    };
  } catch (error) {
    console.error(
      "Homepage Shopify products failed:",
      error,
    );
  }

  return (
    <>
      {/* <Stories /> */}
      <Hero />
      <Newarrivals
        initialPage={homepageInitialPage}
      />
      <Brandsgrid />
      <Bestsellers
        initialPage={homepageInitialPage}
      />
    </>
  );
}
