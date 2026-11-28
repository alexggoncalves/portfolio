import { create } from "zustand";

export type View = "Center" | "Camera" | "Music";

type sceneStoreState = {
    // View
    view: View;
    setView: (view: View) => void;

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
