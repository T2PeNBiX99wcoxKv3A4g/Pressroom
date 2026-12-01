/** The `<head>` of a page: the browser tab, the search result, and the card a link turns into. */
import type {DocPage, HomeContent} from "./data";
import {copy, defaultLanguage, languages, site} from "./data";
import {previewUrl} from "./preview";
import {docPath, homePath, type Route, translate} from "./router";

export interface Head {
    title: string;
    description: string;
    canonical: string;
    image: string;
    imageAlt: string;
    type: "website" | "article";
    language: string;
    locale: string;
    alternates: { hreflang: string; href: string }[];
    modified: string | null;
    jsonLd: unknown;
}

const origin = () => site.url.replace(/\/+$/, "");

/** `site.url` already carries the deployment path, so a route is appended as it is. */
const absolute = (path: string) => `${origin()}${path.startsWith("/") ? path : `/${path}`}`;
const locale = (language: string) => language.replace("-", "_");

function labelOf(language: string) {
    const labels = copy[language] ?? copy[defaultLanguage] ?? {};
    return labels;
}

/** The page's own title, then the site's. */
export function pageTitle(route: Route, page: DocPage | null, home: HomeContent | null = null) {
    if (route.kind === "doc") return page?.title ? `${page.title} — ${site.name}` : site.name;
    if (route.kind === "home" && home?.title) {
        return home.title === site.name ? site.name : `${home.title} — ${site.name}`;
    }
    if (route.kind === "page") {
        const labels = labelOf(route.language);
        const label = (labels.nav as Record<string, string> | undefined)?.[route.key] ?? route.key;
        return `${label} — ${site.name}`;
    }

    return site.tagline ? `${site.name} — ${site.tagline}` : site.name;
}

export function buildHead(route: Route, page: DocPage | null, home: HomeContent | null = null): Head {
    const language = route.kind === "home" || route.kind === "doc" || route.kind === "page"
        ? route.language
        : defaultLanguage;
    const labels = labelOf(language);
    const description = (route.kind === "doc" ? page?.description : "")
        || (route.kind === "home" ? home?.description : "")
        || site.description || site.tagline;
    const path = route.kind === "notfound" || route.kind === "redirect" ? homePath(language) : route.path;
    const image = previewUrl(site, route);

    const alternates = languages.map((entry) => ({
        hreflang: entry.id,
        href: absolute(translate(route, entry.id)),
    }));
    alternates.push({hreflang: "x-default", href: absolute(translate(route, defaultLanguage))});

    return {
        title: pageTitle(route, page, home),
        description,
        canonical: absolute(path),
        image,
        imageAlt: route.kind === "doc" && page ? page.title : site.name,
        type: route.kind === "doc" ? "article" : "website",
        language,
        locale: locale(language),
        alternates,
        modified: route.kind === "doc" ? page?.lastUpdated ?? null : null,
        jsonLd: jsonLd(route, page, language, labels, image, description),
    };
}

function jsonLd(route: Route, page: DocPage | null, language: string, labels: Record<string, unknown>, image: string, description: string) {
    const website = {
        "@type": "WebSite",
        name: site.name,
        url: absolute(homePath(language)),
        inLanguage: language,
        description: site.description,
    };

    if (route.kind !== "doc" || !page) return {"@context": "https://schema.org", "@graph": [website]};

    return {
        "@context": "https://schema.org",
        "@graph": [
            website,
            {
                "@type": "TechArticle",
                headline: page.title,
                description,
                image,
                url: absolute(docPath(language, page.section, page.slug)),
                inLanguage: language,
                ...(page.lastUpdated ? {dateModified: page.lastUpdated} : {}),
                isPartOf: {"@type": "WebSite", name: site.name, url: absolute(homePath(language))},
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    {name: site.name, item: absolute(homePath(language))},
                    {name: (labels.docs as Record<string, string> | undefined)?.[page.group] ?? page.group},
                    {name: page.title},
                ].map((entry, index) => ({"@type": "ListItem", position: index + 1, ...entry})),
            },
        ],
    };
}

