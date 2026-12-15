import Image from "next/image";
import Link from "next/link";
import collectionsData from "../../data/collection.json";

type Collection = (typeof collectionsData.collections)[number];

export default function OurCollections() {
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
                <Link className="collections__card" href={`/collections/${collection.id}`}>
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
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
