import type { Dictionary } from "@/lib/i18n";
import { profileLinks } from "@/lib/i18n";
import { wireClass, wireEntries } from "@/lib/wires";
import styles from "./Hero.module.css";

/** Le nom, puis les huit fils : chacun est un lien vers l'expérience ou le projet qu'il alimente. */
export default function Hero({ dict }: { dict: Dictionary }) {
  const { hero, nav } = dict;
  const { github, linkedin } = profileLinks(dict);
  const label = (id: string) => nav.items.find((i) => i.id === id)?.label ?? "";

  return (
    <section className={styles.hero} id="top" aria-labelledby="hero-name">
      <div className={`container ${styles.inner}`}>
        <h1 className={styles.name} id="hero-name">
          <span className="sr-only">{hero.fullName}</span>
          <span aria-hidden="true">
            {hero.firstName} <span className={styles.last}>{hero.lastName}</span>
          </span>
        </h1>

        <div className={styles.intro}>
          <p className={styles.slogan}>
            <span>{hero.slogan.line1}</span> <span>{hero.slogan.line2}</span>
          </p>
          <div className={styles.actions}>
            <a href="#projects" className="btn">
              {hero.buttons.projects}
            </a>
            <a href={github} className="link" target="_blank" rel="noopener noreferrer">
              {hero.buttons.github}
              <span className="sr-only"> {dict.a11y.newTab}</span>
            </a>
            <a href={linkedin} className="link" target="_blank" rel="noopener noreferrer">
              {hero.buttons.linkedin}
              <span className="sr-only"> {dict.a11y.newTab}</span>
            </a>
          </div>
          <p className={styles.description}>{hero.description}</p>
        </div>

        <nav className={styles.fan} aria-label={`${label("experience")}, ${label("projects")}`}>
          <ul>
            {wireEntries(dict).map((w, i) => (
              <li key={w.href} className={`${styles.wire} ${wireClass(i)}`} style={{ "--i": i } as React.CSSProperties}>
                <a href={w.href}>{w.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
