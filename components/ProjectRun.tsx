import Image from "next/image";
import type { Project, ProjectStatus } from "@/lib/i18n";
import { projectAnchor, wireClass } from "@/lib/wires";
import Legs from "./Legs";
import run from "./Run.module.css";
import styles from "./ProjectRun.module.css";

type Props = { project: Project; wire: number; statusLabels: Record<ProjectStatus, string>; newTabLabel: string };

/**
 * Un projet au bout de son fil, entièrement piloté par content/*.json.
 * Sans image (`image: null`), rien n'est affiché à sa place. Avec une image
 * ({ src: "/projects/x.webp", alt }), elle apparaît sous le fil, en 16:10, sans toucher au composant.
 */
export default function ProjectRun({ project, wire, statusLabels, newTabLabel }: Props) {
  const anchor = projectAnchor(project.id);
  return (
    <li id={anchor} className={run.item} tabIndex={-1}>
      <Legs from={wire + 1} />
      <article aria-labelledby={`${anchor}-title`}>
        <div className={run.name}>
          <span className={`${run.turn} ${wireClass(wire)}`} style={{ "--i": wire } as React.CSSProperties} data-wire aria-hidden="true" />
          <h3 id={`${anchor}-title`} className={styles.title}>
            {project.title}
          </h3>
        </div>

        <div className={run.body}>
          {project.image && (
            <div className={styles.media}>
              <Image src={project.image.src} alt={project.image.alt} fill loading="lazy" sizes="(max-width: 1023px) 100vw, 680px" />
            </div>
          )}

          {project.facts.length > 0 && (
            <dl className={styles.facts}>
              {project.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className={styles.columns}>
            <p className={styles.description}>{project.description}</p>
            <div className={styles.side}>
              {project.status && <p className={styles.status}>{statusLabels[project.status]}</p>}
              <ul className={styles.stack}>
                {project.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {project.links.length > 0 && (
                <ul className={styles.links}>
                  {project.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="link" target="_blank" rel="noopener noreferrer">
                        {l.label}
                        <span className="sr-only"> {newTabLabel}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
