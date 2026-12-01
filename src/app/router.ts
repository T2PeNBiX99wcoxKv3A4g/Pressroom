/** Where a URL points, and how a site URL is built. Pure functions, shared by the browser and the build. */
import {base, defaultLanguage, docs, extraPages, languages, sections} from "./data";

export type Route =
    | { kind: "home"; language: string; path: string }
    | { kind: "doc"; language: string; section: string; slug: string; path: string }
    | { kind: "page"; language: string; key: string; path: string }
    | { kind: "redirect"; to: string }
    | { kind: "notfound"; language: string; path: string; requested: string };

/** A site URL: `withBase("/Foo/", "/en-US/docs/x/")` -> `/Foo/en-US/docs/x/`. */
export function withBase(path: string, siteBase = base) {
    const prefix = siteBase.replace(/\/+$/, "");
    const clean = path.startsWith("/") ? path : `/${path}`;

    return `${prefix}${clean}`.replace(/\/{2,}/g, "/");
}

/** Drops the deployment prefix: `/Foo/en-US/` -> `/en-US/`. */
export function withoutBase(pathname: string, siteBase = base) {
    const prefix = siteBase.replace(/\/+$/, "");
    let path = pathname;

    if (prefix && path.toLowerCase().startsWith(prefix.toLowerCase())) {
        path = path.slice(prefix.length);
    }

    return path.startsWith("/") ? path : `/${path}`;
}

export function homePath(language: string) {
    return `/${language}/`;
}

/** `/en-US/<section>/<page>/`, where a site without sections uses `docs`. */
export function docPath(language: string, section: string, slug: string) {
    return `/${language}/${section}/${slug}/`;
}

export function pagePath(language: string, key: string) {
    return `/${language}/${key}/`;
}

/** The first page of a section, which is where `/<language>/<section>/` sends the reader. */
export function firstDoc(language: string, section = "docs") {
    const pages = docs[language] ?? docs[defaultLanguage] ?? [];
    return pages.find((page) => page.section === section) ?? pages[0] ?? null;
}

/** The route a path names, including the redirects a bare address needs. */
export function parsePath(pathname: string): Route {
    const path = withoutBase(pathname).replace(/\/+$/, "") || "/";
    const parts = path.split("/").filter(Boolean);

    if (parts.length === 0) return {kind: "redirect", to: homePath(defaultLanguage)};

    const language = languages.find((entry) => entry.id.toLowerCase() === parts[0].toLowerCase())?.id;

    if (!language) {
        return {kind: "notfound", language: defaultLanguage, path: pathname, requested: pathname};
    }

    const rest = parts.slice(1);

    if (rest.length === 0) return {kind: "home", language, path: homePath(language)};

    // The first folder is a section (`docs`, or one the config names); the rest is the page.
    const section = sections.find((entry) => entry.id === rest[0])?.id;

    if (section) {
        if (rest.length === 1) {
            const first = firstDoc(language, section);

            return first && first.section === section
                ? {kind: "redirect", to: docPath(language, section, first.slug)}
                : {kind: "notfound", language, path: pathname, requested: pathname};
        }

        const slug = rest.slice(1).map(decodeURIComponent).join("/");
        const exists = (docs[language] ?? []).some((entry) => entry.slug === slug && entry.section === section);

        return exists
            ? {kind: "doc", language, section, slug, path: docPath(language, section, slug)}
            : {kind: "notfound", language, path: pathname, requested: pathname};
    }

    const key = rest[0];
    const known = rest.length === 1
        && ((extraPages ?? []).some((entry) => entry.key === key) || customKeys().has(key));

    return known
        ? {kind: "page", language, key, path: pagePath(language, key)}
        : {kind: "notfound", language, path: pathname, requested: pathname};
}

/** Keys the project registered in its `theme/index.mjs`, filled in by the provider. */
let registered = new Set<string>();

export function registerPageKeys(keys: string[]) {
    registered = new Set(keys);
}

function customKeys() {
    return registered;
}

/** The same page in another language, which every language has because pages fall back to English. */
export function translate(route: Route, language: string) {
    if (route.kind === "home") return homePath(language);
    if (route.kind === "doc") return docPath(language, route.section, route.slug);
    if (route.kind === "page") return pagePath(language, route.key);
    return homePath(language);
}

/** The label of a documentation group in one language. */
export function groupLabel(labels: Record<string, string> | undefined, group: string) {
    return labels?.[group] ?? group;
}

/** The page before and after this one, inside its own section. */
export function neighbours(language: string, section: string, slug: string) {
    const list = (docs[language] ?? []).filter((entry) => entry.section === section);
    const index = list.findIndex((entry) => entry.slug === slug);

    return {
        previous: index > 0 ? list[index - 1] : null,
        next: index >= 0 && index + 1 < list.length ? list[index + 1] : null,
    };
}
