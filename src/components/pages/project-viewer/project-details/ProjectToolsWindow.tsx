import { getToolById } from "../../../../data/content";

function ProjectToolsWindow({ tools }: { tools: string[] }) {
    if (tools)
        return (
            <>
                <div className="project-tools">
                    {tools?.map((tool, i) => {
                        const icon = getToolById(tool);
                        const isLast = i >= tools.length - 1
                        if (icon)
                            return (
                                <>
                                    <div key={i} className="project-tools__tool">
                                        <span>{icon.title}</span>
                                        <img src={icon.src} />
                                    </div>
                                    {!isLast && <div className="list-separator" aria-hidden={true} />}
                                </>
                            )
                    })}
                </div>
            </>
        );
}

export default ProjectToolsWindow;
