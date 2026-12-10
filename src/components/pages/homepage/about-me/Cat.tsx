import { useGLTF, useTexture } from "@react-three/drei";
import { LinearFilter, SRGBColorSpace } from "three";

const Cat = () => {
    const { nodes } = useGLTF("/cat/cat.glb") as any;
    const catTexture = useTexture("/cat/baked-cat.webp");

    catTexture.flipY = false;
    catTexture.colorSpace = SRGBColorSpace;
    catTexture.generateMipmaps = false;
    catTexture.minFilter = LinearFilter;

    return (
        <>
            <mesh geometry={nodes.Cat.geometry} rotation={[0, 0.45, 0]} position={[-0.05, -0.3, -0.5]} scale={1.8}>
                <meshStandardMaterial map={catTexture} />
            </mesh>
        </>
    );
}

export default Cat;
