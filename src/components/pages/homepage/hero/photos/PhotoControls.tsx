
import usePhotosStore from "../../../../../stores/photosStore";
import useSceneStore from "../../../../../stores/sceneStore";
import { ChevronLeft, ChevronRight, ReturnIcon } from "../../../../ui/Icons";

const PhotoControls = () => {
    const stepPhoto = usePhotosStore((s) => s.stepPhoto)
    const setView = useSceneStore((s) => s.setView)

    return (
        <div className="scene-control-buttons">
            <button type="button" className="button--glass glass" onClick={() => stepPhoto(-1)} aria-label="Previous photo">
                <ChevronLeft />
            </button>
            <button type="button" className="button--glass glass" onClick={() => stepPhoto(1)} aria-label="Next photo">
                <ChevronRight />
            </button>

            <button
                type="button"
                className={`button--glass glass return-button`}
                onClick={() => setView("Center")}
            >
                <ReturnIcon />
                <span>Return</span>
            </button>
        </div>

    )
}

export default PhotoControls;