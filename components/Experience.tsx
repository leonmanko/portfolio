import type { Dictionary } from "@/lib/i18n";
import { experienceAnchor, wireClass } from "@/lib/wires";
import Legs from "./Legs";
import run from "./Run.module.css";
import styles from "./Experience.module.css";

export default function Experience({ experience }: { experience: Dictionary["experience"] }) {
  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-title">
      <div className={`container ${run.run}`}>
        <div className={run.head}>
          <h2 id="experience-title" className={`${run.title} ${run.sticky}`}>
            {experience.title}
          </h2>
        </div>
        <ol>
          {experience.items.map((item, i) => (
            <li key={item.org} id={experienceAnchor(item.org)} className={run.item} tabIndex={-1}>
              <Legs from={i + 1} />
              <div className={run.name}>
                <span className={`${run.turn} ${wireClass(i)}`} style={{ "--i": i } as React.CSSProperties} data-wire aria-hidden="true" />
                <h3 className={i === 0 ? styles.major : styles.minor}>{item.org}</h3>
              </div>
              <div className={`${run.body} ${styles.body}`}>
                <div>
                  <p className={styles.role}>{item.role}</p>
                  <p>{item.period}</p>
                  <p>{item.place}</p>
                </div>
                <div className={styles.text}>
                  {item.tagline && (
                    <p className={styles.tagline} lang="en">
                      {item.tagline}
                    </p>
                  )}
                  <p>{item.description}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
