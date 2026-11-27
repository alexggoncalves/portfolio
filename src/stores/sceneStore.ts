import { create } from "zustand";
import { photos, albums } from "../data/content";

export type View = "Center" | "Camera" | "Music" ;

type sceneStoreState = {
    // View
    view: View;
    setView: (view: View) => void;

    // Photos
    photoIndex: number;
    photoPress: { dir: 1 | -1; id: number };
    stepPhoto: (dir: 1 | -1) => void;

    // Albums
    albumIndex: number;
    albumDir: 1 | -1;
    albumBusy: boolean;
    albumPending: number;
    stepAlbum: (dir: 1 | -1) => void;
    goToAlbum: (index: number) => void;
    albumStepDone: () => void;

    nowPlaying: number;

    // Ready state
    ready: boolean;
    setReady: () => void;

    // Drag to explore cue
    hasDragged: boolean;
    markDragged: () => void;
};

const useSceneStore = create<sceneStoreState>((set, get) => ({
    // View
    view: "Center",
    setView: (view) => set({ view }),

    // Photos
    photoIndex: 0,
    photoPress: { dir: 1, id: 0 },
    stepPhoto: (dir) =>
        set((s) => ({
            photoIndex: (s.photoIndex + dir + photos.length) % photos.length,
            photoPress: { dir, id: s.photoPress.id + 1 },
        })),

    // Vynil Stand
    albumIndex: 0,
    albumDir: 1,
    albumBusy: false,
    albumPending: 0,
    nowPlaying: 0,

    stepAlbum: (dir) => {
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

    // Ready state
    ready: false,
    setReady: () => set({ ready: true }),

    // Drag
    hasDragged: false,
    markDragged: () => {
        if (get().hasDragged) return;
        set({ hasDragged: true });
    },
}));

export default useSceneStore;
