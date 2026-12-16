import { useMemo } from "react"
import { albums, type Album } from "../../../../../data/content"
import useSceneStore from "../../../../../stores/sceneStore"
import { ReturnIcon, VinylIcon } from "../../../../ui/Icons"
import Window from "../../../../ui/Window"
import FavoriteTrack from "./FavoriteTrack"
import useTurntableStore from "../../../../../stores/turntableStore"

const MusicWindow = () => {
    const setView = useSceneStore((s) => s.setView)
    const view = useSceneStore((s) => s.view)

    const nowPlaying = useTurntableStore((s) => s.nowPlaying)

    const album = useMemo<Album>(() => albums[nowPlaying], [nowPlaying])

    const headerLeft = <span>NOW PLAYING • SIDE A</span>
    const headerRight = <VinylIcon className='window-header__icon' />

    const onReturn = () => {
        if (view === "Music") {
            setView("Center")
        } else setView("Music")
    }

    return (
        <div className="music-window">
            <button
                type="button"
                className={`button--glass glass return-button`}
                onClick={onReturn}
            >
                <ReturnIcon />
                <span>Return</span>
            </button>

            <Window
                title="music"
                headerLeft={headerLeft}
                headerRight={headerRight}
                className="hero__window"
            >
                <div className="current-album">
                    <span className="current-album__title">{album.title}</span>
                    <div className="current-album__details">
                        <span>{album.artist}</span>
                        <span aria-disabled> • </span>
                        <span>{album.year}</span>
                    </div>
                </div>

                <FavoriteTrack album={album} />
            </Window>
        </div>
    )
}

export default MusicWindow