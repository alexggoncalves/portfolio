import { useEffect, useRef, useState, type ComponentType, } from 'react';
import { ChevronDown } from '../../../ui/Icons';
import useSceneStore, { type View } from '../../../../stores/sceneStore';

import { getScrollContainer } from '../../../../utils/scrollContainer';
import DragCue from './DragCue';

import HeroWindow from './HeroWindow';
import MusicWindow from './music/MusicWindow';
import HeroControls from './HeroControls';
import AlbumSelector from './music/AlbumSelector';
import PhotoControls from './photos/PhotoControls';


type ViewWindow = {
    id: string;
    views: View[];
    ComponentLeft?: ComponentType;
    ComponentRight?: ComponentType
};
const windows: ViewWindow[] = [
    { id: 'hero', views: ['Center'], ComponentLeft: HeroWindow, ComponentRight: HeroControls },
    { id: 'music', views: ['Music'],ComponentLeft: AlbumSelector ,ComponentRight: MusicWindow},
    { id: 'photos', views: ['Camera'], ComponentRight: PhotoControls}
];

function Hero() {
    const heroRef = useRef<HTMLElement>(null);
    const [scrolled, setScrolled] = useState(false);
    const view = useSceneStore((s) => s.view)

    useEffect(() => {
        const scrollContainer = getScrollContainer();
        if (!scrollContainer) return;

        const onScroll = () => { setScrolled(scrollContainer.scrollTop > 10) }

        scrollContainer.addEventListener("scroll", onScroll)
        onScroll();

        return () => {
            scrollContainer.removeEventListener("scroll", onScroll)
        }
    }, [])

    const scrollToNextSection = () => {
        if (!heroRef.current) return;
        heroRef.current.nextElementSibling?.scrollIntoView({ behavior: "smooth" })
    }

    return (
        <>
            <section ref={heroRef} id="hero">
                <div className="hero__window-stack">
                    {windows.map(({ id, views, ComponentLeft, ComponentRight}) => {
                        const active = views.includes(view);
                        return (
                            <div
                                key={id}
                                className={`hero__window-slot ${active ? 'hero__window-slot--active' : ''}`}
                                aria-hidden={!active}
                                inert={!active}
                            >
                                {ComponentLeft && <ComponentLeft/>}
                                {ComponentRight && <ComponentRight/>}
                            </div>
                        );
                    })}
                </div>

                {/* Drag to explore cue */}
                <DragCue />

                {/* Scroll cue */}
                <button
                    type="button"
                    className={`scroll-cue ${scrolled ? "hidden" : ""}`}
                    onClick={scrollToNextSection}
                >
                    <span>Scroll</span>
                    <ChevronDown />
                </button>
            </section>
        </>
    );
}

export default Hero;
