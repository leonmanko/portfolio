import type { Dictionary } from "@/lib/i18n";
import ProjectRun from "./ProjectRun";
import run from "./Run.module.css";

type Props = { projects: Dictionary["projects"]; newTabLabel: string; firstWire: number };

/** Chaque projet prend le fil suivant. `firstWire` : la première broche libre après les expériences. */
export default function Projects({ projects, newTabLabel, firstWire }: Props) {
  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title">
      <div className={`container ${run.run}`}>
        <div className={run.head}>
          <div className={run.sticky}>
            <h2 id="projects-title" className={run.title}>
              {projects.title}
            </h2>
            <p className={run.note}>{projects.note}</p>
          </div>
        </div>
        <ul>
          {projects.items.map((p, i) => (
            <ProjectRun key={p.id} project={p} wire={firstWire + i} statusLabels={projects.statusLabels} newTabLabel={newTabLabel} />
          ))}
        </ul>
      </div>
    </section>
  );
}
