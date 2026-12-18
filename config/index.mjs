/**
 * The half of Pressroom that runs in Node: a project imports these from `docs/.pressroom/config.mjs`, which the
 * CLI reads before Vite does anything. Nothing here touches React, so plain Node can import it.
 */

/** The colour tokens a page paints with, in one appearance. */
export const tokens = [
    "background",
    "card",
    "topBar",
    "textPrimary",
    "textSecondary",
    "textMuted",
    "body",
    "border",
    "borderHover",
];

/** A dark palette and the light palette the appearance switch swaps it for. */
const palettes = {
    ocean: {
        accent: "#7aa2ff",
        accentStrong: "#6366f1",
        dark: {
            background: "#0b0a10",
            card: "rgba(21, 23, 36, 0.78)",
            topBar: "rgba(11, 10, 16, 0.82)",
            textPrimary: "#eef2ff",
            textSecondary: "#b6c0d8",
            textMuted: "#6d7893",
            body: "#d5dcf0",
            border: "rgba(122, 162, 255, 0.16)",
            borderHover: "rgba(122, 162, 255, 0.45)",
        },
        light: {
            background: "#f7f9ff",
            card: "rgba(255, 255, 255, 0.86)",
            topBar: "rgba(247, 249, 255, 0.86)",
            textPrimary: "#141a2b",
            textSecondary: "#4a5573",
            textMuted: "#7b86a3",
            body: "#2c3446",
            border: "rgba(20, 30, 60, 0.12)",
            borderHover: "rgba(99, 102, 241, 0.4)",
        },
    },
    midnight: {
        accent: "#a78bfa",
        accentStrong: "#8b5cf6",
        dark: {
            background: "#08070f",
            card: "rgba(22, 19, 38, 0.78)",
            topBar: "rgba(8, 7, 15, 0.82)",
            textPrimary: "#f5f3ff",
            textSecondary: "#a9a2c4",
            textMuted: "#6f6885",
            body: "#d8d3ea",
            border: "rgba(167, 139, 250, 0.12)",
            borderHover: "rgba(167, 139, 250, 0.4)",
        },
        light: {
            background: "#faf8ff",
            card: "rgba(255, 255, 255, 0.88)",
            topBar: "rgba(250, 248, 255, 0.86)",
            textPrimary: "#1b1430",
            textSecondary: "#574d72",
            textMuted: "#8a80a3",
            body: "#332b48",
            border: "rgba(60, 40, 110, 0.12)",
            borderHover: "rgba(139, 92, 246, 0.42)",
        },
    },
    moss: {
        accent: "#6ee7b7",
        accentStrong: "#10b981",
        dark: {
            background: "#07100c",
            card: "rgba(16, 31, 24, 0.78)",
            topBar: "rgba(7, 16, 12, 0.82)",
            textPrimary: "#ecfdf5",
            textSecondary: "#a7c4b6",
            textMuted: "#6b8479",
            body: "#cfe9dd",
            border: "rgba(110, 231, 183, 0.14)",
            borderHover: "rgba(110, 231, 183, 0.44)",
        },
        light: {
            background: "#f6fdf9",
            card: "rgba(255, 255, 255, 0.9)",
            topBar: "rgba(246, 253, 249, 0.88)",
            textPrimary: "#0d2018",
            textSecondary: "#3f5c4e",
            textMuted: "#748f81",
            body: "#24382e",
            border: "rgba(16, 60, 40, 0.12)",
            borderHover: "rgba(16, 185, 129, 0.42)",
        },
    },
    rose: {
        accent: "#f9a8d4",
        accentStrong: "#ec4899",
        dark: {
            background: "#0f070c",
            card: "rgba(32, 18, 27, 0.78)",
            topBar: "rgba(15, 7, 12, 0.82)",
            textPrimary: "#fdf2f8",
            textSecondary: "#c8a9ba",
            textMuted: "#84687a",
            body: "#ead4e0",
            border: "rgba(249, 168, 212, 0.14)",
            borderHover: "rgba(249, 168, 212, 0.44)",
        },
        light: {
            background: "#fff7fb",
            card: "rgba(255, 255, 255, 0.9)",
            topBar: "rgba(255, 247, 251, 0.88)",
            textPrimary: "#2a0f1d",
            textSecondary: "#5f3f51",
            textMuted: "#957a89",
            body: "#3d2331",
            border: "rgba(80, 20, 50, 0.12)",
            borderHover: "rgba(236, 72, 153, 0.4)",
        },
    },
};

/** Named palettes, so a project says `preset: "ocean"` instead of copying a dozen colours. */
export const presets = palettes;

const defaultTheme = {
    preset: "midnight",
    radius: 12,
    width: 1440,
    sidebar: 250,
    font: "\"Inter\", system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Arial",
    fontMono: "\"JetBrains Mono\", ui-monospace, \"Cascadia Mono\", Consolas, \"SFMono-Regular\", Menlo, monospace",
    code: {dark: "github-dark-default", light: "github-light-default"},
};

