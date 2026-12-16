import Image from "../../components/loading-image";
import Link from "next/link";
import { newProductCollections, productsForNewCollection } from "../../lib/new-product-collections";

export default function HomeProductCollections() {
  return (
    <section className="home-collections" aria-labelledby="home-collections-title">
      <div className="home-collections__inner">
        <header className="home-collections__heading">
          <span>Explore our range</span>
          <h2 id="home-collections-title">Our Collections</h2>
        </header>
        <ul className="home-collections__grid">
          {newProductCollections.map((collection) => {
            const products = productsForNewCollection(collection.category);
            const image = products[0]?.localImages[0];
            return (
              <li key={collection.slug}>
                <Link className="home-collections__card" href={`/collections/${collection.slug}`}>
                  <span className="home-collections__image">
                    {image && <Image src={image} alt={`${collection.name} steel door`} fill sizes="(max-width: 700px) 90vw, 44vw" />}
                  </span>
                  <span className="home-collections__copy">
                    <span><strong>{collection.name}</strong><small>{products.length} designs</small></span>
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13m-6-6 6 6-6 6" /></svg>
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
