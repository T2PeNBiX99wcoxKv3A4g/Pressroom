/** The modules the plugin generates. They only exist while a site is served or built. */
declare module "virtual:pressroom/site" {
    import type {DocSummary, SiteConfig, SiteLanguage, SiteTheme} from "./app/data";

    export const site: SiteConfig;
    export const theme: SiteTheme;
    export const languages: SiteLanguage[];
    export const copy: Record<string, import("./app/data").Labels>;
    export const defaultLanguage: string;
    export const groups: string[];
    export const base: string;
    export const docs: Record<string, DocSummary[]>;
    export const extraPages: { key: string; glyph?: string }[];
    export const scripts: {
        name: string;
        description: string;
        source: string;
        install: string;
    }[];
    export const loadPage: (language: string, slug: string) => Promise<{
        default: import("./app/data").DocPage
    } | null>;
    export const loadHome: (language: string) => Promise<{ default: import("./app/data").HomeContent } | null>;

    export function pageList(language: string): DocSummary[];
}

declare module "virtual:pressroom/theme" {
    import type {ThemeModule} from "./app/data";

    const theme: ThemeModule;
    export default theme;
}

declare module "virtual:pressroom/search" {
    export interface SearchEntry {
        language: string;
        group: string;
        page: string;
        title: string;
        url: string;
        text: string;
        level: "page" | "section";
    }

    export const index: SearchEntry[];
}

declare module "virtual:pressroom/page/*" {
    import type {DocPage} from "./app/data";

    const page: DocPage;
    export default page;
}


