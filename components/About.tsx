import type { Dictionary } from "@/lib/i18n";
import { WIRES, wireClass } from "@/lib/wires";
import Legs from "./Legs";
import styles from "./About.module.css";

/** « Les deux côtés de l'IT » : le câble passe entre le titre et le texte. */
export default function About({ about }: { about: Dictionary["about"] }) {
  const [lead, ...rest] = about.paragraphs;
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title">
      <div className={`container ${styles.grid}`}>
        <h2 id="about-title" className={styles.title}>
          {about.title}
        </h2>
        <div className={styles.cable}>
          <Legs />
          {/* téléphone et tablette : le même faisceau, à l'horizontale */}
          <div className={styles.flat} aria-hidden="true">
            {Array.from({ length: WIRES }, (_, i) => (
              <span key={i} className={wireClass(i)} />
            ))}
          </div>
        </div>
        <div className={styles.text}>
          <p className={styles.lead}>{lead}</p>
          {rest.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <dl className={styles.facts}>
          {about.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
