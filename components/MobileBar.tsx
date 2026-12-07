"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import styles from "./MobileBar.module.css";

type Props = { contact: Dictionary["contact"]; newTabLabel: string };

/** Barre d'action fixe en bas d'écran, sur mobile, après le hero (DESIGN.md § 10). */
export default function MobileBar({ contact, newTabLabel }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setVisible(!!entry && !entry.isIntersecting), {
      rootMargin: "0px 0px -40% 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <div className={styles.bar} data-visible={visible} inert={!visible}>
      <a href={`mailto:${contact.email}`} className={`btn btn-accent ${styles.main}`}>
        {contact.emailCta}
      </a>
      <a href={contact.whatsapp.href} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
        {contact.whatsapp.label}
        <span className="sr-only"> {newTabLabel}</span>
      </a>
    </div>
  );
}
