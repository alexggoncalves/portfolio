import { create } from "zustand";

// The clicked card's thumbnail, handed to the viewer so it can expand from it
type ExpandOrigin = {
    rect: DOMRect; // where the card image is on screen
    src: string;
};

type ProjectViewerStoreState = {
    // Opening from a card
    expandOrigin: ExpandOrigin | null;
    setExpandOrigin: (img: HTMLImageElement) => void;
    clearExpandOrigin: () => void;

    // Interface
    interfaceHidden: boolean;
    toggleInterface: () => void;
    setInterfaceHidden: (hidden: boolean) => void;
};

const useProjectViewerStore = create<ProjectViewerStoreState>((set) => ({
    // Opening from a card
    expandOrigin: null,
    setExpandOrigin: (img) =>
        set({ expandOrigin: { rect: img.getBoundingClientRect(), src: img.currentSrc || img.src } }),
    clearExpandOrigin: () => set({ expandOrigin: null }),

    // Interface
    interfaceHidden: false,
    toggleInterface: () => set((s) => ({ interfaceHidden: !s.interfaceHidden })),
    setInterfaceHidden: (hidden) => set({ interfaceHidden: hidden }),
}));

export default useProjectViewerStore;