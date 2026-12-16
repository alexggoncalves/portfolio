import "./RoomScene.scss"

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import Room from "./Room";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import CameraRig from "./dynamic/CameraRig";
import Stars from "./dynamic/Stars";
import { Preload } from "@react-three/drei";
import useSceneStore from "../../../../stores/sceneStore";
import FocusDepthOfField from "./interactables/camera/FocusDepthOfField";
import useMediaQuery, { MOBILE_QUERY } from "../../../../utils/useMediaQuery";
// import { Perf } from "r3f-perf";

const SceneReady = () => {
    const setReady = useSceneStore(s => s.setReady)
    useEffect(() => { setReady() }, [])
    return null
}

function RoomScene({ active, paused = false }: { active: boolean; paused?: boolean }) {
    const isMobile = useMediaQuery(MOBILE_QUERY);

    const containerRef = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(true);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className={`room__scene${active ? " room__scene--visible" : ""}${active ? "" : " room__scene--parked"}`}
        >
            <Canvas
                dpr={[1, 2]}
                camera={{ near: 0.01, far: 200 }}
                frameloop={active && inView && !paused ? "always" : "never"}
                flat
            >
                <color attach="background" args={['#141414']} />
                {/* <Perf
                    position="bottom-right"
                    style={{ right: 500, bottom: 100, zIndex: 100 }}
                /> */}
                <Suspense fallback={null}>
                    <Room />
                    <CameraRig />
                    <Stars />

                    <Preload all />
                    <SceneReady />
                </Suspense>

                {!isMobile && <EffectComposer
                    multisampling={2}
                >
                    <Bloom
                        mipmapBlur
                        luminanceThreshold={1.1}
                        luminanceSmoothing={0.1}
                        intensity={1}
                        radius={0.4}
                        levels={2}
                        resolutionScale={0.5}
                    />
                    <FocusDepthOfField />
                </EffectComposer>
                }
            </Canvas>
        </div>
    );
}

export default RoomScene;
