import type { Metadata } from "next";
import { canonicalFor } from "../lib/site-seo";
import HeroSlider from "./components/HeroSlider";
import AboutSection from "./components/AboutSection";
import BrandIntroduction from "./components/BrandIntroduction";
import WhyChoose from "./components/WhyChoose";
import OurCollections from "./components/OurCollections";
import Reviews from "./components/Reviews";

export const metadata: Metadata = { ...canonicalFor("/") };

export default function Home() {
  return (
    <main className="home-page">
      <HeroSlider />
      <OurCollections />
      <AboutSection />
      <BrandIntroduction />
      <WhyChoose />
      <Reviews />
    </main>
  );
}
