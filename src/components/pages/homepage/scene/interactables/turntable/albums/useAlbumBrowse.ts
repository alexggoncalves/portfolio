import { useLayoutEffect, useRef, type RefObject } from "react"
import type { Group, Vector3 } from "three"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import useTurntableStore from "../../../../../../../stores/turntableStore"
import {
    ARC_TIME, DROP_AT, SHUFFLE_DELAY, SHUFFLE_TIME,
    isWrap, liftFor, stackPosition,
} from "./albumsLayout"

gsap.registerPlugin(useGSAP)

type UseAlbumBrowseProps = {
    stackRef: RefObject<Group | null>
    liftRef: RefObject<Group | null>
    depth: number
    count: number
    dir: 1 | -1
}

export const useAlbumBrowse = ({ stackRef, liftRef, depth, count, dir }: UseAlbumBrowseProps) => {
    const prevDepth = useRef(depth)
    const arcRef = useRef<gsap.core.Timeline | null>(null)
    const shuffleRef = useRef<gsap.core.Tween | null>(null)

    // Initial placement
    useLayoutEffect(() => {
        const p = stackPosition(depth, count)
        stackRef.current!.position.set(0, p.y, p.z)
    }, [])

    useGSAP(() => {
        const prev = prevDepth.current
        prevDepth.current = depth
        if (prev === depth) return

        const pos = stackRef.current!.position
        const lift = liftRef.current!.position
        const to = stackPosition(depth, count)
        const speed = speedFromQueue()

        if (isWrap(prev, depth, count, dir)) {
            arcRef.current?.kill()
            shuffleRef.current?.kill()
            arcRef.current = wrapArc(pos, lift, to, count).timeScale(speed)
        } else {
            shuffleRef.current?.kill()
            shuffleRef.current = gsap.to(pos, {
                ...to,
                duration: SHUFFLE_TIME / speed,
                delay: Math.max(SHUFFLE_DELAY / speed, timeLeft(arcRef.current)),
                ease: "power2.inOut",
            })
        }
    }, { dependencies: [depth, dir, count] })
}

// Speed up animation depending on the number of pending albums
const speedFromQueue = () => {
    const pending = Math.abs(useTurntableStore.getState().albumPending)
    return Math.min(1 + pending * 0.2, 1.6)
}

// Time left in a timeline
const timeLeft = (tl: gsap.core.Timeline | null) => {
    return tl?.isActive() ? (tl.duration() - tl.time()) / tl.timeScale() : 0
}

// Wrap animation
const wrapArc = (pos: Vector3, lift: Vector3, to: { y: number; z: number }, count: number) => {
    return gsap.timeline()
        .to(pos, { ...to, duration: ARC_TIME, ease: "power3.inOut" }, 0)
        .to(lift, { y: liftFor(count), duration: 0.4, ease: "power2.inOut" }, 0)
        .call(() => useTurntableStore.getState().albumStepDone(), [], DROP_AT)
        .to(lift, { y: 0, duration: 0.45, ease: "power2.inOut" }, DROP_AT)
}