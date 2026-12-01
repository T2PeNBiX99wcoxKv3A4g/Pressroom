/** The site's state in the browser: which page is open, in which language, and how to move. */
import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from "react";

import {applyHead, buildHead} from "./head";
import type {DocPage, HomeContent, Labels, SiteConfig, SiteTheme} from "./data";
import {base, copy, defaultLanguage, docs, languages, loadHome, loadPage, site, theme, themeModule,} from "./data";
import {groupLabel, neighbours, parsePath, registerPageKeys, type Route, translate, withBase} from "./router";

registerPageKeys(Object.keys(themeModule.pages ?? {}));

/** Pages already fetched, so a second visit paints at once. */
const loaded = new Map<string, Promise<DocPage | null>>();

function remember(language: string, section: string, slug: string) {
    const key = `${language}/${section}/${slug}`;
    let entry = loaded.get(key);

    if (!entry) {
        entry = loadPage(language, section, slug).then((module) => module?.default ?? null);
        loaded.set(key, entry);
    }

    return entry;
}

/** A hand-written landing page, fetched once like a documentation page. */
const loadedHomes = new Map<string, Promise<HomeContent | null>>();

function rememberHome(language: string) {
    let entry = loadedHomes.get(language);

    if (!entry) {
        entry = loadHome(language).then((module) => module?.default ?? null);
        loadedHomes.set(language, entry);
    }

    return entry;
}

export interface RouterApi {
    route: Route;
    page: DocPage | null;
    /** The hand-written landing page of the open language, if it has one. */
    home: HomeContent | null;
    pending: boolean;
    navigate: (href: string, options?: { replace?: boolean }) => void;
    prefetch: (href: string) => void;
    setLanguage: (language: string) => void;
    /** The pages of every language, by language id. */
    docs: typeof docs;
    languages: typeof languages;
    base: string;
    groupLabel: (group: string) => string;
}

interface SiteValue extends RouterApi {
    language: string;
    labels: Labels;
    config: SiteConfig;
    tokens: SiteTheme;
    neighbours: (slug: string) => {
        previous: { slug: string; title: string } | null;
        next: { slug: string; title: string } | null
    };
    headCollector: { current: Record<string, unknown> };
}

const SiteContext = createContext<SiteValue | null>(null);

function languageOf(route: Route) {
    return route.kind === "home" || route.kind === "doc" || route.kind === "page"
        ? route.language
        : defaultLanguage;
}

export interface ProviderProps {
    initialPath: string;
    initialPage?: DocPage | null;
    initialHome?: HomeContent | null;
    initialRoute?: Route;
    headCollector?: { current: Record<string, unknown> };
    children: React.ReactNode;
}

/**
 * Owns the open page. The server renders one of these per request; the browser keeps the same one
 * alive and swaps its contents, which is what makes a navigation feel like nothing reloaded.
 */
