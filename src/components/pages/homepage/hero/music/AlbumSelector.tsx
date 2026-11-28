import ThumbnailStrip from "../../../../ui/ThumbnailStrip";

import { albums } from "../../../../../data/content";
import useTurntableStore from "../../../../../stores/turntableStore";

const AlbumSelector = () => {
    const albumIndex = useTurntableStore((s) => s.albumIndex);
    const goToAlbum = useTurntableStore((s) => s.goToAlbum);
    const albumBusy = useTurntableStore((s) => s.albumBusy)

    return (
        <div className="album-selector">
            <div className="selected-album-stack">
                {albums.map((a, i) => {
                    const active = albumIndex === i && !albumBusy;
                    return <div className={`selected-album ${active ? "selected-album--active" : ""}`} inert={!active}>
                        <div className="selected-album__details">
                            <div className="selected-album__title">{a.title}</div>
                            <div className="selected-album__artist">{a.artist}</div>
                        </div>
                        <button className="selected-album__button">SWITCH</button>
                    </div>
                })}
            </div>

            {/* Album strip */}
            <ThumbnailStrip
                className="album-strip"
                ariaLabel="Albums"
                itemNoun="album"
                items={albums}
                index={albumIndex}
                onIndexChange={goToAlbum}
                getItemKey={(a) => a.id}
                getItemLabel={(a) => a.title}
                renderItem={(a) => <img className="album-strip__cover" src={a.coverSrc} alt="" draggable={false} />}
            />
        </div>
    )
}

export default AlbumSelector;   