import { ChevronLeft, ChevronRight, Pointer } from '../../../ui/Icons';
import useMediaQuery, { MOBILE_QUERY } from '../../../../utils/useMediaQuery';
import useSceneStore from '../../../../stores/sceneStore';

function DragCue() {
    const isMobile = useMediaQuery(MOBILE_QUERY);
    const hasDragged = useSceneStore((s) => s.hasDragged)
    const view = useSceneStore((s) => s.view)

    const show = isMobile && view === 'Center' && !hasDragged

    return (
        <>
            {/* Mobile drag cue */}
            {isMobile &&
                (<div className={`drag-cue ${show ? "" : "hidden"}`} inert={!show}>
                    <div className='drag-cue__animation'>
                        <ChevronLeft />
                        <Pointer />
                        <ChevronRight />
                    </div>

                    <span className='drag-cue__label'>
                        Drag to explore
                    </span>
                </div>)
            }
        </>
    );
}

export default DragCue;
