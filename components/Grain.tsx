import styles from "./Grain.module.css";

/** Bruit SVG sur toute la page (DESIGN.md § 4) : une tuile rastérisée une fois, répétée. */
export default function Grain() {
  return <div className={styles.grain} aria-hidden="true" />;
}
