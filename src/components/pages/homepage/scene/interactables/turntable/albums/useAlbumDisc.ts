import { useLayoutEffect, type RefObject } from "react";
import { Quaternion, Vector3, type Group, type Object3D } from "three";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import useTurntableStore from "../../../../../../../stores/turntableStore";
import { platterSpin } from "../platter";
import {
    FLY_ARC,
    FLY_TIME,
    SLIDE_OUT,
    SPACING,
    liftFor,
} from "./albumsLayout";

gsap.registerPlugin(useGSAP);

const ALBUM_UP = new Vector3(0, 1, 0); // up inside the album
const PLATTER_UP = new Vector3(0, 0, 1); // up inside the platter
const REST = new Quaternion(); // no rotation: upright in the sleeve, flat on the platter
const ON_PLATTER = new Vector3(0, 0, 0) 

type UseAlbumDiscProps = {
    liftRef: RefObject<Group | null>;
    discRef: RefObject<Group | null>;
    home: Vector3; // disc position inside the sleeve
    index: number;
    depth: number;
    count: number;
};

export const useAlbumDisc = ({
    liftRef,
    discRef,
    home,
    index,
    depth,
    count,
}: UseAlbumDiscProps) => {
    const turntableState = useTurntableStore((s) => s.state);
    const nowPlaying = useTurntableStore((s) => s.nowPlaying);
    const stepDone = useTurntableStore((s) => s.stepDone);

    // The album playing at the start has its disc on the platter
    useLayoutEffect(() => {
        const disc = discRef.current!;
        if (index === useTurntableStore.getState().nowPlaying) {
            platterSpin.add(disc);
            disc.position.set(0, 0, 0);
            disc.quaternion.identity();
        }

        // Don't leave the disc behind on the platter
        return () => {
            if (disc.parent === platterSpin) platterSpin.remove(disc);
        };
    }, []);

    // Switch animations
    useGSAP(
        () => {
            if (index !== nowPlaying) return;
            const disc = discRef.current!;
            const lift = liftRef.current!;

            if (turntableState === "discOut")
                toSleeve(disc, lift, home, depth, count).call(stepDone);
            if (turntableState === "discIn")
                toPlatter(disc, lift, home, count).call(stepDone);
        },
        { dependencies: [turntableState, nowPlaying] },
    );
};

// Disc moves to 'parent' and flies to 'to' in an arc, turning back to no rotation
const flyTo = (disc: Object3D, parent: Object3D, to: Vector3, up: Vector3) => {
    const from = new Vector3();
    const fromRot = new Quaternion();
    const p = { t: 0 };
    let started = false;

    return gsap.to(p, {
        t: 1,
        duration: FLY_TIME,
        ease: "power2.inOut",
        onUpdate: () => {
            // Hand the disc over and save where it starts (onUpdate can run before onStart)
            if (!started) {
                parent.attach(disc);
                from.copy(disc.position);
                fromRot.copy(disc.quaternion);
                started = true;
            }
            disc.position
                .lerpVectors(from, to, p.t)
                .addScaledVector(up, Math.sin(p.t * Math.PI) * FLY_ARC);
           disc.quaternion.slerpQuaternions(fromRot, REST, Math.min(p.t / 0.8, 1))
        },
    });
};

// How far a sleeve comes forward to reach the front of the stack
export const pullFor = (depth: number) => depth * SPACING;

// Platter -> sleeve
const toSleeve = (disc: Group, lift: Group, home: Vector3, depth: number, count: number) => {
    // Where the disc lines up with the sleeve once the sleeve is raised and forward
    const lineUp = home.clone().add(new Vector3(SLIDE_OUT, liftFor(count), pullFor(depth)))

    return gsap.timeline()
        .to(lift.position, { y: liftFor(count), duration: 0.6, ease: "power2.inOut" }, 0) // sleeve rises
        .to(lift.position, { z: pullFor(depth), duration: 0.5, ease: "power2.inOut" }, 0.4) // then comes forward, away from the lid
        .add(flyTo(disc, lift.parent!, lineUp, ALBUM_UP), 0) // meanwhile the disc lifts, turns and lines up
        .call(() => { lift.attach(disc) }) // hand the disc to the sleeve
        .to(disc.position, { x: home.x, duration: 0.5, ease: "power2.inOut" }) // slide in
        .to(lift.position, { z: 0, duration: 0.4, ease: "power2.inOut" }) // sleeve goes back
        .to(lift.position, { y: 0, duration: 0.5, ease: "power2.inOut" }) // sleeve back down
}

// Sleeve -> platter
const toPlatter = (disc: Group, lift: Group, home: Vector3, count: number) => {
    return gsap.timeline()
        .to(lift.position, { y: liftFor(count), duration: 0.6, ease: "power2.inOut" }) // sleeve rises
        .to(disc.position, { x: home.x + SLIDE_OUT, duration: 0.6, ease: "power2.inOut" }) // slide out
        .add(flyTo(disc, platterSpin, ON_PLATTER, PLATTER_UP)) // fly onto the platter
        .to(lift.position, { y: 0, duration: 0.6, ease: "power2.inOut" }, "<0.3") // sleeve back down
}