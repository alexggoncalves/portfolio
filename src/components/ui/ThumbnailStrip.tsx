import "./ThumbnailStrip.scss";
import { useCallback, useEffect, useId, useRef, type CSSProperties, type Key, type ReactNode } from "react";
import useHorizontalDragScroll from "../../hooks/useHorizontalDragScroll";
import { ChevronLeft, ChevronRight } from "./Icons";

type ItemProps = { className?: string; style?: CSSProperties; title?: string };

export type ThumbnailStripProps<T> = {
    items: T[];
    index: number;
    onIndexChange: (index: number) => void;
    renderItem: (item: T, i: number, isActive: boolean) => ReactNode;

    ariaLabel: string;
    itemNoun?: string;
    getItemLabel?: (item: T, i: number) => string;
    getItemKey?: (item: T, i: number) => Key;
    getItemProps?: (item: T, i: number) => ItemProps;

    keyboard?: boolean;
    wrap?: boolean;
    className?: string;
};

function ThumbnailStrip<T>({
    items, index, onIndexChange, renderItem,
    ariaLabel, itemNoun = "item", getItemLabel, getItemKey, getItemProps,
    keyboard = false, wrap = true, className,
}: ThumbnailStripProps<T>) {
    const { viewportRef, trackRef, onPointerDown } = useHorizontalDragScroll();
    const activeRef = useRef<HTMLButtonElement>(null);
    const trackId = useId();
    const count = items.length;

    const step = useCallback((dir: 1 | -1) => {
        if (count === 0) return;
        onIndexChange(wrap
            ? (index + dir + count) % count
            : Math.min(Math.max(index + dir, 0), count - 1));
    }, [count, wrap, index, onIndexChange]);

    // Keep active item in view
    useEffect(() => {
        activeRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }, [index]);

    // Arrow key navigation
    useEffect(() => {
        if (!keyboard || count < 2) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
            const target = e.target as HTMLElement;
            if (target.closest("input, textarea, select, [contenteditable], [role='slider']")) return;

            if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
            else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [keyboard, count, step]);

    return (
        <nav className={`thumb-strip glass ${className ?? ""}`} aria-label={ariaLabel}>
            <button
                type="button"
                className="thumb-strip__arrow"
                onClick={() => step(-1)}
                disabled={!wrap && index <= 0}
                aria-label={`Previous ${itemNoun}`}
                aria-controls={trackId}
            >
                <ChevronLeft focusable="false" />
            </button>

            <div ref={viewportRef} className="thumb-strip__scroller" onPointerDown={onPointerDown}>
                <div ref={trackRef} id={trackId} className="thumb-strip__track" role="list">
                    {items.map((item, i) => {
                        const isActive = i === index;
                        const extra = getItemProps?.(item, i) ?? {};
                        const label = getItemLabel?.(item, i) ?? `${itemNoun} ${i + 1} of ${count}`;

                        return (
                            <div key={getItemKey?.(item, i) ?? i} role="listitem">
                                <button
                                    ref={isActive ? activeRef : undefined}
                                    type="button"
                                    onClick={() => onIndexChange(i)}
                                    className={["thumb-strip__item", extra.className, isActive && "active"]
                                        .filter(Boolean).join(" ")}
                                    style={extra.style}
                                    title={extra.title}
                                    aria-label={label}
                                    aria-current={isActive ? "true" : undefined}
                                >
                                    {renderItem(item, i, isActive)}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <button
                type="button"
                className="thumb-strip__arrow"
                onClick={() => step(1)}
                disabled={!wrap && index >= count - 1}
                aria-label={`Next ${itemNoun}`}
                aria-controls={trackId}
            >
                <ChevronRight focusable="false" />
            </button>
        </nav>
    );
}

export default ThumbnailStrip;