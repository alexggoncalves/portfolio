import { type Project } from "../../../../data/content";

import { MinimizeIcon } from "../../../ui/Icons";
import { WindowActionButton } from "../../../ui/Buttons";
import type { Panel } from "./ProjectWindows";
import ProjectHeading from "./ProjectHeading";
import Window from "../../../ui/Window";
import ProjectDetails from "./ProjectDetails";
import type { ReactNode } from "react";

type ProjectDetailsWindowProps = {
    project: Project;
    panel?: Panel;
    onTogglePanel?: (panel: "tools" | "team") => void;
    minimize: () => void;
    maximizeButton: ReactNode
}

function ProjectDetailsWindow({ project, panel, onTogglePanel, minimize, maximizeButton }: ProjectDetailsWindowProps) {
    if (!project) return;
    return (
        <>
            <Window
                title="Project details"
                className="project-details__window"
                headerLeft={<>
                    <span>Project</span>
                    <span aria-hidden={true}>•</span>
                    <span>{project.year}</span>
                </>}
                headerRight={
                    <WindowActionButton onAction={minimize} label={`Close project info window${panel ? "s" : ""}`}>
                        <MinimizeIcon />
                    </WindowActionButton>
                }
            >
                <ProjectHeading project={project} action={maximizeButton}/>
                <ProjectDetails project={project} panel={panel} onTogglePanel={onTogglePanel} />
            </Window>

        </>
    );
}

export default ProjectDetailsWindow;
