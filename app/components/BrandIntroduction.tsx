"use client";

import Image from "../../components/loading-image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import content from "../../data/lib.json";

gsap.registerPlugin(ScrollTrigger);

const { brandIntroduction } = content;

export default function BrandIntroduction() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const animations = gsap.matchMedia();

    animations.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      root.querySelectorAll<HTMLElement>(".brand-intro__row").forEach((row) => {
        const copy = row.querySelector<HTMLElement>(".brand-intro__copy");
        const image = row.querySelector<HTMLElement>(".brand-intro__visual");
        const imageIsRight = row.dataset.imageSide === "right";
        if (!copy || !image) return;

        const trigger = {
          trigger: row,
          start: "top 78%",
          toggleActions: "play none none reverse",
        };

        gsap.from(copy, {
          x: imageIsRight ? -48 : 48,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: trigger,
        });
        gsap.from(image, {
          x: imageIsRight ? 48 : -48,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: trigger,
        });
      });
    });

    animations.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      root.querySelectorAll<HTMLElement>(".brand-intro__image-frame").forEach((frame) => {
        gsap.fromTo(
          frame,
          { width: "72%" },
          {
            width: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top 88%",
              end: "top 44%",
              scrub: 0.6,
            },
          },
        );
      });
    });

    return () => animations.revert();
  }, []);

  return (
    <section className="brand-intro" ref={sectionRef} aria-label={brandIntroduction.label}>
      <div className="brand-intro__list">
        {brandIntroduction.items.map((item) => (
          <article className="brand-intro__row" id={item.id} data-image-side={item.imageSide} key={item.id}>
            <div className="brand-intro__copy">
              <h2>
                {item.heading.map((part, index) => (
                  <span className={part.accent ? "brand-intro__accent" : undefined} key={`${item.id}-heading-${index}`}>{part.text}</span>
                ))}
              </h2>
              <p>{item.paragraph}</p>
              <a className="brand-intro__cta" href={item.ctaHref}>{item.ctaLabel}</a>
            </div>

            <div className="brand-intro__visual">
              <div className="brand-intro__image-frame">
                <picture>
                  <source media="(max-width: 767px)" srcSet={item.mobileImage} width={item.mobileWidth} height={item.mobileHeight} />
                  <Image
                    src={item.desktopImage}
                    alt={item.imageAlt}
                    width={item.desktopWidth}
                    height={item.desktopHeight}
                    sizes="(max-width: 767px) 100vw, 45vw"
                    className="brand-intro__image"
                  />
                </picture>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
