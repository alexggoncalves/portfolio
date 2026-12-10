import { useEffect, useRef, useState } from "react";
import type { Album } from "../../../../../data/content"
import { ArrowUpRightIcon, PauseIcon, PlayIcon } from "../../../../ui/Icons";
import useTurntableStore, { turntableAudio } from "../../../../../stores/turntableStore";
import { formatTime } from "../../../../../utils/formatUtils";

const FavoriteTrack = ({ album }: { album: Album }) => {
    const turntableState = useTurntableStore((s) => s.state);
    const play = useTurntableStore((s) => s.play);
    const pause = useTurntableStore((s) => s.pause);

    const isPlaying = turntableState === "playing";
    const moving = turntableState === "armIn" || turntableState === "armOut" || turntableState === "discOut" || turntableState === "discIn";

    const barRef = useRef(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // Keep controls updated
    useEffect(() => {
        const audio = turntableAudio;
        const sync = () => {
            setCurrentTime(audio.currentTime);
            setDuration(audio.duration || 0);
        }
        const events = ["timeupdate", "loadedmetadata", "durationchange", "emptied"];
        events.forEach((e) => audio.addEventListener(e, sync));

        // Keep progress bar updated
        let raf = 0;
        const tick = () => {
            if (progressRef.current) {
                const hidden = audio.duration ? 100 - (audio.currentTime / audio.duration) * 100 : 100;
                progressRef.current.style.clipPath = `inset(0 ${hidden}% 0 0 round 10px)`;
            }
            raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);

        return () => {
            events.forEach((e) => audio.removeEventListener(e, sync));
            cancelAnimationFrame(raf);
        }
    }, []);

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
                    disabled={moving}
                    onClick={() => isPlaying ? pause() : play()}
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
                    <span>{formatTime(currentTime)}</span>
                    <span>/</span>
                    <span>{formatTime(duration)}</span>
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