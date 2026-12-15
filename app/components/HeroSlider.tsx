"use client";

import Image from "../../components/loading-image";
import { useEffect, useState } from "react";
import content from "../../data/lib.json";

const { hero } = content;

export default function HeroSlider() {
  const slides = hero.slides;
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultipleSlides = slides.length > 1;

  useEffect(() => {
    if (!hasMultipleSlides || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, hero.autoplayInterval);

    return () => window.clearInterval(timer);
  }, [hasMultipleSlides, hero.autoplayInterval, slides.length]);

  const showPrevious = () => setActiveIndex((index) => (index - 1 + slides.length) % slides.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % slides.length);

  return (
    <section className="hero-slider" id="home" aria-label={hero.label} aria-roledescription="carousel">
      <div className="hero-slider__viewport">
        <div
          className={`hero-slider__track${hasMultipleSlides ? "" : " hero-slider__track--static"}`}
          style={{ transform: hasMultipleSlides ? `translate3d(-${activeIndex * 100}%, 0, 0)` : undefined }}
        >
          {slides.map((slide, index) => (
            <div
              className="hero-slider__slide"
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} ${hero.ofLabel} ${slides.length}`}
              aria-hidden={index !== activeIndex}
              inert={index !== activeIndex}
            >
              <a className="hero-slider__image-link" href={slide.href} aria-label={slide.linkLabel}>
                <picture className="hero-slider__picture">
                  <source
                    media="(max-width: 749px)"
                    srcSet={slide.mobileImage}
                    width={slide.mobileWidth}
                    height={slide.mobileHeight}
                  />
                  <Image
                    className="hero-slider__image"
                    src={slide.desktopImage}
                    alt={slide.alt}
                    width={slide.desktopWidth}
                    height={slide.desktopHeight}
                    sizes="100vw"
                    priority={index === 0}
                  />
                </picture>
              </a>
            </div>
          ))}
        </div>

        {hasMultipleSlides && (
          <>
            <button className="hero-slider__arrow hero-slider__arrow--previous" type="button" aria-label={hero.previousLabel} onClick={showPrevious}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button className="hero-slider__arrow hero-slider__arrow--next" type="button" aria-label={hero.nextLabel} onClick={showNext}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </>
        )}
      </div>
    </section>
  );
}
