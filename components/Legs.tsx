import { WIRES, wireClass } from "@/lib/wires";
import styles from "./Legs.module.css";

/** Les fils qui continuent de descendre, de la broche `from` (0 à 7) à la dernière. Décoratif. */
export default function Legs({ from = 0 }: { from?: number }) {
  return (
    <div className={styles.legs} aria-hidden="true">
      {Array.from({ length: Math.max(0, WIRES - from) }, (_, k) => k + from).map((i) => (
        <span key={i} className={`${styles.leg} ${wireClass(i)}`} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </div>
  );
}
