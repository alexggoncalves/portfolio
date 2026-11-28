import { useRef, useState } from "react";
import type { Album } from "../../../../../data/content"
import { ArrowUpRightIcon, PauseIcon, PlayIcon } from "../../../../ui/Icons";

const FavoriteTrack = ({ album }: { album: Album }) => {
    const [isPlaying, _setIsPlaying] = useState(false);

    const barRef = useRef(null);
    const progressRef = useRef(null);

    return (
        <div className="favorite-track">
            <span className="favorite-track__label">Favorite track</span>
            <span className="favorite-track__title">{album.track}</span>

            <div className="track-controls">
                {/* Play/Pause button */}
                <button
                    type="button"
                    className="track-controls__button"
                    aria-label={isPlaying ? "Pause" : "Play"}
                >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </button>

                {/* Progress bar */}
                <div
                    ref={barRef}
                    className="track-controls__progress-bar"
                    role="slider"
                    tabIndex={0}
                    aria-label="Seek"
                    aria-valuemin={0}
                // aria-valuemax={Math.round(duration)}
                // aria-valuenow={Math.round(currentTime)}
                // aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
                // onPointerDown={onPointerDown}
                // onPointerMove={onPointerMove}
                // onKeyDown={onKeyDown}
                >
                    <div ref={progressRef} className="track-controls__progress" />
                </div>

                {/* Time */}
                <div className="track-controls__time">
                    <span>0:00</span>
                    <span>/</span>
                    <span>0:00</span>
                </div>

            </div>

            <a className="button--action-text" href="">
                Listen on apple music
                <ArrowUpRightIcon />
            </a>
        </div>
    )
}

export default FavoriteTrack;