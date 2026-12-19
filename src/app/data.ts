/** The data the build hands the browser, and the shape of everything the pages read. */
import * as generated from "virtual:pressroom/site";
import themeConfig from "virtual:pressroom/theme";

export interface SiteTheme {
    preset: string;
    accent: string;
    accentStrong: string;
    radius: number;
    width: number;
    sidebar: number;
    font: string;
    fontMono: string;
    code: { dark: string; light: string };
    dark: Record<string, string>;
    light: Record<string, string>;
}

/** One button in the landing page's hero action row. */
export interface HomeAction {
    /** Stable id used to look up the label (`labels.<language>.home[key]`) and icon (`icons.actions[key]`). */
    key?: string;
    /** Literal label; takes precedence over the labels block. */
    label?: string;
    /** Internal route or external address; internal paths get the site base prepended. */
    href?: string;
    /** A site page key, linked as `/<language>/<key>/`; `href` wins when both are given. */
    page?: string;
    /**
     * Built-in glyph name (`download`, `book`, `code`, `github`, ...) or a key in `icons.actions`.
     * `null` hides the mark; leaving it out uses the icon registered for the action's `key`.
     */
    icon?: string | null;
    /** `"primary"` paints the filled brand button; the default is the quiet outline button. */
    variant?: "primary" | "default";
    /** `"_blank"` opens a new tab; external addresses default to it. */
    target?: "_blank" | "_self";
    /** Leaves the action out of the row; handy for dropping a built-in entry. */
    hidden?: boolean;
}

/** A configured home action after links, labels and glyphs have been resolved. */
export interface ResolvedHomeAction {
    key: string;
    label: string;
    href: string;
    target?: "_blank" | "_self";
    variant: "primary" | "default";
    icon: React.ComponentType<{ size?: number }> | null;
}

export interface SiteConfig {
    name: string;
    tagline: string;
    description: string;
    url: string;
    base: string;
    icon: string;
    /** The tab icon; defaults to `icon`, and is produced by the build when neither exists. */
    favicon?: string;
    repository: string;
    releases: string;
    /** The version the build shows until the browser answers with a newer release. */
    version: string;
    latestRelease: string;
    /** The sidebar groups, as `config.mjs` writes them. */
    groups?: { id: string; docs: string[] }[];
    docs: { slug: string; group?: string; source?: string; remote?: string }[];
    pages: { key: string; glyph?: string }[];
    extraNav: { key: string; href: string; glyph?: string }[];
    screenshots: {
        main?: string;
        popup?: string;
        gallery?: { src: string; alt?: string }[];
    };
    platforms: { name: string; note: string }[];
    socialLinks: { label: string; href: string; icon?: string }[];
    /** The install link of a script a project offers, shown beside Download on the home page. */
    scriptInstall?: string;
    /**
     * The landing page's hero buttons in order. When omitted, the four built-in actions are shown:
     * download, documentation, installScript and repository. An entry that repeats a built-in key
     * inherits its link, label and glyph; any field can be overridden, and new keys add new buttons.
     */
    homeActions?: HomeAction[];
    /** Markdown options: whether an external link opens in a new tab. */
    markdown?: { externalLinks?: boolean };
    /** Anything a page needs that is not text: the config computes it, the browser reads it. */
    data: Record<string, unknown>;
    appearance: "dark" | "light" | "system";
    search: boolean;
    lastUpdated: boolean;
    editLink: { pattern?: string; text?: string } | true | null;
    /** A "found a mistake" link under a page; `false` leaves it out. */
    feedback: boolean | { url?: string; label?: string };
    credits: { url: string; text?: string } | null;
    head: unknown[];
    og: { enabled: boolean; image?: string };
    sitemap: boolean;
    theme: SiteTheme;
}

export interface SiteLanguage {
    id: string;
    label: string;
}

export interface DocSummary {
    slug: string;
    section: string;
    group: string;
    title: string;
    description: string;
    outline: { id: string; text: string; depth: number }[];
    lastUpdated: string | null;
    fallback: boolean;
}

export interface DocPage extends DocSummary {
    html: string;
    path: string;
    /** Where the file is edited, resolved by the build; absent when the site has no repository. */
    edit?: string;
    /** The raw file in the repository, read again in the browser when the page came from `sources`. */
    remote?: string;
}

/** A landing page written by hand as `<language>/index.md`. */
export interface HomeContent {
    language: string;
    title: string;
    description: string;
    html: string;
}

