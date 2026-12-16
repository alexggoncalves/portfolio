import useSceneStore from "../../../../stores/sceneStore";
import { CameraIcon, VinylIcon } from '../../../ui/Icons';

const HeroControls = () => {
    const setView = useSceneStore((s) => s.setView)

    return <>
        <div className={"scene-control-buttons"}>
            <button
                type="button"
                className={`button--glass glass`}
                onClick={() => setView('Camera')}
            >
                <CameraIcon />
            </button>

            <button
                type="button"
                className={`button--glass glass`}
                onClick={() => setView('Music')}
            >
                <VinylIcon />
            </button>
        </div>
    </>
}

export default HeroControls;