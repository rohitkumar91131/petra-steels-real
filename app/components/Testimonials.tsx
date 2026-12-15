"use client";

import Image from "../../components/loading-image";
import { useEffect, useState } from "react";
import content from "../../data/lib.json";

type Testimonial = (typeof content.testimonials.videos)[number];

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.8c0-.8.9-1.3 1.6-.8l9 6.2a1 1 0 0 1 0 1.6l-9 6.2a1 1 0 0 1-1.6-.8V5.8Z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export default function Testimonials() {
  const { label, heading, closeLabel, playLabel, videos } = content.testimonials;
  const [activeVideo, setActiveVideo] = useState<Testimonial | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveVideo(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeVideo]);

  return (
    <section className="testimonials" aria-label={label}>
      <div className="testimonials__inner">
        <h2 className="testimonials__heading">{heading}</h2>
        <ul className="testimonials__grid">
          {videos.map((video) => (
            <li className="testimonials__card" key={video.id}>
              <button
                className="testimonials__poster"
                type="button"
                aria-label={`${playLabel}: ${video.title}`}
                onClick={() => setActiveVideo(video)}
              >
                <Image
                  className="testimonials__thumbnail"
                  src={video.thumbnail}
                  alt={video.thumbnailAlt}
                  width={224}
                  height={286}
                  sizes="(max-width: 620px) 76vw, (max-width: 980px) 42vw, 27vw"
                />
                <span className="testimonials__play"><PlayIcon /></span>
              </button>
              <h3 className="testimonials__title">{video.title}</h3>
            </li>
          ))}
        </ul>
      </div>

      {activeVideo && (
        <div className="testimonials__backdrop" onClick={() => setActiveVideo(null)}>
          <section
            className="testimonials__dialog"
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="testimonials__close"
              aria-label={closeLabel}
              onClick={() => setActiveVideo(null)}
            >
              <CloseIcon />
            </button>
            <div className="testimonials__player">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
