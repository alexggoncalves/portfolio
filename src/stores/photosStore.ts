import { create } from "zustand";
import { photos } from "../data/content";

type PhotosStoreState = {
    photoIndex: number;
    photoPress: { dir: 1 | -1; id: number };
    stepPhoto: (dir: 1 | -1) => void;
};

const usePhotosStore = create<PhotosStoreState>((set) => ({
    photoIndex: 0,
    photoPress: { dir: 1, id: 0 },
    stepPhoto: (dir) =>
        set((s) => ({
            photoIndex: (s.photoIndex + dir + photos.length) % photos.length,
            photoPress: { dir, id: s.photoPress.id + 1 },
        })),
}));

export default usePhotosStore;
