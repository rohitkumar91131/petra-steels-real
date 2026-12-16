import Image from "../../components/loading-image";

const story = [
  {
    number: "01",
    title: "The Material",
    description: "Made from rust-proof galvanized steel.",
    image: "/three%20steo%20product%20story%20section/the%20material.png",
    alt: "Galvanized steel coil in the Petra factory",
    width: 1086,
    height: 1448,
  },
  {
    number: "02",
    title: "The Craft",
    description: "Precisely made for lasting strength.",
    image: "/three%20steo%20product%20story%20section/the%20craft.png",
    alt: "A Petra steelworker welding a door frame",
    width: 1086,
    height: 1448,
  },
  {
    number: "03",
    title: "The Promise",
    description: "Trusted protection for what matters.",
    image: "/three%20steo%20product%20story%20section/the%20promise.png",
    alt: "A Petra steel door designed for an Indian home",
    width: 1086,
    height: 1448,
  },
];

export default function BrandIntroduction() {
  return (
    <section className="brand-intro" aria-labelledby="brand-intro-title">
      <div className="brand-intro__inner">
        <header className="brand-intro__heading">
          <p>THE PETRA PROMISE</p>
          <h2 id="brand-intro-title">India’s most trusted build.</h2>
          <span>Made to protect what matters.</span>
        </header>

        <div className="brand-intro__track" aria-label="The Petra story. Swipe horizontally to explore.">
          {story.map((item) => (
            <article className="brand-intro__card" key={item.number}>
              <div className="brand-intro__image-frame">
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  sizes="(max-width: 767px) 82vw, (max-width: 1100px) 30vw, 31vw"
                  className="brand-intro__image"
                />
              </div>
              <p className="brand-intro__number">{item.number}</p>
              <h3>{item.title}</h3>
              <p className="brand-intro__description">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
