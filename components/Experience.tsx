import type { Dictionary } from "@/lib/i18n";
import styles from "./Experience.module.css";

export default function Experience({ experience }: { experience: Dictionary["experience"] }) {
  return (
    <section id="experience" className="section" tabIndex={-1} aria-labelledby="experience-title">
      <div className="container">
        <div className={styles.head} data-reveal>
          <p className="label">{experience.kicker}</p>
          <h2 id="experience-title" className="section-title">
            {experience.title}
          </h2>
        </div>
        <ol className={styles.list}>
          {/* La première expérience (VEXYON) est la plus importante : nom beaucoup plus grand. */}
          {experience.items.map((item, i) => (
            <li key={item.org} className={styles.item} data-reveal>
              <div className={styles.orgCol}>
                <h3 className={`${styles.org} ${i === 0 ? styles.major : styles.minor}`}>{item.org}</h3>
                {item.tagline && (
                  <p className={styles.tagline} lang="en">
                    {item.tagline}
                  </p>
                )}
              </div>
              <div className={styles.detail}>
                <p className={styles.period}>{item.period}</p>
                <p className={styles.role}>{item.role}</p>
                <p className={styles.description}>{item.description}</p>
                <p className={styles.place}>
                  <span className="place-mark" aria-hidden="true" />
                  {item.place}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