export interface Labels {
    language: string;
    nav?: Record<string, string>;
    docs?: Record<string, string>;
    /** Page names that differ from the file's own H1, by slug. */
    titles?: Record<string, string>;
    footer?: string | {message?: string; copyright?: string};
    theme?: Record<string, unknown>;
    home?: Record<string, unknown>;

    [key: string]: unknown;
}

export interface ThemeModule {
    /** Extra routes: `/<language>/<key>/`, with a label in `copy.nav`. */
    pages?: Record<string, React.ComponentType<{ language: string }>>;
    /** Replaces the landing page entirely, ahead of a written `index.md`. */
    home?: React.ComponentType<{ language: string }>;
    /** Glyphs for the home page's cards, hero actions and header navigation. */
    icons?: {
        features?: React.ComponentType<{ size?: number }>[];
        platforms?: React.ComponentType<{ size?: number }>[];
        /**
         * Named hero-action glyphs, keyed by an action's `key` or `icon`. `null` hides the mark; a
         * missing entry keeps the built-in one (the install-script action starts without a mark).
         */
        actions?: Record<string, React.ComponentType<{ size?: number }> | null>;
        /**
         * Named header glyphs: `home`, `docs`, `github`, and the key of any page or extra-nav entry.
         * `null` leaves the mark out; a missing entry keeps the built-in one.
         */
        nav?: Record<string, React.ComponentType<{ size?: number }> | null>;
    };
    /**
     * The shell, piece by piece. Anything left out stays the framework's own; anything given replaces
     * it, with the same props the built-in takes. The pieces are exported from
     * `@t2penbix99wcoxkv3a4g/pressroom/client`, so a slot can wrap one instead of rewriting it.
     */
    slots?: {
        header?: React.ComponentType;
        footer?: React.ComponentType;
        /** Between the bar and the page, for an announcement or a banner. */
        banner?: React.ComponentType;
        sidebar?: React.ComponentType<{ open?: boolean; onClose?: () => void }>;
        outline?: React.ComponentType;
        pager?: React.ComponentType;
        search?: React.ComponentType<{ onClose: () => void; onOpenPage: (href: string) => void }>;
        notFound?: React.ComponentType;
        /** Around the page, inside `<main>`. */
        pageStart?: React.ComponentType<{ language: string }>;
        pageEnd?: React.ComponentType<{ language: string }>;
        /** On the landing page, around the built-in content and after a written `index.md` too. */
        homeStart?: React.ComponentType<{ language: string }>;
        homeEnd?: React.ComponentType<{ language: string }>;
        /** Inside a documentation article, around the rendered Markdown. */
        docStart?: React.ComponentType<{ language: string; slug: string }>;
        docEnd?: React.ComponentType<{ language: string; slug: string }>;
    };
    /** Stylesheets the site adds after the framework's own, as URLs (`public/` or a full URL). */
    css?: string[];
    /** Wraps the whole site, for a banner, analytics or a provider of the project's own. */
    Layout?: React.ComponentType<{ children: React.ReactNode }>;
    /** Runs once in the browser after the first page is on screen; the place for anything else. */
    enhance?: (context: {
        site: SiteConfig;
        labels: Labels;
        language: string;
        path: string;
        navigate: (href: string) => void;
        prefetch: (href: string) => void;
    }) => void;
    /** Runs on every route change, after the page is on screen. */
    onRouteChange?: (path: string) => void;
}

/** One installable file a project offers, as its own page lists it. */
export interface CollectedFile {
    name: string;
    description: string;
    source: string;
    install: string;
}

export const site: SiteConfig = generated.site;
export const theme: SiteTheme = generated.theme;
export const languages: SiteLanguage[] = generated.languages;
export const copy: Record<string, Labels> = generated.copy;
export const defaultLanguage: string = generated.defaultLanguage;
export const groups: string[] = generated.groups;
export const base: string = generated.base;
export const docs: Record<string, DocSummary[]> = generated.docs;
export const sections: { id: string; name: string | null }[] = generated.sections?.length
    ? generated.sections
    : [{id: "docs", name: null}];
export const extraPages: { key: string; glyph?: string }[] = generated.extraPages;
export const data: Record<string, unknown> = generated.data ?? {};
export const loadPage: (language: string, section: string, slug: string) => Promise<{ default: DocPage } | null> = generated.loadPage;
export const loadHome: (language: string) => Promise<{ default: HomeContent } | null> = generated.loadHome;
export const themeModule: ThemeModule = (themeConfig ?? {}) as ThemeModule;


