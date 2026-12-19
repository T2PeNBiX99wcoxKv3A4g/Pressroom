/** A handful of inline glyphs, so a site does not have to install an icon library to have a header. */
import React from "react";

export interface GlyphProps {
    size?: number;
}

const stroke = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
};

export const HomeIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="M3 10.5 12 3l9 7.5"/>
        <path d="M5 9.5V21h14V9.5"/>
    </svg>
);

export const BookIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22.5z"/>
        <path d="M4 19a2.5 2.5 0 0 1 2.5-2.5H20"/>
    </svg>
);

export const CodeIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="m9 17-5-5 5-5"/>
        <path d="m15 7 5 5-5 5"/>
    </svg>
);

export const SearchIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <circle cx="11" cy="11" r="7"/>
        <path d="m20 20-3.5-3.5"/>
    </svg>
);

export const GlobeIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <circle cx="12" cy="12" r="9"/>
        <path d="M3 12h18"/>
        <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18"/>
    </svg>
);

export const SunIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>
    </svg>
);

export const MoonIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5"/>
    </svg>
);

export const MenuIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="M4 7h16M4 12h16M4 17h16"/>
    </svg>
);

export const CloseIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="m6 6 12 12M18 6 6 18"/>
    </svg>
);

export const ArrowIcon = ({direction = "right", size = 16}: GlyphProps & {direction?: "left" | "right"} = {}) => (
    <svg {...stroke} width={size} height={size} style={{transform: direction === "left" ? "rotate(180deg)" : undefined}}>
        <path d="M5 12h14"/>
        <path d="m13 6 6 6-6 6"/>
    </svg>
);

export const DownloadIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="M12 3v12"/>
        <path d="m7 11 5 5 5-5"/>
        <path d="M5 21h14"/>
    </svg>
);

export const GitHubIcon = ({size = 16}: GlyphProps = {}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path
            d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.7-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/>
    </svg>
);

export const ExternalIcon = ({size = 12}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <path d="M14 4h6v6"/>
        <path d="M20 4 9 15"/>
        <path d="M18 14v6H4V6h6"/>
    </svg>
);

export const CopyIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}>
        <rect x="9" y="9" width="11" height="11" rx="2"/>
        <path d="M5 15V5a2 2 0 0 1 2-2h8"/>
    </svg>
);

export const CheckIcon = ({size = 16}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}><path d="m5 13 4 4 10-10"/></svg>
);

export const ChevronDownIcon = ({size = 14}: GlyphProps = {}) => (
    <svg {...stroke} width={size} height={size}><path d="m6 9 6 6 6-6"/></svg>
);

/** Built-in glyph names accepted by `homeActions[].icon` and usable from a project's own pages. */
export const glyphs: Record<string, React.ComponentType<GlyphProps>> = {
    home: HomeIcon,
    book: BookIcon,
    docs: BookIcon,
    documentation: BookIcon,
    code: CodeIcon,
    script: CodeIcon,
    install: CodeIcon,
    installScript: CodeIcon,
    download: DownloadIcon,
    github: GitHubIcon,
    repository: GitHubIcon,
    search: SearchIcon,
    globe: GlobeIcon,
    sun: SunIcon,
    moon: MoonIcon,
    menu: MenuIcon,
    close: CloseIcon,
    arrow: ArrowIcon,
    external: ExternalIcon,
    copy: CopyIcon,
    check: CheckIcon,
    chevronDown: ChevronDownIcon,
};
