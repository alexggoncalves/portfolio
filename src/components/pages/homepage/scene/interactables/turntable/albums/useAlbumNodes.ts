import { useGLTF } from "@react-three/drei"
import type { Mesh } from "three"
import type { GLTF } from "three/examples/jsm/Addons.js"
import { padNumber } from "../../../../../../../utils/formatUtils"

type AlbumNodeName =
    | `Album_${string}_Sleeve`
    | `Album_${string}_Disc`
    | `Album_${string}_Disc_${number}`

type AlbumGLTF = GLTF & {
    nodes: { [K: AlbumNodeName]: Mesh }
}

const useAlbumNodes = (slot: number) => {
    const { nodes } = useGLTF("/room/room.glb") as unknown as AlbumGLTF
    const id = padNumber(slot)

    return {
        sleeve: nodes[`Album_${id}_Sleeve`],
        discRoot: nodes[`Album_${id}_Disc`],
        disc: nodes[`Album_${id}_Disc_1`],
        discLabel: nodes[`Album_${id}_Disc_2`],
    }
}

export default useAlbumNodes;