const escape = (value: string) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** The tags as the build writes them into the static HTML. */
export function renderHead(head: Head) {
    return [
        `<title>${escape(head.title)}</title>`,
        `<meta name="description" content="${escape(head.description)}"/>`,
        `<link rel="canonical" href="${escape(head.canonical)}"/>`,
        `<link rel="icon" type="image/svg+xml" href="${escape(`${site.base}favicon.svg`)}"/>`,
        `<link rel="icon" type="image/png" sizes="32x32" href="${escape(`${site.base}favicon.png`)}"/>`,
        `<link rel="apple-touch-icon" sizes="180x180" href="${escape(`${site.base}apple-touch-icon.png`)}"/>`,
        ...head.alternates.map((entry) =>
            `<link rel="alternate" hreflang="${escape(entry.hreflang)}" href="${escape(entry.href)}"/>`),
        `<meta property="og:type" content="${head.type}"/>`,
        `<meta property="og:site_name" content="${escape(site.name)}"/>`,
        `<meta property="og:title" content="${escape(head.title)}"/>`,
        `<meta property="og:description" content="${escape(head.description)}"/>`,
        `<meta property="og:url" content="${escape(head.canonical)}"/>`,
        `<meta property="og:locale" content="${escape(head.locale)}"/>`,
        `<meta property="og:image" content="${escape(head.image)}"/>`,
        `<meta property="og:image:width" content="1200"/>`,
        `<meta property="og:image:height" content="630"/>`,
        `<meta property="og:image:alt" content="${escape(head.imageAlt)}"/>`,
        `<meta name="twitter:card" content="summary_large_image"/>`,
        `<meta name="twitter:title" content="${escape(head.title)}"/>`,
        `<meta name="twitter:description" content="${escape(head.description)}"/>`,
        `<meta name="twitter:image" content="${escape(head.image)}"/>`,
        ...(head.modified ? [`<meta property="article:modified_time" content="${escape(head.modified)}"/>`] : []),
        ...(site.head ?? []).map((tag) => renderExtra(tag)),
        `<script type="application/ld+json">${JSON.stringify(head.jsonLd).replaceAll("</", "<\\/")}</script>`,
    ].join("\n    ");
}

/** A project may add its own tags: `["meta", {name: "x", content: "y"}]`, as VitePress writes them. */
function renderExtra(tag: unknown) {
    if (!Array.isArray(tag) || tag.length < 2) return "";
    const [name, attributes] = tag as [string, Record<string, string>];
    const fields = Object.entries(attributes ?? {})
        .map(([key, value]) => `${key}="${escape(value)}"`)
        .join(" ");

    return `<${name} ${fields}/>`;
}

/** Keeps the tab and the metas in step after a client-side navigation. */
export function applyHead(head: Head) {
    document.title = head.title;
    document.documentElement.lang = head.language;

    // Both the tags this function added last time and the ones the build wrote into the file.
    const managed = [
        "[data-pressroom-head]",
        'link[rel="canonical"]',
        'link[rel="alternate"]',
        'link[rel="icon"]',
        'link[rel="apple-touch-icon"]',
        'meta[name="description"]',
        'meta[property^="og:"]',
        'meta[name^="twitter:"]',
        'meta[property="article:modified_time"]',
        'script[type="application/ld+json"]',
    ].join(", ");

    for (const element of document.head.querySelectorAll(managed)) element.remove();

    const tags = new DOMParser().parseFromString(`<head>${renderHead(head)}</head>`, "text/html");
    // The collection is live: appending an element moves it out of the parsed document, so iterate a copy.
    for (const element of [...tags.head.children]) {
        if (element.tagName === "TITLE") continue;
        element.setAttribute("data-pressroom-head", "");
        document.head.appendChild(element);
    }
}


