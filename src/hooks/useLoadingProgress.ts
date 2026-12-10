import { useProgress } from "@react-three/drei";
import useImagePreloader from "./useImagePreloader";
import useSongPreloader from "./useSongPreloader";
import useSceneStore from "../stores/sceneStore";

import { imagesToPreload, songsToPreload } from "../data/content";

const IMAGE_WEIGHT = 0.4;
const SCENE_WEIGHT = 0.4;
const AUDIO_WEIGHT = 0.2;

const useLoadingProgress = () => {
    const { loaded: imagesLoaded, progress: imgProgress } = useImagePreloader(imagesToPreload);
    const { loaded: previewsLoaded, progress: audioProgress } = useSongPreloader(songsToPreload);
    const { progress: sceneProgress } = useProgress();

    const sceneReady = useSceneStore((s) => s.ready);
    const scene = sceneReady ? 100 : Math.min(sceneProgress, 100);

    const progress =
        imgProgress * IMAGE_WEIGHT +
        scene * SCENE_WEIGHT +
        audioProgress * AUDIO_WEIGHT;

    return { loaded: imagesLoaded && previewsLoaded, progress };
};

export default useLoadingProgress;
