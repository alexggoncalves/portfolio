import { useMemo } from "react"
import { albums, type Album } from "../../../../../data/content"
import useSceneStore from "../../../../../stores/sceneStore"
import { ExternalLinkIcon, ReturnIcon, VinylIcon } from "../../../../ui/Icons"
import Window from "../../../../ui/Window"
import { ExternalLink } from "../../../../ui/Buttons"


const MusicWindow = () => {
    const setView = useSceneStore((s) => s.setView)
    const view = useSceneStore((s) => s.view)

    const nowPlaying = useSceneStore((s) => s.nowPlaying)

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
                className={`button--glass return-button`}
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
                <div className="music-window__header">
                    <span>{album.title}</span>
                    <div>
                        <span>{album.artist}</span>
                        <span aria-disabled> • </span>
                        <span>{album.year}</span>
                    </div>
                </div>
                <div className="music-window__fav-track">
                    {album.track}
                </div>
                <div className="music-window__track-controls">

                </div>
                
                <ExternalLink href="" label="Go to track's apple music page">
                    Listen in apple music
                    <ExternalLinkIcon />
                </ExternalLink>
            </Window>
        </div>
    )
}

export default MusicWindow