/**
 * Completes a theme: the preset supplies both palettes, a project overrides only what it wants to
 * differ, and the appearance switch keeps working because both sides exist.
 */
export function defineTheme(theme = {}) {
    const preset = palettes[theme.preset] ?? palettes[defaultTheme.preset];
    const merged = {...defaultTheme, ...theme};

    // The desktop sites in this family write the colours at the top level. Treat those as the dark
    // palette, so such a config keeps its look without being rewritten.
    const flat = {};
    for (const key of tokens) {
        if (typeof theme[key] === "string") flat[key] = theme[key];
    }

    return {
        ...merged,
        accent: merged.accent ?? preset.accent,
        accentStrong: merged.accentStrong ?? preset.accentStrong,
        dark: {...preset.dark, ...flat, ...theme.dark},
        light: {...preset.light, ...theme.light},
    };
}

/**
 * Completes a site: defaults for everything the framework reads, so a config file only spells out
 * what makes the project different. Everything stays serialisable, because it travels to the browser.
 *
 * The config may also be a function, which `config.mjs` uses to compute itself from the files on disk:
 *
 *   export default defineSite(({pages, title}) => ({...}))
 */
export function defineSite(site = {}) {
    if (typeof site === "function") return site;

    const theme = defineTheme(site.theme);
    const url = site.url ?? "";
    const description = site.description ?? site.tagline ?? "";
    const groups = site.groups ?? [];
    const sources = site.sources ?? {};
    const sections = site.sections ?? [];
    const nested = sections.length > 0;

    // A site either lists `sections` (each with its own tree of groups) or a single `groups` list.
    const docs = site.docs ?? (nested
        ? sections.flatMap((section) => (section.groups ?? []).flatMap((group) =>
            (group.docs ?? group.pages ?? []).map((slug) => ({
                slug,
                group: group.id,
                section: section.id,
                source: sources[`${section.id}/${slug}`]?.file ?? sources[slug]?.file,
                remote: sources[`${section.id}/${slug}`]?.remote ?? sources[slug]?.remote,
            }))))
        : groups.flatMap((group) =>
            (group.docs ?? group.pages ?? []).map((slug) => ({
                slug,
                group: group.id,
                source: sources[slug]?.file,
                remote: sources[slug]?.remote,
            }))));

    // A project may hand the pages any data it computed; the framework only carries it to the browser.
    const pages = [...(site.pages ?? [])];

    return {
        name: "Pressroom",
        tagline: "",
        ...site,
        description,
        url,
        base: site.base ?? baseOf(url),
        icon: site.icon ?? "",
        favicon: site.favicon ?? "",
        repository: site.repository ?? "",
        releases: site.releases ?? (site.repository ? `${site.repository.replace(/\/$/, "")}/releases/latest` : ""),
        version: site.version?.replace(/^v/, "").trim() ?? "",
        latestRelease: site.latestRelease ?? "",
        docs,
        groups,
        sections: nested ? sections : [],
        sectionsNested: nested,
        pages,
        data: site.data ?? {},
        extraNav: site.extraNav ?? [],
        screenshots: site.screenshots ?? {},
        platforms: site.platforms ?? [],
        socialLinks: site.socialLinks ?? [],
        // "system" follows the reader's own light or dark setting until they pick one.
        appearance: site.appearance ?? "system",
        search: site.search ?? true,
        lastUpdated: site.lastUpdated ?? false,
        // The three links under a page: where the file is edited, and where a mistake is reported.
        // Both are on by default when the site names its repository — a typo is easiest to report
        // where the file lives — and `false` turns either off.
        editLink: site.editLink ?? (site.repository ? true : null),
        feedback: site.feedback ?? Boolean(site.repository),
        // The older sites name a credit by URL and write the sentence in the labels; both shapes work.
        credits: site.credits ?? (site.creditsUrl ? {url: site.creditsUrl} : null),
        creditsUrl: site.creditsUrl ?? null,
        head: site.head ?? [],
        og: {enabled: true, ...site.og},
        sitemap: site.sitemap ?? true,
        theme,
    };
}

/** `/Project/` for `https://user.github.io/Project/`, and `/` for an origin-only URL. */
export function baseOf(url) {
    if (!url) return "/";

    try {
        const path = new URL(url).pathname.replace(/\/+$/, "");
        return path ? `${path}/` : "/";
    } catch {
        return "/";
    }
}

/** A site's own address plus a route, without a doubled or missing slash. */
export function absolute(url, base, path) {
    const origin = url ? url.replace(/\/?$/, "/") : "";
    const route = `${base}${path.replace(/^\/+/, "")}`.replace(/\/{2,}/g, "/");

    return `${origin.replace(/\/$/, "")}${route}`;
}

