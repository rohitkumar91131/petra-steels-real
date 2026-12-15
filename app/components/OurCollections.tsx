import Image from "../../components/loading-image";
import Link from "next/link";
import collectionsData from "../../data/collection.json";
import { ProductEnquiry } from "../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../lib/enquiry-button-svg";

type Collection = (typeof collectionsData.collections)[number];

export default function OurCollections() {
  const buttonSvg = getEnquiryButtonSvg();
  return (
    <section className="collections" id="products" aria-labelledby="collections-title">
      <div className="collections__inner">
        <h2 className="collections__heading" id="collections-title">
          {collectionsData.heading.map((part, index) => (
            <span className={part.accent ? "collections__accent" : undefined} key={index}>{part.text}</span>
          ))}
        </h2>

        <ul className="collections__grid" aria-label="Steel door collections">
          {collectionsData.collections.map((collection: Collection) => {
            return (
              <li key={collection.id}>
                <div className="collections__card">
                  <Link className="collections__card-link" href={`/collections/${collection.id}`}>
                    <span className="collections__image-wrap">
                      <Image
                        src={collection.coverImage}
                        alt={collection.coverAlt}
                        width={collection.imageWidth}
                        height={collection.imageHeight}
                        sizes="(max-width: 640px) 90vw, (max-width: 1000px) 44vw, 22vw"
                        className="collections__image"
                      />
                    </span>
                    <span className="collections__card-info">
                      <span>
                        <span className="collections__name">{collection.name}</span>
                        <span className="collections__count">{collection.productCount} Designs · Explore Collection</span>
                      </span>
                    </span>
                  </Link>
                  <div className="collections__enquiry">
                    <ProductEnquiry variant="card" buttonSvg={buttonSvg}
                      collection={{ id: collection.id, name: collection.name, image: collection.coverImage }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
