import { type CSSProperties, type Dispatch, type SetStateAction } from "react";
import type { Media, MediaSlide } from "../../../../data/content";
import MediaThumbnail from "./MediaThumbnail";
import ThumbnailStrip from "../../../ui/ThumbnailStrip";

export function getSlideItems(slide: MediaSlide): Media[] {
    switch (slide.type) {
        case "single": return [slide.media];
        case "row": return slide.items;
        case "column": return slide.items;
    }
}

type MediaStripProps = {
    slides: MediaSlide[];
    index: number;
    setIndex: Dispatch<SetStateAction<number>>;
    enabled: boolean;
};

function MediaStrip({ slides, index, setIndex, enabled }: MediaStripProps) {
    return (
        <ThumbnailStrip
            className="media-strip glass"
            ariaLabel="Media thumbnails"
            itemNoun="slide"
            items={slides}
            index={index}
            onIndexChange={setIndex}
            keyboard={enabled}
            getItemLabel={(s, i) => `Slide ${i + 1} of ${slides.length}${s.title ? `: ${s.title}` : ""}`}
            getItemProps={(s) => ({
                className: `media-strip__slide media-strip__slide--${s.type}`,
                style: { "--count": getSlideItems(s).length } as CSSProperties,
                title: s.title,
            })}
            renderItem={(s) =>
                getSlideItems(s).map((media, j) => <MediaThumbnail key={j} media={media} />)
            }
        />
    )
}

export default MediaStrip;
