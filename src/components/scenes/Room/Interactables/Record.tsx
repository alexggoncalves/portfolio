import { useLayoutEffect, useRef } from "react"
import { padNumber } from "../../../../utils/stringUtils"
import { MeshBasicMaterial, type Group, type Mesh, type MeshPhysicalMaterial, type Object3D } from "three"
import type { GLTF } from "three/examples/jsm/Addons.js"
import { useGLTF } from "@react-three/drei"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import useSceneStore from "../../../../stores/sceneStore"

gsap.registerPlugin(useGSAP)

type RecordGLTF = GLTF & {
    nodes: {
        ToneArm: Mesh
        VinylPlayer: Mesh
        Vinyl_Target: Object3D
    } & {
        [K: `Record_${string}_Sleeve` | `Record_${string}_Disc` | `Record_${string}_Disc_${number}`]: Mesh
    }
}

const ZOFFSET = 0.05
const SPACING = 0.04
const RISE = 0.002
const LEAN = -0.08
const SLEEVE_H = 0.315
const CLEAR = 0.04

const liftFor = (count: number) => (SLEEVE_H + RISE * count + CLEAR) / Math.cos(LEAN)

const target = (depth: number, count: number) => ({
    y: depth * RISE,
    z: (count - 1 - depth) * SPACING + ZOFFSET,
})

type RecordProps = {
    slot: number
    depth: number
    count: number
    dir: 1 | -1
    sleeveMat: MeshBasicMaterial
    discMat: MeshPhysicalMaterial
}

const Record = ({ slot, depth, count, dir, sleeveMat, discMat }: RecordProps) => {
    const { nodes } = useGLTF('/room/room.glb') as unknown as RecordGLTF
    const id = padNumber(slot)

    const sleeve = nodes[`Record_${id}_Sleeve`]
    const discRoot = nodes[`Record_${id}_Disc`]
    const disc = nodes[`Record_${id}_Disc_1`]
    const discLabel = nodes[`Record_${id}_Disc_2`]

    const sleeveRef = useRef(null)
    const discRef = useRef(null)

    const groupRef = useRef<Group>(null)
    const prevDepth = useRef(depth)

    // Place the records on their positions
    useLayoutEffect(() => {
        const t = target(depth, count)
        groupRef.current!.position.set(0, t.y, t.z)
    }, [])

    const liftRef = useRef<Group>(null)
    const arcRef = useRef<gsap.core.Timeline | null>(null)
    const shuffleRef = useRef<gsap.core.Tween | null>(null)

    const ARC_TIME = 1.1
    const DROP_AT = 0.8
    const SHUFFLE_DELAY = 0.35
    const SHUFFLE_TIME = 0.4

    useGSAP(() => {
        const pos = groupRef.current!.position
        const lift = liftRef.current!.position
        const t = target(depth, count)
        const prev = prevDepth.current
        prevDepth.current = depth

        if (prev === depth) return

        const wrapped =
            (dir === 1 && prev === 0 && depth === count - 1) ||
            (dir === -1 && prev === count - 1 && depth === 0)

        const pending = Math.abs(useSceneStore.getState().albumPending)
        const speed = Math.min(1 + pending * 0.2, 1.6)   // gentler ramp, lower cap

        if (wrapped) {
            arcRef.current?.kill()
            shuffleRef.current?.kill()

            const LIFT = liftFor(count)
            arcRef.current = gsap.timeline()
                .to(pos, { z: t.z, y: t.y, duration: ARC_TIME, ease: "power3.inOut" }, 0)
                .to(lift, { y: LIFT, duration: 0.4, ease: "power2.inOut" }, 0)
                .call(() => useSceneStore.getState().albumStepDone(), [], DROP_AT)
                .to(lift, { y: 0, duration: 0.45, ease: "power2.inOut" }, DROP_AT)
                .timeScale(speed)
        } else {
            // Only replace our own shuffle. Never cut an arc that's still in the air.
            shuffleRef.current?.kill()

            // Still flying to the back from the previous step? Land first, then move.
            const arc = arcRef.current
            const arcLeft = arc?.isActive()
                ? (arc.duration() - arc.time()) / arc.timeScale()
                : 0

            shuffleRef.current = gsap.to(pos, {
                y: t.y,
                z: t.z,
                duration: SHUFFLE_TIME / speed,
                delay: Math.max(SHUFFLE_DELAY / speed, arcLeft),
                ease: "power2.inOut",
            })
        }
    }, { dependencies: [depth, dir, count] })

    return (<>
        <group ref={groupRef} rotation-x={LEAN}>
            <group ref={liftRef}>
                {/* Sleeve */}
                <mesh
                    ref={sleeveRef}
                    geometry={sleeve.geometry}
                    material={sleeveMat}
                />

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

export default Record