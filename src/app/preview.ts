/** The address of a page's preview picture, on the build and in the browser. */
import type {SiteConfig} from "./data";
import type {Route} from "./router";

export function previewPath(route: Route) {
    if (route.kind === "home") return `og/${route.language}/home.png`;
    if (route.kind === "doc") return `og/${route.language}/${route.section}/${route.slug}.png`;
    if (route.kind === "page") return `og/${route.language}/${route.key}.png`;

    return "og.png";
}

/** A full URL, because crawlers and chat apps do not resolve relative image paths. */
export function previewUrl(site: SiteConfig, route: Route) {
    const origin = site.url ? site.url.replace(/\/+$/, "") : "";
    const image = site.og?.image;

    if (image) {
        return /^https?:\/\//i.test(image) ? image : `${origin}/${image.replace(/^\.?\//, "")}`;
    }

    return `${origin}/${previewPath(route)}`;
}
