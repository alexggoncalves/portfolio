import { useRef, type RefObject } from "react"
import { MathUtils, type Group } from "three"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { useFrame } from "@react-three/fiber"
import useTurntableStore, { turntableAudio, type TurntableState } from "../../../../../../stores/turntableStore"

gsap.registerPlugin(useGSAP)

// Tone arm angles (rad)
const ARM_REST = 0; // pose from Blender
const ARM_START = -0.15; // needle on the outer edge of the record
const ARM_END = -0.52; // needle near the label at the end of the song
const ARM_LIFT = -0.06; // needle raised

type UseToneArmProps = {
    armYawRef: RefObject<Group | null>
    armLiftRef: RefObject<Group | null>
}

const useToneArm = ({ armYawRef, armLiftRef }: UseToneArmProps) => {
    const turntableState = useTurntableStore((s) => s.state)
    const stepDone = useTurntableStore((s) => s.stepDone)
    const prevStep = useRef<TurntableState>(turntableState)

    // Arm animations
    useGSAP(() => {
        const prev = prevStep.current
        prevStep.current = turntableState
        if (prev === turntableState) return

        const yaw = armYawRef.current!.rotation
        const lift = armLiftRef.current!.rotation

        if (turntableState === "armIn") {
            const tl = gsap.timeline()
                .to(lift, { x: ARM_LIFT, duration: 0.25 })
            if (prev !== "paused") // resuming: the needle is already over its spot
                tl.to(yaw, { y: ARM_START, duration: 0.9, ease: "power2.inOut" })
            tl.to(lift, { x: 0, duration: 0.3, ease: "power1.in" })
                .call(stepDone)
        }

        if (turntableState === "paused")
            gsap.to(lift, { x: ARM_LIFT, duration: 0.25 })

        if (turntableState === "armOut") {
            gsap.timeline()
                .to(lift, { x: ARM_LIFT, duration: 0.25 })
                .to(yaw, { y: ARM_REST, duration: 0.9, ease: "power2.inOut" })
                .to(lift, { x: 0, duration: 0.2 })
                .call(stepDone)
        }
    }, { dependencies: [turntableState] })

    // Arm follows the song
    useFrame(() => {
        if (turntableState !== "playing" || !turntableAudio.duration) return
        const progress = turntableAudio.currentTime / turntableAudio.duration
        armYawRef.current!.rotation.y = MathUtils.lerp(ARM_START, ARM_END, progress)
    })
}

export default useToneArm