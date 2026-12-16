import { useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

import type { Project } from "../../../../data/content";
import Window from "../../../ui/Window";
import ProjectTools from "./ProjectToolsWindow";
import ProjectTeam from "./ProjectTeamWindow";
import { PlusIcon, CloseIcon } from "../../../ui/Icons";
import { WindowActionButton } from "../../../ui/Buttons";
import ProjectHeading from "./ProjectHeading";
import ProjectDetailsWindow from "./ProjectDetailsWindow";

gsap.registerPlugin(Flip);

export type Panel = "tools" | "team" | null;

// Selectors
const WINDOW = ".project-details__window";
const PANELS = ".project-tools__window, .project-team__window";

const FADING = `${WINDOW} :is(.window__header, .project-details__description, .project-details__actions)`; // everything that fades
const SLIDING = "[data-flip-id]";

const HEADING = ".project-details__heading";
const TITLE = '[data-flip-id="title"]';
const SUBTITLE = '[data-flip-id="subtitle"]';
const MAXIMIZE_BUTTON = ".project-viewer__heading-maximize";

// Looks
const NO_GLASS = {
    backgroundColor: "rgba(30, 30, 30, 0)",
    borderColor: "rgba(255, 255, 255, 0)",
    backdropFilter: "blur(0px)",
};

const GLASS = {
    backgroundColor: "rgba(30, 30, 30, 0.72)",
    borderColor: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(14px)",
};

const CAPTION_TITLE = {
    textShadow: "-1px 1px 4px rgba(30, 30, 30, 0.7), 0px 0px 4px rgba(92, 92, 92, 0.7)"
};
const WINDOW_TITLE = {
    textShadow: "-1px 1px 4px rgba(30, 30, 30, 0), 0px 0px 4px rgba(92, 92, 92, 0)"
};

const CAPTION_SUB = {
    color: "rgb(255, 255, 255)",
    textShadow: "-1px 1px 3px rgba(12, 12, 12, 0.7), 0 0px 4px rgba(92, 92, 92, 0.7)"
};
const WINDOW_SUB = {
    color: "rgb(220, 220, 220)",
    textShadow: "-1px 1px 3px rgba(12, 12, 12, 0), 0 0px 4px rgba(92, 92, 92, 0)"
};

const SLIDE = { duration: 0.7, ease: "power3.inOut" };

// Distance the heading moves so it aligns with the bottom left corner of the window
function offsetToCorner(window: Element, heading: Element) {
    const w = window.getBoundingClientRect();
    const h = heading.getBoundingClientRect();
    return {
        x: w.left - h.left,
        y: w.bottom - h.bottom,
    };
}

type ProjectWindowsProps = {
    project: Project;
    inert?: boolean;
}

function ProjectWindows({ project, inert }: ProjectWindowsProps) {
    const root = useRef<HTMLDivElement>(null);
    const flipState = useRef<Flip.FlipState | null>(null);
    const animating = useRef(false);

    const [minimized, setMinimized] = useState(false);
    const [panel, setPanel] = useState<Panel>(null);

    const togglePanel = (target: Exclude<Panel, null>) => {
        setPanel((current) => (current === target ? null : target));
    }

    const closePanel = () => {
        setPanel(null);
    };

    const setAnimating = (on: boolean) => {
        animating.current = on;
        root.current?.classList.toggle("is-animating", on);
    }

    const query = gsap.utils.selector(root);
    const { contextSafe } = useGSAP(() => {
        if (minimized) {
            setAnimating(false);
            return;
        }

        const state = flipState.current;
        if (!state) return; //
        flipState.current = null;

        // Maximize
        setAnimating(true);
        gsap.timeline({ defaults: { duration: 0.4 }, onComplete: () => setAnimating(false) })
            .add(Flip.from(state, { targets: query(SLIDING), scale: true, ...SLIDE }), 0)
            .fromTo(MAXIMIZE_BUTTON, { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0)
            .set(WINDOW, { ...NO_GLASS, backdropFilter: "none" }, 0)
            .fromTo(WINDOW, { ...NO_GLASS }, { ...GLASS, immediateRender: false }, 0.2)
            .fromTo(TITLE, { ...CAPTION_TITLE }, { ...WINDOW_TITLE }, 0.15)
            .fromTo(SUBTITLE, { ...CAPTION_SUB }, { ...WINDOW_SUB }, 0.15)
            .from(query(FADING), { opacity: 0, y: 10, duration: 0.4, stagger: 0.06 }, 0.35)
            .set(WINDOW, { clearProps: "backgroundColor,borderColor,backdropFilter" })
            .set([TITLE, SUBTITLE, query(FADING), MAXIMIZE_BUTTON], { clearProps: "all" });
    }, { dependencies: [minimized], scope: root });

    const maximize = contextSafe(() => {
        flipState.current = Flip.getState(query(SLIDING));
        setMinimized(false);
    });

    const minimize = contextSafe(() => {
        if (animating.current) return;
        setAnimating(true);

        const { x, y } = offsetToCorner(query(WINDOW)[0], query(HEADING)[0]);
        gsap.timeline({
            defaults: { duration: 0.2 },
            onComplete: () => {
                setMinimized(true);
                setPanel(null);
            },
        })
            .to(WINDOW, { ...NO_GLASS }, 0)
            .set(WINDOW, { backdropFilter: "none" }, 0.2)
            .to(query(`${FADING}, ${PANELS}`), { opacity: 0 }, 0)
            .to(TITLE, { ...CAPTION_TITLE }, 0)
            .to(SUBTITLE, { ...CAPTION_SUB }, 0)
            .to(HEADING, { x, y, ...SLIDE, duration: 0.7 }, 0)
            .to(MAXIMIZE_BUTTON, { opacity: 1, duration: 0.4 }, 0.3);;
    });

    const maximizeButton = (
        <button
            type="button"
            className="project-viewer__heading-maximize"
            aria-label={`Show project info: ${project.title}`}
            onClick={maximize}
            data-flip-id="maximize"
            inert={!minimized}
        >
            <PlusIcon />
        </button>
    );

    return (
        <div ref={root} className="project-viewer__overlay" inert={inert}>
            {minimized ? (
                <div className="project-viewer__heading">
                    <ProjectHeading
                        project={project}
                        action={maximizeButton}
                    />
                </div>
            ) : (
                <div className="project-viewer__windows">
                    <ProjectDetailsWindow
                        project={project}
                        panel={panel}
                        onTogglePanel={togglePanel}
                        minimize={minimize}
                        maximizeButton={maximizeButton}
                    />
                    <div className="project-viewer__panels">
                        <Window
                            title="Team"
                            className={`project-team__window ${panel === "tools" ? "is-open" : ""}`}
                            headerLeft={<span>Team</span>}
                            headerRight={
                                <WindowActionButton onAction={closePanel} label="Close team panel">
                                    <CloseIcon />
                                </WindowActionButton>
                            }
                        >
                            <ProjectTeam team={project.team} />
                        </Window>

                        <Window
                            title="Tools"
                            className={`project-tools__window ${panel === "team" && project.team ? "is-open" : ""}  `}
                            headerLeft={<span>Tools</span>}
                            headerRight={
                                <WindowActionButton onAction={closePanel} label="Close tools panel">
                                    <CloseIcon />
                                </WindowActionButton>
                            }
                        >
                            <ProjectTools tools={project.tools} />
                        </Window>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProjectWindows;