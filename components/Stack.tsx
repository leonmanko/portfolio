import type { Dictionary } from "@/lib/i18n";
import styles from "./Stack.module.css";

/** Stack (DESIGN.md § 6.6) : groupes en grille, technos en chips. Ni barres de niveau, ni logos. */
export default function Stack({ stack }: { stack: Dictionary["stack"] }) {
  return (
    <section id="stack" className="section" tabIndex={-1} aria-labelledby="stack-title">
      <div className="container">
        <div className={styles.head} data-reveal>
          <p className="label">{stack.kicker}</p>
          <h2 id="stack-title" className="section-title">
            {stack.title}
          </h2>
        </div>
        <div className={styles.grid}>
          {stack.groups.map((g, i) => (
            <div key={g.name} className={styles.group} data-reveal>
              <h3 className={`label ${styles.name}`} id={`stack-${i}`}>
                {g.name}
              </h3>
              <ul className={styles.items} aria-labelledby={`stack-${i}`}>
                {g.items.map((item) => (
                  <li key={item} className={`chip ${styles.chip}`}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
