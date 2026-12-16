import type { ReactNode } from "react";
import type { Project } from "../../../../data/content";
import ProjectTags from "./ProjectTags";

function ProjectHeading({ project, action }: { project: Project; action?: ReactNode }) {
    return (
        <div className="project-details__heading">
            <div className="project-details__title-row">
                <div>
                    <p className="project-details__title" data-flip-id="title">{project.title}</p>
                    <p className="project-details__subtitle" data-flip-id="subtitle">{project.subtitle}</p>
                </div>

                {action}
            </div>
            <ProjectTags tagIds={project.tags} data-flip-id="tags" />
        </div>
    );
}

export default ProjectHeading;