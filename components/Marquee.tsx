import styles from "./Marquee.module.css";

/** Bandeau défilant (DESIGN.md § 6.2). Décoratif : masqué aux lecteurs d'écran. Animé par Motion.tsx. */
export default function Marquee({ words }: { words: string[] }) {
  // Deux copies identiques : le défilement de -50 % boucle sans raccord visible.
  const run = (copy: number) =>
    words.map((w, i) => (
      <span key={`${copy}-${i}`} className={styles.group}>
        <span className={i % 2 === 0 ? styles.outline : undefined}>{w}</span>
        <span className={styles.slash}>/</span>
      </span>
    ));
  return (
    <div className={styles.marquee} aria-hidden="true">
      <div className={styles.track} data-marquee>
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}
