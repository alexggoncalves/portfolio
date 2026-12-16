import {useEffect, useState, type RefObject} from "react";

function useFirstImageReady(
    viewerRef: RefObject<HTMLElement | null>,
    enabled: boolean,
) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!enabled) return;

        let cancelled = false;
        const markReady = () => !cancelled && setReady(true);

        const img = viewerRef.current?.querySelector<HTMLImageElement>(
             ".media-slide.active img.media, .media-carousel__slide:first-child img.media"
        );
        if (img)
            img.decode().then(markReady, markReady);
        else markReady(); // first slide is a video: don't wait

        const timeout = setTimeout(markReady, 1500);

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, [viewerRef, enabled]);

    return ready;
}

export default useFirstImageReady;
