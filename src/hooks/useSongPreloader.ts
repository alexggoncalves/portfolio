import { useState, useEffect } from "react";
import { preloadApplePreview } from "../data/audio";

export default function useSongPreloader(ids: string[]) {
    const [loaded, setLoaded] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {

        if (!ids.length) {
            setLoaded(true);
            setProgress(100);
            return;
        }

        let completed = 0;

        const promises = ids.map((id) =>
            preloadApplePreview(id).finally(() => {
                completed++;
                setProgress(Math.round((completed / ids.length) * 100));
            }),
        );

        Promise.allSettled(promises).then(() => {
            setLoaded(true);
            setProgress(100);
        });
    }, []);

    return { loaded, progress };
}
