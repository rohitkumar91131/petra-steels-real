import Image from "../../components/loading-image";
import content from "../../data/lib.json";

const { whyChoose } = content;
const leftFeatures = whyChoose.items.slice(0, 5);
const rightFeatures = whyChoose.items.slice(5);

function FeatureList({ items, side }: { items: typeof whyChoose.items; side: "left" | "right" }) {
  return (
    <ul className={`petra-advantage__features petra-advantage__features--${side}`}>
      {items.map((item) => (
        <li className="petra-advantage__feature" key={item.id}>
          <span className="petra-advantage__icon-wrap" aria-hidden="true">
            <Image className="petra-advantage__icon" src={item.image} alt="" width={item.width} height={item.height} />
          </span>
          <h3>{item.label}</h3>
        </li>
      ))}
    </ul>
  );
}

export default function WhyChoose() {
  return (
    <section className="petra-advantage" id="why-choose" aria-labelledby="why-choose-title">
      <div className="petra-advantage__inner">
        <header className="petra-advantage__header">
          <p className="petra-advantage__eyebrow">THE PETRA ADVANTAGE</p>
          <h2 id="why-choose-title">More Than Just a Door.</h2>
          <p className="petra-advantage__subtitle">Engineered for protection. Designed for living.</p>
        </header>

        <div className="petra-advantage__showcase">
          <FeatureList items={leftFeatures} side="left" />
          <div className="petra-advantage__door-wrap">
            <Image
              className="petra-advantage__door"
              src="/petra-advantage-door.png"
              alt="Petra dark wood finish steel entrance door"
              width={941}
              height={1672}
              priority
            />
          </div>
          <FeatureList items={rightFeatures} side="right" />
        </div>

        <p className="petra-advantage__footer">Explore the engineering behind every Petra door.</p>
      </div>
    </section>
  );
}
