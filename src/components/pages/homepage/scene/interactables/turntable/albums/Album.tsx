import { useRef } from "react"
import { MeshBasicMaterial, type Group, type MeshPhysicalMaterial } from "three"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import useAlbumNodes from "./useAlbumNodes"
import { LEAN } from "./albumsLayout"
import { useAlbumBrowse } from "./useAlbumBrowse"
import { useAlbumDisc } from "./useAlbumDisc"

gsap.registerPlugin(useGSAP)

type AlbumProps = {
    slot: number
    depth: number
    count: number
    dir: 1 | -1
    sleeveMat: MeshBasicMaterial
    discMat: MeshPhysicalMaterial
}

const Album = ({ slot, depth, count, dir, sleeveMat, discMat }: AlbumProps) => {
    const { sleeve, discRoot, disc, discLabel } = useAlbumNodes(slot)

    const stackRef = useRef<Group>(null)
    const liftRef = useRef<Group>(null)
    const discRef = useRef<Group>(null)

    useAlbumBrowse({ stackRef, liftRef, depth, count, dir })
    useAlbumDisc({ liftRef, discRef, home: discRoot.position, index: slot - 1, depth, count })

    return (<>
        <group ref={stackRef} rotation-x={LEAN}>
            <group ref={liftRef}>
                <mesh geometry={sleeve.geometry} material={sleeveMat} />

                {/* Disk */}
                <group ref={discRef} position={discRoot.position} >
                    <mesh geometry={disc.geometry} material={discMat} />
                    <mesh geometry={discLabel.geometry} material={sleeveMat} />
                </group>

            </group>
        </group>
    </>
    )
}

export default Album