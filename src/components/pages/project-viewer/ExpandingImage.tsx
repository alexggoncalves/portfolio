import { useLayoutEffect, useRef } from "react";

type ExpandingImageProps = {
    from: DOMRect | null; // where the card's thumbnail was (null: no card, start full-screen)
    thumbnailSrc: string | null; // the card's thumbnail
    firstImageSrc: string | null; // small thumbnail of the project's first media (preloaded)
    dimmed: boolean; // darker and blurrier, as the background behind the media
    onExpanded: () => void;
    onDimmed: () => void;
};

// A rect as animatable CSS
const toBox = (rect: DOMRect) => ({
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: "10px",
});

const FULL_SCREEN = { left: "0px", top: "0px", width: "100%", height: "100%", borderRadius: "0px" };

function ExpandingImage({ from, thumbnailSrc, firstImageSrc, dimmed, onExpanded, onDimmed }: ExpandingImageProps) {
    const ref = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (!from) {
            onExpanded();
            return;
        }

        const animation = ref.current!.animate([toBox(from), FULL_SCREEN], {
            duration: 600,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            fill: "forwards",
        });
        animation.finished.then(onExpanded, () => { });
        return () => animation.cancel();
    }, [from, onExpanded]);

    return (
        <div
            ref={ref}
            className={`expanding-image ${dimmed ? "expanding-image--dimmed" : ""}`}
            style={from ? toBox(from) : FULL_SCREEN}
            onTransitionEnd={(e) => e.target === e.currentTarget && onDimmed()}
        >
            {thumbnailSrc && <img src={thumbnailSrc} alt="" />}
            {firstImageSrc && <img src={firstImageSrc} alt="" className="expanding-image__first" />}
        </div>
    );
}

export default ExpandingImage;