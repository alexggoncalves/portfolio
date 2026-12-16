import type { ReactNode, RefObject } from "react";

type PanelToggle = {
    icon: ReactNode;
    label: string;
    count?: number;
    active?: boolean;
    onClick?: () => void;
}

export const PanelToggle = ({ icon, label, count, active = false, onClick }: PanelToggle) => {
    return (
        <button
            type="button"
            className={`button--pill ${active ? "active" : ""}`}
            onClick={onClick}
            aria-expanded={active}
        >
            {icon}
            <span>{label}</span>
            {count !== undefined && (
                <>
                    <span aria-hidden="true">•</span>
                    <span>{count}</span>
                </>
            )}
        </button>
    );
}

type ExternalLinkProps = {
    children: ReactNode
    href?: string;
    label: string;
};

export const ExternalLink = ({ children, href, label }: ExternalLinkProps) => {
    if (!href) return null;

    return (
        <a
            className="button--icon"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            title={label}
        >
            {children}
        </a>
    );
}

type WindowActionButtonProps = {
    children: ReactNode;
    onAction: () => void;
    label: string;
}

export const WindowActionButton = ({ children, onAction, label }: WindowActionButtonProps) => {
    return (<button
        type="button"
        onClick={onAction}
        className="button--action-icon"
        aria-label={label}
    >
        {children}
    </button>)
}

type SplitButtonProps = {
    label: string;
    icon: ReactNode;
    ref?: RefObject<HTMLButtonElement | null> | undefined;
    onAction: () => void;
    className?: string;
    active?: boolean;
    ariaLabel?: string;
    ariaControls?: string;
}

export const SplitButton = ({ label, icon, ref, onAction, className = "", active, ariaLabel, ariaControls }: SplitButtonProps) => {
    return <button
        ref={ref}
        type="button"
        className={`button--split glass ${className}`}
        onClick={onAction}
        aria-label={ariaLabel}
        aria-expanded={active}
        aria-controls={ariaControls}
    >
        <div className="button--split__label">
            {label}
        </div>
        <div className="button--split__icon">
            {icon}
        </div>
    </button>
}
