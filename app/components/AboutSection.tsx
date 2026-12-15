import content from "../../data/lib.json";

const { aboutSection } = content;

export default function AboutSection() {
  return (
    <section className="home-about" id={aboutSection.id} aria-labelledby="home-about-heading">
      <div className="home-about__inner">
        <div className="home-about__story">
          <h2 id="home-about-heading">
            {aboutSection.heading.map((part, index) => (
              <span className={part.accent ? "home-about__accent" : undefined} key={`about-heading-${index}`}>{part.text}</span>
            ))}
          </h2>
          <div className="home-about__paragraphs">
            {aboutSection.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>

        <div className="home-about__pillars">
          {[aboutSection.mission, aboutSection.vision].map((pillar) => (
            <article className="home-about__pillar" key={pillar.heading}>
              <h3>{pillar.heading}</h3>
              <p>{pillar.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
