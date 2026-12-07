import Image from "next/image";
import type { Project, ProjectStatus } from "@/lib/i18n";
import styles from "./ProjectCard.module.css";

type Props = {
  project: Project;
  statusLabels: Record<ProjectStatus, string>;
  newTabLabel: string;
  wide: boolean;
};

/**
 * Carte de projet, entièrement pilotée par content/*.json.
 * Sans image (`image: null`), rien n'est affiché à sa place. Avec une image
 * ({ src: "/projects/x.webp", alt }), elle apparaît en haut, en 16:10, sans toucher au composant.
 */
export default function ProjectCard({ project, statusLabels, newTabLabel, wide }: Props) {
  const titleId = `project-${project.id}`;
  return (
    <article className={`${styles.card} ${wide ? styles.wide : ""}`} aria-labelledby={titleId}>
      {project.image && (
        <div className={styles.media}>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            loading="lazy"
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 640px"
          />
        </div>
      )}

      <div className={styles.meta}>
        <span className={styles.num}>{project.num}</span>
        {project.status && <span className="chip">{statusLabels[project.status]}</span>}
      </div>

      <h3 id={titleId} className={styles.title}>
        {project.title}
      </h3>
      <p className={styles.description}>{project.description}</p>

      {project.facts.length > 0 && (
        <dl className={styles.facts}>
          {project.facts.map((f) => (
            <div key={f.label} className={styles.fact}>
              <dt className="label">{f.label}</dt>
              <dd className={styles.factValue}>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className={styles.footer}>
        <ul className={styles.stack}>
          {project.stack.map((s) => (
            <li key={s} className="chip">
              {s}
            </li>
          ))}
        </ul>
        {project.links.length > 0 && (
          <ul className={styles.links}>
            {project.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="link" target="_blank" rel="noopener noreferrer">
                  {l.label}
                  <span aria-hidden="true"> ↗</span>
                  <span className="sr-only"> {newTabLabel}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
