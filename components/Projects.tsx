import type { Dictionary } from "@/lib/i18n";
import ProjectCard from "./ProjectCard";
import styles from "./Projects.module.css";

type Props = { projects: Dictionary["projects"]; newTabLabel: string };

/**
 * Largeur de chaque carte sur la grille de 12 colonnes (ordinateur), sans trou quel que soit le nombre :
 * les deux premiers en 6 + 6, les suivants par trois en 4 + 4 + 4 ; s'il en reste un, il prend
 * toute la largeur, s'il en reste deux, 6 + 6. Tablette : 2 colonnes. Mobile : 1 colonne.
 */
export function spans(count: number): (4 | 6 | 12)[] {
  return Array.from({ length: count }, (_, i) => {
    if (count === 1) return 12;
    if (i < 2) return 6;
    const rest = (count - 2) % 3;
    const lastRow = i >= count - rest;
    if (lastRow) return rest === 1 ? 12 : 6;
    return 4;
  });
}

export default function Projects({ projects, newTabLabel }: Props) {
  const layout = spans(projects.items.length);
  return (
    <section id="projects" className="section" tabIndex={-1} aria-labelledby="projects-title">
      <div className="container">
        <div className={styles.head} data-reveal>
          <div className={styles.titleBlock}>
            <p className="label">{projects.kicker}</p>
            <h2 id="projects-title" className="section-title">
              {projects.title}
            </h2>
          </div>
          <p className={styles.note}>{projects.note}</p>
        </div>
        <ul className={styles.grid}>
          {projects.items.map((p, i) => {
            const span = layout[i] ?? 4;
            const wide = span >= 6;
            return (
              <li key={p.id} className={`${styles.cell} ${styles[`span${span}`]}`} data-reveal>
                <ProjectCard project={p} statusLabels={projects.statusLabels} newTabLabel={newTabLabel} wide={wide} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
