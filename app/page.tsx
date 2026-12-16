import type { Metadata } from "next";
import { canonicalFor } from "../lib/site-seo";
import HeroSlider from "./components/HeroSlider";
import AboutSection from "./components/AboutSection";
import BrandIntroduction from "./components/BrandIntroduction";
import WhyChoose from "./components/WhyChoose";
import Testimonials from "./components/Testimonials";
import HomeProducts from "./components/HomeProducts";
import Reviews from "./components/Reviews";
import HomeProductCollections from "./components/HomeProductCollections";

export const metadata: Metadata = { ...canonicalFor("/") };

export default function Home() {
  return (
    <main className="home-page">
      <HeroSlider />
      <HomeProductCollections />
      <HomeProducts />
      <AboutSection />
      <BrandIntroduction />
      <WhyChoose />
      <Testimonials />
      <Reviews />
    </main>
  );
}
