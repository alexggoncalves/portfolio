import "./ProjectViewer.scss";
import "./media-viewer/MediaViewer.scss"
import "./project-details/ProjectDetails.scss"

import { firstThumbnailSrc, getProjectById, type Project } from "../../../data/content";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ReturnButton from "./ReturnButton";
import ExpandingImage from "./ExpandingImage";
import useProjectViewerStore from "../../../stores/projectViewerStore";
import MediaPlayer from "./media-viewer/MediaViewer";
import useMediaQuery, { MOBILE_QUERY } from "../../../utils/useMediaQuery";
import ProjectWindows from "./project-details/ProjectWindows";
import ProjectDrawer from "./project-details/ProjectDrawer";
import useFirstImageReady from "../../../hooks/useFirstImageReady";
import { PlusIcon } from "../../ui/Icons";

type ProjectViewerProps = {
    projectId: string | null,
    isOpen: boolean
};

// Expand animation state
type ExpandState = "expanding" | "revealing" | "done";

function ProjectViewer({ projectId, isOpen }: ProjectViewerProps) {
    const isMobile = useMediaQuery(MOBILE_QUERY);
    const isShort = useMediaQuery("(max-height: 500px)");
    const interfaceHidden = useProjectViewerStore((s) => s.interfaceHidden);
    const setInterfaceHidden = useProjectViewerStore((s) => s.setInterfaceHidden);

    // Find project by ID
    const project: Project | null = useMemo(() => {
        if (!projectId) return null;

        return getProjectById(projectId);
    }, [projectId]);

    // Details window/drawer state
    const [detailsOpen, setDetailsOpen] = useState(false);

    // Show hidden interface when project window closes
    useEffect(() => {
        if (!isOpen) setInterfaceHidden(false);
    }, [isOpen, setInterfaceHidden]);

    // Take the clicked card's image
    const [origin] = useState(() => useProjectViewerStore.getState().expandOrigin);
    const clearExpandOrigin = useProjectViewerStore((s) => s.clearExpandOrigin);
    useEffect(() => clearExpandOrigin(), [clearExpandOrigin]);

    // Opening animation
    const [expanded, setExpanded] = useState(false);
    const [dimmed, setDimmed] = useState(false);
    const markExpanded = useCallback(() => setExpanded(true), []);
    const markDimmed = useCallback(() => setDimmed(true), []);

    const viewerRef = useRef<HTMLDivElement>(null);
    const firstImageReady = useFirstImageReady(viewerRef, isOpen);

    const revealing = expanded && firstImageReady;
    const phase: ExpandState = !revealing ? "expanding" : !dimmed ? "revealing" : "done";

    const open = isOpen && expanded;

    if (!project) return null;

    const className = [
        "project-viewer",
        `project-viewer--${[phase]}`,
        open && "open",
        !isOpen && "project-viewer--closing",
        interfaceHidden && "ui-hidden",
    ].filter(Boolean).join(" ");

    return (
        <div ref={viewerRef} className={className}>
            {/* Background: the expanding, then dimmed, first image */}
            <ExpandingImage
                from={origin?.rect ?? null}
                thumbnailSrc={origin?.src ?? null}
                firstImageSrc={firstThumbnailSrc(project)}
                dimmed={revealing}
                onExpanded={markExpanded}
                onDimmed={markDimmed}
            />

            {/* Media Player */}
            <MediaPlayer key={project.id} project={project} enabled={open} />

            {/* ReturnButton */}
            <ReturnButton enabled={open} />

            {/* Project Details */}
            {isMobile ?
                <ProjectDrawer
                    project={project}
                    peek={!isShort}
                    open={isShort ? detailsOpen : undefined}
                    onOpenChange={setDetailsOpen}
                />
                : <ProjectWindows
                    project={project}
                    inert={interfaceHidden}
                />
            }

            {/* Short screen drawer button */}
            {isShort && (
                <button
                    type="button"
                    className="button--glass glass project-viewer__info-button"
                    onClick={() => setDetailsOpen(true)}
                    aria-expanded={detailsOpen}
                >
                    <PlusIcon />
                    More details
                </button>
            )}
        </div>
    );
}

export default ProjectViewer;