export function SiteProvider({
                                 initialPath,
                                 initialPage,
                                 initialHome,
                                 initialRoute,
                                 headCollector,
                                 children
                             }: ProviderProps) {
    const [route, setRoute] = useState<Route>(() => initialRoute ?? parsePath(initialPath));
    const [page, setPage] = useState<DocPage | null>(initialPage ?? null);
    const [home, setHome] = useState<HomeContent | null>(initialHome ?? null);
    const [pending, setPending] = useState(false);
    const collector = useMemo(() => headCollector ?? {current: {}}, [headCollector]);

    const language = languageOf(route);
    const labels = copy[language] ?? copy[defaultLanguage] ?? ({language} as Labels);

    const navigate = useCallback((href: string, options?: { replace?: boolean }) => {
        if (typeof window === "undefined") return;

        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) {
            window.location.assign(url.href);
            return;
        }

        const next = parsePath(url.pathname);

        if (next.kind === "redirect") {
            navigate(withBase(next.to), {replace: true});
            return;
        }

        if (next.kind === "doc") {
            setPending(true);

            void remember(next.language, next.section, next.slug).then((body) => {
                if (!body) {
                    window.location.assign(url.href);
                    return;
                }

                window.history[options?.replace ? "replaceState" : "pushState"](
                    {},
                    "",
                    `${url.pathname}${url.search}${url.hash}`,
                );
                setRoute(next);
                setPage(body);
                setHome(null);
                setPending(false);
            });

            return;
        }

        if (next.kind === "home") {
            setPending(true);

            void rememberHome(next.language).then((body) => {
                window.history[options?.replace ? "replaceState" : "pushState"](
                    {},
                    "",
                    `${url.pathname}${url.search}${url.hash}`,
                );
                setRoute(next);
                setPage(null);
                setHome(body);
                setPending(false);
            });

            return;
        }

        window.history[options?.replace ? "replaceState" : "pushState"]({}, "", `${url.pathname}${url.search}${url.hash}`);
        setRoute(next);
        setPage(null);
        setHome(null);
    }, []);

    const prefetch = useCallback((href: string) => {
        if (typeof window === "undefined") return;

        try {
            const next = parsePath(new URL(href, window.location.href).pathname);
            if (next.kind === "doc") void remember(next.language, next.section, next.slug).catch(() => null);
            if (next.kind === "home") void rememberHome(next.language).catch(() => null);
        } catch {
            // A malformed address is the link's problem, not the page's.
        }
    }, []);

    const setLanguage = useCallback((next: string) => {
        // A picked language is the one the entry page sends the reader back to.
        try {
            window.localStorage.setItem("pressroom.language", next);
        } catch {
            // Storage refused: the address itself still carries the language.
        }

        navigate(withBase(translate(route, next)));
    }, [navigate, route]);

    // The tab and the metas follow the page; the static HTML already carries the first page's.
    useEffect(() => {
        if (typeof window === "undefined") return;

        applyHead({...buildHead(route, page, home), ...collector.current});
        themeModule.onRouteChange?.(route.kind === "redirect" || route.kind === "notfound" ? "/" : route.path);
    }, [collector, home, page, route]);

    // A click in the text leaves a caret behind, and a page change would carry it into the page that
    // replaced it. The selection goes with the address, so nothing blinks in the new page's shell.
    useEffect(() => {
        if (typeof window === "undefined") return;

        window.getSelection()?.removeAllRanges();
    }, [route]);

    const value = useMemo<SiteValue>(() => ({
        route,
        page,
        home,
        pending,
        navigate,
        prefetch,
        setLanguage,
        language,
        labels,
        config: site,
        tokens: theme,
        docs,
        languages,
        base,
        groupLabel: (group: string) => groupLabel(labels.docs, group),
        neighbours: (slug: string) => neighbours(language, page?.section ?? "docs", slug),
        headCollector: collector,
    }), [collector, home, language, labels, navigate, page, pending, prefetch, route, setLanguage]);

    return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

function useSiteValue(): SiteValue {
    const value = useContext(SiteContext);
    if (!value) throw new Error("Pressroom components must be rendered inside <SiteApp> or <SiteProvider>.");
    return value;
}

export const useRouter = (): RouterApi => useSiteValue();
export const useSite = (): SiteConfig => useSiteValue().config;
export const useTokens = (): SiteTheme => useSiteValue().tokens;
export const useCopy = (): Labels => useSiteValue().labels;
export const useLanguage = () => {
    const {language, languages: all, setLanguage} = useSiteValue();
    return {language, languages: all, setLanguage};
};
export const useDocs = () => {
    const value = useSiteValue();
    return value.docs[value.language] ?? value.docs[defaultLanguage] ?? [];
};
export const useDoc = () => useSiteValue().page;
export const useHome = () => useSiteValue().home;

/** A value the config computed and put under `data`, for a page of the project's own. */
export function useSiteData<T = unknown>(key: string): T | null {
    const {config} = useSiteValue();
    return (config.data?.[key] as T | undefined) ?? null;
}
export const useOutline = () => useSiteValue().page?.outline ?? [];
export const useLabels = (key: string): Record<string, string> => {
    const labels = useCopy();
    return (labels[key] as Record<string, string> | undefined) ?? {};
};

/** Overrides this page's title, description or picture, for a custom page that is not Markdown. */
export function useHead(head: { title?: string; description?: string; image?: string }) {
    const {headCollector, route, page} = useSiteValue();
    const signature = JSON.stringify(head);

    Object.assign(headCollector.current, JSON.parse(signature));

    useEffect(() => {
        Object.assign(headCollector.current, JSON.parse(signature));
        applyHead({...buildHead(route, page), ...JSON.parse(signature)});
    }, [headCollector, route, page, signature]);
}


