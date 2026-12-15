import HeroSlider from "./components/HeroSlider";
import AboutSection from "./components/AboutSection";
import BrandIntroduction from "./components/BrandIntroduction";
import WhyChoose from "./components/WhyChoose";
import OurClients from "./components/OurClients";
import OurCollections from "./components/OurCollections";
import Testimonials from "./components/Testimonials";
import Reviews from "./components/Reviews";

export default function Home() {
  return (
    <main className="home-page">
      <HeroSlider />
      <OurCollections />
      <AboutSection />
      <BrandIntroduction />
      <WhyChoose />
      <OurClients />
      <Testimonials />
      <Reviews />
    </main>
  );
}
