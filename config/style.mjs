// The colour variables a page paints with. This is the only CSS the build generates: the rules
// themselves are a static file (`src/theme.scss`), and this block only turns the `theme` in
// `config.mjs` into `--pr-*` custom properties.
//
// Plain JavaScript so both the browser renderer and the Node build can import the same function.

/** Theme token name -> CSS variable name, so `theme.dark.textPrimary` becomes `--pr-text`. */
const names = {
    background: "bg",
    card: "card",
    topBar: "topbar",
    textPrimary: "text",
    textSecondary: "text-soft",
    textMuted: "text-muted",
    body: "body",
    border: "border",
    borderHover: "border-strong",
};

function variables(tokens) {
    return Object.entries(tokens)
        .map(([key, value]) => `--pr-${names[key] ?? key}: ${value};`)
        .join("");
}

/** Two blocks, so switching appearance only flips one attribute on `<html>`. */
export function themeStyle(theme) {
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

