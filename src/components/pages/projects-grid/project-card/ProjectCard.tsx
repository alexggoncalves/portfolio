import "./ProjectCard.scss"

import { useRef, type MouseEvent } from "react";
import { Link } from "react-router";
import { type Project } from "../../../../data/content";
import useMediaQuery, { MOBILE_QUERY } from "../../../../utils/useMediaQuery";
import { prefetchProject } from "../../../../utils/prefetchMedia";
import useProjectViewerStore from "../../../../stores/projectViewerStore";
import ProjectCardTags from "./ProjectCardTags";

type ProjectCardProps = {
    project: Project;
    route: string;
    variant?: "full" | "thumbnail";
};

function ProjectCard({ project, route, variant = "full" }: ProjectCardProps) {
    const isMobile = useMediaQuery(MOBILE_QUERY);
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
    const setExpandOrigin = useProjectViewerStore((s) => s.setExpandOrigin);
    const imgRef = useRef<HTMLImageElement>(null);

    const warm = () => { prefetchProject(project); };

    // Hand the thumbnail to the viewer so it expands from here. The Link navigates as usual.
    const open = (e: MouseEvent) => {
        // Drags and ctrl/cmd/shift clicks (new tab) behave normally
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;

        const img = imgRef.current;
        if (img?.complete && !reducedMotion) setExpandOrigin(img);
    };

    const maxTags = isMobile ? 3 : 2;

    return (
        <Link
            to={route}
            onClick={open}
            className={`project-card project-card--${variant}`}
            draggable={false}
            onPointerEnter={warm}
            onFocus={warm}
            onPointerDown={warm}
        >
            <div className="project-card__image">
                <img
                    ref={imgRef}
                    src={project.thumbnailSrc}
                    draggable={false}
                    loading="lazy"
                    alt=""
                />
                <div className="project-card__year glass">{project.year}</div>
                {variant === "full" && <ProjectCardTags tagIds={project.tags} maxTags={maxTags} />}
            </div>

            {variant === "full" &&
                <div className="project-card__text">
                    <h3 className="project-card__title">{project.title}</h3>
                    <p className="project-card__subtitle">{project.subtitle}</p>
                </div>
            }
        </Link>
    );
}

export default ProjectCard;