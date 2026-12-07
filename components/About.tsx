import type { Dictionary } from "@/lib/i18n";
import styles from "./About.module.css";

export default function About({ about }: { about: Dictionary["about"] }) {
  return (
    <section id="about" className="section" tabIndex={-1} aria-labelledby="about-title">
      <div className={`container ${styles.grid}`} data-reveal>
        <div className={styles.head}>
          <p className="label">{about.kicker}</p>
          <h2 id="about-title" className="section-title">
            {about.title}
          </h2>
        </div>
        <div className={styles.body}>
          {about.paragraphs.map((p, i) => (
            <p key={i} className={styles.paragraph}>
              {p}
            </p>
          ))}
          <dl className={styles.facts}>
            {about.facts.map((f) => (
              <div key={f.label} className={styles.fact}>
                <dt className="label">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
