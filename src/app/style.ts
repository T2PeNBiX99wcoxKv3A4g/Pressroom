/** The colour variables a page paints with, produced from the theme in `docs/.pressroom/config.mjs`. */
import type {SiteTheme} from "./data";

const declared = {
    background: "bg",
    card: "card",
    topBar: "topbar",
    textPrimary: "text",
    textSecondary: "text-soft",
    textMuted: "text-muted",
    body: "body",
    border: "border",
    borderHover: "border-strong",
} as const;

function variables(tokens: Record<string, string>) {
    return Object.entries(tokens)
        .map(([key, value]) => `--pr-${declared[key as keyof typeof declared] ?? key}: ${value};`)
        .join("");
}

/** Two blocks, so switching appearance only flips one attribute on `<html>`. */
export function themeStyle(theme: SiteTheme) {
    const shared = `--pr-accent: ${theme.accent};` +
        `--pr-accent-strong: ${theme.accentStrong};` +
        `--pr-radius: ${theme.radius}px;` +
        `--pr-width: ${theme.width}px;` +
        `--pr-sidebar: ${theme.sidebar}px;` +
        `--pr-font: ${theme.font};` +
        `--pr-font-mono: ${theme.fontMono};`;

    return `:root{color-scheme:dark;${shared}${variables(theme.dark)}}` +
        `[data-theme="light"]{color-scheme:light;${variables(theme.light)}}`;
}

