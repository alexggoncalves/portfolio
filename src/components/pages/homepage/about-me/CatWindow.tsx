import { Canvas } from "@react-three/fiber";
import { PawIcon } from "../../../ui/Icons";
import Window from "../../../ui/Window";
import { Suspense } from "react";
import { CameraControls, Environment, MeshPortalMaterial, PerspectiveCamera, PresentationControls, RenderTexture } from "@react-three/drei";
import Cat from "./Cat";

const SCREEN_W = 0.9
const SCREEN_H = 0.7
const SCREEN_ASPECT = SCREEN_W / SCREEN_H
const TEX_H = 400

function CatWindow() {

    const leftHeader = <>
        <span>cat.exe</span>
    </>;

    const rightHeader = <>
        <PawIcon className='window-header__icon' />
    </>

    return (
        <Window
            title="cat.exe"
            headerLeft={leftHeader}
            headerRight={rightHeader}
            className="cat-tv__window"
        >
            <Canvas
                dpr={1}
                shadows
            >
                <PerspectiveCamera
                    makeDefault
                    position={[0, 0, 1.8]}
                    fov={50}
                    near={0.01}
                    far={200}
                />

                <color attach="background" args={['#5e7980']} />
                <Suspense fallback={null}>

                    <PresentationControls
                        rotation={[0.25, -0.4, 0]}
                        global={false}
                        cursor={true}
                        snap={true}
                        speed={1}
                        polar={[-0.3, Math.PI / 2]} // Vertical limits
                        azimuth={[-Infinity, Infinity]} // Horizontal limits
                        damping={0.2} // Friction, higher means slower

                    >
                        <ambientLight intensity={2} />
                        <directionalLight position={[10, 10, 5]} intensity={1} />

                        <group position={[0, 0.05, -0.3]}>
                            {/* table */}
                            <mesh position={[0, -0.41, 0]} receiveShadow>
                                <boxGeometry args={[4, 0.05, 4]} />
                                <meshStandardMaterial color="#4e4739" />
                            </mesh>

                            {/* tv */}
                            <mesh position={[0, 0, 0]} castShadow>
                                <boxGeometry args={[1, 0.8, 1]} />
                                <meshStandardMaterial color="#8d98a1" />
                            </mesh>

                            {/* screen */}
                            <mesh position={[0, 0, 0.51]} >
                                <planeGeometry args={[SCREEN_W, SCREEN_H]} />

                                {/* <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}> */}
                                <meshBasicMaterial toneMapped={false}>
                                    <RenderTexture attach="map" width={Math.round(TEX_H * SCREEN_ASPECT)} height={TEX_H}>
                                        <PerspectiveCamera manual makeDefault position={[0, 0, 1]} fov={50} aspect={SCREEN_ASPECT} />
                                        <color attach="background" args={["#2c2c2c"]} />
                                        <ambientLight intensity={0.5} />
                                        <Environment preset="city" />
                                        <Cat />
                                    </RenderTexture>
                                </meshBasicMaterial>
                                {/* </shaderMaterial> */}
                            </mesh>

                        </group>



                    </PresentationControls>


                </Suspense>
            </Canvas>
        </Window>

    );
}

export default CatWindow;
