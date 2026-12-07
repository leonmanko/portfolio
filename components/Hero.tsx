import type { Dictionary } from "@/lib/i18n";
import { profileLinks } from "@/lib/i18n";
import Globe from "./Globe";
import TopoBackground from "./TopoBackground";
import styles from "./Hero.module.css";

type Props = { dict: Dictionary };

/** Un mot découpé en lettres pour l'apparition lettre par lettre (components/Motion.tsx). */
function Letters({ word }: { word: string }) {
  return Array.from(word.toLocaleUpperCase("fr")).map((ch, i) => (
    <span key={i} className={styles.letter} data-intro="letter">
      {ch}
    </span>
  ));
}

export default function Hero({ dict }: Props) {
  const { hero } = dict;
  const { github, linkedin } = profileLinks(dict);
  const lines = [hero.slogan.line1, hero.slogan.line2];

  return (
    <section className={styles.hero} id="top" aria-labelledby="hero-name">
      <TopoBackground />
      <div className={`container ${styles.inner}`}>
        <div className={styles.stage}>
          <Globe label={hero.globeLabel} />

          <h1 className={styles.name} id="hero-name">
            <span className="sr-only">{hero.fullName}</span>
            <span className={`${styles.line} ${styles.first}`} aria-hidden="true">
              <Letters word={hero.firstName} />
            </span>
            <span className={`${styles.line} ${styles.last}`} aria-hidden="true">
              <Letters word={hero.lastName} />
            </span>
          </h1>

          <div className={styles.lower}>
            <p className={styles.slogan}>
              {lines.map((l, i) => (
                <span key={i} className={styles.sloganLine} data-intro="line">
                  {l.before}
                  <em>{l.accent}</em>
                  {l.after}
                </span>
              ))}
            </p>
            <div className={styles.role} data-intro="fade">
              <p className={styles.roleTitle}>{hero.role}</p>
              <p className={styles.description}>{hero.description}</p>
            </div>
          </div>
        </div>

        <div className={styles.bottom} data-intro="fade">
          <div className={styles.buttons}>
            <a href="#projects" className="btn btn-primary">
              {hero.buttons.projects}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a href={github} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
              {hero.buttons.github}
              <span className="sr-only"> {dict.a11y.newTab}</span>
            </a>
            <a href={linkedin} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
              {hero.buttons.linkedin}
              <span className="sr-only"> {dict.a11y.newTab}</span>
            </a>
          </div>

          <p className={styles.scroll} aria-hidden="true">
            <span className={styles.scrollLine} />
            {hero.scroll}
          </p>

          <ul className={styles.cards}>
            {hero.cards.map((card) => (
              <li key={card.title} className={styles.card}>
                <p className={styles.cardDate}>
                  {card.place && <span className="place-mark" aria-hidden="true" />}
                  {card.date}
                </p>
                <p className={styles.cardTitle}>{card.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
