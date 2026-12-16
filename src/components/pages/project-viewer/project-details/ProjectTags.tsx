import { getTagsById } from "../../../../data/content";

import type { HTMLAttributes } from "react";

function ProjectTags({ tagIds ,...rest}: { tagIds: string[] } & HTMLAttributes<HTMLDivElement>) {
    if (!tagIds) return;

    const tags = getTagsById(tagIds);

    if (tags)
        return (
            <div className="project-details__tags" {...rest}>
                {tags.map((tag, i) => {
                    return (
                        <div
                            key={i}
                            style={{backgroundColor: tag.color,}}
                        >
                            <span>{tag.name.toUpperCase()}</span>
                        </div>
                    );
                })}
            </div>
        );
}

export default ProjectTags;
