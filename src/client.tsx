/** The browser's entry: picks up the page the HTML already shows, then takes over. */
import "./theme.scss";

import React from "react";
import {createRoot, hydrateRoot} from "react-dom/client";

import {SiteApp} from "./App";
import {loadHome, loadPage, themeModule} from "./app/data";
import {parsePath} from "./app/router";

const path = window.location.pathname;
const route = parsePath(path);

/** Styles a project adds after the framework's own, so an override wins without a build step. */
for (const href of themeModule.css ?? []) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

async function boot() {
    const page = route.kind === "doc" ? (await loadPage(route.language, route.section, route.slug))?.default ?? null : null;
    const home = route.kind === "home" ? (await loadHome(route.language))?.default ?? null : null;
    const container = document.getElementById("root");

    if (!container) throw new Error("Pressroom: the page has no <div id=\"root\">.");

    const app = <SiteApp path={path} page={page} home={home}/>;

    // A built page arrives with its markup; the dev server serves an empty one.
    if (container.firstElementChild) hydrateRoot(container, app);
    else createRoot(container).render(app);
}

void boot();



