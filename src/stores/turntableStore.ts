import { create } from "zustand";
import { albums } from "../data/content";
import { getPreviewUrl, preloadApplePreview } from "../data/audio";

// Shared audio for the tracks
export const turntableAudio = new Audio();
let startAt = 0;

const loadTrack = (index: number) => {
    const src = getPreviewUrl(albums[index].appleMusicId);

    if (src) turntableAudio.src = src;
    else turntableAudio.removeAttribute("src");

    turntableAudio.load();
};

// Load track at index 0
const firstId = albums[0].appleMusicId;
if (firstId) preloadApplePreview(firstId).then(() => loadTrack(0));

export type TurntableState =
    | "idle"
    | "playing"
    | "paused"
    | "armIn"
    | "armOut"
    | "discOut"
    | "discIn";

type TurntableStoreState = {
    // Album browse
    albumIndex: number;
    albumDir: 1 | -1;
    albumBusy: boolean;
    albumPending: number;
    stepAlbum: (dir: 1 | -1) => void;
    goToAlbum: (index: number) => void;
    albumStepDone: () => void;

    // Discs and playback
    state: TurntableState;
    nowPlaying: number;
    nextAlbum: number | null; // album being switched to, null when not switching
    play: () => void;
    pause: () => void;
    switchTo: (index: number) => void;
    stepDone: () => void;
};

const useTurntableStore = create<TurntableStoreState>((set, get) => ({
    albumIndex: 0,
    albumDir: 1,
    albumBusy: false,
    albumPending: 0,

    stepAlbum: (dir) => {
        if (get().nextAlbum !== null) return;

        if (get().albumBusy) {
            set((s) => ({ albumPending: s.albumPending + dir })); // remember every click
            return;
        }
        set((s) => ({
            albumIndex: (s.albumIndex + dir + albums.length) % albums.length,
            albumDir: dir,
            albumBusy: true,
        }));
    },

    goToAlbum: (target) => {
        if (get().nextAlbum !== null) return;

        const n = albums.length;
        const { albumIndex, albumPending } = get();

        // where the record will be once the queued steps finish
        const queuedEnd = (((albumIndex + albumPending) % n) + n) % n;

        // shortest wrapped distance (-n/2 … n/2)
        let delta = (((target - queuedEnd) % n) + n) % n;
        if (delta > n / 2) delta -= n;
        if (delta === 0) return;

        const dir = Math.sign(delta) as 1 | -1;
        set((s) => ({ albumPending: s.albumPending + delta - dir })); // queue the rest
        get().stepAlbum(dir); // start the first step
    },

    albumStepDone: () => {
        const pending = get().albumPending;
        set({ albumBusy: false });
        if (pending !== 0) {
            const dir = Math.sign(pending) as 1 | -1;
            set({ albumPending: pending - dir });
            get().stepAlbum(dir);
        }
    },

    state: "idle",
    nowPlaying: 0,
    nextAlbum: null,

    play: () => {
        const { state } = get();
        if (state !== "idle" && state !== "paused") return;

        startAt = state === "paused" ? turntableAudio.currentTime : 0;
        turntableAudio.muted = true;
        turntableAudio.play().catch(() => {});
        set({ state: "armIn" });
    },

    pause: () => {
        if (get().state !== "playing") return;
        turntableAudio.pause();
        set({ state: "paused" });
    },

    switchTo: (index) => {
        const { state, nowPlaying, albumBusy } = get();
        if (albumBusy || index === nowPlaying) return;
        if (state !== "idle" && state !== "playing" && state !== "paused")
            return;

        turntableAudio.pause();
        set({
            nextAlbum: index,
            state: state === "idle" ? "discOut" : "armOut",
        });
    },

    stepDone: () => {
        const { state, nextAlbum } = get();

        if (state === "armIn") {
            // Needle is on the record
            turntableAudio.currentTime = startAt;
            turntableAudio.muted = false;
            set({ state: "playing" });
        } else if (state === "armOut") {
            set({ state: nextAlbum === null ? "idle" : "discOut" });
        } else if (state === "discOut") {
            // Old disc is back in its sleeve, bring the new one
            loadTrack(nextAlbum!);
            set({ nowPlaying: nextAlbum!, state: "discIn" });
        } else if (state === "discIn") {
            set({ nextAlbum: null, state: "idle" });
        }
    },
}));

// Song ended, arm goes back to rest
turntableAudio.addEventListener("ended", () => {
    if (useTurntableStore.getState().state === "playing")
        useTurntableStore.setState({ state: "armOut" });
});

export default useTurntableStore;
