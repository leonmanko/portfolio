import type { Dictionary } from "@/lib/i18n";
import styles from "./Footer.module.css";

export default function Footer({ footer }: { footer: Dictionary["footer"] }) {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.row}`}>
        <p>
          {footer.copyright}
          <span className={styles.sep} aria-hidden="true">
            ·
          </span>
          <span className={styles.place}>
            <span className="place-mark" aria-hidden="true" />
            {footer.place}
          </span>
        </p>
        <a href="#main" className="link">
          {footer.backToTop} <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
