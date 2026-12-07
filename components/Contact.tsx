import type { Dictionary, Locale } from "@/lib/i18n";
import LocalTime from "./LocalTime";
import styles from "./Contact.module.css";

type Props = { locale: Locale; contact: Dictionary["contact"]; newTabLabel: string };

export default function Contact({ locale, contact, newTabLabel }: Props) {
  return (
    <section id="contact" className="section" tabIndex={-1} aria-labelledby="contact-title">
      <div className="container">
        <p className="label" data-reveal>
          {contact.kicker}
        </p>
        <h2 id="contact-title" className={styles.title} data-reveal>
          <span className={styles.titleMain}>{contact.title}</span>{" "}
          <span className={styles.subtitle}>{contact.subtitle}</span>
        </h2>

        <div className={styles.body} data-reveal>
          <a href={`mailto:${contact.email}`} className={styles.email}>
            {contact.email}
          </a>
          <LocalTime locale={locale} template={contact.localTime} className={styles.time} />
          <ul className={styles.buttons}>
            <li>
              <a href={contact.whatsapp.href} className="btn btn-accent" target="_blank" rel="noopener noreferrer">
                {contact.whatsapp.label}
                <span className={styles.phone}>{contact.whatsapp.display}</span>
                <span className="sr-only"> {newTabLabel}</span>
              </a>
            </li>
            {contact.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
                  {l.label}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> {newTabLabel}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
