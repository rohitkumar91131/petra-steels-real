import Image from "next/image";

const principles = [
  { name: "Strength", icon: "/petra%20story%20/icons/petra-strength.png" },
  { name: "Craftsmanship", icon: "/petra%20story%20/icons/petra-craftsmanship.png" },
  { name: "Innovation", icon: "/petra%20story%20/icons/petra-innovation.png" },
  { name: "Sustainability", icon: "/petra%20story%20/icons/petra-sustainability.png" },
];

export default function AboutSection() {
  return (
    <section className="home-about" id="about-us" aria-label="The Petra story">
      <div className="home-about__story">
        <div className="home-about__copy">
          <p className="home-about__eyebrow">The Petra Story</p>
          <h2>More than<br />just a door.</h2>
          <p className="home-about__intro">The strength of steel.<br />The warmth of wood.<br />The confidence of coming home.</p>
          <p className="home-about__tagline">Designed for life</p>
        </div>
        <picture className="home-about__door">
          <source media="(max-width: 767px)" srcSet="/petra%20story%20/more%20than%20just%20a%20door/mobile.png" width={1939} height={811} />
          <Image src="/petra%20story%20/more%20than%20just%20a%20door/desktop.png" alt="Wood-finish Petra steel entrance door" width={1254} height={1254} sizes="(max-width: 767px) 100vw, 45vw" />
        </picture>
      </div>

      <div className="home-about__who">
        <picture className="home-about__materials">
          <source media="(max-width: 767px)" srcSet="/petra%20story%20/who%20we%20are/mobile.png" width={1939} height={811} />
          <Image src="/petra%20story%20/who%20we%20are/desktop.png" alt="Petra wood-finish steel door shown in layers with its steel frame and locking system" width={1254} height={1254} sizes="(max-width: 767px) 100vw, 30vw" />
        </picture>
        <div className="home-about__who-copy">
          <p className="home-about__eyebrow">Who we are</p>
          <h2>Engineered for India.<br />Inspired by the world.</h2>
          <p>An Ecoline Infra initiative bringing modern engineering, timeless finishes and sustainable choices to Indian homes.</p>
        </div>
      </div>

      <div className="home-about__principles">
        <p className="home-about__eyebrow">Built on four principles</p>
        <ul>
          {principles.map((principle) => (
            <li key={principle.name}>
              <Image src={principle.icon} alt="" width={1024} height={1024} />
              <span>{principle.name}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="home-about__pillars">
        <article className="home-about__pillar home-about__pillar--mission">
          <p className="home-about__eyebrow">Our mission</p>
          <h2>Better doors.<br />Better living.</h2>
        </article>
        <article className="home-about__pillar home-about__pillar--vision">
          <p className="home-about__eyebrow">Our vision</p>
          <h2>Building tomorrow.<br />Responsibly.</h2>
        </article>
      </div>
    </section>
  );
}
