import type { Dictionary } from "@/lib/i18n";
import LogoMark from "./LogoMark";
import styles from "./Footer.module.css";

export default function Footer({ footer }: { footer: Dictionary["footer"] }) {
  return (
    <footer className={`container ${styles.row}`}>
      <LogoMark className={styles.mark} />
      <p>{footer.copyright}</p>
      <p>{footer.place}</p>
      <a href="#main" className="link">
        {footer.backToTop}
      </a>
    </footer>
  );
}
