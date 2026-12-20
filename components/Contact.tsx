import type { Dictionary, Locale } from "@/lib/i18n";
import { wireClass } from "@/lib/wires";
import LocalTime from "./LocalTime";
import styles from "./Contact.module.css";

type Props = { locale: Locale; contact: Dictionary["contact"]; newTabLabel: string };

/** Les quatre paires du câble (fil plein, jumeau rayé) : orange, vert, bleu, brun. Indices de broches. */
const PAIRS = [
  { solid: 1, striped: 0 },
  { solid: 5, striped: 2 },
  { solid: 3, striped: 4 },
  { solid: 7, striped: 6 },
] as const;

/** L'autre bout du câble : quatre paires, quatre moyens de joindre Léon. */
export default function Contact({ locale, contact, newTabLabel }: Props) {
  const channels = [
    { href: `mailto:${contact.email}`, label: contact.email, detail: null, external: false },
    { href: contact.whatsapp.href, label: contact.whatsapp.label, detail: contact.whatsapp.display, external: true },
    ...contact.links.map((l) => ({ ...l, detail: null, external: true })),
  ];
  return (
    <section id="contact" className={styles.contact} tabIndex={-1} aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title" className={styles.title}>
          {contact.title} <span>{contact.subtitle}</span>
        </h2>
        <LocalTime locale={locale} template={contact.localTime} className={styles.time} />
        <ul className={styles.channels}>
          {channels.map((c, i) => {
            const pair = PAIRS[i % PAIRS.length] ?? PAIRS[0];
            return (
              <li key={c.href} className={`${styles.channel} ${wireClass(pair.solid)}`}>
                <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <span className={styles.label}>{c.label}</span>
                  {c.detail && <span className={styles.detail}>{c.detail}</span>}
                  {c.external && <span className="sr-only"> {newTabLabel}</span>}
                </a>
                <span className={`${styles.twin} ${wireClass(pair.striped)}`} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
