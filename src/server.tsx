/** The build's entry: renders one address to HTML, with the head the page needs. */
import React from "react";
import {renderToString} from "react-dom/server";

import {SiteShell} from "./App";
import {SiteProvider} from "./app/context";
import {buildHead, renderHead} from "./app/head";
import {loadHome, loadPage, theme} from "./app/data";
import {parsePath, type Route} from "./app/router";
import {themeStyle} from "./app/style";

export interface Rendered {
    /** The markup that goes inside `<div id="root">`. */
    html: string;
    /** Everything that belongs in `<head>`, tags already escaped. */
    head: string;
    /** The `<html lang>` of the page. */
    language: string;
    /** The variables the theme paints with. */
    style: string;
    route: Route;
}

/**
 * Renders one address. A redirect is reported rather than rendered, because the build writes a small
 * page for it instead of a whole site.
 */
export async function render(path: string): Promise<Rendered | { redirect: string }> {
    const route = parsePath(path);
    if (route.kind === "redirect") return {redirect: route.to};

    const page = route.kind === "doc"
        ? (await loadPage(route.language, route.section, route.slug))?.default ?? null
        : null;
    const home = route.kind === "home"
        ? (await loadHome(route.language))?.default ?? null
        : null;

    const collector: { current: Record<string, unknown> } = {current: {}};
    const html = renderToString(
        <SiteProvider initialPath={path} initialRoute={route} initialPage={page} initialHome={home}
                      headCollector={collector}>
            <SiteShell/>
        </SiteProvider>,
    );

    return {
        html,
        head: renderHead({...buildHead(route, page, home), ...collector.current}),
        language: route.kind === "notfound" ? "en" : route.language,
        style: themeStyle(theme),
        route,
    };
}


