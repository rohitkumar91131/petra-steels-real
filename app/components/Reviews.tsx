import reviewsContent from "../../data/reviews.json";
import Image from "../../components/loading-image";

type Review = (typeof reviewsContent.reviews)[number];

function ReviewGroup({ reviews, duplicate = false }: { reviews: Review[]; duplicate?: boolean }) {
  return (
    <ul className="reviews__group" aria-hidden={duplicate || undefined}>
      {reviews.map((review) => (
        <li className="reviews__card" key={review.id}>
          <div className="reviews__topline">
            <div className="reviews__author">
              <Image className="reviews__avatar" src={review.image} alt="Illustrative sample reviewer portrait" width={44} height={44} />
              <span>{review.reviewer}</span>
            </div>
            <div className="reviews__rating" role="img" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: review.rating }, (_, index) => (
                <svg className="reviews__star" key={index} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m12 2.7 2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.26l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93L12 2.7Z" />
                </svg>
              ))}
            </div>
          </div>
          <h3 className="reviews__title">{review.title}</h3>
          <blockquote className="reviews__quote">“{review.quote}”</blockquote>
          <div className="reviews__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M10.2 5.5H6.8a2 2 0 0 0-2 2v4.2a2 2 0 0 0 2 2h2.4c-.3 2-1.2 3.2-2.8 4.1l1.1 1.7c3-1.5 4.4-3.7 4.4-7.5V7.5a2 2 0 0 0-2-2Zm9 0h-3.4a2 2 0 0 0-2 2v4.2a2 2 0 0 0 2 2h2.4c-.3 2-1.2 3.2-2.8 4.1l1.1 1.7c3-1.5 4.4-3.7 4.4-7.5V7.5a2 2 0 0 0-2-2Z" />
            </svg>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Reviews() {
  const { label, heading, notice, reviews } = reviewsContent;

  return (
    <section className="reviews" aria-label={label}>
      <div className="reviews__inner">
        <div className="reviews__intro">
          <h2 className="reviews__heading">{heading}</h2>
          <p className="reviews__notice">{notice}</p>
        </div>
        <div className="reviews__marquee">
          <div className="reviews__track">
            <ReviewGroup reviews={reviews} />
            <ReviewGroup reviews={reviews} duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
