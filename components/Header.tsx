"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { currentSectionId, getLenis } from "@/lib/motion";
import styles from "./Header.module.css";

type Props = { locale: Locale; nav: Dictionary["nav"] };

const SECTION_IDS = ["about", "experience", "projects", "stack", "contact"];

export default function Header({ locale, nav }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // En haut de page : transparent. Ensuite : caché en descendant, affiché (avec fond) en remontant.
  const [bar, setBar] = useState<"top" | "hidden" | "shown">("top");
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y < 80) setBar("top");
      else if (y > lastY + 6) setBar("hidden");
      else if (y < lastY - 6) setBar("shown");
      else return; // petit mouvement : on garde l'état et la référence
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Menu ouvert : défilement bloqué, focus piégé dans le panneau, Échap pour fermer.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const toggle = toggleRef.current;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.classList.add("menu-locked");

    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // Repasser en largeur ordinateur ferme le menu.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setOpen(false);

    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      document.documentElement.classList.remove("menu-locked");
      lenis?.start();
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  // Changer de langue en gardant la section en cours.
  const switchTo = (target: Locale) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (target === locale || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const id = currentSectionId(SECTION_IDS);
    router.push(`/${target}${id ? `#${id}` : ""}`);
  };

  const langSwitch = (
    <div className={styles.lang} role="group" aria-label={nav.langSwitch.ariaLabel}>
      {(["fr", "en"] as const).map((l) => (
        <a
          key={l}
          href={`/${l}`}
          hrefLang={l}
          lang={l}
          className={styles.langItem}
          aria-current={l === locale ? "true" : undefined}
          onClick={switchTo(l)}
        >
          {nav.langSwitch[l]}
        </a>
      ))}
    </div>
  );

  const links = (onClick?: () => void) =>
    nav.items.map((item) => (
      <li key={item.id}>
        <a href={`#${item.id}`} onClick={onClick}>
          <span className={styles.num}>{item.num}</span> {item.label}
        </a>
      </li>
    ));

  return (
    <header
      className={styles.header}
      data-intro="fade"
      // Un en-tête caché réapparaît dès qu'un de ses liens reçoit le focus au clavier.
      data-state={open ? "shown" : bar}
      onFocus={() => bar === "hidden" && setBar("shown")}
    >
      <div className={`container ${styles.bar}`}>
        <a href={`/${locale}`} className={styles.logo}>
          <span className={styles.mark} aria-hidden="true">
            LM
          </span>
          <span className={styles.logoText}>{nav.logoText}</span>
        </a>

        <nav className={styles.nav} aria-label={nav.ariaLabel}>
          <ul>{links()}</ul>
        </nav>

        <div className={styles.end}>
          {langSwitch}
          <a href="#contact" className={`btn btn-accent ${styles.cta}`}>
            {nav.cta}
          </a>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.menu.closeLabel : nav.menu.openLabel}
            onClick={() => setOpen((o) => !o)}
          >
            {nav.menu.open}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={panelRef}
        className={styles.panel}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={nav.ariaLabel}
        hidden={!open}
      >
        <div className={`container ${styles.panelBar}`}>
          <span className={styles.logo} aria-hidden="true">
            <span className={styles.mark}>LM</span>
            <span className={styles.logoText}>{nav.logoText}</span>
          </span>
          <button type="button" className={styles.toggle} aria-label={nav.menu.closeLabel} onClick={() => setOpen(false)}>
            {nav.menu.close}
          </button>
        </div>
        <nav className={`container ${styles.panelNav}`} aria-label={nav.ariaLabel}>
          <ul>{links(() => setOpen(false))}</ul>
          <div className={styles.panelEnd}>
            {langSwitch}
            <a href="#contact" className="btn btn-accent" onClick={() => setOpen(false)}>
              {nav.cta}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
