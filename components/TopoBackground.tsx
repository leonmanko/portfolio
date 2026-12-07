import styles from "./TopoBackground.module.css";

/** Carte topographique en fond du hero, générée au build (scripts/build-topo.mjs). */
export default function TopoBackground() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG décoratif statique, rien à optimiser
    <img className={styles.topo} src="/data/topo.svg" alt="" aria-hidden="true" decoding="async" fetchPriority="low" />
  );
}
