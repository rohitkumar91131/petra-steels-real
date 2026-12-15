import Image from "../../components/loading-image";
import content from "../../data/lib.json";

const { whyChoose } = content;

export default function WhyChoose() {
  return (
    <section className="why-choose" id="why-choose" aria-labelledby="why-choose-title">
      <div className="why-choose__inner">
        <h2 className="why-choose__heading" id="why-choose-title">
          {whyChoose.heading.map((part, index) => (
            <span className={part.accent ? "why-choose__accent" : undefined} key={`why-heading-${index}`}>{part.text}</span>
          ))}
        </h2>

        <ul className="why-choose__grid" aria-label={whyChoose.label}>
          {whyChoose.items.map((item) => (
            <li className="why-choose__card" key={item.id}>
              <span className="why-choose__icon-wrap" aria-hidden="true">
                <Image className="why-choose__icon" src={item.image} alt="" width={item.width} height={item.height} />
              </span>
              <h3>{item.label}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
