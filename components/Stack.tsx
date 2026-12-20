import type { Dictionary } from "@/lib/i18n";
import { wireClass } from "@/lib/wires";
import styles from "./Stack.module.css";

/** Le répartiteur : un fil par groupe, du code jusqu'à l'infrastructure. */
export default function Stack({ stack }: { stack: Dictionary["stack"] }) {
  return (
    <section id="stack" className={styles.stack} tabIndex={-1} aria-labelledby="stack-title">
      <div className="container">
        <h2 id="stack-title" className={styles.title}>
          {stack.title}
        </h2>
        <ul className={styles.panel}>
          {stack.groups.map((g, i) => (
            <li key={g.name} className={styles.group} style={{ "--k": i } as React.CSSProperties}>
              <span className={`${styles.drop} ${wireClass(i)}`} aria-hidden="true" />
              <h3 className={styles.name}>{g.name}</h3>
              <ul className={styles.items}>
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
