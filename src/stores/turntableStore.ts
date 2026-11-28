import { create } from "zustand";
import { albums } from "../data/content";

export type TurntableState = "Center" | "Camera" | "Music" ;

type TurntableStoreState = {
    albumIndex: number;
    albumDir: 1 | -1;
    albumBusy: boolean;
    albumPending: number;
    stepAlbum: (dir: 1 | -1) => void;
    goToAlbum: (index: number) => void;
    albumStepDone: () => void;

    nowPlaying: number;
};

const useTurntableStore = create<TurntableStoreState>((set, get) => ({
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
}));

export default useTurntableStore;
